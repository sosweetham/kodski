import { findProject } from '$lib/docs';
import { getDocs } from '$lib/server/docs';
import { error } from '@sveltejs/kit';

export const load = ({ params }) => {
	const project = findProject(params.project);
	if (!project) error(404, `Could not find docs for ${params.project}`);
	return { project, pages: getDocs(project.slug) };
};
