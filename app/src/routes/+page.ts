import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const landingMd = await import('../posts/landing.svx');
	return { content: landingMd.default };
};
