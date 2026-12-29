<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import Reading from '$lib/components/Reading.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';

	/** A kept copy of somebody else's work: the credit is in the header, the licence at the end of the text. */
	let { data } = $props();
	const original = 'https://blog.codinghorror.com/new-programming-jargon/';
</script>

<Seo
	title="New Programming Jargon, collected by Jeff Atwood"
	description="A kept copy of the 30 Stack Overflow entries Jeff Atwood collected on Coding Horror in 2012, with credit to everyone who wrote them."
	type="article"
	data={{
		'@type': 'Article',
		headline: 'New Programming Jargon',
		author: { '@type': 'Person', name: 'Jeff Atwood', url: 'https://blog.codinghorror.com/' },
		isBasedOn: original
	}}
/>

<div class="kept">
	<PageHeader
		title="New Programming Jargon"
		crumb="New Programming Jargon"
		trail={[{ label: 'About', href: '/about' }]}
	>
		Collected by <a class="anchor" href={original} target="_blank" rel="noopener noreferrer"
			>Jeff Atwood on Coding Horror</a
		>, written by Stack Overflow users. A kept copy, not my work.
	</PageHeader>

	<Reading class="mb-2">
		<data.content />
	</Reading>
</div>

<style>
	.kept {
		max-width: 46rem;
		margin-inline: auto;
	}
	.kept :global(.prose h2) {
		margin-top: 2.5rem;
		margin-bottom: 0.25rem;
	}
	.kept :global(.prose small p) {
		margin-top: 0;
	}
</style>
