<script lang="ts">
	import type { Snippet } from 'svelte';
	import Crumbs from './Crumbs.svelte';

	/** The top of every inner page: breadcrumb, one huge title and an optional short line under it. */
	let {
		title,
		crumb = title,
		trail = [],
		children,
		class: className = ''
	}: {
		title: string;
		/** breadcrumb label when it differs from the title */
		crumb?: string;
		/** links between Home and this page */
		trail?: { label: string; href: string }[];
		children?: Snippet;
		class?: string;
	} = $props();
</script>

<header class="mb-8 {className}">
	<Crumbs items={[{ label: 'Home', href: '/' }, ...trail, { label: crumb }]} />
	<h1 class="gotham-ultra page-title">{title}</h1>
	{#if children}
		<p class="text-muted-foreground mt-3 max-w-prose text-base sm:text-lg">{@render children()}</p>
	{/if}
</header>

<style>
	/* 12-letter titles ("Achievements") still fit a 320px phone */
	.page-title {
		font-size: clamp(2rem, 10vw, 4.5rem);
		line-height: 1.05;
	}
</style>
