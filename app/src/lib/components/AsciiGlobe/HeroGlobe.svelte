<script lang="ts">
	// The ASCII globe of the home hero. From a tablet up it is a big ball centred on the right edge of the page:
	// the near half shows and the far half runs off the screen. On phones it is the whole ball, centred on the
	// bottom edge of its parent: the first screen shows its top half, and the page stops again on all of it.
	// It fills its parent, whose right (or bottom) edge must be the screen's, in a section with `relative isolate`.
	import AsciiGlobe from './AsciiGlobe.svelte';

	/** the ball may be this much longer than its box along the edge: its ends then run off, and fade out as they go */
	const TALL = 1.45;
	const MAX = 1400;
	/** room kept clear between the copy and the ball's rim (twice this is in the .disc rule) */
	const GAP = 24;
	/** phones: room kept clear on each side of the whole ball (twice this is in the .disc rule) */
	const SIDE = 12;
	/** how far in from the box's two ends the fade runs (the same length is in the .rim rule) */
	const FADE = 48;

	let boxW = $state(0);
	let boxH = $state(0);
	let screenW = $state(0);
	/** phones (the same 640px as the page and the rules below): the whole ball, in a box twice its parent's height */
	const low = $derived(screenW > 0 && screenW < 640);
	/** phones: all of it fits the screen's width. Wider: the half on screen fills the box, out from the right edge */
	const diameter = $derived(
		Math.max(
			120,
			Math.round(
				low
					? Math.min(boxH - GAP * 2, boxW - SIDE * 2, MAX)
					: Math.min(boxW * 2 - GAP * 2, boxH * TALL, MAX)
			)
		)
	);
	/** the ball's centre: the middle of the box, or its right edge */
	const centre = $derived(low ? boxW / 2 : boxW);
	const top = $derived(Math.round((boxH - diameter) / 2));
	/** a small ball gets a smaller character cell so the continents still read */
	const cell = $derived(diameter < 340 ? 4 : diameter < 520 ? 5 : diameter < 1000 ? 6 : 7);
	const sized = $derived(boxH > 0);
	/** the characters thin out towards the ball's own rim, and towards the box's top and bottom where a tall ball is cut */
	const fade = $derived(
		`radial-gradient(circle at ${centre}px ${top + diameter / 2}px, black ${Math.round(diameter * 0.42)}px, transparent ${Math.round(diameter / 2)}px), ` +
			(low
				? 'linear-gradient(black, black)'
				: `linear-gradient(transparent, black ${FADE}px, black calc(100% - ${FADE}px), transparent)`)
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
	<!-- upright on phones, north at the top; leaning a little on wider screens. Held so India is on the half
	     that shows at load. One cell smaller than the rim all round: the characters
	     on its edge stay inside the disc -->
	{#if sized}
		<AsciiGlobe
			rise={{ diameter: diameter - cell * 2, top: top + cell, centre }}
			tilt={low ? [0, 0] : [0.3, 0.2]}
			sun={[-0.1, 0.25, 0.96]}
			lng={low ? 78 : 112}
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
	/* phones: the whole ball. The box reaches as far under its parent as the parent is tall, so the ball's middle
	   is the parent's bottom edge: the first screen ends there, and the page stops next with the ball centred */
	@media (max-width: 639px) {
		.hero-globe {
			inset: 0 0 -100%;
			scroll-snap-align: center;
			scroll-snap-stop: always;
		}
		.rim {
			--halo: 4rem;
			inset: calc(var(--halo) * -1) 0;
			mask-image: none;
		}
		.span {
			inset: var(--halo) 0;
			width: auto;
		}
		.disc {
			max-width: calc(100% - 24px);
			max-height: calc(100% - 48px);
		}
	}
</style>
