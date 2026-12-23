<script lang="ts">
	import { langKey, spine } from '$lib/journey/data';
	import Chapter from './Chapter.svelte';
	import EraMark from './EraMark.svelte';
	import FunFact from './FunFact.svelte';

	/** The whole trip, top to bottom, in the order it happened. Every stop comes from `spine` in data.ts. */
	let { class: className = '' }: { class?: string } = $props();
</script>

<div class={className}>
	{#each spine as stop, i (i)}
		{#if stop.kind === 'era'}
			<EraMark era={stop.era} class="mark" />
			{#if i === 0}
				<!-- how to read the rail beside each year -->
				<p class="key text-muted-foreground">
					<span><i class="dot"></i>{langKey.dot}</span>
					<span><i class="dot lead"></i>{langKey.lead}</span>
					<span>{langKey.note}</span>
				</p>
			{/if}
		{:else if stop.kind === 'fact'}
			<FunFact class="fact" />
		{:else}
			<Chapter chapter={stop} />
		{/if}
	{/each}
</div>

<style>
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 1rem;
		margin: -1.25rem 0 2rem;
		font-size: 0.8rem;
	}
	.key span {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}
	.dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: color-mix(in oklab, var(--foreground) 38%, transparent);
	}
	.dot.lead {
		background: var(--primary);
	}
	div > :global(.fact) {
		margin-block: 0 3.5rem;
	}
	div > :global(.mark) {
		margin-block: 0 2rem;
	}
	div > :global(.mark:not(:first-child)) {
		margin-top: 0.5rem;
	}
</style>
