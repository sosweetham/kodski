<script lang="ts">
	import type { Snippet } from 'svelte';

	/** The words of a post or a page of the docs: typography plus how inline code looks. */
	let {
		element = $bindable(),
		class: className = '',
		children
	}: { element?: HTMLElement; class?: string; children: Snippet } = $props();
</script>

<div class="prose md:prose-lg max-w-none text-inherit {className}" bind:this={element}>
	{@render children()}
</div>

<style>
	/* a long path in inline code breaks instead of running off a phone */
	.prose :global(:not(pre) > code) {
		overflow-wrap: anywhere;
	}
	/* inline code is a soft chip: the typography plugin would print the backticks around it */
	.prose :global(:not(pre) > code:not(.not-prose *)) {
		border-radius: 0.375em;
		background: color-mix(in oklab, var(--foreground) 9%, transparent);
		padding: 0.1em 0.35em;
		font-weight: 500;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.prose :global(:not(pre) > code:not(.not-prose *))::before,
	.prose :global(:not(pre) > code:not(.not-prose *))::after {
		content: none;
	}
</style>
