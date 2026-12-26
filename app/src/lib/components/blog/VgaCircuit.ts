/**
 * The circuit of vga-verilog (2023), one clock tick at a time: two counters, comparators on fixed
 * numbers, four set/reset flip-flops and a memory that hands out its next pixel while both drawing
 * flip-flops are on. As in Verilog, everything reads the old values first and changes together.
 */
type SetReset = readonly [set: number, reset: number];
export interface Wiring {
	/** the counters go back to 0 after reaching these */
	lastTick: number;
	lastLine: number;
	drawX: SetReset;
	syncX: SetReset;
	drawY: SetReset;
	syncY: SetReset;
	/** a pulse pulls its wire down to 0 instead of up to 1 */
	pulseLow: boolean;
	/** pixels the memory has room for */
	words: number;
	/** the picture file goes down each column first, not along each row */
	byColumn: boolean;
	/** the vertical drawing flip-flop only listens on the last tick of a line */
	atLineEnd: boolean;
}

/** what the Verilog in the repo does, checked against its comparator values and port connections */
export const WRITTEN: Wiring = {
	lastTick: 1056,
	lastLine: 628,
	drawX: [1056, 800],
	syncX: [840, 968],
	drawY: [601, 600],
	syncY: [605, 628],
	pulseLow: true,
	words: 48_000,
	byColumn: true,
	atLineEnd: false
};
/** the same parts with the standard's numbers: 1056 x 628 ticks around an 800 x 600 picture */
export const REPAIRED: Wiring = {
	lastTick: 1055,
	lastLine: 627,
	drawX: [1055, 799],
	syncX: [840, 968],
	drawY: [627, 599],
	syncY: [601, 605],
	pulseLow: false,
	words: 480_000,
	byColumn: false,
	atLineEnd: true
};

const flip = (q: boolean, [set, reset]: SetReset, count: number) =>
	count === reset ? false : count === set ? true : q;

export class Circuit {
	/** where the beam was during the last tick, and what came out */
	x = 0;
	y = 0;
	on = false;
	color = 0;
	hsync = false;
	vsync = false;

	private h = 0;
	private v = 0;
	private drawX = true;
	private drawY = true;
	private next = 0;
	private wiring: Wiring;
	private memory: Uint32Array;

	constructor(wiring: Wiring, picture: Uint32Array) {
		this.wiring = wiring;
		this.memory = picture.subarray(0, wiring.words);
	}

	tick() {
		const w = this.wiring;
		const { h, v } = this;
		this.x = h;
		this.y = v;
		if (this.next >= w.words) this.next = 0;
		this.on = this.drawX && this.drawY;
		this.color = this.on ? this.memory[this.next++] : 0;
		this.drawX = flip(this.drawX, w.drawX, h);
		this.hsync = flip(this.hsync, w.syncX, h);
		if (!w.atLineEnd || h === w.lastTick) this.drawY = flip(this.drawY, w.drawY, v);
		this.vsync = flip(this.vsync, w.syncY, v);
		if (h === w.lastTick) {
			this.h = 0;
			this.v = v === w.lastLine ? 0 : v + 1;
		} else this.h = h + 1;
	}
}

