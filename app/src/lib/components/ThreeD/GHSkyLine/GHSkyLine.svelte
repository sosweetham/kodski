<script lang="ts">
	import type { Component } from 'svelte';
	import { nearViewport } from '../near-viewport';
	import { keepsCanvases } from '../queue';

	/**
	 * Where the page hides the skyline (the home page does on phones) the box has no size and is never "near":
	 * no canvas, no WebGL context and no API call there.
	 */
	let near = $state(false);
	/** three.js and the canvas are fetched when the skyline first nears the screen, never with the page */
	let SkylineCanvas = $state.raw<Component<{ paused?: boolean }>>();
	/** once drawn, a desktop keeps the canvas and only pauses it off screen */
	let shown = $state(false);
	$effect(() => {
		if (near) shown = true;
		else if (!keepsCanvases()) shown = false;
	});
	$effect(() => {
		if (near && !SkylineCanvas) {
			import('./SkylineCanvas.svelte').then((m) => (SkylineCanvas = m.default)).catch(() => {});
		}
	});
</script>

<div class="aspect-square w-full" {@attach nearViewport((v) => (near = v))}>
	{#if shown && SkylineCanvas}
		<SkylineCanvas paused={!near} />
	{/if}
</div>
