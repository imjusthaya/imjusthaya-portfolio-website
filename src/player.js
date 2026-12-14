import * as THREE from 'three';
import { R, frameAt } from './sphere.js';
import { toon } from './materials.js';

const TURN_SPEED = 2.3; // radians per second
const WALK_SPEED = 3.5; // world units per second
const PLAYER_RADIUS = 0.3;

/** Placeholder kid with headphones. Replace with a Blender model later. */
function buildCharacter() {
  const g = new THREE.Group();
  const add = (geo, color, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    g.add(m);
    return m;
  };
  add(new THREE.CylinderGeometry(0.28, 0.3, 0.55, 12), 0x2f9db5, 0, 0.95, 0); // shirt
  add(new THREE.BoxGeometry(0.34, 0.14, 0.3), 0xe9a23b, 0, 1.2, 0); // collar
  add(new THREE.BoxGeometry(0.42, 0.26, 0.26), 0x8a8a5a, 0, 0.58, 0); // shorts
  [-0.12, 0.12].forEach((x) => {
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), 0xe9b48c, x, 0.3, 0);
    add(new THREE.BoxGeometry(0.14, 0.1, 0.22), 0xf1ebd2, x, 0.1, 0.04);
  });
  add(new THREE.SphereGeometry(0.23, 14, 12), 0xe9b48c, 0, 1.5, 0); // head
  add(new THREE.SphereGeometry(0.25, 14, 12), 0x2a2030, 0, 1.56, -0.03, 1, 0.85, 1); // hair
  [-0.25, 0.25].forEach((x) => {
    const phone = add(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), 0xf7f3e3, x, 1.5, 0);
    phone.rotation.z = Math.PI / 2;
  });
  add(new THREE.BoxGeometry(0.3, 0.4, 0.14), 0x7a6fb0, 0, 1.0, -0.24); // bag
  // soft blob shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 20),
    new THREE.MeshBasicMaterial({ color: 0x1f3a2a, transparent: true, opacity: 0.28, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  g.add(shadow);
  g.scale.setScalar(0.58); // so a door (1.4 tall) is a bit taller than the kid (~1.05)
  return g;
}

const _q = new THREE.Quaternion();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _m = new THREE.Matrix4();

export class Player {
  constructor() {
    this.mesh = buildCharacter();
    this.n = new THREE.Vector3(0, 1, 0); // where on the planet (unit vector)
    this.f = new THREE.Vector3(0, 0, -1); // which way the kid faces (tangent unit vector)
    this.auto = null; // { n: Vector3 } autopilot target
    this.walking = false;
    this.bob = 0;
  }

  /** Put the player at village coords, facing village coords (fx, fz). */
  spawn(x, z, fx, fz) {
    const { pos, q } = frameAt(x, z);
    this.n.copy(pos).normalize();
    const target = frameAt(fx, fz).pos.normalize();
    this.f.copy(target).addScaledVector(this.n, -target.dot(this.n)).normalize();
    this.applyTransform();
    void q;
  }

  goTo(targetN) {
    this.auto = { n: targetN.clone().normalize() };
  }

  applyTransform() {
    // local X = left, Y = up, Z = forward (so the kid faces +Z)
    _a.crossVectors(this.n, this.f).normalize();
    _m.makeBasis(_a, this.n, this.f);
    this.mesh.quaternion.setFromRotationMatrix(_m);
    this.mesh.position.copy(this.n).multiplyScalar(R + (this.walking ? Math.abs(Math.sin(this.bob)) * 0.05 : 0));
  }

  update(dt, input, colliders) {
    let turn = input.turn;
    let move = input.move;

    if (turn || move) this.auto = null;

    if (this.auto) {
      const t = this.auto.n;
      const cosd = Math.min(1, Math.max(-1, t.dot(this.n)));
      const dist = Math.acos(cosd) * R;
      if (dist < 0.8) {
        this.auto = null;
      } else {
        _b.copy(t).addScaledVector(this.n, -cosd).normalize(); // direction to the target along the ground
        const angle = Math.atan2(_a.crossVectors(this.f, _b).dot(this.n), this.f.dot(_b));
        const maxTurn = TURN_SPEED * 1.6 * dt;
        this.f.applyAxisAngle(this.n, Math.max(-maxTurn, Math.min(maxTurn, angle)));
        move = Math.abs(angle) < 0.9 ? 1 : 0;
      }
    }

    if (turn) this.f.applyAxisAngle(this.n, turn * TURN_SPEED * dt);

    this.walking = move !== 0;
    if (move) {
      const theta = (move * WALK_SPEED * (move < 0 ? 0.6 : 1) * dt) / R;
      _a.crossVectors(this.n, this.f).normalize();
      // axis = n x f, so a positive rotation slides the player along f
      _a.copy(this.n).cross(this.f).normalize();
      _q.setFromAxisAngle(_a, theta);
      this.n.applyQuaternion(_q);
      this.f.applyQuaternion(_q);
      this.bob += dt * 12;
    }

    // solid things: push the player out of trees, rocks and walls
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const cosd = this.n.dot(c.n);
      const minAng = c.ang + PLAYER_RADIUS / R;
      if (cosd > Math.cos(minAng)) {
        _b.copy(this.n).addScaledVector(c.n, -cosd);
        if (_b.lengthSq() < 1e-10) _b.copy(this.f);
        _b.normalize();
        this.n.copy(c.n).multiplyScalar(Math.cos(minAng)).addScaledVector(_b, Math.sin(minAng)).normalize();
      }
    }

    // keep the facing direction flat on the ground and unit length
    this.f.addScaledVector(this.n, -this.f.dot(this.n)).normalize();
    this.applyTransform();
  }
}
