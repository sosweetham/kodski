/**
 * WebGL set-up and tear-down is slow enough that a dozen canvases doing it in the same frame
 * freeze the page (the twelve logos took over a second to let go of their contexts).
 * Jobs put here run one a frame instead.
 */
const jobs: (() => void)[] = [];
let running = false;

const pump = () => {
	const job = jobs.shift();
	if (!job) {
		running = false;
		return;
	}
	try {
		job();
	} finally {
		requestAnimationFrame(pump);
	}
};

/** Runs the job on a frame of its own. The returned function takes it back out if it has not run yet. */
export const oneAFrame = (job: () => void) => {
	jobs.push(job);
	if (!running) {
		running = true;
		requestAnimationFrame(pump);
	}
	return () => {
		const at = jobs.indexOf(job);
		if (at >= 0) jobs.splice(at, 1);
	};
};

/**
 * A desktop can afford to keep its canvases: there they are paused off screen instead of thrown away,
 * so coming back to a screen costs nothing. Phones only allow a handful of WebGL contexts, so there
 * a canvas still goes when it leaves.
 */
export const keepsCanvases = () =>
	typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
