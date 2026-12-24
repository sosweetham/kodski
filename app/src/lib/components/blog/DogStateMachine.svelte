<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * A running copy of the navbar dog's brain (a copy on purpose, not an import): same table, same per-frame
	 * dice rolls, same edge rules. One tick = one 60 fps frame; the speed buttons just run more ticks per frame.
	 */
	import { onMount } from 'svelte';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Smartphone from '@lucide/svelte/icons/smartphone';

	type State = 'idle' | 'lie' | 'swipe' | 'walk' | 'walkFast' | 'run';

	const STATES: State[] = ['idle', 'lie', 'swipe', 'walk', 'walkFast', 'run'];
	const LABEL: Record<State, string> = {
		idle: 'idle',
		lie: 'lie',
		swipe: 'swipe',
		walk: 'walk',
		walkFast: 'fast',
		run: 'run'
	};
	const GIF: Record<State, string> = {
		idle: 'idle',
		lie: 'lie',
		swipe: 'swipe',
		walk: 'walk',
		walkFast: 'walk_fast',
		run: 'run'
	};
	// copied verbatim from the dog
	const TABLE: Record<State, Record<State, number>> = {
		idle: { idle: 0.2, lie: 0.3, swipe: 0.3, walk: 0.1, walkFast: 0.05, run: 0.05 },
		lie: { idle: 0.2, lie: 0.3, swipe: 0.02, walk: 0.1, walkFast: 0.05, run: 0.05 },
		swipe: { idle: 0.2, lie: 0.15, swipe: 0.3, walk: 0.2, walkFast: 0.1, run: 0.05 },
		walk: { idle: 0.3, lie: 0.1, swipe: 0.1, walk: 0.3, walkFast: 0.15, run: 0.05 },
		walkFast: { idle: 0.075, lie: 0.015, swipe: 0.01, walk: 0.2, walkFast: 0.5, run: 0.2 },
		run: { idle: 0.05, lie: 0.02, swipe: 0.03, walk: 0.05, walkFast: 0.25, run: 0.5 }
	};
	const CHANGE_STATE = 1 - 0.99875; // per frame
	const CHANGE_DIRECTION = 1 - 0.9987; // per frame
	const SPEED: Partial<Record<State, number>> = { walk: 0.25, walkFast: 0.4, run: 0.5 };
	const STATIONARY: State[] = ['idle', 'lie', 'swipe'];
	const PHONE_WIDTH = 32; // the navbar's pet space below 640px

	const rowSum = (s: State) => STATES.reduce((sum, to) => sum + TABLE[s][to], 0);
	const stay = (s: State) => Math.max(0, +(1 - rowSum(s)).toFixed(3));
	/** expected seconds before the dog actually leaves a state, at 60 fps */
	const dwell = (s: State) => 1 / (CHANGE_STATE * (rowSum(s) - TABLE[s][s])) / 60;
	const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

	const speeds = [1, 10, 100, 1000];

	let mood = $state<State>('walk');
	let flip = $state(false);
	let offset = $state(0);
	let speed = $state(1);
	let running = $state(true);
	let visible = $state(false);
	let phone = $state(false);
	let frames = $state(0);
	let hops = $state(0);
	let turns = $state(0);
	let time = $state<Record<State, number>>({ idle: 0, lie: 0, swipe: 0, walk: 0, walkFast: 0, run: 0 });
	let last = $state<{ from: State; to: State | 'stay'; n: number } | null>(null);
	let doge = $state<string>();
	let trackWidth = $state(300);

	// the real dog may poke 18px past its box; keep this one inside the track
	const width = $derived(phone ? PHONE_WIDTH : trackWidth - 18);
	const totalTime = $derived(STATES.reduce((sum, s) => sum + time[s], 0) || 1);

	/** one frame of the original updateState() + updatePosition() */
	function tick(sim: {
		mood: State;
		flip: boolean;
		offset: number;
		hops: number;
		turns: number;
		last: typeof last;
	}) {
		if (Math.random() < CHANGE_DIRECTION) {
			sim.flip = !sim.flip;
			sim.turns++;
		}
		if (width <= 33) {
			// tiny pet space: park at 0 and never roll the dice again
			sim.offset = 0;
			if (!STATIONARY.includes(sim.mood)) sim.mood = pick(STATIONARY);
			return;
		}
		if (Math.random() < CHANGE_STATE) {
			const r = Math.random();
			let cumulative = 0;
			let next: State | 'stay' = 'stay';
			for (const to of STATES) {
				cumulative += TABLE[sim.mood][to];
				if (r < cumulative) {
					next = to;
					break;
				}
			}
			sim.last = { from: sim.mood, to: next, n: sim.hops++ };
			if (next !== 'stay') sim.mood = next;
		}
		const percent = (sim.offset / (width - 16)) * 100;
		if (percent < 0 || percent > 100) {
			sim.flip = !sim.flip;
			sim.turns++;
		}
		const v = SPEED[sim.mood] ?? 0;
		sim.offset += sim.flip ? -v : v;
	}

	onMount(() => {
		doge = pick(['akita', 'black', 'brown', 'red', 'white']);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) running = false;

		let raf = requestAnimationFrame(function loop() {
			raf = requestAnimationFrame(loop);
			if (!running || !visible) return;
			const sim = { mood, flip, offset, hops, turns, last };
			const share = { ...time };
			for (let i = 0; i < speed; i++) {
				share[sim.mood]++;
				tick(sim);
			}
			({ mood, flip, offset, hops, turns, last } = sim);
			time = share;
			frames += speed;
		});
		return () => cancelAnimationFrame(raf);
	});

	let root = $state<HTMLElement>();
	$effect(() => {
		if (!root) return;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), {
			root: document.getElementById('page')
		});
		io.observe(root);
		return () => io.disconnect();
	});

	const reset = () => {
		time = { idle: 0, lie: 0, swipe: 0, walk: 0, walkFast: 0, run: 0 };
		frames = hops = turns = 0;
		last = null;
	};

	const fmtTime = (f: number) => {
		const s = Math.floor(f / 60);
		const h = Math.floor(s / 3600);
		const m = Math.floor((s % 3600) / 60);
		return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`;
	};
	const fmtP = (p: number) => String(+p.toFixed(3)).replace(/^0/, '');
</script>

<figure
	bind:this={root}
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<!-- the track -->
	<div
		class="bg-muted/60 relative mb-3 h-14 overflow-hidden rounded-md border transition-[width] duration-500"
		style:width={phone ? `${PHONE_WIDTH + 16}px` : '100%'}
		bind:clientWidth={trackWidth}
	>
		<div class="absolute inset-x-0 bottom-0 h-px bg-border"></div>
		{#if doge}
			<img
				src="/images/pets/dog/{doge}_{GIF[mood]}_8fps.gif"
				alt="dog, currently {LABEL[mood]}"
				width="34"
				class="absolute bottom-1 left-0"
				style:transform="translateX({offset}px) scaleX({flip ? -1 : 1})"
			/>
		{/if}
	</div>

	<!-- the table: rows = now, columns = next -->
	<div class="overflow-x-auto">
		<!-- phones: each column is as wide as its own 12px label, so "swipe" and ".075" do not touch their neighbours -->
		<table
			class="w-full table-auto border-separate border-spacing-0.5 font-mono text-xs max-sm:tracking-tighter sm:table-fixed"
		>
			<thead>
				<tr class="text-muted-foreground">
					<th class="w-11 text-left font-normal">now→</th>
					{#each STATES as to (to)}
						<th class="font-normal">{LABEL[to]}</th>
					{/each}
					<th class="font-normal italic">stay</th>
					<th class="w-9 font-normal max-[359px]:hidden" title="expected time in state at 60 fps"
						>⏱</th
					>
				</tr>
			</thead>
			<tbody>
				{#each STATES as from (from)}
					{@const active = from === mood}
					{@const s = stay(from)}
					{@const hitStay = last?.from === from && last.to === 'stay'}
					<tr>
						<th class="p-0 text-left">
							<button
								type="button"
								class="relative h-10 w-full overflow-hidden rounded text-left font-normal transition-colors {active
									? 'text-primary-foreground bg-primary font-bold'
									: 'hover:bg-accent'}"
								onclick={() => (mood = from)}
								title="force {LABEL[from]}"
							>
								<span
									class="bg-foreground/10 absolute inset-y-0 left-0"
									style:width="{(time[from] / totalTime) * 100}%"
								></span>
								<span class="relative px-1">{LABEL[from]}</span>
							</button>
						</th>
						{#each STATES as to (to)}
							{@const p = TABLE[from][to]}
							{@const hit = last?.from === from && last.to === to}
							<td class="p-0">
								{#key hit ? last?.n : -1}
									<div
										class="grid h-10 place-items-center rounded {hit ? 'flash' : ''} {active
											? 'ring-primary/60 ring-1'
											: ''}"
										style:background="color-mix(in srgb, var(--primary) {Math.round(p * 160)}%, transparent)"
										style:color={p >= 0.5 ? 'var(--primary-foreground)' : undefined}
									>
										{fmtP(p)}
									</div>
								{/key}
							</td>
						{/each}
						<td class="p-0">
							{#key hitStay ? last?.n : -1}
								<div
									class="grid h-10 place-items-center rounded border border-dashed {hitStay
										? 'flash'
										: ''} {s > 0 ? 'border-tertiary text-tertiary font-bold' : 'border-border text-muted-foreground'}"
								>
									{s > 0 ? fmtP(s) : '·'}
								</div>
							{/key}
						</td>
						<td class="text-muted-foreground text-right max-[359px]:hidden"
							>{Math.round(dwell(from))}s</td
						>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<!-- controls -->
	<div class="mt-3 flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="bg-primary text-primary-foreground grid size-10 place-items-center rounded-full"
			onclick={() => (running = !running)}
			aria-label={running ? 'pause' : 'play'}
		>
			{#if running}<Pause class="size-4" />{:else}<Play class="size-4" />{/if}
		</button>
		<div class="bg-muted flex rounded-full p-0.5" role="group" aria-label="speed">
			{#each speeds as s (s)}
				<button
					type="button"
					class="h-10 min-w-10 rounded-full px-2 font-mono text-xs transition-colors {speed === s
						? 'bg-background text-foreground shadow-sm'
						: 'text-muted-foreground'}"
					onclick={() => {
						speed = s;
						running = true;
					}}>{s}×</button
				>
			{/each}
		</div>
		<button
			type="button"
			class="grid size-10 place-items-center rounded-full border transition-colors {phone
				? 'bg-tertiary text-background border-transparent'
				: 'hover:bg-accent'}"
			onclick={() => {
				phone = !phone;
				offset = 0;
			}}
			aria-pressed={phone}
			aria-label="phone-sized pet space"
			title="phone-sized pet space"
		>
			<Smartphone class="size-4" />
		</button>
		<button
			type="button"
			class="text-muted-foreground hover:text-foreground ml-auto grid min-h-10 grid-cols-[auto_auto] gap-x-2 font-mono text-xs leading-tight"
			onclick={reset}
			title="reset counters"
		>
			<span>⏲ {fmtTime(frames)}</span><span>🎲 {hops}</span>
			<span>↩ {turns}</span><span>{(frames / 60 / Math.max(turns, 1)).toFixed(1)}s/turn</span>
		</button>
	</div>
</figure>

<style>
	.flash {
		animation: flash 900ms ease-out;
	}
	@keyframes flash {
		from {
			box-shadow: 0 0 0 3px var(--tertiary);
			transform: scale(1.15);
		}
		to {
			box-shadow: 0 0 0 0 transparent;
			transform: scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.flash {
			animation: none;
			outline: 2px solid var(--tertiary);
		}
	}
</style>
