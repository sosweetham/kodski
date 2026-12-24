import { byNewest, kindOf, pages } from '$lib/blog';
import type { Post, PostMeta } from '$lib/types';
import { json, type RequestHandler } from '@sveltejs/kit';
import readingTime from 'reading-time';

const sources = import.meta.glob<string>('/src/posts/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const modules = import.meta.glob<{ metadata?: PostMeta }>('/src/posts/*.svx', { eager: true });

/** frontmatter and the script block are not reading */
const prose = (source = '') =>
	source.replace(/^---[\s\S]*?\n---/, '').replace(/<script[\s\S]*?<\/script>/g, '');

/** Published posts, newest first. The pages written as posts (home, about) are not blog posts. */
const getPosts = () => {
	const posts: Post[] = [];
	for (const path in modules) {
		const metadata = modules[path].metadata;
		const slug = path.split('/').at(-1)?.replace('.svx', '');
		if (!metadata?.published || !slug || slug in pages) continue;
		posts.push({
			...metadata,
			categories: metadata.categories ?? [],
			slug,
			kind: kindOf(metadata),
			readingTime: metadata.readingTime ?? readingTime(prose(sources[path])).text
		});
	}
	return posts.sort(byNewest);
};

export const GET: RequestHandler = () => json(getPosts());
