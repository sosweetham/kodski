import { llmsTxt } from '$lib/server/site-text';

export const prerender = true;

export const GET = () =>
	new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
