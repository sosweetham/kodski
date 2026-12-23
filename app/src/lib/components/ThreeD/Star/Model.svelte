<script lang="ts">
	import { T, useTask } from '@threlte/core';
	import { GLTF, OrbitControls } from '@threlte/extras';

	let rotation = $state(0);
	let bob = $state(0);
	useTask((delta) => {
		rotation += delta;
		bob = Math.sin(Date.now() / 1000) / 10;
	});
</script>

<T.PerspectiveCamera makeDefault position={[0, 3, 0]}>
	<OrbitControls autoRotate autoRotateSpeed={0} enableDamping enableZoom={false} />
</T.PerspectiveCamera>
<T.DirectionalLight position={[10, 10, 10]} castShadow />
<T.DirectionalLight position={[-10, -10, -10]} castShadow />
<GLTF url="/models/kasumiCharm2.glb" rotation.z={rotation / 1.35} position.z={bob} />
