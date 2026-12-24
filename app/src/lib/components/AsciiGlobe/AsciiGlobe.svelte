<script lang="ts">
	// A slowly turning Earth drawn in ASCII, for use as a page backdrop. Brought over from my Purrse landing.
	// It fills its parent (which must be positioned and have `isolation: isolate`): the globe paints under the
	// parent's content, the hover box over it. Keep opacity / transform off this element and use `dim` instead.
	//
	// The ASCII pass is AsciiEffect's (three/examples/jsm/effects/AsciiEffect.js): render the scene at one pixel per
	// character cell, read the brightness back, map it onto a density ramp. It is done here rather than through
	// AsciiEffect so countries can carry their own tone and the hovered one can light up: pointing at a country
	// pauses the turn and opens an ASCII box beside the cursor, its text resolving from glyphs, with the country's
	// name and, for the places in footprint.ts, what I did there.
	// The page keeps pointer events: the globe reads the cursor from window, so it works under overlaid content too.
	// three, d3-geo and the atlas load lazily in the browser, and the WebGL context is given back while off screen.
	import { onMount } from 'svelte';
	import { themeColor, themeKey } from '$lib/theme-colors';
	import { FOOTPRINT } from './footprint';
	import { TINY_PLACES } from './tiny';
	import { countryName, type Pin } from './types';
	import { loadWorld } from './world';

	interface Props {
		/** Globe diameter as a share of the box's shorter side. */
		fit?: number;
		/**
		 * A rising globe instead: the ball is `diameter` CSS pixels across whatever the box measures, its top `top`
		 * pixels under the box's top edge, its centre `centre` pixels from the box's left edge (the middle when
		 * left out). The box shows the part that fits and cuts the rest.
		 */
		rise?: { diameter: number; top?: number; centre?: number };
		/** How the ball is held, in radians: [nod towards the viewer, lean to the left]. */
		tilt?: [nod: number, lean: number];
		/** Where the light comes from, as seen on screen: [right, up, towards the viewer]. The far side thins out. */
		sun?: [x: number, y: number, z: number];
		/** Width of one character cell in CSS pixels; a cell is twice as tall. Smaller cells cost more. */
		cell?: number;
		/** Cell width of the hover box's text, in CSS pixels. */
		boxCell?: number;
		/** Seconds per full turn. */
		period?: number;
		/** The longitude facing the viewer on the first frame (78 = India). */
		lng?: number;
		/** Density ramp, emptiest first. */
		chars?: string;
		/** Theme token the characters take their colour from (any custom property the globe's element can see). */
		ink?: string;
		/** Theme token of the pinned places. */
		accent?: string;
		/** How strong the globe's characters are, 0..1. The hovered country and the box stay at full strength. */
		dim?: number;
		/** Fade the globe out towards the edge of its box. */
		vignette?: boolean;
		/** Point at a country to see its name. */
		interactive?: boolean;
		/** The pointer is ignored while it is over an element matching this selector. */
		quiet?: string;
		/** Places with something to say (footprint.ts). */
		pins?: Pin[];
		/** Called when the cursor moves onto the globe (land or sea) and off it again. */
		onhover?: (over: boolean) => void;
		class?: string;
	}
	let {
		fit = 0.94,
		rise,
		tilt = [0.32, -0.2],
		sun = [-0.55, 0.5, 0.67],
		cell = 6,
		boxCell = 8,
		period = 140,
		lng = 78,
		chars = ' .:-=+*#%@',
		ink = '--foreground',
		accent = '--primary',
		dim = 1,
		vignette = true,
		interactive = true,
		quiet = 'a, button, input, textarea, select, pre, .stylish, [role="menu"], [role="dialog"], [data-globe-quiet]',
		pins = FOOTPRINT,
		onhover,
		class: klass = ''
	}: Props = $props();

	const GLYPHS = '#%@*+=-:/\\|<>[]{}01';
	const PAD = 3; // blank columns inside the box, left and right of the text

	let host = $state<HTMLDivElement>();
	let back = $state<HTMLDivElement>();
	let front = $state<HTMLDivElement>();
	let ready = $state(false);
	let relayout: (() => void) | undefined;

	// the ink follows the palette and light/dark
	$effect(() => {
		themeKey();
		const tokens = {
			'--globe-ink': ink,
			'--globe-accent': accent,
			'--globe-paper': '--background'
		};
		const el = host;
		if (!el) return;
		// a frame later: the palette attribute and the dark class have landed by then
		const id = requestAnimationFrame(() => {
			for (const [name, token] of Object.entries(tokens))
				el.style.setProperty(name, themeColor(token, el));
		});
		return () => cancelAnimationFrame(id);
	});

	$effect(() => {
		void [cell, boxCell, fit, rise?.diameter, rise?.top, rise?.centre, tilt[0], tilt[1], sun[0], sun[1], sun[2]];
		relayout?.();
	});

	onMount(() => {
		const el = host;
		const backEl = back;
		const frontEl = front;
		if (!el || !backEl || !frontEl) return;
		let dead = false;
		let stop = () => {};

		(async () => {
			const [
				THREE,
				{ geoBounds, geoCircle, geoContains, geoDistance, geoEquirectangular, geoPath },
				world,
				{ contrastTones, countryNeighbours, farthestTone, inBounds, shapesNear }
			] = await Promise.all([import('three'), import('d3-geo'), loadWorld(), import('./geo')]);
			if (dead) return;

			// Land and sea as one texture, equirectangular for the sphere's UVs. Red is land (full red: the hovered
			// country), green a per-country tone, blue a pinned place.
			const map = document.createElement('canvas');
			map.width = 1024;
			map.height = 512;
			const ctx = map.getContext('2d') as CanvasRenderingContext2D;
			const path = geoPath(
				geoEquirectangular()
					.scale(map.width / (2 * Math.PI))
					.translate([map.width / 2, map.height / 2]),
				ctx
			);
			const texture = new THREE.CanvasTexture(map);
			// one sample per character cell, unblended, so tone and flags read back exactly
			texture.minFilter = THREE.NearestFilter;
			texture.magFilter = THREE.NearestFilter;
			texture.generateMipmaps = false;
			// Places too small for the atlas (tiny.ts) become discs at least one character across; their radius is set
			// from the globe's size on screen in resize().
			type Shape = (typeof world.shapes)[number];
			let tinyR = 0.02; // radians
			let tiny: (Shape & { at: [number, number] })[] = [];
			function buildTiny() {
				const deg = (tinyR * 180) / Math.PI;
				tiny = TINY_PLACES.map(([code, lat, lng]) => {
					const name = countryName(code);
					const feature = {
						type: 'Feature' as const,
						properties: { name },
						geometry: geoCircle().center([lng, lat]).radius(deg)()
					};
					return { name, feature, bounds: geoBounds(feature) as Shape['bounds'], at: [lng, lat] };
				});
			}
			buildTiny();
			// Each country gets one of TONES shades of the ink, picked so bordering countries sit far apart on the
			// scale. The sea carries tone 0, the full ink.
			const TONES = 5;
			const atlasTone = new Map<Shape, number>();
			contrastTones(countryNeighbours(world.world), TONES).forEach((t, i) => {
				atlasTone.set(world.shapes[i], t);
			});
			// a tiny place takes the tone farthest from the countries around it (Singapore apart from Malaysia)
			const tinyTone = new Map<string, number>(
				TINY_PLACES.map(([code, lat, lng]) => [
					countryName(code),
					farthestTone(
						shapesNear(world.shapes, [lng, lat], 3).map((i) => atlasTone.get(world.shapes[i]) ?? 0),
						TONES
					)
				])
			);
			const toneOf = (s: Shape) => atlasTone.get(s) ?? tinyTone.get(s.name) ?? 1;
			const pinned = new Map(pins.map((p) => [p.country.trim().toLowerCase(), p]));
			const pinOf = (s: Shape) => pinned.get(s.name.toLowerCase());
			function drawMap(lit: Shape | null) {
				ctx.fillStyle = '#000';
				ctx.fillRect(0, 0, map.width, map.height);
				for (const s of [...world.shapes, ...tiny]) {
					ctx.fillStyle = `rgb(${s === lit ? 255 : 128}, ${toneOf(s) * 48}, ${pinOf(s) ? 255 : 0})`;
					ctx.beginPath();
					path(s.feature);
					ctx.fill();
				}
				texture.needsUpdate = true;
			}
			drawMap(null);

			// Brightness is character density. Land is dense and the sea a faint stipple that runs out on the night side;
			// one fixed light (`sun`, from the upper left unless told otherwise) thins both, so the ball reads as a ball.
			// The lit country is solid and a pinned one a little denser. Out: red density, green tone, blue flags
			// (0.4 pinned + 0.6 lit).
			const material = new THREE.ShaderMaterial({
				uniforms: {
					map: { value: texture },
					sun: { value: new THREE.Vector3(...sun).normalize() }
				},
				vertexShader: `varying vec2 vUv; varying vec3 vN;
void main() { vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
				fragmentShader: `uniform sampler2D map; uniform vec3 sun; varying vec2 vUv; varying vec3 vN;
void main() {
	vec3 n = normalize(vN);
	vec4 t = texture2D(map, vUv);
	float land = smoothstep(0.2, 0.45, t.r);
	float lit = smoothstep(0.8, 0.95, t.r);
	float pin = step(0.5, t.b) * land;
	float day = pow(clamp(0.5 + 0.5 * dot(n, sun), 0.0, 1.0), 1.6);
	float sea = 0.03 + 0.13 * day;
	float ground = 0.36 + 0.64 * day;
	ground = mix(ground, min(1.0, ground + 0.22), pin);
	gl_FragColor = vec4(mix(mix(sea, ground, land), 1.0, lit), t.g, 0.4 * pin + 0.6 * step(0.75, t.r), 1.0);
}`
			});
			const geometry = new THREE.SphereGeometry(1, 64, 48);
			const earth = new THREE.Mesh(geometry, material);
			// lng faces the viewer: longitude 0 sits on +x and the camera looks down -z
			earth.rotation.y = (-(90 + lng) * Math.PI) / 180;
			const axis = new THREE.Group();
			axis.add(earth);
			const scene = new THREE.Scene();
			scene.add(axis);
			const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
			camera.position.z = 4;

			// The WebGL context only lives while the globe is on screen: a page has few of them to hand out.
			let renderer: import('three').WebGLRenderer | null = null;
			let target = new THREE.WebGLRenderTarget(1, 1);
			function acquire() {
				if (renderer) return true;
				try {
					renderer = new THREE.WebGLRenderer({
						antialias: false,
						alpha: false,
						powerPreference: 'low-power'
					});
				} catch {
					return false;
				}
				renderer.setPixelRatio(1);
				renderer.setClearColor(0x000000, 1);
				texture.needsUpdate = true;
				dirty = true;
				return true;
			}
			function release() {
				if (!renderer) return;
				// the scene's GPU side first, so it is rebuilt on the next context
				target.dispose();
				texture.dispose();
				material.dispose();
				geometry.dispose();
				renderer.dispose();
				renderer.forceContextLoss();
				renderer = null;
			}

			// The character grid: one render-target pixel per cell.
			const pre = document.createElement('pre');
			pre.className = 'ascii-grid';
			backEl.appendChild(pre);
			let cols = 1;
			let rows = 1;
			let pixels = new Uint8Array(4);
			let grid: string[][] = [];
			// The hover box: its own text, over the page.
			const boxPre = document.createElement('pre');
			boxPre.className = 'ascii-grid ascii-box';
			boxPre.hidden = true;
			frontEl.appendChild(boxPre);

			// One character per cell: `size` wide, two cells tall, in the page's mono face.
			const probe = document.createElement('span');
			probe.textContent = 'M'.repeat(40);
			probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;letter-spacing:0';
			function fitGrid(p: HTMLPreElement, size: number) {
				const s = p.style;
				const fontSize = size / 0.6;
				s.fontSize = `${fontSize}px`;
				s.lineHeight = `${size * 2}px`;
				probe.style.font = `${fontSize}px ${getComputedStyle(p).fontFamily}`;
				backEl?.appendChild(probe);
				const advance = probe.getBoundingClientRect().width / 40;
				probe.remove();
				s.letterSpacing = `${advance ? size - advance : 0}px`;
			}

			function resize() {
				if (!el) return;
				const w = Math.max(1, el.clientWidth);
				const h = Math.max(1, el.clientHeight);
				cols = Math.ceil(w / cell);
				rows = Math.ceil(h / (cell * 2));
				const W = cols * cell;
				const H = rows * cell * 2;
				const r = Math.max(1, rise ? rise.diameter / 2 : (Math.min(w, h) * fit) / 2);
				// the ball's centre in the box: the middle, or hanging from the top edge when it rises
				const cx = rise?.centre ?? w / 2;
				const cy = rise ? (rise.top ?? 0) + r : h / 2;
				axis.rotation.set(tilt[0], 0, tilt[1]);
				material.uniforms.sun.value.set(...sun).normalize();
				// a tiny place's disc is wide enough to always catch a character at the centre of the ball
				const nextR = Math.max(7, cell * 1.2) / r;
				if (Math.abs(nextR - tinyR) > 1e-4) {
					tinyR = nextR;
					buildTiny();
					if (hover && !world.shapes.includes(hover.shape)) hover = null;
					drawMap(hover?.shape ?? null);
				}
				camera.left = -cx / r;
				camera.right = (W - cx) / r;
				camera.top = cy / r;
				camera.bottom = (cy - H) / r;
				camera.updateProjectionMatrix();
				target.dispose();
				target = new THREE.WebGLRenderTarget(cols, rows, { depthBuffer: true });
				pixels = new Uint8Array(cols * rows * 4);
				fitGrid(pre, cell);
				fitGrid(boxPre, boxCell);
				dirty = true;
			}

			// ---- hover: which country is under the cursor, and the box ----
			type Hover = { shape: Shape; lines: string[]; x: number; y: number; at: number };
			let hover: Hover | null = null;
			let pointer: { x: number; y: number } | null = null;
			let lastProbe = '';
			let leaveTimer = 0;
			let tapTimer = 0;
			const ray = new THREE.Raycaster();
			const ndc = new THREE.Vector2();

			// whether the cursor is over the ball at all, reported to the caller on change
			let over = false;
			function setOver(v: boolean) {
				if (v === over) return;
				over = v;
				onhover?.(v);
			}
			function countryAt(clientX: number, clientY: number) {
				if (!el) return null;
				const rect = el.getBoundingClientRect();
				const x = clientX - rect.left;
				const y = clientY - rect.top;
				if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
					setOver(false);
					return null;
				}
				ndc.set((x / (cols * cell)) * 2 - 1, -((y / (rows * cell * 2)) * 2 - 1));
				ray.setFromCamera(ndc, camera);
				const uv = ray.intersectObject(earth)[0]?.uv;
				setOver(!!uv);
				if (!uv) return null;
				const at: [number, number] = [uv.x * 360 - 180, uv.y * 180 - 90];
				// tiny places first, so Singapore wins over Malaysia; where two discs overlap, the nearer centre wins
				let near: { s: Shape; d: number } | null = null;
				for (const t of tiny) {
					const d = geoDistance(at, t.at);
					if (d < tinyR && (!near || d < near.d)) near = { s: t, d };
				}
				const shape =
					near?.s ?? world.shapes.find((s) => inBounds(s.bounds, at) && geoContains(s.feature, at));
				return shape ? { shape, x, y } : null;
			}
			function linesFor(shape: Shape): string[] {
				return [shape.name, ...(pinOf(shape)?.lines ?? [])].map((l) =>
					l.toUpperCase().slice(0, 26)
				);
			}
			function updateHover(now: number) {
				if (!interactive || !pointer) {
					if (hover) clearHover();
					setOver(false);
					return;
				}
				const found = countryAt(pointer.x, pointer.y);
				const key = found ? found.shape.name : '';
				if (!found) {
					if (hover && !leaveTimer) leaveTimer = window.setTimeout(clearHover, 140);
					lastProbe = key;
					return;
				}
				clearTimeout(leaveTimer);
				leaveTimer = 0;
				if (!hover || hover.shape !== found.shape) {
					hover = { ...found, lines: linesFor(found.shape), at: now };
					drawMap(found.shape);
					dirty = true;
				} else if (key === lastProbe && (hover.x !== found.x || hover.y !== found.y)) {
					hover.x = found.x;
					hover.y = found.y;
					dirty = true;
				}
				lastProbe = key;
			}
			function clearHover() {
				leaveTimer = 0;
				if (!hover) return;
				hover = null;
				drawMap(null);
				dirty = true;
			}

			/**
			 * What is left of the viewport after every overflow-clipping ancestor, less a margin, in the globe's own
			 * pixels. The box may leave the globe's box, never this.
			 */
			const EDGE = 8;
			function visibleRect() {
				let left = 0;
				let top = 0;
				let right = document.documentElement.clientWidth;
				let bottom = window.innerHeight;
				for (let a = el?.parentElement; a && a !== document.body; a = a.parentElement) {
					const cs = getComputedStyle(a);
					if (
						cs.overflowX === 'visible' &&
						cs.overflowY === 'visible' &&
						cs.contain === 'none' &&
						cs.clipPath === 'none'
					)
						continue;
					const ar = a.getBoundingClientRect();
					left = Math.max(left, ar.left);
					top = Math.max(top, ar.top);
					right = Math.min(right, ar.right);
					bottom = Math.min(bottom, ar.bottom);
				}
				const r = el?.getBoundingClientRect() ?? { left: 0, top: 0 };
				return {
					left: left - r.left + EDGE,
					top: top - r.top + EDGE,
					right: right - r.left - EDGE,
					bottom: bottom - r.top - EDGE
				};
			}

			/**
			 * Writes the box beside the cursor: border, PAD blank columns either side, text resolving from glyphs. The
			 * leader from the cursor to the box runs on the globe's grid. Returns whether the text is still resolving.
			 */
			function stampBox(h: Hover, now: number, motion: boolean): boolean {
				const inner = Math.max(...h.lines.map((l) => [...l].length)) + PAD * 2;
				const bw = inner + 2;
				const body = ['', ...h.lines, ''];
				const bh = body.length + 2;
				const pw = bw * boxCell;
				const ph = bh * boxCell * 2;
				// Open to the right of the cursor if the box fits on screen there, else to the left; snapped to the
				// globe's cells so the leader meets it.
				const v = visibleRect();
				const gap = 24;
				let bx = h.x + gap;
				if (bx + pw > v.right) bx = h.x - gap - pw;
				bx = Math.max(v.left, Math.min(bx, v.right - pw));
				bx = Math.round(bx / cell) * cell;
				let by = Math.max(v.top, Math.min(h.y - ph / 2, v.bottom - ph));
				by = Math.round(by / (cell * 2)) * cell * 2;

				// on the globe grid: a mark under the cursor and the leader to the box's edge, lit
				const col = Math.floor(h.x / cell);
				const row = Math.floor(h.y / (cell * 2));
				const put = (x: number, c: string) => {
					if (row >= 0 && row < rows && x >= 0 && x < cols) {
						grid[row][x] = c;
						tones[row][x] = LIT;
					}
				};
				put(col, '+');
				const [from, to] =
					bx > h.x ? [col + 1, Math.ceil(bx / cell) - 1] : [Math.floor((bx + pw) / cell), col - 1];
				for (let x = from; x <= to; x++) put(x, '-');

				const elapsed = now - h.at;
				const out: string[] = [];
				let k = 0;
				for (let y = 0; y < bh; y++) {
					if (y === 0 || y === bh - 1) {
						out.push(`+${'-'.repeat(inner)}+`);
						continue;
					}
					const text = [...body[y - 1]];
					let line = '';
					for (let i = 0; i < text.length; i++, k++) {
						const due = 80 + k * 18;
						let c = text[i];
						if (motion && c !== ' ' && elapsed < due)
							c = elapsed > due - 280 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : ' ';
						line += c;
					}
					out.push(`|${' '.repeat(PAD)}${line.padEnd(inner - PAD)}|`);
				}
				boxPre.textContent = out.join('\n');
				boxPre.style.left = `${bx}px`;
				boxPre.style.top = `${by}px`;
				return elapsed < 80 + k * 18;
			}

			const ramp = [...chars];
			const PIN = TONES + 1;
			const LIT = TONES + 2;
			const LIT_PIN = TONES + 3;
			let tones: number[][] = [];
			const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
			/** The grid as text, each run of one tone in a span of its shade (t0, the plain ink, needs none). */
			function toned(g: string[][], t: number[][]): string {
				let out = '';
				for (let y = 0; y < g.length; y++) {
					if (y) out += '\n';
					let open = 0;
					for (let x = 0; x < g[y].length; x++) {
						const c = g[y][x];
						// blanks take no colour, so they never split a run
						const k = c === ' ' ? open : (t[y][x] ?? 0);
						if (k !== open) {
							if (open) out += '</span>';
							if (k) out += `<span class="t${k}">`;
							open = k;
						}
						out += ESC[c] ?? c;
					}
					if (open) out += '</span>';
				}
				return out;
			}
			function paint(now: number, motion: boolean) {
				if (!renderer) return false;
				renderer.setRenderTarget(target);
				renderer.render(scene, camera);
				renderer.readRenderTargetPixels(target, 0, 0, cols, rows, pixels);
				renderer.setRenderTarget(null);
				grid = [];
				tones = [];
				for (let y = 0; y < rows; y++) {
					const line: string[] = [];
					const tone: number[] = [];
					const src = (rows - 1 - y) * cols * 4; // pixel rows run bottom-up
					for (let x = 0; x < cols; x++) {
						const o = src + x * 4;
						line.push(ramp[Math.min(ramp.length - 1, Math.floor((pixels[o] / 256) * ramp.length))]);
						const flags = pixels[o + 2];
						tone.push(
							flags > 204
								? LIT_PIN
								: flags > 128
									? LIT
									: flags > 50
										? PIN
										: Math.min(TONES, Math.round(pixels[o + 1] / 48))
						);
					}
					grid.push(line);
					tones.push(tone);
				}
				const resolving = hover ? stampBox(hover, now, motion) : false;
				boxPre.hidden = !hover;
				pre.innerHTML = toned(grid, tones);
				return resolving;
			}

			const still = matchMedia('(prefers-reduced-motion: reduce)');
			let onScreen = false;
			let raf = 0;
			let last = 0;
			let dirty = true;
			let resolving = false;
			let releaseTimer = 0;
			const FRAME = 1000 / 20; // a slow turn needs no more than 20 frames a second
			const FRAME_TEXT = 1000 / 40; // the glyph reveal runs smoother
			function frame(now: number) {
				raf = requestAnimationFrame(frame);
				const dt = now - last;
				if (dt < (resolving ? FRAME_TEXT : FRAME)) return;
				last = now;
				updateHover(now);
				const turning = !hover && !still.matches;
				if (turning) earth.rotation.y += (Math.min(dt, 250) * 2 * Math.PI) / (period * 1000);
				if (turning || dirty || resolving) {
					resolving = paint(now, !still.matches);
					dirty = false;
					ready = true;
				}
			}
			function sync() {
				const run = onScreen && !document.hidden;
				clearTimeout(releaseTimer);
				if (run && !raf) {
					if (!acquire()) return;
					last = 0;
					raf = requestAnimationFrame(frame);
				} else if (!run && raf) {
					cancelAnimationFrame(raf);
					raf = 0;
				}
				// scrolled away for a moment: keep the context; gone for longer: hand it back
				if (!onScreen) releaseTimer = window.setTimeout(release, 1500);
			}

			const isQuiet = (t: EventTarget | null) =>
				!!quiet && t instanceof Element && !!t.closest(quiet);
			const onMove = (e: PointerEvent) => {
				if (e.pointerType !== 'mouse') return;
				// not while dragging something, not over links and the like
				pointer = e.buttons || isQuiet(e.target) ? null : { x: e.clientX, y: e.clientY };
			};
			// touch: a tap shows the box for a moment; a swipe (scrolling) does nothing
			let down: { x: number; y: number; t: number } | null = null;
			const onDown = (e: PointerEvent) => {
				if (e.pointerType === 'mouse') return;
				down = { x: e.clientX, y: e.clientY, t: e.timeStamp };
			};
			const onUp = (e: PointerEvent) => {
				if (e.pointerType === 'mouse' || !down) return;
				const tap =
					e.timeStamp - down.t < 600 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12;
				down = null;
				if (!tap || isQuiet(e.target)) return;
				pointer = { x: e.clientX, y: e.clientY };
				clearTimeout(tapTimer);
				tapTimer = window.setTimeout(() => (pointer = null), 3200);
			};
			const onCancel = () => (down = null);
			// (a finger lifting off also "leaves": that must not close the box a tap just opened)
			const onLeave = (e: PointerEvent) => {
				if (e.pointerType === 'mouse') pointer = null;
			};
			window.addEventListener('pointermove', onMove, { passive: true });
			window.addEventListener('pointerdown', onDown, { passive: true });
			window.addEventListener('pointerup', onUp, { passive: true });
			window.addEventListener('pointercancel', onCancel, { passive: true });
			document.documentElement.addEventListener('pointerleave', onLeave);

			// a box that only touches the edge of the screen counts as intersecting: ask for a sliver of it,
			// or the globe keeps turning one screen up from where anyone is looking
			const io = new IntersectionObserver(
				([e]) => {
					onScreen = e ? e.isIntersecting && e.intersectionRatio >= 0.01 : true;
					sync();
				},
				{ threshold: [0, 0.01] }
			);
			io.observe(el);
			const ro = new ResizeObserver(resize);
			ro.observe(el);
			document.addEventListener('visibilitychange', sync);
			document.fonts?.ready.then(() => !dead && resize());
			relayout = resize;

			resize();

			stop = () => {
				relayout = undefined;
				cancelAnimationFrame(raf);
				clearTimeout(leaveTimer);
				clearTimeout(tapTimer);
				clearTimeout(releaseTimer);
				window.removeEventListener('pointermove', onMove);
				window.removeEventListener('pointerdown', onDown);
				window.removeEventListener('pointerup', onUp);
				window.removeEventListener('pointercancel', onCancel);
				document.documentElement.removeEventListener('pointerleave', onLeave);
				io.disconnect();
				ro.disconnect();
				document.removeEventListener('visibilitychange', sync);
				pre.remove();
				boxPre.remove();
				release();
				target.dispose();
				geometry.dispose();
				material.dispose();
				texture.dispose();
			};
		})().catch(() => {});

		return () => {
			dead = true;
			stop();
		};
	});
</script>

<div
	bind:this={host}
	class="ascii-globe {klass}"
	style:--globe-dim={Math.max(0, Math.min(1, dim))}
	aria-hidden="true"
>
	<div bind:this={back} class="back" class:is-ready={ready} class:vignette></div>
	<div bind:this={front} class="front"></div>
</div>

<style>
	/* No stacking context here, on purpose: the two layers sort among the parent's content. */
	.ascii-globe {
		position: absolute;
		inset: 0;
		pointer-events: none;
		user-select: none;
		--globe-ink: currentColor;
		--globe-accent: currentColor;
		--globe-paper: transparent;
	}
	.back {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		opacity: 0;
		transition: opacity 900ms ease-out;
		contain: strict;
	}
	.back.is-ready {
		opacity: 1;
	}
	/* --globe-mask on a parent swaps the fade for another one */
	.back.vignette {
		mask-image: var(--globe-mask, radial-gradient(closest-side, black 58%, transparent 97%));
		mask-composite: intersect;
	}
	.front {
		position: absolute;
		inset: 0;
		z-index: 20;
	}
	.ascii-globe :global(pre.ascii-grid) {
		position: absolute;
		top: 0;
		left: 0;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		overflow: visible;
		white-space: pre;
		font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
		font-weight: 400;
		font-variant-ligatures: none;
		font-feature-settings:
			'liga' 0,
			'calt' 0;
		color: color-mix(in srgb, var(--globe-ink) calc(var(--globe-dim) * 100%), transparent);
	}
	/* Per-country shades of the ink, from full to 40%: bordering countries are toned far apart (contrastTones). */
	/* Runs of one shade stay inline. (The class is not `grid`: Tailwind would make the pre a CSS grid and every run
	   its own row.) */
	.ascii-globe :global(pre.ascii-grid span) {
		display: inline;
	}
	.ascii-globe :global(pre.ascii-grid .t2) {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	.ascii-globe :global(pre.ascii-grid .t3) {
		color: color-mix(in srgb, currentColor 66%, transparent);
	}
	.ascii-globe :global(pre.ascii-grid .t4) {
		color: color-mix(in srgb, currentColor 52%, transparent);
	}
	.ascii-globe :global(pre.ascii-grid .t5) {
		color: color-mix(in srgb, currentColor 40%, transparent);
	}
	/* a pinned place: the accent, a little stronger than the land around it */
	.ascii-globe :global(pre.ascii-grid .t6) {
		color: color-mix(
			in srgb,
			var(--globe-accent) calc(min(1, var(--globe-dim) * 1.8) * 100%),
			transparent
		);
	}
	/* the country under the cursor, and the leader to its box: full strength */
	.ascii-globe :global(pre.ascii-grid .t7) {
		color: var(--globe-ink);
	}
	.ascii-globe :global(pre.ascii-grid .t8) {
		color: var(--globe-accent);
	}
	.ascii-globe :global(pre.ascii-box) {
		color: var(--globe-ink);
		background: color-mix(in srgb, var(--globe-paper) 96%, transparent);
	}
	.ascii-globe :global(pre.ascii-box[hidden]) {
		display: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.back {
			transition: none;
		}
	}
</style>
