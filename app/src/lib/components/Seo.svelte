<script lang="ts">
	/**
	 * What search engines, link previews and agents read about a page. The address is always the main
	 * domain's, so the same page opened on another domain counts as one page, not a copy.
	 */
	import { page } from '$app/state';
	import * as config from '$lib/config';
	import { contact } from '$lib/contact';
	import type { Snippet } from 'svelte';

	let {
		title,
		description,
		image,
		imageAlt = '',
		type = 'website',
		data,
		children
	}: {
		/** without the site name; none on the home page */
		title?: string;
		description: string;
		/** a path on this site */
		image?: string;
		imageAlt?: string;
		type?: 'website' | 'article';
		/** what the page is, as schema.org data; the person is always there beside it */
		data?: Record<string, unknown>;
		children?: Snippet;
	} = $props();

	// read once: the address changes a moment before the page does
	const address = config.url + page.url.pathname;
	const me = `${config.url}/#me`;

	const graph = $derived({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Person',
				'@id': me,
				name: config.person.name,
				alternateName: ['Ham', ...config.person.handles],
				url: config.url,
				email: contact.email,
				jobTitle: 'Platform & Backend Engineer',
				sameAs: [
					...config.person.handles.map((handle) => `https://github.com/${handle}`),
					...contact.links.filter((l) => /linkedin|x\.com/.test(l.href)).map((l) => l.href),
					config.person.orcid,
					'https://crates.io/users/sosweetham',
					'https://www.npmjs.com/~sosweetham'
				]
			},
			{
				'@type': 'WebSite',
				'@id': `${config.url}/#site`,
				url: config.url,
				name: 'Kodski',
				alternateName: config.title,
				description: config.description,
				publisher: { '@id': me }
			},
			...(data ? [{ url: address, author: { '@id': me }, ...data }] : [])
		]
	});
	// a "<" in the data must not be able to close the script tag
	const json = $derived(JSON.stringify(graph).replace(/</g, '\\u003c'));
</script>

<svelte:head>
	<title>{title ? `${title} | Kodski` : 'Kodski'}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={address} />
	<meta property="og:site_name" content="Kodski" />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title ?? config.title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={address} />
	{#if image}
		<meta property="og:image" content="{config.url}{image}" />
		<meta property="og:image:alt" content={imageAlt} />
	{/if}
	<meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
	{@render children?.()}
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<script type="application/ld+json">${json}</` + 'script>'}
</svelte:head>
