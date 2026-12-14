import './style.css';
import * as THREE from 'three';
import { SITE } from './data/site.js';
import { SPAWN } from './data/places.js';
import { R } from './sphere.js';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { PaintedRenderer } from './post.js';
import { createRoom } from './room.js';

// ---------------------------------------------------------------- DOM
const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const els = {
  title: $('title'), loading: $('loading'), hud: $('hud'), enter: $('enter'),
  menu: $('menu'), menuList: $('menu-list'), hint: $('hint'),
  card: $('place-card'), cardName: $('pc-name'), cardDesc: $('pc-desc'), cardLink: $('pc-link'), cardAction: $('pc-action'),
  fade: $('fade'),
};
$('title-text').textContent = SITE.title;
$('title-sub').textContent = SITE.subtitle;
document.title = `${SITE.title}'s little world`;

function show(el) {
  el.classList.remove('hidden');
  el.classList.add('fade-out');
  void el.offsetWidth; // let the browser register the faded state first
  el.classList.remove('fade-out');
}
function hide(el) {
  el.classList.add('fade-out');
  setTimeout(() => el.classList.add('hidden'), 650);
}

// ---------------------------------------------------------------- three.js basics
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x62c2be, 1); // only visible for a split second before the sky is built
const painted = new PaintedRenderer(renderer);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.15, 900);

const ambient = new THREE.AmbientLight(0xffffff, 1.6);
const sun = new THREE.DirectionalLight(0xfff0d2, 2.6);
scene.add(ambient, sun, sun.target);

const player = new Player();
scene.add(player.mesh);

let world = null;
let room = null;

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  painted.setSize(w, h, pr);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- camera poses
const CAM_H = 2.6; // how high above the kid's head level the camera floats
const CAM_D = 5.6; // how far behind
const TITLE_DIST = 138;

const pose = {
  pos: new THREE.Vector3(),
  up: new THREE.Vector3(0, 0, -1),
  look: new THREE.Vector3(),
};
const target = { pos: new THREE.Vector3(), up: new THREE.Vector3(), look: new THREE.Vector3() };
let titleAngle = 0;

function titlePose(out) {
  const d = TITLE_DIST * Math.max(1, 0.9 / camera.aspect);
  out.pos.set(0, d, 0);
  out.up.set(Math.sin(titleAngle), 0, -Math.cos(titleAngle));
  out.look.set(0, 0, 0);
}

// The camera sits on a "boom" behind and above the kid. If a tree, hut or wall is in the way,
// we slide the camera in along the boom (it ends up closer and a little lower) instead of clipping through.
const _p = new THREE.Vector3();
let boomT = 1;
function boomBlocked(t) {
  _p.copy(player.n).multiplyScalar(R + CAM_H * t).addScaledVector(player.f, -CAM_D * t);
  const height = _p.length() - R;
  _p.normalize();
  const cols = world.colliders;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (c.h + 0.4 < height) continue;
    if (_p.dot(c.n) > Math.cos(c.ang + 0.7 / R)) return true;
  }
  return false;
}
function updateBoom(dt, instant = false) {
  let allowed = 0.32;
  for (let t = 1; t >= 0.32; t -= 0.17) {
    if (!boomBlocked(t)) { allowed = t; break; }
  }
  const rate = allowed < boomT ? 14 : 2.2; // dodge quickly, relax slowly
  boomT = instant ? allowed : boomT + (allowed - boomT) * (1 - Math.exp(-dt * rate));
}

function followPose(out) {
  const t = boomT;
  out.pos.copy(player.n).multiplyScalar(R + CAM_H * t + (1 - t) * 1.0).addScaledVector(player.f, -CAM_D * t);
  out.up.copy(player.n);
  out.look.copy(player.n).multiplyScalar(R + 0.85).addScaledVector(player.f, 2.6);
}

function applyPose() {
  camera.position.copy(pose.pos);
  camera.up.copy(pose.up).normalize();
  camera.lookAt(pose.look);
}

// ---------------------------------------------------------------- input
const keys = new Set();
const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (MOVE_KEYS.includes(k)) {
    keys.add(k);
    e.preventDefault();
    els.hint.classList.add('gone');
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

// Drag anywhere on the screen to steer: drag up = walk, left/right = turn. Works with a finger or a mouse.
const drag = { on: false, x0: 0, y0: 0, x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  if (state !== 'play' && state !== 'room') return;
  drag.on = true; drag.x0 = drag.x = e.clientX; drag.y0 = drag.y = e.clientY;
  canvas.setPointerCapture(e.pointerId);
  els.hint.classList.add('gone');
  els.menu.classList.add('hidden');
});
canvas.addEventListener('pointermove', (e) => { if (drag.on) { drag.x = e.clientX; drag.y = e.clientY; } });
const endDrag = () => { drag.on = false; };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

