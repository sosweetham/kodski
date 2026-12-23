// Builds the chunky 3D logos on the home page (app/static/models/*.glb) from the flat icons in
// app/static/icons. Every SVG path is extruded with a small bevel and exported as GLB, laid out like
// the older Blender-made logos: lying flat in XZ, facing +Y (the camera looks down from above),
// centred on the origin and about 4.8 units across.
//
//   tile: the icon's rounded square becomes a thick coloured tile, the glyph sits raised on top
//   logo: the rounded square is dropped, every coloured path is extruded on its own
//
// Run from the repo root: node scripts/gen_tech_models.mjs [name ...]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const app = resolve(root, 'app');
const mod = (p) => import(pathToFileURL(resolve(app, 'node_modules', p)).href);

const MODELS = {
	rust: { svg: 'Rust.svg', style: 'tile' },
	go: { svg: 'GoLang.svg', style: 'tile', colors: { '#00b4e0': '#00add8' } },
	swift: { svg: 'Swift.svg', style: 'tile' },
	tauri: { svg: 'Tauri-Dark.svg', style: 'logo' },
	godot: { svg: 'Godot-Dark.svg', style: 'logo' }
};

// sizes in SVG pixels (the icons are 256 x 256), converted to scene units at the end
const SIZE = 4.8; // longest side in scene units, like the TS / Svelte logos
const TILE = { depth: 34, bevelThickness: 6, bevelSize: 5, bevelSegments: 3, curveSegments: 10 };
const GLYPH = { depth: 9, bevelThickness: 2.5, bevelSize: 1.2, bevelSegments: 2, curveSegments: 4 };
const LOGO = { depth: 26, bevelThickness: 4, bevelSize: 1.6, bevelSegments: 2, curveSegments: 6 };
const LAYER_STEP = 3; // later paths stand a little taller so stacked layers (eyes on a face) show

// node has Blob but no DOMParser / FileReader: borrow linkedom's parser and shim FileReader
const linkedom = await import(
	pathToFileURL(resolve(app, 'node_modules/linkedom/esm/index.js')).href
);
// SVGLoader reads node.style[prop] and expects '' for unset properties; linkedom gives undefined,
// which would wipe the fill attribute. These icons carry no inline styles, so serve empty ones.
const noStyle = new Proxy({}, { get: (_, k) => (k === 'length' ? 0 : '') });
globalThis.DOMParser = class extends linkedom.DOMParser {
	parseFromString(text, type) {
		const doc = super.parseFromString(text, type);
		for (const el of doc.querySelectorAll('*'))
			Object.defineProperty(el, 'style', { value: noStyle });
		return doc;
	}
};
globalThis.FileReader = class {
	readAsArrayBuffer(blob) {
		blob.arrayBuffer().then((buf) => {
			this.result = buf;
			this.onloadend?.();
		});
	}
	readAsDataURL(blob) {
		blob.arrayBuffer().then((buf) => {
			this.result = `data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(buf).toString('base64')}`;
			this.onloadend?.();
		});
	}
};

const THREE = await mod('three/build/three.module.js');
const { SVGLoader } = await mod('three/examples/jsm/loaders/SVGLoader.js');
const { GLTFExporter } = await mod('three/examples/jsm/exporters/GLTFExporter.js');
const { mergeGeometries, mergeVertices, toCreasedNormals } = await mod(
	'three/examples/jsm/utils/BufferGeometryUtils.js'
);

/** SVG (x, y down) + extrusion height -> scene (x, height up, y towards the viewer's bottom) */
function toScene(geometry, base) {
	const g = geometry.index ? geometry.toNonIndexed() : geometry;
	g.deleteAttribute('normal');
	g.deleteAttribute('uv');
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		p.setXYZ(i, x, z + base, y);
	}
	// swapping two axes mirrors the mesh, so flip the triangles back to face outwards
	for (let i = 0; i < p.count; i += 3) {
		const [x, y, z] = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
		p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
		p.setXYZ(i + 2, x, y, z);
	}
	return g;
}

function extrude(path, opts, base) {
	const shapes = path.toShapes();
	const geos = shapes.map((s) =>
		toScene(new THREE.ExtrudeGeometry(s, { bevelEnabled: true, ...opts }), base)
	);
	return geos.length ? mergeGeometries(geos) : null;
}

function build(name, spec) {
	const text = readFileSync(resolve(app, 'static/icons', spec.svg), 'utf8');
	const { paths } = new SVGLoader().parse(text);
	const byColor = new Map(); // one mesh per colour keeps the file small
	let layer = 0;
	for (const path of paths) {
		const isTile = path.userData.node.nodeName.toLowerCase() === 'rect';
		const fill = path.userData.style.fill;
		if (!fill || fill === 'none') continue;
		if (isTile && spec.style === 'logo') continue;
		let opts, base;
		if (isTile) {
			opts = TILE;
			base = 0;
		} else if (spec.style === 'tile') {
			opts = { ...GLYPH, depth: GLYPH.depth + layer * LAYER_STEP };
			base = TILE.depth;
			layer++;
		} else {
			opts = { ...LOGO, depth: LOGO.depth + layer * LAYER_STEP };
			base = 0;
			layer++;
		}
		const geo = extrude(path, opts, base);
		if (!geo) continue;
		const hex = new THREE.Color(fill).getHexString();
		const key = `#${hex}`;
		byColor.set(key, [...(byColor.get(key) ?? []), geo]);
	}

	const scene = new THREE.Scene();
	const group = new THREE.Group();
	group.name = `${name}Logo`;
	for (const [color, geos] of byColor) {
		// creased normals: round sides stay smooth, the bevel and face edges stay crisp; then weld
		const merged = mergeVertices(toCreasedNormals(mergeGeometries(geos), Math.PI / 5));
		const material = new THREE.MeshStandardMaterial({
			name: color,
			color: new THREE.Color(spec.colors?.[color] ?? color),
			roughness: 0.45,
			metalness: 0
		});
		const mesh = new THREE.Mesh(merged, material);
		mesh.name = `${name}-${color.slice(1)}`;
		group.add(mesh);
	}

	// centre on the origin and scale the longest side (in the XZ plane) to SIZE
	const box = new THREE.Box3().setFromObject(group);
	const size = box.getSize(new THREE.Vector3());
	const centre = box.getCenter(new THREE.Vector3());
	const s = SIZE / Math.max(size.x, size.z);
	for (const mesh of group.children) {
		mesh.geometry.translate(-centre.x, -centre.y, -centre.z);
		mesh.geometry.scale(s, s, s);
	}
	scene.add(group);
	return scene;
}

const exporter = new GLTFExporter();
const wanted = process.argv.slice(2);
for (const [name, spec] of Object.entries(MODELS)) {
	if (wanted.length && !wanted.includes(name)) continue;
	const glb = await exporter.parseAsync(build(name, spec), { binary: true });
	const out = resolve(app, 'static/models', `${name}Logo.glb`);
	writeFileSync(out, Buffer.from(glb));
	console.log(`${name}Logo.glb  ${(glb.byteLength / 1024).toFixed(0)} KB`);
}
