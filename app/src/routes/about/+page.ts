import type { PageLoad } from './$types';
// a static import, so the sections' CSS is linked in the first HTML and not fetched after the JS
import About from '../../posts/about.svx';

export const load: PageLoad = () => ({ content: About });
