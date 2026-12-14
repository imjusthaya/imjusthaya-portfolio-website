import * as THREE from 'three';

// Three flat light bands instead of smooth shading: the base of the painted look.
const gradient = new THREE.DataTexture(new Uint8Array([95, 175, 255]), 3, 1, THREE.RedFormat);
gradient.minFilter = THREE.NearestFilter;
gradient.magFilter = THREE.NearestFilter;
gradient.needsUpdate = true;

const cache = new Map();

/** Cached toon material. Use the same colour twice and you share one material. */
export function toon(color, map = null) {
  const key = color + '|' + (map ? map.uuid : '');
  if (!cache.has(key)) {
    cache.set(key, new THREE.MeshToonMaterial({ color, map, gradientMap: gradient }));
  }
  return cache.get(key);
}

export function toonInstanced() {
  return new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradient });
}

/** Double-sided translucent toon (nets, glass). */
export function toonGlass(color, opacity = 0.6) {
  return new THREE.MeshToonMaterial({ color, gradientMap: gradient, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
}

// Tiny seeded random so everything looks the same on every visit.
export function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(canvas, repeatX = 1, repeatY = 1, wrap = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Hard-edged irregular blobs of slightly different colour: the "hand-painted patch" look. */
function blotches(g, rand, w, h, colors, count, rMin, rMax, alpha = 0.5) {
  for (let i = 0; i < count; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = rMin + rand() * (rMax - rMin);
    g.fillStyle = colors[Math.floor(rand() * colors.length)];
    g.globalAlpha = alpha;
    g.beginPath();
    const pts = 9;
    for (let k = 0; k < pts; k++) {
      const a = (k / pts) * Math.PI * 2;
      const rr = r * (0.55 + rand() * 0.7);
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr * 0.7;
      if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
  }
  g.globalAlpha = 1;
}

let textures = null;
export function getTextures() {
  if (textures) return textures;
  const rand = rng(7);

  const stone = makeCanvas(256, 256);
  {
    const g = stone.getContext('2d');
    const cols = ['#B9B2A0', '#C4BDAA', '#AEA793', '#BDB6A3'];
    g.fillStyle = '#B9B2A0';
    g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 32;
      for (let b = -1; b < 5; b++) {
        g.fillStyle = cols[(r + b + 4) % 4];
        g.fillRect(b * 64 + off, r * 32, 64, 32);
        g.strokeStyle = '#7F7864';
        g.lineWidth = 3;
        g.strokeRect(b * 64 + off + (rand() - 0.5) * 2, r * 32 + (rand() - 0.5) * 2, 64, 32);
      }
    }
    blotches(g, rand, 256, 256, ['#8FA37A', '#9C9482', '#D4CDB6'], 26, 8, 26, 0.35);
  }

  const plank = makeCanvas(256, 256);
  {
    const g = plank.getContext('2d');
    g.fillStyle = '#A9763F';
    g.fillRect(0, 0, 256, 256);
    blotches(g, rand, 256, 256, ['#8F5F30', '#BE8A50', '#9A6A38'], 30, 10, 30, 0.4);
    for (let x = 0; x < 256; x += 24) {
      g.strokeStyle = '#6B4424';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + (rand() - 0.5) * 2, 0);
      g.lineTo(x + (rand() - 0.5) * 2, 256);
      g.stroke();
    }
    g.strokeStyle = 'rgba(70,40,18,0.55)';
    g.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rand() - 0.5) * 4, y + 12 + rand() * 26);
      g.stroke();
    }
  }

  const capiz = makeCanvas(256, 256);
  {
    const g = capiz.getContext('2d');
    g.fillStyle = '#F6EDC9';
    g.fillRect(0, 0, 256, 256);
    blotches(g, rand, 256, 256, ['#FFF7D6', '#E8DDB5'], 14, 10, 40, 0.5);
    g.strokeStyle = '#6B4424';
    g.lineWidth = 8;
    for (let i = 0; i <= 3; i++) {
      const p = i * 85.3;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 256); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(256, p); g.stroke();
    }
  }

  const roofTiles = makeCanvas(256, 256);
  {
    const g = roofTiles.getContext('2d');
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      g.fillStyle = '#C9C9C9';
      g.fillRect(x, 0, 6, 256);
    }
    blotches(g, rand, 256, 256, ['#D9D9D9', '#EFEFEF', '#BFBFBF'], 40, 8, 24, 0.5);
  }

  const thatch = makeCanvas(256, 256);
  {
    const g = thatch.getContext('2d');
    g.fillStyle = '#C9A64E';
    g.fillRect(0, 0, 256, 256);
    const cs = ['#B58F3A', '#DDBB66', '#A07A2E', '#8C6A24'];
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = cs[i % 4];
      g.lineWidth = 2 + rand() * 2;
      const x = rand() * 256;
      const y = rand() * 256;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rand() * 6 - 3, y + 30 + rand() * 50);
      g.stroke();
    }
  }

  const weave = makeCanvas(256, 256);
  {
    const g = weave.getContext('2d');
    g.fillStyle = '#C79A64';
    g.fillRect(0, 0, 256, 256);
    blotches(g, rand, 256, 256, ['#B58650', '#D6AB72'], 24, 10, 28, 0.4);
    g.strokeStyle = '#8E6636';
    g.lineWidth = 3;
    for (let k = -256; k < 512; k += 16) {
      g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke();
      g.beginPath(); g.moveTo(k, 256); g.lineTo(k + 256, 0); g.stroke();
    }
  }

  const tin = makeCanvas(256, 256);
  {
    const g = tin.getContext('2d');
    g.fillStyle = '#8FA3A8';
    g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 21) {
      g.fillStyle = '#7B9096';
      g.fillRect(x, 0, 9, 256);
    }
    blotches(g, rand, 256, 256, ['#B5603F', '#6E8288', '#A9BCC0'], 36, 8, 30, 0.45);
  }

  textures = {
    stone: tex(stone, 3, 1),
    plank: tex(plank, 3, 1),
    capiz: tex(capiz),
    roofTiles: tex(roofTiles),
    thatch: tex(thatch),
    weave: tex(weave, 3, 2),
    tin: tex(tin, 2, 1),
  };
  return textures;
}

