<script lang="ts">
	import { browser } from '$app/environment';
	import type { Contributions } from '$lib/types';
	import { Tween } from 'svelte/motion';
	import { quadInOut } from 'svelte/easing';
	import { onMount } from 'svelte';
	import { T } from '@threlte/core';
	import { Align, OrbitControls } from '@threlte/extras';
	import { mode } from 'mode-watcher';
	import { years } from '$lib/journey/data';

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
	/** reduced motion: no turning, and the towers are there at once instead of growing */
	const still = browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const scaleY = new Tween(still ? 1 : 0, { duration: 2000, easing: quadInOut });

	/**
	 * GitHub did not answer: the last year of the saved monthly totals instead, each month spread evenly over
	 * its days, in the same rows (Sunday to Saturday) and levels the API gives.
	 */
	const saved = (): Contributions => {
		const y = years[years.length - 1];
		const rows: Contributions = Array.from({ length: 7 }, () => []);
		const day = new Date(Date.UTC(y.year, 0, 1));
		for (let pad = day.getUTCDay(); pad > 0; pad--) rows[pad - 1].push(null);
		for (; day.getUTCFullYear() === y.year; day.setUTCDate(day.getUTCDate() + 1)) {
			const m = day.getUTCMonth();
			const perDay = y.months.sosweetham[m] / new Date(Date.UTC(y.year, m + 1, 0)).getUTCDate();
			const level = perDay <= 0 ? 0 : perDay < 1.5 ? 1 : perDay < 5 ? 2 : perDay < 12 ? 3 : 4;
			rows[day.getUTCDay()].push({
				count: [0, 3, 10, 20, 35][level],
				day: '',
				date: day.toISOString().slice(0, 10),
				level
			});
		}
		return rows;
	};

	onMount(async () => {
		try {
			// a slow GitHub should not leave the box empty: give up after 4 s
			const res = await fetch('/api/v1/ghStats/sosweetham', { signal: AbortSignal.timeout(4000) });
			if (!res.ok) throw new Error(String(res.status));
			const rows = await res.json();
			if (!Array.isArray(rows) || rows.length === 0) throw new Error('shape');
			contributions = rows;
		} catch {
			contributions = saved();
		}
		scaleY.target = 1;
	});
</script>

<T.PerspectiveCamera makeDefault position={[100, 200, 400]} fov={75}>
	<OrbitControls enableDamping autoRotate={!still} />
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
