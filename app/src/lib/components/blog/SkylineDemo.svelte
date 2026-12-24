<script lang="ts">
	/**
	 * The skyline pipeline in miniature: the same level → count → height maths as the home page skyline, on the
	 * last 16 weeks of real data. Tap a day to change its level and watch the 3D bar follow.
	 * A phone shows the last 6 of those weeks, so every day is a square a thumb can hit.
	 */
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { mode } from 'mode-watcher';
	import { Canvas } from '@threlte/core';
	import ReleaseContext from '$lib/components/ThreeD/ReleaseContext.svelte';
	import { ACESFilmicToneMapping } from 'three';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import SkylineScene from './SkylineScene.svelte';

	type Day = { date: string; level: number } | null;

	const WEEKS = 16;
	const PHONE_WEEKS = 6;
	const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
	const LEVELS = [0, 1, 2, 3, 4];

	// copied from the ghStats endpoint and the skyline model
	const levelToCount = (level: number) => [0, 3, 10, 20, 35][Math.min(Math.max(level, 0), 4)];
	const normalize = (count: number, base = 4, offset = 2) =>
		count === 0 ? base : count > 40 ? count : count * (base * offset);
	const color = (level: number, light: boolean) =>
		['', '#00d35c', '#00a648', '#ffaa22', '#ff442a'][level] || (light ? '#f0f0f0' : '#0e0e0e');

	let days = $state<Day[][]>([]);
	let original: Day[][] = [];
	let selected = $state<{ i: number; j: number } | null>(null);
	let visible = $state(false);
	let reduced = $state(false);
	let failed = $state(false);
	let root = $state<HTMLElement>();
	/** under 640px: the same breakpoint the calendar's classes hide the older weeks at */
	let narrow = $state(false);

	const light = $derived(mode.current !== 'dark');
	const grid = $derived(
		days.map((row) =>
			row.map((d) => {
				const level = d?.level ?? 0;
				return { level, height: d ? normalize(levelToCount(level)) : 0, color: color(level, light) };
			})
		)
	);
	const pickedDay = $derived(selected ? days[selected.i]?.[selected.j] : null);
	/** the 3D side stands up exactly the weeks the calendar shows */
	const standing = $derived(narrow ? grid.map((row) => row.slice(-PHONE_WEEKS)) : grid);
	/** a week the phone leaves out */
	const older = (j: number) => j < WEEKS - PHONE_WEEKS;

	/** fake but plausible weeks if GitHub is having a moment */
	const fakeWeeks = (): Day[][] =>
		DAYS.map((_, i) =>
			Array.from({ length: WEEKS }, (_, j) => ({
				date: `week ${j + 1}, day ${i + 1}`,
				level: Math.random() < 0.3 ? 0 : Math.ceil(Math.random() ** 1.6 * 4)
			}))
		);

	onMount(() => {
		const phone = matchMedia('(max-width: 639.98px)');
		const sync = () => (narrow = phone.matches);
		sync();
		phone.addEventListener('change', sync);
		load();
		return () => phone.removeEventListener('change', sync);
	});

	const load = async () => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		try {
			// a slow GitHub gets four seconds, then the made-up weeks take over
			const res = await fetch('/api/v1/ghStats/sosweetham', {
				signal: AbortSignal.timeout(4000)
			});
			if (!res.ok) throw new Error(String(res.status));
			const rows: Day[][] = await res.json();
			// GitHub pads the grid to full columns: stop at the last week that has a day in it (the current one)
			const width =
				Math.max(...rows.map((r) => r.findLastIndex((d) => d !== null && d !== undefined))) + 1;
			original = rows.map((r) =>
				Array.from({ length: WEEKS }, (_, j) => {
					const d = r[width - WEEKS + j];
					return d ? { date: d.date, level: d.level } : null;
				})
			);
			if (original.length !== 7) throw new Error('shape');
		} catch {
			failed = true;
			original = fakeWeeks();
		}
		days = original.map((r) => r.map((d) => (d ? { ...d } : d)));
	};

	// mount the WebGL canvas only while the figure is on screen
	$effect(() => {
		if (!root) return;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), {
			root: document.getElementById('page'),
			rootMargin: '200px 0px'
		});
		io.observe(root);
		return () => io.disconnect();
	});

	const poke = (i: number, j: number) => {
		const d = days[i][j];
		if (!d) return;
		d.level = (d.level + 1) % 5;
		selected = { i, j };
	};
	const reset = () => {
		days = original.map((r) => r.map((d) => (d ? { ...d } : d)));
		selected = null;
	};