// ---------------------------------------------------------------------------------------------
// Painted ground. The colour is worked out per pixel from the position on the planet, so it never
// "swims" when the camera moves, and it is cut into hard bands like a gouache painting.
const NOISE_GLSL = /* glsl */ `
  float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float vn3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(h3(i), h3(i + vec3(1.,0.,0.)), f.x), mix(h3(i + vec3(0.,1.,0.)), h3(i + vec3(1.,1.,0.)), f.x), f.y),
      mix(mix(h3(i + vec3(0.,0.,1.)), h3(i + vec3(1.,0.,1.)), f.x), mix(h3(i + vec3(0.,1.,1.)), h3(i + vec3(1.,1.,1.)), f.x), f.y),
      f.z);
  }
  float fbm3(vec3 p) { return 0.55 * vn3(p) + 0.3 * vn3(p * 2.1 + 7.0) + 0.15 * vn3(p * 4.3 + 3.0); }
`;

export function groundMaterial() {
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradient });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObj;\n${NOISE_GLSL}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec3 p = vObj;
          float ang = acos(clamp(p.y / length(p), -1.0, 1.0));
          float big = fbm3(p * 0.13);
          float mid = fbm3(p * 0.45 + 11.0);
          float v = big * 0.6 + mid * 0.4;
          vec3 c = vec3(0.31, 0.62, 0.38);
          c = mix(c, vec3(0.25, 0.53, 0.32), step(0.60, v));
          c = mix(c, vec3(0.40, 0.70, 0.44), 1.0 - step(0.46, v));
          c = mix(c, vec3(0.55, 0.77, 0.43), (1.0 - step(0.30, v)));
          // darker clumps of grass
          c = mix(c, vec3(0.21, 0.46, 0.29), step(0.72, fbm3(p * 0.9 + 21.0)) * 0.9);
          // sandy beach patches away from the village
          float sand = step(0.92, ang) * step(0.56, fbm3(p * 0.2 + 31.0));
          c = mix(c, vec3(0.89, 0.85, 0.66), sand);
          diffuseColor.rgb = pow(c, vec3(2.2));
        }`
      );
  };
  return m;
}

/** Big inside-out sphere around everything: teal sky with streaky light and dark shapes. */
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      ${NOISE_GLSL}
      void main() {
        vec3 d = normalize(vDir);
        // stretch the noise so the shapes become long diagonal streaks, like brush strokes
        vec3 q = vec3(d.x * 2.4 + d.y * 3.0, d.y * 7.5, d.z * 2.4 - d.y * 2.0);
        float n = fbm3(q * 1.5 + 4.0);
        float m = fbm3(q * 0.7 + 40.0);
        vec3 base = vec3(0.385, 0.760, 0.745);
        vec3 light = vec3(0.560, 0.880, 0.840);
        vec3 dark = vec3(0.330, 0.690, 0.690);
        vec3 c = base;
        c = mix(c, light, step(0.60, n) * step(0.45, m));
        c = mix(c, dark, step(0.66, fbm3(q * 1.1 + 90.0)));
        gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0);
      }
    `,
  });
}

// ---------------------------------------------------------------------------------------------
/**
 * The basketball court, painted on one picture. Size in world units: 17.6 x 10.2 (apron included).
 * Inner court 16 x 8.6.   +x = east, +y of the picture = south.
 */
export const COURT = { w: 17.6, d: 10.2, innerW: 16, innerD: 8.6 };

