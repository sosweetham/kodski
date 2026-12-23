<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import GlossyCards from '$lib/fragments/GlossyCards/GlossyCards.svelte';
	import PostTile from '$lib/fragments/PostTile/PostTile.svelte';

	let { data } = $props();

	const cards = $derived(data.posts.map((post) => ({ component: PostTile, value: post })));
</script>

<Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />

<h1 class="mb-4 text-7xl font-bold">Blog</h1>

<GlossyCards {cards} height={208} width={320} />
