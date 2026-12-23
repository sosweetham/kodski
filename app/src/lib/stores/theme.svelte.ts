import { browser } from '$app/environment';
import { defaultTheme, isTheme, type ThemeName } from '$lib/config';

/** The active palette (client side). The server renders it into <body data-theme>; SSR code can use page.data.theme. */
export const theme = $state<{ current: ThemeName }>({
	current: browser && isTheme(document.body.dataset.theme) ? document.body.dataset.theme : defaultTheme
});

/** Switch palette: updates <body data-theme> right away and stores the cookie via the API. */
export async function setTheme(name: string) {
	if (!isTheme(name)) return;
	theme.current = name;
	document.body.setAttribute('data-theme', name);
	const body = new FormData();
	body.set('theme', name);
	await fetch('/api/v1/setTheme', { method: 'POST', body }).catch(() => {});
}
