/**
 * Everything the /journey page and the home teaser say or plot lives here.
 * The page is one list, `spine`: an era marker, then a chapter per year with its cards, in the order
 * things happened. To move, add or drop something on the page, edit that list; the crates, merged
 * fixes and the name-change copy it points at are further down this file.
 * Numbers come from contributions.json (GitHub contribution calendar, both accounts, snapshot below)
 * and repos.json (public repos I created, forks left out). Reword any copy in this file.
 */
import contributionsJson from './contributions.json';
import reposJson from './repos.json';
import { shots, type Shot } from './shots';

type YearRaw = { total: number; months: Record<string, number> };
const raw = contributionsJson as Record<string, Record<string, YearRaw>>;
const repos = reposJson as { repo: string; created: string; lang: string | null }[];

export const snapshot = '2026-12-23';

export const compact = (n: number) =>
	n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n);
export const full = (n: number) => n.toLocaleString('en-US');

// ---------- accounts ----------

export const accounts = [
	{ id: 'sohamjaiswal', since: 2016, note: 'the early years' },
	{ id: 'sosweetham', since: 2022, note: 'current' }
] as const;
export type AccountId = (typeof accounts)[number]['id'];

// ---------- contributions ----------

export const githubSince = 2016;
export const firstYear = 2020; // first repo: vella, Aug 2020
export const lastYear = 2026;

export interface YearRow {
	year: number;
	total: number;
	by: Record<AccountId, number>;
	/** 12 values per account, Jan..Dec */
	months: Record<AccountId, number[]>;
}

const yearRow = (year: number): YearRow => {
	const by = {} as YearRow['by'];
	const months = {} as YearRow['months'];
	for (const { id } of accounts) {
		const y = raw[id]?.[year];
		by[id] = y?.total ?? 0;
		months[id] = Array.from(
			{ length: 12 },
			(_, m) => y?.months[`${year}-${String(m + 1).padStart(2, '0')}`] ?? 0
		);
	}
	return { year, total: accounts.reduce((sum, a) => sum + by[a.id], 0), by, months };
};

/** 2020..2026, the years with code in them */
export const years: YearRow[] = Array.from({ length: lastYear - firstYear + 1 }, (_, i) =>
	yearRow(firstYear + i)
);

const sum = (rows: YearRow[]) => rows.reduce((s, r) => s + r.total, 0);
/** everything since the first account was made (2016 has exactly one contribution) */
const allYears = Array.from({ length: lastYear - githubSince + 1 }, (_, i) =>
	yearRow(githubSince + i)
);
export const totalContributions = sum(allYears);
export const accountTotals = Object.fromEntries(
	accounts.map((a) => [a.id, allYears.reduce((s, y) => s + y.by[a.id], 0)])
) as Record<AccountId, number>;

// ---------- two eras: typed by hand, then with agents ----------

/**
 * The switch happened around Nov-Dec 2025. Every number is counted on whole calendar years
 * (by hand = up to the end of 2025, with agents = 2026 on) so the graph, the timeline and the
 * markers all show the same figures.
 */
export const agentsYear = 2026;

const handYears = years.filter((y) => y.year < agentsYear);
const agentYears = years.filter((y) => y.year >= agentsYear);

export type EraId = 'hand' | 'agents';
export const eraSplit: Record<EraId, { label: string; span: string; total: number; over: string }> =
	{
		hand: {
			label: 'Typed by hand',
			span: '2020 to late 2025',
			total: sum(handYears),
			// 2020 to 2025 is six years: `now.lines` below says it in words
			over: `in ${handYears.length} years`
		},
		agents: {
			label: 'With agents',
			span: 'late 2025 to now',
			total: sum(agentYears),
			over: `in ${agentsYear} alone`
		}
	};

/** like for like: the last full year by hand against the first full year with agents */
const lastHand = handYears[handYears.length - 1];
const firstAgents = agentYears[0];
export const pace: Record<EraId, { label: string; span: string; perMonth: number }> = {
	hand: {
		label: 'Last year by hand',
		span: String(lastHand.year),
		perMonth: Math.round(lastHand.total / 12)
	},
	agents: {
		label: 'First year with agents',
		span: String(firstAgents.year),
		perMonth: Math.round(firstAgents.total / 12)
	}
};
/** how many times faster the commits land now (whole number, rounded down) */
export const paceTimes = Math.floor(pace.agents.perMonth / pace.hand.perMonth);

// ---------- headline numbers ----------

export const publicRepos = 102;

export const hero = {
	number: lastYear - firstYear,
	unit: 'years',
	verb: 'deep.',
	emoji: 'vibingkirby.gif',
	banner: '/emojis/vibingkirby.gif',
	line: `First bot in ${firstYear}. Still at it.`,
	skylineCaption: 'Every month since 2020, one tower each'
};

export const stats: { value: number; label: string; plain?: boolean }[] = [
	{ value: totalContributions, label: 'contributions' },
	{ value: publicRepos, label: 'public repos' },
	{ value: accounts.length, label: 'GitHub accounts' },
	{ value: githubSince, label: 'on GitHub since', plain: true }
];

