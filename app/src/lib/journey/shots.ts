export type ShotSource = 'live' | 'wayback' | 'readme' | 'local';

export interface Shot {
	slug: string;
	src: string;
	alt: string;
	year: number;
	project: string;
	source: ShotSource;
	/** width / height when it is not 16:10, as CSS: '4 / 3' */
	ratio?: string;
	/** the picture brings its own device frame (transparent corners): never crop it, no border around it */
	framed?: boolean;
	/** where to look when a card crops it to 16:10, as a CSS object-position: 'center 60%' */
	focus?: string;
	/** pixel width of the file, when a 640px-wide sibling `<name>-640.webp` sits beside it (for srcset) */
	w?: number;
}

/** `srcset` for a shot: the 640px-wide sibling for small slots, the full file for the rest */
export const shotSrcset = (shot: Shot) =>
	shot.w ? `${shot.src.replace(/\.webp$/, '-640.webp')} 640w, ${shot.src} ${shot.w}w` : undefined;

// All images are 16:10 unless they say otherwise with `ratio` (the -phone ones are 10:16 portrait).
export const shots: Shot[] = [
	{
		slug: 'yourname-dots-terminal',
		src: '/images/journey/yourname-dots-terminal.webp',
		w: 1280,
		alt: 'My first i3 rice on Arch: neofetch, btop, a music visualiser and cmatrix tiled over a Your Name wallpaper',
		year: 2021,
		project: 'yourname-dots',
		source: 'readme'
	},
	{
		slug: 'yourname-dots-startpage',
		src: '/images/journey/yourname-dots-startpage.webp',
		w: 1280,
		alt: 'The browser start page from the same rice: a big clock, a search bar and three shortcut buttons',
		year: 2021,
		project: 'yourname-dots',
		source: 'readme'
	},
	{
		slug: 'apratim',
		src: '/images/journey/apratim.webp',
		w: 1280,
		alt: 'Apratim site landing: a gold phoenix behind "Apratim is here." with login and register buttons',
		year: 2023,
		project: 'apratim',
		source: 'live'
	},
	{
		slug: 'cardboard',
		src: '/images/journey/cardboard.webp',
		w: 960,
		alt: 'CardBoard home page, the Guilded sign-in service, as archived in Nov 2023 (styles partly missing)',
		year: 2023,
		project: 'cardboard',
		source: 'wayback'
	},
	{
		slug: 'maya-dash',
		src: '/images/journey/maya-dash.webp',
		w: 1280,
		alt: 'Maya bot dashboard landing: "No catchphrases, let\'s get right into it." with dashboard, servers and invite buttons',
		year: 2023,
		project: 'maya-dash',
		source: 'live'
	},
	{
		slug: 'kodski-2023',
		src: '/images/journey/kodski-2023.webp',
		w: 1280,
		alt: 'kodski.com before the 2026 redesign: huge "Hi I\'m Ham!" heading, a code-block intro and the 3D contribution skyline',
		year: 2023,
		project: 'kodski.com',
		source: 'live'
	},
	{
		slug: 'kodski-2023-phone',
		src: '/images/journey/kodski-2023-phone.webp',
		alt: 'kodski.com on a phone before the 2026 redesign: stacked "Hi I\'m Ham!" heading with a pepe emote',
		year: 2023,
		project: 'kodski.com',
		source: 'live',
		ratio: '10 / 16'
	},
	{
		slug: 'anime-api',
		src: '/images/journey/anime-api.webp',
		w: 1280,
		alt: 'anime-api landing: anime art over a jagged edge and an outlined "ANIME-API (coming soon)" title',
		year: 2025,
		project: 'anime-api',
		source: 'live'
	},
	{
		slug: 'orobo',
		src: '/images/journey/orobo.webp',
		w: 1280,
		alt: 'orobo.tech landing: "Digital Product Identity" next to a glowing globe, digital product passports',
		year: 2025,
		project: 'orobo.tech',
		source: 'live'
	},
	{
		slug: 'syr',
		src: '/images/journey/syr.webp',
		w: 1280,
		alt: 'Syr landing, "Self Yield Representations": a short essay on platforms versus people, with an anime gif',
		year: 2026,
		project: 'syr',
		source: 'live'
	},
	{
		slug: 'guilded-music-chart',
		src: '/images/journey/guilded-music-chart.webp',
		w: 1000,
		ratio: '1 / 1',
		alt: 'My 2021 chart for the music bot: the script sits on the host machine between YouTube, a virtual audio cable and a Guilded client',
		year: 2021,
		project: 'guilded-music-bot',
		source: 'readme'
	},
	{
		slug: 'sloppy-graph',
		src: '/images/journey/sloppy-graph.webp',
		w: 1280,
		alt: 'Sloppy: a made-up project drawn as a graph of coloured notes, with one note open beside it and a chat answering from the notes',
		year: 2026,
		project: 'sloppy',
		source: 'readme'
	},
	{
		slug: 'vcv',
		src: '/images/journey/vcv.webp',
		w: 1280,
		ratio: '9 / 5',
		alt: 'VCV: the credentials page, with a QR code to scan with a wallet and share the credentials that go into the CV',
		year: 2024,
		project: 'vcv',
		source: 'local'
	},
	{
		slug: 'gplace',
		src: '/images/journey/gplace.webp',
		alt: 'Pixel art drawn on GPlace: two chibi characters, one with flowers in green hair and teal overalls, one with a pink bow and a blue dress',
		year: 2023,
		project: 'sveltekit-place',
		source: 'local'
	},
	{
		slug: 'vga-verilog',
		src: '/images/journey/vga-verilog.webp',
		w: 1396,
		alt: 'Pixel drawing of a lighthouse at dusk, half painted by a glowing beam, with the striped blank area around it and the two sync pulses drawn as lines',
		year: 2023,
		project: 'vga-verilog',
		source: 'local'
	},
	{
		slug: 'pendi',
		src: '/images/journey/pendi.webp',
		w: 1000,
		ratio: '1 / 1',
		focus: 'center 30%',
		alt: 'Pendi on a phone: a drawing pinned as a widget, today\'s reading list, a journal prompt and a wellbeing ring for the day',
		year: 2026,
		project: 'pendi',
		source: 'local'
	},
	{
		slug: 'hazyquill',
		src: '/images/journey/hazyquill.webp',
		w: 1280,
		ratio: '29 / 20',
		focus: 'right top',
		alt: 'HazyQuill with its Appearance panel open: nine page themes, accent colours and a choice of reading fonts',
		year: 2026,
		project: 'hazyquill',
		source: 'local'
	},
	{
		slug: 'purrse',
		src: '/images/journey/purrse.webp',
		w: 1280,
		ratio: '20 / 11',
		focus: 'left top',
		alt: 'The Purrse landing page: "Built it? Go global." beside a globe drawn in text characters',
		year: 2026,
		project: 'purrse',
		source: 'local'
	},
	{
		slug: 'openloop',
		src: '/images/journey/openloop.webp',
		w: 1280,
		ratio: '4 / 3',
		focus: 'center 62%',
		alt: 'The OpenLoop app on a Mac: its service running, a Quest 3 headset pictured in the middle, and a note that no headset is linked yet',
		year: 2026,
		project: 'openloop',
		source: 'local'
	},
	{
		slug: 'kenbu',
		src: '/images/journey/kenbu.webp',
		w: 1000,
		alt: 'Kenbu in the headset: an avatar standing in a neon grid world, next to the floating menu panel',
		year: 2026,
		project: 'kenbu',
		source: 'local'
	},
	// Auvo: from my 2024 internship deck. The dashboard mock-up is 4:3 (a tablet frame, transparent corners).
	{
		slug: 'auvoid-dashboard',
		src: '/images/journey/auvoid-dashboard.webp',
		w: 1280,
		alt: 'AuvoID product mock-up on a tablet: credentials issued this month, usage, the organisation profile and a table of the latest credentials',
		year: 2024,
		project: 'AuvoID',
		source: 'local',
		ratio: '4 / 3',
		framed: true
	},
	{
		slug: 'auvoid-template',
		src: '/images/journey/auvoid-template.webp',
		w: 1440,
		alt: 'AuvoID beta: the "Tell us about your new Credential Template" form, with the template preview beside it',
		year: 2024,
		project: 'AuvoID',
		source: 'local'
	},
	{
		slug: 'vira-wallet-phone',
		src: '/images/journey/vira-wallet-phone.webp',
		alt: 'Vira wallet on a phone, scanning the AuvoID login QR code; tabs for credentials, connections, scan, profiles and settings',
		year: 2024,
		project: 'Vira wallet',
		source: 'local',
		ratio: '10 / 16',
		focus: 'center 68%'
	},
	{
		slug: 'slyng',
		src: '/images/journey/slyng.webp',
		w: 1280,
		alt: 'Slyng, then called Syren, as a Mac app: a server called Ham\'s Hub with a text channel, two people in voice and the member list',
		year: 2026,
		project: 'Slyng',
		source: 'local',
		ratio: '1280 / 797'
	},
	{
		slug: 'slyng-dms',
		src: '/images/journey/slyng-dms.webp',
		w: 1280,
		alt: 'Direct messages in Slyng, with a mushroom sticker from a friend',
		year: 2026,
		project: 'Slyng',
		source: 'local',
		ratio: '1280 / 816'
	},
	{
		slug: 'slyng-invites',
		src: '/images/journey/slyng-invites.webp',
		w: 1280,
		alt: 'Invite settings in Slyng: an invite can be for anyone, one instance or a single user, by handle or DID',
		year: 2026,
		project: 'Slyng',
		source: 'local',
		ratio: '1280 / 816'
	},
	{
		slug: 'slyng-embeds',
		src: '/images/journey/slyng-embeds.webp',
		w: 1280,
		alt: 'A Slyng channel with custom emoji, a sticker and a YouTube video playing inside a message',
		year: 2026,
		project: 'Slyng',
		source: 'local',
		ratio: '1280 / 815'
	},
	{
		slug: 'slyng-permissions',
		src: '/images/journey/slyng-permissions.webp',
		w: 1280,
		alt: 'Moderation view of a member in Slyng: their DID, home instance and roles, and what they may do in each channel',
		year: 2026,
		project: 'Slyng',
		source: 'local',
		ratio: '1280 / 1158'
	},
	{
		slug: 'slyng-moderation',
		src: '/images/journey/slyng-moderation.webp',
		w: 1280,
		alt: 'The moderation log of a member in Slyng, listing every role added or removed and who did it',
		year: 2026,
		project: 'Slyng',
		source: 'local',
		ratio: '1280 / 1169'
	},
	{
		slug: 'syr-uploads',
		src: '/images/journey/syr-uploads.webp',
		w: 1280,
		alt: 'The uploads page in Syr: files in a public folder, a storage meter and an upload at 59%',
		year: 2026,
		project: 'Syr',
		source: 'local',
		ratio: '1280 / 1155'
	},
	{
		slug: 'syr-profile',
		src: '/images/journey/syr-profile.webp',
		w: 1280,
		alt: 'A Syr profile seen by a visitor who is not signed in: a valid signature badge and a page of public files',
		year: 2026,
		project: 'Syr',
		source: 'local',
		ratio: '1280 / 814'
	},
	{
		slug: 'syr-comments',
		src: '/images/journey/syr-comments.webp',
		w: 1280,
		alt: 'Comments under a Syr post: nested replies, emoji reactions, and deleted comments that still show the key of who wrote them',
		year: 2026,
		project: 'Syr',
		source: 'local',
		ratio: '1280 / 824'
	},
	// 2026: my own photos
	{
		slug: 'aneurysm-angiogram',
		src: '/images/journey/aneurysm-angiogram.webp',
		w: 900,
		alt: 'A scan of my brain, with the aneurysm',
		year: 2026,
		project: 'The scan',
		source: 'local',
		ratio: '1 / 1'
	},
	{
		slug: 'surgery-hand',
		src: '/images/journey/surgery-hand.webp',
		w: 720,
		alt: 'My hand in a hospital bed after the surgery',
		year: 2026,
		project: 'After the surgery',
		source: 'local',
		ratio: '3 / 4'
	},
	{
		slug: 'surgery-wrist',
		src: '/images/journey/surgery-wrist.webp',
		w: 720,
		alt: 'My wrist after the surgery',
		year: 2026,
		project: 'After the surgery',
		source: 'local',
		ratio: '3 / 4'
	}
];
