import type { PageLoad } from './$types';
// a static import, so the cards' CSS is linked in the first HTML and not fetched after the JS
import Stuff from '../../posts/stuff.svx';

export const load: PageLoad = () => ({ content: Stuff });
