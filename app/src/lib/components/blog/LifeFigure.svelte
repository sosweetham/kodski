<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * A journey card, a chart or a picture as a figure inside a post. The post's own paragraph, heading and list
	 * spacing (the unlayered `.prose` rules in app.css) stays out of it, so the piece looks the way it does on
	 * /journey.
	 */
	let { class: className = '', children }: { class?: string; children: Snippet } = $props();
</script>

<div class="life-figure not-prose my-6 {className}">
	{@render children()}
</div>

<style>
	/* hand the margins and padding back to the component's own (layered) utility classes */
	.life-figure :global(:is(p, h1, h2, h3, h4, h5, h6, li)) {
		margin-top: revert-layer;
		margin-bottom: revert-layer;
		padding-inline-start: revert-layer;
	}
</style>
