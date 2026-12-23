<script lang="ts">
	import { onMount } from 'svelte';
	import {
		accounts,
		accountTotals,
		agentsYear,
		compact,
		chapterOf,
		eraSplit,
		firstYear,
		full,
		githubSince,
		lastYear,
		totalContributions,
		years,
		type AccountId
	} from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** Contributions per year, both accounts stacked. Hand-written SVG drawn at the real pixel width. */
	let {
		/** leave out to let it grow on wide screens */
		height: fixedHeight = undefined,
		/** era word under each year, the 2016 marker and the "everything before" line */
		annotate = true,
		/** a click on a year scrolls to its chapter (the element with id "y<year>") */
		jump = false,
		class: className = ''
	}: { height?: number; annotate?: boolean; jump?: boolean; class?: string } = $props();

	const uid = $props.id();
	let width = $state(358);
	let armed = $state(false);
	let seen = $state(false);
	let active = $state<number | null>(null);

	onMount(() => {
		armed = true;
	});

	const max = Math.max(...years.map((y) => y.total));
	const last = years[years.length - 1];
	const prior = years.slice(0, -1).reduce((sum, y) => sum + y.total, 0);

	const height = $derived(fixedHeight ?? (width < 480 ? 340 : width < 900 ? 400 : 460));
	const fs = $derived(width < 480 ? 11 : 13);
	const pad = $derived({ top: annotate ? 48 : 30, bottom: annotate ? fs * 2 + 22 : fs + 14 });
	const lead = $derived(annotate ? Math.min(Math.max(width * 0.1, 38), 90) : 0);
	const slot = $derived((width - lead) / years.length);
	const barW = $derived(Math.min(slot * 0.64, 84));
	const baseY = $derived(height - pad.bottom);
	/** where typing by hand stops and the agents start: the left edge of the first agent year */
	const splitX = $derived(lead + years.findIndex((y) => y.year === agentsYear) * slot);
	const plotH = $derived(baseY - pad.top);

	const roundTop = (x: number, y: number, w: number, h: number, r = 4) => {
		r = Math.min(r, h, w / 2);
		return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
	};

	const bars = $derived(
		years.map((y, i) => {
			const x = lead + i * slot + (slot - barW) / 2;
			const h = Math.max((y.total / max) * plotH, 3);
			const parts = accounts.map((a) => ({ id: a.id, v: y.by[a.id] })).filter((p) => p.v > 0);
			// a sliver stays visible (2px) so the account hand-over shows even when one side is tiny
			let heights = parts.map((p) => (h * p.v) / y.total);
			if (parts.length === 2) {
				const small = heights[0] < heights[1] ? 0 : 1;
				if (heights[small] < 2) heights = small === 0 ? [2, h - 2] : [h - 2, 2];
			}
			const gap = parts.length === 2 && h > 12 ? 2 : 0;
			let top = baseY;
			const segs = parts.map((p, k) => {
				const sh = heights[k] - (k > 0 ? gap : 0);
				top -= heights[k];
				const isTop = k === parts.length - 1;
				return { id: p.id, d: isTop ? roundTop(x, top, barW, sh) : roundTop(x, top, barW, sh, 0) };
			});
			return { ...y, i, x, cx: x + barW / 2, h, segs, tag: chapterOf(y.year)?.tag ?? '' };
		})
	);

	const pick = (year: number) => {
		if (year >= firstYear) active = year;
		if (jump) document.getElementById(`y${year}`)?.scrollIntoView({ block: 'start' });
	};
	const onkey = (e: KeyboardEvent, year: number) => {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		e.preventDefault();
		pick(year);
	};

	const refY = $derived(baseY - (prior / max) * plotH);
	const shown = $derived(active === null ? null : (years.find((y) => y.year === active) ?? null));
	const count = (id: AccountId) => (shown ? shown.by[id] : accountTotals[id]);
</script>