// ---------- section headings (the `hot` word gets the gradient + the meme) ----------

export const sections = {
	graph: {
		before: 'Number go',
		hot: 'up',
		after: '',
		banner: '/emojis/Wow.gif',
		caption: 'GitHub contributions per year, both accounts. Tap a year to jump to it.'
	},
	now: {
		before: 'How I build',
		hot: 'now',
		after: '',
		banner: '/emojis/emojis.gif',
		caption: ''
	}
};

// ---------- why two accounts ----------

export const handover = {
	title: { before: 'Same dev, new', hot: 'name', banner: '/emojis/confuseddog.gif' },
	/** how the old name came out on calls */
	tries: ['So-hum?', 'Soam?', 'Sow-ham?'],
	emoji: 'confuseddog.gif',
	/** the nickname, split the way you say it */
	nick: ['so', 'sweet', 'ham'],
	nickBanner: '/emojis/vibingkirby.gif',
	/** after the percentage; {year} is the chapter the card sits in */
	shareCaption: 'of {year} landed on',
	/** 2 short lines, tops */
	lines: [
		'International teams kept tripping over "Soham".',
		'So I took a nickname a junior gave me back in school: easy to say, fun to use.'
	]
};

// ---------- languages (derived from repos.json) ----------

/** the languages I count, oldest first; anything else (and repos with no language) lands in "Other" */
export const lanes = ['Python', 'TypeScript', 'Svelte', 'Go', 'Rust', 'GDScript', 'Other'] as const;
export type Lane = (typeof lanes)[number];

const laneOf = (lang: string | null): Lane =>
	(lanes as readonly string[]).includes(lang ?? '') ? (lang as Lane) : 'Other';

export interface LangYear {
	year: number;
	/** repo names per lane */
	cells: Record<Lane, string[]>;
	/** the lane with the most new repos that year ("Other" never leads, ties go to the older lane) */
	lead: Lane;
}

export const langYears: LangYear[] = years.map(({ year }) => {
	const cells = Object.fromEntries(lanes.map((l) => [l, [] as string[]])) as LangYear['cells'];
	for (const r of repos) {
		if (+r.created.slice(0, 4) === year) cells[laneOf(r.lang)].push(r.repo.split('/')[1]);
	}
	const named = lanes.filter((l) => l !== 'Other');
	const lead = named.reduce(
		(best, l) => (cells[l].length > cells[best].length ? l : best),
		named[0]
	);
	return { year, cells, lead };
});

/** the key to the dots beside each year, shown once where the spine starts */
export const langKey = {
	dot: 'a public repo I started that year',
	lead: "the year's top language",
	note: `${repos.length} repos, forks left out`
};

// ---------- the spine: every stop of the trip, in the order it happened ----------

/** A thing that happened: a picture (or a number, or a 3D logo) and one short line. */
export interface Card {
	kind: 'card';
	/** the month, only where I know it: 'Aug' */
	when?: string;
	title: string;
	/** one short line, tops */
	line?: string;
	/** where it led, one more short line (shown with an arrow) */
	then?: string;
	/** where a click on the picture or the title goes: the repo, or the live site */
	href?: string;
	links?: { label: string; href: string }[];
	/** a framed card with the picture beside the words: for the few that deserve the room */
	boxed?: boolean;
	/** something to look at, pick one: screenshot slugs from shots.ts ... */
	shots?: string[];
	/** ... a spinning 3D logo from /static/models ... */
	model?: string;
	/** ... a shell one-liner ... */
	code?: string;
	/** ... the mark before `code`: '$' for a shell unless said, '›' for something typed into a chat ... */
	prompt?: string;
	/** ... a big word on a tile, with an optional icon from /static/icons (`themed` = -Light / -Dark pair) ... */
	tile?: string;
	icon?: string;
	themed?: boolean;
	/** ... a big number with its unit ... */
	big?: { value: string; unit: string };
	/** ... or an emote from /static/emojis, which makes it a slim one-line note */
	emoji?: string;
	chips?: string[];
	/** a few words in front of the chips: 'I built' */
	chipsLabel?: string;
	/**
	 * a step up in scope, numbered along the spine: a label ('Bots'), or '' for the number alone.
	 * Two cards with the same label share the number.
	 */
	step?: string;
	/** columns it takes: [phones, out of 2; wide screens, out of 4] */
	cols?: [1 | 2, 1 | 2 | 3 | 4];
	/** wide screens: a tall card that takes two rows, so two small ones stack beside it */
	tall?: boolean;
}

/** the pill from a card to its post on the blog */
export const writeUp = { label: 'Write-up' };

/** the "Same dev, new name" card: sits in the year the commits moved to the second account */
export interface HandoverItem {
	kind: 'handover';
	/** its write-up: the slug of a post in src/posts (the same on the items below) */
	post?: string;
	cols?: Card['cols'];
}

/** a pull request merged upstream: `pr` is the number of one in `fixes`, or of the featured hunt */
export interface FixItem {
	kind: 'fix';
	pr: number;
	post?: string;
	cols?: Card['cols'];
}

