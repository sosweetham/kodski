<script lang="ts">
	import { onMount, type Component } from 'svelte';

	/** Every month since the first repo as a tower, a row per year, both accounts stacked. */
	let { class: className = '' }: { class?: string } = $props();

	/** three.js and the canvas are fetched once this is on the page (its parent mounts it near the screen) */
	let SkylineCanvas = $state.raw<Component>();
	onMount(() => {
		import('./SkylineCanvas.svelte').then((m) => (SkylineCanvas = m.default)).catch(() => {});
	});
</script>

<div class="scene {className}">
	{#if SkylineCanvas}<SkylineCanvas />{/if}
</div>

<style>
	.scene {
		width: 100%;
		height: 100%;
	}
	/* OrbitControls sets touch-action: none; let vertical swipes scroll the page on phones */
	.scene :global(> div) {
		touch-action: pan-y !important;
	}
</style>
