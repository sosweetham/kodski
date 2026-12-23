<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import type { Post } from '$lib/types';

	let { data } = $props();

	const time = (post: Post) => new Date(post.date).getTime();

	/** Newest first, grouped by year (keeps the order inside a year). */
	const years = $derived.by(() => {
		const groups: { year: number; posts: Post[] }[] = [];
		for (const post of [...data.posts].sort((a, b) => time(b) - time(a))) {
			const year = new Date(post.date).getFullYear();
			const last = groups.at(-1);
			if (last?.year === year) last.posts.push(post);
			else groups.push({ year, posts: [post] });
		}
		return groups;
	});

	const day = (date: string) =>
		new Date(date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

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

<svelte:head>
	<title>Blog</title>
</svelte:head>

<PageHeader title="Blog" />

<div class="pb-16">
	{#each years as group (group.year)}
		<!-- wide screens: the year sticks on the left while its posts scroll by -->
		<section
			class="mb-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-8"
			aria-labelledby="year-{group.year}"
		>
			<h2
				id="year-{group.year}"
				class="year gotham-ultra text-muted-foreground/40 mb-1 flex items-start gap-1.5 text-5xl leading-none tabular-nums select-none sm:text-6xl lg:sticky lg:top-28 lg:mt-3 lg:self-start"
			>
				{group.year}<span
					class="text-muted-foreground year-count mt-1 font-mono text-sm leading-none font-normal"
					>{group.posts.length}</span
				>
			</h2>
			<ul class="divide-border/70 divide-y">
				{#each group.posts as post (post.slug)}
					<li>
						<a
							href="/blog/{post.slug}"
							class="row group relative -mx-3 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3 gap-y-1 rounded-lg px-3 py-4 sm:grid-cols-[4.5rem_1fr_auto] sm:gap-x-5"
							onpointermove={track}
						>
							<time
								datetime={new Date(post.date).toISOString().slice(0, 10)}
								class="text-muted-foreground font-mono text-xs uppercase sm:text-sm"
							>
								{day(post.date)}
							</time>
							<span
								class="title col-span-3 col-start-1 row-start-2 text-lg leading-snug font-bold sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:text-xl"
							>
								{post.title}
								<ArrowUpRight
									class="text-primary ml-0.5 inline size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
									aria-hidden="true"
								/>
							</span>
							<span
								class="text-muted-foreground col-start-3 row-start-1 justify-self-end font-mono text-xs whitespace-nowrap sm:col-start-3"
							>
								{minutes(post.readingTime)}
							</span>
							<span
								class="text-muted-foreground col-span-3 row-start-3 line-clamp-2 text-sm sm:col-span-2 sm:col-start-2 sm:row-start-2 sm:line-clamp-1"
							>
								{post.description}
							</span>
							{#if post.categories?.length}
								<span
									class="col-span-3 row-start-4 flex flex-wrap gap-1.5 sm:col-span-2 sm:col-start-2 sm:row-start-3"
								>
									{#each post.categories as category (category)}
										<span
											class="bg-foreground/8 text-foreground/80 group-hover:bg-primary/15 rounded-full px-2 py-0.5 font-mono text-[11px] transition-colors"
											>#{category}</span
										>
									{/each}
								</span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		<p class="text-muted-foreground">Nothing here yet.</p>
	{/each}
</div>

<style>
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
	}
	.year {
		-webkit-text-stroke: 1px color-mix(in srgb, var(--foreground) 25%, transparent);
	}
	.year-count {
		-webkit-text-stroke: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.row .title {
			transition: none;
		}
		.row:hover .title {
			transform: none;
		}
	}
</style>