/** a published crate: `name` is one from `crates` */
export interface CrateItem {
	kind: 'crate';
	name: string;
	post?: string;
	cols?: Card['cols'];
}

/** a few crates that came out together, as one card with a row each: `names` are from `crates` */
export interface CratesItem {
	kind: 'crates';
	/** the months they came out in: 'May–Jun' */
	when?: string;
	title: string;
	names: string[];
	post?: string;
	cols?: Card['cols'];
}

/** the pace chart: the last year by hand against the first one with agents */
export interface PaceItem {
	kind: 'pace';
	post?: string;
	cols?: Card['cols'];
}

/** 2026 beside the code, as one card: leaving Ensombl, the surgery, the month chart, what came of it */
export interface LifeItem {
	kind: 'life';
	cols?: Card['cols'];
}

/** the sticky note: sits right after the thing it is about (`funFact`, further down) */
export interface FactItem {
	kind: 'fact';
	cols?: Card['cols'];
}

export type Item =
	| Card
	| HandoverItem
	| FixItem
	| CrateItem
	| CratesItem
	| PaceItem
	| LifeItem
	| FactItem;

export interface Chapter {
	kind: 'year';
	year: number;
	/** one word, sits under the bar in the graph */
	tag: string;
	/** 2 to 5 words */
	title: string;
	/** file in /static/emojis: sits after the title and is the meme behind it */
	emoji: string;
	/** one short line under the title, for a year with nothing else to show */
	line?: string;
	items: Item[];
}

/** between two chapters: the marker where an era starts */
export type Stop = Chapter | { kind: 'era'; era: EraId };

