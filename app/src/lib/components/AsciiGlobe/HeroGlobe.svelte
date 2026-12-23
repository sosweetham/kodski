<script lang="ts">
	// The ASCII globe as the home hero's backdrop: behind the skyline on wide screens, peeking in from the right
	// behind the heading on narrow ones. Its parent section needs `relative isolate`.
	import { MediaQuery } from 'svelte/reactivity';
	import AsciiGlobe from './AsciiGlobe.svelte';

	const wide = new MediaQuery('min-width: 1024px', false);
</script>

<div class="hero-globe" aria-hidden="true">
	<!-- narrow screens get a larger cell: fewer characters to push around -->
	<AsciiGlobe cell={wide.current ? 6 : 7} dim={wide.current ? 0.4 : 0.28} fit={0.92} />
</div>

<style>
	/* no transform / opacity here: the globe's layers sort among the section's content */
	.hero-globe {
		/* phones: small enough to sit beside "Hi", not behind the whole heading (which shrinks with the height) */
		--size: clamp(10rem, min(58vw, 30dvh), 34rem);
		--over: 0.2;
		/* the part hanging over the right edge fades out instead of being cut, the bottom before it reaches the copy */
		--globe-mask:
			radial-gradient(closest-side, black 58%, transparent 97%),
			linear-gradient(
				to left,
				transparent calc(var(--over) * 100%),
				black calc(var(--over) * 100% + 4.5rem)
			),
			linear-gradient(to bottom, black 46%, transparent 84%);
		position: absolute;
		top: 0;
		right: calc(var(--size) * var(--over) * -1);
		width: var(--size);
		height: var(--size);
		pointer-events: none;
	}
	@media (min-width: 1024px) {
		.hero-globe {
			--size: min(46rem, 48vw, calc(100dvh - 7rem));
			--globe-mask: radial-gradient(closest-side, black 58%, transparent 97%);
			top: calc((100dvh - 6rem - var(--size)) / 2);
			right: auto;
			left: calc(75% - var(--size) / 2);
		}
	}
</style>
