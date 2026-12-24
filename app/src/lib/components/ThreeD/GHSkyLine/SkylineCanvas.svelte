<script lang="ts">
	// Everything of the skyline that needs three.js. GHSkyLine.svelte fetches this when it nears the screen.
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import ReleaseContext from '../ReleaseContext.svelte';
	import Scene from './Model.svelte';

	let { paused = false }: { paused?: boolean } = $props();
</script>

<!-- paused (off screen on a desktop): the canvas stays, nothing is drawn -->
<Canvas toneMapping={ACESFilmicToneMapping} autoRender={!paused}>
	<ReleaseContext />
	<Scene />
</Canvas>
