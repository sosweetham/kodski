/**
 * Mouse wheels on a page that snaps to whole screens.
 *
 * The browser moves the page by what one click of the wheel is worth on that computer, then snaps to the
 * nearest screen. When the scroll speed is set low, one click is worth a few pixels, the nearest screen is
 * the one you are on, and the page springs back: you can roll for a while and go nowhere.
 *
 * So every click is measured (pixels, or lines and pages turned into pixels). If the click lands somewhere the
 * page may rest, the browser scrolls as usual. If it would fall short, the click is taken as "next screen" and
 * the page is carried there. A stream of events (a trackpad, a free-spinning wheel) is left to the browser,
 * which follows the fingers and snaps by itself.
 */
export function wheelPages(node: HTMLElement) {
	/** a second event this soon after the first means a stream, not a click */
	const STREAM_MS = 35;
	/** a pause this long ends a gesture */
	const GESTURE_MS = 150;

	/** where the page may rest: [from, to] in scrollTop, top to bottom */
	let rests: [number, number][] = [];
	let measured = '';
	const measure = () => {
		const key = `${node.scrollHeight}:${node.clientHeight}:${node.clientWidth}`;
		if (key === measured) return;
		measured = key;
		const box = node.getBoundingClientRect();
		const screen = node.clientHeight;
		const end = node.scrollHeight - screen;
		const points = new Set<number>([0]);
		for (const el of node.querySelectorAll<HTMLElement>('*')) {
			const align = getComputedStyle(el).scrollSnapAlign.split(' ')[0];
			if (!align || align === 'none') continue;
			const r = el.getBoundingClientRect();
			if (!r.height) continue;
			const top = r.top - box.top + node.scrollTop;
			const at =
				align === 'center'
					? top + r.height / 2 - screen / 2
					: align === 'end'
						? top + r.height - screen
						: top;
			points.add(Math.round(Math.min(end, Math.max(0, at))));
		}
		const sorted = [...points].sort((a, b) => a - b);
		// a screen taller than the window may rest anywhere that still shows only that screen
		rests = sorted.map((p, i) => [
			p,
			i + 1 < sorted.length ? Math.max(p, sorted[i + 1] - screen) : Math.max(p, end)
		]);
	};

	/** the next place to rest past `from`, going down or up */
	const next = (from: number, down: boolean) => {
		if (down) {
			const r = rests.find(([, b]) => b > from + 1);
			return r && (r[0] > from + 1 ? r[0] : r[1]);
		}
		for (let i = rests.length - 1; i >= 0; i--) {
			const [a, b] = rests[i];
			if (a < from - 1) return b < from - 1 ? b : a;
		}
	};

	/** something between the pointer and the page that still has room to scroll this way keeps the wheel */
	const inner = (target: EventTarget | null, down: boolean) => {
		for (let el = target as HTMLElement | null; el && el !== node; el = el.parentElement) {
			if (el.scrollHeight <= el.clientHeight + 1) continue;
			const flow = getComputedStyle(el).overflowY;
			if (flow !== 'auto' && flow !== 'scroll') continue;
			if (down ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 1) return true;
		}
		return false;
	};

	/** a click by its own account: lines or pages, or a whole notch on a device that does not report pixels */
	const notch = (e: WheelEvent) => {
		if (e.deltaMode !== 0) return true;
		const legacy = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
		return !!legacy && legacy % 120 === 0 && Math.abs(legacy + e.deltaY * 3) > 1;
	};

	let turning = false;
	/** after a turn: what is left of the same push (a trackpad's glide) must not turn again */
	let cooling = false;
	let stream = false;
	let held: number | undefined;
	let wait: ReturnType<typeof setTimeout> | undefined;
	let settle: ReturnType<typeof setTimeout> | undefined;
	let lastAt = 0;
	let lastSize = 0;

	let goal = 0;
	const done = () => {
		clearTimeout(settle);
		turning = false;
	};
	/** the end of some other scroll (the one this turn cut short, say) is not the end of the turn */
	const arrived = () => {
		if (turning && Math.abs(node.scrollTop - goal) <= 2) done();
	};
	const turn = (to: number) => {
		turning = true;
		cooling = true;
		goal = to;
		node.scrollTo({ top: to });
		// scrollend where the browser has it; the timer covers the rest, and a turn something else interrupted
		clearTimeout(settle);
		settle = setTimeout(done, 900);
	};

	const onWheel = (e: WheelEvent) => {
		if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
		const px =
			e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * node.clientHeight : e.deltaY;
		const size = Math.abs(px);
		const now = performance.now();
		const gap = now - lastAt;
		const before = lastSize;
		lastAt = now;
		lastSize = size;
		if (gap > GESTURE_MS) {
			stream = false;
			cooling = false;
		}
		if (turning) return e.preventDefault();
		if (cooling) {
			// a glide gets weaker with every event; a new click or a new push does not
			if (gap < 100 && (size < before || size <= 2)) return e.preventDefault();
			cooling = false;
			stream = false;
		}
		if (stream || inner(e.target, px > 0)) return;

		measure();
		const from = node.scrollTop;
		const lands = from + px;
		if (rests.some(([a, b]) => lands >= a - 1 && lands <= b + 1)) return;
		const to = next(from, px > 0);
		if (to === undefined) return;

		if (held !== undefined) {
			// a second event right behind the first: a stream, so it is the browser's from here
			clearTimeout(wait);
			held = undefined;
			stream = true;
			return;
		}
		e.preventDefault();
		if (notch(e)) return turn(to);
		held = to;
		wait = setTimeout(() => {
			const go = held;
			held = undefined;
			if (go !== undefined) turn(go);
		}, STREAM_MS);
	};

	node.addEventListener('wheel', onWheel, { passive: false });
	node.addEventListener('scrollend', arrived);
	return {
		destroy() {
			node.removeEventListener('wheel', onWheel);
			node.removeEventListener('scrollend', arrived);
			clearTimeout(wait);
			clearTimeout(settle);
		}
	};
}
