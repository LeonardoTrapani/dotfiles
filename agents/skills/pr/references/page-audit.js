// Pass this file's text plus `auditPage()` to preview_evaluate on each captured state; it returns what a reader would flag. It only reads the page.
async function auditPage() {
	const paint = document.createElement('canvas').getContext('2d', {willReadFrequently: true})

	function visible(element) {
		const rect = element.getBoundingClientRect()
		const style = getComputedStyle(element)
		// Screen-reader-only text measures 1 px.
		return rect.width > 1 && rect.height > 1 && style.visibility !== 'hidden' && style.opacity !== '0'
	}
	/** @returns {string} */
	function textOf(element) {
		return (element.textContent || '').trim().replaceAll(/\s+/gu, ' ')
	}
	function describe(element) {
		const slot = element.getAttribute('data-slot')
		const label = element.getAttribute('aria-label')
		const text = textOf(element).slice(0, 40)
		return [element.tagName.toLowerCase(), slot && `[${slot}]`, label && `"${label}"`, !label && text && `“${text}”`]
			.filter(Boolean)
			.join(' ')
	}
	function counted(values) {
		/** @type {Map<string, number>} */
		const counts = new Map()
		for (const value of values) counts.set(value, (counts.get(value) || 0) + 1)
		return [...counts.entries()].sort((left, right) => right[1] - left[1])
	}
	function repeated(values) {
		return counted(values)
			.filter(entry => entry[1] > 1)
			.slice(0, 15)
			.map(entry => `${entry[1]}× ${entry[0].slice(0, 40)}`)
	}
	function labelledBy(element) {
		return (element.getAttribute('aria-labelledby') || '')
			.split(' ')
			.map(id => document.getElementById(id))
			.filter(Boolean)
			.map(textOf)
			.join(' ')
	}
	function nameOf(element) {
		return (
			element.getAttribute('aria-label') ||
			labelledBy(element) ||
			[...(element.labels || [])].map(textOf).join(' ') ||
			textOf(element) ||
			element.getAttribute('title') ||
			element.getAttribute('placeholder') ||
			''
		)
	}
	// A control stretched over its whole parent, the way a row that opens its content is built.
	function overlay(element) {
		const rect = element.getBoundingClientRect()
		const parent = element.parentElement.getBoundingClientRect()
		return (
			getComputedStyle(element).position === 'absolute' &&
			rect.width * rect.height >= parent.width * parent.height * 0.9
		)
	}
	// The part of a box its scrolling and clipping ancestors leave drawn; a fixed element is clipped by none of them, and the body's overflow belongs to the viewport.
	/** @param {Element} element @param {{bottom: number, left: number, right: number, top: number}} box */
	function clipped(element, box) {
		if (
			!element.parentElement ||
			element.parentElement === document.body ||
			getComputedStyle(element).position === 'fixed'
		) {
			return box
		}
		const style = getComputedStyle(element.parentElement)
		if (style.overflowX === 'visible' && style.overflowY === 'visible') return clipped(element.parentElement, box)
		const edge = element.parentElement.getBoundingClientRect()
		return clipped(element.parentElement, {
			bottom: Math.min(box.bottom, edge.bottom),
			left: Math.max(box.left, edge.left),
			right: Math.min(box.right, edge.right),
			top: Math.max(box.top, edge.top)
		})
	}
	function drawn(element) {
		const rect = element.getBoundingClientRect()
		return clipped(element, {bottom: rect.bottom, left: rect.left, right: rect.right, top: rect.top})
	}
	/** @param {Map<Element, {bottom: number, left: number, right: number, top: number}>} boxes */
	function overlapping(first, second, boxes) {
		if (first.contains(second) || second.contains(first) || overlay(first) || overlay(second)) return false
		const a = boxes.get(first)
		const b = boxes.get(second)
		const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
		const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
		return overlapX > 2 && overlapY > 2
	}
	function regionOf(element) {
		return (
			element.closest('[role="region"], [role="dialog"], section, article, main, [data-slot="card"]') || document.body
		)
	}
	// Any CSS color, oklch included, as sRGB channels 0–255 and alpha 0–1.
	function channels(color) {
		paint.clearRect(0, 0, 1, 1)
		paint.fillStyle = color
		paint.fillRect(0, 0, 1, 1)
		const pixel = paint.getImageData(0, 0, 1, 1).data
		return [pixel[0], pixel[1], pixel[2], pixel[3] / 255]
	}
	function over(top, bottom) {
		return [0, 1, 2].map(index => top[index] * top[3] + bottom[index] * (1 - top[3]))
	}
	// The canvas under the root: Chrome's dark canvas when the page's color scheme, declared in CSS or its color-scheme meta, resolves to dark.
	function canvas() {
		const declared = getComputedStyle(document.documentElement).colorScheme
		const schemes = (
			(declared === 'normal' && document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')) ||
			declared
		).split(/\s+/u)
		if (
			schemes.includes('dark') &&
			(!schemes.includes('light') || matchMedia('(prefers-color-scheme: dark)').matches)
		) {
			return [18, 18, 18]
		}
		return [255, 255, 255]
	}
	const base = canvas()
	// The opaque color behind an element: every ancestor's background composited from the root down onto the canvas.
	function backdrop(element) {
		if (!element) return base
		return over(channels(getComputedStyle(element).backgroundColor), backdrop(element.parentElement))
	}
	function luminance(rgb) {
		const linear = rgb.map(value => {
			const unit = value / 255
			if (unit <= 0.04045) return unit / 12.92
			return ((unit + 0.055) / 1.055) ** 2.4
		})
		return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
	}
	function ratio(first, second) {
		return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
	}
	function contrast(element) {
		const behind = backdrop(element)
		return ratio(luminance(over(channels(getComputedStyle(element).color), behind)), luminance(behind))
	}
	function large(element) {
		const style = getComputedStyle(element)
		const size = Number.parseFloat(style.fontSize)
		return size >= 24 || (size >= 18.66 && Number.parseInt(style.fontWeight, 10) >= 700)
	}
	// Pairs of controls that overlap: each is compared with the next fifty by left edge, which bounds the work on a page of thousands.
	function overlaps(elements) {
		const boxes = new Map(elements.map(element => [element, drawn(element)]))
		const sorted = [...elements].sort((first, second) => boxes.get(first).left - boxes.get(second).left)
		return sorted
			.flatMap((first, index) =>
				sorted
					.slice(index + 1, index + 51)
					.filter(second => overlapping(first, second, boxes))
					.map(second => `${describe(first)} ↔ ${describe(second)}`)
			)
			.slice(0, 15)
	}

	function sleep(ms) {
		return new Promise(resolve => {
			setTimeout(resolve, ms)
		})
	}
	// A transition caught midway, such as a theme switch, is read once it settles; what still runs after three seconds or repeats forever is left out of the contrast check and named instead.
	const finite = document
		.getAnimations()
		.filter(
			animation => animation.playState === 'running' && animation.effect?.getComputedTiming().endTime !== Infinity
		)
	await Promise.race([Promise.allSettled(finite.map(animation => animation.finished)), sleep(3000)])
	const animated = document
		.getAnimations()
		.filter(animation => animation.playState === 'running')
		.map(animation => animation.effect?.target)
		.filter(Boolean)
	function moving(element) {
		return animated.some(target => target.contains(element))
	}

	const all = [...document.querySelectorAll('body *')].filter(visible)
	const controls = all.filter(element =>
		element.matches('button, a[href], [role="button"], [role="menuitem"], [role="tab"], input, select, textarea')
	)
	const loaders = all.filter(element =>
		element.matches('[aria-busy="true"], [data-slot="skeleton"], [role="progressbar"]')
	)
	const errors = all.filter(element =>
		element.matches('[role="alert"], [data-slot="alert"][data-variant="destructive"]')
	)
	const faint = all
		.filter(element => element.children.length === 0 && textOf(element).length > 1)
		.filter(element => !element.closest('[disabled], [aria-disabled="true"]'))
		.filter(element => contrast(element) < 3 || (!large(element) && contrast(element) < 4.5))
	return {
		brokenImages: [...document.images]
			.filter(image => image.complete && image.naturalWidth === 0)
			.map(image => image.src),
		cut: all
			.filter(element => {
				const style = getComputedStyle(element)
				const clipsX =
					(['hidden', 'clip'].includes(style.overflowX) || style.textOverflow === 'ellipsis') &&
					element.scrollWidth > element.clientWidth + 1
				const clipsY = ['hidden', 'clip'].includes(style.overflowY) && element.scrollHeight > element.clientHeight + 1
				return (clipsX || clipsY) && textOf(element)
			})
			.map(describe),
		errorWhileLoading: errors
			.filter(
				error =>
					error.closest('[aria-busy="true"]') ||
					loaders.some(loader => regionOf(loader.parentElement || loader) === regionOf(error))
			)
			.map(describe),
		errors: errors.map(describe),
		inTransition: faint.filter(moving).slice(0, 15).map(describe),
		lowContrast: faint
			.filter(element => !moving(element))
			.slice(0, 15)
			.map(element => `${describe(element)} ${contrast(element).toFixed(1)}:1`),
		overlaps: overlaps(controls),
		pageOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
		repeatedActions: repeated(controls.map(nameOf).filter(Boolean)),
		// The same text twice in one place: an element repeating its previous sibling, as a duplicated row or a label shown beside itself. Text repeated in separate places, such as several charts' axes or one title held in several jobs, is content.
		repeatedText: all
			.filter(
				element =>
					element.previousElementSibling &&
					visible(element.previousElementSibling) &&
					/\p{L}/u.test(textOf(element)) &&
					textOf(element.previousElementSibling) === textOf(element)
			)
			.slice(0, 15)
			.map(describe),
		unnamed: controls.filter(element => !nameOf(element)).map(describe),
		viewport: `${innerWidth}×${innerHeight}`
	}
}
