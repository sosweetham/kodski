<script lang="ts">
	// The ASCII globe as the home hero's edge: a big ball centred on the edge of the page, so the near half shows
	// and the far half runs off the screen. The right edge from a tablet up, the bottom edge on phones. It fills
	// its parent, whose right (or bottom) edge must be the page's, in a section with `relative isolate`.
	import AsciiGlobe from './AsciiGlobe.svelte';

	/** the ball may be this much longer than its box along the edge: its ends then run off, and fade out as they go */
	const TALL = 1.45;
	const MAX = 1400;
	/** room kept clear between the copy and the ball's rim (twice this is in the .disc rule) */
	const GAP = 24;
	/** how far in from the box's two ends the fade runs (the same length is in the .rim rule) */
	const FADE = 48;

	let boxW = $state(0);
	let boxH = $state(0);
	let screenW = $state(0);
	/** phones (the same 640px as the page and the rules below): the ball rises from the bottom edge */
	const low = $derived(screenW > 0 && screenW < 640);
	/** as big as the room allows: the half on screen fills the box, out from the edge it sits on */
	const diameter = $derived(
		Math.max(
			120,
			Math.round(
				low
					? Math.min(boxH * 2 - GAP * 2, boxW * TALL, MAX)
					: Math.min(boxW * 2 - GAP * 2, boxH * TALL, MAX)
			)
		)
	);
	/** the ball's centre: on the box's bottom edge, or on its right edge */
	const centre = $derived(low ? boxW / 2 : boxW);
	const top = $derived(Math.round(low ? boxH - diameter / 2 : (boxH - diameter) / 2));
	/** a small ball gets a smaller character cell so the continents still read */
	const cell = $derived(diameter < 340 ? 4 : diameter < 520 ? 5 : diameter < 1000 ? 6 : 7);
	const sized = $derived(boxH > 0);
	/** the characters thin out towards the ball's own rim, and towards the box's two ends where it is cut */
	const fade = $derived(
		`radial-gradient(circle at ${centre}px ${top + diameter / 2}px, black ${Math.round(diameter * 0.42)}px, transparent ${Math.round(diameter / 2)}px), ` +
			`linear-gradient(${low ? 'to right, ' : ''}transparent, black ${FADE}px, black calc(100% - ${FADE}px), transparent)`
	);
	/** an empty 1400px square (the biggest the ball gets) for the disc to take its shape from */
	const SQUARE = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1400' height='1400'/%3E`;
</script>

<svelte:window bind:innerWidth={screenW} />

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
			rise={{ diameter: diameter - cell * 2, top: top + cell, centre }}
			tilt={low ? [-0.2, 0.42] : [0.3, 0.2]}
			sun={[-0.1, 0.25, 0.96]}
			lng={low ? 62 : 112}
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
	/* the globe's box, with --halo more on the left for the glow. It cuts at the page's edge on the right, so the
	   far half adds nothing to scroll to, and fades out at its own top and bottom, where a tall ball runs off */
	.rim {
		--halo: 6rem;
		position: absolute;
		inset: 0 0 0 calc(var(--halo) * -1);
		z-index: -1;
		overflow: clip;
		mask-image: linear-gradient(transparent, black 48px, black calc(100% - 48px), transparent);
	}
	/* twice the box's width, so its middle is the box's right edge: the page's edge. And 1.45 times its height */
	.span {
		position: absolute;
		inset: -22.5% auto -22.5% var(--halo);
		width: calc((100% - var(--halo)) * 2);
	}
	/* an empty square picture: it takes the biggest size that fits both limits and stays square, which a plain box
	   cannot do without a script. Centred on the page's edge. */
	.disc {
		position: absolute;
		inset: 0;
		margin: auto;
		max-width: min(100% - 48px, 1400px);
		max-height: 100%;
		min-width: 120px;
		min-height: 120px;
		border-radius: 50%;
		background: color-mix(in oklab, var(--background) 45%, transparent);
		box-shadow:
			0 0 3.5rem color-mix(in oklab, var(--primary) 30%, transparent),
			0 0 1rem color-mix(in oklab, var(--primary) 38%, transparent),
			inset 0 0.5rem 3.5rem color-mix(in oklab, var(--primary) 26%, transparent);
	}
	/* phones: the same, turned a quarter. The ball sits on the bottom edge and its sides run off and fade */
	@media (max-width: 639px) {
		.rim {
			inset: calc(var(--halo) * -1) 0 0;
			mask-image: linear-gradient(
				to right,
				transparent,
				black 48px,
				black calc(100% - 48px),
				transparent
			);
		}
		.span {
			inset: var(--halo) -22.5% auto;
			width: auto;
			height: calc((100% - var(--halo)) * 2);
		}
		.disc {
			max-width: 100%;
			max-height: min(100% - 48px, 1400px);
		}
	}
</style>
