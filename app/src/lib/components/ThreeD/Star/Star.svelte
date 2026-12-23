<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import Scene from './Model.svelte';
</script>

<div class="aspect-square w-full">
	<Canvas toneMapping={ACESFilmicToneMapping}>
		<Scene />
	</Canvas>
</div>
