import { redirect, type RequestHandler } from '@sveltejs/kit';

/** The Stuff page is gone: the short list is the showcase, the whole story the journey. Old links land on the first. */
export const GET: RequestHandler = () => redirect(308, '/showcase');
