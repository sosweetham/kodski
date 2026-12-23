<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { ACESFilmicToneMapping } from 'three';
	import type { HTMLAttributes } from 'svelte/elements';
	import Scene from './Model.svelte';

	let {
		model,
		clickModel = '',
		hoverModel = '',
		class: className = '',
		...rest
	}: HTMLAttributes<HTMLDivElement> & {
		model: string;
		clickModel?: string;
		hoverModel?: string;
	} = $props();

	let isMouseOver = $state(false);
	let isMouseDown = $state(false);

	const activeModel = $derived(
		isMouseDown && clickModel ? clickModel : isMouseOver && hoverModel ? hoverModel : model
	);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	{...rest}
	class="scene {className}"
	onmouseenter={() => (isMouseOver = true)}
	onmouseleave={() => {
		isMouseOver = false;
		isMouseDown = false;
	}}
	onmousedown={() => (isMouseDown = true)}
	onmouseup={() => (isMouseDown = false)}
>
	<Canvas toneMapping={ACESFilmicToneMapping} dpr={[1, 2]}>
		<Scene model={activeModel} />
	</Canvas>
</div>

<style>
	.scene {
		aspect-ratio: 1;
	}
	/* OrbitControls sets touch-action: none; let vertical swipes scroll the page on phones */
	.scene :global(> div) {
		touch-action: pan-y !important;
	}
</style>
