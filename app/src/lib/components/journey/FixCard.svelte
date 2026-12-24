<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import GitMerge from '@lucide/svelte/icons/git-merge';
	import Star from '@lucide/svelte/icons/star';
	import { fixes, hunt, type Fix } from '$lib/journey/data';
	import PostLink from './PostLink.svelte';

	/**
	 * A pull request merged into someone else's project.
	 * `pr` picks one from `fixes`; the Better Auth bug hunt is the featured one and gets the whole story.
	 * `post` is the slug of its write-up.
	 */
	let { pr, post = '' }: { pr: number; post?: string } = $props();

	const featured = $derived(pr === hunt.fix.pr);
	const fix = $derived<Fix | undefined>(featured ? hunt.fix : fixes.find((f) => f.pr === pr));
</script>

{#snippet head(fix: Fix)}
	<div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
		<span class="merged"><GitMerge class="size-3.5" aria-hidden="true" />Merged</span>
		<!-- phones: the repo gets a row of its own, so the three cards break the same way -->
		<a
			href={fix.href}
			target="_blank"
			rel="noopener noreferrer"
			class="order-last inline-flex min-h-10 min-w-0 basis-full items-center gap-0.5 font-bold underline-offset-4 hover:underline sm:order-none sm:basis-auto pointer-fine:sm:min-h-0"
		>
			<span class="truncate">{fix.repo}</span>
			<span class="text-muted-foreground font-normal">#{fix.pr}</span>
			<ArrowUpRight class="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
		</a>
		<span class="text-muted-foreground ml-auto inline-flex items-center gap-1 tabular-nums">
			<Star class="size-3.5" aria-hidden="true" />{fix.stars}
		</span>
	</div>
{/snippet}

{#snippet foot(fix: Fix)}
	<div class="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-sm">
		<span class="tabular-nums">
			<b class="plus">+{fix.added}</b> <b class="minus">−{fix.removed}</b>
		</span>
		<span>{fix.note ?? `${fix.files} files`}</span>
		<span>{fix.when}</span>
	</div>
{/snippet}

{#if fix && featured}
	<!-- the featured fix: the whole diff fits on two lines -->
	<article class="hunt bg-card/70 rounded-2xl border p-4 md:p-6">
		<div class="flex flex-col gap-4">
			{@render head(fix)}
			<h3 class="text-xl leading-tight font-bold md:text-2xl">
				{hunt.headline}
				<img
					src="/emojis/{hunt.emoji}"
					alt=""
					loading="lazy"
					class="ml-1 inline size-[1.5em] object-contain align-[-0.35em]"
				/>
			</h3>
			<ol class="steps">
				{#each hunt.steps as step, i (i)}
					<li>
						<span class="gotham-ultra num text-lg leading-none"
							>{String(i + 1).padStart(2, '0')}</span
						>
						<span>{step}</span>
					</li>
				{/each}
			</ol>
		</div>
		<div class="flex flex-col justify-center gap-4">
			<figure class="diff">
				<figcaption>{hunt.file}</figcaption>
				<pre><code
						><span class="del"><i>-</i>{hunt.minus}</span><span class="add"
							><i>+</i>{hunt.plus}</span
						></code
					></pre>
			</figure>
			<div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
				<div class="space-y-2">
					<p class="font-bold">{hunt.took}</p>
					{@render foot(fix)}
				</div>
				{#if post}<PostLink slug={post} />{/if}
			</div>
		</div>
	</article>
{:else if fix}
	<article class="bg-card/70 flex flex-col gap-3 rounded-2xl border p-4 md:p-5">
		{@render head(fix)}
		<h3 class="font-mono text-base leading-snug font-bold md:text-lg">{fix.title}</h3>
		{#if fix.what}<p class="text-sm leading-snug md:text-base">{fix.what}</p>{/if}
		{#if fix.origin}
			<p class="origin text-muted-foreground text-sm leading-snug">{fix.origin}</p>
		{/if}
		<div class="churn" aria-hidden="true">
			<span class="plus-bg" style="flex: {fix.added}"></span>
			<span class="minus-bg" style="flex: {fix.removed}"></span>
		</div>
		<div class="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
			{@render foot(fix)}
			{#if post}<PostLink slug={post} />{/if}
		</div>
	</article>
{/if}

<style>
	.merged {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		border-radius: 999px;
		padding: 0.1rem 0.6rem;
		font-weight: 700;
		color: #fff;
		background: #8250df;
	}
	.plus {
		color: color-mix(in oklab, #1a7f37 70%, var(--foreground));
	}
	.minus {
		color: color-mix(in oklab, #cf222e 75%, var(--foreground));
	}
	:global(.dark) .plus {
		color: #3fb950;
	}
	:global(.dark) .minus {
		color: #f85149;
	}
	.num {
		color: var(--link);
	}
	.hunt {
		display: grid;
		/* the diff scrolls inside the card, it does not widen it */
		grid-template-columns: minmax(0, 1fr);
		gap: 1rem;
	}
	@media (min-width: 1024px) {
		.hunt {
			grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
			gap: 2.5rem;
		}
	}
	.origin {
		border-left: 3px solid color-mix(in oklab, var(--primary) 60%, transparent);
		padding-left: 0.6rem;
	}
	.steps {
		display: grid;
		gap: 0.5rem;
	}
	.steps li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		align-items: baseline;
	}
	.diff {
		overflow: hidden;
		border-radius: 0.6rem;
		border: 1px solid var(--border);
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.8rem;
	}
	.diff figcaption {
		padding: 0.3rem 0.7rem;
		color: var(--muted-foreground);
		border-bottom: 1px solid var(--border);
		background: color-mix(in oklab, var(--foreground) 5%, transparent);
	}
	.diff pre {
		margin: 0;
		overflow-x: auto;
	}
	.diff code {
		display: grid;
		min-width: max-content;
	}
	.diff code span {
		display: block;
		padding: 0.25rem 0.7rem 0.25rem 0;
		white-space: pre;
	}
	.diff i {
		display: inline-block;
		width: 1.6rem;
		text-align: center;
		font-style: normal;
		opacity: 0.7;
	}
	.del {
		background: color-mix(in oklab, #f85149 22%, transparent);
	}
	.add {
		background: color-mix(in oklab, #3fb950 24%, transparent);
	}
	.churn {
		display: flex;
		gap: 2px;
		height: 0.5rem;
		overflow: hidden;
		border-radius: 999px;
	}
	.plus-bg {
		background: #3fb950;
	}
	.minus-bg {
		background: #f85149;
	}
	@media (min-width: 640px) {
		.diff {
			font-size: 0.9rem;
		}
	}
</style>
