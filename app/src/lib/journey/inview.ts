export interface InviewOptions {
	/** stop watching after the first time it comes into view */
	once?: boolean;
	/** grow the viewport, e.g. '200px' mounts things a little before they scroll in */
	margin?: string;
	threshold?: number;
	onchange: (visible: boolean) => void;
}

/**
 * `use:inview={{ onchange }}`: tells you when the node enters / leaves its scroll root
 * (the home page scrolls inside `.snap-y`, every other route inside `#page`).
 */
export function inview(node: HTMLElement, options: InviewOptions) {
	const root = node.closest('.snap-y, #page');
	const io = new IntersectionObserver(
		(entries) => {
			const visible = entries.some((e) => e.isIntersecting);
			options.onchange(visible);
			if (visible && options.once) io.disconnect();
		},
		{ root, rootMargin: options.margin ?? '0px', threshold: options.threshold ?? 0 }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
