<script lang="ts">
	import { onMount } from 'svelte';
	import { ladder } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';
	import ShotFrame from './ShotFrame.svelte';

	/**
	 * The scope ladder: every rung is bigger than the last one.
	 * Phones: stacked, each picture wider. From 768px: side by side, a staircase.
	 */
	let { class: className = '' }: { class?: string } = $props();

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});

	const n = ladder.length;
	/** how much wider each rung gets: gentler on tablets so the first picture stays readable */
	const grow = (i: number, by = 1.5) => 1 + (i / (n - 1)) * by;
	const widthPct = (i: number) => 46 + (i / (n - 1)) * 54;
</script>

<ol
	class="ladder {className}"
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.15, onchange: (v) => v && (seen = true) }}
>
	{#each ladder as rung, i (rung.title)}
		<li
			class="rung"
			style="--i: {i}; --grow: {grow(i)}; --grow-md: {grow(i, 1)}; --w: {widthPct(i)}%"
		>
			<div class="relative">
				{#if rung.shot}
					<ShotFrame slug={rung.shot} />
					{#if rung.inset}
						<ShotFrame slug={rung.inset} class="inset" />
					{/if}
				{:else if rung.code}
					<div
						class="bg-card relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg border px-2 shadow-md"
					>
						<span class="absolute top-2 left-2 flex gap-1" aria-hidden="true">
							{#each ['bg-destructive', 'bg-tertiary', 'bg-primary'] as dot (dot)}
								<i class="size-1.5 rounded-full {dot}"></i>
							{/each}
						</span>
						<code class="text-center text-[11px] sm:text-sm md:text-xs lg:whitespace-nowrap">
							<span class="text-muted-foreground">$</span>
							{rung.code}
						</code>
					</div>
				{/if}
			</div>
			<div class="label mt-2">
				<div class="flex items-baseline gap-2">
					<span class="gotham-ultra text-primary text-xl leading-none"
						>{String(i + 1).padStart(2, '0')}</span
					>
					<span class="leading-tight font-bold md:text-lg">{rung.title}</span>
				</div>
				<span class="text-muted-foreground text-sm">{rung.years}</span>
			</div>
		</li>
	{/each}
</ol>

<style>
	.ladder {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
	.rung {
		width: var(--w);
	}
	.rung :global(.inset) {
		position: absolute;
		right: -4px;
		bottom: -10px;
		width: 46%;
		rotate: 3deg;
	}
	.armed .rung {
		opacity: 0;
		transform: translateY(24px);
		transition:
			opacity 500ms ease,
			transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--i) * 120ms);
	}
	.armed.in .rung {
		opacity: 1;
		transform: none;
	}
	@media (min-width: 768px) {
		.ladder {
			flex-direction: row;
			align-items: flex-end;
			gap: 0.75rem;
		}
		.rung {
			width: auto;
			flex: var(--grow-md) 1 0;
			min-width: 0;
		}
		/* same text block height on every rung, so the picture tops make the stairs */
		.label {
			min-height: 5.5rem;
		}
	}
	@media (min-width: 1024px) {
		.ladder {
			gap: 1rem;
		}
		.rung {
			flex-grow: var(--grow);
		}
		.label {
			min-height: 4.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .rung {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
