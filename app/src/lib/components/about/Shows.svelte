<script lang="ts">
	/** Shows and films I keep going back to, as a wall of posters. */
	const shows = [
		{ slug: 'arcane', name: 'Arcane' },
		{ slug: 'frieren', name: 'Frieren' },
		{ slug: 'fma', name: 'Fullmetal Alchemist' },
		{ slug: 'aot', name: 'Attack on Titan' },
		{ slug: 'apothecary', name: 'The Apothecary Diaries' },
		{ slug: 'star-wars', name: 'Star Wars' },
		{ slug: 'into-the-spider-verse', name: 'Into the Spider-Verse' },
		{ slug: 'across-the-spider-verse', name: 'Across the Spider-Verse' },
		{ slug: 'lotr', name: 'The Lord of the Rings' },
		{ slug: 'hobbit', name: 'The Hobbit' },
		{ slug: 'harry-potter', name: 'Harry Potter' },
		{ slug: 'atla', name: 'Avatar: The Last Airbender' },
		{ slug: 'korra', name: 'The Legend of Korra' },
		{ slug: 'looney-tunes', name: 'Looney Tunes' },
		{ slug: 'scooby', name: 'Scooby-Doo' },
		{ slug: 'hotel-transylvania', name: 'Hotel Transylvania' },
		{ slug: 'suits', name: 'Suits' },
		{ slug: 'lucifer', name: 'Lucifer' }
	];
</script>

<div class="not-prose my-4">
	<ul class="shows m-0 grid list-none gap-2 p-0 sm:gap-3">
		{#each shows as s (s.slug)}
			<li>
				<img
					src="/images/about/shows/{s.slug}.webp"
					width="360"
					height="540"
					alt="Poster of {s.name}"
					loading="lazy"
					decoding="async"
					class="poster w-full rounded-lg border object-cover shadow-md"
				/>
				<p class="m-0 mt-1.5 text-xs leading-tight font-medium sm:text-sm">{s.name}</p>
			</li>
		{/each}
	</ul>
	<p class="text-muted-foreground m-0 mt-3 text-sm">and a lot more…</p>
</div>

<style>
	.shows {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	@media (min-width: 40rem) {
		.shows {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}
	@media (min-width: 64rem) {
		.shows {
			grid-template-columns: repeat(9, minmax(0, 1fr));
		}
	}
	.poster {
		aspect-ratio: 2 / 3;
		transition: transform 0.2s;
	}
	li:hover .poster {
		transform: translateY(-0.25rem);
	}
	@media (prefers-reduced-motion: reduce) {
		.poster {
			transition: none;
		}
		li:hover .poster {
			transform: none;
		}
	}
</style>
