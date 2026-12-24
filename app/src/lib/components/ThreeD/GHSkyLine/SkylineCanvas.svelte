<script lang="ts">
	// Everything of the skyline that needs three.js. GHSkyLine.svelte fetches this when it nears the screen.
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import ReleaseContext from '../ReleaseContext.svelte';
	import Scene from './Model.svelte';
</script>

<Canvas toneMapping={ACESFilmicToneMapping}>
	<ReleaseContext />
	<Scene />
</Canvas>
