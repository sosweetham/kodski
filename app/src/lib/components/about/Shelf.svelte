<script lang="ts">
	/** My shelf as spines: what I have read, then what is open right now. Drawn in CSS, no cover art. */
	const books = [
		{ title: 'Ikigai', bg: '#c8553d', ink: '#fff', h: 78 },
		{ title: 'The Design of Everyday Things', bg: '#e0b84c', ink: '#1d1d1f', h: 100 },
		{ title: 'The Artist’s Way', bg: '#2f6f73', ink: '#fff', h: 88 },
		{ title: 'The Mountain Is You', bg: '#6b5ca5', ink: '#fff', h: 84 },
		{ title: 'Days at the Morisaki Bookshop', bg: '#3a7d44', ink: '#fff', h: 96, now: true },
		{ title: 'More Days at the Morisaki Bookshop', bg: '#a8c66c', ink: '#1d1d1f', h: 100, now: true },
		{ title: 'Butter', bg: '#f1d9a0', ink: '#1d1d1f', h: 72, now: true }
	];
</script>

<div class="not-prose my-4">
	<ul class="shelf m-0 flex list-none items-end gap-1.5 p-0 sm:gap-2">
		{#each books as b (b.title)}
			<li
				class="spine"
				class:now={b.now}
				style="background: {b.bg}; color: {b.ink}; height: {b.h}%"
				title={b.now ? `${b.title} (reading now)` : b.title}
			>
				<span>{b.title}</span>
			</li>
		{/each}
	</ul>
	<p class="text-muted-foreground m-0 mt-2 text-sm">
		<i class="mark" aria-hidden="true"></i> a bookmark means I’m reading it now
	</p>
</div>

<style>
	.shelf {
		height: 17rem;
		border-bottom: 0.4rem solid color-mix(in oklab, var(--foreground) 35%, transparent);
		padding-inline: 0.5rem;
	}
	.spine {
		position: relative;
		flex: 1 1 0;
		max-width: 4rem;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 0.3rem 0.3rem 0 0;
		box-shadow: inset -0.25rem 0 0 rgb(0 0 0 / 0.12);
		overflow: hidden;
	}
	.spine span {
		writing-mode: vertical-rl;
		/* keeps the curly apostrophe lying along the spine with the letters */
		text-orientation: sideways;
		transform: rotate(180deg);
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.1;
		max-height: calc(100% - 1.5rem);
		text-align: center;
	}
	/* the bookmark hanging out of a book that is open */
	.spine.now::before,
	.mark {
		content: '';
		width: 0.55rem;
		height: 1.1rem;
		background: var(--destructive);
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%);
	}
	.spine.now::before {
		position: absolute;
		top: 0;
		right: 22%;
	}
	.mark {
		display: inline-block;
		vertical-align: -0.2rem;
	}
</style>
