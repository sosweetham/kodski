import { docsProjects } from '$lib/docs';
import { getDocs } from '$lib/server/docs';

export const load = () => ({
	projects: docsProjects.map((project) => ({ ...project, pages: getDocs(project.slug) }))
});
