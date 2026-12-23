<script lang="ts">
	import { Canvas } from '@threlte/core';
	import ReleaseContext from '../ReleaseContext.svelte';
	import { ACESFilmicToneMapping } from 'three';
	import { MediaQuery } from 'svelte/reactivity';
	import Scene from './Model.svelte';
	import { nearViewport } from '../near-viewport';

	/** the home page hides the skyline below lg, so do not spend a WebGL context on it there */
	const lg = new MediaQuery('min-width: 1024px', false);
	let near = $state(false);
</script>

<div class="aspect-square w-full" {@attach nearViewport((v) => (near = v))}>
	{#if lg.current && near}
		<Canvas toneMapping={ACESFilmicToneMapping}>
			<ReleaseContext />
			<Scene />
		</Canvas>
	{/if}
</div>
