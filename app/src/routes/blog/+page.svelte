<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ShellKind from '$lib/components/blog/ShellKind.svelte';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { byNewest, dateParts, isoDate, shortDay, tagsOf } from '$lib/blog';
	import type { Post } from '$lib/types';

	let { data } = $props();

	/** Newest first, grouped by year (keeps the order inside a year). */
	const years = $derived.by(() => {
		const groups: { year: number; posts: Post[] }[] = [];
		for (const post of [...data.posts].sort(byNewest)) {
			const year = dateParts(post.date).y;
			const last = groups.at(-1);
			if (last?.year === year) last.posts.push(post);
			else groups.push({ year, posts: [post] });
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
							class="row group relative -mx-3 flex flex-col gap-x-5 gap-y-1.5 rounded-lg px-3 py-4 sm:grid sm:grid-cols-[6.5rem_minmax(0,1fr)]"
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
												class="bg-foreground/8 text-foreground/80 group-hover:bg-primary/15 rounded-full px-2 py-0.5 font-mono text-[11px] transition-colors"
												>#{tag}</span
											>
										{/each}
									</span>
								{/if}
							</span>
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
