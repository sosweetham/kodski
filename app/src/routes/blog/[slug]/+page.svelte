<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import Toc from '$lib/components/Toc.svelte';
	import ShellKind from '$lib/components/blog/ShellKind.svelte';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import FolderGit from '@lucide/svelte/icons/folder-git-2';
	import GitPullRequest from '@lucide/svelte/icons/git-pull-request';
	import Globe from '@lucide/svelte/icons/globe';
	import { coverOf, isoDate, longDate, repoLabel, tagsOf } from '$lib/blog';
	import * as config from '$lib/config';

	let { data } = $props();
	let article = $state<HTMLElement>();

	const meta = $derived(data.meta);
	const tags = $derived(tagsOf(meta));
	const repo = $derived(
		meta.repo
			? {
					href: meta.repo,
					label: repoLabel(meta.repo),
					/** 'tauri-apps/plugins-workspace' or 'orobo.tech': where the button goes, for the tooltip */
					where: meta.repo.replace(/^https?:\/\/(www\.)?(github\.com\/)?/, '').replace(/\/$/, '')
				}
			: null
	);
	const cover = $derived(coverOf(meta));
	/** 'w / h' as a number: a portrait picture gets a narrow box, not a page-tall one */
	const portrait = $derived.by(() => {
		const [w, h] = (cover?.ratio ?? '16 / 10').split('/').map(Number);
		return w < h;
	});
	const RepoIcon = $derived(
		repo?.label === 'Pull request' ? GitPullRequest : repo?.label === 'Repo' ? FolderGit : Globe
	);
</script>

<svelte:head>
	<title>{meta.title}</title>
	<meta name="description" content={meta.description} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={meta.description} />
	<meta property="article:published_time" content={isoDate(meta.date)} />
	<meta property="og:url" content="{config.url}/blog/{meta.slug}" />
	{#if cover}
		<meta property="og:image" content="{config.url}{cover.src}" />
		<meta property="og:image:alt" content={cover.alt} />
		<meta name="twitter:card" content="summary_large_image" />
	{:else}
		<meta name="twitter:card" content="summary" />
	{/if}
</svelte:head>

<!-- the title is the heading right below: the trail stops at Blog -->
<Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }]} />

<article>
	<header class="mb-5">
		<!-- what it is, when, how long: the same three things as a row of the list -->
		<p class="text-muted-foreground flex flex-wrap items-center gap-x-3 text-sm sm:text-base">
			<a
				href="/blog?kind={meta.kind}"
				class="inline-flex min-h-10 items-center rounded-full"
				aria-label="More {meta.kind} posts"
			>
				<ShellKind kind={meta.kind} big />
			</a>
			<time datetime={isoDate(meta.date)}>{longDate(meta.date)}</time>
			{#if meta.readingTime}
				<span aria-hidden="true">·</span>
				<span>{meta.readingTime}</span>
			{/if}
		</p>
		<h1 class="h1 mt-1 text-balance">{meta.title}</h1>
		<p class="text-muted-foreground mt-3 max-w-3xl text-lg text-pretty">{meta.description}</p>
		{#if tags.length || repo}
			<div class="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3">
				{#each tags as tag (tag)}
					<span class="bg-foreground/8 text-foreground/80 rounded-full px-2.5 py-1 font-mono text-xs"
						>#{tag}</span
					>
				{/each}
				{#if repo}
					<a
						href={repo.href}
						target="_blank"
						rel="noopener noreferrer"
						title={repo.where}
						class="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full pr-3 pl-4 text-sm font-bold transition-transform hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 {tags.length
							? 'sm:ml-2'
							: ''}"
					>
						<RepoIcon class="size-4" aria-hidden="true" />
						{repo.label}
						<ArrowUpRight class="size-4 opacity-70" aria-hidden="true" />
					</a>
				{/if}
			</div>
		{/if}
	</header>
	<hr class="my-2" />
	<div class="mt-2 flex justify-between gap-16 lg:gap-24">
		<div class="max-w-3xl min-w-0 flex-1">
			{#if cover}
				<!-- the box has the picture's shape before the picture arrives, so nothing below it jumps -->
				<figure
					class="cover mt-4 mb-2 overflow-hidden rounded-lg {cover.framed
						? ''
						: 'bg-card border shadow-md'} {portrait ? 'mx-auto max-w-56 sm:max-w-64' : ''}"
					style:aspect-ratio={cover.ratio ?? '16 / 10'}
				>
					<img
						src={cover.src}
						alt={cover.alt}
						loading="lazy"
						decoding="async"
						class="size-full {cover.framed ? 'object-contain' : 'object-cover object-top'}"
					/>
				</figure>
			{/if}
			<div class="prose text-inherit max-w-none" bind:this={article}>
				<data.content />
			</div>
		</div>
		<aside class="hidden w-56 shrink-0 md:block">
			<Toc
				target={article}
				key={meta.slug}
				class="hide-scrollbar sticky top-24 max-h-[calc(100dvh-8rem)] overflow-x-hidden overflow-y-auto"
			/>
		</aside>
	</div>
</article>
