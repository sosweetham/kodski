<script lang="ts">
	import type { Component } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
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
	/** three.js and the canvas are fetched when a tile first nears the screen, never with the page */
	let TechCanvas = $state.raw<Component<{ model: string }>>();
	$effect(() => {
		if (near && !TechCanvas) {
			import('./TechCanvas.svelte').then((m) => (TechCanvas = m.default)).catch(() => {});
		}
	});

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
	{#if near && TechCanvas}
		<TechCanvas model={activeModel} />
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
