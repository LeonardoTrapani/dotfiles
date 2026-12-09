// The cursor and the events a person would send: pressing, gliding, dragging, swiping, holding, typing and keys.
/** @param {HTMLElement} layer @param {ReturnType<typeof journeyTargets>} targets */
function journeyPointer(layer, targets) {
	const [cursor] = layer.children
	/** @type {{kind: string, parts: number[][], place: string, press: number, rect: number[]}[]} */
	const taps = []
	// Moves the cursor to `pointOf` the target's visible box and notes it as the step's tap of that kind.
	/** @param {Element} element @param {string} kind @param {(box: number[]) => {x: number, y: number}} pointOf */
	async function aim(element, kind, pointOf) {
		element.scrollIntoView({block: 'nearest', inline: 'nearest'})
		const box = targets.seen(targets.boxOf(element))
		const point = pointOf(box)
		layer.hidePopover()
		layer.showPopover()
		cursor.style.translate = `${point.x}px ${point.y}px`
		await targets.sleep(550)
		taps.push({
			kind,
			parts: [box, ...targets.line(element, box)],
			place: targets.placeOf(element),
			press: Date.now(),
			rect: box
		})
		return point
	}
	function enabled(element) {
		if (element.matches(':disabled, [aria-disabled="true"]')) throw new Error('target is disabled')
	}
	// A synthetic event reaches any element, so what a real pointer would hit decides whether this one counts, and it gets the events.
	/** @param {Element} element @param {{x: number, y: number}} point @returns {Element} */
	function struck(element, point) {
		const hit = document.elementFromPoint(point.x, point.y)
		if (!hit || !(element.contains(hit) || hit.contains(element))) {
			throw new Error('target is covered or outside the visible area')
		}
		if (element.contains(hit)) return hit
		return element
	}
	// Every event of a press goes to the element first pressed, as if it held the pointer, a mouse's with its compatibility event; returns whether the app let it proceed.
	/** @param {Element} element @param {string} type @param {{x: number, y: number}} point @param {string} pointerType @param {boolean} mouse */
	function send(element, type, point, pointerType, mouse) {
		const init = {
			bubbles: true,
			button: -Number(type === 'move'),
			buttons: Number(type === 'down' || type === 'move'),
			cancelable: true,
			clientX: point.x,
			clientY: point.y,
			composed: true,
			isPrimary: true,
			pointerId: 1,
			pointerType
		}
		const proceed = element.dispatchEvent(new PointerEvent(`pointer${type}`, init))
		if (mouse && type !== 'cancel') element.dispatchEvent(new MouseEvent(`mouse${type}`, init))
		return proceed
	}
	/** @param {Element} element @param {Element} target @param {{x: number, y: number}} point */
	function tap(element, target, point) {
		send(target, 'down', point, 'mouse', true)
		send(target, 'up', point, 'mouse', true)
		element.focus?.()
		element.click()
	}
	async function click(element) {
		enabled(element)
		const point = await aim(element, 'type', targets.spot)
		tap(element, struck(element, point), point)
	}
	// The cursor and pointer go from `from` to `to` in twenty even moves over `ms`, `each` called at every one.
	/** @param {{x: number, y: number}} from @param {{x: number, y: number}} to @param {number} ms @param {(point: {x: number, y: number}, n: number) => void} each @param {number} n */
	async function glide(from, to, ms, each, n) {
		if (n > 20) return
		const point = {x: from.x + ((to.x - from.x) * n) / 20, y: from.y + ((to.y - from.y) * n) / 20}
		cursor.style.transitionDuration = '0s'
		cursor.style.translate = `${point.x}px ${point.y}px`
		each(point, n)
		await targets.sleep(ms / 20)
		cursor.style.transitionDuration = '.5s'
		await glide(from, to, ms, each, n + 1)
	}
	/** @param {Element} element @returns {element is HTMLInputElement} */
	function isRange(element) {
		return element instanceof HTMLInputElement && element.type === 'range'
	}
	// The value at a point along a range, as the browser's own slider maps it.
	/** @param {HTMLInputElement} element @param {number} x */
	function valueAt(element, x) {
		const rect = element.getBoundingClientRect()
		const [min, max] = [Number(element.min || 0), Number(element.max || 100)]
		return min + ((x - rect.left) / rect.width) * (max - min)
	}
	// A drag on a range starts at its thumb, so pressing doesn't jump it.
	/** @param {Element} element @returns {(box: number[]) => {x: number, y: number}} */
	function thumbOf(element) {
		if (!isRange(element)) return targets.spot
		return box => {
			const rect = element.getBoundingClientRect()
			const unit = valueAt(element, rect.left + rect.width) - valueAt(element, rect.left)
			return {
				x: rect.left + ((element.valueAsNumber - valueAt(element, rect.left)) / unit) * rect.width,
				y: (box[1] + box[3]) / 2
			}
		}
	}
	// Synthetic pointers run no browser default, so a range's value follows the drag here unless the app cancelled the press; the browser clamps and steps it.
	/** @param {Element} element @param {{x: number, y: number}} from @param {{x: number, y: number}} to */
	async function drag(element, from, to) {
		const free = send(element, 'down', from, 'mouse', true)
		const range = free && isRange(element)
		// The values the range takes, its own first.
		const values = [element.value]
		await glide(
			from,
			to,
			600,
			point => {
				send(element, 'move', point, 'mouse', free)
				if (!range) return
				Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(
					element,
					String(valueAt(element, point.x))
				)
				if (element.value === values.at(-1)) return
				values.push(element.value)
				element.dispatchEvent(new Event('input', {bubbles: true}))
			},
			1
		)
		send(element, 'up', to, 'mouse', free)
		if (values.length > 1) element.dispatchEvent(new Event('change', {bubbles: true}))
	}
	/** @type {Record<string, number[]>} */
	const DIRECTIONS = {down: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1]}
	// A swipe crosses the middle three fifths of the target's visible box.
	/** @param {number[]} box @param {string} direction */
	function stroke(box, direction) {
		const [dx, dy] = DIRECTIONS[direction].map((sign, axis) => sign * 0.6 * (box[axis + 2] - box[axis]))
		const middle = {x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2}
		return [
			{x: middle.x - dx / 2, y: middle.y - dy / 2},
			{x: middle.x + dx / 2, y: middle.y + dy / 2}
		]
	}
	// What a finger moving the page by `delta` scrolls, as the browser picks it: the nearest element from `element` up with room that way, unless a touch-action on the way forbids panning that axis.
	/** @param {Element | null} element @param {number[]} delta @returns {Element | undefined} */
	function scrollerOf(element, delta) {
		if (!element) return undefined
		// 0 along x, 1 along y.
		const axis = Number(delta[0] === 0)
		const style = getComputedStyle(element)
		if (!['auto', 'manipulation'].includes(style.touchAction) && !style.touchAction.includes(`pan-${'xy'[axis]}`)) {
			return undefined
		}
		const position = [element.scrollLeft, element.scrollTop][axis]
		const end = [element.scrollWidth - element.clientWidth, element.scrollHeight - element.clientHeight][axis]
		if (
			(element === document.scrollingElement ||
				/auto|scroll|overlay/u.test([style.overflowX, style.overflowY][axis])) &&
			((delta[axis] > 0 && position < end - 1) || (delta[axis] < 0 && position > 0))
		) {
			return element
		}
		return scrollerOf(element.parentElement, delta)
	}
	// Where the scrolling boxes around a point stand, to tell whether a swipe moved one.
	/** @param {{x: number, y: number}} point */
	function scrolledAt(point) {
		/** @param {Element | null} element @returns {string} */
		function from(element) {
			if (!element) return ''
			return `${element.scrollLeft},${element.scrollTop} ${from(element.parentElement)}`
		}
		return from(document.elementFromPoint(point.x, point.y))
	}
	// Synthetic touches run no browser default, so the swipe scrolls here as a browser does: once the finger moves, the app's pointer gets a pointercancel and the scroller follows the finger.
	/** @param {Element} element @param {{x: number, y: number}} from @param {{x: number, y: number}} to */
	async function swipe(element, from, to) {
		const delta = [from.x - to.x, from.y - to.y]
		send(element, 'down', from, 'touch', false)
		const scroller = scrollerOf(document.elementFromPoint(from.x, from.y), delta)
		await glide(
			from,
			to,
			300,
			(point, n) => {
				if (!scroller || n === 1) send(element, 'move', point, 'touch', false)
				if (!scroller) return
				if (n === 1) send(element, 'cancel', point, 'touch', false)
				scroller.scrollBy({behavior: 'instant', left: delta[0] / 20, top: delta[1] / 20})
			},
			1
		)
		if (!scroller) send(element, 'up', to, 'touch', false)
	}
	/** @param {Element} element @param {{x: number, y: number}} point @param {number} ms */
	async function hold(element, point, ms) {
		const free = send(element, 'down', point, 'mouse', true)
		await targets.sleep(ms)
		send(element, 'up', point, 'mouse', free)
	}
	// React tracks a field's value through the prototype's setter, so typing goes through it.
	/** @param {number} end */
	async function typeFrom(element, text, end) {
		if (end > text.length) {
			element.dispatchEvent(new Event('change', {bubbles: true}))
			return
		}
		Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, text.slice(0, end))
		element.dispatchEvent(new InputEvent('input', {bubbles: true, data: text[end - 1], inputType: 'insertText'}))
		await targets.sleep(70)
		await typeFrom(element, text, end + 1)
	}
	function tabbable(from) {
		const order = [
			...document.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex^="-"])')
		].filter(element => !layer.contains(element) && !element.matches(':disabled') && targets.shown(element))
		return order.at((order.indexOf(from) + 1) % order.length)
	}
	function press(key) {
		const target = document.activeElement || document.body
		const proceed = target.dispatchEvent(new KeyboardEvent('keydown', {bubbles: true, cancelable: true, key}))
		target.dispatchEvent(new KeyboardEvent('keyup', {bubbles: true, key}))
		// Synthetic keys run no browser default, so the two defaults a flow relies on are done here unless the app cancelled the key.
		if (proceed && key === 'Enter') {
			if (target.form && target.matches('input')) target.form.requestSubmit()
			else if (target.matches('a[href],button,summary')) target.click()
		}
		if (proceed && key === 'Tab') tabbable(target)?.focus()
	}
	return {
		DIRECTIONS,
		aim,
		click,
		drag,
		enabled,
		hold,
		press,
		scrolledAt,
		stroke,
		struck,
		swipe,
		tap,
		taps,
		thumbOf,
		typeFrom
	}
}
