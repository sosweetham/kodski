<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * Which GitHub account the contributions landed on, month by month: every column is one month, split by
	 * share. Pick a year, slide across the months. The first month the new account wins is marked.
	 */
	import { accounts, full, years } from '$lib/journey/data';

	const [old, current] = accounts;
	const MONTHS = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec'
	];

	/** the years both accounts exist */
	const picks = years.filter((y) => y.year >= current.since);

	/** the first month the new account out-contributed the old one */
	const flip = (() => {
		for (const y of picks)
			for (let m = 0; m < 12; m++)
				if (y.months[current.id][m] > y.months[old.id][m]) return { year: y.year, month: m };
		return null;
	})();

	let year = $state(flip?.year ?? picks[picks.length - 1].year);
	let month = $state<number | null>(null);
	let chart = $state<HTMLElement>();

	const row = $derived(picks.find((y) => y.year === year) ?? picks[0]);
	const cols = $derived(
		MONTHS.map((name, i) => {
			const a = row.months[old.id][i];
			const b = row.months[current.id][i];
			return { name, a, b, share: a + b ? (b / (a + b)) * 100 : null };
		})
	);
	/** what the line under the chart counts: the picked month, or the whole year */
	const shown = $derived(
		month === null
			? { label: String(year), a: row.by[old.id], b: row.by[current.id] }
			: { label: `${MONTHS[month]} ${year}`, a: cols[month].a, b: cols[month].b }
	);

	const pickYear = (y: number) => {
		year = y;
		month = null;
	};
	const scrub = (e: PointerEvent) => {
		if (!chart) return;
		const r = chart.getBoundingClientRect();
		month = Math.min(11, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 12)));
	};
	const keys = (e: KeyboardEvent) => {
		const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!step) return;
		e.preventDefault();
		month = Math.min(11, Math.max(0, (month ?? (step > 0 ? -1 : 12)) + step));
	};
</script>

<figure class="not-prose bg-card text-card-foreground my-6 rounded-lg border p-3 sm:p-4">
	<div class="grid max-w-md grid-cols-5 gap-1.5" role="group" aria-label="year">
		{#each picks as y (y.year)}
			<button
				type="button"
				class="h-10 rounded-full border text-sm font-bold tabular-nums transition-colors {year ===
				y.year
					? 'bg-primary text-primary-foreground border-transparent'
					: 'hover:bg-accent'}"
				aria-pressed={year === y.year}
				onclick={() => pickYear(y.year)}>{y.year}</button
			>
		{/each}
	</div>

	<div
		bind:this={chart}
		class="chart focus-visible:ring-ring mt-3 rounded-md outline-none focus-visible:ring-2"
		role="slider"
		tabindex="0"
		aria-label="month of {year}"
		aria-valuemin={1}
		aria-valuemax={12}
		aria-valuenow={(month ?? 0) + 1}
		aria-valuetext="{shown.label}: {shown.a} on @{old.id}, {shown.b} on @{current.id}"
		onpointerdown={scrub}
		onpointermove={scrub}
		onpointerleave={(e) => e.pointerType === 'mouse' && (month = null)}
		onkeydown={keys}
	>
		{#each cols as c, i (c.name)}
			{@const first = flip?.year === year && flip.month === i}
			<div class="month" class:on={month === i} class:first>
				<span class="mark">{first ? 'first win' : ''}</span>
				<span class="col" class:empty={c.share === null}>
					<span class="seg hatch" style="height: {c.share === null ? 0 : 100 - c.share}%"></span>
					<span class="seg bg-primary" style="height: {c.share ?? 0}%"></span>
				</span>
				<!-- twelve names do not fit a 320px phone: one letter each there -->
				<span class="name"
					><span class="max-[359px]:hidden">{c.name}</span><span class="min-[360px]:hidden"
						>{c.name[0]}</span
					></span
				>
			</div>
		{/each}
	</div>

	<figcaption class="mt-3 grid gap-1 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-x-5">
		<b class="tabular-nums">{shown.label}</b>
		<span class="flex items-center gap-1.5">
			<span class="hatch size-2.5 shrink-0 rounded-[3px]"></span>@{old.id}
			<b class="ml-auto tabular-nums sm:ml-1">{full(shown.a)}</b>
		</span>
		<span class="flex items-center gap-1.5">
			<span class="bg-primary size-2.5 shrink-0 rounded-[3px]"></span>@{current.id}
			<b class="ml-auto tabular-nums sm:ml-1">{full(shown.b)}</b>
		</span>
		<span class="text-muted-foreground basis-full text-xs">
			Share of each month's GitHub contributions. Slide across the months for the counts.
		</span>
	</figcaption>
</figure>

<style>
	.chart {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: clamp(0.15rem, 1vw, 0.5rem);
		cursor: ew-resize;
		touch-action: pan-y;
		user-select: none;
	}
	.month {
		display: flex;
		min-width: 0;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.mark {
		height: 1.1rem;
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.1rem;
		white-space: nowrap;
		color: color-mix(in oklab, var(--primary) 70%, var(--foreground));
	}
	.col {
		display: flex;
		width: 100%;
		height: clamp(6rem, 22vw, 9rem);
		flex-direction: column;
		overflow: hidden;
		border-radius: 0.3rem;
		opacity: 0.8;
		transition: opacity 150ms;
	}
	.col.empty {
		border: 1px dashed var(--border);
	}
	.month.on .col,
	.month.first .col {
		opacity: 1;
	}
	.month.on .col {
		outline: 2px solid var(--foreground);
		outline-offset: 1px;
	}
	.seg {
		display: block;
		width: 100%;
		transition: height 450ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	/* the same hatched fill the journey graphs use for the first account */
	.hatch {
		background:
			repeating-linear-gradient(
				45deg,
				color-mix(in oklab, var(--background) 45%, transparent) 0 2.5px,
				transparent 2.5px 6px
			),
			var(--secondary);
	}
	.name {
		font-size: 0.75rem;
		line-height: 1;
		letter-spacing: -0.02em;
		color: var(--muted-foreground);
	}
	.month.on .name {
		color: var(--foreground);
		font-weight: 700;
	}
	@media (prefers-reduced-motion: reduce) {
		.seg,
		.col {
			transition: none;
		}
	}
</style>