</script>

<figure
	bind:this={root}
	class="not-prose @container bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="grid gap-3 @xl:grid-cols-[18rem_1fr] @xl:items-center">
		<!-- 2D: the calendar as GitHub draws it -->
		<div>
			<div class="text-muted-foreground mb-1 flex items-center justify-between font-mono text-xs uppercase">
				<span
					>{#if failed}fake weeks (github said no){:else}last <span class="sm:hidden"
							>{PHONE_WEEKS}</span
						><span class="max-sm:hidden">{WEEKS}</span> weeks · tap a day{/if}</span
				>
				<button
					type="button"
					class="hover:text-foreground grid size-10 place-items-center rounded-full"
					onclick={reset}
					aria-label="reset"
					title="reset"><RotateCcw class="size-3.5" /></button
				>
			</div>
			<div
				class="grid grid-cols-[auto_repeat(6,minmax(0,1fr))] gap-[3px] sm:grid-cols-[auto_repeat(16,minmax(0,1fr))]"
			>
				{#each days as row, i (i)}
					<span class="text-muted-foreground pr-1 font-mono text-xs leading-none self-center">{DAYS[i]}</span>
					{#each row as day, j (j)}
						{#if day}
							<!-- the ::after covers the gap around a square, so a phone's squares touch for a thumb -->
							<button
								type="button"
								class="relative aspect-square min-w-0 rounded-[3px] transition-transform after:absolute after:-inset-[1.5px] hover:scale-125 {older(
									j
								)
									? 'max-sm:hidden'
									: ''} {selected?.i === i && selected?.j === j ? 'ring-foreground ring-2' : ''}"
								style:background={color(day.level, light)}
								style:outline="1px solid color-mix(in srgb, var(--foreground) 8%, transparent)"
								onclick={() => poke(i, j)}
								aria-label="{day.date}: level {day.level}"
							></button>
						{:else}
							<span class={older(j) ? 'max-sm:hidden' : ''}></span>
						{/if}
					{/each}
				{/each}
			</div>
		</div>

		<!-- 3D: same grid, standing up -->
		<div class="bg-muted/40 relative h-44 overflow-hidden rounded-md border sm:h-56 @xl:h-64">
			{#if browser && visible && days.length}
				<Canvas toneMapping={ACESFilmicToneMapping} dpr={[1, 2]}>
					<ReleaseContext />
					<SkylineScene grid={standing} spin={!reduced} />
				</Canvas>
			{:else}
				<div class="text-muted-foreground grid h-full place-items-center font-mono text-xs">building…</div>
			{/if}
		</div>
	</div>

	<!-- the mapping -->
	<table class="mt-3 w-full table-fixed border-separate border-spacing-x-1 font-mono text-xs">
		<tbody>
			<tr>
				<th class="text-muted-foreground w-20 text-left font-normal">data-level</th>
				{#each LEVELS as l (l)}
					<td
						class="rounded py-1 text-center font-bold {pickedDay?.level === l ? 'ring-foreground ring-2' : ''}"
						style:background={color(l, light)}
						style:color={l === 0 ? 'var(--foreground)' : '#111'}>{l}</td
					>
				{/each}
			</tr>
			<tr>
				<th class="text-muted-foreground text-left font-normal">fake count</th>
				{#each LEVELS as l (l)}<td class="py-1 text-center">{levelToCount(l)}</td>{/each}
			</tr>
			<tr>
				<th class="text-muted-foreground text-left font-normal">bar height</th>
				{#each LEVELS as l (l)}<td class="py-1 text-center">{normalize(levelToCount(l))}</td>{/each}
			</tr>
		</tbody>
	</table>
	{#if pickedDay}
		<p class="text-muted-foreground mt-2 truncate font-mono text-xs">
			&lt;td data-date="{pickedDay.date}" <span class="text-foreground">data-level="{pickedDay.level}"</span>&gt;
		</p>
	{/if}
</figure>
