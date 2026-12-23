<script lang="ts">
	import { T } from '@threlte/core';
	import { OrbitControls } from '@threlte/extras';
	import Tokyo from './Model.svelte';

	let showTokyo = $state(true);
</script>

<svelte:window onkeypress={() => (showTokyo = !showTokyo)} />

<T.PerspectiveCamera makeDefault position={[575, 225, 575]} near={10} far={10000}>
	<OrbitControls
		autoRotate
		autoRotateSpeed={0}
		enableDamping
		enableZoom={false}
		target={[-60, -75, 0]}
	/>
</T.PerspectiveCamera>

<T.AmbientLight />
<T.DirectionalLight position={[5, 10, 5]} />

{#if showTokyo}
	<Tokyo />
{/if}