export const spine: Stop[] = [
	{ kind: 'era', era: 'hand' },
	{
		kind: 'year',
		year: 2016,
		tag: 'joined',
		title: 'Made a GitHub account',
		emoji: 'pensiveanimated.gif',
		line: 'Then ignored it for four years.',
		items: []
	},
	{
		kind: 'year',
		year: 2020,
		tag: 'bots',
		title: 'First bot',
		emoji: 'pikahi.gif',
		items: [
			{
				kind: 'card',
				when: 'Aug',
				title: 'A Discord bot',
				links: [{ label: 'Write-up', href: '/blog/a-bot-because-nobody-was-talking' }],
				href: 'https://github.com/sohamjaiswal/vella',
				line: 'My first repo. It paid a point a message, because nobody was talking.',
				model: '/models/PythonLogo.glb',
				cols: [1, 2]
			},
			{
				kind: 'card',
				title: 'A Raspberry Pi',
				line: 'Something to poke at.',
				icon: 'RaspberryPi',
				themed: true,
				cols: [1, 2]
			},
			{
				kind: 'card',
				when: 'Nov',
				title: 'OpenVoiceAssistant',
				links: [{ label: 'Write-up', href: '/blog/a-voice-assistant-for-homework' }],
				href: 'https://github.com/coodos/ProjectOVA',
				line: 'A Grade 11 group project. The other groups built accounting software.',
				code: 'python main.py',
				chips: ['Python', 'speech recognition', 'Chromecast', 'pair-programmed'],
				cols: [2, 4]
			}
		]
	},
	{
		kind: 'year',
		year: 2021,
		tag: 'rice',
		title: 'Riced my desktop',
		emoji: 'catrave.gif',
		items: [
			{
				kind: 'card',
				when: 'May',
				title: 'Guilded music bot',
				links: [{ label: 'Write-up', href: '/blog/music-on-guilded-through-the-mic' }],
				href: 'https://github.com/sohamjaiswal/guilded-music-bot',
				line: 'The first music bot on Guilded. It played songs into its own mic.',
				code: '^play lofi beats',
				prompt: '›',
				chips: ['Python', 'a virtual audio cable', 'user API'],
				cols: [2, 4]
			},
			{
				kind: 'card',
				when: 'Oct',
				title: 'yourname-dots',
				href: 'https://github.com/sohamjaiswal/yourname-dots',
				line: 'i3 on Arch, Your Name on the wallpaper.',
				shots: ['yourname-dots-terminal', 'yourname-dots-startpage'],
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Nov',
				title: 'Tangle Labs hackathon',
				links: [{ label: 'Write-up', href: '/blog/the-idea-placed-not-the-code' }],
				href: 'https://github.com/sohamjaiswal/fair-food',
				line: 'Runner-up. The idea placed, not the code.',
				tile: 'FarmFair',
				cols: [2, 1]
			},
			{
				kind: 'card',
				title: 'Intern at Tangle Labs',
				line: 'Paid, and for the love of the game. React components for Inspyrd, an NFT marketplace, and Tixit, a ticketing platform.',
				icon: 'React',
				themed: true,
				chips: ['IOTA', 'now defunct'],
				cols: [2, 1]
			}
		]
	},
	{
		kind: 'year',
		year: 2022,
		tag: 'TS',
		title: 'The TypeScript era',
		emoji: 'thonkspin.gif',
		items: [
			{
				kind: 'card',
				title: 'TypeScript',
				line: 'Types. Never went back.',
				model: '/models/TSLogo.glb'
			},
			{
				kind: 'card',
				when: 'Mar',
				title: 'PP',
				links: [{ label: 'See it', href: '/old-portfolio' }],
				href: 'https://github.com/sohamjaiswal/pp',
				line: 'My first portfolio: React pieces and a template, built in Storybook.',
				icon: 'React',
				themed: true
			},
			{
				kind: 'card',
				when: 'Mar',
				title: 'First poke at Rust',
				href: 'https://github.com/sohamjaiswal/first_rust',
				line: 'One tiny repo. It stuck later.',
				icon: 'Rust',
				cols: [2, 1]
			},
			{
				kind: 'card',
				when: 'May',
				title: 'A component library',
				href: 'https://github.com/sohamjaiswal/CommonComponentsLib',
				line: 'My first. The internship taught me to build a piece once and reuse it.',
				icon: 'MaterialUI',
				themed: true,
				cols: [2, 1]
			},
			{
				kind: 'card',
				when: 'Summer',
				title: 'Trainee at Seasia',
				line: 'Fullstack. It was my college summer training too.',
				tile: 'Seasia',
				cols: [2, 1]
			},
			{
				kind: 'card',
				title: 'Guilded bots',
				href: 'https://github.com/sosweetham/maya-dash',
				line: 'A handful of them, and later a dashboard.',
				shots: ['maya-dash'],
				chips: ['villain-bot', 'a captcha bot', 'a profile cleaner'],
				step: 'Bots',
				cols: [2, 1]
			},
			{
				kind: 'card',
				when: 'Sep',
				title: '@sosweetham',
				line: 'A second GitHub account. Barely touched until 2024.',
				emoji: 'blobfoxnerd.png',
				cols: [2, 1]
			},
			{
				kind: 'card',
				when: 'Oct',
				title: 'Dashy',
				href: 'https://github.com/sohamjaiswal/dashy',
				line: 'A moderation bot for Guilded that came with its own API, dashboard and component library.',
				code: 'nx serve dashy-bot',
				chips: ['Nx monorepo', 'React', 'MongoDB'],
				cols: [2, 1]
			}
		]
	},
	{
		kind: 'year',
		year: 2023,
		tag: 'Svelte',
		title: 'Svelte and an OAuth server',
		emoji: 'happypikachu.png',
		items: [
			{
				kind: 'card',
				when: 'Apr',
				title: 'ghorde',
				links: [{ label: 'Write-up', href: '/blog/free-ai-art-on-guilded' }],
				href: 'https://github.com/ghorde/ghorde',
				line: 'Free AI images on Guilded, drawn by volunteers’ GPUs.',
				code: 'diff a corgi in a spacesuit',
				prompt: '›',
				chips: ['TypeScript', 'Stable Horde', 'guilded.js', 'Docker'],
				cols: [2, 4]
			},
			{
				kind: 'card',
				when: 'May',
				title: 'A Japanese lesson a day',
				links: [{ label: 'About me', href: '/about' }],
				line: 'A streak that started on 13 May 2023 and is still going.',
				big: { value: '1,321', unit: 'days in a row, by Dec 2026' },
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Summer',
				title: 'Intern at Auvo',
				line: 'Two or three months at Auvo Digital OÜ, paid. My college summer training too.',
				tile: 'Auvo',
				chips: ['now defunct'],
				cols: [2, 2]
			},
			{
				kind: 'card',
				title: 'Won Apratim',
				href: 'https://github.com/sohamjaiswal/apratim',
				line: 'First place at the Panjab University hackathon.',
				shots: ['apratim']
			},
			{
				kind: 'card',
				title: 'Cardboard',
				href: 'https://github.com/cardboard-ink/cardboard',
				line: 'Proved a Guilded account was yours by having you post a code on it.',
				links: [{ label: writeUp.label, href: '/blog/proving-a-guilded-account-is-yours' }],
				shots: ['cardboard'],
				chips: ['OAuth 2.0', 'Prisma', 'PostgreSQL'],
				step: 'An OAuth server',
				boxed: true,
				cols: [1, 2]
			},
			{
				kind: 'card',
				title: 'cardboard.js',
				href: 'https://github.com/cardboard-ink/cardboard.js',
				line: 'Its wrapper, on npm.',
				code: 'npm i cardboard.js',
				step: 'Libraries',
				cols: [2, 1]
			},
			{
				kind: 'card',
				title: 'Built this site',
				href: 'https://github.com/sosweetham/kodski',
				line: 'How it looked until 2026.',
				links: [{ label: writeUp.label, href: '/blog/this-site-rebuilt' }],
				shots: ['kodski-2023', 'kodski-2023-phone'],
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Oct',
				title: 'GPlace',
				links: [{ label: writeUp.label, href: '/blog/a-canvas-for-guilded' }],
				href: 'https://github.com/sohamjaiswal/sveltekit-place',
				line: 'An r/place clone, signed in with Cardboard. Guilded\'s ambassadors made it a mission.',
				shots: ['gplace']
			},
			{
				kind: 'card',
				when: 'Oct',
				title: 'GRASS',
				href: 'https://github.com/sohamjaiswal/grass',
				line: 'My first Tauri app.',
				icon: 'Tauri',
				themed: true
			},
			{
				kind: 'card',
				when: 'Dec',
				title: 'VGA in Verilog',
				links: [{ label: writeUp.label, href: '/blog/vga-signal-in-verilog' }],
				href: 'https://github.com/sohamjaiswal/vga-verilog',
				line: 'The signal behind an 800 by 600 picture, from two counters. Simulated, not soldered.',
				shots: ['vga-verilog']
			}
		]
	},
	{
		kind: 'year',
		year: 2024,
		tag: 'Go',
		title: 'Go, and a team',
		emoji: 'KannaSip.png',
		items: [
			{
				kind: 'card',
				when: 'Mar',
				title: 'Lead engineer at Auvo',
				line: 'Auvo OÜ, Estonia: March 2024 to October 2025. My last semester was an internship, so I spent it here.',
				big: { value: '5', unit: 'engineers, at the most' },
				chips: ['now defunct'],
				cols: [2, 1]
			},
			{
				kind: 'card',
				title: 'AuvoID',
				links: [{ label: 'Write-up', href: '/blog/auvoid-no-code-credentials' }],
				line: 'No-code digital identity: design a credential, issue it from a dashboard.',
				shots: ['auvoid-dashboard'],
				chipsLabel: 'I built',
				chips: [
					'the SvelteKit dashboard',
					'mail verification API',
					'Stripe payments',
					'tests',
					'CI'
				],
				step: 'Identity platforms',
				cols: [2, 2],
				tall: true
			},
			{
				kind: 'card',
				title: 'Vira wallet',
				line: 'Keeps those credentials on your phone. Scan a QR code to sign in.',
				shots: ['vira-wallet-phone'],
				tall: true
			},
			{
				kind: 'card',
				when: 'Jul',
				title: 'Go',
				href: 'https://github.com/sosweetham/events-api',
				line: 'gRPC, Fiber, an events API.',
				model: '/models/goLogo.glb'
			},
			{
				kind: 'card',
				when: 'Nov',
				title: 'VCV',
				links: [
					{ label: 'Write-up', href: '/blog/vcv-a-cv-you-can-check' },
					{ label: 'Devpost', href: 'https://devpost.com/software/vcv-jev1yt' }
				],
				href: 'https://github.com/auvoid/vcv',
				line: 'A CV whose claims are signed. Auvo won the DIF hackathon with it.',
				shots: ['vcv'],
				boxed: true,
				chipsLabel: 'Pair-programmed',
				chips: ['the PDF export', 'the id inside the PDF', 'drop-to-verify'],
				cols: [2, 4]
			},
			{ kind: 'handover', post: 'same-dev-new-name', cols: [2, 4] }
		]
	},
	{
		kind: 'year',
		year: 2025,
		tag: 'Tauri',
		title: 'Plugins, a degree, a company',
		emoji: 'lolithumb.png',
		items: [
			{
				kind: 'card',
				when: 'Jan',
				title: 'A third-person camera',
				links: [{ label: 'Write-up', href: '/blog/a-camera-for-a-plane-i-never-built' }],
				href: 'https://github.com/sohamjaiswal/godot-4-3pp-demo',
				line: 'I wanted a plane simulator, so I built its camera first. Still no plane.',
				icon: 'Godot',
				themed: true,
				chips: ['Godot 4', 'GDScript', 'spring arm'],
				cols: [2, 4]
			},
			{
				kind: 'card',
				when: 'Mar',
				title: 'MetaState',
				href: 'https://github.com/MetaState-Prototype-Project/prototype',
				line: 'Open-source client work: a W3DS prototype and its eID wallet.',
				big: { value: '79', unit: 'pull requests merged, into 2026' },
				chipsLabel: 'started with',
				chips: ['w3id', 'the eID wallet', 'Storybook', 'CI'],
				links: [
					{ label: 'Write-up', href: '/blog/metastate-eid-wallet' },
					{ label: 'Site', href: 'https://metastate.foundation' },
					{ label: 'Repo', href: 'https://github.com/MetaState-Prototype-Project/prototype' },
					{ label: 'Docs', href: 'https://docs.w3ds.metastate.foundation/' }
				],
				boxed: true,
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Mar',
				title: 'anime-api',
				href: 'https://github.com/sosweetham/anime-api',
				line: 'A side quest with a loud landing page.',
				shots: ['anime-api']
			},
			{
				kind: 'card',
				title: 'orobo',
				href: 'https://www.orobo.tech/',
				line: 'Client work at Auvo: digital product passports, on IOTA.',
				shots: ['orobo'],
				step: 'Identity platforms'
			},
			{ kind: 'fix', pr: 2083, post: 'the-password-that-never-changed', cols: [2, 4] },
			// what that fix led to
			{ kind: 'fact', cols: [2, 4] },
			{ kind: 'crate', name: 'tauri-plugin-torch', post: 'a-flashlight-plugin', cols: [2, 2] },
			{
				kind: 'crate',
				name: 'tauri-plugin-crypto-hw',
				post: 'keys-that-never-leave-the-phone',
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Jun',
				title: 'Graduated',
				line: 'B.E., Electronics and Communication.',
				emoji: 'jumpingblob.gif',
				cols: [2, 1]
			},
			{ kind: 'fix', pr: 2870, post: 'deep-links-without-a-host', cols: [2, 2] },
			{
				kind: 'card',
				when: 'Oct',
				title: 'Launched Ensombl',
				line: 'A company of my own, in Singapore. Auvo went defunct, and MetaState moved over with me.',
				emoji: 'blobfoxdealwithit.png',
				cols: [2, 1]
			}
		]
	},
	{ kind: 'era', era: 'agents' },
	{
		kind: 'year',
		year: 2026,
		tag: 'Rust',
		title: 'Runtimes and companies',
		emoji: 'gigachad.gif',
		items: [
			{
				kind: 'card',
				title: 'Syr',
				links: [{ label: 'Write-up', href: '/blog/syr-self-yield-representations' }],
				href: 'https://github.com/syr-is/syr',
				line: 'Self-hosted identity, did:syr. Begun in October 2025.',
				shots: ['syr'],
				chips: ['SvelteKit', 'SurrealDB', 'SeaweedFS', 'did:syr'],
				step: '',
				boxed: true,
				cols: [2, 2]
			},
			{ kind: 'fix', pr: 8052, post: 'wildcards-the-s3-way', cols: [2, 2] },
			{
				kind: 'card',
				when: 'May',
				title: 'HazyQuill',
				links: [{ label: 'Write-up', href: '/blog/hazyquill-a-reading-room' }],
				line: 'A quiet reading room for serial fiction. I got into books, then built a place to read them.',
				shots: ['hazyquill'],
				boxed: true,
				chips: ['WhiffTech', 'SvelteKit', 'Tauri', 'FastAPI'],
				step: '',
				cols: [2, 4]
			},
			{
				kind: 'card',
				when: 'Jun',
				title: 'Pendi',
				links: [{ label: 'Write-up', href: '/blog/pendi-the-model-never-does-the-math' }],
				line: 'An AI day planner, built with a friend. The model picks the words, never the math.',
				shots: ['pendi'],
				boxed: true,
				chips: ['Altruoso', 'NestJS', 'SvelteKit', 'Tauri', 'Claude API'],
				step: '',
				cols: [2, 4]
			},
			{
				kind: 'crates',
				when: 'May–Jun',
				title: 'Four Tauri plugins',
				names: [
					'tauri-plugin-rekognition-liveness',
					'tauri-plugin-health',
					'tauri-plugin-system-components',
					'tauri-plugin-sharehub'
				],
				post: 'four-tauri-plugins',
				cols: [2, 3]
			},
			{
				kind: 'card',
				when: 'Jul',
				title: 'Slyng',
				links: [{ label: 'Write-up', href: '/blog/slyng-federated-chat' }],
				href: 'https://github.com/syr-is/slyng',
				line: 'Federated real-time chat on top of Syr.',
				tile: 'ws://',
				icon: 'Fediverse',
				themed: true,
				step: '',
				cols: [2, 1]
			},
			{ kind: 'life', cols: [2, 4] },
			{
				kind: 'card',
				when: 'Aug',
				title: 'Sloppy',
				links: [{ label: 'Write-up', href: '/blog/sloppy-why-beside-the-code' }],
				href: 'https://github.com/sloppy-sh/sloppy',
				line: 'Notes that keep the why beside the code, for people and agents.',
				shots: ['sloppy-graph'],
				then: 'Read it at the desk, or in a headset that finds the desk over iroh.',
				chips: ['Tauri', 'Godot', 'iroh', 'MCP'],
				step: '',
				boxed: true,
				cols: [2, 4]
			},
			{
				kind: 'card',
				when: 'Nov',
				title: 'OpenLoop',
				links: [{ label: 'Write-up', href: '/blog/openloop-mac-to-quest' }],
				href: 'https://github.com/sosweetham/openloop',
				line: 'An OpenXR runtime: VR from a Mac to a Quest 3.',
				shots: ['openloop'],
				chips: ['Rust', 'iroh', '15 in-house crates', '~700 tests'],
				step: '',
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Nov',
				title: 'Kenbu',
				links: [
					{ label: 'Write-up', href: '/blog/kenbu-beat-maps-in-godot' },
					{ label: 'Video', href: 'https://youtu.be/i1q-N5V0iQs' }
				],
				href: 'https://github.com/sosweetham/kenbu',
				line: 'A VR rhythm game in Godot that plays BeatSaver maps.',
				shots: ['kenbu'],
				step: '',
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Nov',
				title: 'tauri-community',
				links: [{ label: 'Write-up', href: '/blog/first-into-tauri-community' }],
				href: 'https://github.com/tauri-community',
				line: 'Tauri’s maintainers asked my plugins in first. Torch and health live there now.',
				icon: 'Tauri',
				themed: true,
				chips: ['Tauri working group'],
				cols: [2, 2]
			},
			{
				kind: 'card',
				when: 'Dec',
				title: 'Purrse',
				links: [{ label: 'Write-up', href: '/blog/purrse-fell-out-of-hazyquill' }],
				line: 'Creator payments, spun out of HazyQuill. Private for now.',
				shots: ['purrse'],
				step: '',
				cols: [2, 2]
			},
			{ kind: 'pace', post: 'how-i-build-now', cols: [2, 4] }
		]
	}
];

