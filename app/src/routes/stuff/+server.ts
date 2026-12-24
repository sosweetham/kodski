import { redirect, type RequestHandler } from '@sveltejs/kit';

/** The Stuff page is gone: its projects are told in order on the journey. Old links land there. */
export const GET: RequestHandler = () => redirect(308, '/journey');
