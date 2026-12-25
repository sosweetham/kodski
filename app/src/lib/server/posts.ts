import { byNewest, kindOf, pages } from '$lib/blog';
import type { Post, PostMeta } from '$lib/types';
import readingTime from 'reading-time';

const sources = import.meta.glob<string>('/src/posts/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const modules = import.meta.glob<{ metadata?: PostMeta }>('/src/posts/*.svx', { eager: true });

/** a post or a page as it is written, frontmatter and all */
export const sourceOf = (slug: string) => sources[`/src/posts/${slug}.svx`] ?? '';

/** frontmatter and the script block are not reading */
export const prose = (source = '') =>
	source.replace(/^---[\s\S]*?\n---/, '').replace(/<script[\s\S]*?<\/script>/g, '');

/** Published posts, newest first. The pages written as posts (home, about) are not blog posts. */
export const getPosts = (): Post[] => {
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
