<script lang="ts">
	import type { Snippet } from 'svelte';
	import { inview } from '$lib/journey/inview';

	/** Mounts its children only while they are on (or near) the screen: keeps WebGL contexts few. */
	let {
		class: className = '',
		margin = '150px',
		children
	}: { class?: string; margin?: string; children: Snippet } = $props();

	let visible = $state(false);
</script>

<div class={className} use:inview={{ margin, onchange: (v) => (visible = v) }}>
	{#if visible}{@render children()}{/if}
</div>
