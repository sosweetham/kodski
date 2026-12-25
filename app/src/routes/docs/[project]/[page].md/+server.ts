import { docsProjects, findProject } from '$lib/docs';
import { getDocs } from '$lib/server/docs';
import { docFile, markdownFile } from '$lib/server/site-text';
import { error } from '@sveltejs/kit';

export const prerender = true;

export const entries = () =>
	docsProjects.flatMap(({ slug: project }) =>
		getDocs(project)
			.filter(({ slug }) => slug)
			.map(({ slug: page }) => ({ project, page }))
	);

/** a page as plain Markdown: /docs/<project>/<page>.md */
export const GET = ({ params }) => {
	const project = findProject(params.project);
	if (!project || !getDocs(project.slug).some(({ slug }) => slug && slug === params.page))
		error(404, `Could not find ${params.page} in these docs`);
	return markdownFile(docFile(project, params.page));
};
