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

export const docsProjects: DocsProject[] = [
	{
		slug: 'system-components',
		name: 'System Components',
		line: 'A Tauri plugin for real native tab bars, sheets and controls over your web page.',
		version: '0.2.1',
		icon: 'Tauri',
		image: {
			src: '/images/docs/system-components/cover.webp',
			alt: 'The same app on an iPhone and an Android phone, each with its own native tab bar over the page'
		},
		links: [
			{ label: 'GitHub', href: 'https://github.com/sosweetham/tauri-plugin-system-components' },
			{ label: 'crates.io', href: 'https://crates.io/crates/tauri-plugin-system-components' },
			{
				label: 'npm',
				href: 'https://www.npmjs.com/package/@sosweetham/tauri-plugin-system-components-api'
			}
		]
	},
	{
		slug: 'health',
		name: 'Health',
		line: 'A Tauri plugin that reads steps, sleep, heart rate and workouts from Apple Health and Health Connect.',
		version: '0.1.0',
		icon: 'Tauri',
		image: {
			src: '/images/docs/health/cover.webp',
			alt: 'The same activity charts on an iPhone and an Android phone'
		},
		links: [
			{ label: 'GitHub', href: 'https://github.com/tauri-community/tauri-plugin-health' },
			{ label: 'crates.io', href: 'https://crates.io/crates/tauri-plugin-health' },
			{
				label: 'npm',
				href: 'https://www.npmjs.com/package/@sosweetham/tauri-plugin-health-api'
			}
		]
	},
	{
		slug: 'sharehub',
		name: 'Sharehub',
		line: 'A Tauri plugin that shares text and files with other apps, and receives what they share.',
		version: '0.1.3',
		icon: 'Tauri',
		image: {
			src: '/images/docs/sharehub/cover.webp',
			alt: 'The example app on an iPhone and an Android phone'
		},
		links: [
			{ label: 'GitHub', href: 'https://github.com/sosweetham/tauri-plugin-sharehub' },
			{ label: 'crates.io', href: 'https://crates.io/crates/tauri-plugin-sharehub' },
			{
				label: 'npm',
				href: 'https://www.npmjs.com/package/@sosweetham/tauri-plugin-sharehub-api'
			}
		]
	},
	{
		slug: 'crypto-hw',
		name: 'Crypto HW',
		line: 'A Tauri plugin for signing keys and secrets kept by the security chip of the device.',
		version: '0.2.0',
		icon: 'Tauri',
		image: {
			src: '/images/docs/crypto-hw/cover.webp',
			alt: 'The example app on an iPhone and an Android phone'
		},
		links: [
			{ label: 'GitHub', href: 'https://github.com/sosweetham/tauri-plugin-crypto-hw' },
			{ label: 'crates.io', href: 'https://crates.io/crates/tauri-plugin-crypto-hw' },
			{
				label: 'npm',
				href: 'https://www.npmjs.com/package/@sosweetham/tauri-plugin-crypto-hw-api'
			}
		]
	}
];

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
