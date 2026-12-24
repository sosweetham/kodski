/** What the blog list, the post page, the posts API and the feed agree on: kinds, dates and eras. */
import type { Post, PostKind, PostMeta } from './types';
import { shots, type Shot } from './journey/shots';

/** the order of the filter chips */
export const kinds: PostKind[] = ['project', 'upstream', 'internals', 'craft', 'life'];

/** `color` is the theme token a kind is tinted with */
export const kindInfo: Record<PostKind, { label: string; plural: string; color: string }> = {
	project: { label: 'project', plural: 'projects', color: 'var(--secondary)' },
	upstream: { label: 'upstream', plural: 'upstream', color: 'var(--tertiary)' },
	internals: { label: 'internals', plural: 'internals', color: 'var(--primary)' },
	craft: { label: 'craft', plural: 'craft', color: 'var(--muted-foreground)' },
	life: { label: 'life', plural: 'life', color: 'var(--destructive)' }
};

export const isKind = (value: unknown): value is PostKind =>
	typeof value === 'string' && (kinds as string[]).includes(value);

/** the kind of a post: the first category when it names one, 'internals' otherwise */
export const kindOf = (post: Pick<PostMeta, 'categories'>): PostKind => {
	const first = post.categories?.[0]?.toLowerCase();
	return isKind(first) ? first : 'internals';
};

/** the tech tags: the categories without the kind */
export const tagsOf = (post: Pick<PostMeta, 'categories'>): string[] => {
	const categories = post.categories ?? [];
	return isKind(categories[0]?.toLowerCase()) ? categories.slice(1) : categories;
};

/** Posts that are really pages of the site: slug → where they live. They stay out of the blog. */
export const pages: Record<string, string> = { landing: '/', showcase: '/showcase', stuff: '/showcase', about: '/about' };

// ---------- dates ('YYYY-M-D', read by hand: Safari will not parse it and V8 reads it in local time) ----------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];

export const dateParts = (date: string) => {
	const [y = 1970, m = 1, d = 1] = String(date)
		.split(/[-T ]/)
		.map((n) => parseInt(n, 10) || undefined);
	return { y, m: Math.min(Math.max(m, 1), 12), d };
};
/** sortable number: 20230916 */
export const dateKey = (date: string) => {
	const { y, m, d } = dateParts(date);
	return y * 10000 + m * 100 + d;
};
/** '2023-09-16', for <time datetime> */
export const isoDate = (date: string) => {
	const { y, m, d } = dateParts(date);
	return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};
/** '16 September 2023' */
export const longDate = (date: string) => {
	const { y, m, d } = dateParts(date);
	return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
};
/** 'September 2023' */
export const monthYear = (date: string) => {
	const { y, m } = dateParts(date);
	return `${MONTHS_LONG[m - 1]} ${y}`;
};
/** '16 Sep 2023' */
export const shortDate = (date: string) => {
	const { y, m, d } = dateParts(date);
	return `${d} ${MONTHS[m - 1]} ${y}`;
};
/** 'Sep 16' */
export const shortDay = (date: string) => {
	const { m, d } = dateParts(date);
	return `${MONTHS[m - 1]} ${String(d).padStart(2, '0')}`;
};
/** midnight UTC of that day, for feeds */
export const utcDate = (date: string) => {
	const { y, m, d } = dateParts(date);
	return new Date(Date.UTC(y, m - 1, d));
};

export const byNewest = (a: Pick<Post, 'date'>, b: Pick<Post, 'date'>) =>
	dateKey(b.date) - dateKey(a.date);

// ---------- eras (the same two as on /journey) ----------

/** from December 2025 on, agents do most of the typing */
export const agentsFrom = 20251201;
export const eraOf = (post: Pick<Post, 'date'>) =>
	dateKey(post.date) >= agentsFrom ? 'agents' : 'hand';

// ---------- covers and links ----------

export const coverOf = (post: Pick<PostMeta, 'cover'>): Shot | undefined =>
	post.cover ? shots.find((s) => s.slug === post.cover) : undefined;

/** what the button to `repo` says */
export const repoLabel = (url: string) => {
	try {
		const { hostname, pathname } = new URL(url);
		if (hostname !== 'github.com') return 'Site';
		return /\/pull\/\d+/.test(pathname) ? 'Pull request' : 'Repo';
	} catch {
		return 'Site';
	}
};
