<script lang="ts">
	/**
	 * My shelf: each book stands turned a little, so you see its spine and its cover, and faces you on hover.
	 * Ikigai's spine is a photo of the real one; the others are drawn in the cover's colour.
	 * A bookmark marks what I am reading now, a tag what I still want to buy.
	 * `depth` is the spine's width as a share of the cover's width.
	 */
	const books = [
		{ slug: 'ikigai', title: 'Ikigai', spine: true, depth: 0.145 },
		{ slug: 'design-of-everyday-things', title: 'The Design of Everyday Things', bg: '#f9e231', ink: '#1d1d1f', depth: 0.2 },
		{ slug: 'artists-way', title: 'The Artist’s Way', bg: '#8f1d1d', ink: '#f6e7c8', depth: 0.19 },
		{ slug: 'mountain-is-you', title: 'The Mountain Is You', bg: '#0d0d0f', ink: '#e9d9a6', depth: 0.17 },
		{ slug: 'morisaki', title: 'Days at the Morisaki Bookshop', bg: '#4f8f86', ink: '#fff', depth: 0.13, now: true },
		{ slug: 'torunka-cafe', title: 'Days at the Torunka Café', bg: '#9b4a2f', ink: '#fff', depth: 0.14, now: true },
		{ slug: 'butter', title: 'Butter', bg: '#fbe100', ink: '#d6281e', depth: 0.24, now: true },
		{ slug: 'more-morisaki', title: 'More Days at the Morisaki Bookshop', bg: '#d98a4e', ink: '#1d1d1f', depth: 0.13, wish: true }
	];
	const status = (b: (typeof books)[number]) =>
		b.now ? 'reading now' : b.wish ? 'not mine yet, I want to buy it' : '';
</script>

<div class="not-prose my-4">
	<ul class="shelf m-0 grid list-none p-0">
		{#each books as b (b.slug)}
			<li>
				<div class="book" class:now={b.now} class:wish={b.wish} style="--depth: {b.depth}">
					<div class="spine" style={b.spine ? '' : `background: ${b.bg}; color: ${b.ink}`}>
						{#if b.spine}
							<img
								src="/images/about/books/{b.slug}-spine.webp"
								alt=""
								loading="lazy"
								decoding="async"
							/>
						{:else}
							<span aria-hidden="true">{b.title}</span>
						{/if}
					</div>
					<img
						class="cover"
						src="/images/about/books/{b.slug}.webp"
						width="333"
						height="500"
						alt={status(b) ? `Cover of ${b.title}: ${status(b)}` : `Cover of ${b.title}`}
						title={status(b) ? `${b.title} (${status(b)})` : b.title}
						loading="lazy"
						decoding="async"
					/>
				</div>
			</li>
		{/each}
	</ul>
	<p class="text-muted-foreground m-0 mt-2 text-sm">
		<span class="whitespace-nowrap"><i class="mark" aria-hidden="true"></i> reading it now</span>
		<span class="ml-3 whitespace-nowrap"><i class="tag" aria-hidden="true"></i> want to buy it</span>
	</p>
</div>

<style>
	.shelf {
		--w: clamp(3.4rem, 15vw, 6.75rem);
		--board: 0.4rem;
		--row: calc(1.25rem + var(--w) * 1.5 + var(--board));
		grid-template-columns: repeat(auto-fit, minmax(calc(var(--w) * 1.42), 1fr));
		/* a board under every row, the full width, however many books the last row holds */
		background: repeating-linear-gradient(
			to bottom,
			transparent 0 calc(var(--row) - var(--board)),
			color-mix(in oklab, var(--foreground) 35%, transparent) calc(var(--row) - var(--board)) var(--row)
		);
	}
	/* .shelf li, to outrank the site's spacing for list items in running text: the rows must be exactly --row tall */
	.shelf li {
		margin: 0;
		display: flex;
		justify-content: center;
		padding: 1.25rem 0 var(--board);
		perspective: 60rem;
	}
	.book {
		--d: calc(var(--w) * var(--depth));
		position: relative;
		width: var(--w);
		aspect-ratio: 2 / 3;
		transform-style: preserve-3d;
		transform: rotateY(34deg);
		transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	li:hover .book,
	li:focus-within .book {
		transform: rotateY(0deg);
	}
	.cover {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 0 0.2rem 0.2rem 0;
		transform: translateZ(calc(var(--d) / 2));
		box-shadow: 0.35rem 0.35rem 0.9rem rgb(0 0 0 / 0.28);
	}
	.spine {
		position: absolute;
		top: 0;
		left: calc(var(--d) / -2);
		width: var(--d);
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		transform: rotateY(-90deg);
		/* a spine is in the shade of its own cover */
		filter: brightness(0.9);
	}
	.spine img {
		width: 100%;
		height: 100%;
		object-fit: fill;
	}
	.spine span {
		writing-mode: vertical-rl;
		/* keeps the curly apostrophe lying along the spine with the letters */
		text-orientation: sideways;
		font-size: calc(var(--w) * 0.068);
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}
	/* the bookmark hanging out of a book that is open */
	.book.now::after,
	.mark {
		content: '';
		width: 0.55rem;
		height: 1.15rem;
		background: var(--destructive);
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%);
	}
	.book.now::after {
		position: absolute;
		top: -0.3rem;
		right: 18%;
		transform: translateZ(calc(var(--d) / 2 + 1px));
	}
	/* the tag on a book I do not own yet */
	.book.wish::after,
	.tag {
		content: '';
		width: 0.8rem;
		height: 1.15rem;
		background: var(--primary);
		clip-path: polygon(50% 0, 100% 28%, 100% 100%, 0 100%, 0 28%);
	}
	.book.wish::after {
		position: absolute;
		top: -0.45rem;
		right: 14%;
		transform: translateZ(calc(var(--d) / 2 + 1px)) rotate(12deg);
	}
	.mark,
	.tag {
		display: inline-block;
		vertical-align: -0.2rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.book {
			transition: none;
		}
	}
</style>
