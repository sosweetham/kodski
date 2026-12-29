import type { PageLoad } from './$types';
import Kept from '../../../kept/new-programming-jargon.svx';

export const load: PageLoad = () => ({ content: Kept });
