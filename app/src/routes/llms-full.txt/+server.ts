import { llmsFullTxt } from '$lib/server/site-text';

export const prerender = true;

export const GET = () =>
	new Response(llmsFullTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
