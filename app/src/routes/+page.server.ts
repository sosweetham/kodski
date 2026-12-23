import type { Actions, PageServerLoad } from './$types';
import { cannonBanners, hiBanners, memeBanners, technologyBanners } from './data';

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

// picked once per request, so the server render and the browser agree on the same memes
export const load: PageServerLoad = () => ({
	picks: {
		hi: pick(hiBanners),
		pfp: pick(cannonBanners),
		tech: pick(technologyBanners),
		langs: pick(memeBanners),
		things: pick(memeBanners)
	}
});

export const actions: Actions = {
	// This action is called when the user clicks the theme button
	setTheme: async ({ cookies, request }) => {
		const formData = await request.formData();
		const theme = formData.get('theme')?.toString() ?? 'skeleton';
		// Sets the selected theme to the cookie
		cookies.set('theme', theme, {
			path: '/',
			httpOnly: true,
			// only requests from same site can send cookies
			// https://developer.mozilla.org/en-US/docs/Glossary/CSRF
			sameSite: 'lax',
			// only sent over HTTPS in production
			secure: process.env.NODE_ENV === 'production',
			// set cookie to expire after a month
			maxAge: 60 * 60 * 24 * 30
		});
		return { theme };
	}
};
