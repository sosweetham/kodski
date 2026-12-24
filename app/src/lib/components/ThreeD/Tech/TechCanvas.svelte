<script lang="ts">
	// Everything of a logo tile that needs three.js. Tech.svelte fetches this when a tile first nears the screen.
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import ReleaseContext from '../ReleaseContext.svelte';
	import Scene from './Model.svelte';

	let {
		model,
		onready,
		paused = false
	}: { model: string; onready?: () => void; paused?: boolean } = $props();
</script>

<!-- paused (off screen on a desktop): the canvas stays, nothing is drawn -->
<Canvas
	toneMapping={ACESFilmicToneMapping}
	dpr={[1, 2]}
	autoRender={!paused}
>
	<ReleaseContext />
	<Scene {model} {onready} {paused} />
</Canvas>
