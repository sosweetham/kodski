<script lang="ts">
	import { browser } from '$app/environment';
	import { T, useTask } from '@threlte/core';
	import { GLTF, OrbitControls, interactivity } from '@threlte/extras';
	import { Spring } from 'svelte/motion';

	let {
		model,
		onready,
		paused = false
	}: { model: string; onready?: () => void; paused?: boolean } = $props();

	interactivity();
	const scale = new Spring(1);
	let rotation = $state(0);
	let bob = $state(0);
	/** reduced motion: the logo holds still (it can still be dragged round) */
	const still = browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const { start, stop } = useTask(
		(delta) => {
			rotation += delta;
			bob = Math.sin(Date.now() / 1000) / 10;
		},
		{ autoStart: false }
	);
	// off screen the logo stops moving as well as drawing
	$effect(() => {
		if (paused || still) stop();
		else start();
	});
</script>

<T.PerspectiveCamera makeDefault position={[0, 10, 0]}>
	<OrbitControls autoRotate autoRotateSpeed={0} enableDamping enableZoom={false} />
</T.PerspectiveCamera>

<T.AmbientLight intensity={0.5} color="#fff" />
<T.DirectionalLight position={[0, 200, 200]} intensity={1.5} color="#fff" />
<T.DirectionalLight position={[0, 200, -200]} intensity={1.5} color="#fff" />
<GLTF
	url={model}
	onload={() => onready?.()}
	rotation.z={0.5 * Math.sin(rotation / 1.35)}
	position.z={bob}
	receiveShadow
	castShadow
	scale={scale.current}
	onpointerenter={() => scale.set(1.25)}
	onpointerleave={() => scale.set(1)}
/>
