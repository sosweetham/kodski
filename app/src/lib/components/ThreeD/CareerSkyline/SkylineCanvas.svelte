<script lang="ts">
	// Everything of the career skyline that needs three.js. CareerSkyline.svelte fetches this once it is mounted.
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import ReleaseContext from '../ReleaseContext.svelte';
	import Scene from './Model.svelte';
</script>

<Canvas toneMapping={ACESFilmicToneMapping} dpr={[1, 2]}>
	<ReleaseContext />
	<Scene />
</Canvas>
