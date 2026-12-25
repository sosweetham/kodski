<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import RssLink from '$lib/components/RssLink.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ShellKind from '$lib/components/blog/ShellKind.svelte';
	import EraMark from '$lib/components/journey/EraMark.svelte';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { page } from '$app/state';
	import {
		byNewest,
		coverOf,
		dateParts,
		eraOf,
		isKind,
		isoDate,
		kinds,
		shortDay,
		tagsOf
	} from '$lib/blog';
	import type { Post, PostKind } from '$lib/types';

	let { data } = $props();

	/** the filter lives in the address (?kind=project), so a filtered list can be shared */
	const picked = $derived.by((): PostKind | null => {
		const kind = page.url.searchParams.get('kind');
		return isKind(kind) ? kind : null;
	});
	/** the kinds that have posts, with how many */
	const filters = $derived(
		kinds
			.map((kind) => ({ kind, count: data.posts.filter((post) => post.kind === kind).length }))
			.filter((filter) => filter.count > 0)
	);
	const shown = $derived(picked ? data.posts.filter((post) => post.kind === picked) : data.posts);

	/**
	 * Newest first, grouped by year (keeps the order inside a year). A group that opens an era gets its
	 * mark, the same two as on /journey; 2025 comes twice when it has posts on both sides of December.
	 */
	const years = $derived.by(() => {
		const groups: { key: string; year: number; era?: 'hand' | 'agents'; posts: Post[] }[] = [];
		let era: string | undefined;
		for (const post of [...shown].sort(byNewest)) {
			const year = dateParts(post.date).y;
			const postEra = eraOf(post);
			const last = groups.at(-1);
			if (last?.year === year && postEra === era) last.posts.push(post);
			else
				groups.push({
					key: `${year}-${postEra}`,
					year,
					era: postEra === era ? undefined : postEra,
					posts: [post]
				});
			era = postEra;
		}
		return groups;
	});

	/** "3 min read" → "3 min" */
	const minutes = (readingTime?: string) => readingTime?.replace(/\s*read$/, '') ?? '';

	/** Glossy spotlight that follows the pointer across the row. */
	const track = (e: PointerEvent) => {
		const row = e.currentTarget as HTMLElement;
		const rect = row.getBoundingClientRect();
		row.style.setProperty('--mx', `${e.clientX - rect.left}px`);
		row.style.setProperty('--my', `${e.clientY - rect.top}px`);
	};
</script>

<Seo
	title="Blog"
	description="How the things I build work, mostly with a demo to play with: Tauri plugins, VR streaming, identity, fixes in open source, and this site."
	data={{ '@type': 'Blog', name: 'Blog' }}
/>

<div class="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
	<PageHeader title="Blog" class="mb-0!" />
	<RssLink
		class="bg-card hover:bg-accent focus-visible:ring-ring h-10 rounded-full border px-4 text-sm font-bold transition-colors outline-none focus-visible:ring-2"
	/>
</div>