const WIDE = 100;
const TALL = 75;
/** a lighthouse at dusk, drawn for this page at 100 x 75 */
function drawing(): Uint32Array {
	const p = new Uint32Array(WIDE * TALL);
	const dot = (x: number, y: number, c: number) => {
		if (x >= 0 && x < WIDE && y >= 0 && y < TALL) p[y * WIDE + x] = c;
	};
	const row = (x0: number, x1: number, y: number, c: number) => {
		for (let x = x0; x <= x1; x++) dot(x, y, c);
	};
	const sky = [0x1d1a4b, 0x33246b, 0x5a2f86, 0x8f3f8f, 0xc9558a, 0xf07c78, 0xfca86b, 0xffd27a];
	const sea = [0x3a5fa8, 0x2c4c94, 0x223b7c, 0x1a2d64, 0x14224f];
	const HORIZON = 52;
	// bands that melt into each other through a checkerboard
	const band = (colors: number[], x: number, at: number) => {
		const i = Math.floor(at);
		const melt = at - i > 0.66 && x % 2 === 0 ? 1 : 0;
		return colors[Math.min(colors.length - 1, i + melt)];
	};
	for (let y = 0; y < TALL; y++)
		for (let x = 0; x < WIDE; x++)
			dot(
				x,
				y,
				y < HORIZON
					? band(sky, x + y, (y / HORIZON) * sky.length)
					: band(sea, x + y, ((y - HORIZON) / (TALL - HORIZON)) * sea.length)
			);
	// stars
	for (const [x, y] of [
		[4, 5],
		[13, 11],
		[21, 3],
		[30, 8],
		[39, 4],
		[47, 12],
		[55, 2],
		[90, 6],
		[96, 14],
		[8, 18],
		[35, 16]
	])
		dot(x, y, 0xfff4d6);
	// sun, and its path on the water
	for (let y = -9; y <= 0; y++) {
		const r = Math.round(Math.sqrt(90 - y * y));
		row(30 - r, 30 + r, HORIZON - 1 + y, y < -5 ? 0xfff0a8 : 0xffe07a);
	}
	for (let y = 0; y < 17; y += 2)
		row(30 - 9 + (y >> 1), 30 + 9 - ((y * 3) >> 2) + (y % 4), HORIZON + y, 0xffc46b);
	// clouds
	for (const [x, y, n] of [
		[2, 27, 17],
		[44, 33, 15],
		[84, 30, 14]
	]) {
		row(x + 3, x + n - 5, y - 1, 0xf7a3b0);
		row(x, x + n, y, 0xf7a3b0);
		row(x + 2, x + n - 2, y + 1, 0xb4588f);
	}
	// a small boat
	row(6, 16, 60, 0x2a1530);
	row(7, 15, 61, 0x2a1530);
	for (let y = 0; y < 9; y++) row(11, 11 + (y >> 1), 50 + y, 0xfff4e0);
	for (let y = 0; y < 6; y++) row(9 - (y >> 1), 9, 53 + y, 0xf25d5d);
	for (let y = 49; y < 60; y++) dot(10, y, 0x2a1530);
	// the lamp's two beams
	for (let x = 0; x < 46; x++) {
		const half = Math.floor(x / 8);
		for (let y = -half; y <= half; y++) {
			// thins out: solid, every second pixel, every fourth
			if (x >= 14 && (x + y) % 2 !== 0) continue;
			if (x >= 28 && (y % 2 !== 0 || (x + y) % 4 !== 0)) continue;
			dot(67 - x, 18 + y, 0xffe9a0);
			dot(77 + x, 18 + y, 0xffe9a0);
		}
	}
	// rock
	const rock = [5, 8, 11, 13, 15, 17, 19, 20, 21, 22];
	rock.forEach((r, y) => {
		row(72 - r, 72 + r, 53 + y, y < 2 ? 0x4c8a5a : 0x3b2a45);
		if (y > 2)
			for (let x = 72 - r + ((y * 5) % 7); x < 72 + r; x += 7) row(x, x + 2, 53 + y, 0x5a4060);
	});
	row(47, 97, 63, 0xe8f1ff);
	row(52, 60, 64, 0x9fc0e8);
	row(76, 91, 64, 0x9fc0e8);
	// tower, striped, lit from the left
	for (let y = 24; y < 54; y++) {
		const half = 4 + Math.floor((y - 24) / 10);
		const red = Math.floor((y - 24) / 6) % 2 === 1;
		row(72 - half, 72 + half, y, red ? 0xe2424a : 0xfff4e0);
		row(72 + half - 2, 72 + half, y, red ? 0xa3283f : 0xcbb8c4);
	}
	for (const y of [27, 39]) for (let i = 0; i < 3; i++) row(71, 72, y + i, 0x2a1530);
	for (let y = 49; y < 54; y++) row(70, 73, y, 0x2a1530);
	// gallery, lamp room and roof
	row(65, 79, 23, 0x2a1530);
	row(66, 78, 22, 0x4a3357);
	for (let y = 15; y < 22; y++) {
		row(68, 76, y, 0x2a1530);
		row(69, 75, y, y > 16 && y < 20 ? 0xfffbe0 : 0xffd84d);
	}
	for (let y = 0; y < 5; y++) row(72 - y - 1, 72 + y + 1, 10 + y, 0xe2424a);
	for (let y = 7; y < 10; y++) dot(72, y, 0x2a1530);
	return p;
}

/** the converter: a picture at 800 x 600, written out as one long list of colours */
export function convert(byColumn: boolean): Uint32Array {
	const small = drawing();
	const out = new Uint32Array(800 * 600);
	const at = (x: number, y: number) => small[(y >> 3) * WIDE + (x >> 3)];
	let i = 0;
	if (byColumn) for (let x = 0; x < 800; x++) for (let y = 0; y < 600; y++) out[i++] = at(x, y);
	else for (let y = 0; y < 600; y++) for (let x = 0; x < 800; x++) out[i++] = at(x, y);
	return out;
}
