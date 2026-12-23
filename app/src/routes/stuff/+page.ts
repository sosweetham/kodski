import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const stuffMd = await import('../../posts/stuff.svx');
	return { content: stuffMd.default };
};
