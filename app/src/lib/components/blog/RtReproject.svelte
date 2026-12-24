<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * What a streamed headset does with a late picture. A head sways, the picture on screen was
	 * drawn for where the head was `lag` ms ago. With the pose tag the compositor slides the picture
	 * back to where the world is; without it the world swims. A sketch in one axis, not OpenLoop's code.
	 */
	import { onMount } from 'svelte';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import { inview } from '$lib/journey/inview';

	const FOV = 70; // degrees across the stage
	const SWING = 22; // degrees each way
	const PERIOD = 2000; // ms per sway
	const STALL = 1000; // ms, the hitch a held frame rides out untouched
	const MEASURED = 64; // ms, where the latency settles on a Quest 3 at 90 Hz
	const things = [
		{ at: -44, src: '/emojis/ferris.png' },
		{ at: -22, src: '/emojis/blobfoxcomputer.png' },
		{ at: 0, src: '/emojis/vibingkirby.gif' },
		{ at: 22, src: '/emojis/gopherdance.gif' },
		{ at: 44, src: '/emojis/blobfoxbongo.png' }
	];

	let lag = $state(MEASURED);
	let tagged = $state(true);
	let auto = $state(true);
	let visible = $state(false);
	let head = $state(0);
	/** the head angle the picture on screen was drawn for */
	let shown = $state(0);
	let stalled = $state(false);
	let width = $state(320);

	const ppd = $derived(width / FOV);
	const off = $derived(tagged ? 0 : Math.abs(head - shown));
	const x = (at: number, yaw: number) => width / 2 + (at - yaw) * ppd;

	let stallUntil = 0;
	let trail: { t: number; yaw: number }[] = [];
	const yawAt = (t: number) => {
		for (let i = trail.length - 1; i >= 0; i--) if (trail[i].t <= t) return trail[i].yaw;
		return trail[0]?.yaw ?? head;
	};

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) auto = false;
		let clock = 0;
		let last = performance.now();
		let raf = requestAnimationFrame(function loop(now) {
			raf = requestAnimationFrame(loop);
			const dt = Math.min(now - last, 50);
			last = now;
			if (!visible) return;
			if (auto) {
				clock += dt;
				head = SWING * Math.sin((clock / PERIOD) * 2 * Math.PI);
			}
			trail.push({ t: now, yaw: head });
			if (trail.length > 240) trail = trail.slice(-120);
			stalled = now < stallUntil;
			if (!stalled) shown = yawAt(now - lag);
		});
		return () => cancelAnimationFrame(raf);
	});

	const stall = () => (stallUntil = performance.now() + STALL);
	const fmt = (deg: number) => `${deg < 0 ? '−' : ''}${Math.abs(deg).toFixed(1)}°`;
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
	use:inview={{ onchange: (v) => (visible = v) }}
