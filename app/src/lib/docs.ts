/**
 * The projects that have documentation on this site. To add one: a folder in src/docs with an index.svx
 * and a page for each topic (frontmatter: title, description, section, order), and an entry here. The
 * sidebar, the sitemap, the llms files and the Markdown versions follow from the folder.
 */
export type DocsProject = {
	/** the folder in src/docs, and the address: /docs/<slug> */
	slug: string;
	name: string;
	/** one line for the list */
	line: string;
	/** what the pages describe */
	version: string;
	/** in /static/icons, as <icon>-Light.svg and <icon>-Dark.svg */
	icon: string;
	/** a picture for the list and for link previews */
	image: { src: string; alt: string };
	links: { label: string; href: string }[];
};

export type DocsPage = {
	/** '' is the project's first page */
	slug: string;
	title: string;
	description: string;
	/** the group in the sidebar */
	section: string;
	order: number;
};

export const docsProjects: DocsProject[] = [];

export const findProject = (slug: string) => docsProjects.find((project) => project.slug === slug);

export const docsHref = (project: string, page = '') => `/docs/${project}${page ? `/${page}` : ''}`;

/** the sidebar: pages under their section, both in reading order */
export const bySection = (pages: DocsPage[]) => {
	const sections: { title: string; pages: DocsPage[] }[] = [];
	for (const page of pages) {
		const section = sections.find((s) => s.title === page.section);
		if (section) section.pages.push(page);
		else sections.push({ title: page.section, pages: [page] });
	}
	return sections;
};
