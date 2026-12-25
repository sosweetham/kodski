<script lang="ts">
	import type { Snippet } from 'svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { shot as findShot } from '$lib/journey/data';
	import { shotSrcset } from '$lib/journey/shots';

	/**
	 * One project card for the showcase page. The picture is a screenshot from $lib/journey/shots.ts when
	 * `shot` names one, otherwise the tech icon. The one line about it is the markdown between the tags;
	 * what it is made of goes in `stack` and shows as chips.
	 */
	let {
		name,
		year = '',
		shot = '',
		icon = '',
		themed = false,
		tile = '',
		href = '',
		post = '',
		stack = '',
		github = '',
		docs = '',
		site = '',
		devpost = '',
		video = '',
		npm = '',
		crate = '',
		gone = '',
		featured = false,
		wide = false,
		compact = false,
		old = false,
		children
	}: {
		name: string;
		year?: string;
		/** slug in shots.ts */
		shot?: string;
		/** file in /static/icons without .svg */
		icon?: string;
		/** the icon comes as <icon>-Light.svg and <icon>-Dark.svg */
		themed?: boolean;
		/** a big word on the tile, with or without an icon: '$$$' */
		tile?: string;
		/** makes the name a link (used for pull requests) */
		href?: string;
		/** the write-up on this site: a file name in src/posts, without .svx */
		post?: string;
		/** what it is made of, two to four things: 'Rust, Swift, Kotlin' */
		stack?: string;
		github?: string;
		/** its documentation: a path on this site (/docs/…) or another site */
		docs?: string;
		/** the project's own website, when it is still up */
		site?: string;
		/** its Devpost page, for a hackathon entry */
		devpost?: string;
		/** a video of it running */
		video?: string;
		npm?: string;
		/** crate name on crates.io: only for crates that are really published there */
		crate?: string;
		/** a site that is no longer up: shown struck through */
		gone?: string;
		/** takes the whole row, with the picture on the side */
		featured?: boolean;
		/** takes two places in a row of four, with the picture on the side */
		wide?: boolean;
		/** one-liner: no picture area */
		compact?: boolean;
		/** muted year badge */
		old?: boolean;
		children?: Snippet;
	} = $props();

	const picture = $derived(shot ? findShot(shot) : undefined);
	const chips = $derived(
		stack
			.split(',')
			.map((chip) => chip.trim())
			.filter(Boolean)
	);
	/** where the picture and the icon tile go: the pull request, the repo, the registry, the docs */
	const main = $derived(
		href || github || (crate ? `https://crates.io/crates/${crate}` : '') || npm || docs
	);
	const link =
		'bg-foreground/8 hover:bg-primary/20 focus-visible:ring-ring inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 sm:min-h-9';
</script>

