<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import * as config from '$lib/config';
	import PageHeader from '$lib/components/PageHeader.svelte';

	let { data } = $props();
</script>

<Seo
	title="About"
	description="Off the clock: the languages I speak, what I draw, play, read and watch, and my favourite things on the internet."
	data={{ '@type': 'ProfilePage', name: 'About', mainEntity: { '@id': `${config.url}/#me` } }}
/>

<PageHeader title="About me" crumb="About" />

<div class="about prose text-inherit mb-2 max-w-none">
	<data.content />
</div>

<style>
	.about :global(> p) {
		max-width: 65ch;
	}
	/* the site's paragraph spacing is for running text, not for the lines inside a card */
	.about :global(.not-prose p) {
		margin-top: 0;
	}
	.about :global(> h2) {
		margin-top: 2.5rem;
		margin-bottom: 0.25rem;
	}
</style>
