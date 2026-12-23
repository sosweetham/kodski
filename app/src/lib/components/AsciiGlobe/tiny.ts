/**
 * Places too small for the Natural Earth 110m atlas (world-atlas countries-110m has no shape for them), as
 * [ISO alpha-2, latitude, longitude] of the capital or main island. The ASCII globe draws each as a small disc, at
 * least one character across, so it can be pointed at: Singapore between Malaysia and Indonesia, Hong Kong next to
 * Macau, the island states.
 */
export const TINY_PLACES: readonly (readonly [string, number, number])[] = [
	['AD', 42.55, 1.6],
	['AG', 17.07, -61.8],
	['AW', 12.52, -69.97],
	['BB', 13.19, -59.54],
	['BH', 26.07, 50.55],
	['BM', 32.31, -64.76],
	['CV', 15.1, -23.6],
	['DM', 15.42, -61.35],
	['FM', 6.88, 158.22],
	['GD', 12.12, -61.68],
	['HK', 22.32, 114.17],
	['KI', 1.45, 173.0],
	['KM', -11.65, 43.33],
	['KN', 17.3, -62.72],
	['KY', 19.31, -81.25],
	['LC', 13.91, -60.98],
	['LI', 47.16, 9.55],
	['MH', 7.11, 171.18],
	['MO', 22.2, 113.54],
	['MT', 35.94, 14.38],
	['MU', -20.35, 57.55],
	['MV', 3.2, 73.22],
	['NR', -0.52, 166.93],
	['PW', 7.51, 134.58],
	['SC', -4.68, 55.49],
	['SG', 1.35, 103.82],
	['SM', 43.94, 12.46],
	['ST', 0.19, 6.61],
	['TO', -21.18, -175.2],
	['TV', -8.52, 179.2],
	['VC', 13.25, -61.2],
	['WS', -13.76, -172.1]
];
