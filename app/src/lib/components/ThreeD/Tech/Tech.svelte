<script lang="ts">
	import type { Component } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { nearViewport } from '../near-viewport';
	import { keepsCanvases, oneAFrame } from '../queue';
	import { logos } from './logos';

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
	let TechCanvas = $state.raw<
		Component<{ model: string; onready?: () => void; paused?: boolean }>
	>();
	/**
	 * The canvas is on the page. Tiles take their turn, one a frame, so a screen of twelve does not set up
	 * twelve WebGL contexts in the same frame; a desktop then keeps the canvas and only pauses it off screen.
	 */
	let shown = $state(false);
	$effect(() => {
		if (near) {
			if (!shown) return oneAFrame(() => (shown = true));
		} else if (!keepsCanvases()) {
			shown = false;
			ready = false;
		}
	});
	/** the flat icon and the name hold the box until the model is drawn (and for good without JS or a network) */
	const logo = $derived(logos[model]);
	let ready = $state(false);
	$effect(() => {
		if (near && !TechCanvas) {
			import('./TechCanvas.svelte').then((m) => (TechCanvas = m.default)).catch(() => {});
		}
	});

	const activeModel = $derived(
		isMouseDown && clickModel ? clickModel : isMouseOver && hoverModel ? hoverModel : model
	);
</script>

<!-- the canvas says nothing to a screen reader: the box is a picture with the logo's name -->
<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_element_interactions -->
<div
	role={logo ? 'img' : undefined}
	aria-label={logo?.name}
	{...rest}
	class="scene {className}"
	{@attach nearViewport((v) => {
		near = v;
	})}
	onmouseenter={() => (isMouseOver = true)}
	onmouseleave={() => {
		isMouseOver = false;
		isMouseDown = false;
	}}
	onmousedown={() => (isMouseDown = true)}
	onmouseup={() => (isMouseDown = false)}
>
	{#if logo}
		<div class="holder" class:gone={ready}>
			{#if logo.icon}
				{#each logo.themed ? ['-Light', '-Dark'] : [''] as variant (variant)}
					<img
						src="/icons/{logo.icon}{variant}.svg"
						alt=""
						loading="lazy"
						decoding="async"
						class={variant === '-Light' ? 'dark:hidden' : variant === '-Dark' ? 'hidden dark:block' : ''}
					/>
				{/each}
			{/if}
			<span>{logo.name}</span>
		</div>
	{/if}
	{#if shown && TechCanvas}
		<TechCanvas model={activeModel} paused={!near} onready={() => (ready = true)} />
	{/if}
</div>

<style>
	/* the square box is the placeholder: mounting / unmounting the canvas never moves the layout */
	.scene {
		position: relative;
		aspect-ratio: 1;
		container-type: inline-size;
	}
	.holder {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6cqw;
		pointer-events: none;
		opacity: 0.55;
		transition: opacity 400ms ease-out;
	}
	.holder.gone {
		opacity: 0;
	}
	.holder img {
		width: 34%;
		aspect-ratio: 1;
	}
	.holder span {
		color: var(--muted-foreground);
		font-size: 0.8125rem;
		font-weight: 600;
		line-height: 1;
	}
	/* a small tile (a journey card) has no room for the name */
	@container (max-width: 7rem) {
		.holder span {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.holder {
			transition: none;
		}
	}
	/* OrbitControls sets touch-action: none; let vertical swipes scroll the page on phones */
	.scene :global(> div) {
		touch-action: pan-y !important;
	}
</style>
