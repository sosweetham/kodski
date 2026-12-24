<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * Kenbu's swing grace, seen from the side and slowed down. Over a streamed headset the note you
	 * see is behind the note the game judges; grace tests the swing against copies of the note
	 * taken back along its flight. The loop in `judge` follows game/cutter.gd `_try_cut`; the hit
	 * box here is a sketch.
	 */
	import { onMount } from 'svelte';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import { inview } from '$lib/journey/inview';

	const NJS = 18; // note jump speed, metres a second
	const AHEAD = 5; // metres of lane before the blade
	const BEHIND = 1.5; // and past it
	const NOTE = 0.6; // the note's edge, metres
	const REACH = 0.4; // how far from the blade a cut still lands (sketch)
	const GRACE_SPACING = 0.25; // metres between rewound copies, as in the cutter
	const SLOWMO = 6;
	const REST = 900; // ms between notes

	let lag = $state(56);
	let graceOn = $state(true);
	let auto = $state(true);
	let running = $state(true);
	let visible = $state(false);
	let width = $state(320);
	/** where the note is, metres ahead of the blade */
	let real = $state(AHEAD);
	/** which one the swing cut: 0 the note itself, k its kth copy, -1 none */
	let verdict = $state<number | null>(null);
	let cuts = $state(0);
	let misses = $state(0);

	const lagM = $derived((lag / 1000) * NJS);
	const graceM = $derived(graceOn ? lagM : 0);
	const copies = $derived(graceM > 0 ? Math.max(Math.ceil(graceM / GRACE_SPACING), 1) : 0);
	/** the note itself, then its copies, each a step further back along the flight */
	const rewound = $derived(
		Array.from({ length: copies }, (_, k) => real + (graceM * (k + 1)) / copies)
	);
	const seen = $derived(real + lagM);
	const ppm = $derived(width / (AHEAD + BEHIND));
	const px = (m: number) => (m + BEHIND) * ppm;

	/** as the cutter does: the note first, then each copy, first hit wins */
	const judge = () => [real, ...rewound].findIndex((x) => Math.abs(x) <= REACH);
	/** standing still (the note you see is at the blade) the verdict follows the sliders */
	const shown = $derived(running ? verdict : judge());

	let doneAt = 0;
	function settle(cut: number) {
		verdict = cut;
		if (cut >= 0) cuts++;
		else misses++;
		doneAt = performance.now();
	}
	const swing = () => running && verdict === null && settle(judge());

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) running = false;
		let last = performance.now();
		let raf = requestAnimationFrame(function loop(now) {
			raf = requestAnimationFrame(loop);
			const dt = Math.min(now - last, 50);
			last = now;
			if (!visible || !running) return;
			// a cut note stops where it was cut; a missed one flies on
			if (verdict === null || verdict < 0) real -= (NJS * dt) / 1000 / SLOWMO;
			if (verdict === null) {
				if (auto && seen <= 0) swing();
				else if (seen < -BEHIND) settle(-1);
			} else if (now - doneAt > REST) {
				real = AHEAD;
				verdict = null;
			}
		});
		return () => cancelAnimationFrame(raf);
	});

	$effect(() => {
		if (!running) real = -lagM;
	});
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
	use:inview={{ onchange: (v) => (visible = v) }}
