<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { teaser } from '$lib/journey/data';

	let { data } = $props();
</script>

<Seo
	title="Showcase"
	description="What I'm building, what I keep alive, what I'm proud of and what it taught me: Syr, Slyng, OpenLoop, Sloppy, Kenbu, Pendi, HazyQuill, Purrse and the Tauri plugins."
	image="/images/journey/openloop.webp"
	data={{ '@type': 'CollectionPage', name: 'Showcase' }}
/>

<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
	<PageHeader title="Showcase" class="mb-0!" />
	<!-- the same button as the home teaser: everything else, as a timeline -->
	<a
		href="/journey"
		class="bg-primary text-primary-foreground focus-visible:ring-ring inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold transition-transform outline-none hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
	>
		{teaser.cta}
		<ArrowRight class="size-4" />
	</a>
</div>

<div class="showcase prose text-inherit mt-6 mb-2 max-w-none">
	<data.content />
</div>

<style>
	/* the cards use the full width; loose sentences keep a readable measure */
	.showcase :global(> :is(p, span)) {
		display: block;
		max-width: 65ch;
	}
	.showcase :global(> h2) {
		margin-top: 2.5rem;
	}
</style>
