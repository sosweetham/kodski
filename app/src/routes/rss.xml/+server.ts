import { coverOf, tagsOf, utcDate } from '$lib/blog';
import * as config from '$lib/config';
import type { Post } from '$lib/types';

const esc = (text: string) =>
	String(text ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');

const mime = (src: string) =>
	src.endsWith('.webp') ? 'image/webp' : src.endsWith('.png') ? 'image/png' : 'image/jpeg';

export async function GET({ fetch }) {
	const response = await fetch('api/v1/posts');
	const posts: Post[] = await response.json();

	const headers = { 'Content-Type': 'application/xml' };

	const item = (post: Post) => {
		const cover = coverOf(post);
		return `
						<item>
							<title>${esc(post.title)}</title>
							<description>${esc(post.description)}</description>
							<link>${config.url}/blog/${post.slug}</link>
							<guid isPermaLink="true">${config.url}/blog/${post.slug}</guid>
							<pubDate>${utcDate(post.date).toUTCString()}</pubDate>
							${[post.kind, ...tagsOf(post)].map((c) => `<category>${esc(c)}</category>`).join('')}
							${cover ? `<enclosure url="${esc(config.url + cover.src)}" type="${mime(cover.src)}" length="0"/>` : ''}
						</item>
					`;
	};

	const xml = `
		<rss xmlns:atom="http://www.w3.org/2005/Atom" version="2.0">
			<channel>
				<title>${esc(config.title)}</title>
				<description>${esc(config.description)}</description>
				<link>${config.url}</link>
				<atom:link href="${config.url}/rss.xml" rel="self" type="application/rss+xml"/>
				${posts.map(item).join('')}
			</channel>
		</rss>
	`.trim();

	return new Response(xml, { headers });
}
