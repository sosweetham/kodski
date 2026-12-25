<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import Reading from '$lib/components/Reading.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Toc from '$lib/components/Toc.svelte';
	import DocsNav from '$lib/components/docs/DocsNav.svelte';
	import * as config from '$lib/config';
	import { copyCode } from '$lib/copy-code';
	import { docsHref } from '$lib/docs';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	let { data } = $props();
	let article = $state<HTMLElement>();

	const project = $derived(data.project);
	const doc = $derived(data.doc);
	const href = $derived(docsHref(project.slug, doc.slug));
</script>

{#key href}
	<Seo
		title={doc.slug ? `${doc.title} · ${project.name}` : `${project.name} docs`}
		description={doc.description}
		type="article"
		image={project.image.src}
		imageAlt={project.image.alt}
		data={{
			'@type': 'TechArticle',
			headline: doc.slug ? `${project.name}: ${doc.title}` : project.name,
			description: doc.description,
			image: config.url + project.image.src,
			isPartOf: { '@id': `${config.url}/#site` }
		}}
	>
		<link rel="alternate" type="text/markdown" href="{href}.md" />
	</Seo>
{/key}

<div class="docs">
	<aside class="side hidden lg:block">
		<div class="hide-scrollbar sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto pb-4">
			<p class="mb-4 flex items-baseline gap-2 px-2.5">
				<a href={docsHref(project.slug)} class="leading-tight font-bold">{project.name}</a>
				<span class="text-muted-foreground font-mono text-xs">{project.version}</span>
			</p>
			<DocsNav {project} pages={data.pages} />
		</div>
	</aside>

	<article class="min-w-0">
		<Crumbs
			items={[
				{ label: 'Home', href: '/' },
				{ label: 'Docs', href: '/docs' },
				...(doc.slug ? [{ label: project.name, href: docsHref(project.slug) }] : [])
			]}
		/>
		<!-- the sidebar, folded: plain HTML, so it opens without scripts too -->
		<details class="pages bg-card/70 mt-2 mb-5 rounded-lg border lg:hidden">
			<summary
				class="focus-visible:ring-ring flex min-h-12 cursor-pointer items-center gap-2 rounded-lg px-4 outline-none focus-visible:ring-2"
			>
				<span class="font-bold">All pages</span>
				<span class="text-muted-foreground min-w-0 truncate text-sm">{doc.title}</span>
				<ChevronDown class="arrow ml-auto size-4 shrink-0 transition-transform" />
			</summary>
			<div class="px-1.5 pt-1 pb-3"><DocsNav {project} pages={data.pages} /></div>
		</details>

		<header class="mb-6">
			<h1 class="text-4xl leading-tight font-bold text-balance sm:text-5xl">
				{doc.slug ? doc.title : project.name}
			</h1>
			<p class="text-muted-foreground mt-3 text-lg text-pretty">{doc.description}</p>
			{#if !doc.slug}
				<div class="mt-4 flex flex-wrap items-center gap-2">
					<span class="bg-foreground/8 rounded-full px-3 py-1 font-mono text-sm"
						>v{project.version}</span
					>
					{#each project.links as link (link.href)}
						<a
							href={link.href}
							target="_blank"
							rel="noopener noreferrer"
							class="bg-foreground/8 hover:bg-primary/20 focus-visible:ring-ring inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2"
						>
							{link.label}
							<ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/each}
				</div>
			{/if}
		</header>

		<div {@attach copyCode}>
			<Reading bind:element={article}>
				<data.content />
			</Reading>
		</div>

		<nav class="mt-14 grid gap-3 sm:grid-cols-2" aria-label="More pages">
			{#if data.previous}
				<a
					href={docsHref(project.slug, data.previous.slug)}
					class="bg-card/70 hover:border-primary/70 group rounded-lg border p-4 transition-colors"
				>
					<span class="text-muted-foreground flex items-center gap-1.5 text-sm">
						<ArrowLeft class="size-4" aria-hidden="true" /> Previous
					</span>
					<span class="mt-1 block font-bold">{data.previous.title}</span>
				</a>
			{/if}
			{#if data.next}
				<a
					href={docsHref(project.slug, data.next.slug)}
					class="bg-card/70 hover:border-primary/70 group rounded-lg border p-4 transition-colors sm:col-start-2 sm:text-right"
				>
					<span class="text-muted-foreground flex items-center gap-1.5 text-sm sm:justify-end">
						Next <ArrowRight class="size-4" aria-hidden="true" />
					</span>
					<span class="mt-1 block font-bold">{data.next.title}</span>
				</a>
			{/if}
		</nav>
	</article>

	<aside class="hidden xl:block">
		<Toc
			target={article}
			key={href}
			selector="h2, h3"
			class="hide-scrollbar sticky top-24 max-h-[calc(100dvh-8rem)] overflow-x-hidden overflow-y-auto"
		/>
	</aside>
</div>

<style>
	.docs {
		max-width: 46rem;
		margin-inline: auto;
	}
	@media (min-width: 64rem) {
		.docs {
			display: grid;
			grid-template-columns: 13rem minmax(0, 46rem);
			justify-content: center;
			column-gap: 3rem;
			max-width: none;
		}
	}
	@media (min-width: 80rem) {
		.docs {
			grid-template-columns: 13rem minmax(0, 44rem) 13rem;
			column-gap: 2.5rem;
		}
	}
	.pages summary::-webkit-details-marker {
		display: none;
	}
	.pages[open] :global(.arrow) {
		transform: rotate(180deg);
	}
	/* reference pages have many headings: smaller than in a post, with more room above */
	.docs :global(.prose h2) {
		margin-top: 2.75rem;
		font-size: 1.75rem;
		line-height: 1.25;
		scroll-margin-top: 6rem;
	}
	.docs :global(.prose h3) {
		margin-top: 2rem;
		font-size: 1.25rem;
		line-height: 1.35;
		scroll-margin-top: 6rem;
	}
	.docs :global(.prose > p:not(:is(h2, h3) + p)) {
		margin-top: 1.1rem;
	}
	.docs :global(.prose > :is(p, ul, ol)) {
		margin-bottom: 1.1rem;
	}
	/* the code scrolls inside the box, so the button stays in its corner */
	.docs :global(.prose pre) {
		position: relative;
		overflow: hidden;
		padding: 0;
	}
	.docs :global(.prose pre code) {
		display: block;
		overflow-x: auto;
		padding: 0.9rem 1rem;
	}
	.docs :global(.copy-code) {
		position: absolute;
		top: 0.4rem;
		right: 0.4rem;
		min-height: 2rem;
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		background: var(--card);
		padding-inline: 0.7rem;
		color: var(--foreground);
		font-family: var(--font-base);
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
	}
	.docs :global(.copy-code:hover) {
		background: color-mix(in oklab, var(--primary) 20%, var(--card));
	}
	@media (hover: hover) {
		.docs :global(.copy-code) {
			opacity: 0;
			transition: opacity 150ms;
		}
		.docs :global(pre:hover .copy-code),
		.docs :global(.copy-code:focus-visible) {
			opacity: 1;
		}
	}
	/* no hover, so the button is always there: a row of its own */
	@media (hover: none) {
		.docs :global(.prose pre code) {
			padding-top: 2.9rem;
		}
	}
	/* a table wider than a phone scrolls sideways on its own */
	.docs :global(.prose table) {
		display: block;
		max-width: 100%;
		overflow-x: auto;
		font-size: 0.95rem;
		line-height: 1.5;
	}
	.docs :global(.prose :is(th, td)) {
		min-width: 6.5rem;
		vertical-align: top;
	}
	.docs :global(.prose td:last-child) {
		min-width: 13rem;
	}
	.docs :global(.prose td code) {
		white-space: nowrap;
	}
</style>
