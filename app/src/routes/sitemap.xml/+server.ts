import { isoDate } from '$lib/blog';
import * as config from '$lib/config';
import { docsHref, docsProjects } from '$lib/docs';
import { getDocs } from '$lib/server/docs';
import { getPosts } from '$lib/server/posts';

export const prerender = true;

const pages = [
	'',
	'/showcase',
	'/journey',
	'/docs',
	'/blog',
	'/about',
	'/about/new-programming-jargon',
	'/achievements',
	'/publications',
	'/contact'
];

export const GET = () => {
	const urls = [
		...pages.map((path) => `<url><loc>${config.url}${path || '/'}</loc></url>`),
		...docsProjects.flatMap(({ slug }) =>
			getDocs(slug).map((doc) => `<url><loc>${config.url}${docsHref(slug, doc.slug)}</loc></url>`)
		),
		...getPosts().map(
			(post) =>
				`<url><loc>${config.url}/blog/${post.slug}</loc><lastmod>${isoDate(post.written ?? post.date)}</lastmod></url>`
		)
	];
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
};
