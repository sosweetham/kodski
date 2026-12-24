<script lang="ts">
	/** What I have finished and what I am in the middle of, each under its cover. */
	const games = [
		{ slug: 'elden-ring', name: 'Elden Ring', done: true, note: 'every achievement', at: 'center 82%' },
		{ slug: 'silksong', name: 'Hollow Knight: Silksong', done: true, note: 'minus Steel Soul. I don’t do those.' },
		{ slug: 'gta-6', name: 'GTA 6', done: false, note: 'current obsession' },
		{ slug: 'baldurs-gate-3', name: 'Baldur’s Gate 3', done: false, note: 'current obsession' }
	];
</script>

<div class="not-prose games my-4 grid gap-3">
	{#each games as g (g.slug)}
		<div class="bg-card/60 flex overflow-hidden rounded-xl border">
			<img
				src="/images/about/games/{g.slug}.webp"
				width="520"
				height="780"
				alt="Cover art of {g.name}"
				loading="lazy"
				decoding="async"
				class="art shrink-0 object-cover"
				style={g.at ? `object-position: ${g.at}` : ''}
			/>
			<div class="flex min-w-0 flex-1 flex-col justify-center gap-2 p-3 sm:p-4">
				<p class="gotham-ultra m-0 text-2xl leading-none" class:text-muted-foreground={!g.done}>
					{g.done ? '100%' : '…'}
				</p>
				<p class="m-0 leading-tight font-bold">{g.name}</p>
				<div
					class="bar"
					class:going={!g.done}
					role="img"
					aria-label={g.done ? 'completed' : 'still playing'}
				></div>
				<p class="text-muted-foreground m-0 text-sm">{g.note}</p>
			</div>
		</div>
	{/each}
</div>

<style>
	.games {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
	}
	.art {
		width: 7.5rem;
		aspect-ratio: 2 / 3;
	}
	.bar {
		height: 0.5rem;
		flex-shrink: 0;
		border-radius: 9999px;
		background: var(--primary);
	}
	.bar.going {
		background: repeating-linear-gradient(
			-45deg,
			color-mix(in oklab, var(--foreground) 28%, transparent) 0 6px,
			color-mix(in oklab, var(--foreground) 10%, transparent) 6px 12px
		);
	}
</style>
