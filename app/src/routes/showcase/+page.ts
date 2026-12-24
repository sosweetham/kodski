import type { PageLoad } from './$types';
// a static import, so the cards' CSS is linked in the first HTML and not fetched after the JS
import Showcase from '../../posts/showcase.svx';

export const load: PageLoad = () => ({ content: Showcase });
