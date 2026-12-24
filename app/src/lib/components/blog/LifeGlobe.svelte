<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The home page's ASCII globe, small, with its two knobs out in the open: the size of a character cell and
	 * the density ramp. It mounts (and takes its WebGL context) only while it is on screen.
	 */
	import AsciiGlobe from '$lib/components/AsciiGlobe/AsciiGlobe.svelte';
	import { full } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** emptiest character first, the way the globe reads them */
	const RAMPS = [
		{ name: 'classic', chars: ' .:-=+*#%@' },
		{ name: 'blocks', chars: ' ░▒▓█' },
		{ name: 'binary', chars: ' 01' },
		{ name: 'ham', chars: ' .:hamHAM' }
	];

	let cell = $state(5);
	let ramp = $state(RAMPS[0]);
	let visible = $state(false);
	let w = $state(0);
	let h = $state(0);

	// the same sums the globe does: one pixel of the render target per character, a cell twice as tall as wide
	const cols = $derived(Math.ceil(Math.max(1, w) / cell));
	const rows = $derived(Math.ceil(Math.max(1, h) / (cell * 2)));

	/** the ball's share of the stage's shorter side */
	const FIT = 0.9;
	/** the disc behind it, a cell wider all round so the characters on the edge stay inside */
	const diameter = $derived(Math.round(Math.min(w, h) * FIT) + cell * 2);
</script>

<figure class="not-prose bg-card text-card-foreground my-6 rounded-lg border p-3 sm:p-4">
	<div
		class="stage bg-muted/40 relative isolate h-72 overflow-hidden rounded-md border sm:h-96"
		bind:clientWidth={w}
		bind:clientHeight={h}
		use:inview={{ margin: '150px', onchange: (v) => (visible = v) }}
	>
		<!-- the ball's body: the sea runs out of characters towards the rim, the disc keeps it round -->
		<span class="rim" style:--d="{diameter}px"></span>
		{#if visible}
			<!-- the ramp is read once when the globe starts, so a new ramp is a new globe -->
			{#key ramp.name}
				<AsciiGlobe
					{cell}
					chars={ramp.chars}
					fit={FIT}
					lng={62}
					period={60}
					tilt={[0.3, 0.2]}
					sun={[-0.1, 0.25, 0.96]}
					boxCell={7}
					vignette={false}
				/>
			{/key}
		{/if}
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-2">
		<label class="flex min-w-0 flex-1 basis-56 items-center gap-3 text-sm">
			<span class="shrink-0 font-bold">cell</span>
			<input
				type="range"
				min="3"
				max="14"
				step="1"
				bind:value={cell}
				class="accent-primary h-10 min-w-0 flex-1"
				aria-label="character cell width in pixels"
			/>
			<span class="w-10 shrink-0 text-right font-mono text-xs tabular-nums">{cell}px</span>
		</label>
		<div class="flex flex-wrap gap-1.5" role="group" aria-label="character ramp">
			{#each RAMPS as r (r.name)}
				<button
					type="button"
					class="h-10 rounded-full border px-3 text-sm font-bold transition-colors {ramp.name ===
					r.name
						? 'bg-primary text-primary-foreground border-transparent'
						: 'hover:bg-accent'}"
					aria-pressed={ramp.name === r.name}
					onclick={() => (ramp = r)}>{r.name}</button
				>
			{/each}
		</div>
	</div>

	<figcaption
		class="text-muted-foreground mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm"
	>
		<span>
			WebGL draws <b class="text-foreground tabular-nums">{w ? `${cols} × ${rows}` : '…'}</b> pixels,
		</span>
		<span>
			the page gets <b class="text-foreground tabular-nums">{w ? full(cols * rows) : '…'}</b> characters
			from
		</span>
		<code class="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs whitespace-pre"
			>'{ramp.chars}'</code
		>
	</figcaption>
</figure>

<style>
	.rim {
		position: absolute;
		top: 50%;
		left: 50%;
		z-index: -1;
		width: var(--d);
		height: var(--d);
		translate: -50% -50%;
		border-radius: 50%;
		background: color-mix(in oklab, var(--background) 55%, transparent);
		box-shadow:
			0 0 2rem color-mix(in oklab, var(--primary) 24%, transparent),
			inset 0 0.5rem 2.5rem color-mix(in oklab, var(--primary) 22%, transparent);
	}
</style>
