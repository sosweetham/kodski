import autoAdapter from '@sveltejs/adapter-auto';
import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { mdsvexOptions } from './mdsvex.config.js';
import { configDotenv } from 'dotenv';
configDotenv({ quiet: true });

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.svx'],
	preprocess: [
		vitePreprocess(),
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
