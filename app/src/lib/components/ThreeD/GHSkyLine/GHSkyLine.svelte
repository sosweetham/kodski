<script lang="ts">
	import type { Component } from 'svelte';
	import { nearViewport } from '../near-viewport';

	/**
	 * Where the page hides the skyline (the home page does on phones) the box has no size and is never "near":
	 * no canvas, no WebGL context and no API call there.
	 */
	let near = $state(false);
	/** three.js and the canvas are fetched when the skyline first nears the screen, never with the page */
	let SkylineCanvas = $state.raw<Component>();
	$effect(() => {
		if (near && !SkylineCanvas) {
			import('./SkylineCanvas.svelte').then((m) => (SkylineCanvas = m.default)).catch(() => {});
		}
	});
</script>

<div class="aspect-square w-full" {@attach nearViewport((v) => (near = v))}>
	{#if near && SkylineCanvas}
		<SkylineCanvas />
	{/if}
</div>
