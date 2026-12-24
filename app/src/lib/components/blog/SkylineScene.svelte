<script lang="ts">
	import { T, useTask } from '@threlte/core';

	type Bar = { level: number; height: number; color: string };

	let { grid, spin = true }: { grid: Bar[][]; spin?: boolean } = $props();

	const GAP = 12;
	/** scene units per skyline unit (the real one is 1:1 and ~280 tall; this one is a desk toy) */
	const SCALE = 0.25;

	const cols = $derived(grid[0]?.length ?? 0);
	const rows = $derived(grid.length);
	/** a phone stands up 6 weeks, not 16: spread them out so the block still fills the view */
	const spread = $derived(cols > 0 && cols <= 8 ? 1.7 : 1);

	let angle = $state(0.6);
	useTask((delta) => {
		if (spin) angle += delta * 0.25;
	});

	// bars ease towards their target height, so poking a cell makes it grow or shrink
	let heights = $state.raw<number[][]>([]);
	useTask((delta) => {
		const k = Math.min(1, delta * 4);
		let moved = false;
		const next = grid.map((row, i) =>
			row.map((bar, j) => {
				const from = heights[i]?.[j] ?? 0;
				const to = bar.height * SCALE;
				if (Math.abs(to - from) < 0.01) return to;
				moved = true;
				return from + (to - from) * k;
			})
		);
		if (moved || next.length !== heights.length) heights = next;
	});
</script>

<T.PerspectiveCamera
	makeDefault
	position={[0, 105, 175]}
	fov={40}
	oncreate={(ref) => ref.lookAt(0, 26, 0)}
/>
<T.AmbientLight intensity={1} />
<T.DirectionalLight position={[60, 160, 120]} intensity={1.6} />
<T.DirectionalLight position={[-80, 120, -120]} intensity={0.8} />

<T.Group rotation.y={angle} scale={[spread, 1, spread]}>
	{#each grid as row, i (i)}
		{#each row as bar, j (j)}
			{@const h = Math.max(heights[i]?.[j] ?? 0, 0.2)}
			<T.Mesh
				position={[(j - (cols - 1) / 2) * GAP * 0.5, h / 2, (i - (rows - 1) / 2) * GAP * 0.5]}
				scale={[1, h, 1]}
			>
				<T.BoxGeometry args={[5, 1, 5]} />
				<T.MeshStandardMaterial color={bar.color} />
			</T.Mesh>
		{/each}
	{/each}
</T.Group>