{#if filters.length > 1}
	<!-- plain links: they work before the page hydrates, and each one is 40px tall for a thumb -->
	<nav class="-mx-1 mb-6 flex flex-wrap" aria-label="Filter posts by kind">
		<a
			href="/blog"
			class="filter"
			aria-label="All posts: {data.posts.length}"
			aria-current={picked ? undefined : 'true'}
			data-sveltekit-replacestate
			data-sveltekit-noscroll
			data-sveltekit-keepfocus
		>
			<ShellKind kind="all" big solid={!picked} count={data.posts.length} />
		</a>
		{#each filters as filter (filter.kind)}
			<a
				href="/blog?kind={filter.kind}"
				class="filter"
				aria-label="{filter.kind} posts: {filter.count}"
				aria-current={picked === filter.kind ? 'true' : undefined}
				data-sveltekit-replacestate
				data-sveltekit-noscroll
				data-sveltekit-keepfocus
			>
				<ShellKind
					kind={filter.kind}
					plural
					big
					solid={picked === filter.kind}
					count={filter.count}
				/>
			</a>
		{/each}
	</nav>
{/if}

<div class="pb-16">
	{#each years as group (group.key)}
		{#if group.era}
			<EraMark era={group.era} stats={false} class="mb-5 [&:not(:first-child)]:mt-12" />
		{/if}
		<!-- wide screens: the year sticks on the left while its posts scroll by -->
		<section
			class="mb-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-8"
			aria-labelledby="year-{group.key}"
		>
			<h2
				id="year-{group.key}"
				class="year gotham-ultra text-muted-foreground/75 mb-1 flex items-start gap-1.5 text-5xl leading-none tabular-nums select-none sm:text-6xl lg:sticky lg:top-28 lg:mt-3 lg:self-start"
			>
				<!-- read out as "2026, 10 posts", not "202610" -->
				{group.year}<span class="sr-only">,&nbsp;</span><span
					class="text-muted-foreground year-count mt-1 font-mono text-sm leading-none font-normal"
					>{group.posts.length}<span class="sr-only"
						>&nbsp;{group.posts.length === 1 ? 'post' : 'posts'}</span
					></span
				>
			</h2>
			<ul class="divide-border/70 divide-y">
				{#each group.posts as post (post.slug)}
					{@const cover = coverOf(post)}
					<li>
						<a
							href="/blog/{post.slug}"
							class="row group relative -mx-3 flex flex-col gap-x-5 gap-y-1.5 rounded-lg px-3 py-4 sm:grid sm:grid-cols-[6.5rem_minmax(0,1fr)] lg:grid-cols-[6.5rem_minmax(0,1fr)_auto]"
							onpointermove={track}
						>
							<!-- the rail: what it is, when, how long. One line on phones, a column beside the title from sm -->
							<span
								class="text-muted-foreground flex items-center gap-2.5 font-mono text-xs sm:flex-col sm:items-start sm:gap-1.5 sm:pt-1"
							>
								<ShellKind kind={post.kind} />
								<time datetime={isoDate(post.date)} class="uppercase sm:order-first sm:text-sm">
									{shortDay(post.date)}
								</time>
								<span class="ml-auto whitespace-nowrap sm:ml-0">{minutes(post.readingTime)}</span>
							</span>
							<span class="flex min-w-0 flex-col gap-1">
								<span class="title text-lg leading-snug font-bold text-pretty sm:text-xl">
									{post.title}
									<ArrowUpRight
										class="text-primary ml-0.5 inline size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
										aria-hidden="true"
									/>
								</span>
								<span class="text-muted-foreground line-clamp-2 text-sm sm:line-clamp-1">
									{post.description}
								</span>
								{#if tagsOf(post).length}
									<span class="mt-0.5 flex flex-wrap gap-1.5">
										{#each tagsOf(post) as tag (tag)}
											<span
												class="bg-foreground/8 text-foreground/80 group-hover:bg-primary/15 rounded-full px-2 py-0.5 font-mono text-xs transition-colors"
												>#{tag}</span
											>
										{/each}
									</span>
								{/if}
							</span>
							{#if cover}
								<!-- wide screens only: `hidden` plus lazy means a phone never downloads it -->
								<img
									src={cover.src}
									alt=""
									loading="lazy"
									decoding="async"
									width="144"
									height="90"
									class="thumb hidden aspect-[16/10] w-36 self-center rounded-md lg:block {cover.framed
										? 'object-contain'
										: 'bg-card border object-cover'}"
									style:object-position={cover.framed ? undefined : (cover.focus ?? 'top')}
								/>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		<p class="text-muted-foreground">
			Nothing here yet.
			{#if picked}<a href="/blog" class="anchor" data-sveltekit-replacestate>Show every post</a
				>{/if}
		</p>
	{/each}
</div>

<style>
	.filter {
		display: inline-flex;
		align-items: center;
		min-height: 2.5rem;
		padding-inline: 0.25rem;
		border-radius: 999px;
		transition: transform 150ms;
		&:hover {
			transform: translateY(-1px);
		}
	}
	.row {
		isolation: isolate;
		transition: background-color 200ms;
		&::before,
		&::after {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: inherit;
			opacity: 0;
			transition: opacity 300ms;
			pointer-events: none;
			z-index: -1;
		}
		/* soft glossy spotlight */
		&::before {
			background: radial-gradient(
				420px circle at var(--mx, 50%) var(--my, 50%),
				color-mix(in srgb, var(--primary) 14%, transparent),
				transparent 60%
			);
		}
		/* glowing rim that follows the pointer */
		&::after {
			padding: 1px;
			background: radial-gradient(
				240px circle at var(--mx, 50%) var(--my, 50%),
				color-mix(in srgb, var(--primary) 70%, transparent),
				transparent 70%
			);
			mask:
				linear-gradient(#000 0 0) content-box,
				linear-gradient(#000 0 0);
			mask-composite: exclude;
		}
		&:hover::before,
		&:hover::after,
		&:focus-visible::before,
		&:focus-visible::after {
			opacity: 1;
		}
		&:focus-visible {
			outline: 2px solid var(--ring);
			outline-offset: 2px;
		}
		.title {
			transition: transform 250ms cubic-bezier(0.2, 0.8, 0.2, 1);
		}
		&:hover .title {
			transform: translateX(4px);
		}
		.thumb {
			transition: transform 250ms cubic-bezier(0.2, 0.8, 0.2, 1);
		}
		&:hover .thumb {
			transform: scale(1.04);
		}
	}
	.year {
		-webkit-text-stroke: 1px color-mix(in srgb, var(--foreground) 25%, transparent);
	}
	.year-count {
		-webkit-text-stroke: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.filter {
			transition: none;
			&:hover {
				transform: none;
			}
		}
		.row .title,
		.row .thumb {
			transition: none;
		}
		.row:hover .title,
		.row:hover .thumb {
			transform: none;
		}
	}
</style>
