import * as THREE from 'three';

// The "painted" look. Each frame we draw the scene twice into off-screen pictures:
//   1. colour + depth   (what you see, and how far away everything is)
//   2. surface direction (which way every surface faces)
// Then one pass over the screen draws ink where
//   - depth jumps suddenly            -> outlines around things
//   - the surface direction changes   -> ink on inner corners (wall meets roof, box edges, rock facets)
// The lines wobble and break up a little so they feel pen-drawn instead of computed.

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  #include <packing>
  varying vec2 vUv;
  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform sampler2D tNormal;
  uniform vec2 uRes;
  uniform float uNear;
  uniform float uFar;
  uniform float uLine;
  uniform float uInk;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float depthAt(vec2 uv) {
    float d = texture2D(tDepth, uv).x;
    return -perspectiveDepthToViewZ(d, uNear, uFar);
  }
  vec3 nAt(vec2 uv) { return normalize(texture2D(tNormal, uv).xyz * 2.0 - 1.0); }

  void main() {
    vec2 px = 1.0 / uRes;

    // hand-drawn wobble: nudge where we look for edges by a small amount of noise
    vec2 seed = vUv * uRes / 22.0;
    vec2 wob = (vec2(vnoise(seed), vnoise(seed + 17.3)) - 0.5) * 2.6 * px * uLine;
    vec2 uv = vUv + wob;
    vec2 o = px * uLine;

    // ---- outlines from depth
    float d0 = depthAt(uv);
    float s = depthAt(uv + vec2(-o.x, 0.0)) + depthAt(uv + vec2(o.x, 0.0))
            + depthAt(uv + vec2(0.0, -o.y)) + depthAt(uv + vec2(0.0, o.y));
    float lap = (s - 4.0 * d0) / d0;
    float sil = smoothstep(0.10, 0.32, lap);

    // ---- inner corners from surface direction
    vec3 n0 = nAt(uv);
    float nd = 0.0;
    nd = max(nd, 1.0 - dot(n0, nAt(uv + vec2(-o.x, 0.0))));
    nd = max(nd, 1.0 - dot(n0, nAt(uv + vec2(o.x, 0.0))));
    nd = max(nd, 1.0 - dot(n0, nAt(uv + vec2(0.0, -o.y))));
    nd = max(nd, 1.0 - dot(n0, nAt(uv + vec2(0.0, o.y))));
    float crease = smoothstep(0.30, 0.55, nd);
    crease *= 1.0 - smoothstep(55.0, 120.0, d0); // far away, corner lines would only be noise

    float edge = clamp(max(sil, crease * 0.9), 0.0, 1.0);

    // broken, uneven line weight
    float br = smoothstep(0.12, 0.42, vnoise(vUv * uRes / 11.0 + 3.0));
    edge *= mix(1.0, br, 0.5);

    vec4 c = texture2D(tColor, vUv);
    vec3 ink = vec3(0.075, 0.105, 0.125);
    float grain = (hash(vUv * uRes) - 0.5) * 0.022; // faint paper grain
    vec3 col = mix(c.rgb + grain, ink, edge * uInk);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function makeTarget(withDepthTexture) {
  const t = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true });
  if (withDepthTexture) {
    t.depthTexture = new THREE.DepthTexture(4, 4);
    t.depthTexture.minFilter = THREE.NearestFilter;
    t.depthTexture.magFilter = THREE.NearestFilter;
  }
  return t;
}

export class PaintedRenderer {
  constructor(renderer) {
    this.renderer = renderer;
    this.target = makeTarget(true);
    this.normalTarget = makeTarget(false);
    this.normalMat = new THREE.MeshNormalMaterial();
    this._clear = new THREE.Color();

    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        tColor: { value: this.target.texture },
        tDepth: { value: this.target.depthTexture },
        tNormal: { value: this.normalTarget.texture },
        uRes: { value: new THREE.Vector2(4, 4) },
        uNear: { value: 0.15 },
        uFar: { value: 900 },
        uLine: { value: 1.4 },
        uInk: { value: 0.93 },
      },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material));
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.enabled = true;
  }

  setSize(width, height, pixelRatio) {
    const w = Math.floor(width * pixelRatio);
    const h = Math.floor(height * pixelRatio);
    this.target.setSize(w, h);
    this.normalTarget.setSize(w, h);
    this.material.uniforms.uRes.value.set(w, h);
    this.material.uniforms.uLine.value = Math.max(1.2, 0.9 * pixelRatio + 0.4);
  }

  /** hide = objects that should not appear in the surface-direction picture (sky, shadows). */
  render(scene, camera, hide = []) {
    this.material.uniforms.uNear.value = camera.near;
    this.material.uniforms.uFar.value = camera.far;
    const r = this.renderer;
    if (!this.enabled) {
      r.setRenderTarget(null);
      r.render(scene, camera);
      return;
    }
    r.setRenderTarget(this.target);
    r.render(scene, camera);

    r.getClearColor(this._clear);
    const clearAlpha = r.getClearAlpha();
    hide.forEach((o) => { o.userData._vis = o.visible; o.visible = false; });
    scene.overrideMaterial = this.normalMat;
    r.setClearColor(0x8080ff, 1); // "facing the camera" for the empty background
    r.setRenderTarget(this.normalTarget);
    r.render(scene, camera);
    scene.overrideMaterial = null;
    r.setClearColor(this._clear, clearAlpha);
    hide.forEach((o) => { o.visible = o.userData._vis; });

    r.setRenderTarget(null);
    r.render(this.scene, this.camera);
  }
}
