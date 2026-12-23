<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';

	let { data } = $props();
</script>

<Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Stuff' }]} />

<main class="prose text-inherit mb-2">
	<data.content />
</main>
