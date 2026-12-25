import { getPosts } from '$lib/server/posts';
import { json, type RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = () => json(getPosts());