export function courtTexture() {
  const W = 1408;
  const H = 816;
  const s = W / COURT.w; // pixels per world unit (80)
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rand = rng(23);
  const X = (u) => W / 2 + u * s;
  const Y = (v) => H / 2 + v * s;

  const APRON = '#C9704F';
  const FLOOR = '#4A9A8E';
  const LINE = '#F5F0DC';

  g.fillStyle = APRON;
  g.fillRect(0, 0, W, H);
  g.fillStyle = FLOOR;
  g.fillRect(X(-8), Y(-4.3), 16 * s, 8.6 * s);

  // the painted keys under each hoop
  const keyD = 3.4;
  const keyW = 2.9;
  [-1, 1].forEach((sd) => {
    const x0 = sd < 0 ? X(-8) : X(8 - keyD);
    g.fillStyle = APRON;
    g.fillRect(x0, Y(-keyW / 2), keyD * s, keyW * s);
  });

  // wear and tear: soft patches and scuffs, hard-edged like the rest of the painting
  blotches(g, rand, W, H, ['#B8603F', '#D98260', '#3F8A7E', '#5AA89B'], 90, 20, 90, 0.28);
  g.strokeStyle = 'rgba(245,240,220,0.28)';
  g.lineWidth = 2;
  for (let i = 0; i < 120; i++) {
    const x = rand() * W;
    const y = rand() * H;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 36, y + (rand() - 0.5) * 36);
    g.stroke();
  }

  // hand-drawn lines: every segment gets a little jitter
  g.strokeStyle = LINE;
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const jit = () => (rand() - 0.5) * 3;
  const line = (x1, y1, x2, y2) => {
    const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 40));
    g.beginPath();
    g.moveTo(x1 + jit(), y1 + jit());
    for (let i = 1; i <= n; i++) g.lineTo(x1 + ((x2 - x1) * i) / n + jit(), y1 + ((y2 - y1) * i) / n + jit());
    g.stroke();
  };
  const arc = (cx, cy, r, a0, a1) => {
    const n = Math.max(8, Math.round(Math.abs(a1 - a0) * r / 22));
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      const x = cx + Math.cos(a) * r + jit();
      const y = cy + Math.sin(a) * r + jit();
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  };
  const rect = (x, y, w, h) => { line(x, y, x + w, y); line(x + w, y, x + w, y + h); line(x + w, y + h, x, y + h); line(x, y + h, x, y); };

  rect(X(-8), Y(-4.3), 16 * s, 8.6 * s); // boundary
  line(X(0), Y(-4.3), X(0), Y(4.3)); // halfway line
  arc(X(0), Y(0), 1.05 * s, 0, Math.PI * 2); // centre circle

  [-1, 1].forEach((sd) => {
    const x0 = sd < 0 ? X(-8) : X(8 - keyD);
    rect(x0, Y(-keyW / 2), keyD * s, keyW * s); // the key
    const ftX = sd < 0 ? X(-8 + keyD) : X(8 - keyD);
    arc(ftX, Y(0), 1.05 * s, 0, Math.PI * 2); // free throw circle
    const hoopX = sd * 7.3;
    const r = 3.9;
    const a = Math.asin(3.55 / r);
    if (sd < 0) arc(X(hoopX), Y(0), r * s, -a, a); else arc(X(hoopX), Y(0), r * s, Math.PI - a, Math.PI + a);
    const endX = hoopX - sd * r * Math.cos(a) * -1; // where the arc meets the corner line
    const ex = sd < 0 ? hoopX + r * Math.cos(a) : hoopX - r * Math.cos(a);
    void endX;
    [-1, 1].forEach((sz) => line(X(sd * 8), Y(sz * 3.55), X(ex), Y(sz * 3.55)));
    // little painted backboard shadow
    g.fillStyle = 'rgba(245,240,220,0.9)';
    g.beginPath();
    g.arc(X(hoopX - sd * 0.0), Y(0), 0.16 * s, 0, Math.PI * 2);
    g.fill();
  });

  // centre emblem: a yellow diamond with a dark rim
  g.fillStyle = '#F2C94C';
  g.strokeStyle = '#23303A';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(X(0), Y(-0.62));
  g.lineTo(X(0.62), Y(0));
  g.lineTo(X(0), Y(0.62));
  g.lineTo(X(-0.62), Y(0));
  g.closePath();
  g.fill();
  g.stroke();

  return tex(c, 1, 1, false);
}

/** A painted wooden/paper sign: text on a coloured board. Returns a texture (aspect 4:1 by default). */
export function signTexture(text, bg = '#F1E6C4', fg = '#23303A', w = 512, h = 128) {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = fg;
  g.lineWidth = 8;
  g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = h * 0.5;
  g.font = `800 ${size}px Impact, "Arial Black", "Trebuchet MS", sans-serif`;
  while (g.measureText(text).width > w - 56 && size > 16) {
    size -= 4;
    g.font = `800 ${size}px Impact, "Arial Black", "Trebuchet MS", sans-serif`;
  }
  g.fillText(text, w / 2, h / 2 + 4);
  return tex(c, 1, 1, false);
}

export function stripeTexture(c1, c2, n = 8) {
  const c = makeCanvas(256, 64);
  const g = c.getContext('2d');
  const w = 256 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? c2 : c1;
    g.fillRect(i * w, 0, w + 1, 64);
  }
  return tex(c, 1, 1, false);
}
