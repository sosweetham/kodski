<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import Scene from './Scene.svelte';
</script>

<div class="aspect-square w-full">
	<Canvas toneMapping={ACESFilmicToneMapping}>
		<Scene />
	</Canvas>
</div>
