import type { Post } from '$lib/types';
import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { PageLoad } from './$types';

const posts = import.meta.glob<{ default: Component; metadata: Omit<Post, 'slug'> }>(
	'/src/posts/*.svx'
);

export const load: PageLoad = async ({ params }) => {
	const loader = posts[`/src/posts/${params.slug}.svx`];
	if (!loader) error(404, `Could not find post with slug, ${params.slug}`);
	const post = await loader();
	return { content: post.default, meta: post.metadata };
};
