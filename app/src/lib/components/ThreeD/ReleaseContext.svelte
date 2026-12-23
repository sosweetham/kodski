<script lang="ts">
	import { useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';

	// Drop this inside a <Canvas>: when the canvas unmounts, its WebGL context is given back
	// right away instead of waiting for garbage collection (phones only allow a handful).
	const { renderer } = useThrelte();
	onDestroy(() => {
		renderer.dispose();
		renderer.forceContextLoss();
	});
</script>
