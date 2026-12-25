import { statSync } from 'node:fs';
import { coverOf, tagsOf, utcDate } from '$lib/blog';
import * as config from '$lib/config';
import { esc, postHtml } from '$lib/server/post-text';
import { getPosts } from '$lib/server/posts';
import type { Post } from '$lib/types';

/** written once, at build time: a post only changes with a deploy */
export const prerender = true;

const mime = (src: string) =>
	src.endsWith('.webp') ? 'image/webp' : src.endsWith('.png') ? 'image/png' : 'image/jpeg';

const cdata = (html: string) => `<![CDATA[${html.replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`;

const item = async (post: Post) => {
	const cover = coverOf(post);
	const link = `${config.url}/blog/${post.slug}`;
	const body = await postHtml(post.slug);
	// the cover opens the post, unless the post shows that picture itself
	const picture =
		cover && !body.includes(cover.src)
			? `<p><img src="${esc(config.url + cover.src)}" alt="${esc(cover.alt)}" /></p>\n`
			: '';
	return `<item>
<title>${esc(post.title)}</title>
<link>${link}</link>
<guid isPermaLink="true">${config.feedIdBase}/blog/${post.slug}</guid>
<pubDate>${utcDate(post.date).toUTCString()}</pubDate>
<dc:creator>${esc(config.person.name)}</dc:creator>
${[post.kind, ...tagsOf(post)].map((c) => `<category>${esc(c)}</category>`).join('')}
<description>${esc(post.description)}</description>
<content:encoded>${cdata(`${picture}${body}\n<p><a href="${link}">Read it on the site</a></p>`)}</content:encoded>
${cover ? `<enclosure url="${esc(config.url + cover.src)}" type="${mime(cover.src)}" length="${statSync(`static${cover.src}`).size}"/>` : ''}
</item>`;
};

export async function GET() {
	const items = await Promise.all(getPosts().map(item));
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/css" href="/rss.css"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>${esc(config.title)}</title>
<description>${esc(config.description)}</description>
<link>${config.url}</link>
<language>en</language>
<atom:link href="${config.url}/rss.xml" rel="self" type="application/rss+xml"/>
<image><url>${config.url}/favicon.png</url><title>${esc(config.title)}</title><link>${config.url}</link></image>
${items.join('\n')}
</channel>
</rss>
`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
}
