import { getPosts } from '$lib/server/posts';
import { postFile } from '$lib/server/site-text';
import { error } from '@sveltejs/kit';

export const prerender = true;

export const entries = () => getPosts().map(({ slug }) => ({ slug }));

/** the post as plain Markdown: /blog/<slug>.md */
export const GET = ({ params }) => {
	const post = getPosts().find((p) => p.slug === params.slug);
	if (!post) error(404, `Could not find post with slug, ${params.slug}`);
	return new Response(postFile(post), {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
	});
};