{#snippet techIcon(cls: string)}
	{#if themed}
		<img src="/icons/{icon}-Light.svg" alt="" loading="lazy" class="{cls} dark:hidden" />
		<img src="/icons/{icon}-Dark.svg" alt="" loading="lazy" class="{cls} hidden dark:block" />
	{:else}
		<img src="/icons/{icon}.svg" alt="" loading="lazy" class={cls} />
	{/if}
{/snippet}

<article class="project bg-card text-card-foreground rounded-xl border" class:featured class:wide>
	<div class="inner" class:compact>
		{#if picture}
			<!-- a device mock-up or a portrait phone shot sits whole on the tile instead of being cropped -->
			<a
				class="media"
				class:mock={picture.framed || picture.ratio === '10 / 16'}
				href={main || picture.src}
				target="_blank"
				rel="noopener noreferrer"
				title={picture.project}
			>
				<img
					src={picture.src}
					srcset={shotSrcset(picture)}
					sizes={shotSrcset(picture) ? 'auto, (max-width: 640px) 90vw, 400px' : undefined}
					alt={picture.alt}
					loading="lazy"
					decoding="async"
					style:object-position={picture.focus}
				/>
			</a>
		{:else if (icon || tile) && !compact}
			<!-- phones skip the big tile: the icon sits beside the name instead -->
			<svelte:element
				this={main ? 'a' : 'div'}
				href={main || undefined}
				target={main ? '_blank' : undefined}
				rel={main ? 'noopener noreferrer' : undefined}
				tabindex={main ? -1 : undefined}
				class="media tile"
				aria-hidden="true"
			>
				{#if icon}{@render techIcon('size-16')}{/if}
				{#if tile}<span class="gotham-ultra word">{tile}</span>{/if}
			</svelte:element>
		{/if}
		<div class="body">
			<div class="flex min-w-0 flex-col gap-2">
				<!-- one run of text, so a long name wraps at its hyphens and the year follows the last word -->
				<h3 class="name text-lg leading-snug font-bold">
					{#if icon && !picture}
						<span class="mr-1 inline-block align-middle {compact ? '' : 'sm:hidden'}"
							>{@render techIcon('size-6')}</span
						>
					{/if}
					{#if href}
						<a {href} target="_blank" rel="noopener noreferrer" class="underline underline-offset-4"
							>{name}</a
						>
					{:else}
						<span>{name}</span>
					{/if}
					{#if year}{' '}<span class="badge ml-0.5 whitespace-nowrap {old ? 'badge-muted' : ''}"
							>{year}</span
						>{/if}
				</h3>
				<div class="text text-muted-foreground text-sm leading-relaxed">
					{@render children?.()}
				</div>
				{#if chips.length}
					<ul class="flex flex-wrap gap-1">
						{#each chips as chip (chip)}
							<li class="border-foreground/20 bg-foreground/5 rounded-full border px-2 text-xs">
								{chip}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
			{#if post || site || github || docs || devpost || video || npm || crate || gone}
				<div class="links">
					{#if post}
						<a class={link} href="/blog/{post}">
							Write-up <ArrowRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if docs.startsWith('/')}
						<a class={link} href={docs}>
							Docs <ArrowRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{:else if docs}
						<a class={link} href={docs} target="_blank" rel="noopener noreferrer">
							Docs <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if site}
						<a class={link} href={site} target="_blank" rel="noopener noreferrer">
							Site <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if github}
						<a class={link} href={github} target="_blank" rel="noopener noreferrer">
							Github <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if devpost}
						<a class={link} href={devpost} target="_blank" rel="noopener noreferrer">
							Devpost <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if video}
						<a class={link} href={video} target="_blank" rel="noopener noreferrer">
							Video <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if crate}
						<a
							class={link}
							href="https://crates.io/crates/{crate}"
							target="_blank"
							rel="noopener noreferrer"
						>
							crates.io <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if npm}
						<a class={link} href={npm} target="_blank" rel="noopener noreferrer">
							npm.js <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
						</a>
					{/if}
					{#if gone}<s class="text-muted-foreground px-1 text-sm">{gone}</s>{/if}
				</div>
			{/if}
		</div>
	</div>
</article>

<style>
	/* a place in the row (Projects.svelte says how many there are); what is left of a row is shared out */
	.project {
		container: card / inline-size;
		flex: 1 1
			calc(
				(100% - (var(--n, 1) - 1) * var(--gap, 1rem)) / var(--n, 1) * var(--span, 1) +
					(var(--span, 1) - 1) * var(--gap, 1rem) - 0.1px
			);
		min-width: 0;
		display: flex;
		overflow: hidden;
		transition:
			transform 200ms ease,
			box-shadow 200ms ease;
	}
	.project.wide {
		--span: var(--wide, 1);
	}
	.project.featured {
		flex-basis: 100%;
	}
	.project:hover {
		transform: translateY(-2px);
		box-shadow: 0 14px 30px -18px color-mix(in oklab, var(--primary) 60%, transparent);
	}
	.inner {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
		padding: 1rem;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin-top: auto;
		padding-top: 0.25rem;
	}
	.media {
		display: block;
		aspect-ratio: 16 / 10;
		border-bottom: 1px solid var(--border);
		overflow: hidden;
	}
	.media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
	}
	.mock {
		padding: 0.75rem;
	}
	.media.mock img {
		object-fit: contain;
		object-position: center;
	}
	.tile,
	.mock {
		background: radial-gradient(
			circle at 30% 20%,
			color-mix(in oklab, var(--primary) 22%, transparent),
			color-mix(in oklab, var(--secondary) 10%, transparent) 70%
		);
	}
	.tile {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		color: inherit;
	}
	.tile :global(img) {
		width: 4rem;
		height: 4rem;
		object-fit: contain;
	}
	.word {
		font-size: 2.25rem;
		line-height: 1;
	}
	@media (max-width: 639px) {
		.tile {
			display: none;
		}
	}
	/* break at a hyphen or a slash first, inside a word only when nothing else fits */
	.name {
		overflow-wrap: anywhere;
	}
	/* the markdown between the tags arrives as paragraphs with post spacing */
	.text {
		max-width: 70ch;
	}
	.text :global(p) {
		margin: 0 !important;
	}
	.text :global(p + p) {
		margin-top: 0.5rem !important;
	}
	/* a card with room to spare puts the picture beside the words */
	@container card (min-width: 34rem) {
		.inner {
			flex-direction: row;
		}
		.media {
			flex: 0 0 min(45%, 28rem);
			border-bottom: 0;
			border-right: 1px solid var(--border);
		}
		.media img {
			object-position: left top;
		}
		/* a one-liner becomes a row: the words, then where they lead */
		.compact .body {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			gap: 0.75rem 1.5rem;
		}
		.compact .links {
			flex: none;
			margin-top: 0;
			padding-top: 0;
		}
	}
	.featured :global(h3) {
		font-size: 1.5rem;
	}
	.featured .text {
		font-size: 1rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.project {
			transition: none;
		}
		.project:hover {
			transform: none;
		}
	}
</style>
