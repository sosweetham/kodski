<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * vga-verilog (2023) driving a slow monitor. Every tick of the circuit in VgaCircuit.ts is one dot of
	 * the beam's path, so the picture, the blank parts and both pulses fall where the circuit puts them.
	 */
	import { onMount } from 'svelte';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import { inview } from '$lib/journey/inview';
	import { Circuit, REPAIRED, WRITTEN, convert } from './VgaCircuit';

	const CLOCK = 40_000_000; // ticks a second on the real wire
	const speeds = [
		{ ticks: 60, name: '60 ticks a second' },
		{ ticks: 1056, name: 'a line a second' },
		{ ticks: 1056 * 20, name: '20 lines a second' },
		{ ticks: 1056 * 157, name: 'a picture every 4 seconds' },
		{ ticks: 1056 * 628, name: 'a picture every second' }
	];

	let repaired = $state(true);
	let speed = $state(3);
	let playing = $state(false);
	let visible = $state(false);
	let canvas = $state<HTMLCanvasElement>();
	/** where the demo opens: halfway down its second picture */
	const START = { x: 559, y: 380 };
	/** the last tick, as the page shows it */
	let now = $state({ ...START, on: true, color: 0xe2424a, hsync: false, vsync: false });
	/** the level of each pulse along a line and down a frame, read off the running circuit */
	let trace = $state({ line: '', frame: '' });

	const wiring = $derived(repaired ? REPAIRED : WRITTEN);
	const W = $derived(wiring.lastTick + 1);
	const H = $derived(wiring.lastLine + 1);
	const slower = $derived(Math.round(CLOCK / speeds[speed].ticks).toLocaleString('en-US'));
	const hex = $derived(`#${now.color.toString(16).padStart(6, '0')}`);
	const doing = $derived(
		now.on
			? `drawing ${hex}`
			: now.vsync
				? 'nothing drawn, back to the top'
				: now.hsync
					? 'nothing drawn, back to the left'
					: 'nothing drawn, waiting'
	);

	let circuit: Circuit | undefined;
	let image: ImageData | undefined;
	let dots: Uint32Array | undefined;

	/** runs the circuit and paints where the beam went; stops early when `until` says so */
	function run(ticks: number, until?: (c: Circuit) => boolean) {
		const ctx = canvas?.getContext('2d');
		if (!circuit || !image || !dots || !ctx) return;
		let top = H;
		let bottom = 0;
		for (let i = 0; i < ticks; i++) {
			circuit.tick();
			const { x, y, on, color } = circuit;
			if (x === 0 && y === 0) {
				// a new picture is drawn over a faded copy of the last one
				for (let d = 0; d < dots.length; d++)
					dots[d] = dots[d] && (dots[d] & 0xffffff) | (96 << 24);
				top = 0;
				bottom = H - 1;
			}
			top = Math.min(top, y);
			bottom = Math.max(bottom, y);
			dots[y * W + x] = on
				? (255 << 24) | ((color & 255) << 16) | (color & 0xff00) | (color >> 16)
				: 0;
			if (until?.(circuit)) break;
		}
		ctx.putImageData(image, 0, 0, 0, top, W, bottom - top + 1);
		const { x, y, on, color, hsync, vsync } = circuit;
		now = { x, y, on, color, hsync, vsync };
	}

	function levels(pulses: boolean[], upright: boolean) {
		const at = (i: number, pulse: boolean) => {
			const high = pulse !== wiring.pulseLow;
			return upright ? `${high ? 18 : 2} ${i}` : `${i} ${high ? 2 : 18}`;
		};
		let d = `M${at(0, pulses[0])}`;
		pulses.forEach((p, i) => {
			if (i && p !== pulses[i - 1]) d += `L${at(i, pulses[i - 1])}L${at(i, p)}`;
		});
		return `${d}L${at(pulses.length, pulses[pulses.length - 1])}`;
	}

	function plugIn() {
		if (!canvas) return;
		const picture = convert(wiring.byColumn);
		const probe = new Circuit(wiring, picture);
		const line: boolean[] = [];
		const frame: boolean[] = [];
		for (let i = 0; i < W * H; i++) {
			probe.tick();
			if (probe.y === 0) line.push(probe.hsync);
			if (probe.x === W - 1) frame.push(probe.vsync);
		}
		trace = { line: levels(line, false), frame: levels(frame, true) };

		circuit = new Circuit(wiring, picture);
		canvas.width = W;
		canvas.height = H;
		image = new ImageData(W, H);
		dots = new Uint32Array(image.data.buffer);
		run(W * H + W * START.y + START.x + 1);
	}
	onMount(() => {
		plugIn();
		playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	function wire(asRepaired: boolean) {
		if (repaired === asRepaired) return;
		repaired = asRepaired;
		plugIn();
	}

	$effect(() => {
		if (!playing || !visible) return;
		const rate = speeds[speed].ticks;
		let last = performance.now();
		let owed = 0;
		let raf = requestAnimationFrame(function loop(t) {
			raf = requestAnimationFrame(loop);
			owed += (Math.min(Math.max(t - last, 0), 100) / 1000) * rate;
			last = t;
			const ticks = Math.floor(owed);
			owed -= ticks;
			if (ticks) run(ticks);
		});
		return () => cancelAnimationFrame(raf);
	});

	function step(ticks: number) {
		playing = false;
		run(ticks);
	}
	/** the circuit only runs forward, so going back means the long way round */
	function runTo(x: number, y: number) {
		playing = false;
		const tx = Math.min(W - 1, Math.max(0, x));
		const ty = Math.min(H - 1, Math.max(0, y));
		run(W * H, (c) => c.x === tx && c.y === ty);
	}
	function tap(event: MouseEvent) {
		if (!event.detail || !canvas) return; // Enter and Space have no position
		const box = canvas.getBoundingClientRect();
		runTo(
			Math.floor(((event.clientX - box.left) / box.width) * W),
			Math.floor(((event.clientY - box.top) / box.height) * H)
		);
	}
	const moves: Record<string, [number, number]> = {
		ArrowUp: [0, -20],
		ArrowDown: [0, 20],
		ArrowLeft: [-40, 0],
		ArrowRight: [40, 0]
	};
	function keydown(event: KeyboardEvent) {
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		runTo(now.x + move[0], now.y + move[1]);
	}
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
	use:inview={{ onchange: (v) => (visible = v) }}
>
	<div class="flex flex-wrap gap-2" role="group" aria-label="which circuit">
		<button type="button" class="pill" aria-pressed={repaired} onclick={() => wire(true)}>
			repaired
		</button>
		<button type="button" class="pill" aria-pressed={!repaired} onclick={() => wire(false)}>
			as I wrote it
		</button>
	</div>

	<div class="scope mt-3">
		<button
			type="button"
			class="screen"
			style:aspect-ratio="{W} / {H}"
			onclick={tap}
			onkeydown={keydown}
			aria-label="The whole signal, blank parts included. Tap a spot, or use the arrow keys, to run the circuit until the beam gets there."
		>
			<canvas bind:this={canvas} width="1056" height="628"></canvas>
			<span class="blank right" aria-hidden="true">nothing drawn</span>
			<span
				class="sweep"
				style:top="{((now.y + 0.5) / H) * 100}%"
				style:width="{(now.x / W) * 100}%"
			></span>
			<span
				class="beam"
				style:left="{((now.x + 0.5) / W) * 100}%"
				style:top="{((now.y + 0.5) / H) * 100}%"
				style:background={now.on ? hex : 'transparent'}
			></span>
		</button>
		<span class="name upright" aria-hidden="true">frame pulse</span>
		<span class="name" aria-hidden="true">line pulse</span>
		<svg class="frame" viewBox="0 0 20 {H}" preserveAspectRatio="none" aria-hidden="true">
			<path d={trace.frame} />
			<line x1="0" x2="20" y1={now.y + 0.5} y2={now.y + 0.5} />
		</svg>
		<svg class="line" viewBox="0 0 {W} 20" preserveAspectRatio="none" aria-hidden="true">
			<path d={trace.line} />
			<line x1={now.x + 0.5} x2={now.x + 0.5} y1="0" y2="20" />
		</svg>
	</div>

	<dl class="m-0 mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
		<div>
			<dt>tick</dt>
			<dd>{now.x}<small> / {W - 1}</small></dd>
		</div>
		<div>
			<dt>line</dt>
			<dd>{now.y}<small> / {H - 1}</small></dd>
		</div>
		<div class:pulse={now.hsync}>
			<dt>line pulse</dt>
			<dd>{now.hsync ? 'on' : 'off'}</dd>
		</div>
		<div class:pulse={now.vsync}>
			<dt>frame pulse</dt>
			<dd>{now.vsync ? 'on' : 'off'}</dd>
		</div>
	</dl>

	<p class="m-0 mt-3 min-h-10 text-sm sm:min-h-5" aria-live="polite">
		{#if playing}
			Running at {speeds[speed].name}, {slower} times slower than the real thing.
		{:else}
			Paused at tick {now.x} of line {now.y}: {doing}.
		{/if}
	</p>

	<div class="mt-2 flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="pill inline-flex w-10 items-center justify-center !px-0"
			aria-label={playing ? 'pause' : 'play'}
			onclick={() => (playing = !playing)}
		>
			{#if playing}<Pause class="size-4" />{:else}<Play class="size-4" />{/if}
		</button>
		<button type="button" class="pill" onclick={() => step(1)}>+1 tick</button>
		<button type="button" class="pill" onclick={() => step(W)}>+1 line</button>
		<label class="flex h-10 min-w-40 flex-1 items-center gap-2 text-sm">
			speed
			<input
				type="range"
				min="0"
				max={speeds.length - 1}
				step="1"
				bind:value={speed}
				aria-valuetext={speeds[speed].name}
			/>
		</label>
	</div>
	<figcaption class="text-muted-foreground mt-2 text-xs">
		The circuit's counters and pulses, copied from the Verilog into JavaScript and slowed down. The
		picture is a small one drawn for this page, and the monitor is imaginary.
	</figcaption>
</figure>

<style>
	.pill {
		height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 0 1rem;
		font-size: 0.875rem;
		font-weight: 700;
	}
	.pill:hover {
		background: var(--accent);
		color: var(--accent-foreground);
	}
	.pill[aria-pressed='true'] {
		background: var(--primary);
		color: var(--primary-foreground);
		border-color: transparent;
	}
	.pill:focus-visible,
	.screen:focus-visible {
		outline: 3px solid var(--ring);
		outline-offset: 2px;
	}
	.scope {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 1.25rem;
		gap: 0.375rem;
	}
	.screen {
		position: relative;
		display: block;
		width: 100%;
		overflow: hidden;
		border-radius: 0.25rem;
		background: repeating-linear-gradient(
			-45deg,
			var(--muted) 0 6px,
			color-mix(in oklab, var(--muted) 80%, var(--foreground)) 6px 7px
		);
		cursor: crosshair;
		touch-action: manipulation;
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
	.blank {
		position: absolute;
		left: 88%;
		top: 47%;
		translate: -50% -50%;
		rotate: 90deg;
		border-radius: 0.25rem;
		padding: 0.125rem 0.5rem;
		background: var(--card);
		color: var(--muted-foreground);
		font-size: 0.75rem;
		white-space: nowrap;
	}
	.sweep {
		position: absolute;
		left: 0;
		height: 1px;
		background: var(--foreground);
		opacity: 0.6;
		pointer-events: none;
	}
	.beam {
		position: absolute;
		width: 12px;
		height: 12px;
		translate: -50% -50%;
		border-radius: 50%;
		box-shadow:
			0 0 0 2px #fff,
			0 0 0 4px #000;
		pointer-events: none;
	}
	.name {
		grid-area: 2 / 1;
		align-self: center;
		padding-left: 0.375rem;
		color: var(--muted-foreground);
		font-size: 0.6875rem;
		line-height: 1;
	}
	.name.upright {
		grid-area: 1 / 2;
		justify-self: center;
		align-self: start;
		padding: 0.375rem 0 0;
		writing-mode: vertical-rl;
	}
	svg {
		grid-area: 2 / 1;
		display: block;
		width: 100%;
		height: 1.25rem;
		overflow: visible;
	}
	svg.frame {
		grid-area: 1 / 2;
		/* as tall as the screen beside it, whatever its own proportions say */
		height: 0;
		min-height: 100%;
	}
	path,
	line {
		fill: none;
		stroke: var(--foreground);
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}
	line {
		stroke: var(--destructive);
	}
	dl > div {
		border: 1px solid var(--border);
		border-radius: 0.375rem;
		padding: 0.375rem 0.625rem;
	}
	dl > .pulse {
		background: var(--primary);
		color: var(--primary-foreground);
		border-color: transparent;
	}
	dt {
		font-size: 0.75rem;
		opacity: 0.75;
	}
	dd {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	small {
		font-size: 0.75rem;
		font-weight: 400;
		opacity: 0.75;
	}
	input {
		min-width: 0;
		flex: 1;
		height: 2.5rem;
		accent-color: var(--primary);
	}
</style>
