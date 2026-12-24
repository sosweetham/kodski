<script lang="ts">
	// The ASCII globe as the home hero's right edge: a big ball centred on the edge of the page, so the near half
	// shows and the far half runs off the screen. It fills its parent, whose right edge must be the page's, in a
	// section with `relative isolate`.
	import AsciiGlobe from './AsciiGlobe.svelte';

	/** room kept clear above and under the ball, for its glow (the same numbers are in the .disc rule) */
	const PAD = 16;
	const MAX = 900;
	/** room kept clear between the copy and the ball's rim (twice this is in the .disc rule) */
	const GAP = 24;

	let boxW = $state(0);
	let boxH = $state(0);
	/** as tall as the room allows, and never so big that the half on screen is wider than the box */
	const diameter = $derived(
		Math.max(120, Math.round(Math.min(boxH - PAD * 2, boxW * 2 - GAP * 2, MAX)))
	);
	const top = $derived(Math.max(PAD, Math.round((boxH - diameter) / 2)));
	/** a small ball gets a smaller character cell so the continents still read */
	const cell = $derived(diameter < 340 ? 4 : diameter < 520 ? 5 : 6);
	const sized = $derived(boxH > 0);
	/** the characters thin out towards the ball's own rim, wherever the ball sits in the box */
	const fade = $derived(
		`radial-gradient(circle at 100% ${top + diameter / 2}px, black ${Math.round(diameter * 0.39)}px, transparent ${Math.round(diameter / 2)}px)`
	);
	/** an empty 900px square (the biggest the ball gets) for the disc to take its shape from */
	const SQUARE = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='900'/%3E`;
</script>

<div
	class="hero-globe"
	style:--globe-mask={fade}
	bind:clientWidth={boxW}
	bind:clientHeight={boxH}
	aria-hidden="true"
>
	<!-- the ball's body and the glow along its rim, under the characters. Sized by CSS alone (the same sums as
	     `diameter` and `top`), so it is in the first paint: before the script, and with no script at all -->
	<div class="rim"><div class="span"><img class="disc" src={SQUARE} alt="" /></div></div>
	<!-- held so India is on the half that shows at load. One cell smaller than the rim all round: the characters
	     on its edge stay inside the disc -->
	{#if sized}
		<AsciiGlobe
			rise={{ diameter: diameter - cell * 2, top: top + cell, centre: boxW }}
			tilt={[0.3, 0.2]}
			sun={[-0.1, 0.25, 0.96]}
			lng={112}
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
	/* bigger than the globe's box by --halo on three sides, so the glow has room round the ball. Its right edge
	   is the page's, and it cuts there: the far half adds nothing to scroll to */
	.rim {
		--halo: 6rem;
		position: absolute;
		inset: calc(var(--halo) * -1) 0 calc(var(--halo) * -1) calc(var(--halo) * -1);
		z-index: -1;
		overflow: clip;
	}
	/* twice the box's width, so its middle is the box's right edge: the page's edge */
	.span {
		position: absolute;
		inset: 0 auto 0 var(--halo);
		width: calc((100% - var(--halo)) * 2);
	}
	/* an empty square picture: it takes the biggest size that fits both limits and stays square, which a plain box
	   cannot do without a script. Centred on the page's edge. */
	.disc {
		position: absolute;
		inset: calc(var(--halo) + 16px) 0;
		margin: auto;
		max-width: min(100% - 48px, 900px);
		max-height: calc(100% - var(--halo) * 2 - 32px);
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
