import type { Attachment } from 'svelte/attachments';

/**
 * Reports whether an element is near the visible part of its scroll root, so WebGL canvases
 * can mount just before they scroll in and unmount once they are far away (phones only allow
 * about 8 live contexts). The leave margin is a bit wider than the enter one, so a canvas sitting
 * right at the edge does not remount on every small scroll. Margins stay small on purpose: every
 * canvas kept alive off-screen counts against that budget.
 * Scroll root: the home page's `.snap-y` container, otherwise `#page`.
 */
export const nearViewport =
	(onChange: (near: boolean) => void, enter = '0px', leave = '5%'): Attachment<HTMLElement> =>
	(el) => {
		const root = el.closest<HTMLElement>('.snap-y') ?? document.getElementById('page');
		const enterIo = new IntersectionObserver(
			(entries) => entries.some((e) => e.isIntersecting) && onChange(true),
			{ root, rootMargin: `${enter} 0px` }
		);
		const leaveIo = new IntersectionObserver(
			(entries) => entries.every((e) => !e.isIntersecting) && onChange(false),
			{ root, rootMargin: `${leave} 0px` }
		);
		enterIo.observe(el);
		leaveIo.observe(el);
		return () => {
			enterIo.disconnect();
			leaveIo.disconnect();
		};
	};
