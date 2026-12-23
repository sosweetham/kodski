import type { LayoutLoad } from './$types';

export const load: LayoutLoad = ({ url, data }) => ({ ...data, url: url.pathname });
