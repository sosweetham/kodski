<script lang="ts">
	import { Canvas } from '@threlte/core';
	import ReleaseContext from '../ReleaseContext.svelte';
	import { ACESFilmicToneMapping } from 'three';
	import type { HTMLAttributes } from 'svelte/elements';
	import Scene from './Model.svelte';
	import { nearViewport } from '../near-viewport';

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
	/** the canvas only exists while the tile is on (or right next to) the screen */
	let near = $state(false);

	const activeModel = $derived(
		isMouseDown && clickModel ? clickModel : isMouseOver && hoverModel ? hoverModel : model
	);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	{...rest}
	class="scene {className}"
	{@attach nearViewport((v) => (near = v))}
	onmouseenter={() => (isMouseOver = true)}
	onmouseleave={() => {
		isMouseOver = false;
		isMouseDown = false;
	}}
	onmousedown={() => (isMouseDown = true)}
	onmouseup={() => (isMouseDown = false)}
>
	{#if near}
		<Canvas toneMapping={ACESFilmicToneMapping} dpr={[1, 2]}>
			<ReleaseContext />
			<Scene model={activeModel} />
		</Canvas>
	{/if}
</div>

<style>
	/* the square box is the placeholder: mounting / unmounting the canvas never moves the layout */
	.scene {
		aspect-ratio: 1;
	}
	/* OrbitControls sets touch-action: none; let vertical swipes scroll the page on phones */
	.scene :global(> div) {
		touch-action: pan-y !important;
	}
</style>
