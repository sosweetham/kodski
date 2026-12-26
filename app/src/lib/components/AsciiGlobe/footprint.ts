import type { Pin } from './types';

/**
 * Where I have worked from and for: the places the ASCII globe pins.
 * Point at one and its box shows the country name plus these lines; every other country shows just its name.
 *
 * `country` is the name the globe shows on hover (India, Estonia, United States, Singapore, ...).
 * Keep lines short (26 characters at most, they are drawn in capitals) and few (two reads best).
 */
export const FOOTPRINT: Pin[] = [
	{ country: 'India', lines: ['Home base: Chandigarh', 'Also work in Bangalore'] },
	{ country: 'Estonia', lines: ['Auvo OÜ', 'Intern 2023, lead 2024-25'] },
	{ country: 'Singapore', lines: ['Ensombl', 'Founder 2025-26'] },
	{ country: 'United States', lines: ['WhiffTech LLC', 'Founder, present', 'whifftech.com'] }
];
