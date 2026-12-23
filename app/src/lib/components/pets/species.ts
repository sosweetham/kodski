/** Pet sprites live in /static/images/pets/<folder>/<colour>_<anim>_8fps.gif (see CREDITS.md there). */

export type PetState = 'idle' | 'lie' | 'run' | 'swipe' | 'walk' | 'walkFast';
export type TransitionRow = Record<PetState, number>;
export type TransitionTable = Record<PetState, TransitionRow>;

export interface Species {
	name: string;
	folder: string;
	colours: string[];
	/** animations this species actually has a gif for */
	states: PetState[];
	/** rendered width in px */
	width: number;
	/** px to push the sprite down so its feet touch the nav (gifs have empty rows at the bottom) */
	nudge?: number;
	/** multiplier on the walk / walkFast / run speeds */
	speed?: number;
	/** overrides for single cells of the transition table */
	tweaks?: Partial<Record<PetState, Partial<TransitionRow>>>;
}

/**
 * The dog's original table. Rows do not all add up to 1 on purpose:
 * whatever is left over means "keep doing what you are doing".
 */
export const baseTransitions: TransitionTable = {
	idle: { idle: 0.2, lie: 0.3, swipe: 0.3, walk: 0.1, walkFast: 0.05, run: 0.05 },
	lie: { idle: 0.2, lie: 0.3, swipe: 0.02, walk: 0.1, walkFast: 0.05, run: 0.05 },
	swipe: { idle: 0.2, lie: 0.15, swipe: 0.3, walk: 0.2, walkFast: 0.1, run: 0.05 },
	walk: { idle: 0.3, lie: 0.1, swipe: 0.1, walk: 0.3, walkFast: 0.15, run: 0.05 },
	walkFast: { idle: 0.075, lie: 0.015, swipe: 0.01, walk: 0.2, walkFast: 0.5, run: 0.2 },
	run: { idle: 0.05, lie: 0.02, swipe: 0.03, walk: 0.05, walkFast: 0.25, run: 0.5 }
};

const all: PetState[] = ['idle', 'lie', 'run', 'swipe', 'walk', 'walkFast'];
const noLie: PetState[] = ['idle', 'run', 'swipe', 'walk', 'walkFast'];

export const species = {
	dog: {
		name: 'dog',
		folder: 'dog',
		colours: ['akita', 'black', 'brown', 'red', 'white'],
		states: all,
		width: 34
	},
	fox: {
		name: 'fox',
		folder: 'fox',
		colours: ['red', 'white'],
		states: all,
		width: 30,
		speed: 1.2
	},
	crab: {
		name: 'crab',
		folder: 'crab',
		colours: ['red'],
		states: noLie,
		width: 40,
		nudge: -2,
		speed: 0.8,
		// ferris is a busy little guy: waves more, idles less
		tweaks: { idle: { swipe: 0.4, idle: 0.1 } }
	},
	snake: {
		name: 'snake',
		folder: 'snake',
		colours: ['green'],
		states: noLie,
		width: 30,
		speed: 0.7
	},
	duck: {
		name: 'duck',
		folder: 'rubber-duck',
		colours: ['yellow'],
		states: noLie,
		width: 32,
		nudge: 3,
		speed: 0.9
	},
	turtle: {
		name: 'turtle',
		folder: 'turtle',
		colours: ['green', 'orange'],
		states: all,
		width: 40,
		speed: 0.5,
		// turtles do not sprint much
		tweaks: { walk: { walkFast: 0.05, run: 0.01 }, run: { run: 0.2, walk: 0.3 } }
	}
} satisfies Record<string, Species>;

export type SpeciesName = keyof typeof species;
export const speciesNames = Object.keys(species) as SpeciesName[];

const file: Record<PetState, string> = {
	idle: 'idle',
	lie: 'lie',
	run: 'run',
	swipe: 'swipe',
	walk: 'walk',
	walkFast: 'walk_fast'
};

export const gif = (s: Species, colour: string, state: PetState) =>
	`/images/pets/${s.folder}/${colour}_${file[state]}_8fps.gif`;

/** base table + tweaks, with cells for missing animations dropped (their share becomes "stay put") */
export function transitionsFor(s: Species): Map<PetState, TransitionRow> {
	const table = new Map<PetState, TransitionRow>();
	for (const from of s.states) {
		const row = { ...baseTransitions[from], ...s.tweaks?.[from] } as TransitionRow;
		for (const to of all) if (!s.states.includes(to)) delete (row as Partial<TransitionRow>)[to];
		table.set(from, row);
	}
	return table;
}
