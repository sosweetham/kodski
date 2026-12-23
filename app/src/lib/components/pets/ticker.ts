/** One requestAnimationFrame loop shared by every pet, paused while the tab is hidden. */
const subscribers = new Set<() => void>();
let frame = 0;
let listening = false;

function tick() {
	frame = requestAnimationFrame(tick);
	for (const fn of subscribers) fn();
}

function start() {
	if (!frame && subscribers.size && !document.hidden) frame = requestAnimationFrame(tick);
}

function stop() {
	cancelAnimationFrame(frame);
	frame = 0;
}

export function onFrame(fn: () => void) {
	subscribers.add(fn);
	if (!listening) {
		listening = true;
		document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
	}
	start();
	return () => {
		subscribers.delete(fn);
		if (!subscribers.size) stop();
	};
}
