<script lang="ts">
	import type { Contributions } from '$lib/types';
	import { Tween } from 'svelte/motion';
	import { quadInOut } from 'svelte/easing';
	import { onMount } from 'svelte';
	import { T } from '@threlte/core';
	import { Align, OrbitControls } from '@threlte/extras';
	import { mode } from 'mode-watcher';

	let contributions = $state<Contributions>([]);
	const light = $derived(mode.current !== 'dark');

	const getColor = (level: number) => {
		switch (level) {
			case 1:
				return '#00d35c';
			case 2:
				return '#00a648';
			case 3:
				return '#ffaa22';
			case 4:
				return '#ff442a';
			default:
				return light ? '#f0f0f0' : '#0e0e0e';
		}
	};
	const normalize = (count: number, base = 4, offset = 2) => {
		if (count === 0) return base;
		if (count > 40) return count;
		return count * (base * offset);
	};
	const scaleY = new Tween(0, { duration: 2000, easing: quadInOut });

	onMount(async () => {
		try {
			contributions = await (await fetch('/api/v1/ghStats/sosweetham')).json();
		} catch {
			contributions = [];
		}
		scaleY.target = 1;
	});
</script>

<T.PerspectiveCamera makeDefault position={[100, 200, 400]} fov={75}>
	<OrbitControls enableDamping autoRotate />
</T.PerspectiveCamera>
<T.AmbientLight intensity={1} color="#fff" />
<T.DirectionalLight position={[0, 200, 200]} intensity={1.5} color="#fff" />
<T.DirectionalLight position={[0, 200, -200]} intensity={1.5} color="#fff" />
{#key contributions}
	<Align auto>
		{#each contributions as row, i (i)}
			{#each row as day, j (j)}
				{#if day}
					{@const y = normalize(day.count)}
					<T.Group position={[0, 0, 12 * i]} scale.y={scaleY.current}>
						<T.Mesh position={[12 * j, y / 2 - 250, 0]}>
							<T.BoxGeometry args={[10, y, 10]} />
							<T.MeshStandardMaterial color={getColor(day.level)} />
						</T.Mesh>
					</T.Group>
				{/if}
			{/each}
		{/each}
	</Align>
{/key}
