// Map helpers for the ASCII globe. Brought over from my Purrse landing's globe package, minus the pricing bits.
import { geoBounds } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { feature, neighbors } from 'topojson-client';
import { fullName } from './types';

export type LngLat = [lng: number, lat: number];

export interface CountryShape {
	/** The name shown on hover. */
	name: string;
	feature: Feature<Geometry, { name: string }>;
	bounds: [LngLat, LngLat];
}

type Topo = Parameters<typeof feature>[0];
type Obj = Parameters<typeof feature>[1];
export type World = Topo & { objects: { countries: Obj } };

export function countryShapes(world: World): CountryShape[] {
	const fc = feature(world, world.objects.countries) as unknown as FeatureCollection<
		Geometry,
		{ name: string }
	>;
	return fc.features.map((f) => ({
		name: fullName(f.properties.name),
		feature: f,
		bounds: geoBounds(f) as [LngLat, LngLat]
	}));
}

/** For each of countryShapes(world), by index, the indexes of the countries it shares a border with. */
export function countryNeighbours(world: World): number[][] {
	const countries = world.objects.countries as unknown as {
		geometries: Parameters<typeof neighbors>[0];
	};
	return neighbors(countries.geometries);
}

/**
 * A tone 1..n for each node so that neighbours sit as far apart on the scale as the map allows (as a political map
 * colours bordering countries apart). DSatur order: the node with the most differently toned neighbours goes next,
 * ties to the one with most neighbours; it takes the tone farthest from its toned neighbours, then the one used least.
 */
export function contrastTones(adj: readonly (readonly number[])[], n: number): number[] {
	const tone: number[] = Array(adj.length).fill(0);
	const used: number[] = Array(n + 1).fill(0);
	const left = new Set(adj.keys());
	while (left.size) {
		let pick = -1;
		let best = [-1, -1];
		for (const i of left) {
			const sat = new Set(adj[i].map((j) => tone[j]).filter(Boolean)).size;
			if (sat > best[0] || (sat === best[0] && adj[i].length > best[1])) {
				best = [sat, adj[i].length];
				pick = i;
			}
		}
		left.delete(pick);
		tone[pick] = farthestTone(adj[pick].map((j) => tone[j]).filter(Boolean), n, used);
		used[tone[pick]]++;
	}
	return tone;
}

/** The tone 1..n farthest from every tone in `near` (then from their sum, then the least used). */
export function farthestTone(
	near: readonly number[],
	n: number,
	used: readonly number[] = []
): number {
	let choice = 1;
	let score = -Infinity;
	for (let t = 1; t <= n; t++) {
		const gaps = near.map((u) => Math.abs(u - t));
		const s =
			(gaps.length ? Math.min(...gaps) : n) * 1e6 +
			gaps.reduce((a, b) => a + b, 0) * 1e3 -
			(used[t] ?? 0);
		if (s > score) {
			score = s;
			choice = t;
		}
	}
	return choice;
}

/** Whether a bounding box holds the point; a box across the antimeridian wraps. */
export function inBounds([[w, s], [e, n]]: [LngLat, LngLat], [lng, lat]: LngLat): boolean {
	if (lat < s || lat > n) return false;
	return w <= e ? lng >= w && lng <= e : lng >= w || lng <= e;
}

/** Indexes of the shapes whose bounding box, widened by `pad` degrees, holds the point. */
export function shapesNear(shapes: readonly CountryShape[], at: LngLat, pad: number): number[] {
	const out: number[] = [];
	shapes.forEach((c, i) => {
		const [[w, s], [e, n]] = c.bounds;
		if (
			inBounds(
				[
					[w - pad, s - pad],
					[e + pad, n + pad]
				],
				at
			)
		)
			out.push(i);
	});
	return out;
}