function readInput() {
  if (drag.on) {
    const dx = drag.x - drag.x0;
    const dy = drag.y - drag.y0;
    const dead = 14;
    const turn = Math.abs(dx) > dead ? -Math.sign(dx) * Math.min(1, (Math.abs(dx) - dead) / 70) : 0;
    const move = dy < -dead ? 1 : dy > dead ? -1 : 0;
    if (turn || move) return { move, turn };
  }
  const up = keys.has('w') || keys.has('arrowup');
  const down = keys.has('s') || keys.has('arrowdown');
  const left = keys.has('a') || keys.has('arrowleft');
  const right = keys.has('d') || keys.has('arrowright');
  return { move: (up ? 1 : 0) - (down ? 1 : 0), turn: (left ? 1 : 0) - (right ? 1 : 0) };
}

// The room uses plain screen directions (up = away from you) instead of turn-and-walk.
function readAxes() {
  if (drag.on) {
    const dx = drag.x - drag.x0;
    const dy = drag.y - drag.y0;
    const len = Math.hypot(dx, dy);
    if (len > 14) return { x: dx / len, y: -dy / len };
  }
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  return { x: k('d', 'arrowright') - k('a', 'arrowleft'), y: k('w', 'arrowup') - k('s', 'arrowdown') };
}

// ---------------------------------------------------------------- state machine
let state = 'booting'; // booting -> title -> loading -> transition -> play <-> room
let transitionT = 0;
const TRANSITION_SECONDS = 2.8;
const fromPose = { pos: new THREE.Vector3(), up: new THREE.Vector3(), look: new THREE.Vector3() };

function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function startGame() {
  if (state !== 'title') return;
  state = 'loading';
  hide(els.title);
  show(els.loading);
  // This pause is where real asset loading (3D models, textures) will go later.
  setTimeout(() => {
    fromPose.pos.copy(pose.pos);
    fromPose.up.copy(pose.up);
    fromPose.look.copy(pose.look);
    transitionT = 0;
    state = 'transition';
    hide(els.loading);
    show(els.hud);
    world.setLabelsVisible(true);
  }, 1600);
}
els.enter.addEventListener('click', startGame);
window.addEventListener('keydown', (e) => {
  if (state === 'title' && (e.key === 'Enter' || e.key === ' ')) startGame();
});

// ---------------------------------------------------------------- HUD: menu + place card
function buildMenu() {
  els.menuList.innerHTML = '';
  const items = state === 'room'
    ? room.stations.map((st) => ({ name: st.name, go: () => room.goTo(st.x, st.z + (st.id === 'exit' ? 0 : 0.9)) }))
    : world.places.map((p) => ({ name: p.name, go: () => player.goTo(p.stopN) }));
  items.forEach((p) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.textContent = p.name;
    b.addEventListener('click', () => {
      p.go();
      els.menu.classList.add('hidden');
      els.hint.classList.add('gone');
    });
    li.appendChild(b);
    els.menuList.appendChild(li);
  });
}
$('btn-menu').addEventListener('click', () => els.menu.classList.toggle('hidden'));
$('btn-help').addEventListener('click', () => {
  els.hint.classList.remove('gone');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => els.hint.classList.add('gone'), 6000);
});
let hintTimer = 0;

let cardId = null;
let cardItem = null;
function showCard(item) {
  const id = item ? item.id : null;
  if (id === cardId) return;
  cardId = id;
  cardItem = item;
  if (!item) {
    els.card.classList.add('hidden');
    return;
  }
  els.cardName.textContent = item.name;
  els.cardDesc.textContent = item.desc;
  if (item.link) {
    els.cardLink.href = item.link;
    els.cardLink.textContent = item.linkLabel || 'open';
    els.cardLink.classList.remove('hidden');
  } else {
    els.cardLink.classList.add('hidden');
  }
  if (item.action) {
    els.cardAction.textContent = item.actionLabel || 'go';
    els.cardAction.classList.remove('hidden');
  } else {
    els.cardAction.classList.add('hidden');
  }
  els.card.classList.remove('hidden');
}
function updateCard() {
  let best = null;
  let bestDist = Infinity;
  for (const p of world.places) {
    const d = Math.acos(Math.min(1, Math.max(-1, p.n.dot(player.n)))) * R;
    if (d < (p.interact ?? 6) && d < bestDist) {
      best = p;
      bestDist = d;
    }
  }
  showCard(best);
}