export const chapters = spine.filter((s): s is Chapter => s.kind === 'year');
export const chapterOf = (year: number) => chapters.find((c) => c.year === year);

/** the number on every card that is a step up in scope: 1, 2, 3 ... down the spine */
const stepNumbers = new Map<Card, number>();
{
	const seen = new Map<string, number>();
	let n = 0;
	for (const chapter of chapters) {
		for (const item of chapter.items) {
			if (item.kind !== 'card' || item.step === undefined) continue;
			if (item.step && seen.has(item.step)) {
				stepNumbers.set(item, seen.get(item.step)!);
				continue;
			}
			n += 1;
			stepNumbers.set(item, n);
			if (item.step) seen.set(item.step, n);
		}
	}
}
export const stepOf = (card: Card) => stepNumbers.get(card);

export const shot = (slug: string): Shot | undefined => shots.find((s) => s.slug === slug);

// ---------- published packages (crates.io + npm, snapshot date above) ----------

export interface Crate {
	name: string;
	version: string;
	/** all-time crates.io downloads */
	downloads: number;
	/** first release */
	when: string;
	does: string;
	/** the JS half of the plugin on npm, when there is one */
	npm?: string;
	/** the company that owns it, when it is not mine */
	owner?: string;
}

/** everything on crates.io/users/sosweetham, most downloaded first */
export const crates: Crate[] = [
	{
		name: 'tauri-plugin-torch',
		version: '1.0.1',
		downloads: 895,
		when: 'May 2025',
		does: 'Flashlight control',
		npm: '@tauri-community/plugin-torch'
	},
	{
		name: 'tauri-plugin-crypto-hw',
		version: '0.1.0',
		downloads: 661,
		when: 'May 2025',
		does: 'Secure Enclave and StrongBox keys',
		npm: '@auvo/tauri-plugin-crypto-hw-api',
		owner: 'Auvo OÜ'
	},
	{
		name: 'tauri-plugin-sharehub',
		version: '0.1.3',
		downloads: 551,
		when: 'Jun 2026',
		does: 'Native share sheet, in and out',
		npm: '@sosweetham/tauri-plugin-sharehub-api'
	},
	{
		name: 'tauri-plugin-system-components',
		version: '0.1.8',
		downloads: 290,
		when: 'Jun 2026',
		does: 'Native iOS tab bar and system UI',
		npm: '@sosweetham/tauri-plugin-system-components-api'
	},
	{
		name: 'tauri-plugin-health',
		version: '0.1.0',
		downloads: 123,
		when: 'Jun 2026',
		does: 'Activity, sleep and heart rate: HealthKit and Health Connect',
		npm: '@sosweetham/tauri-plugin-health-api'
	},
	{
		name: 'tauri-plugin-rekognition-liveness',
		version: '0.2.1',
		downloads: 62,
		when: 'May 2026',
		does: 'AWS face liveness, native UI',
		npm: '@ensombl/tauri-plugin-rekognition-liveness-api',
		owner: 'Ensombl, Singapore'
	}
];

