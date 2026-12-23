import type { Post, PostMeta } from '$lib/types';
import { pages } from '$lib/blog';
import { error, redirect } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { PageLoad } from './$types';

const modules = import.meta.glob<{ default: Component; metadata: PostMeta }>('/src/posts/*.svx');

export const load: PageLoad = async ({ params, fetch }) => {
	// the home and stuff pages are written as posts: send their old blog links to the real page
	if (params.slug in pages) redirect(308, pages[params.slug]);
	const missing = `Could not find post with slug, ${params.slug}`;
	const loader = modules[`/src/posts/${params.slug}.svx`];
	if (!loader) error(404, missing);
	// the list knows what is published, how long the read is and which posts sit either side
	const [post, list] = await Promise.all([
		loader(),
		fetch('/api/v1/posts').then((response) => response.json() as Promise<Post[]>)
	]);
	const index = list.findIndex((entry) => entry.slug === params.slug);
	if (index < 0) error(404, missing);
	return {
		content: post.default,
		meta: list[index],
		newer: list[index - 1] as Post | undefined,
		older: list[index + 1] as Post | undefined
	};
};
