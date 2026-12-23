<script lang="ts">
	// The ASCII globe as the home hero's ground: one big ball rising from the bottom edge, only its cap in view.
	// It fills its parent, which must be positioned and sit in a section with `relative isolate`.
	import { innerHeight, innerWidth } from 'svelte/reactivity/window';
	import AsciiGlobe from './AsciiGlobe.svelte';

	const w = $derived(innerWidth.current ?? 1280);
	const h = $derived(innerHeight.current ?? 800);
	/** grows with the screen so about half of it shows: wider than a phone (a horizon), a little taller than a laptop */
	const diameter = $derived(Math.round(Math.min(1400, h * 1.08, w * 1.65)));
	/** narrow screens get a larger character cell, and so does a very big ball: fewer characters to push around */
	const cell = $derived(w >= 1024 ? Math.max(6, Math.round(diameter / 160)) : 7);

	// the rim is sized from the window, which the server does not have: it fades in once the real size is known
	let sized = $state(false);
	$effect(() => {
		sized = true;
	});
</script>

<div class="hero-globe" style:--d="{diameter}px" aria-hidden="true">
	<!-- the ball's body and the glow along its rim, under the characters -->
	<div class="rim" class:sized><span></span></div>
	<!-- held so India, Estonia and Singapore cross the cap, India first in the middle, and lit from above so the cap
	     is even. One cell smaller than the rim all round: the characters on its edge stay inside the disc -->
	<AsciiGlobe
		rise={{ diameter: diameter - cell * 2, top: cell }}
		tilt={[-0.2, 0.42]}
		sun={[-0.12, 0.6, 0.79]}
		lng={62}
		period={200}
		{cell}
		accent="--pin"
		dim={0.62}
	/>
</div>

<style>
	/* no transform / opacity here: the globe's layers sort among the section's content */
	.hero-globe {
		/* where the ball is wider than the screen it fades out at the sides instead of being cut, and it thins
		   towards the bottom edge */
		--globe-mask:
			linear-gradient(to right, transparent, black 3.5rem, black calc(100% - 3.5rem), transparent),
			linear-gradient(to bottom, black 55%, rgb(0 0 0 / 0.2));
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
		overflow: hidden;
		mask-image: var(--globe-mask);
		mask-composite: intersect;
		opacity: 0;
		transition: opacity 900ms ease-out;
	}
	.rim.sized {
		opacity: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.rim {
			transition: none;
		}
	}
	.rim span {
		position: absolute;
		top: var(--halo);
		left: calc(50% - var(--d) / 2);
		width: var(--d);
		height: var(--d);
		border-radius: 50%;
		background: color-mix(in oklab, var(--background) 45%, transparent);
		box-shadow:
			0 0 5rem color-mix(in oklab, var(--primary) 32%, transparent),
			0 0 1rem color-mix(in oklab, var(--primary) 38%, transparent),
			inset 0 0.5rem 3.5rem color-mix(in oklab, var(--primary) 26%, transparent);
	}
</style>
