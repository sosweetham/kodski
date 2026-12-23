<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import Toc from '$lib/components/Toc.svelte';

	let { data } = $props();
	let article = $state<HTMLElement>();
</script>

<svelte:head>
	<title>{data.meta.title}</title>
	<meta property="og:type" content="article" />
	<meta property="og:title" content={data.meta.title} />
	<meta property="og:description" content={data.meta.description} />
</svelte:head>

<!-- the title is the heading right below: the trail stops at Blog -->
<Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }]} />

<article>
	<hgroup>
		<h1 class="h1 mb-2">{data.meta.title}</h1>
		<p>Published at {new Date(data.meta.date).toLocaleDateString()}</p>
	</hgroup>
	<div class="flex flex-wrap gap-1">
		{#each data.meta.categories as category (category)}
			<span class="bg-foreground text-background rounded-full px-2 py-0.5 text-xs font-bold"
				>#{category}</span
			>
		{/each}
	</div>
	<p class="mt-2 mb-3">{data.meta.description}</p>
	<hr class="my-2" />
	<div class="mt-2 flex justify-between gap-16 lg:gap-24">
		<div class="prose text-inherit max-w-3xl min-w-0 flex-1" bind:this={article}>
			<data.content />
		</div>
		<aside class="hidden w-56 shrink-0 md:block">
			<Toc
				target={article}
				key={data.meta.title}
				class="hide-scrollbar sticky top-24 max-h-[calc(100dvh-8rem)] overflow-x-hidden overflow-y-auto"
			/>
		</aside>
	</div>
</article>
