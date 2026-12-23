<script lang="ts">
	import { spine } from '$lib/journey/data';
	import Chapter from './Chapter.svelte';
	import EraMark from './EraMark.svelte';

	/** The whole trip, top to bottom, in the order it happened. Every stop comes from `spine` in data.ts. */
	let { class: className = '' }: { class?: string } = $props();
</script>

<div class={className}>
	{#each spine as stop, i (i)}
		{#if stop.kind === 'era'}
			<EraMark era={stop.era} stats={false} class="mark" />
		{:else}
			<Chapter chapter={stop} />
		{/if}
	{/each}
</div>

<style>
	div > :global(.mark) {
		margin-block: 0 2rem;
	}
	div > :global(.mark:not(:first-child)) {
		margin-top: 0.5rem;
	}
</style>
