declare module '*.svx' {
	import type { Component } from 'svelte';
	import type { Post } from '$lib/types';

	const component: Component;
	export default component;
	export const metadata: Omit<Post, 'slug'>;
}
