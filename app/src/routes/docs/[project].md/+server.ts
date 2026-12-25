import { docsProjects, findProject } from '$lib/docs';
import { docFile, markdownFile } from '$lib/server/site-text';
import { error } from '@sveltejs/kit';

export const prerender = true;

export const entries = () => docsProjects.map(({ slug }) => ({ project: slug }));

/** the project's first page as plain Markdown, with the list of the others: /docs/<project>.md */
export const GET = ({ params }) => {
	const project = findProject(params.project);
	if (!project) error(404, `Could not find docs for ${params.project}`);
	return markdownFile(docFile(project, ''));
};
