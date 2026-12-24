<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The receipt under an upstream post: which pull request, how big, when it merged.
	 * Numbers come from the journey data, so the post and /journey can never disagree.
	 */
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import GitMerge from '@lucide/svelte/icons/git-merge';
	import { fixes, hunt, type Fix } from '$lib/journey/data';

	let { pr, day = '' }: { pr: number; day?: string } = $props();

	const fix = $derived<Fix | undefined>(
		pr === hunt.fix.pr ? hunt.fix : fixes.find((f) => f.pr === pr)
	);
</script>

{#if fix}
	<a
		href={fix.href}
		target="_blank"
		rel="noopener noreferrer"
		class="not-prose receipt bg-card text-card-foreground hover:bg-accent my-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-sm no-underline transition-colors"
	>
		<span class="merged"><GitMerge class="size-3.5" aria-hidden="true" />Merged</span>
		<span class="inline-flex min-w-0 items-center gap-1 font-bold">
			<span class="min-w-0 wrap-anywhere">{fix.repo}</span>
			<span class="text-muted-foreground font-normal">#{fix.pr}</span>
			<ArrowUpRight class="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
		</span>
		<span class="text-muted-foreground ml-auto inline-flex flex-wrap gap-x-3 tabular-nums">
			<span><b class="plus">+{fix.added}</b> <b class="minus">−{fix.removed}</b></span>
			<span>{fix.files} {fix.files === 1 ? 'file' : 'files'}</span>
			<span>{day || fix.when}</span>
		</span>
	</a>
{/if}

<style>
	.receipt {
		min-height: 2.75rem;
	}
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
</style>
