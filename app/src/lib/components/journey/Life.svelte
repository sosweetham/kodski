<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { life } from '$lib/journey/data';
	import Pulse from './Pulse.svelte';
	import ShotFrame from './ShotFrame.svelte';

	/**
	 * The year life got in the way, as one card: what happened month by month, my own photos, the month chart
	 * that shows the commits going on, and what I took from it.
	 */
	let { class: className = '' }: { class?: string } = $props();

	const ratio = (r?: string) => {
		const [w, h] = (r ?? '16 / 10').split('/').map(Number);
		return w / h;
	};
</script>

<article class="life bg-card/60 rounded-2xl border p-4 md:p-6 {className}">
	<div class="top">
		<div class="min-w-0">
			<h3 class="text-xl leading-tight font-bold md:text-2xl">
				{life.title}
				<img
					src="/emojis/{life.emoji}"
					alt=""
					loading="lazy"
					class="ml-1 inline size-[1.4em] object-contain align-[-0.3em]"
				/>
			</h3>
			<ol class="mt-3 space-y-2.5">
				{#each life.steps as step (step.when)}
					<li class="step">
						<span class="when">{step.when}</span>
						<span class="min-w-0">
							<b class="leading-tight">{step.title}</b>
							<span class="text-muted-foreground block text-sm leading-snug">{step.line}</span>
						</span>
					</li>
				{/each}
			</ol>
		</div>
		<div class="photos">
			{#each life.shots as s (s.slug)}
				<div class="min-w-0" style="flex: {ratio(s.ratio)} 1 0"><ShotFrame slug={s.slug} /></div>
			{/each}
		</div>
	</div>

	<Pulse bare class="mt-5" />

	<p class="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
		<b class="mr-1">{life.after.title}</b>
		{#each life.after.chips as chip (chip)}
			<span class="border-foreground/20 bg-foreground/5 rounded-full border px-2.5 py-0.5 text-sm"
				>{chip}</span
			>
		{/each}
		<a
			href={life.post.href}
			class="bg-foreground/8 hover:bg-primary/20 ml-auto inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors"
		>
			{life.post.label}
			<ArrowRight class="size-3.5 opacity-60" aria-hidden="true" />
		</a>
	</p>
</article>

<style>
	.top {
		display: grid;
		gap: 1rem;
	}
	.photos {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
	}
	/* wide enough: the story on the left, the photos beside it */
	@container cell (min-width: 44rem) {
		.top {
			grid-template-columns: minmax(0, 1fr) minmax(0, 24rem);
			align-items: center;
			gap: 1.5rem;
		}
	}
	.step {
		display: grid;
		grid-template-columns: 2.6rem minmax(0, 1fr);
		align-items: baseline;
		gap: 0.5rem;
	}
	.when {
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: color-mix(in oklab, var(--tertiary) 45%, var(--foreground));
	}
</style>
