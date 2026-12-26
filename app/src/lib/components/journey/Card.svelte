<script lang="ts">
	import Tech from '$lib/components/ThreeD/Tech/Tech.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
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
		<h3 class="leading-tight font-bold md:text-lg">
			{#if card.href}
				<a href={card.href} target="_blank" rel="noopener noreferrer" class="title-link"
					>{card.title}<ArrowUpRight class="arrow" aria-hidden="true" /></a
				>
			{:else}{card.title}{/if}
		</h3>
	</div>
	{#if card.line}<p class="text-muted-foreground text-sm leading-snug">{card.line}</p>{/if}
	{#if card.then}
		<p class="then mt-1.5 text-sm leading-snug">
			<ArrowRight class="mt-[0.2em] size-3.5 shrink-0" aria-hidden="true" />
			<span>{card.then}</span>
		</p>
	{/if}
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
	{#if card.links?.length}
		<p class="mt-2 flex flex-wrap gap-2">
			{#each card.links as link (link.href)}
				<a
					href={link.href}
					data-sveltekit-reload={link.href === '/old-portfolio' ? '' : undefined}
					target={link.href.startsWith('/') ? undefined : '_blank'}
					rel={link.href.startsWith('/') ? undefined : 'noopener noreferrer'}
					class="bg-foreground/8 hover:bg-primary/20 inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors pointer-fine:sm:min-h-9"
				>
					{link.label}
					{#if link.href.startsWith('/')}
						<ArrowRight class="size-3.5 opacity-60" aria-hidden="true" />
					{:else}
						<ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
					{/if}
				</a>
			{/each}
		</p>
	{/if}
{/snippet}

{#if note}
	<article class="note bg-card/60 rounded-xl border px-3.5 py-3">
		<img src="/emojis/{card.emoji}" alt="" loading="lazy" class="size-10 shrink-0 object-contain" />
		<div class="min-w-0">{@render label()}</div>
	</article>
{:else}
	<article class={card.boxed ? 'card boxed bg-card/60 rounded-2xl border p-4 md:p-5' : 'card'}>
		{#if card.shots}
			<div class="media flex items-start gap-2">
				{#each card.shots as slug (slug)}
					<div class="min-w-0" style="flex: {card.shots.length > 1 ? ratioOf(slug) : 1} 1 0">
						<ShotFrame {slug} href={card.href} />
					</div>
				{/each}
			</div>
		{:else if tiled}
			<!-- a tile with a destination is a link too; a 3D logo stays draggable, its title carries the link -->
			<svelte:element
				this={card.href && !card.model ? 'a' : 'div'}
				href={card.href && !card.model ? card.href : undefined}
				target={card.href && !card.model ? '_blank' : undefined}
				rel={card.href && !card.model ? 'noopener noreferrer' : undefined}
				tabindex={card.href && !card.model ? -1 : undefined}
				aria-hidden={card.href && !card.model ? 'true' : undefined}
				class="media tile rounded-lg border shadow-md"
				class:term={!!card.code}
			>
				{#if card.model}
					<!-- capped, so in a wide tile the logo makes a banner, not a wall -->
					<Lazy class="aspect-square h-full max-h-40">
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
					<code><span class="text-muted-foreground">{card.prompt ?? '$'}</span> {card.code}</code>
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
			</svelte:element>
		{/if}
		<div class="words">{@render label()}</div>
	</article>
{/if}

<style>
	.card {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.words {
		margin-top: 0.5rem;
	}
	.title-link {
		position: relative;
		display: inline-block;
		text-decoration: underline;
		text-decoration-color: color-mix(in oklab, currentColor 30%, transparent);
		text-underline-offset: 0.2em;
	}
	.title-link:hover {
		text-decoration-color: currentColor;
	}
	/* a thumb-sized target (40px) without pushing the line under it down */
	@media (pointer: coarse) {
		.title-link::after {
			content: '';
			position: absolute;
			inset: -0.7rem 0;
		}
	}
	.title-link :global(.arrow) {
		display: inline;
		width: 0.8em;
		height: 0.8em;
		margin-left: 0.15em;
		vertical-align: baseline;
		opacity: 0.6;
	}
	a.tile {
		color: inherit;
		transition: transform 200ms ease;
	}
	a.tile:hover {
		transform: translateY(-3px) scale(1.015);
	}
	@media (prefers-reduced-motion: reduce) {
		a.tile {
			transition: none;
		}
		a.tile:hover {
			transform: none;
		}
	}
	.then {
		display: flex;
		gap: 0.35rem;
		color: color-mix(in oklab, var(--tertiary) 45%, var(--foreground));
		font-weight: 600;
	}
	/* half a phone screen is too narrow for a frame */
	@media (max-width: 639px) {
		:global(.p1) > .boxed {
			border: 0;
			padding: 0;
			background: none;
		}
	}
	/* a framed card: once its cell is wide enough, the picture sits beside the words */
	@container cell (min-width: 30rem) {
		.boxed {
			flex-direction: row;
			align-items: center;
			gap: 1.25rem;
		}
		.boxed .media {
			flex: 0 0 42%;
			min-width: 0;
		}
		.boxed .tile {
			aspect-ratio: 1 !important;
			min-height: 0 !important;
		}
		.boxed .words {
			margin-top: 0;
			min-width: 0;
			flex: 1;
		}
	}
	.note {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		align-self: start;
	}
	.note h3 {
		overflow-wrap: anywhere;
	}
	/* a quarter-row cell on a small laptop: the emote goes on top, so the title keeps its line */
	@container cell (max-width: 13.5rem) {
		.note {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.5rem;
		}
	}
	.when {
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: color-mix(in oklab, var(--tertiary) 45%, var(--foreground));
	}
	.step {
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted-foreground);
	}
	.num {
		color: var(--link);
	}
	.num.agents {
		color: color-mix(in oklab, var(--tertiary) 45%, var(--foreground));
	}
	.tile {
		container-type: inline-size;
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
	/* the number is as big as the tile lets it be */
	.big b {
		font-size: clamp(2.5rem, 30cqw, 5rem);
	}
	.big span {
		margin-top: 0.35rem;
		font-size: 0.875rem;
		font-weight: 700;
	}
	/* in a phone banner the number and its unit sit side by side */
	@media (max-width: 639px) {
		:global(.p2) > .card .big {
			flex-direction: row;
			align-items: baseline;
			gap: 0.6rem;
			text-align: left;
		}
		:global(.p2) > .card .big b {
			font-size: 3.5rem;
		}
		:global(.p2) > .card .big span {
			max-width: 8rem;
			line-height: 1.2;
		}
	}
	.tile.term {
		background: var(--card);
	}
	.tile code {
		font-size: 0.8rem;
		text-align: center;
	}
	/* a narrow tile (half a phone row, a quarter row on a small laptop): the word shrinks with the cell, so "r/place" is not cut */
	:global(.p1) > .card .tile {
		font-size: clamp(1.25rem, 16cqw, 2.5rem);
	}
	/* a card that takes the whole row on phones gets a banner, not a wall */
	:global(.p2) > .card .tile {
		aspect-ratio: 32 / 9;
	}
	@media (min-width: 1024px) {
		:global(.p2) > .card .tile {
			aspect-ratio: 16 / 10;
		}
		:global(.d1) > .card .tile {
			font-size: clamp(1.25rem, 16cqw, 2.5rem);
		}
		/* one card beside a three-column block: its tile grows with the block, so no hole is left under it */
		:global(.d3 + .d1) > .card .tile,
		:global(.d1:has(+ .d3)) > .card .tile {
			flex: 1 0 auto;
			max-height: 15rem;
		}
		/* a wide tile is as tall as the pictures beside it */
		:global(:is(.d2, .d3, .d4)) > .card .tile {
			aspect-ratio: auto;
			flex: 1;
			min-height: 8rem;
		}
	}
</style>
