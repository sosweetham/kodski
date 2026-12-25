import { docsHref, type DocsPage } from '$lib/docs';
import { error, redirect } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { PageLoad } from './$types';

/** one chunk a page, loaded on demand, like the posts */
const modules = import.meta.glob<{ default: Component }>('/src/docs/*/*.svx');

export const load: PageLoad = async ({ params, parent }) => {
	if (params.page === 'index') redirect(308, docsHref(params.project));
	const { pages } = await parent();
	const slug = params.page ?? '';
	const index = pages.findIndex((page) => page.slug === slug);
	const loader = modules[`/src/docs/${params.project}/${slug || 'index'}.svx`];
	if (index < 0 || !loader) error(404, `Could not find ${slug} in these docs`);
	return {
		content: (await loader()).default,
		doc: pages[index],
		previous: pages[index - 1] as DocsPage | undefined,
		next: pages[index + 1] as DocsPage | undefined
	};
};
