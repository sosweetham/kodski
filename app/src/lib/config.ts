import { dev } from '$app/environment';

export const title = "Ham's Hub";
export const description = 'A site by a platform & backend engineer who also happens to be a founder.';
/**
 * The one address search engines, feeds and agents get, whichever domain a page was opened on (kodski.com,
 * sosweetham.com). Links inside the site are relative, so a visitor stays on the domain they came by.
 */
export const url = dev ? 'http://localhost:5173' : 'https://www.kodski.com';
/** the feed ids posts went out with first: never change these, or every reader shows every post again */
export const feedIdBase = 'https://kodski.com';

export const person = {
	name: 'Soham Jaiswal',
	/** GitHub, the current one first */
	handles: ['sosweetham', 'sohamjaiswal'],
	orcid: 'https://orcid.org/0000-0002-7870-6367'
};

/** Theme palettes (colours live in src/lib/themes.css). */
export const themes = [
	{ type: 'skeleton', name: 'Skeleton', icon: '💀' },
	{ type: 'wintry', name: 'Wintry', icon: '🌨️' },
	{ type: 'modern', name: 'Modern', icon: '🤖' },
	{ type: 'rocket', name: 'Rocket', icon: '🚀' },
	{ type: 'seafoam', name: 'Seafoam', icon: '🧜‍♀️' },
	{ type: 'vintage', name: 'Vintage', icon: '📺' },
	{ type: 'sahara', name: 'Sahara', icon: '🏜️' },
	{ type: 'hamlindigo', name: 'Hamlindigo', icon: '👔' },
	{ type: 'gold-nouveau', name: 'Gold Nouveau', icon: '💫' },
	{ type: 'crimson', name: 'Crimson', icon: '⭕' }
] as const;

export type ThemeName = (typeof themes)[number]['type'];
export const defaultTheme: ThemeName = 'skeleton';
export const isTheme = (value: unknown): value is ThemeName =>
	typeof value === 'string' && themes.some((t) => t.type === value);
