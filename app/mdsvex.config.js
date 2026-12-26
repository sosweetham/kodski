import { fileURLToPath } from 'node:url';
import { visit } from 'unist-util-visit';
import { h } from "hastscript";
import { findAndReplace } from "hast-util-find-and-replace";
import { emojisMap } from './src/lib/emojis/index.ts';

import remarkGfm from 'remark-gfm';
import remarkUnwrapImages from 'remark-unwrap-images';
import remarkMath from 'remark-math';
import remarkEmoji from 'remark-emoji';
import rehypeFormat from 'rehype-format';
import rehypeAccessibleEmojis from 'rehype-accessible-emojis';
import rehypeKatex from 'rehype-katex';
import { createHighlighter } from 'shiki';
import { transformerTwoslash } from '@shikijs/twoslash';

var __assign = (this && this.__assign) || function () {
	__assign = Object.assign || function(t) {
			for (var s, i = 1, n = arguments.length; i < n; i++) {
					s = arguments[i];
					for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
							t[p] = s[p];
			}
			return t;
	};
	return __assign.apply(this, arguments);
};


/** Serialise img properties to a raw HTML tag (for emojis inside raw HTML nodes). */
function imgHtml(properties) {
	const attributes = Object.entries(properties)
		.filter(([, value]) => value !== undefined)
		.map(([key, value]) => `${key === 'className' ? 'class' : key}="${Array.isArray(value) ? value.join(' ') : value}"`)
		.join(' ');
	return `<img ${attributes} />`;
}

var defaultOptions = {
	emojis: {},
	className: "emoji",
	ignore: "code",
};

var rehypeCustomEmoji = function (options) {
	var opts = __assign(__assign({}, defaultOptions), options);
	var replace_maps = {};
	var raw_maps = {};
	var emojiCodes = Object.keys(opts.emojis);
	Object.entries(opts.emojis).forEach(function (_a) {
			var emoji_code = _a[0], path = _a[1];
			var emoji = ":".concat(emoji_code, ":");
			var commonProperties = {
					src: path,
					className: opts.className,
					// decoration: an empty alt, so a screen reader does not read ":kekw:" mid-sentence
					alt: "",
					loading: "lazy",
					decoding: "async",
			};
			var inlineProperties = {...commonProperties, style: "display: inline; aspect-ratio: 1; width: 1.75em; margin: 0 0.2em"};
			// factories, not shared nodes: mdsvex mutates the hast it gets, and a node reused across
			// documents made the output depend on compile order (server/client hydration mismatch)
			// raw html rather than an element: the stringifier writes an empty alt as a bare `alt`, which Svelte reads as alt="true"
			replace_maps["\n".concat(emoji)] = function () { return { type: "raw", value: imgHtml(commonProperties) }; };
			replace_maps[emoji] = function () { return { type: "raw", value: imgHtml(inlineProperties) }; };
			raw_maps["\n".concat(emoji)] = imgHtml(commonProperties);
			raw_maps[emoji] = imgHtml(inlineProperties);
	});
	// :$random$: outputs a placeholder; client hydrates with random emoji on each load
	var placeholderStyle = "display: inline-block; width: 1.75em; aspect-ratio: 1; margin: 0 0.2em;";
	var randomPlaceholderHtml = '<span class="random-emoji" style="' + placeholderStyle + '"></span>';
	replace_maps[":$random$:"] = replace_maps["\n:$random$:"] = function () {
		return h("span", { className: ["random-emoji"], style: placeholderStyle });
	};
	return function (tree) {
			visit(tree, ["raw", "element", "text"], function (node) {
				switch (node.type) {
					case "raw":
						// replace :$random$: with placeholder; client hydrates with random emoji on load
						node.value = node.value.replace(/\n:\$random\$:/g, function () {
							return randomPlaceholderHtml;
						});
						node.value = node.value.replace(/:\$random\$:/g, function () {
							return randomPlaceholderHtml;
						});
						// replace emoji strings taking values from replace_maps
						node.value = node.value.replace(/(:[a-zA-Z0-9_+-]+:|\n:[a-zA-Z0-9_+-]+:)/g, function (match) {
							return raw_maps[match] || match;
						});
						break
					case "element":
						var _a;
						// Random emoji only in text bodies (p, span), not headings
						var textContainers = ["p", "span"];
						if (((_a = node.properties) === null || _a === void 0 ? void 0 : _a.dataEmoji) === undefined && !textContainers.includes(node.tagName)) {
							return;
						}
						findAndReplace(node, replace_maps, { ignore: opts.ignore });
						break
					case "text":
						break
				}
			});
	};
};

/** Headings in the docs get their address (#from-the-page) in the HTML, so a link to one works on arrival. */
const docsHeadingIds = () => (tree, file) => {
	if (!file?.filename?.includes('/src/docs/')) return;
	const used = new Set();
	visit(tree, 'element', (node) => {
		if (!/^h[2-4]$/.test(node.tagName)) return;
		let text = '';
		visit(node, 'text', (t) => { text += t.value; });
		// the same recipe as Toc.svelte, which keeps an id that is already there
		let id = text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || 'section';
		while (used.has(id)) id += '-';
		used.add(id);
		node.properties = { ...node.properties, id };
	});
};

// Code blocks: shiki with light + dark themes (switched in app.css via .dark). ```ts twoslash blocks also get
// TypeScript hover types (rendered at build time, shown with CSS on hover).
const shikiThemes = { light: 'material-theme-lighter', dark: 'monokai' };
const shikiLangs = ['ts', 'js', 'tsx', 'jsx', 'svelte', 'html', 'css', 'json', 'bash', 'shell', 'rust', 'go', 'python', 'toml', 'yaml', 'md', 'diff', 'verilog'];
const shiki = await createHighlighter({ themes: Object.values(shikiThemes), langs: shikiLangs });
const twoslash = transformerTwoslash({ explicitTrigger: true, throws: false });

/** Escape highlighted HTML for mdsvex's {@html `...`} wrapper (Svelte would read { } and ` otherwise). */
const escapeSvelte = (html) =>
	html.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

/** @param {string} code @param {string | undefined} lang @param {string | undefined} meta */
async function highlighter(code, lang, meta) {
	const language = lang && shiki.getLoadedLanguages().includes(lang) ? lang : 'text';
	const html = shiki.codeToHtml(code, {
		lang: language,
		themes: shikiThemes,
		defaultColor: false,
		meta: { __raw: meta ?? '' },
		transformers: [twoslash]
	});
	return `{@html \`${escapeSvelte(html)}\`}`;
}

/** @type {import('mdsvex').MdsvexOptions} */
export const mdsvexOptions = {
	extension: '.svx',
	layout: {
		_: fileURLToPath(new URL('./src/lib/layouts/mdsvex.svelte', import.meta.url))
	},
	layoutPropForwarding: 'runes',
	highlight: { highlighter },
	// remarkgfm, remarkmath, rehypekatex not working
	remarkPlugins: [remarkGfm, remarkMath, remarkUnwrapImages, remarkEmoji],
	rehypePlugins: [
		docsHeadingIds,
		rehypeKatex,
		[rehypeCustomEmoji, {
			emojis: emojisMap,
			className: 'custom-emoji'
		}],
		rehypeAccessibleEmojis,
		rehypeFormat
	]
};