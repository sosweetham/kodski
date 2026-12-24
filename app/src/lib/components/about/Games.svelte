<script lang="ts">
	/** What I have finished and what I am in the middle of. Type only: no game art is used. */
	const games = [
		{ name: 'Elden Ring', done: true, note: 'every achievement' },
		{ name: 'Hollow Knight: Silksong', done: true, note: 'minus Steel Soul. I don’t do those.' },
		{ name: 'GTA 6', done: false, note: 'current obsession' },
		{ name: 'Baldur’s Gate 3', done: false, note: 'current obsession' }
	];
</script>

<div class="not-prose games my-4 grid gap-3">
	{#each games as g (g.name)}
		<div class="bg-card/60 flex flex-col gap-2 rounded-xl border p-4">
			<div class="flex items-baseline justify-between gap-2">
				<p class="m-0 font-bold">{g.name}</p>
				<p class="gotham-ultra m-0 shrink-0 text-lg" class:text-muted-foreground={!g.done}>
					{g.done ? '100%' : '…'}
				</p>
			</div>
			<div
				class="bar"
				class:going={!g.done}
				role="img"
				aria-label={g.done ? 'completed' : 'still playing'}
			></div>
			<p class="text-muted-foreground m-0 text-sm">{g.note}</p>
		</div>
	{/each}
</div>

<style>
	.games {
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
	}
	.bar {
		height: 0.5rem;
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
