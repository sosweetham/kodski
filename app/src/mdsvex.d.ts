declare module '*.svx' {
	import type { Component } from 'svelte';
	import type { PostMeta } from '$lib/types';

	const component: Component;
	export default component;
	export const metadata: PostMeta;
}
