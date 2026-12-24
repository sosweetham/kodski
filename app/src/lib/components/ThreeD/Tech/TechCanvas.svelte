<script lang="ts">
	// Everything of a logo tile that needs three.js. Tech.svelte fetches this when a tile first nears the screen.
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import ReleaseContext from '../ReleaseContext.svelte';
	import Scene from './Model.svelte';

	let { model, onready }: { model: string; onready?: () => void } = $props();
</script>

<Canvas toneMapping={ACESFilmicToneMapping} dpr={[1, 2]}>
	<ReleaseContext />
	<Scene {model} {onready} />
</Canvas>