>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		class="lane bg-muted/60 relative h-36 touch-pan-y overflow-hidden rounded-md border select-none sm:h-44"
		style:--m="{ppm}px"
		style:--note="{NOTE * ppm}px"
		bind:clientWidth={width}
		onclick={swing}
	>
		<span class="blade" class:flash={shown !== null} style:left="{px(0)}px"></span>
		<span class="label" style:left="{px(0)}px" style:bottom="0.3rem">blade</span>

		{#each rewound as x, k (k)}
			<span class="note copy" class:won={shown === k + 1} style:left="{px(x)}px"></span>
		{/each}
		<span class="note real" class:won={shown === 0} style:left="{px(real)}px"></span>
		{#if lag > 0}<span class="label" style:left="{px(real)}px" style:top="0.3rem">real</span>{/if}
		{#if !(running && shown !== null && shown >= 0)}
			<span class="note seen" style:left="{px(seen)}px">→</span>
			<span class="label strong" style:left="{px(seen)}px" style:top="0.3rem">seen</span>
		{/if}

		{#if shown !== null}
			<span
				class="gotham-ultra absolute right-3 bottom-2 text-3xl leading-none sm:text-4xl {shown >= 0
					? 'text-primary'
					: 'text-destructive'}">{shown >= 0 ? 'CUT' : 'MISS'}</span
			>
		{/if}
	</div>

	<div
		class="text-muted-foreground mt-2 flex flex-wrap justify-between gap-x-4 font-mono text-xs"
	>
		<span
			>{lag} ms late = <b class="text-foreground">{lagM.toFixed(1)} m</b> of flight{copies
				? `, ${copies} copies`
				: ''}</span
		>
		<span class="tabular-nums">cut {cuts} · missed {misses}</span>
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="h-10 rounded-full border px-4 text-sm font-bold transition-colors {graceOn
				? 'bg-primary text-primary-foreground border-transparent'
				: 'hover:bg-accent'}"
			aria-pressed={graceOn}
			onclick={() => (graceOn = !graceOn)}
		>
			grace {graceOn ? 'auto' : 'off'}
		</button>
		<button
			type="button"
			class="h-10 rounded-full border px-4 text-sm font-bold transition-colors {auto
				? 'hover:bg-accent'
				: 'bg-tertiary text-background border-transparent'}"
			onclick={() => (auto ? (auto = false) : swing())}
		>
			{auto ? 'let me swing' : 'swing!'}
		</button>
		<button
			type="button"
			class="hover:bg-accent inline-flex size-10 items-center justify-center rounded-full border transition-colors"
			aria-label={running ? 'freeze at the swing' : 'play'}
			onclick={() => {
				running = !running;
				verdict = null;
				if (running) real = AHEAD;
			}}
		>
			{#if running}<Pause class="size-4" />{:else}<Play class="size-4" />{/if}
		</button>
	</div>

	<label class="text-muted-foreground mt-2 flex items-center gap-2 font-mono text-xs">
		<span class="w-9 shrink-0">lag</span>
		<input
			type="range"
			min="0"
			max="150"
			step="1"
			bind:value={lag}
			class="accent-primary h-10 min-w-0 flex-1"
			aria-label="how far the picture is behind your hands, in milliseconds"
		/>
		<span class="w-14 shrink-0 text-right tabular-nums">{lag} ms</span>
	</label>
</figure>

<style>
	/* a line every metre, counted from the blade */
	.lane {
		background-image: linear-gradient(
			90deg,
			color-mix(in oklab, var(--foreground) 12%, transparent) 1px,
			transparent 1px
		);
		background-size: var(--m) 100%;
		background-position: calc(var(--m) * 0.5) 0;
		cursor: pointer;
	}
	.blade {
		position: absolute;
		top: 12%;
		bottom: 12%;
		width: 4px;
		border-radius: 4px;
		transform: translateX(-50%);
		background: var(--tertiary);
		box-shadow: 0 0 12px var(--tertiary);
		transition: box-shadow 150ms;
	}
	.blade.flash {
		box-shadow: 0 0 26px 4px var(--tertiary);
	}
	.note {
		position: absolute;
		top: 50%;
		width: var(--note);
		height: var(--note);
		border-radius: 18%;
		transform: translate(-50%, -50%);
		display: grid;
		place-items: center;
		pointer-events: none;
	}
	.seen {
		background: var(--primary);
		color: var(--primary-foreground);
		font-weight: 900;
		font-size: calc(var(--note) * 0.6);
		line-height: 1;
		transform: translate(-50%, -50%) scaleX(-1);
	}
	.real {
		border: 2px dashed var(--foreground);
	}
	.copy {
		border: 1px dashed color-mix(in oklab, var(--foreground) 45%, transparent);
	}
	.won {
		border-style: solid;
		border-width: 3px;
		border-color: var(--primary);
		background: color-mix(in oklab, var(--primary) 30%, transparent);
	}
	.label {
		position: absolute;
		transform: translateX(-50%);
		font-family: ui-monospace, monospace;
		font-size: 0.75rem;
		color: var(--muted-foreground);
		pointer-events: none;
	}
	.label.strong {
		font-weight: 700;
		color: var(--foreground);
	}
</style>
