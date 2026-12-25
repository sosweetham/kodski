/**
 * The Svelte components a post may use, sorted by what a reader without the site can get of them.
 * Shared by the build (svelte.config.js gives every demo an address) and the text versions of the posts
 * (the feed and the Markdown files link to that address).
 */

/** these come through as words, a picture or a link; anything else is something only the site can run */
export const plainParts = [
	'Video',
	'IdShot',
	'ShotFrame',
	'CrateCard',
	'UpMerged',
	'LifeFigure',
	'Phones'
];

/** the same screen on both phones, for <Phones>: /images/docs/<project>/<shot>-ios.webp and -android.webp */
export const phonePictures = (project: string, shot: string, alt: string, only?: string) =>
	[
		{ id: 'ios', label: 'iOS' },
		{ id: 'android', label: 'Android' }
	]
		.filter(({ id }) => !only || only === id)
		.map(({ id, label }) => ({
			id,
			label,
			src: `/images/docs/${project}/${shot}-${id}.webp`,
			alt: `${label}: ${alt}`
		}));

/** what to call a part that only the site can show, when it is not a demo to play with */
export const partNames: Record<string, string> = {
	Pace: 'chart',
	Pulse: 'chart',
	Handover: 'card'
};

/** RtReproject → 'rt-reproject': where the part sits on the post's page */
export const partId = (name: string) => name.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase();