/** what the number beside a crate's bar counts */
export const crateUnit = 'downloads';

export const registries = {
	crates: { label: 'crates on crates.io', href: 'https://crates.io/users/sosweetham' },
	/** packages on npmjs.com/~sosweetham */
	npm: { count: 5, label: 'packages on npm', href: 'https://www.npmjs.com/~sosweetham' },
	downloads: { label: 'crate downloads' }
};

// ---------- merged upstream ----------

export interface Fix {
	repo: string;
	/** GitHub stars when the snapshot was taken, in thousands */
	stars: string;
	pr: number;
	href: string;
	title: string;
	when: string;
	added: number;
	removed: number;
	files: number;
	/** shown instead of the file count */
	note?: string;
	/** what changed, in one short line */
	what?: string;
	/** the project that ran into it */
	origin?: string;
}

/** the featured one: a password reset that said OK and changed nothing */
export const hunt = {
	fix: {
		repo: 'better-auth/better-auth',
		stars: '31k',
		pr: 2083,
		href: 'https://github.com/better-auth/better-auth/pull/2083',
		title: 'fix(api): forget password flow',
		when: 'Apr 2025',
		added: 1,
		removed: 1,
		files: 1,
		note: 'merged in under 6 hours'
	} satisfies Fix,
	issue: 'https://github.com/better-auth/better-auth/issues/2082',
	file: 'forget-password.ts',
	minus: 'value: user.user.id.toString(),',
	plus: 'value: user.user.id,',
	emoji: 'blobfoxthinksmart.png',
	headline: 'Reset password said OK. The password never changed.',
	/** the hunt, start to finish: keep each step to a few words */
	steps: [
		'No error anywhere. The maintainers read the code: looks right.',
		'The database logs showed a second account row being created.',
		'One .toString() had turned a SurrealDB record id into a string.'
	],
	took: '25 hours from first report to fix'
};

