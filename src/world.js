import * as THREE from 'three';
import { R, frameAt, placeOnSphere, surfacePlane, surfaceRoad } from './sphere.js';
import { toon, toonInstanced, groundMaterial, skyMaterial, courtTexture, COURT, rng } from './materials.js';
import {
  bahayNaBato, bahayKubo, palm, arch, bunting, signBoard, plotMarker, hoop, basketball, bench,
  jeepney, sariSari, electricPole, POLE_ATTACH,
} from './buildings.js';
import { PLACES } from './data/places.js';

const Y = new THREE.Vector3(0, 1, 0);

export function createWorld() {
  const group = new THREE.Group();
  const colliders = []; // { n: unit vector, ang: angular radius in radians, h: height }
  const places = [];

  // h = how tall the thing is (the camera only needs to dodge things taller than it is)
  const addCollider = (n, radius, h = 4) => colliders.push({ n: n.clone().normalize(), ang: radius / R, h });
  const at = (obj, x, z, yaw = 0, lift = 0) => { placeOnSphere(obj, x, z, yaw, lift); group.add(obj); return obj; };
  const colliderAt = (x, z, r, h) => addCollider(frameAt(x, z).pos, r, h);

  // ---------- sky and ground ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMaterial());
  sky.frustumCulled = false;
  sky.renderOrder = -10;

  const planetGeo = new THREE.SphereGeometry(R, 170, 110);
  planetGeo.rotateZ(Math.PI / 2); // sphere poles go to the sides, the village sits on top
  group.add(new THREE.Mesh(planetGeo, groundMaterial()));

  // ---------- roads, court, paddy ----------
  const sand = toon(0xede4bf);
  const road = (x1, z1, x2, z2, w = 1.5) => group.add(surfaceRoad(sand, x1, z1, x2, z2, w, 0.05));
  road(0, 21, 0, 0, 1.7); // arch -> court
  road(8.8, 0, 25.5, 0); // east road
  road(14, -8, 14, 8, 1.3); // branding / ui-ux
  road(22, -8, 22, 8, 1.3); // graphic / web
  road(0, 6.75, -16.2, 6.75); // west road: school, CampusConnect, BookBridge
  road(-8.0, -4.6, -9.6, -6.2, 1.3); // to your house
  road(0, 17, -2.4, 17, 1.2); // to contact

  group.add(surfacePlane(toon(0xffffff, courtTexture()), 0, 0, COURT.w, COURT.d, 0, 0.1));

  group.add(surfacePlane(toon(0xa9c95a), 2, -17, 10, 4.5, 0, 0.06)); // rice paddy
  for (let i = 0; i < 5; i++) group.add(surfacePlane(toon(0x86ae3f), 2, -18.4 + i * 0.9, 10, 0.12, 0, 0.09));

  // ---------- court furniture ----------
  at(hoop(), -8.6, 0, Math.PI / 2);
  at(hoop(), 8.6, 0, -Math.PI / 2);
  colliderAt(-8.6, 0, 0.35, 2.9);
  colliderAt(8.6, 0, 0.35, 2.9);
  at(basketball(), 1.3, 0.7, 0, 0.1);
  at(bench(), -3.5, -6.1, 0);
  at(bench(), 3.5, -6.1, 0);
  [-3.5, 3.5].forEach((x) => colliderAt(x, -6.1, 0.9, 1));

  // ---------- places from data ----------
  const addSign = (text, x, z, yaw) => {
    const w = Math.min(3.6, 1.2 + 0.17 * text.length);
    at(signBoard(text, w), x, z, yaw);
    colliderAt(x, z, 0.5, 1.9);
  };

  PLACES.forEach((p) => {
    if (p.kind === 'bnb' || p.kind === 'kubo') {
      const s = p.scale ?? 1;
      const obj = p.kind === 'bnb' ? bahayNaBato(p.roof) : bahayKubo();
      const fx = p.facing[0] - p.x;
      const fz = p.facing[1] - p.z;
      const yaw = Math.atan2(fx, fz);
      placeOnSphere(obj, p.x, p.z, yaw);
      obj.scale.setScalar(s);
      group.add(obj);
      const height = (p.kind === 'bnb' ? 5.2 : 5.3) * s;
      if (p.blocker) colliderAt(p.x, p.z, p.blocker, height);
      if (p.sign) {
        // a signboard beside the front steps, facing the same way as the house
        const len = Math.hypot(fx, fz);
        const ux = fx / len;
        const uz = fz / len;
        const front = 3.9 * s;
        const side = 2.9 * s;
        addSign(p.sign, p.x + ux * front + uz * side, p.z + uz * front - ux * side, yaw);
      }
    } else if (p.kind === 'lane') {
      [-2.6, 2.6].forEach((dx) => [-1.5, 1.5].forEach((dz) => {
        at(plotMarker(p.color), p.x + dx, p.z + dz, 0, 0.02);
      }));
      const sgn = p.z < 0 ? -1 : 1;
      addSign(p.sign, p.x + 1.5, sgn * 1.9, sgn < 0 ? 0 : Math.PI);
    }

    const stop = p.stop ?? [p.x, p.z];
    places.push({
      ...p,
      n: frameAt(p.x, p.z).pos.clone().normalize(),
      stopN: frameAt(stop[0], stop[1]).pos.clone().normalize(),
    });
  });
  addSign('PLAZA COURT', 3.2, 6.2, 0);

  // ---------- village life ----------
  at(arch('MABUHAY!'), 0, 21, 0);
  colliderAt(-1.7, 21, 0.35, 3.5);
  colliderAt(1.7, 21, 0.35, 3.5);
  at(bunting(4.6), 0, 10.5, 0);
  at(bunting(2.8), 11.5, 0, Math.PI / 2);

  at(jeepney(0x2f5f9e), 3.4, 15.5, Math.PI);
  [14.3, 15.5, 16.7].forEach((z) => colliderAt(3.4, z, 0.95, 1.7));
  at(sariSari('SARI-SARI STORE'), 6.5, 10.5, -Math.PI / 2);
  colliderAt(6.5, 9.7, 1.5, 2.6);
  colliderAt(6.5, 11.3, 1.5, 2.6);

  // electric poles with tangled wires: very much a Philippine street
  const chains = [
    [[-1.9, 19.5], [-1.9, 13.5], [-1.9, 8.0], [6.5, 7.2], [14, 9.4], [22, 9.4]],
    [[-1.9, 8.0], [-6.2, 8.4], [-15, 9.6]],
  ];
  const poles = new Map();
  const wireMat = toon(0x2a2c30);
  chains.forEach((chain) => chain.forEach(([x, z], i) => {
    const key = `${x},${z}`;
    if (poles.has(key)) return;
    const next = chain[i + 1] ?? null;
    const prev = chain[i - 1] ?? null;
    const dirTo = next ?? [x + (x - prev[0]), z + (z - prev[1])];
    const yaw = Math.atan2(dirTo[0] - x, dirTo[1] - z);
    const pole = electricPole(i % 2 === 0);
    placeOnSphere(pole, x, z, yaw);
    group.add(pole);
    pole.updateMatrixWorld(true);
    poles.set(key, pole);
    colliderAt(x, z, 0.3, 5);
  }));
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  chains.forEach((chain) => {
    for (let i = 0; i < chain.length - 1; i++) {
      const pa = poles.get(`${chain[i][0]},${chain[i][1]}`);
      const pb = poles.get(`${chain[i + 1][0]},${chain[i + 1][1]}`);
      POLE_ATTACH.forEach((att, k) => {
        const a = pa.localToWorld(tmpA.set(att[0], att[1], att[2]).clone());
        const b = pb.localToWorld(tmpB.set(att[0], att[1], att[2]).clone());
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const sag = 0.25 + a.distanceTo(b) * 0.05 + k * 0.1;
        mid.addScaledVector(mid.clone().normalize(), -sag);
        const curve = new THREE.CatmullRomCurve3([a, mid, b]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.022, 4, false), wireMat));
      });
    }
  });

  [[7.5, -7.2], [-6.5, -7.5], [8.6, 7.8], [-9.5, 15.5], [5, 20], [-5.5, 20.8], [27, -4], [27, 6], [26, -11], [18, 14]].forEach(([x, z]) => {
    at(palm(), x, z, x * 1.7);
    colliderAt(x, z, 0.5, 4.2);
  });

  // ---------- the far side of the planet ----------
  const rng1 = rng(42);
  const farDirs = [
    [1, 0.05, 0.2], [-1, 0.25, 0.4], [0.1, -1, 0.1], [0.2, 0.1, -1], [-0.3, 0.1, 1], [0.7, -0.6, -0.5],
    [-0.6, -0.5, -0.6], [0.5, -0.3, 0.8],
  ];
  farDirs.forEach((v, i) => {
    const dir = new THREE.Vector3(...v).normalize();
    const house = i % 3 === 2 ? bahayNaBato([0xb4553a, 0x2f7f86, 0xe9b44c][i % 3]) : bahayKubo();
    house.quaternion.setFromUnitVectors(Y, dir).multiply(new THREE.Quaternion().setFromAxisAngle(Y, rng1() * 6.28));
    house.position.copy(dir).multiplyScalar(R);
    house.scale.setScalar(i % 3 === 2 ? 1.0 : 0.95);
    group.add(house);
    addCollider(dir, 2.6, 5);
  });

  // ---------- trees and rocks (instanced: hundreds of them cost very little) ----------
  const trees = [];
  const rocks = [];

  const villageTrees = [
    [-27, -5], [-26, 2], [-27, 15], [-20, -15], [-14, -17], [-6, -16], [14, -14], [22, -13], [28, -1], [29, 8], [26, -9],
    [24, 15], [17, 19], [10, 21], [8, 24], [-8, 23], [-14, 21], [-26, 11], [-17, 16], [28, 14], [-30, 6],
  ];
  villageTrees.forEach(([x, z]) => {
    const { pos, q } = frameAt(x, z);
    trees.push({ pos, quat: q.clone(), scale: 1 + rng1() * 0.4 });
  });

  const scatter = (list, count, minAngle, scaleMin, scaleRange, sink) => {
    let tries = 0;
    while (list.length < count && tries++ < 6000) {
      const dir = new THREE.Vector3(rng1() * 2 - 1, rng1() * 2 - 1, rng1() * 2 - 1);
      if (dir.lengthSq() > 1 || dir.lengthSq() < 0.05) continue;
      dir.normalize();
      if (Math.acos(dir.y) < minAngle) continue; // keep the village area clear
      const quat = new THREE.Quaternion().setFromUnitVectors(Y, dir).multiply(new THREE.Quaternion().setFromAxisAngle(Y, rng1() * 6.28));
      list.push({ pos: dir.clone().multiplyScalar(R - sink), quat, scale: scaleMin + rng1() * scaleRange });
    }
  };
  scatter(trees, 215, 0.95, 0.9, 0.7, 0);
  scatter(rocks, 70, 0.9, 0.6, 1.1, 0.1);

  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.24, 1.5, 8);
  trunkGeo.translate(0, 0.75, 0);
  const crownGeo = new THREE.IcosahedronGeometry(1.25, 1);
  crownGeo.translate(0, 2.2, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, toon(0x7a5a3a), trees.length);
  const crowns = new THREE.InstancedMesh(crownGeo, toonInstanced(), trees.length);
  const greens = [0x2f6b3f, 0x3a7d49, 0x276138, 0x438a52].map((h) => new THREE.Color(h));
  const m4 = new THREE.Matrix4();
  trees.forEach((t, i) => {
    m4.compose(t.pos, t.quat, new THREE.Vector3(t.scale, t.scale, t.scale));
    trunks.setMatrixAt(i, m4);
    crowns.setMatrixAt(i, m4);
    crowns.setColorAt(i, greens[i % greens.length]);
    addCollider(t.pos, 0.45 * t.scale, 3.8 * t.scale);
  });
  group.add(trunks, crowns);

  const rockGeo = new THREE.DodecahedronGeometry(0.8, 0);
  rockGeo.translate(0, 0.2, 0);
  const rockMesh = new THREE.InstancedMesh(rockGeo, toon(0xa8a290), rocks.length);
  rocks.forEach((t, i) => {
    m4.compose(t.pos, t.quat, new THREE.Vector3(t.scale * 1.2, t.scale * 0.8, t.scale));
    rockMesh.setMatrixAt(i, m4);
    addCollider(t.pos, 0.7 * t.scale, 0.9 * t.scale);
  });
  group.add(rockMesh);

  // the signboards replace floating name tags; these two stay as no-ops so main.js can stay simple
  const update = () => {};
  const setLabelsVisible = () => {};

  return { group, sky, colliders, places, update, setLabelsVisible };
}
