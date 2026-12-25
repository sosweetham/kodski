import type { DocsPage } from '$lib/docs';

const sources = import.meta.glob<string>('/src/docs/*/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const metadata = import.meta.glob<Omit<DocsPage, 'slug'>>('/src/docs/*/*.svx', {
	import: 'metadata',
	eager: true
});

const pathOf = (project: string, page: string) => `/src/docs/${project}/${page || 'index'}.svx`;

/** a page as it is written, frontmatter and all */
export const docSource = (project: string, page: string) => sources[pathOf(project, page)] ?? '';

/** every page of a project, in reading order */
export const getDocs = (project: string): DocsPage[] =>
	Object.entries(metadata)
		.filter(([path]) => path.startsWith(`/src/docs/${project}/`))
		.map(([path, meta]) => {
			const file = path.split('/').at(-1)!.replace('.svx', '');
			const { title, description, section, order } = meta;
			return { slug: file === 'index' ? '' : file, title, description, section, order };
		})
		.sort((a, b) => a.order - b.order);