export const fixes: Fix[] = [
	{
		repo: 'tauri-apps/plugins-workspace',
		stars: '1.9k',
		pr: 2870,
		href: 'https://github.com/tauri-apps/plugins-workspace/pull/2870',
		title: 'fix(mobile): deeplinks',
		when: 'Aug 2025',
		added: 331,
		removed: 195,
		files: 21,
		what: 'Custom URL schemes no longer need a host. App links are only set up for real web links.',
		origin: 'The MetaState eID wallet, an open-source client project, needed w3ds:// links.'
	},
	{
		repo: 'seaweedfs/seaweedfs',
		stars: '36k',
		pr: 8052,
		href: 'https://github.com/seaweedfs/seaweedfs/pull/8052',
		title: 'fix(s3api): correct wildcard matching',
		when: 'Jan 2026',
		added: 158,
		removed: 59,
		files: 3,
		what: 'Wildcards in access rules now match anywhere in the path, the way S3 does it.',
		origin:
			"Syr's built-in blog kept its files in SeaweedFS and needed access rules for public assets."
	}
];

// ---------- fun fact ----------

export const funFact = {
	label: 'Fun fact',
	line: 'A dev from Thailand with ten years of experience saw that fix and wanted me to build the POS for his weed platform. That meant a lot. My mum would have been sad, so I said no.',
	emoji: 'kekw.png'
};

