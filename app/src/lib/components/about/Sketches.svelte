<script lang="ts">
	/** Four of my drawings: three in coloured pencil, one coloured on a tablet. Each opens full size. */
	const sketches = [
		{ n: 1, w: 745, h: 1054, alt: 'My drawing in orange pencil: a girl with round glasses and long hair, looking back over her shoulder' },
		{ n: 2, w: 745, h: 1054, alt: 'My drawing in green pencil: an elf with twin tails and long earrings, facing forward' },
		{ n: 3, w: 745, h: 1054, alt: 'My drawing in teal pencil: a young woman with a ribbon in her hair and a brooch at her collar' },
		{ n: 4, w: 675, h: 972, alt: 'My drawing, coloured on a tablet: a girl with lilac hair, a dark beret and a red jacket, smiling sideways' }
	];
</script>

<div class="not-prose sketches my-4 grid gap-3">
	{#each sketches as s (s.n)}
		<a
			href="/images/about/sketch-{s.n}.webp"
			target="_blank"
			rel="noopener noreferrer"
			class="sheet block overflow-hidden rounded-xl border shadow-md"
			style="aspect-ratio: {s.w} / {s.h}"
		>
			<img
				src="/images/about/sketch-{s.n}-420.webp"
				srcset="/images/about/sketch-{s.n}-420.webp 420w, /images/about/sketch-{s.n}.webp {s.w}w"
				sizes="(max-width: 640px) 46vw, 300px"
				width={s.w}
				height={s.h}
				alt={s.alt}
				loading="lazy"
				decoding="async"
				class="size-full object-cover"
			/>
		</a>
	{/each}
</div>

<style>
	.sketches {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	@media (min-width: 48rem) {
		.sketches {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* drawing paper stays paper in every theme */
	.sheet {
		background: #fff;
		transition: transform 0.2s;
	}
	.sheet:hover,
	.sheet:focus-visible {
		transform: rotate(-1.5deg) scale(1.02);
	}
	@media (prefers-reduced-motion: reduce) {
		.sheet {
			transition: none;
		}
		.sheet:hover,
		.sheet:focus-visible {
			transform: none;
		}
	}
</style>
