<script lang="ts">
	import { browser } from '$app/environment';
	import { T, useThrelte } from '@threlte/core';
	import { Align, OrbitControls } from '@threlte/extras';
	import { onMount } from 'svelte';
	import { quadInOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { BoxGeometry, CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from 'three';
	import { accounts, years } from '$lib/journey/data';
	import { themeColor, themeKey } from '$lib/theme-colors';

	const STEP = 13;
	const SIZE = 11;
	const TALLEST = 130;
	const FLOOR = 2;

	const maxMonth = Math.max(
		...years.flatMap((y) => y.months[accounts[0].id].map((v, m) => v + y.months[accounts[1].id][m]))
	);

	/** one box per account per month, stacked; quiet months are a flat floor tile */
	const boxes = years.flatMap((y, row) => {
		// 2020 in front, the latest year at the back so the tall towers do not hide the rest
		const z = (years.length - 1 - row) * STEP;
		return Array.from({ length: 12 }, (_, m) => {
			let base = 0;
			const segs = accounts
				.map((a, k) => ({ k, h: (y.months[a.id][m] / maxMonth) * TALLEST }))
				.filter((s) => s.h > 0)
				.map((s) => {
					const seg = { kind: s.k, h: Math.max(s.h, 1.5), y: base + Math.max(s.h, 1.5) / 2 };
					base += seg.h;
					return seg;
				});
			if (segs.length === 0) segs.push({ kind: -1, h: FLOOR, y: FLOOR / 2 });
			return { x: m * STEP, z, segs };
		});
	});

	const colors = $derived.by(() => {
		themeKey();
		return browser
			? {
					old: themeColor('--secondary'),
					current: themeColor('--primary'),
					floor: themeColor('--muted-foreground'),
					text: themeColor('--foreground')
				}
			: null;
	});

	const { invalidate } = useThrelte();
	const box = new BoxGeometry(1, 1, 1);
	const mats = {
		old: new MeshStandardMaterial({ roughness: 0.55 }),
		current: new MeshStandardMaterial({ roughness: 0.55 }),
		floor: new MeshStandardMaterial({ roughness: 0.8, transparent: true, opacity: 0.35 })
	};
	$effect(() => {
		if (!colors) return;
		mats.old.color.set(colors.old);
		mats.current.color.set(colors.current);
		mats.floor.color.set(colors.floor);
		invalidate();
	});
	const matOf = (kind: number) => (kind === 0 ? mats.old : kind === 1 ? mats.current : mats.floor);

	/** year labels: text painted on a canvas, shown as sprites next to each row */
	const label = (text: string, color: string) => {
		const c = document.createElement('canvas');
		c.width = 256;
		c.height = 96;
		const ctx = c.getContext('2d')!;
		ctx.font = "800 64px 'Gotham Ultra', ui-sans-serif, system-ui, sans-serif";
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillStyle = color;
		ctx.fillText(text, 128, 52);
		const tex = new CanvasTexture(c);
		tex.colorSpace = SRGBColorSpace;
		return tex;
	};
	let labels = $state.raw<{ z: number; tex: CanvasTexture }[]>([]);
	$effect(() => {
		if (!colors) return;
		const made = years.map((y, row) => ({
			z: (years.length - 1 - row) * STEP,
			tex: label(`'${String(y.year).slice(2)}`, colors.text)
		}));
		labels = made;
		return () => made.forEach((l) => l.tex.dispose());
	});

	const still = browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const grow = new Tween(still ? 1 : 0, { duration: 1800, easing: quadInOut });
	onMount(() => {
		grow.target = 1;
		return () => {
			box.dispose();
			Object.values(mats).forEach((m) => m.dispose());
		};
	});
</script>

<T.PerspectiveCamera makeDefault position={[-175, 105, 275]} fov={40}>
	<OrbitControls
		enableDamping
		enableZoom={false}
		enablePan={false}
		autoRotate={!still}
		autoRotateSpeed={0.9}
		maxPolarAngle={Math.PI / 2.05}
	/>
</T.PerspectiveCamera>
<T.AmbientLight intensity={1.1} color="#fff" />
<T.DirectionalLight position={[120, 260, 200]} intensity={1.6} color="#fff" />
<T.DirectionalLight position={[-160, 200, -200]} intensity={1.1} color="#fff" />

<!-- Align centres the flat floor (it measures before the towers grow), so push it down by hand -->
<T.Group position.y={-TALLEST * 0.33}>
	<Align auto>
		<T.Group scale.y={Math.max(grow.current, 0.001)}>
			{#each boxes as b, i (i)}
				{#each b.segs as seg (seg.kind)}
					<T.Mesh
						geometry={box}
						material={matOf(seg.kind)}
						position={[b.x, seg.y, b.z]}
						scale={[SIZE, seg.h, SIZE]}
					/>
				{/each}
			{/each}
		</T.Group>
		{#each labels as l (l.z)}
			<T.Sprite position={[-STEP * 1.9, 5, l.z]} scale={[24, 9, 1]}>
				<T.SpriteMaterial map={l.tex} transparent depthWrite={false} />
			</T.Sprite>
		{/each}
	</Align>
</T.Group>
