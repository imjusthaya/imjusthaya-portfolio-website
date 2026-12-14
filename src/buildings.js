import * as THREE from 'three';
import { toon, toonGlass, getTextures, signTexture, stripeTexture, rng } from './materials.js';

// Scale rule used everywhere: the kid is about 1.05 tall, so
//   a door is ~1.4, a ground floor ~1.6, a basketball rim ~1.8, a jeepney ~1.6.
// All builders return a THREE.Group whose origin is on the ground, +Y up, +Z = the front.
// They are placeholders made of simple shapes: replace any of them with a Blender model later.

function box(g, w, h, d, x, y, z, color, map = null, rot = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color, map));
  m.position.set(x, y, z);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  g.add(m);
  return m;
}

function cyl(g, r1, r2, h, x, y, z, color, seg = 10, rot = null) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), toon(color));
  m.position.set(x, y, z);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  g.add(m);
  return m;
}

function ball(g, r, x, y, z, color, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), toon(color));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  g.add(m);
  return m;
}

function pot(g, x, z, bloom = 0xe87a62) {
  cyl(g, 0.15, 0.11, 0.24, x, 0.12, z, 0xc47a3f, 8);
  ball(g, 0.2, x, 0.4, z, 0x3e8a4f);
  ball(g, 0.07, x + 0.1, 0.5, z + 0.06, bloom);
  ball(g, 0.07, x - 0.08, 0.46, z - 0.1, 0xf5cb6b);
}

/** Bahay na bato: stone ground floor, wooden upper floor with capiz windows, tiled roof. */
export function bahayNaBato(roofColor = 0xb4553a) {
  const t = getTextures();
  const g = new THREE.Group();

  box(g, 4.6, 0.18, 3.6, 0, 0.09, 0, 0x9d9684); // plinth
  box(g, 4.4, 1.6, 3.4, 0, 0.8, 0, 0xb9b2a0, t.stone);

  // central double door under an arch
  const arch = new THREE.Mesh(new THREE.CircleGeometry(0.47, 16, 0, Math.PI), toon(0x3a2a1e));
  arch.position.set(0, 1.0, 1.715);
  g.add(arch);
  [-0.23, 0.23].forEach((x) => {
    box(g, 0.44, 0.98, 0.07, x, 0.55, 1.72, 0x7a4f2c);
    box(g, 0.3, 0.34, 0.08, x, 0.34, 1.725, 0x5e3b20);
    box(g, 0.3, 0.34, 0.08, x, 0.76, 1.725, 0x5e3b20);
  });
  box(g, 0.05, 0.16, 0.09, 0.05, 0.55, 1.74, 0xe9b44c);

  // side openings with iron bars
  [-1.4, 1.4].forEach((x) => {
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16, 0, Math.PI), toon(0x3a2a1e));
    a.position.set(x, 1.0, 1.715);
    g.add(a);
    box(g, 0.8, 0.9, 0.05, x, 0.55, 1.71, 0x3a2a1e);
    [-0.3, -0.15, 0, 0.15, 0.3].forEach((b) => box(g, 0.035, 1.25, 0.05, x + b, 0.8, 1.74, 0x8a6a4a));
  });

  // steps
  [0.15, 0.3, 0.45].forEach((h, i) => box(g, 1.3, h, 0.3, 0, h / 2, 2.5 - i * 0.3, 0xa8a290));
  pot(g, -1.0, 2.75, 0xe87a62);
  pot(g, 1.0, 2.75, 0xb9afea);

  // wooden upper floor, overhanging
  box(g, 4.8, 1.9, 3.8, 0, 2.55, 0, 0xa9763f, t.plank);
  box(g, 4.9, 0.14, 3.9, 0, 1.64, 0, 0x6b4424);
  box(g, 4.9, 0.14, 3.9, 0, 3.5, 0, 0x6b4424);
  [-1.65, -0.55, 0.55, 1.65].forEach((x) => {
    box(g, 1.0, 0.9, 0.06, x, 2.75, 1.93, 0x6b4424);
    box(g, 0.84, 0.74, 0.04, x, 2.75, 1.97, 0xf6edc9, t.capiz);
  });
  [-0.55, 0.55].forEach((x, i) => {
    box(g, 0.95, 0.1, 0.24, x, 2.24, 2.02, 0x6b4424);
    [-0.28, 0, 0.28].forEach((dx) => ball(g, 0.13, x + dx, 2.38, 2.02, 0x3e8a4f));
    ball(g, 0.06, x + 0.12, 2.5, 2.06, i ? 0xf5cb6b : 0xe87a62);
  });
  [-1, 1].forEach((s) => [-0.7, 0.7].forEach((z) => {
    box(g, 0.06, 0.9, 1.0, s * 2.43, 2.75, z, 0x6b4424);
    box(g, 0.04, 0.74, 0.84, s * 2.47, 2.75, z, 0xf6edc9, t.capiz);
  }));

  // porch lamp
  box(g, 0.14, 0.04, 0.2, 0.78, 1.5, 1.8, 0x3a2a1e);
  ball(g, 0.1, 0.78, 1.4, 1.86, 0xffe08a);

  // hip roof with a tile pattern, plus a stone chimney
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 1.6, 4), toon(roofColor, t.roofTiles));
  roof.position.set(0, 4.3, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.81);
  g.add(roof);
  box(g, 0.5, 0.9, 0.5, 1.3, 4.5, -0.6, 0xb9b2a0, t.stone);
  return g;
}

