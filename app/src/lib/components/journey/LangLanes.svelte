<script lang="ts">
	import { onMount } from 'svelte';
	import { lanes, langLegend, langShift, langYears } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** Swimlanes: one row per language, one column per year, one dot per repo started that year. */
	let { class: className = '' }: { class?: string } = $props();

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

<div
	class={className}
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.25, onchange: (v) => v && (seen = true) }}
>
	<div class="lanes" role="table" aria-label="New repos per language and year">
		<div class="contents" role="row">
			<span role="columnheader"></span>
			{#each langYears as y (y.year)}
				<span role="columnheader" class="pb-1 text-center text-xs font-bold md:text-sm">
					<span class="sm:hidden">'{String(y.year).slice(2)}</span>
					<span class="hidden sm:inline">{y.year}</span>
				</span>
			{/each}
		</div>
		{#each lanes as lane (lane)}
			<div class="contents" role="row">
				<span role="rowheader" class="self-center pr-2 text-xs font-bold md:pr-4 md:text-base">
					{lane}
				</span>
				{#each langYears as y, col (y.year)}
					{@const names = y.cells[lane]}
					<span
						role="cell"
						class="cell"
						class:lead={y.lead === lane && names.length > 0}
						aria-label="{y.year}: {names.length}"
						style="--col: {col}"
					>
						{#each names as name, k (k)}
							<i class="dot" title={name} style="--k: {k}"></i>
						{/each}
					</span>
				{/each}
			</div>
		{/each}
	</div>

	<!-- the legend for the highlighted cells, then the same thing as a sentence -->
	<p class="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm md:text-base">
		<span class="text-muted-foreground inline-flex items-center gap-1.5">
			<i class="key" aria-hidden="true"></i>{langLegend}
		</span>
		{#each langShift as lane, i (i)}
			<span class="inline-flex items-center gap-2 whitespace-nowrap">
				{#if i > 0}<span class="text-muted-foreground" aria-hidden="true">→</span>{/if}
				<span class="bg-primary/15 border-primary/30 rounded-full border px-2.5 py-0.5 font-bold"
					>{lane}</span
				>
			</span>
		{/each}
	</p>
</div>

<style>
	.lanes {
		--dot: 8px;
		display: grid;
		grid-template-columns: max-content repeat(7, minmax(0, 1fr));
		gap: 3px;
	}
	.cell {
		display: flex;
		flex-wrap: wrap;
		align-content: center;
		justify-content: center;
		gap: 3px;
		min-height: calc(var(--dot) * 3 + 6px + 10px);
		padding: 5px calc((100% - var(--dot) * 3 - 6px) / 2);
		border-radius: 0.5rem;
		background: color-mix(in oklab, var(--foreground) 5%, transparent);
	}
	.cell.lead {
		background: color-mix(in oklab, var(--primary) 22%, transparent);
	}
	.dot {
		width: var(--dot);
		height: var(--dot);
		border-radius: 999px;
		background: color-mix(in oklab, var(--foreground) 38%, transparent);
	}
	.lead .dot {
		background: var(--primary);
	}
	.key {
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 999px;
		background: var(--primary);
		box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 22%, transparent);
		margin-inline: 4px 2px;
	}
	.armed .dot {
		transform: scale(0);
		transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
		transition-delay: calc(var(--col) * 110ms + var(--k) * 30ms);
	}
	.armed.in .dot {
		transform: scale(1);
	}
	@media (min-width: 640px) {
		.lanes {
			--dot: 11px;
			gap: 5px;
		}
	}
	@media (min-width: 1024px) {
		.lanes {
			--dot: 14px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .dot {
			transform: none;
			transition: none;
		}
	}
</style>