// ---------- 2026 month by month: the surgery, and the commits around it ----------

const y2026 = years.find((y) => y.year === 2026);
const monthNames = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec'
];
/** what happened in a month, by its index: a word or two, it sits over the bar */
const pulseMarks: Record<number, { text: string; big?: boolean }> = {
	7: { text: 'surgery', big: true },
	10: { text: 'follow-ups' }
};

export const pulse = {
	title: 'The commits never stopped. That is love for this game.',
	emoji: 'gigachad.gif',
	label: 'GitHub contributions in each month of 2026',
	caption: 'GitHub contributions a month, 2026. Surgery on 18 August.',
	months: monthNames.map((name, i) => ({
		name,
		total: accounts.reduce((sum, a) => sum + (y2026?.months[a.id][i] ?? 0), 0),
		mark: pulseMarks[i]
	}))
};

/** the one card for 2026 beside the code: the steps in order, my own photos, and what I took from it */
export const life = {
	title: 'The year life got in the way',
	post: { label: 'The write-up', href: '/blog/the-commits-never-stopped' },
	emoji: 'pensiveanimated.gif',
	steps: [
		{ when: 'May', title: 'Left Ensombl', line: 'Operational disagreements, and my health.' },
		{
			when: 'Aug',
			title: 'A brain aneurysm',
			line: 'CT tubes, MRI tubes, then surgery on the 18th. A wild ride.'
		},
		{ when: 'Nov', title: 'Follow-ups', line: 'Recovering strong.' }
	],
	shots: ['aneurysm-angiogram', 'surgery-hand', 'surgery-wrist'].map((slug) => ({
		slug,
		ratio: shot(slug)?.ratio
	})),
	after: {
		title: 'It opened my eyes. More than code now:',
		chips: ['travel more', 'read more', 'new languages', 'new people']
	}
};

// ---------- how I build now ----------

export const now = {
	emoji: 'emojis.gif',
	/** a few short lines, the last one is the one to leave on */
	lines: [
		'Six years of typing every line came first.',
		'Since late 2025 agents do most of the typing. Architecture, specs, taste and review stay with me.',
		'Same bar, bigger ideas, a lot more of them shipped. Tests are the guard rails.',
		'This life is precious, and there is a lot to do.'
	],
	/** the long version of those lines */
	post: 'how-i-build-now',
	paceCaption: 'GitHub contributions a month',
	/** under the pace chart on the journey, so the number is not the boast: one dry line */
	paceLine: 'Cute, but not the point.',
	/** the numbers under the lines: what is out there for anyone to install or read */
	rails: [
		{ value: String(crates.length), label: registries.crates.label, href: registries.crates.href },
		{ value: String(registries.npm.count), label: registries.npm.label, href: registries.npm.href },
		{
			value: full(crates.reduce((sum, c) => sum + c.downloads, 0)),
			label: registries.downloads.label
		},
		{ value: String(fixes.length + 1), label: 'fixes merged upstream' }
	] as { value: string; label: string; href?: string }[]
};

// ---------- home teaser ----------

export const teaser = {
	before: 'The',
	hot: 'journey',
	after: 'so far...',
	banner: '/emojis/gigachad.gif',
	from: 'Discord bots',
	fromBanner: '/emojis/pikahi.gif',
	to: 'a VR runtime',
	/** the runtime is OpenLoop, in Rust: the crab stands in for it at this size */
	toBanner: '/emojis/ferris.png',
	cta: 'See how it grew'
};
