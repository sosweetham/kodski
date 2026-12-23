import type { CountryShape, World } from './geo';

export interface LoadedWorld {
	world: World;
	shapes: CountryShape[];
}

let pending: Promise<LoadedWorld> | undefined;

/** Natural Earth 110m (world-atlas, public domain) as its own lazy chunk, parsed once per page. */
export function loadWorld(): Promise<LoadedWorld> {
	pending ??= Promise.all([import('world-atlas/countries-110m.json'), import('./geo')]).then(
		([m, geo]) => {
			const world = m.default as unknown as World;
			return { world, shapes: geo.countryShapes(world) };
		}
	);
	return pending;
}
