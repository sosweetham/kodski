/**
 * The posts and docs for readers that are not a browser: Markdown for agents, HTML for the feed. Only words, code,
 * links and pictures come through. A demo cannot, so it becomes a link to its spot on the page.
 *
 * A page with something in it that this file does not know fails the build, so a tag never leaks into a feed.
 */
import * as config from '$lib/config';
import { emojisMap } from '$lib/emojis';
import { crates, eraSplit, fixes, full, hunt, pace, shot } from '$lib/journey/data';
import { partId, partNames, phonePictures, plainParts } from '$lib/post-parts';
import { compile } from 'mdsvex';
import { docsHref } from '$lib/docs';
import { docSource } from './docs';
import { prose, sourceOf } from './posts';

export const esc = (text: string) =>
	String(text ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');

const abs = (path: string) => (path.startsWith('/') ? config.url + path : path);

/** the few numbers a post takes from the journey data */
const values: Record<string, string> = {
	'full(eraSplit.hand.total)': full(eraSplit.hand.total),
	'full(eraSplit.agents.total)': full(eraSplit.agents.total),
	'pace.hand.perMonth': String(pace.hand.perMonth),
	'pace.agents.perMonth': String(pace.agents.perMonth)
};

const attributes = (tag: string) =>
	Object.fromEntries(
		[...tag.matchAll(/([\w-]+)=(?:"([^"]*)"|\{([^}]*)\})/g)].map((m) => [m[1], m[2] ?? m[3]])
	) as Record<string, string>;

const picture = (src: string, alt: string, caption = '') =>
	`![${alt}](${src})${caption ? `\n\n*${caption}*` : ''}`;

/** one component, as Markdown */
const part = (name: string, tag: string, page: string) => {
	const a = attributes(tag);
	switch (name) {
		case 'LifeFigure':
			return '';
		case 'Video':
			return `[![${a.title}](${a.poster})](https://youtu.be/${a.id})\n\n[Watch it on YouTube: ${a.title}](https://youtu.be/${a.id})`;
		case 'IdShot':
		case 'ShotFrame': {
			const s = shot(a.slug);
			if (!s) throw new Error(`${page}: no picture called ${a.slug}`);
			return picture(s.src, s.alt, a.caption);
		}
		case 'Phones':
			return phonePictures(a.of, a.shot, a.alt, a.only)
				.map(({ src, alt }) => picture(src, alt))
				.concat(a.caption ? `*${a.caption}*` : [])
				.join('\n\n');
		case 'CrateCard': {
			const c = crates.find((crate) => crate.name === a.name);
			if (!c) throw new Error(`${page}: no crate called ${a.name}`);
			return `[${c.name} on crates.io](https://crates.io/crates/${c.name}): ${c.does}, ${full(c.downloads)} downloads.`;
		}
		case 'UpMerged': {
			const fix = [hunt.fix, ...fixes].find((f) => f.pr === Number(a.pr));
			if (!fix) throw new Error(`${page}: no pull request ${a.pr}`);
			return `Merged on ${a.day || fix.when}: [${fix.repo} #${fix.pr}](${fix.href}).`;
		}
		default:
			return `▶ [See the ${partNames[name] ?? 'interactive demo'} on the site](${page}#${partId(name)})`;
	}
};

/** runs `edit` on the words only: code blocks and inline code stay as they are */
const outsideCode = (markdown: string, edit: (text: string) => string) =>
	markdown
		.split(/(^```[\s\S]*?^```$|`[^`\n]+`)/m)
		.map((piece, i) => (i % 2 ? piece : edit(piece)))
		.join('');

/** a stable "random" emote: the feed must not change every time it is built */
const pickFor = (slug: string) => {
	const all = Object.values(emojisMap);
	return all[[...slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % all.length];
};

type Page = { slug: string; address: string; source: string };

const postPage = (slug: string): Page => ({
	slug,
	address: `${config.url}/blog/${slug}`,
	source: sourceOf(slug)
});

const convert = ({ slug, address, source }: Page, emotes: 'pictures' | 'none') => {
	const known = new Set(plainParts);
	const text = outsideCode(prose(source), (piece) => {
		let out = piece
			.replace(/<\/?(?:div|small)\b[^>]*>/g, '')
			.replace(/<\/([A-Z]\w*)>/g, '')
			.replace(
				/^[ \t]*<([A-Z]\w*)\b[^>]*>/gm,
				(tag, name: string) => `\n${part(name, tag, address)}\n`
			)
			.replace(/\{([^}]+)\}/g, (all, key: string) => values[key.trim()] ?? all)
			.replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${abs(path)})`)
			.replace(/:smile:/g, '😄');
		const left = out.match(/<\/?[A-Za-z][^>]*>|\{[^}]*\}/);
		if (left)
			throw new Error(`${slug}: ${left[0]} has no text version (see ${[...known].join(', ')})`);
		out = out.replace(/ ?:(\$random\$|[\w-]+):/g, (all, name: string) => {
			const src = name === '$random$' ? pickFor(slug) : emojisMap[name as keyof typeof emojisMap];
			if (!src) return all;
			return emotes === 'none'
				? ''
				: `${all.startsWith(' ') ? ' ' : ''}<img src="${abs(src)}" alt="" width="20" height="20" />`;
		});
		return out;
	});
	return text
		.replace(/^[ \t]+$/gm, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
};

/** a post as Markdown, without the emotes */
export const postMarkdown = (slug: string) => convert(postPage(slug), 'none');

/** a page of the docs as Markdown */
export const docMarkdown = (project: string, page: string) =>
	convert(
		{
			slug: `${project}/${page || 'index'}`,
			address: config.url + docsHref(project, page),
			source: docSource(project, page)
		},
		'none'
	);

/** a post as plain HTML with full addresses, for feed readers */
export const postHtml = async (slug: string) => {
	const result = await compile(convert(postPage(slug), 'pictures'), {
		highlight: {
			highlighter: (code: string, lang: string | null | undefined) =>
				`<pre><code${lang ? ` class="language-${lang}"` : ''}>${esc(code)}</code></pre>`
		}
	});
	return (result?.code ?? '').trim();
};