/** Bahay kubo: nipa hut on short stilts, woven walls, thatched roof, ladder. */
export function bahayKubo() {
  const t = getTextures();
  const g = new THREE.Group();
  [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2], [-1.5, 0], [1.5, 0]].forEach((p) =>
    cyl(g, 0.13, 0.13, 1.1, p[0], 0.55, p[1], 0x7a5a3a));
  box(g, 3.6, 0.18, 3.0, 0, 1.15, 0, 0xa98760);
  box(g, 3.2, 1.7, 2.6, 0, 2.1, 0, 0xc79a64, t.weave);
  box(g, 0.8, 1.4, 0.06, -0.6, 1.95, 1.31, 0x4a3320);
  box(g, 0.75, 0.62, 0.06, 0.9, 2.35, 1.31, 0x4a3320);
  box(g, 0.2, 0.55, 0.05, 1.42, 2.35, 1.38, 0x8a6a4a, null, [0, -0.7, 0]);
  box(g, 3.2, 0.12, 1.0, 0, 1.2, 2.0, 0xa98760);
  // ladder
  [-0.35, 0.35].forEach((x) => box(g, 0.07, 1.4, 0.07, x, 0.6, 2.85, 0x7a5a3a, null, [-0.5, 0, 0]));
  [0.3, 0.62, 0.94].forEach((y) => box(g, 0.7, 0.05, 0.06, 0, y, 3.12 - y * 0.55, 0x7a5a3a));
  // water jar and a pot
  ball(g, 0.3, -2.0, 0.3, 1.9, 0xb5603f, 1, 1.05, 1);
  pot(g, 2.0, 1.9, 0xf5cb6b);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 2.4, 4), toon(0xc9a64e, t.thatch));
  roof.position.set(0, 4.15, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.05, 1, 0.9);
  g.add(roof);
  return g;
}

/** Coconut palm (single). */
export function palm() {
  const g = new THREE.Group();
  cyl(g, 0.1, 0.18, 3.4, 0, 1.7, 0, 0x8a6a4a);
  const crown = new THREE.Group();
  crown.position.set(0, 3.4, 0);
  g.add(crown);
  for (let f = 0; f < 6; f++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (f * Math.PI) / 3;
    crown.add(pivot);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), toon(0x3e8a4f));
    leaf.position.set(1.0, -0.1, 0);
    leaf.rotation.z = -0.35;
    leaf.scale.set(1.3, 0.1, 0.35);
    pivot.add(leaf);
  }
  ball(crown, 0.16, 0.15, -0.2, 0.15, 0x6b4a2a);
  ball(crown, 0.16, -0.15, -0.2, -0.1, 0x6b4a2a);
  return g;
}

/** Wooden village arch with a gold beam and a welcome sign. */
export function arch(text = 'MABUHAY!') {
  const g = new THREE.Group();
  box(g, 0.3, 3.4, 0.3, -1.7, 1.7, 0, 0x8a6a4a);
  box(g, 0.3, 3.4, 0.3, 1.7, 1.7, 0, 0x8a6a4a);
  box(g, 4.2, 0.45, 0.45, 0, 3.55, 0, 0xe9b44c);
  const wood = toon(0x7a5230);
  const face = toon(0xffffff, signTexture(text, '#F1E6C4', '#B4553A'));
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 0.08), [wood, wood, wood, wood, face, face]);
  board.position.set(0, 3.0, 0);
  g.add(board);
  return g;
}

/** Fiesta bunting: a string between two poles with little coloured flags. */
export function bunting(width = 8) {
  const g = new THREE.Group();
  const h = 3.4;
  cyl(g, 0.06, 0.06, h, -width / 2, h / 2, 0, 0x7a5230, 6);
  cyl(g, 0.06, 0.06, h, width / 2, h / 2, 0, 0x7a5230, 6);
  box(g, width, 0.04, 0.04, 0, h - 0.1, 0, 0x2b3a42);
  const colors = [0xe87a62, 0xf5cb6b, 0x8fe0e0, 0xb9afea];
  const n = Math.round(width * 2);
  for (let i = 0; i < n; i++) {
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 3), toon(colors[i % 4]));
    flag.position.set(-width / 2 + 0.3 + (i * (width - 0.6)) / (n - 1), h - 0.35, 0);
    flag.rotation.z = Math.PI;
    g.add(flag);
  }
  return g;
}

