<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Stuff | Kodski</title>
</svelte:head>

<PageHeader title="My Stuff!" crumb="Stuff" class="mb-0!" />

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
