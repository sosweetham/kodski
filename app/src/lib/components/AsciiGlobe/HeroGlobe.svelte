<script lang="ts">
	// The ASCII globe as the home hero's ground: one big ball rising from the bottom edge, only its cap in view.
	// It fills its parent, which must be positioned and sit in a section with `relative isolate`.
	import { innerHeight, innerWidth } from 'svelte/reactivity/window';
	import AsciiGlobe from './AsciiGlobe.svelte';

	const w = $derived(innerWidth.current ?? 1280);
	const h = $derived(innerHeight.current ?? 800);
	/** as big as the screen lets it be: wider than a phone (a horizon), never taller than the screen (a ball) */
	const diameter = $derived(Math.round(Math.min(960, h * 1.08, w * 1.65)));
</script>

<div class="hero-globe" aria-hidden="true">
	<!-- held so India, Estonia and Singapore cross the cap, India first in the middle, and lit from above so the cap
	     is even; narrow screens get a larger cell: fewer characters to push around -->
	<AsciiGlobe
		rise={{ diameter }}
		tilt={[-0.2, 0.42]}
		sun={[-0.12, 0.6, 0.79]}
		lng={62}
		period={200}
		cell={w >= 1024 ? 6 : 7}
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
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
</style>