// ---------------------------------------------------------------- going in and out of the house
let switching = false;
function fadeSwitch(fn) {
  if (switching) return;
  switching = true;
  els.fade.style.opacity = '1';
  setTimeout(() => {
    fn();
    els.fade.style.opacity = '0';
    setTimeout(() => { switching = false; }, 500);
  }, 520);
}
function doAction(item) {
  if (!item || !item.action) return;
  if (item.action === 'enter-house') {
    fadeSwitch(() => {
      room.reset();
      state = 'room';
      showCard(null);
      buildMenu();
      els.hint.innerHTML = '<strong>W A S D</strong> or <strong>arrow keys</strong> to walk &middot; stand by something to open it';
      els.hint.classList.remove('gone');
    });
  } else if (item.action === 'exit-house') {
    fadeSwitch(() => {
      state = 'play';
      player.spawn(-9.2, -6.9, 0, 0); // just outside the door, facing the plaza
      boomT = 1;
      updateBoom(0, true);
      followPose(target);
      pose.pos.copy(target.pos); pose.up.copy(target.up); pose.look.copy(target.look);
      showCard(null);
      buildMenu();
      els.hint.classList.add('gone');
    });
  }
}
els.cardAction.addEventListener('click', () => doAction(cardItem));
window.addEventListener('keydown', (e) => {
  if ((e.key === 'e' || e.key === 'E') && (state === 'play' || state === 'room')) doAction(cardItem);
});

// ---------------------------------------------------------------- main loop
let lastT = performance.now();
const _v = new THREE.Vector3();
const _dir = new THREE.Vector3();

function updateSun() {
  camera.getWorldDirection(_dir);
  const right = _v.crossVectors(_dir, camera.up).normalize();
  sun.position.copy(camera.position).normalize().multiplyScalar(110);
  sun.position.addScaledVector(camera.up, 28).addScaledVector(right, 34);
}

function frame() {
  requestAnimationFrame(frame);
  if (!world) return;
  const nowT = performance.now();
  const dt = Math.min((nowT - lastT) / 1000, 0.05);
  lastT = nowT;

  if (state === 'room') {
    room.update(dt, readAxes());
    room.cameraPose(camera.aspect, pose);
    pose.up.set(0, 1, 0);
    camera.position.copy(pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(pose.look);
    showCard(room.nearest());
    painted.render(room.scene, camera, []);
    return;
  }

  if (state === 'title' || state === 'loading') {
    titleAngle += dt * 0.1;
    titlePose(pose);
    player.mesh.visible = false;
  } else if (state === 'transition') {
    player.mesh.visible = true;
    player.update(dt, { move: 0, turn: 0 }, world.colliders);
    followPose(target);
    transitionT = Math.min(1, transitionT + dt / TRANSITION_SECONDS);
    const e = ease(transitionT);
    pose.pos.lerpVectors(fromPose.pos, target.pos, e);
    pose.up.lerpVectors(fromPose.up, target.up, e);
    pose.look.lerpVectors(fromPose.look, target.look, e);
    if (transitionT >= 1) {
      state = 'play';
      setTimeout(() => els.hint.classList.add('gone'), 8000);
    }
  } else if (state === 'play') {
    player.update(dt, readInput(), world.colliders);
    updateBoom(dt);
    followPose(target);
    const k = 1 - Math.exp(-dt * 7);
    pose.pos.lerp(target.pos, k);
    pose.up.lerp(target.up, k);
    pose.look.lerp(target.look, k);
    world.update(player.n);
    updateCard();
  }

  applyPose();
  updateSun();
  if (world.sky) world.sky.position.copy(camera.position);
  painted.render(scene, camera, [world.sky]);
}

// ---------------------------------------------------------------- boot
function boot() {
  world = createWorld();
  room = createRoom();
  scene.add(world.group);
  scene.add(world.sky);
  world.setLabelsVisible(false);
  buildMenu();
  player.spawn(SPAWN.x, SPAWN.z, SPAWN.faceX, SPAWN.faceZ);
  player.mesh.visible = false;
  titlePose(pose);
  state = 'title';

  const params = new URLSearchParams(location.search);
  const to = params.get('to');
  const dest = to ? world.places.find((p) => p.id === to) : null;
  if (dest) player.spawn(dest.stop[0], dest.stop[1], dest.x, dest.z);
  if (params.has('play') || dest) {
    // handy while developing: ?play jumps straight into the village
    els.loading.classList.add('hidden');
    show(els.hud);
    world.setLabelsVisible(true);
    player.mesh.visible = true;
    updateBoom(0, true);
    followPose(target);
    pose.pos.copy(target.pos);
    pose.up.copy(target.up);
    pose.look.copy(target.look);
    state = 'play';
  } else {
    hide(els.loading);
    show(els.title);
    els.enter.disabled = false;
  }
  window.__world = { player, room, doAction, camera, get state() { return state; }, set state(v) { state = v; }, painted, world };
}

requestAnimationFrame(() => setTimeout(boot, 50));
frame();
