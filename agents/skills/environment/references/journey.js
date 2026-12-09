// Pass the text of journey-target.js, journey-pointer.js, journey-step.js and this file, in that order, plus `play(task, [...steps])` to preview_evaluate while the tab records.
async function play(task, steps) {
	const head = 56
	const fit = Math.min((innerWidth - 96) / innerWidth, (innerHeight - head - 24) / innerHeight)
	const frame = {
		height: innerHeight * fit,
		left: (innerWidth - innerWidth * fit) / 2,
		top: head,
		width: innerWidth * fit
	}
	document.querySelector('#journey')?.remove()
	const layer = document.createElement('div')
	layer.id = 'journey'
	// A popover sits in the top layer, so the cursor and frame stay above the app's own modal dialogs.
	layer.popover = 'manual'
	layer.style.cssText =
		'position:fixed;inset:0;width:auto;height:auto;margin:0;padding:0;border:0;background:none;overflow:visible;z-index:2147483647;pointer-events:none;color:#fafafa;font:14px/1.4 ui-sans-serif,system-ui,sans-serif'
	// journeyPointer moves the layer's first child, so the cursor comes first and sits above the frame.
	layer.innerHTML = `<svg width="20" height="29" viewBox="0 0 13 19" style="position:absolute;z-index:1;left:0;top:0;translate:${innerWidth / 2}px ${innerHeight}px;transition:translate .5s cubic-bezier(.4,0,.2,1)"><path d="M1 1v14.2l3.7-3.5 2.5 5.9 2.3-1-2.5-5.8H12z" fill="#111" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>
		<div style="position:absolute;left:${frame.left}px;top:${frame.top}px;width:${frame.width}px;height:${frame.height}px;border-radius:12px;box-shadow:0 0 0 1px #2a2a2a,0 0 0 100vmax #0c0c0c"></div>
		<div style="position:absolute;left:${frame.left}px;right:${frame.left}px;top:0;height:${head}px;display:flex;align-items:center;gap:12px"><span style="font-weight:500">${task}</span><span style="margin-left:auto;display:flex;gap:3px">${'<i style="width:18px;height:3px;border-radius:2px;background:#ffffff2e;transition:background .3s"></i>'.repeat(steps.length)}</span></div>
		<div style="position:absolute;left:${frame.left + 14}px;top:${frame.top + frame.height - 44}px;padding:5px 14px;border-radius:999px;background:#18181b;color:#fafafa;outline:1px solid #ffffff38;opacity:0;transition:opacity .25s"></div>`
	document.documentElement.append(layer)
	layer.showPopover()
	const [, , header, caption] = layer.children
	const beats = [...header.lastElementChild.children]
	const page = document.body.style
	const saved = page.cssText
	const root = document.documentElement.style
	const savedRoot = ['overflow-x', 'overflow-y'].map(name => [name, root.getPropertyValue(name), root.getPropertyPriority(name)])
	// The page is scaled once into the frame and stays still; a viewport-sized body keeps fixed dialogs and bars where the app puts them.
	// A hidden root keeps the body's overflow on the body, so the page scrolls inside the frame and a page-level swipe finds it.
	root.overflow = 'hidden'
	Object.assign(page, {
		height: '100vh',
		overflow: 'auto',
		transform: `translate(${frame.left}px, ${frame.top}px) scale(${fit})`,
		transformOrigin: '0 0'
	})
	const targets = journeyTargets(layer)
	const pointer = journeyPointer(layer, targets)
	const removed = []
	const stepper = journeyStep(layer, targets, pointer, removed)
	// A modal the page opens joins the top layer above the frame; raising the layer again keeps the frame and caption on top.
	let raisedOver = []
	const raise = setInterval(() => {
		const modals = [...document.querySelectorAll(':modal')]
		if (modals.every(modal => raisedOver.includes(modal))) {
			raisedOver = modals
			return
		}
		raisedOver = modals
		layer.hidePopover()
		layer.showPopover()
	}, 100)

	/** @param {number} index */
	async function run(index, outcomes) {
		if (index === steps.length) return outcomes
		const step = Object.assign(
			{},
			typeof steps[index] === 'string' && {click: steps[index]},
			typeof steps[index] === 'object' && steps[index]
		)
		// The page is scaled inside the frame, so a page-level swipe runs across the body rather than the whole viewport.
		if (step.swipe !== undefined && step.on === undefined) step.on = 'html > body'
		const label = stepper.captionOf(step)
		caption.textContent = label
		caption.style.opacity = '1'
		beats[index].style.background = '#fafafa'
		pointer.taps.splice(0)
		removed.splice(0)
		try {
			const result = await stepper.act(step)
			await targets.sleep(900)
			return run(index + 1, [...outcomes, `${index + 1} ${label}: ${result || 'ok'}`])
		} catch (error) {
			return [...outcomes, `${index + 1} ${label}: failed, ${error.message}`]
		}
	}

	// The recording starts in the same turn, so the first step waits for it; the last frame stays until it stops.
	await targets.sleep(400)
	const from = Date.now()
	const outcomes = await run(0, [])
	clearInterval(raise)
	caption.style.opacity = '0'
	await targets.sleep(1200)
	setTimeout(() => {
		layer.remove()
		page.cssText = saved
		for (const [name, value, priority] of savedRoot) root.setProperty(name, value, priority)
	}, 5000)
	return {from, outcomes}
}
