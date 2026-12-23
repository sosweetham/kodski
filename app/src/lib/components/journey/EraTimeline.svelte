<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import Tech from '$lib/components/ThreeD/Tech/Tech.svelte';
	import { agentsYear, eras, full, years } from '$lib/journey/data';
	import EraMark from './EraMark.svelte';
	import Lazy from './Lazy.svelte';
	import ShotFrame from './ShotFrame.svelte';

	/** Year, a tiny title, one line, tech chips and something to look at. */
	let { class: className = '' }: { class?: string } = $props();

	const max = Math.max(...years.map((y) => y.total));
	const totalOf = (year: number) => years.find((y) => y.year === year)?.total ?? 0;
</script>

<ol class="timeline {className}">
	<li><EraMark era="hand" stats={false} /></li>
	{#each eras as era (era.year)}
		{@const total = totalOf(era.year)}
		{@const words = era.title.split(' ')}
		{#if era.year === agentsYear}
			<li><EraMark era="agents" stats={false} /></li>
		{/if}
		<li class="era">
			<div class="when">
				<span class="gotham-ultra text-5xl leading-none md:text-6xl">{era.year}</span>
				<div class="min-w-0 flex-1 md:mt-2 md:flex-none">
					<div class="bg-foreground/10 h-1.5 overflow-hidden rounded-full">
						<div
							class="bg-primary h-full rounded-full"
							style="width: {Math.max((total / max) * 100, total ? 1.5 : 0)}%"
						></div>
					</div>
					<span class="text-muted-foreground text-xs tabular-nums md:text-sm">
						{total ? `${full(total)} contributions` : 'account created'}
					</span>
				</div>
			</div>

			<div class="what">
				<h3 class="text-2xl leading-tight font-bold md:text-3xl">
					<Stylish banner="/emojis/{era.emoji}">{words.slice(0, -1).join(' ')}</Stylish>
					<span class="whitespace-nowrap">
						<Stylish banner="/emojis/{era.emoji}">{words[words.length - 1]}</Stylish>
						<img
							src="/emojis/{era.emoji}"
							alt=""
							loading="lazy"
							class="ml-1 inline size-[1.4em] rounded-sm object-cover align-[-0.3em]"
						/>
					</span>
				</h3>
				<p class="mt-1 text-lg md:text-xl">{era.line}</p>
				{#if era.chips.length}
					<ul class="mt-3 flex flex-wrap gap-1.5">
						{#each era.chips as chip (chip)}
							<li
								class="border-foreground/20 bg-foreground/5 rounded-full border px-2.5 py-0.5 text-sm"
							>
								{chip}
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			{#if era.shots?.length}
				<div
					class="media flex items-stretch gap-2 {era.shots.length === 1
						? 'max-w-xs lg:max-w-none'
						: 'md:max-w-md lg:max-w-none'}"
				>
					{#each era.shots as slug (slug)}
						<div class="min-w-0" style="flex: {slug.endsWith('-phone') ? 0.625 : 1.6} 1 0">
							<ShotFrame {slug} />
						</div>
					{/each}
				</div>
			{:else if era.model}
				<div class="media">
					<Lazy class="mx-auto aspect-square w-36 md:mx-0 md:w-40 lg:mx-auto">
						<Tech model={era.model} class="size-full" />
					</Lazy>
				</div>
			{:else}
				<img
					src="/emojis/{era.emoji}"
					alt=""
					loading="lazy"
					class="media mx-auto hidden h-28 rounded-lg lg:block"
				/>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.timeline {
		display: grid;
		gap: 3.5rem;
	}
	.era {
		display: grid;
		gap: 0.9rem;
	}
	.when {
		display: flex;
		align-items: center;
		gap: 0.9rem;
	}
	@media (min-width: 768px) {
		.timeline {
			gap: 4rem;
		}
		.era {
			grid-template-columns: 11rem minmax(0, 1fr);
			column-gap: 2.5rem;
		}
		.when {
			display: block;
		}
		.media {
			grid-column: 2;
		}
	}
	@media (min-width: 1024px) {
		.era {
			grid-template-columns: 11rem minmax(0, 1fr) minmax(0, 22rem);
			align-items: center;
		}
		.media {
			grid-column: 3;
		}
	}
</style>
