import autoAdapter from '@sveltejs/adapter-auto';
import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { mdsvexOptions } from './mdsvex.config.js';
import { configDotenv } from 'dotenv';
import { basename } from 'node:path';
import { partId, plainParts } from './src/lib/post-parts.ts';
configDotenv({ quiet: true });

/** posts that are really pages, see $lib/blog */
const pages = { landing: 1, showcase: 1, stuff: 1, about: 1 };

/** @param {string} source */
const anchorDemos = (source) =>
	source
		.split(/(^```[\s\S]*?^```$)/m)
		.map((piece, i) =>
			i % 2
				? piece
				: piece.replace(/^[ \t]*<([A-Z]\w*)\b/gm, (tag, name) =>
						plainParts.includes(name) ? tag : `<div id="${partId(name)}" class="scroll-mt-24"></div>${tag}`
					)
		)
		.join('');

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.svx'],
	preprocess: [
		vitePreprocess(),
		{
			// every demo in a post gets an address (#rt-reproject), for the feed and the Markdown to link to
			name: 'svx-demo-anchors',
			markup: ({ content, filename }) =>
				filename?.endsWith('.svx') && !(basename(filename, '.svx') in pages)
					? { code: anchorDemos(content) }
					: undefined
		},
		mdsvex(mdsvexOptions),
		{
			// mdsvex 0.12 still emits the Svelte 4 `<script context="module">`
			name: 'svx-script-module',
			markup: ({ content, filename }) =>
				filename?.endsWith('.svx')
					? { code: content.replace('<script context="module">', '<script module>') }
					: undefined
		}
	],
	kit: {
		// NOT_VERCEL=1 builds a Node server (docker / index.js), VERCEL is set by Vercel itself.
		adapter: process.env.NOT_VERCEL
			? nodeAdapter({
					out: 'build',
					precompress: { brotli: true, gzip: true }
				})
			: process.env.VERCEL
				? vercelAdapter({ runtime: 'nodejs24.x' })
				: autoAdapter()
	}
};
export default config;
