<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { teaser } from '$lib/journey/data';

	let { data } = $props();
</script>

<svelte:head>
	<title>Stuff | Kodski</title>
</svelte:head>

<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
	<PageHeader title="My Stuff!" crumb="Stuff" class="mb-0!" />
	<!-- the same button as the home teaser: the projects below, as a timeline -->
	<a
		href="/journey"
		class="bg-primary text-primary-foreground focus-visible:ring-ring inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold transition-transform outline-none hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
	>
		{teaser.cta}
		<ArrowRight class="size-4" />
	</a>
</div>

<main class="stuff prose text-inherit mt-6 mb-2 max-w-none">
	<data.content />
</main>

<style>
	/* the cards use the full width; loose sentences keep a readable measure */
	.stuff :global(> :is(p, span)) {
		display: block;
		max-width: 65ch;
	}
	.stuff :global(> h2) {
		margin-top: 2.5rem;
	}
</style>
