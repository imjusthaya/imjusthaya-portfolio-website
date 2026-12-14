// The inside of your house: a cut-away room (like a dollhouse) with one spot for each part of the site.
//   desk -> About, bookshelf -> Blog, counter -> Shop, trophy shelf -> Awards, doormat -> back outside.
// Room coordinates: x = right, z = towards the camera, y = up. Floor is 10 x 7 units, centred on (0, 0).
import * as THREE from 'three';
import { toon, getTextures, signTexture } from './materials.js';
import { Player } from './player.js';
import { SHOP_URL } from '../content/content.mjs';

const W = 10;
const D = 7;
const HW = W / 2;
const HD = D / 2;
const PLAYER_R = 0.28;
const SPEED = 3;

function rep(tex, x, y) {
  const t = tex.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
}

export function createRoom() {
  const tx = getTextures();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2c6b72);
  const root = new THREE.Group();
  scene.add(root);

  scene.add(new THREE.AmbientLight(0xffffff, 1.7));
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.6);
  sun.position.set(-4, 9, 7);
  scene.add(sun);

  const colliders = []; // axis-aligned boxes [x0, z0, x1, z1]
  const box = (w, h, d, x, y, z, color, map = null, solid = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color, map));
    m.position.set(x, y, z);
    root.add(m);
    if (solid) colliders.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    return m;
  };
  const cyl = (rt, rb, h, x, y, z, color, seg = 12) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toon(color));
    m.position.set(x, y, z);
    root.add(m);
    return m;
  };

  // ---- floor, walls (back + left only: the cut-away)
  box(W + 0.6, 0.3, D + 0.4, 0, -0.15, 0, 0xe3bb8a, rep(tx.plank, 3, 3));
  box(W + 0.6, 2.9, 0.3, 0, 1.45, -HD - 0.15, 0xeadfc4, rep(tx.plank, 3, 1));
  box(0.3, 2.9, D + 0.4, -HW - 0.15, 1.45, 0, 0xeadfc4, rep(tx.plank, 3, 1));
  box(W + 0.6, 0.18, 0.4, 0, 2.95, -HD - 0.15, 0x7a4a2a); // wall caps
  box(0.4, 0.18, D + 0.4, -HW - 0.15, 2.95, 0, 0x7a4a2a);
  box(W + 0.6, 0.22, 0.12, 0, 0.11, -HD + 0.06, 0x7a4a2a); // skirting
  box(0.12, 0.22, D, -HW + 0.06, 0.11, 0, 0x7a4a2a);

  // ---- rug and doormat
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.04, 28), toon(0xd9694a));
  rug.scale.set(1.2, 1, 0.85);
  rug.position.set(0.2, 0.02, 0.7);
  root.add(rug);
  const rug2 = rug.clone();
  rug2.material = toon(0xf5cb6b);
  rug2.scale.set(0.7, 1.4, 0.5);
  rug2.position.set(0.2, 0.03, 0.7);
  root.add(rug2);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshBasicMaterial({ map: signTexture('MABUHAY', '#c9704f', '#fff6d8', 512, 256) }));
  mat.rotation.x = -Math.PI / 2;
  mat.position.set(0, 0.04, HD - 0.55);
  root.add(mat);

  // ---- windows (capiz shell panes)
  const windowFrame = (x, y, z, ry, w = 1.8, h = 1.2) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: rep(tx.capiz, 3, 2), color: 0xfff3c8 }));
    g.add(pane);
    const t = 0.1;
    [[0, h / 2 + t / 2, w + t * 2, t], [0, -h / 2 - t / 2, w + t * 2, t]].forEach(([px, py, bw, bh]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.14), toon(0x6b4226));
      b.position.set(px, py, 0.03);
      g.add(b);
    });
    [-w / 2 - t / 2, w / 2 + t / 2, 0].forEach((px) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(t, h + t * 2, 0.14), toon(0x6b4226));
      b.position.set(px, 0, 0.03);
      g.add(b);
    });
    root.add(g);
  };
  windowFrame(-HW + 0.02, 1.75, -1.0, Math.PI / 2, 2.0, 1.2); // over the desk
  windowFrame(3.8, 1.8, -HD + 0.02, 0, 1.8, 1.2); // over the counter

  // ---- parol (star lantern) on the back wall: a little nod to the Filipino Christmas lantern
  {
    const g = new THREE.Group();
    g.position.set(-0.1, 2.0, -HD + 0.45);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), toon(0xf5cb6b));
    star.scale.set(1, 1.15, 1);
    g.add(star);
    const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), toon(0xd9694a));
    star2.rotation.y = Math.PI / 4;
    star2.scale.set(0.7, 1.45, 0.7);
    g.add(star2);
    [-0.12, 0, 0.12].forEach((x, i) => {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.35 + i * 0.08, 6), toon(0x2f9db5));
      tail.rotation.x = Math.PI;
      tail.position.set(x, -0.55, 0);
      g.add(tail);
    });
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), toon(0x23303a));
    string.position.y = 0.65;
    g.add(string);
    root.add(g);
  }

  // ================= DESK (About) =================
  const dx = -HW + 0.75;
  box(1.0, 0.1, 2.0, dx, 0.82, -1.0, 0xb98a56, null, true); // top
  [-1.85, -0.15].forEach((z) => box(0.1, 0.8, 0.1, dx + 0.35, 0.4, z, 0x6b4226));
  [-1.85, -0.15].forEach((z) => box(0.1, 0.8, 0.1, dx - 0.35, 0.4, z, 0x6b4226));
  box(0.5, 0.04, 0.38, dx, 0.89, -1.0, 0xd8d8d0); // laptop base
  const lid = box(0.5, 0.34, 0.03, dx - 0.18, 1.06, -1.0, 0x3a4650);
  lid.rotation.z = -0.25;
  lid.rotation.y = Math.PI / 2;
  box(0.34, 0.2, 0.01, dx - 0.15, 1.06, -1.0, 0x8fe0e0).rotation.y = Math.PI / 2;
  cyl(0.11, 0.14, 0.05, dx + 0.1, 0.9, -1.75, 0x2f7f86); // lamp base
  cyl(0.02, 0.02, 0.45, dx + 0.1, 1.12, -1.75, 0x2f7f86);
  cyl(0.02, 0.2, 0.18, dx + 0.1, 1.4, -1.75, 0xf5cb6b);
  box(0.28, 0.02, 0.2, dx + 0.1, 0.89, -0.35, 0xffffff).rotation.y = 0.3; // paper
  // chair
  box(0.55, 0.08, 0.55, -2.9, 0.5, -1.0, 0x9a6a3c);
  box(0.08, 0.6, 0.55, -2.65, 0.85, -1.0, 0x9a6a3c);
  [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([ox, oz]) => box(0.06, 0.46, 0.06, -2.9 + ox, 0.23, -1.0 + oz, 0x6b4226));
  // framed photos on the wall
  box(0.04, 0.5, 0.4, -HW + 0.03, 2.25, 0.6, 0xf1e6c4);
  box(0.05, 0.4, 0.3, -HW + 0.04, 2.25, 0.6, 0x62c2be);
  box(0.04, 0.4, 0.34, -HW + 0.03, 1.6, 0.9, 0xf1e6c4);
  box(0.05, 0.3, 0.24, -HW + 0.04, 1.6, 0.9, 0xe9b44c);

  // A hollow shelf unit against the back wall: back panel, two sides, top, and one board per shelf.
  const cabinet = (cx0, w, h, d, shelfYs) => {
    const zc = -HD + d / 2;
    box(w, h, 0.06, cx0, h / 2, -HD + 0.05, 0x3a2418); // back
    box(0.08, h, d, cx0 - w / 2 + 0.04, h / 2, zc, 0x7a4a2a);
    box(0.08, h, d, cx0 + w / 2 - 0.04, h / 2, zc, 0x7a4a2a);
    box(w, 0.08, d, cx0, h - 0.04, zc, 0x7a4a2a);
    box(w, 0.1, d, cx0, 0.05, zc, 0x7a4a2a);
    shelfYs.forEach((y) => box(w - 0.1, 0.05, d - 0.04, cx0, y, zc, 0x9a6a3c));
    colliders.push([cx0 - w / 2, -HD, cx0 + w / 2, -HD + d]);
  };

  // ================= BOOKSHELF (Blog) =================
  const bx = -1.7;
  const bz = -HD + 0.3;
  const shelfYs = [0.55, 1.05, 1.55, 2.05];
  cabinet(bx, 2.3, 2.4, 0.6, shelfYs);
  const bookColors = [0xd9694a, 0x2f9db5, 0xf5cb6b, 0x7a6fb0, 0x6fc47c, 0xe9a23b, 0xb4553a, 0x8fe0e0];
  [0.1, ...shelfYs].forEach((y0, row) => {
    let x = bx - 1.0;
    let i = row * 3;
    for (;;) {
      const w = 0.1 + ((i * 7) % 5) * 0.03;
      const h = 0.3 + ((i * 11) % 5) * 0.03;
      if (x + w > bx + 1.0) break;
      const lean = row === 1 && i % 7 === 0 ? 0.25 : 0;
      const bk = box(w, h, 0.34, x + w / 2, y0 + 0.025 + h / 2, bz + 0.05, bookColors[i % bookColors.length]);
      bk.rotation.z = lean;
      x += w + 0.015;
      i++;
    }
  });

  // ================= TROPHY SHELF (Awards) =================
  const tx0 = 1.4;
  const tz = -HD + 0.28;
  cabinet(tx0, 2.2, 2.1, 0.5, [0.5, 1.1, 1.7]);
  box(1.9, 1.9, 0.02, tx0, 1.05, -HD + 0.09, 0xf0e4c0); // pale back lining
  const gold = 0xf2c94c;
  const trophy = (x, y, s = 1) => {
    cyl(0.15 * s, 0.15 * s, 0.05, x, y + 0.03, tz, 0x6b4226);
    cyl(0.04 * s, 0.05 * s, 0.2 * s, x, y + 0.15 * s, tz, gold, 8);
    cyl(0.17 * s, 0.07 * s, 0.22 * s, x, y + 0.36 * s, tz, gold, 12);
  };
  trophy(tx0 - 0.6, 0.53);
  trophy(tx0 + 0.1, 0.53, 1.3);
  trophy(tx0 - 0.35, 1.13, 0.95);
  trophy(tx0 + 0.55, 1.13);
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), toon(0xe0662a));
  ballMesh.position.set(tx0 - 0.55, 1.88, tz);
  root.add(ballMesh);
  [0, 1, 2].forEach((i) => cyl(0.07, 0.07, 0.03, tx0 + 0.2 + i * 0.2, 1.8, tz, [0xd9694a, gold, 0xb9afea][i]).rotation.x = Math.PI / 2);

  // ================= COUNTER (Shop) =================
  const cx = HW - 1.2;
  box(1.1, 1.0, 2.8, cx, 0.5, 0.2, 0x9a6a3c, rep(tx.plank, 1, 2), true);
  box(1.3, 0.1, 3.0, cx, 1.03, 0.2, 0xd9b27a);
  box(0.06, 1.0, 2.7, cx - 0.55, 0.5, 0.2, 0xd9694a); // painted front stripe
  const jar = (z, c, h = 0.3) => {
    cyl(0.12, 0.12, h, cx, 1.08 + h / 2, z, c, 10);
    cyl(0.13, 0.13, 0.05, cx, 1.1 + h, z, 0x23303a, 10);
  };
  jar(-0.9, 0xf5cb6b); jar(-0.45, 0x8fe0e0); jar(0.0, 0xd9694a, 0.38); jar(0.45, 0xb9afea); jar(0.9, 0x6fc47c);
  // sign above the counter, standing on two posts
  [-1.3, 1.7].forEach((z) => box(0.08, 0.7, 0.08, cx + 0.2, 1.4, z, 0x6b4226));
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.55, 2.2),
    [toon(0x6b4226), toon(0x6b4226), toon(0x6b4226), toon(0x6b4226),
      new THREE.MeshBasicMaterial({ map: signTexture('SHOP', '#f5cb6b', '#23303a', 512, 128) }), toon(0x6b4226)]
  );
  sign.position.set(cx + 0.2, 1.75, 0.2);
  root.add(sign);

  // ---- little plants
  const plant = (x, z, pot = 0xc9704f) => {
    cyl(0.2, 0.15, 0.3, x, 0.15, z, pot);
    [0, 1, 2, 3, 4].forEach((i) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), toon(0x4f9a52));
      leaf.position.set(x + Math.cos(i * 1.3) * 0.14, 0.5 + (i % 3) * 0.1, z + Math.sin(i * 1.3) * 0.14);
      leaf.scale.set(1, 1.5, 0.6);
      leaf.rotation.y = i;
      root.add(leaf);
    });
    colliders.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]);
  };
  plant(-HW + 0.5, HD - 0.5);
  plant(0.7 - 0.2, -HD + 0.45);

  // ---- the kid
  const kid = new Player().mesh;
  kid.position.set(0, 0, HD - 1.4);
  scene.add(kid);

  // ---- what you can interact with
  const stations = [
    { id: 'about', name: 'Your desk', x: -2.9, z: -1.0, r: 1.6, desc: 'About me: who I am, my timeline and what I care about.', link: '../about/', linkLabel: 'about me' },
    { id: 'blog', name: 'Bookshelf', x: -1.7, z: -2.2, r: 1.5, desc: 'The blog. Every post will be a book on this shelf.', link: '../blog/', linkLabel: 'read the blog' },
    { id: 'awards', name: 'Trophy shelf', x: 1.4, z: -2.2, r: 1.5, desc: 'Awards and recognition.', link: '../about/#awards', linkLabel: 'see awards' },
    { id: 'shop', name: 'Shop counter', x: HW - 2.3, z: 0.2, r: 1.7, desc: SHOP_URL ? 'My little store.' : 'The shop is not open yet. It will link to an outside store.', link: SHOP_URL, linkLabel: 'visit the shop' },
    { id: 'exit', name: 'The door', x: 0, z: HD - 0.8, r: 1.0, desc: 'Back out to the village.', action: 'exit-house', actionLabel: 'go outside' },
  ];

  // ---- movement
  const pos = new THREE.Vector2(0, HD - 1.4);
  let facing = Math.PI; // facing the camera is +z; kid mesh faces local +z
  facing = 0;
  let bob = 0;
  let auto = null;
  const limits = { x0: -HW + PLAYER_R + 0.1, x1: HW - PLAYER_R - 0.1, z0: -HD + PLAYER_R + 0.1, z1: HD - PLAYER_R - 0.05 };

  function resolve() {
    pos.x = Math.min(limits.x1, Math.max(limits.x0, pos.x));
    pos.y = Math.min(limits.z1, Math.max(limits.z0, pos.y));
    for (const [x0, z0, x1, z1] of colliders) {
      const cx2 = Math.min(x1, Math.max(x0, pos.x));
      const cz2 = Math.min(z1, Math.max(z0, pos.y));
      let ox = pos.x - cx2;
      let oz = pos.y - cz2;
      const d2 = ox * ox + oz * oz;
      if (d2 < PLAYER_R * PLAYER_R) {
        if (d2 < 1e-8) { // centre is inside the box: push out through the nearest side
          const left = pos.x - x0, right = x1 - pos.x, up = pos.y - z0, down = z1 - pos.y;
          const m = Math.min(left, right, up, down);
          if (m === left) pos.x = x0 - PLAYER_R; else if (m === right) pos.x = x1 + PLAYER_R;
          else if (m === up) pos.y = z0 - PLAYER_R; else pos.y = z1 + PLAYER_R;
        } else {
          const d = Math.sqrt(d2);
          ox /= d; oz /= d;
          pos.x = cx2 + ox * PLAYER_R;
          pos.y = cz2 + oz * PLAYER_R;
        }
      }
    }
  }

  function update(dt, axes) {
    let ax = axes.x;
    let az = -axes.y; // up on screen = away from the camera = -z
    if (ax || az) auto = null;
    if (auto) {
      const tx2 = auto.x - pos.x;
      const tz2 = auto.z - pos.y;
      const dist = Math.hypot(tx2, tz2);
      if (dist < 0.15) auto = null; else { ax = tx2 / dist; az = tz2 / dist; }
    }
    const len = Math.hypot(ax, az);
    const moving = len > 0.01;
    if (moving) {
      ax /= Math.max(1, len); az /= Math.max(1, len);
      pos.x += ax * SPEED * dt;
      pos.y += az * SPEED * dt;
      const want = Math.atan2(ax, az);
      let diff = ((want - facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      facing += diff * Math.min(1, dt * 14);
      bob += dt * 12;
    }
    resolve();
    kid.position.set(pos.x, moving ? Math.abs(Math.sin(bob)) * 0.05 : 0, pos.y);
    kid.rotation.y = facing;
    return moving;
  }

  function nearest() {
    let best = null;
    let bd = Infinity;
    for (const s of stations) {
      const d = Math.hypot(s.x - pos.x, s.z - pos.y);
      if (d < s.r && d < bd) { best = s; bd = d; }
    }
    return best;
  }

  function reset() {
    pos.set(0, HD - 1.4);
    facing = Math.PI; // face away from the camera, into the room
    auto = null;
    kid.position.set(pos.x, 0, pos.y);
    kid.rotation.y = facing;
  }

  /** Camera for the cut-away view; pulls back on tall (phone) screens so the whole room fits. */
  function cameraPose(aspect, out) {
    const k = Math.max(1, 1.5 / aspect);
    out.pos.set(0, 6.6 * k, 8.6 * k);
    out.look.set(0, 0.9, -0.2);
  }

  return { scene, kid, stations, update, nearest, reset, cameraPose, goTo: (x, z) => { auto = { x, z }; }, get pos() { return pos; } };
}
