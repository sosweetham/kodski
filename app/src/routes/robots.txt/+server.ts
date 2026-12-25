import * as config from '$lib/config';

export const prerender = true;

export const GET = () =>
	new Response(
		`# Everyone is welcome, agents too. Start at ${config.url}/llms.txt
User-agent: *
Allow: /

Sitemap: ${config.url}/sitemap.xml
`,
		{ headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
	);