>
	<!-- the view through the headset -->
	<div
		class="stage relative h-40 overflow-hidden rounded-md border sm:h-48"
		bind:clientWidth={width}
	>
		<!-- the picture off the Mac: drawn for `shown`, slid to `head` when its pose came with it -->
		<div
			class="picture absolute inset-0"
			class:stalled
			style:transform="translateX({tagged ? (shown - head) * ppd : 0}px)"
			style:background-position="{-shown * ppd}px 0"
		>
			{#each things as thing (thing.at)}
				<img
					src={thing.src}
					alt=""
					class="thing"
					style:left="{x(thing.at, shown)}px"
					loading="lazy"
				/>
			{/each}
		</div>
		<!-- where the world really is, whatever the picture says -->
		{#each things as thing (thing.at)}
			<span class="real" style:left="{x(thing.at, head)}px"></span>
		{/each}
		<span class="tag left-2">{stalled ? 'Mac stalled' : `picture is ${lag} ms old`}</span>
	</div>

	<div class="mt-3 flex items-end justify-between gap-3">
		<div class="text-muted-foreground min-w-0 font-mono text-xs leading-5">
			<div>head at <b class="text-foreground tabular-nums">{fmt(head)}</b></div>
			<div>picture drawn for <b class="text-foreground tabular-nums">{fmt(shown)}</b></div>
			<div class="flex items-center gap-1.5"><span class="key"></span> where the world is</div>
		</div>
		<div class="shrink-0 text-right">
			<div class="text-muted-foreground font-mono text-xs">world is off by</div>
			<div
				class="gotham-ultra text-4xl leading-none tabular-nums sm:text-5xl {off > 0.5
					? 'text-destructive'
					: ''}"
			>
				{off.toFixed(1)}°
			</div>
		</div>
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="h-10 rounded-full border px-4 text-sm font-bold transition-colors {tagged
				? 'bg-primary text-primary-foreground border-transparent'
				: 'hover:bg-accent'}"
			aria-pressed={tagged}
			onclick={() => (tagged = !tagged)}
		>
			pose tag {tagged ? 'on' : 'off'}
		</button>
		<button
			type="button"
			class="hover:bg-accent h-10 rounded-full border px-4 text-sm font-bold transition-colors disabled:opacity-50"
			disabled={stalled}
			onclick={stall}
		>
			stall the Mac 1 s
		</button>
		<button
			type="button"
			class="hover:bg-accent inline-flex size-10 items-center justify-center rounded-full border transition-colors"
			aria-label={auto ? 'stop the head' : 'sway the head'}
			onclick={() => (auto = !auto)}
		>
			{#if auto}<Pause class="size-4" />{:else}<Play class="size-4" />{/if}
		</button>
	</div>

	<label class="text-muted-foreground mt-2 flex items-center gap-2 font-mono text-xs">
		<span class="w-9 shrink-0">head</span>
		<input
			type="range"
			min={-SWING}
			max={SWING}
			step="0.1"
			bind:value={head}
			oninput={() => (auto = false)}
			class="accent-primary h-10 min-w-0 flex-1"
			aria-label="head angle"
		/>
		<span class="w-14 shrink-0 text-right tabular-nums">{fmt(head)}</span>
	</label>
	<label class="text-muted-foreground flex items-center gap-2 font-mono text-xs">
		<span class="w-9 shrink-0">lag</span>
		<input
			type="range"
			min="0"
			max="150"
			step="1"
			bind:value={lag}
			class="accent-primary h-10 min-w-0 flex-1"
			aria-label="how old the picture is, in milliseconds"
		/>
		<span class="w-14 shrink-0 text-right tabular-nums">{lag} ms</span>
	</label>
</figure>

<style>
	/* behind the picture: pixels nobody rendered */
	.stage {
		background: repeating-linear-gradient(
			45deg,
			color-mix(in oklab, var(--foreground) 22%, var(--background)) 0 6px,
			color-mix(in oklab, var(--foreground) 8%, var(--background)) 6px 12px
		);
	}
	.picture {
		overflow: hidden;
		background-color: var(--muted);
		/* a tick every 10 degrees (the stage is 70 wide), so the floor is seen to move */
		background-image: linear-gradient(
			90deg,
			color-mix(in oklab, var(--foreground) 14%, transparent) 1px,
			transparent 1px
		);
		background-size: calc(100% / 7) 100%;
		transition: filter 200ms;
	}
	.picture.stalled {
		filter: saturate(0.4);
	}
	.thing {
		position: absolute;
		bottom: 28%;
		width: 44px;
		height: 44px;
		max-width: none;
		object-fit: contain;
		transform: translateX(-50%);
	}
	.real {
		position: absolute;
		bottom: calc(28% - 6px);
		width: 56px;
		height: 56px;
		transform: translateX(-50%);
		border-radius: 999px;
		border: 2px dashed var(--foreground);
		opacity: 0.7;
		pointer-events: none;
	}
	.key {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 999px;
		border: 2px dashed var(--foreground);
		opacity: 0.7;
	}
	.tag {
		position: absolute;
		top: 0.4rem;
		padding: 0.1rem 0.45rem;
		border-radius: 999px;
		font-family: ui-monospace, monospace;
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--background);
		background: color-mix(in oklab, var(--foreground) 80%, transparent);
	}
</style>
