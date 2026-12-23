<script lang="ts">
	import Tech from '$lib/components/ThreeD/Tech/Tech.svelte';
	import { shot, stepOf, type Card } from '$lib/journey/data';
	import Lazy from './Lazy.svelte';
	import ShotFrame from './ShotFrame.svelte';

	/** One thing that happened: a picture, a 3D logo, a tile or an emote, with a title and one line. */
	let { card, agents = false }: { card: Card; agents?: boolean } = $props();

	const step = $derived(stepOf(card));
	/** width over height, so pictures of different shapes end up equally tall side by side */
	const ratioOf = (slug: string) => {
		const [w, h] = (shot(slug)?.ratio ?? '16 / 10').split('/').map(Number);
		return w / h;
	};

	const note = $derived(!!card.emoji);
	const tiled = $derived(!card.shots && !note);
</script>

{#snippet label()}
	{#if card.step}<p class="step">{card.step}</p>{/if}
	<div class="flex flex-wrap items-baseline gap-x-2">
		{#if card.when}<span class="when">{card.when}</span>{/if}
		{#if step}
			<span class="gotham-ultra num text-xl leading-none" class:agents
				>{String(step).padStart(2, '0')}</span
			>
		{/if}
		<h3 class="leading-tight font-bold md:text-lg">{card.title}</h3>
	</div>
	{#if card.line}<p class="text-muted-foreground text-sm leading-snug">{card.line}</p>{/if}
	{#if card.chips?.length}
		<ul class="mt-1.5 flex flex-wrap items-center gap-1">
			{#if card.chipsLabel}
				<li class="text-muted-foreground pr-0.5 text-xs font-bold">{card.chipsLabel}</li>
			{/if}
			{#each card.chips as chip (chip)}
				<li class="border-foreground/20 bg-foreground/5 rounded-full border px-2 text-xs">
					{chip}
				</li>
			{/each}
		</ul>
	{/if}
{/snippet}

{#if note}
	<article class="note bg-card/60 rounded-xl border px-3.5 py-3">
		<img src="/emojis/{card.emoji}" alt="" loading="lazy" class="size-10 shrink-0 object-contain" />
		<div class="min-w-0">{@render label()}</div>
	</article>
{:else}
	<article class="card">
		{#if card.shots}
			<div class="flex items-start gap-2">
				{#each card.shots as slug (slug)}
					<div class="min-w-0" style="flex: {card.shots.length > 1 ? ratioOf(slug) : 1} 1 0">
						<ShotFrame {slug} />
					</div>
				{/each}
			</div>
		{:else if tiled}
			<div class="tile rounded-lg border shadow-md" class:term={!!card.code}>
				{#if card.model}
					<Lazy class="aspect-square h-full">
						<Tech model={card.model} class="size-full" />
					</Lazy>
				{:else if card.big}
					<span class="big">
						<b class="gotham-ultra">{card.big.value}</b>
						<span>{card.big.unit}</span>
					</span>
				{:else if card.code}
					<span class="absolute top-2 left-2 flex gap-1" aria-hidden="true">
						{#each ['bg-destructive', 'bg-tertiary', 'bg-primary'] as dot (dot)}
							<i class="size-1.5 rounded-full {dot}"></i>
						{/each}
					</span>
					<code><span class="text-muted-foreground">$</span> {card.code}</code>
				{:else}
					{#if card.icon}
						{#if card.themed}
							<img src="/icons/{card.icon}-Light.svg" alt="" loading="lazy" class="dark:hidden" />
							<img
								src="/icons/{card.icon}-Dark.svg"
								alt=""
								loading="lazy"
								class="hidden dark:block"
							/>
						{:else}
							<img src="/icons/{card.icon}.svg" alt="" loading="lazy" />
						{/if}
					{/if}
					{#if card.tile}<span class="gotham-ultra">{card.tile}</span>{/if}
				{/if}
			</div>
		{/if}
		<div class="mt-2">{@render label()}</div>
	</article>
{/if}

<style>
	.card {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.note {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		align-self: start;
	}
	.when {
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: color-mix(in oklab, var(--tertiary) 60%, var(--foreground));
	}
	.step {
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted-foreground);
	}
	.num {
		color: var(--link);
	}
	.num.agents {
		color: color-mix(in oklab, var(--tertiary) 60%, var(--foreground));
	}
	.tile {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.35em;
		overflow: hidden;
		padding-inline: 0.5rem;
		aspect-ratio: 16 / 10;
		font-size: clamp(1.5rem, 7vw, 2.5rem);
		background: radial-gradient(
			circle at 25% 15%,
			color-mix(in oklab, var(--tertiary) 45%, transparent),
			color-mix(in oklab, var(--primary) 18%, transparent) 75%
		);
	}
	.tile img {
		width: 1.4em;
		height: 1.4em;
		flex: none;
	}
	.big {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		line-height: 1;
	}
	.big b {
		font-size: 2.4em;
	}
	.big span {
		margin-top: 0.35rem;
		font-size: 0.875rem;
		font-weight: 700;
	}
	.tile.term {
		background: var(--card);
	}
	.tile code {
		font-size: 0.8rem;
		text-align: center;
	}
	/* a card that takes the whole row on phones gets a banner, not a wall */
	:global(.p2) > .card .tile {
		aspect-ratio: 32 / 9;
	}
	@media (min-width: 1024px) {
		:global(.p2) > .card .tile {
			aspect-ratio: 16 / 10;
		}
		/* a wide tile is as tall as the pictures beside it */
		:global(:is(.d2, .d3, .d4)) > .card .tile {
			aspect-ratio: auto;
			flex: 1;
			min-height: 8rem;
		}
	}
</style>
