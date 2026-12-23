<script lang="ts">
	import { Canvas } from '@threlte/core';
	import ReleaseContext from '../ReleaseContext.svelte';
	import { ACESFilmicToneMapping } from 'three';
	import Scene from './Model.svelte';

	/** Every month since the first repo as a tower, a row per year, both accounts stacked. */
	let { class: className = '' }: { class?: string } = $props();
</script>

<div class="scene {className}">
	<Canvas toneMapping={ACESFilmicToneMapping} dpr={[1, 2]}>
		<ReleaseContext />
		<Scene />
	</Canvas>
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
