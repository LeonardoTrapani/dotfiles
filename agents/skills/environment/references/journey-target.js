// What a step can find on the page, and where it is: names the way the accessibility tree reads them, then their boxes. `layer` is the cursor overlay, which is never a target.
/** @param {HTMLElement} layer */
function journeyTargets(layer) {
	function sleep(ms) {
		return new Promise(resolve => {
			setTimeout(resolve, ms)
		})
	}
	function faded(element) {
		if (!element) return false
		return getComputedStyle(element).opacity === '0' || faded(element.parentElement)
	}
	function shown(element) {
		const rect = element.getBoundingClientRect()
		return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden' && !faded(element)
	}
	function words(text) {
		return (text || '').trim().replaceAll(/\s+/gu, ' ')
	}
	function squashed(text) {
		return (text || '').replaceAll(/\s+/gu, '')
	}
	function ownLabel(element) {
		return (
			words(
				(element.getAttribute('aria-labelledby') || '')
					.split(' ')
					.filter(Boolean)
					.map(id => document.getElementById(id)?.textContent)
					.join(' ')
			) || words(element.getAttribute('aria-label'))
		)
	}
	// Content as the accessibility tree reads it: a child's own label stands for its text, hidden children add nothing and a block-level child is a separate word.
	/** @param {Node} node @returns {string} */
	function contentOf(node) {
		if (node instanceof Text) return node.data
		if (!(node instanceof Element) || node.matches('[aria-hidden="true"],script,style,template')) return ''
		const style = getComputedStyle(node)
		if (style.display === 'none' || style.visibility === 'hidden') return ''
		const text = ownLabel(node) || [...node.childNodes].map(contentOf).join('')
		if (style.display.startsWith('inline')) return text
		return ` ${text} `
	}
	// The name the accessibility tree gives a row, cell or control: its labelling, a field's label, its content, then its title or placeholder.
	function nameOf(element) {
		const names = [
			ownLabel(element),
			[...(element.labels || [])].map(label => label.textContent).join(' '),
			contentOf(element),
			element.getAttribute('title'),
			element.getAttribute('placeholder')
		]
		return names.map(words).find(Boolean) || ''
	}
	// A target is a CSS selector when it parses as one and uses selector syntax; anything else is a name.
	/** @param {string} target */
	function selects(target) {
		return /[#.[:>]/u.test(target) && CSS.supports(`selector(${target})`)
	}
	function query(target, pool) {
		if (selects(target)) return [...document.querySelectorAll(target)].find(shown)
		const text = squashed(target)
		const hits = [...document.querySelectorAll(pool)].filter(
			element =>
				!layer.contains(element) &&
				(squashed(element.textContent).includes(text) ||
					element.matches('[aria-label],[aria-labelledby],[title],[placeholder]') ||
					element.labels?.length > 0) &&
				nameOf(element) === target &&
				shown(element)
		)
		// The innermost element carrying the name, so a row's button wins over the row.
		return hits.find(element => !hits.some(other => other !== element && element.contains(other)))
	}
	/** @param {Element} element */
	function boxOf(element) {
		const rect = element.getBoundingClientRect()
		return [rect.left, rect.top, rect.right, rect.bottom]
	}
	// The boxes of what a step marks: every visible match of a selector, or the one element a name gives.
	/** @param {string | string[] | undefined} targets @returns {number[][]} */
	function boxesOf(targets) {
		return [targets ?? []].flat().flatMap(target => {
			if (selects(target)) return [...document.querySelectorAll(target)].filter(shown).map(boxOf)
			return [query(target, 'body *')].filter(Boolean).map(boxOf)
		})
	}
	// Targets may still be loading, so each one gets eight seconds to appear.
	/** @param {number} waited */
	async function find(name, pool, waited) {
		const element = query(name, pool)
		if (element) return element
		if (waited >= 8000) throw new Error(`no visible target "${name}"`)
		await sleep(200)
		return find(name, pool, waited + 200)
	}
	// A step matches another only by name and kind of place: a field in a dialog is not the same field inline.
	/** @param {Element} element */
	function placeOf(element) {
		const within = element.closest('dialog,[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"]')
		if (!within) return 'page'
		return `${within.getAttribute('role') || 'dialog'} ${ownLabel(within)}`.trim()
	}
	// The row around a target, so the cut doesn't slice through the text beside it.
	/** @param {Element} element @param {number[]} box */
	function line(element, box) {
		const row = element.parentElement?.getBoundingClientRect()
		// A `display: contents` parent has no box of its own.
		if (!row || row.width === 0 || row.height > (box[3] - box[1]) * 3) return []
		return [[row.left, row.top, row.right, row.bottom]]
	}
	/** @param {number[]} box */
	function seen(box) {
		return [Math.max(0, box[0]), Math.max(0, box[1]), Math.min(innerWidth, box[2]), Math.min(innerHeight, box[3])]
	}
	/** @param {number[]} box */
	function spot(box) {
		return {x: box[0] + Math.min((box[2] - box[0]) / 2, 80), y: box[1] + (box[3] - box[1]) * 0.6}
	}
	return {boxOf, boxesOf, find, line, placeOf, query, seen, shown, sleep, spot}
}