{#snippet joined()}
	<circle cx={lead * 0.5} cy={baseY} r="4" class="dot fill-muted-foreground" />
	<text
		x={lead * 0.5}
		y={baseY + fs + 8}
		text-anchor="middle"
		font-size={fs}
		class="fill-foreground font-bold">{githubSince}</text
	>
	<text
		x={lead * 0.5}
		y={baseY + fs * 2 + 12}
		text-anchor="middle"
		font-size={fs}
		class="fill-muted-foreground">{chapterOf(githubSince)?.tag}</text
	>
{/snippet}

<div
	class={className}
	bind:clientWidth={width}
	use:inview={{ once: true, threshold: 0.25, onchange: (v) => v && (seen = true) }}
>
	<svg
		{width}
		{height}
		viewBox="0 0 {width} {height}"
		class="block overflow-visible select-none"
		class:armed
		class:in={seen}
		role="group"
		aria-label="GitHub contributions per year, {firstYear} to {lastYear}"
		onpointerleave={() => (active = null)}
	>
		<defs>
			<pattern
				id="{uid}-hatch"
				width="6"
				height="6"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(45)"
			>
				<rect width="2.5" height="6" class="fill-background/45" />
			</pattern>
		</defs>

		<!-- baseline -->
		<line x1={lead} x2={width} y1={baseY + 0.5} y2={baseY + 0.5} class="stroke-foreground/25" />

		{#if annotate}
			<!-- the two eras: a tinted band over the agent years, a dashed line where they start -->
			<g class="fade" style="--i: {years.length}">
				<rect
					x={splitX}
					y="0"
					width={width - splitX}
					height={baseY}
					rx="8"
					class="fill-tertiary/12"
				/>
				<line
					x1={splitX}
					x2={splitX}
					y1="0"
					y2={baseY}
					class="stroke-tertiary"
					stroke-dasharray="3 5"
				/>
				<text
					x={splitX - 7}
					y={fs + 3}
					text-anchor="end"
					font-size={fs}
					class="fill-muted-foreground font-bold"
				>
					{eraSplit.hand.label.toLowerCase()}
				</text>
				<text
					x={(splitX + width) / 2}
					y={fs + 3}
					text-anchor="middle"
					font-size={fs}
					class="fill-foreground font-bold"
				>
					{width - splitX < 90 ? 'agents' : eraSplit.agents.label.toLowerCase()}
				</text>
			</g>

			<!-- 2016: the account exists, nothing happens -->
			<line
				x1={lead * 0.5}
				x2={lead}
				y1={baseY + 0.5}
				y2={baseY + 0.5}
				class="stroke-foreground/25"
				stroke-dasharray="2 4"
			/>
			{#if jump}
				<g
					role="button"
					tabindex="0"
					aria-label="{githubSince}: go to that year"
					class="year outline-none"
					onclick={() => pick(githubSince)}
					onkeydown={(e) => onkey(e, githubSince)}
				>
					<rect x="0" y={baseY - 24} width={lead} height={pad.bottom + 24} fill="transparent" />
					{@render joined()}
				</g>
			{:else}
				{@render joined()}
			{/if}

			<!-- everything before the last year, put together -->
			{#if prior < last.total}
				<g class="fade" style="--i: {years.length}">
					<line
						x1={lead}
						x2={width}
						y1={refY}
						y2={refY}
						class="stroke-muted-foreground"
						stroke-dasharray="3 5"
					/>
					<text x={lead + 2} y={refY - 7} font-size={fs} class="fill-muted-foreground">
						{firstYear} to {lastYear - 1} put together: {full(prior)}
					</text>
				</g>
			{/if}
		{/if}

		{#each bars as bar (bar.year)}
			<g
				role="button"
				tabindex="0"
				aria-label="{bar.year}: {full(bar.total)} contributions{jump ? ', go to that year' : ''}"
				class="year outline-none"
				class:dim={active !== null && active !== bar.year}
				style="--i: {bar.i}"
				onpointerenter={(e) => e.pointerType === 'mouse' && (active = bar.year)}
				onfocus={() => (active = bar.year)}
				onblur={() => (active = null)}
				onclick={() => pick(bar.year)}
				onkeydown={(e) => onkey(e, bar.year)}
			>
				<rect x={lead + bar.i * slot} y="0" width={slot} {height} fill="transparent" />
				<g class="bar" style="transform-origin: 0 {baseY}px">
					{#each bar.segs as seg (seg.id)}
						<path d={seg.d} class={seg.id === accounts[0].id ? 'fill-secondary' : 'fill-primary'} />
						{#if seg.id === accounts[0].id}
							<path d={seg.d} fill="url(#{uid}-hatch)" />
						{/if}
					{/each}
				</g>
				<text
					x={bar.cx}
					y={baseY - bar.h - 7}
					text-anchor="middle"
					font-size={fs + 1}
					class="fade fill-foreground font-bold"
				>
					{compact(bar.total)}
				</text>
				<text
					x={bar.cx}
					y={baseY + fs + 8}
					text-anchor="middle"
					font-size={fs}
					class="fill-foreground font-bold">{bar.year}</text
				>
				{#if annotate}
					<text
						x={bar.cx}
						y={baseY + fs * 2 + 12}
						text-anchor="middle"
						font-size={fs}
						class="fill-muted-foreground">{bar.tag}</text
					>
				{/if}
			</g>
		{/each}
	</svg>

	<!-- legend, doubles as the read-out of the year under the pointer -->
	<div class="mt-4 text-[13px] sm:flex sm:items-baseline sm:gap-6 sm:text-base" aria-live="polite">
		<div class="flex items-baseline gap-2">
			<span class="gotham-ultra text-lg sm:text-xl"
				>{shown ? shown.year : `${githubSince} to ${lastYear}`}</span
			>
			<b class="tabular-nums">{full(shown ? shown.total : totalContributions)}</b>
		</div>
		<div class="mt-1 flex flex-wrap gap-x-4 gap-y-1 sm:mt-0 sm:gap-x-6">
			{#each accounts as a (a.id)}
				<span class="inline-flex items-center gap-1.5">
					<svg width="12" height="12" aria-hidden="true" class="shrink-0 rounded-[3px]">
						<rect
							width="12"
							height="12"
							class={a.id === accounts[0].id ? 'fill-secondary' : 'fill-primary'}
						/>
						{#if a.id === accounts[0].id}<rect
								width="12"
								height="12"
								fill="url(#{uid}-hatch)"
							/>{/if}
					</svg>
					<span class="text-muted-foreground">@{a.id}</span>
					<b class="tabular-nums">{full(count(a.id))}</b>
				</span>
			{/each}
		</div>
	</div>

	<table class="sr-only">
		<caption>GitHub contributions per year</caption>
		<thead>
			<tr
				><th>Year</th>{#each accounts as a (a.id)}<th>{a.id}</th>{/each}<th>Total</th></tr
			>
		</thead>
		<tbody>
			{#each years as y (y.year)}
				<tr
					><td>{y.year}</td>{#each accounts as a (a.id)}<td>{y.by[a.id]}</td>{/each}<td
						>{y.total}</td
					></tr
				>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.year {
		cursor: pointer;
		transition: opacity 150ms ease;
	}
	.year.dim {
		opacity: 0.45;
	}
	.year:focus-visible :is(.bar, .dot) {
		outline: 2px solid var(--ring);
		outline-offset: 3px;
	}
	.armed .bar {
		transform: scaleY(0);
		transition: transform 1000ms cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--i) * 90ms);
	}
	.armed .fade {
		opacity: 0;
		transition: opacity 500ms ease;
		transition-delay: calc(var(--i) * 90ms + 600ms);
	}
	.armed.in .bar {
		transform: scaleY(1);
	}
	.armed.in .fade {
		opacity: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .bar,
		.armed .fade {
			transform: none;
			opacity: 1;
			transition: none;
		}
	}
</style>
