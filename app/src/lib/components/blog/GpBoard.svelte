<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	import { onMount } from 'svelte';

	/**
	 * gplace's board (2023), small enough to weigh: the same drawing as the list of pixels every visitor
	 * was sent, and as the PNG I planned to send instead. Both sizes are measured, not estimated.
	 * Like its server, it turns down x = 0 and y = 0: `if (!x || !y || …) throw error(400, …)`.
	 */
	const W = 24;
	const H = 15;
	const swatches = ['#6a0dff', '#00c4b3', '#f5a3e8', '#ffd84d', '#e0393e', '#ffffff'];
	const start: Record<string, string> = { p: '#6a0dff', r: '#e0393e', w: '#ffd84d', t: '#00c4b3' };
	const drawing = [
		'',
		'',
		'',
		'   rr  rr      pppppp',
		'  rrrrrrrr    pwwwwwwp',
		'  rrrrrrrr    pwpwwpwp',
		'  rrrrrrrr    pwpwwpwp',
		'   rrrrrr     pwwwwwwp',
		'    rrrr      pwpwwpwp',
		'     rr       pwwppwwp',
		'               pppppp',
		'',
		' tttttttttttttttttttttt'
	];

	let pixels = $state(
		Array.from({ length: W * H }, (_, i) => start[drawing[Math.floor(i / W)]?.[i % W]] ?? '#ffffff')
	);
	let color = $state('#6a0dff');
	let x = $state(12);
	let y = $state(7);
	let picking = $state(false);
	let refused = $state(false);
	let canvas = $state<HTMLCanvasElement>();
	let png = $state<number>();

	/** what every visitor downloaded */
	const list = $derived(
		JSON.stringify(pixels.map((c, i) => ({ x: i % W, y: Math.floor(i / W), color: c }))).length
	);
	const size = (bytes: number) => `${bytes.toLocaleString('en-US')} bytes`;

	onMount(() => {
		// draws again, and weighs the picture again, whenever a pixel changes
		return $effect.root(() => {
			$effect(() => {
				const ctx = canvas?.getContext('2d');
				if (!canvas || !ctx) return;
				pixels.forEach((c, i) => {
					ctx.fillStyle = c;
					ctx.fillRect(i % W, Math.floor(i / W), 1, 1);
				});
				canvas.toBlob((blob) => (png = blob?.size));
			});
		});
	});

	function place() {
		refused = !x || !y;
		if (!refused) pixels[y * W + x] = color;
	}
	function click(event: MouseEvent) {
		// Enter and Space click too, without a position: they place where the marker is
		if (event.detail && canvas) {
			const box = canvas.getBoundingClientRect();
			x = Math.min(W - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * W)));
			y = Math.min(H - 1, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * H)));
		}
		picking = true;
		place();
	}
	const moves: Record<string, [number, number]> = {
		ArrowUp: [0, -1],
		ArrowDown: [0, 1],
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0]
	};
	function keydown(event: KeyboardEvent) {
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		picking = true;
		refused = false;
		x = (x + move[0] + W) % W;
		y = (y + move[1] + H) % H;
	}
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<button
		type="button"
		class="board"
		onclick={click}
		onkeydown={keydown}
		aria-label="A board of {W} by {H} pixels. The arrow keys move the marker, Enter places a pixel."
	>
		<canvas bind:this={canvas} width={W} height={H}></canvas>
		{#if picking}
			<span
				class="marker"
				style:left="{(x / W) * 100}%"
				style:top="{(y / H) * 100}%"
				style:width="{100 / W}%"
				style:height="{100 / H}%"
			></span>
		{/if}
	</button>

	<div class="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="colour">
		{#each swatches as swatch (swatch)}
			<button
				type="button"
				class="swatch"
				style:background={swatch}
				aria-label="colour {swatch}"
				aria-pressed={color === swatch}
				onclick={() => (color = swatch)}
			></button>
		{/each}
		<label class="any">
			<input type="color" bind:value={color} />
			<span>any colour</span>
		</label>
	</div>

	<p class="m-0 mt-3 min-h-5 text-sm" aria-live="polite">
		{#if refused}
			<strong class="text-destructive">Invalid color or position!</strong> ({x}, {y})
		{:else if picking}
			Pixel ({x}, {y})
		{:else}
			Tap a pixel to paint it.
		{/if}
	</p>

	<dl class="m-0 mt-3 grid grid-cols-2 gap-2 text-sm">
		<div class="bg-muted/40 rounded-md border p-2.5">
			<dt class="text-muted-foreground text-xs">as a list, what I sent</dt>
			<dd class="m-0 text-lg font-bold tabular-nums sm:text-2xl">{size(list)}</dd>
		</div>
		<div class="bg-muted/40 rounded-md border p-2.5">
			<dt class="text-muted-foreground text-xs">as a picture, the plan</dt>
			<dd class="m-0 text-lg font-bold tabular-nums sm:text-2xl">{png ? size(png) : '…'}</dd>
		</div>
	</dl>
	<figcaption class="text-muted-foreground mt-2 text-xs">
		A tiny board, weighed in your browser before any compression on the way. Nothing you draw is
		sent anywhere.
	</figcaption>
</figure>

<style>
	.board {
		position: relative;
		display: block;
		width: 100%;
		border: 1px solid var(--border);
		border-radius: 0.375rem;
		overflow: hidden;
		cursor: crosshair;
		touch-action: manipulation;
	}
	.board:focus-visible {
		outline: 3px solid var(--ring);
		outline-offset: 2px;
	}
	canvas {
		display: block;
		width: 100%;
		image-rendering: pixelated;
		background: #fff;
	}
	.marker {
		position: absolute;
		box-shadow:
			inset 0 0 0 2px #000,
			0 0 0 1px #fff;
		pointer-events: none;
	}
	.swatch {
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: 0.375rem;
	}
	.swatch[aria-pressed='true'] {
		outline: 3px solid var(--foreground);
		outline-offset: 1px;
	}
	.any {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
	}
	.any input {
		width: 2.5rem;
		height: 2.5rem;
		cursor: pointer;
	}
</style>
