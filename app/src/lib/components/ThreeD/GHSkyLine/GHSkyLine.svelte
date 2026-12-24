<script lang="ts">
	import type { Component } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { nearViewport } from '../near-viewport';

	/** the home page hides the skyline below lg, so do not spend a WebGL context on it there */
	const lg = new MediaQuery('min-width: 1024px', false);
	let near = $state(false);
	/** three.js and the canvas are fetched when the skyline first nears the screen, never with the page */
	let SkylineCanvas = $state.raw<Component>();
	$effect(() => {
		if (lg.current && near && !SkylineCanvas) {
			import('./SkylineCanvas.svelte').then((m) => (SkylineCanvas = m.default)).catch(() => {});
		}
	});
</script>

<div class="aspect-square w-full" {@attach nearViewport((v) => (near = v))}>
	{#if lg.current && near && SkylineCanvas}
		<SkylineCanvas />
	{/if}
</div>
