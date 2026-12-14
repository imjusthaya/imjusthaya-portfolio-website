import * as THREE from 'three';

// Radius of the planet in world units. The village sits around the "north pole" (0, R, 0).
export const R = 34;

const Y = new THREE.Vector3(0, 1, 0);

/**
 * Map a flat village coordinate (x east, z south, measured from the plaza) onto the sphere.
 * Returns the surface position and a quaternion that rotates a flat "village" frame
 * (Y up, Z south) so it lies on the curved ground at that spot.
 */
export function frameAt(x, z) {
  const r = Math.hypot(x, z);
  const q = new THREE.Quaternion();
  if (r > 1e-6) {
    const axis = new THREE.Vector3(z, 0, -x).normalize(); // Y x direction
    q.setFromAxisAngle(axis, r / R);
  }
  const pos = new THREE.Vector3(0, R, 0).applyQuaternion(q);
  return { pos, q };
}

/** Put an object on the ground at village coords, rotated by yaw around the local up axis. */
export function placeOnSphere(obj, x, z, yaw = 0, lift = 0) {
  const { pos, q } = frameAt(x, z);
  obj.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(Y, yaw));
  obj.position.copy(pos);
  if (lift) obj.position.addScaledVector(pos.clone().normalize(), lift);
  return obj;
}

/** Unit direction (surface normal) of a village coordinate. */
export function dirAt(x, z) {
  return frameAt(x, z).pos.normalize();
}

/**
 * A flat coloured rectangle that bends with the planet (roads, plazas, plots, paddies).
 * cx, cz = centre, w = width (local x), d = depth (local z), yaw rotates it in the village plane.
 */
export function surfacePlane(material, cx, cz, w, d, yaw = 0, lift = 0.05) {
  const sx = Math.max(1, Math.ceil(w / 1.5));
  const sz = Math.max(1, Math.ceil(d / 1.5));
  const positions = [];
  const uvs = [];
  const indices = [];
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  for (let j = 0; j <= sz; j++) {
    for (let i = 0; i <= sx; i++) {
      const u = (i / sx - 0.5) * w;
      const v = (j / sz - 0.5) * d;
      const x = cx + u * cos + v * sin;
      const z = cz - u * sin + v * cos;
      const { pos } = frameAt(x, z);
      pos.addScaledVector(pos.clone().normalize(), lift);
      positions.push(pos.x, pos.y, pos.z);
      uvs.push(i / sx, 1 - j / sz);
    }
  }
  for (let j = 0; j < sz; j++) {
    for (let i = 0; i < sx; i++) {
      const a = j * (sx + 1) + i;
      const b = a + 1;
      const c = a + (sx + 1);
      const e = c + 1;
      indices.push(a, c, b, b, c, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

/** A road: straight strip from (x1,z1) to (x2,z2). */
export function surfaceRoad(material, x1, z1, x2, z2, width, lift = 0.05) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  // surfacePlane's depth axis runs along (sin yaw, cos yaw), so this yaw lines it up with the road
  const yaw = Math.atan2(dx, dz);
  return surfacePlane(material, (x1 + x2) / 2, (z1 + z2) / 2, width, len, yaw, lift);
}
