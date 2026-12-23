import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data }) => {
	const landingMd = await import('../posts/landing.svx');
	return { ...data, content: landingMd.default };
};
