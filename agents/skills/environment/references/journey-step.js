// One step of a walk: finds its target, acts, and says what the page did, failing when nothing answered.
/** @param {HTMLElement} layer @param {ReturnType<typeof journeyTargets>} targets @param {ReturnType<typeof journeyPointer>} pointer @param {number[][]} removed */
function journeyStep(layer, targets, pointer, removed) {
	// Typed text is never captioned: a recording must not show a secret or private text.
	function captionOf(step) {
		if (step.label) return step.label
		if (step.type !== undefined) return `Type into ${step.into}`
		if (step.see !== undefined) return step.see
		if (step.swipe !== undefined) return `Swipe ${step.swipe}`
		return step.say ?? step.press ?? step.click ?? step.drag ?? step.hold
	}
	/** @param {() => boolean} changed @param {number} waited */
	async function waitForChange(changed, waited) {
		if (changed()) return true
		if (waited >= 1500) return false
		await targets.sleep(100)
		return waitForChange(changed, waited + 100)
	}
	// Runs the action and reports whether the page answered it within the wait: a new address, what `extra` sees, or, on a page that was still for the second before, a DOM change outside the overlay. A page that changes on its own cannot show which change is the answer, so `still` is false and the step must name what it shows; an update that happens to land in a still page's wait counts as its answer.
	/** @template T @param {() => T | Promise<T>} prepare @param {(prepared: T) => void | Promise<void>} action @param {(prepared: T) => boolean} extra */
	async function responds(prepare, action, extra) {
		const from = location.href
		/** @type {MutationRecord[]} */
		const records = []
		const observer = new MutationObserver(found => {
			records.push(...found)
		})
		observer.observe(document, {attributes: true, characterData: true, childList: true, subtree: true})
		/** @param {MutationRecord} record */
		function shows(record) {
			return record.target.isConnected && !layer.contains(record.target)
		}
		try {
			const [prepared] = await Promise.all([prepare(), targets.sleep(1000)])
			records.push(...observer.takeRecords())
			const still = !records.some(shows)
			const before = records.length
			await action(prepared)
			const changed = await waitForChange(
				() => location.href !== from || extra(prepared) || (still && records.slice(before).some(shows)),
				0
			)
			return {changed, still}
		} finally {
			observer.disconnect()
		}
	}
	// Why a step without `see` failed: nothing answered, or the page's own changes hide whether anything did.
	function unanswered(still, action) {
		if (still) return `the page did not respond to ${action}`
		return `the page changes on its own, so add \`see\` with the text ${action} should show`
	}
	async function act(step) {
		const pool = 'body *'
		const results = []
		// Text already on the page cannot show what a click or key did, so it is looked for at the last moment before the action.
		function unseen() {
			if (step.see !== undefined && targets.query(step.see, pool)) {
				throw new Error(`"${step.see}" was on the page before the step: name text the step brings`)
			}
		}
		// What the step removes is boxed where it still is, and must be there.
		function gone() {
			const boxes = targets.boxesOf(step.del)
			if (step.del !== undefined && boxes.length === 0) {
				throw new Error(`nothing to remove: ${step.del} is not on the page`)
			}
			removed.push(...boxes)
		}
		// A tap, drag, swipe or hold passes when the page responds or `sample`, taken once aimed, changes.
		/** @param {string} kind @param {Element} element @param {(box: number[]) => {x: number, y: number}} pointOf @param {(target: Element, point: {x: number, y: number}) => void | Promise<void>} perform @param {(point: {x: number, y: number}) => string} sample */
		async function gesture(kind, element, pointOf, perform, sample) {
			pointer.enabled(element)
			const responded = await responds(
				async () => {
					const point = await pointer.aim(element, kind, pointOf)
					return {point, was: sample(point)}
				},
				async prepared => {
					unseen()
					gone()
					// The press is when the pointer goes down, after the wait for a still page.
					Object.assign(pointer.taps.at(-1), {press: Date.now()})
					await perform(pointer.struck(element, prepared.point), prepared.point)
				},
				prepared => sample(prepared.point) !== prepared.was
			)
			// A step that names what it should show is proven by that text instead.
			if (!responded.changed && step.see === undefined) throw new Error(unanswered(responded.still, `the ${kind}`))
			if (responded.changed) results.push('the page responded')
		}
		if (step.click !== undefined) {
			const element = await targets.find(step.click, pool, 0)
			// Only a text field counts focus as a response: any click focuses a button.
			const field = element.matches('input,textarea,select')
			await gesture(
				'tap',
				element,
				targets.spot,
				(target, point) => {
					pointer.tap(element, target, point)
				},
				() => `${element.checked} ${field && document.activeElement === element}`
			)
		}
		if (step.type !== undefined) {
			const field = await targets.find(step.into, 'input,textarea', 0)
			gone()
			await pointer.click(field)
			await pointer.typeFrom(field, step.type, 1)
			await targets.sleep(150)
			if (field.value !== step.type) throw new Error('the field did not keep the typed text')
			results.push('the field holds the text')
		}
		if (step.press !== undefined) {
			const responded = await responds(
				() => document.activeElement,
				() => {
					unseen()
					gone()
					pointer.press(step.press)
				},
				before => document.activeElement !== before
			)
			if (!responded.changed && step.see === undefined) throw new Error(unanswered(responded.still, step.press))
			if (responded.changed) results.push('the page responded')
		}
		// A drag or hold also passes when the target's value moves, as a range's or a slider's does.
		/** @param {Element} element */
		function valueOf(element) {
			return `${element.value} ${element.getAttribute('aria-valuenow')}`
		}
		if (step.drag !== undefined) {
			if (!Array.isArray(step.by) || step.by.length !== 2) throw new Error('a drag needs `by: [dx, dy]`')
			const element = await targets.find(step.drag, pool, 0)
			await gesture(
				'drag',
				element,
				pointer.thumbOf(element),
				async (target, point) => {
					const to = {x: point.x + Number(step.by[0]), y: point.y + Number(step.by[1])}
					await pointer.drag(target, point, to)
					// The cut keeps where the drag ended in frame.
					pointer.taps.at(-1).parts.push(targets.seen(targets.boxOf(element)), [to.x - 8, to.y - 8, to.x + 8, to.y + 8])
				},
				() => valueOf(element)
			)
		}
		if (step.swipe !== undefined) {
			if (!Array.isArray(pointer.DIRECTIONS[step.swipe])) throw new Error('a swipe goes up, down, left or right')
			const element = (step.on !== undefined && (await targets.find(step.on, pool, 0))) || document.documentElement
			await gesture(
				'swipe',
				element,
				box => pointer.stroke(box, step.swipe)[0],
				(target, point) =>
					pointer.swipe(target, point, pointer.stroke(targets.seen(targets.boxOf(element)), step.swipe)[1]),
				pointer.scrolledAt
			)
		}
		if (step.hold !== undefined) {
			const element = await targets.find(step.hold, pool, 0)
			await gesture(
				'hold',
				element,
				targets.spot,
				(target, point) => pointer.hold(target, point, step.ms ?? 800),
				() => valueOf(element)
			)
		}
		if (step.see !== undefined) {
			await targets.find(step.see, pool, 0)
			results.push('found')
		}
		// What the step adds or changes must be there once it has run.
		await Promise.all([step.add ?? [], step.chg ?? []].flat(2).map(target => targets.find(target, pool, 0)))
		if (step.say !== undefined) results.push('shown')
		return results.join(', ')
	}
	return {act, captionOf}
}