/** A wooden signboard on two posts. Faces +Z. */
export function signBoard(text, w = 2.2) {
  const g = new THREE.Group();
  const h = 0.55;
  cyl(g, 0.06, 0.06, 1.7, -w / 2 + 0.2, 0.85, 0, 0x7a5230, 6);
  cyl(g, 0.06, 0.06, 1.7, w / 2 - 0.2, 0.85, 0, 0x7a5230, 6);
  const wood = toon(0x7a5230);
  const face = toon(0xffffff, signTexture(text, '#F1E6C4', '#23303A', 512, Math.round(512 * (h / w))));
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), [wood, wood, wood, wood, face, face]);
  board.position.set(0, 1.45, 0);
  g.add(board);
  return g;
}

/** Flat coloured pad that marks an empty plot where a future project building will go. */
export function plotMarker(color) {
  const g = new THREE.Group();
  box(g, 2.4, 0.12, 2.4, 0, 0.06, 0, color);
  box(g, 2.0, 0.14, 2.0, 0, 0.07, 0, 0xf7f3e3);
  box(g, 1.8, 0.16, 1.8, 0, 0.08, 0, color);
  return g;
}

/** Basketball hoop on a pole. Faces +Z (the court side). Rim is 1.8 high. */
export function hoop() {
  const g = new THREE.Group();
  cyl(g, 0.08, 0.11, 2.8, 0, 1.4, 0, 0x6f8088, 8);
  box(g, 0.1, 0.1, 1.0, 0, 2.55, 0.5, 0x6f8088);
  box(g, 1.5, 1.0, 0.07, 0, 2.3, 1.0, 0xf4f1e4); // backboard
  box(g, 0.66, 0.5, 0.075, 0, 2.15, 1.0, 0xc8553d); // painted square
  box(g, 0.54, 0.38, 0.08, 0, 2.15, 1.0, 0xf4f1e4);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 18), toon(0xe0662e));
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 1.8, 1.3);
  g.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.14, 0.36, 10, 1, true), toonGlass(0xffffff, 0.75));
  net.position.set(0, 1.62, 1.3);
  g.add(net);
  return g;
}

export function basketball() {
  const g = new THREE.Group();
  ball(g, 0.17, 0, 0.17, 0, 0xe0662e);
  return g;
}

export function bench() {
  const g = new THREE.Group();
  box(g, 1.7, 0.1, 0.5, 0, 0.5, 0, 0xa9763f);
  box(g, 1.7, 0.45, 0.08, 0, 0.82, -0.22, 0xa9763f);
  [-0.7, 0.7].forEach((x) => box(g, 0.1, 0.5, 0.45, x, 0.25, 0, 0x6f8088));
  return g;
}

/** Jeepney, parked. Long axis is Z, front at +Z. About 3.1 long and 1.6 high after scaling. */
export function jeepney(body = 0x2f5f9e) {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  g.add(inner);
  const chrome = 0xd7dce0;
  box(inner, 1.7, 0.35, 5.0, 0, 0.65, 0, 0x3a3a3f);
  [[-0.9, 1.6], [0.9, 1.6], [-0.9, -1.5], [0.9, -1.5]].forEach(([x, z]) => {
    cyl(inner, 0.42, 0.42, 0.3, x, 0.42, z, 0x23252a, 12, [0, 0, Math.PI / 2]);
    cyl(inner, 0.2, 0.2, 0.32, x, 0.42, z, chrome, 8, [0, 0, Math.PI / 2]);
  });
  box(inner, 1.8, 0.7, 4.2, 0, 1.1, -0.4, body); // lower body
  box(inner, 1.84, 0.09, 4.22, 0, 0.88, -0.4, 0xf2c94c); // painted stripes
  box(inner, 1.84, 0.09, 4.22, 0, 1.02, -0.4, 0xc8553d);
  box(inner, 1.6, 0.62, 0.9, 0, 0.98, 2.15, body); // hood
  box(inner, 1.2, 0.4, 0.06, 0, 0.98, 2.62, chrome); // grill
  [-0.5, 0.5].forEach((x) => ball(inner, 0.13, x, 1.05, 2.6, 0xffeaa0));
  box(inner, 1.7, 0.9, 3.4, 0, 1.9, -0.55, 0xf1e6c4); // passenger cabin
  [-1.6, -0.95, -0.3, 0.35, 1.0].forEach((z) => [-0.87, 0.87].forEach((x) => box(inner, 0.04, 0.5, 0.5, x, 1.95, z - 0.3, 0x28414a)));
  box(inner, 1.4, 0.5, 0.05, 0, 1.95, 1.17, 0x28414a); // windscreen
  box(inner, 1.95, 0.14, 3.7, 0, 2.43, -0.5, 0xe9b44c); // roof
  box(inner, 1.6, 0.06, 2.6, 0, 2.62, -0.5, 0x6f8088); // roof rack
  [-0.5, 0, 0.5].forEach((x) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 6), toon(chrome));
    c.position.set(x, 2.62, 1.2);
    inner.add(c);
  });
  box(inner, 1.2, 0.1, 0.4, 0, 0.72, -2.85, chrome); // rear step
  box(inner, 1.7, 0.14, 0.2, 0, 0.55, 2.62, chrome); // bumper
  inner.scale.setScalar(0.62);
  return g;
}

