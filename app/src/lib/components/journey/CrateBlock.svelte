<script lang="ts">
	import CrateCard from './CrateCard.svelte';
	import PostLink from './PostLink.svelte';

	/** A few crates that came out together, as one card: a row each, and one link to their write-up. */
	let {
		names,
		title,
		when = '',
		post = '',
		agents = false
	}: { names: string[]; title: string; when?: string; post?: string; agents?: boolean } = $props();
</script>

<article class="bg-card/60 rounded-2xl border p-4 md:p-5">
	<header class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<div class="flex flex-wrap items-baseline gap-x-2">
			{#if when}<span class="when">{when}</span>{/if}
			<h3 class="leading-tight font-bold md:text-lg">{title}</h3>
		</div>
		{#if post}<PostLink slug={post} />{/if}
	</header>
	<ul class="rows">
		{#each names as name (name)}
			<li><CrateCard {name} {agents} bare /></li>
		{/each}
	</ul>
</article>

<style>
	.when {
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: color-mix(in oklab, var(--tertiary) 45%, var(--foreground));
	}
	.rows {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin-top: 0.75rem;
	}
	.rows li {
		border-top: 1px solid var(--border);
		padding-block: 0.6rem;
	}
	.rows li:last-child {
		padding-bottom: 0;
	}
	/* room for two side by side: two rows of two */
	@container cell (min-width: 42rem) {
		.rows {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: 2rem;
		}
		.rows li:nth-last-child(-n + 2) {
			padding-bottom: 0;
		}
	}
</style>
