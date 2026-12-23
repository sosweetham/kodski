import type { Handle } from '@sveltejs/kit';
import { defaultTheme, isTheme } from '$lib/config';

export const handle: Handle = async ({ event, resolve }) => {
	const cookieTheme = event.cookies.get('theme');
	let theme = defaultTheme;
	if (isTheme(cookieTheme)) {
		theme = cookieTheme;
	} else {
		event.cookies.set('theme', defaultTheme, { path: '/' });
	}
	event.locals.theme = theme;

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('data-theme=""', `data-theme="${theme}"`)
	});
};
