<script lang="ts">
	import { GLTF, useDraco, useGltfAnimations, type ThrelteGltf } from '@threlte/extras';

	let gltf = $state<ThrelteGltf | undefined>();
	const { actions } = useGltfAnimations<'Take 001'>(() => gltf);
	const dracoLoader = useDraco('https://www.gstatic.com/draco/v1/decoders/');

	$effect(() => {
		$actions['Take 001']?.play();
	});
</script>

<GLTF bind:gltf url="/models/LittlestTokyo.glb" {dracoLoader} />
