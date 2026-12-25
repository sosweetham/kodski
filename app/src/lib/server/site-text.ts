/** The site in Markdown, for agents: /llms.txt is the map, /llms-full.txt the whole thing. */
import { isoDate, kindInfo, kinds, longDate, tagsOf } from '$lib/blog';
import * as config from '$lib/config';
import { contact } from '$lib/contact';
import { docsHref, docsProjects, type DocsProject } from '$lib/docs';
import {
	chapters,
	crates,
	fixes,
	funFact,
	handover,
	hunt,
	life,
	now,
	type Fix,
	type Item
} from '$lib/journey/data';
import type { Post } from '$lib/types';
import { getDocs } from './docs';
import { docMarkdown, postMarkdown } from './post-text';
import { getPosts, prose, sourceOf } from './posts';

const abs = (path: string) => (path.startsWith('/') ? config.url + path : path);
const link = (label: string, href: string) => `[${label}](${abs(href)})`;

const intro = `# Kodski

> The portfolio and blog of ${config.person.name} ("Ham"), a platform and backend engineer and founder based in India: what got built since 2020, and how. On GitHub as ${config.person.handles.map((h) => link(`@${h}`, `https://github.com/${h}`)).join(' and, earlier, ')}.`;

const facts = () => `${now.lines.slice(0, 3).join(' ')}

- Work: Rust, TypeScript, Svelte, Tauri, Godot. Developer tools, identity, VR streaming, payments.
- Member of the Tauri working group. Founder of ${link('WhiffTech', 'https://whifftech.com')}.
- Languages: Hindi, English, Punjabi, Japanese (N5), French (A2).`;

/** the projects of the showcase page, section by section */
const showcase = () => {
	const source = prose(sourceOf('showcase'));
	return source
		.split(/^## /m)
		.slice(1)
		.map((section) => {
			const title = section.slice(0, section.indexOf('\n')).trim();
			const rows = [...section.matchAll(/<Project\b([^>]*)>([\s\S]*?)<\/Project>/g)].map(
				([, tag, body]) => {
					const a = Object.fromEntries(
						[...tag.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]])
					);
					const line = body.replace(/ ?:[\w$-]+:/g, '').trim();
					const href =
						a.github ?? a.site ?? a.href ?? (a.post ? `/blog/${a.post}.md` : '/showcase');
					const post = a.post ? ` ${link('Write-up', `/blog/${a.post}.md`)}.` : '';
					const docs = a.docs ? ` ${link('Docs', a.docs)}.` : '';
					return `- ${link(a.name, href)} (${a.year}): ${line}${post}${docs}`;
				}
			);
			return rows.length ? `### ${title}\n\n${rows.join('\n')}` : '';
		})
		.filter(Boolean)
		.join('\n\n');
};

const postLine = (post: Post) =>
	`- ${link(post.title, `/blog/${post.slug}.md`)} (${isoDate(post.date)}): ${post.description}`;

/** the pages of a project's docs, as links to their Markdown */
const docLines = (project: DocsProject) =>
	getDocs(project.slug)
		.map(
			(doc) => `- ${link(doc.title, `${docsHref(project.slug, doc.slug)}.md`)}: ${doc.description}`
		)
		.join('\n');

const contactText = () => `- Email: ${contact.email}
${contact.links.map((l) => `- ${link(l.label, l.href)}`).join('\n')}
- Discord username: ${contact.discord.name}. ${contact.discord.note}`;

