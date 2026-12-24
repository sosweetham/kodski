/** What a post is about: the first entry of `categories` in its frontmatter. */
export type PostKind = 'internals' | 'project' | 'upstream' | 'life' | 'craft';

/** The frontmatter of a post in src/posts/*.svx. */
export type PostMeta = {
	title: string;
	description: string;
	/** 'YYYY-M-D': the day the thing shipped */
	date: string;
	/** 'YYYY-M-D': the day the post was written, when it tells the story in hindsight. Never used for ordering. */
	written?: string;
	/** the kind first, then one to three tech tags */
	categories: string[];
	published: boolean;
	readingTime?: string;
	/** a screenshot slug from $lib/journey/shots.ts */
	cover?: string;
	/** the public repo, pull request or site the post is about */
	repo?: string;
};

/** A post as /api/v1/posts lists it. */
export type Post = PostMeta & {
	slug: string;
	/** categories[0] when it names a kind, 'internals' otherwise */
	kind: PostKind;
};

export type Contributions = Array<{
	count: number;
	day: string;
	date: string;
	level: number;
} | null>[];
