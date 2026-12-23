/** A place with something to say: the globe tints it and adds `lines` under its name in the hover box. */
export interface Pin {
	/** The name the globe shows on hover (India, Estonia, United States, Singapore, ...). */
	country: string;
	lines: string[];
}

let names: Intl.DisplayNames | undefined;

/** English name of an ISO 3166-1 alpha-2 code ("SG" -> "Singapore"). */
export function countryName(code: string): string {
	try {
		names ??= new Intl.DisplayNames(['en'], { type: 'region' });
		return names.of(code.toUpperCase()) ?? code;
	} catch {
		return code;
	}
}

// the atlas abbreviates a few names; spelled out for the hover box
const FULL: Record<string, string> = {
	'W. Sahara': 'Western Sahara',
	'United States of America': 'United States',
	'Dem. Rep. Congo': 'DR Congo',
	'Dominican Rep.': 'Dominican Republic',
	'Falkland Is.': 'Falkland Islands',
	'Fr. S. Antarctic Lands': 'French Southern Lands',
	'Central African Rep.': 'Central African Republic',
	'Eq. Guinea': 'Equatorial Guinea',
	'Solomon Is.': 'Solomon Islands',
	'N. Cyprus': 'Northern Cyprus',
	'Bosnia and Herz.': 'Bosnia and Herzegovina',
	'S. Sudan': 'South Sudan',
	Macedonia: 'North Macedonia',
	eSwatini: 'Eswatini'
};

/** A world-atlas country name, unabbreviated. */
export function fullName(name: string): string {
	return FULL[name] ?? name;
}