export const llmsTxt = () => {
	const posts = getPosts();
	return `${intro}

${facts()}

Every post and every page of the docs is also plain Markdown at the same address with \`.md\` on the end. Everything in one file: ${link('llms-full.txt', '/llms-full.txt')}.

## Pages

- ${link('Showcase', '/showcase')}: the short list of projects, and what each one taught
- ${link('Journey', '/journey')}: everything since 2020, year by year
- ${link('Docs', '/docs')}: how to use the published projects
- ${link('Blog', '/blog')}: ${posts.length} posts, most with an interactive demo
- ${link('Achievements', '/achievements')} and ${link('Publications', '/publications')}: from ${link('ORCID', config.person.orcid)}
- ${link('About', '/about')}: languages, drawings, games, books and shows
- ${link('Contact', '/contact')}: how to get in touch

## Projects

${showcase()}

## Docs

${docsProjects.map((p) => `### ${p.name} ${p.version}\n\n${p.line}\n\n${docLines(p)}`).join('\n\n')}

## Posts

${kinds
	.map((kind) => {
		const rows = posts.filter((post) => post.kind === kind).map(postLine);
		return rows.length
			? `### ${kindInfo[kind].plural.replace(/^./, (c) => c.toUpperCase())}\n\n${rows.join('\n')}`
			: '';
	})
	.filter(Boolean)
	.join('\n\n')}

## Contact

${contactText()}

## Optional

- ${link('RSS feed', '/rss.xml')}: every post in full
- ${link('Sitemap', '/sitemap.xml')}
`;
};

// ---------- the journey, as text ----------

const fixLine = (f: Fix) =>
	`- ${f.when}: ${link(`${f.repo} #${f.pr}`, f.href)}, merged. ${f.pr === hunt.fix.pr ? hunt.headline : (f.what ?? f.title)}`;

const itemLines = (item: Item): string[] => {
	switch (item.kind) {
		case 'card': {
			const head = `${item.when ? `${item.when}: ` : ''}${item.href ? link(item.title, item.href) : item.title}`;
			const rest = [item.line, item.then].filter(Boolean).join(' ');
			const chips = item.chips?.length ? ` (${item.chips.join(', ')})` : '';
			return [`- ${head}${chips}${rest ? `. ${rest}` : ''}`];
		}
		case 'handover':
			return [`- ${handover.lines.join(' ')} The commits moved from @sohamjaiswal to @sosweetham.`];
		case 'fix': {
			const fix = [hunt.fix, ...fixes].find((f) => f.pr === item.pr);
			return fix ? [fixLine(fix)] : [];
		}
		case 'crate':
		case 'crates':
			return (item.kind === 'crate' ? [item.name] : item.names).flatMap((name) => {
				const c = crates.find((crate) => crate.name === name);
				if (!c) return [];
				const owner = c.owner ? ` Property of ${c.owner}.` : '';
				return [
					`- ${c.when}: published ${link(c.name, `https://crates.io/crates/${c.name}`)}. ${c.does}.${owner}`
				];
			});
		case 'life':
			return life.steps.map((s) => `- ${s.when}: ${s.title}. ${s.line}`);
		case 'fact':
			return [`- ${funFact.label}: ${funFact.line}`];
		case 'pace':
			return [];
	}
};

const journey = () =>
	chapters
		.map((c) =>
			[`### ${c.year}: ${c.title}`, c.line, c.items.flatMap(itemLines).join('\n')]
				.filter(Boolean)
				.join('\n\n')
		)
		.join('\n\n');

/** a post on its own: where it lives, when, then the words */
export const postFile = (post: Post) => `# ${post.title}

> ${post.description}

${longDate(post.date)}${post.written ? ` (written ${longDate(post.written)})` : ''}. By ${config.person.name}. Tags: ${[post.kind, ...tagsOf(post)].join(', ')}.
Page: ${config.url}/blog/${post.slug}${post.repo ? `\nAbout: ${post.repo}` : ''}

${postMarkdown(post.slug)}
`;

/** a page of the docs on its own; the first page also lists the others */
export const docFile = (project: DocsProject, page: string) => {
	const doc = getDocs(project.slug).find(({ slug }) => slug === page)!;
	return `# ${page ? `${doc.title} (${project.name})` : project.name}

> ${doc.description}

Version ${project.version}. ${project.links.map((l) => link(l.label, l.href)).join(', ')}.
Page: ${config.url}${docsHref(project.slug, page)}

${docMarkdown(project.slug, page)}
${page ? '' : `\n## Every page\n\n${docLines(project)}\n`}`;
};

export const markdownFile = (text: string) =>
	new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });

export const llmsFullTxt = () => `${intro}

${facts()}

## Projects

${showcase()}

## Journey

${journey()}

## Contact

${contactText()}

---

${docsProjects.flatMap((p) => getDocs(p.slug).map((doc) => docFile(p, doc.slug))).join('\n---\n\n')}
---

${getPosts().map(postFile).join('\n---\n\n')}`;
