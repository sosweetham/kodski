<script lang="ts">
	// The ASCII globe as the home hero's ground: the whole ball, as big as the room under the copy allows.
	// It fills its parent, which must be positioned and sit in a section with `relative isolate`.
	import AsciiGlobe from './AsciiGlobe.svelte';

	/** room left clear under the ball for the "Scroll for more" pill, and above it for the glow (the same two numbers are in the .disc rule) */
	const FOOT = 52;
	const HEAD = 12;

	let boxW = $state(0);
	let boxH = $state(0);
	/** the whole ball fits the box: as tall as the room allows, never wider than the screen */
	const diameter = $derived(
		Math.max(120, Math.round(Math.min(boxH - FOOT - HEAD, boxW - 32, 760)))
	);
	const top = $derived(HEAD + Math.max(0, Math.round((boxH - FOOT - HEAD - diameter) / 2)));
	/** a small ball gets a smaller character cell so the continents still read */
	const cell = $derived(diameter < 340 ? 4 : diameter < 520 ? 5 : 6);
	const sized = $derived(boxH > 0);
	/** an empty 760px square (the biggest the ball gets) for the disc to take its shape from */
	const SQUARE = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='760' height='760'/%3E`;
</script>

<div class="hero-globe" bind:clientWidth={boxW} bind:clientHeight={boxH} aria-hidden="true">
	<!-- the ball's body and the glow along its rim, under the characters. Sized by CSS alone (the same sums as
	     `diameter` and `top`), so it is in the first paint: before the script, and with no script at all -->
	<div class="rim"><img class="disc" src={SQUARE} alt="" /></div>
	<!-- held so India, Estonia and Singapore are on the near side at load. One cell smaller than the rim all
	     round: the characters on its edge stay inside the disc -->
	{#if sized}
		<AsciiGlobe
			rise={{ diameter: diameter - cell * 2, top: top + cell }}
			tilt={[0.3, 0.2]}
			sun={[-0.1, 0.25, 0.96]}
			lng={62}
			period={200}
			{cell}
			accent="--pin"
			dim={0.66}
		/>
	{/if}
</div>

<style>
	/* no transform / opacity here: the globe's layers sort among the section's content */
	.hero-globe {
		/* the pinned places: the primary pulled towards the text colour, so they read on the page in every theme */
		--pin: color-mix(in oklab, var(--primary) 70%, var(--foreground));
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	/* taller than the globe's box by --halo, so the glow has room above the ball */
	.rim {
		--halo: 6rem;
		position: absolute;
		inset: calc(var(--halo) * -1) 0 0;
		z-index: -1;
	}
	/* an empty square picture: it takes the biggest size that fits both limits and stays square, which a plain box
	   cannot do without a script. Centred in the room between the head and the foot. */
	.disc {
		position: absolute;
		inset: calc(var(--halo) + 12px) 16px 52px;
		margin: auto;
		max-width: min(100% - 32px, 760px);
		max-height: calc(100% - var(--halo) - 64px);
		min-width: 120px;
		min-height: 120px;
		border-radius: 50%;
		background: color-mix(in oklab, var(--background) 45%, transparent);
		box-shadow:
			0 0 3.5rem color-mix(in oklab, var(--primary) 30%, transparent),
			0 0 1rem color-mix(in oklab, var(--primary) 38%, transparent),
			inset 0 0.5rem 3.5rem color-mix(in oklab, var(--primary) 26%, transparent);
	}
</style>
