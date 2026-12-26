import page from './page.html?raw';

/**
 * My 2022 portfolio (github.com/sohamjaiswal/pp), served as it was: a React app of its own that
 * shares nothing with this site. Its script is /static/old-portfolio/bundle.js; to rebuild it, in pp:
 *   npx webpack --mode production --output-public-path /old-portfolio/
 * It has two pages, the portfolio and its own 404 for every other path.
 */
export const GET = ({ params }) =>
	new Response(page, {
		status: params.path ? 404 : 200,
		headers: { 'Content-Type': 'text/html; charset=utf-8' }
	});
