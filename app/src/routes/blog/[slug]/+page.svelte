<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import Crumbs from '$lib/components/Crumbs.svelte';
	import Toc from '$lib/components/Toc.svelte';
	import ShellKind from '$lib/components/blog/ShellKind.svelte';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import FolderGit from '@lucide/svelte/icons/folder-git-2';
	import GitPullRequest from '@lucide/svelte/icons/git-pull-request';
	import Globe from '@lucide/svelte/icons/globe';
	import { coverOf, isoDate, longDate, monthYear, repoLabel, shortDate, tagsOf } from '$lib/blog';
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
	/** a portrait or square picture gets a narrow box, not a page-tall one that hides the first words */
	const coverWidth = $derived.by(() => {
		const [w, h] = (cover?.ratio ?? '16 / 10').split('/').map(Number);
		return w < h ? '16rem' : w === h ? '15rem' : undefined;
	});
	const RepoIcon = $derived(
		repo?.label === 'Pull request' ? GitPullRequest : repo?.label === 'Repo' ? FolderGit : Globe
	);
</script>

<!-- a new one for each post: going from post to post keeps this page mounted -->
{#key meta.slug}
	<Seo
		title={meta.title}
		description={meta.description}
		type="article"
		image={cover?.src}
		imageAlt={cover?.alt}
		data={{
			'@type': 'BlogPosting',
			headline: meta.title,
			description: meta.description,
			datePublished: isoDate(meta.date),
			dateModified: isoDate(meta.written ?? meta.date),
			keywords: tags.join(', '),
			image: cover ? config.url + cover.src : undefined,
			isPartOf: { '@id': `${config.url}/#site` }
		}}
	>
		<meta property="article:published_time" content={isoDate(meta.date)} />
		<link rel="alternate" type="text/markdown" href="/blog/{meta.slug}.md" />
	</Seo>
{/key}

<!--
	Two widths, both centred: the words keep to a reading column (`measure`), demos, code and cards get
	the wider one. From lg the table of contents stands beside them.
-->
<article class="post">
	<!-- the title is the heading right below: the trail stops at Blog -->
	<div class="crumbs measure">
		<Crumbs
			items={[
				{ label: 'Home', href: '/' },
				{ label: 'Blog', href: '/blog' }
			]}
		/>
	</div>
	<header class="head measure mb-5">
		<!-- what it is, when, how long: the same three things as a row of the list -->
		<p class="meta text-muted-foreground flex flex-wrap items-center gap-x-4 text-sm sm:text-base">
			<a
				href="/blog?kind={meta.kind}"
				class="inline-flex min-h-10 items-center rounded-full"
				aria-label="More {meta.kind} posts"
			>
				<ShellKind kind={meta.kind} big />
			</a>
			<time datetime={isoDate(meta.date)}>{longDate(meta.date)}</time>
			{#if meta.readingTime}
				<span class="after-dot">{meta.readingTime}</span>
			{/if}
			{#if meta.written}
				<!-- the date above is when it happened: this is when the story was told -->
				<span class="after-dot text-xs sm:text-sm">
					written <time datetime={isoDate(meta.written)}>{monthYear(meta.written)}</time>
				</span>
			{/if}
		</p>
		<h1 class="h1 mt-1 text-balance">{meta.title}</h1>
		<p class="text-muted-foreground mt-3 text-lg text-pretty">{meta.description}</p>
		{#if tags.length || repo}
			<div class="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3">
				{#each tags as tag (tag)}
					<span
						class="bg-foreground/8 text-foreground/80 rounded-full px-2.5 py-1 font-mono text-xs"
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
	<hr class="rule my-2" />
	<div class="main mt-2 min-w-0">
		{#if cover}
			<!-- the box has the picture's shape before the picture arrives, so nothing below it jumps -->
			<figure
				class="cover measure mt-4 mb-2 overflow-hidden rounded-lg {cover.framed
					? ''
					: 'bg-card border shadow-md'}"
				style:--text={coverWidth}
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
		<div class="prose md:prose-lg body max-w-none text-inherit" bind:this={article}>
			<data.content />
		</div>
	</div>
	<!-- from lg: on a tablet it took a third of the page from the post -->
	<aside class="toc hidden lg:block">
		<Toc
			target={article}
			key={meta.slug}
			class="hide-scrollbar sticky top-24 max-h-[calc(100dvh-8rem)] overflow-x-hidden overflow-y-auto"
		/>
	</aside>

	<!-- the foot: the post before this one, the one after, and the way back to the list -->
	<nav class="foot mt-14" aria-label="More posts">
		{#if data.older || data.newer}
			<div class="grid gap-3 sm:grid-cols-2">
				{#if data.older}
					<a href="/blog/{data.older.slug}" class="near bg-card/70 group rounded-lg border p-4">
						<span class="text-muted-foreground flex items-center gap-1.5 text-sm">
							<ArrowLeft
								class="size-4 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none"
								aria-hidden="true"
							/> Previous
						</span>
						<span class="mt-1 block leading-snug font-bold text-pretty">{data.older.title}</span>
						<span class="mt-2 flex items-center gap-2">
							<ShellKind kind={data.older.kind} />
							<span class="text-muted-foreground font-mono text-xs"
								>{shortDate(data.older.date)}</span
							>
						</span>
					</a>
				{/if}
				{#if data.newer}
					<a
						href="/blog/{data.newer.slug}"
						class="near bg-card/70 group rounded-lg border p-4 sm:col-start-2 sm:text-right"
					>
						<span class="text-muted-foreground flex items-center gap-1.5 text-sm sm:justify-end">
							Next
							<ArrowRight
								class="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
								aria-hidden="true"
							/>
						</span>
						<span class="mt-1 block leading-snug font-bold text-pretty">{data.newer.title}</span>
						<span class="mt-2 flex items-center gap-2 sm:justify-end">
							<ShellKind kind={data.newer.kind} />
							<span class="text-muted-foreground font-mono text-xs"
								>{shortDate(data.newer.date)}</span
							>
						</span>
					</a>
				{/if}
			</div>
		{/if}
		<a href="/blog" class="anchor mt-4 inline-flex min-h-10 items-center gap-1.5">
			<ArrowLeft class="size-4" aria-hidden="true" /> All posts
		</a>
	</nav>
</article>

<style>
	.post {
		/* about 68 characters of 18px text a line */
		--text: 36rem;
		--wide: 46rem;
		max-width: var(--wide);
		margin-inline: auto;
	}
	.measure,
	.body > :global(:not(.not-prose, pre)) {
		max-width: var(--text);
		margin-inline: auto;
	}
	@media (min-width: 64rem) {
		.post {
			display: grid;
			grid-template-columns: minmax(0, var(--wide)) 13rem;
			grid-template-areas:
				'crumbs .'
				'head .'
				'rule rule'
				'main toc'
				'foot .';
			justify-content: center;
			column-gap: 2.5rem;
			max-width: none;
		}
		.crumbs {
			grid-area: crumbs;
		}
		.head {
			grid-area: head;
		}
		.rule {
			grid-area: rule;
		}
		.main {
			grid-area: main;
		}
		.toc {
			grid-area: toc;
		}
		.foot {
			grid-area: foot;
		}
		.measure {
			width: 100%;
		}
	}
	@media (min-width: 80rem) {
		.post {
			grid-template-columns: minmax(0, var(--wide)) 14rem;
			column-gap: 3rem;
		}
	}
	/* the dot sits in the gap before its item, so an item that wraps to a new line leaves it outside the row, cut off */
	.meta {
		clip-path: inset(-0.5rem -0.5rem -0.5rem -5px);
	}
	.after-dot {
		position: relative;
		white-space: nowrap;
	}
	.after-dot::before {
		content: '';
		position: absolute;
		top: 50%;
		left: calc(-0.5rem - 1.5px);
		width: 3px;
		height: 3px;
		margin-top: -1px;
		border-radius: 50%;
		background: currentColor;
	}
	/* a long path in inline code breaks instead of running off a phone */
	.prose :global(:not(pre) > code) {
		overflow-wrap: anywhere;
	}
	/* inline code is a soft chip: the typography plugin would print the backticks around it */
	.prose :global(:not(pre) > code:not(.not-prose *)) {
		border-radius: 0.375em;
		background: color-mix(in oklab, var(--foreground) 9%, transparent);
		padding: 0.1em 0.35em;
		font-weight: 500;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.prose :global(:not(pre) > code:not(.not-prose *))::before,
	.prose :global(:not(pre) > code:not(.not-prose *))::after {
		content: none;
	}
	.near {
		transition:
			border-color 200ms,
			background-color 200ms;
	}
	.near:hover,
	.near:focus-visible {
		border-color: color-mix(in oklab, var(--primary) 70%, transparent);
		background-color: color-mix(in oklab, var(--primary) 10%, var(--card));
	}
</style>