/** Sari-sari store: little neighbourhood shop with a striped awning and a sign. Front at +Z. */
export function sariSari(text = 'SARI-SARI STORE') {
  const t = getTextures();
  const g = new THREE.Group();
  const rand = rng(5);
  box(g, 2.8, 1.7, 2.4, 0, 0.85, 0, 0xefe0b0);
  box(g, 2.84, 0.5, 2.44, 0, 0.25, 0, 0xc8553d);
  box(g, 2.1, 0.9, 0.06, 0, 1.05, 1.2, 0x2a2018); // shop opening
  const snacks = [0xe87a62, 0xf5cb6b, 0x8fe0e0, 0xb9afea, 0x7bc67e, 0xf2a27f];
  [0.82, 1.14, 1.42].forEach((y) => {
    for (let i = 0; i < 8; i++) box(g, 0.18, 0.2, 0.12, -0.9 + i * 0.26, y, 1.24, snacks[Math.floor(rand() * snacks.length)]);
  });
  box(g, 2.3, 0.1, 0.5, 0, 0.82, 1.45, 0xa9763f); // counter top
  box(g, 2.3, 0.45, 0.12, 0, 0.55, 1.65, 0x8a5f32);
  const awn = box(g, 3.2, 0.08, 1.2, 0, 1.9, 1.7, 0xffffff, null, [0.3, 0, 0]);
  awn.material = toon(0xffffff, stripeTexture('#C8553D', '#F4F1E4', 10));
  const tin = box(g, 3.1, 0.1, 2.9, 0, 1.82, 0.05, 0xffffff, t.tin, [0.06, 0, 0]);
  void tin;
  [-1.1, 1.1].forEach((x) => box(g, 0.08, 0.4, 0.08, x, 2.0, 1.0, 0x7a5230));
  const wood = toon(0x7a5230);
  const face = toon(0xffffff, signTexture(text, '#F2C94C', '#B4553A', 512, 128));
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.6, 0.08), [wood, wood, wood, wood, face, face]);
  board.position.set(0, 2.4, 1.0);
  g.add(board);
  box(g, 0.7, 0.5, 0.5, -1.75, 0.3, 1.5, 0xd7e6ef); // ice cooler
  box(g, 0.74, 0.08, 0.54, -1.75, 0.58, 1.5, 0x7fb6d6);
  box(g, 0.4, 0.05, 0.4, 1.75, 0.45, 1.6, 0x4a6fa5); // plastic chair
  box(g, 0.4, 0.4, 0.05, 1.75, 0.68, 1.4, 0x4a6fa5);
  [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(([x, z]) => box(g, 0.04, 0.42, 0.04, 1.75 + x, 0.21, 1.6 + z, 0x4a6fa5));
  return g;
}

/** Electric pole with a crossarm and a transformer. The wires are drawn by the world. */
export const POLE_ATTACH = [[-0.7, 4.8, 0], [0, 4.8, 0], [0.7, 4.8, 0]];
export function electricPole(withTransformer = false) {
  const g = new THREE.Group();
  cyl(g, 0.07, 0.12, 4.8, 0, 2.4, 0, 0x8a6a4a, 8);
  box(g, 1.8, 0.1, 0.12, 0, 4.55, 0, 0x6b4a2e);
  POLE_ATTACH.forEach((a) => cyl(g, 0.045, 0.045, 0.2, a[0], 4.66, 0, 0x9fb8c4, 6));
  box(g, 0.1, 0.1, 0.5, 0, 3.7, 0.15, 0x6b4a2e); // little step board
  if (withTransformer) {
    cyl(g, 0.22, 0.22, 0.55, 0.28, 3.95, 0.24, 0x6f8088, 10);
    cyl(g, 0.12, 0.12, 0.08, 0.28, 4.28, 0.24, 0x3a3a3f, 8);
  }
  return g;
}
