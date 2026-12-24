<script lang="ts">
	import { useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { oneAFrame } from './queue';

	// Drop this inside a <Canvas>: when the canvas unmounts, its WebGL context is given back
	// instead of waiting for garbage collection (phones only allow a handful). One context a
	// frame: a dozen let go together froze the page for over a second.
	const { renderer } = useThrelte();
	onDestroy(() => {
		oneAFrame(() => {
			renderer.dispose();
			renderer.forceContextLoss();
		});
	});
</script>
