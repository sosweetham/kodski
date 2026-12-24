<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import { accounts, agentsYear, full, years, type Chapter } from '$lib/journey/data';
	import Card from './Card.svelte';
	import CrateBlock from './CrateBlock.svelte';
	import CrateCard from './CrateCard.svelte';
	import FixCard from './FixCard.svelte';
	import FunFact from './FunFact.svelte';
	import Handover from './Handover.svelte';
	import Pace from './Pace.svelte';
	import Life from './Life.svelte';
	import YearLangs from './YearLangs.svelte';

	/**
	 * One year of the trip. Phones: a year header, then the cards.
	 * From 768px: the year rides a rail on the left and stays in view while its cards scroll past.
	 */
	let { chapter }: { chapter: Chapter } = $props();

	const max = Math.max(...years.map((y) => y.total));
	const row = $derived(years.find((y) => y.year === chapter.year));
	const total = $derived(row?.total ?? 0);
	/** the year's bar, split the way the graph splits it: first account hatched, second one solid */
	const split = $derived(
		accounts.map((a, i) => ({ id: a.id, old: i === 0, v: row?.by[a.id] ?? 0 })).filter((p) => p.v)
	);
	const words = $derived(chapter.title.split(' '));
</script>

<section id="y{chapter.year}" class="chapter" aria-labelledby="y{chapter.year}-title">
	<header class="rail">
		<span class="year gotham-ultra" aria-hidden="true">{chapter.year}</span>
		<div class="meter">
			<div class="bg-foreground/10 h-1.5 overflow-hidden rounded-full">
				<div
					class="flex h-full overflow-hidden rounded-full"
					style="width: {Math.max((total / max) * 100, total ? 1.5 : 0)}%"
				>
					{#each split as part (part.id)}
						<span class={part.old ? 'old' : 'bg-primary'} style="flex: {part.v}"></span>
					{/each}
				</div>
			</div>
			<span class="text-muted-foreground text-xs tabular-nums md:text-sm">
				{total ? `${full(total)} contributions` : 'account created'}
			</span>
		</div>
		<YearLangs year={chapter.year} class="langs" />
	</header>

	<div class="body">
		<h2 id="y{chapter.year}-title" class="text-2xl leading-tight font-bold md:text-3xl">
			<span class="sr-only">{chapter.year}:</span>
			<Stylish banner="/emojis/{chapter.emoji}">{words.slice(0, -1).join(' ')}</Stylish>
			<span class="whitespace-nowrap">
				<Stylish banner="/emojis/{chapter.emoji}">{words[words.length - 1]}</Stylish>
				<img
					src="/emojis/{chapter.emoji}"
					alt=""
					loading="lazy"
					class="ml-1 inline size-[1.4em] rounded-sm object-cover align-[-0.3em]"
				/>
			</span>
		</h2>
		{#if chapter.line}<p class="mt-1 text-lg md:text-xl">{chapter.line}</p>{/if}

		{#if chapter.items.length}
			<div class="cards">
				{#each chapter.items as item, i (i)}
					{@const [phone, wide] = item.cols ?? [1, 1]}
					<div class="p{phone} d{wide}" class:tall={item.kind === 'card' && item.tall}>
						{#if item.kind === 'card'}
							<Card card={item} agents={chapter.year >= agentsYear} />
						{:else if item.kind === 'fix'}
							<FixCard pr={item.pr} post={item.post} />
						{:else if item.kind === 'crate'}
							<CrateCard name={item.name} post={item.post} agents={chapter.year >= agentsYear} />
						{:else if item.kind === 'crates'}
							<CrateBlock
								names={item.names}
								title={item.title}
								when={item.when}
								post={item.post}
								agents={chapter.year >= agentsYear}
							/>
						{:else if item.kind === 'pace'}
							<Pace post={item.post} />
						{:else if item.kind === 'life'}
							<Life />
						{:else if item.kind === 'fact'}
							<FunFact />
						{:else if item.kind === 'handover'}
							<Handover year={chapter.year} post={item.post} />
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.chapter {
		position: relative;
		scroll-margin-top: 6.5rem;
		border-left: 2px solid color-mix(in oklab, var(--foreground) 16%, transparent);
		padding: 0 0 3.5rem 1rem;
	}
	.rail {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.9rem;
		margin-bottom: 0.9rem;
	}
	.rail :global(.langs) {
		flex-basis: 100%;
	}
	/* the stop on the line */
	.rail::before {
		content: '';
		position: absolute;
		left: calc(-1rem - 7px);
		top: 1.05rem;
		width: 12px;
		height: 12px;
		border-radius: 999px;
		background: var(--primary);
		box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 25%, transparent);
	}
	.year {
		font-size: 3rem;
		line-height: 1;
	}
	.meter {
		min-width: 0;
		flex: 1;
	}
	/* same hatched fill the year graph uses for the first account */
	.old {
		background:
			repeating-linear-gradient(
				45deg,
				color-mix(in oklab, var(--background) 45%, transparent) 0 2px,
				transparent 2px 4px
			),
			var(--secondary);
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem 0.75rem;
		margin-top: 1.1rem;
	}
	/* each cell is a container, so a card can lay itself out by the room it gets */
	.cards > div {
		container: cell / inline-size;
		display: grid;
		/* the card takes the cell's width, never its own widest line */
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.p2 {
		grid-column: span 2;
	}
	@media (min-width: 768px) {
		.chapter {
			display: grid;
			grid-template-columns: 11rem minmax(0, 1fr);
			border-left: 0;
			padding: 0;
		}
		.rail {
			position: sticky;
			top: 7rem;
			display: block;
			align-self: start;
			margin: 0;
			padding: 0 1.75rem 1rem 0;
			text-align: right;
		}
		.rail::before {
			left: auto;
			right: -7px;
			top: 1.5rem;
		}
		.year {
			font-size: 3.5rem;
		}
		.meter {
			margin-block: 0.6rem 0.7rem;
		}
		.body {
			border-left: 2px solid color-mix(in oklab, var(--foreground) 16%, transparent);
			padding: 0.6rem 0 4.5rem 1.75rem;
		}
	}
	@media (min-width: 1024px) {
		.cards {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 1.5rem 1rem;
		}
		.p2 {
			grid-column: auto;
		}
		.d2 {
			grid-column: span 2;
		}
		.d3 {
			grid-column: span 3;
		}
		.d4 {
			grid-column: span 4;
		}
		.tall {
			grid-row: span 2;
		}
	}
</style>
