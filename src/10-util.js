'use strict';
/* ------------------------------------------------------------------ small maths, noise, easing, and the few shape builders everything is made from */
const T = THREE, V3 = T.Vector3, V2 = T.Vector2, M4 = T.Matrix4, Q4 = T.Quaternion;
const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const G = {}, M = {}, TX = {};                                                      // shared state, materials, textures
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function h3(x, y, z) { let h = (Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(z, 0x9e3779b1)) | 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vn3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = lerp(lerp(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), lerp(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v);
  const b = lerp(lerp(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), lerp(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v);
  return lerp(a, b, w);
}
function fbm3(x, y, z, oct = 4) { let a = 0.5, s = 0, f = 1; for (let i = 0; i < oct; i++) { s += a * vn3(x * f + i * 17.1, y * f - i * 9.3, z * f + i * 3.7); f *= 2.03; a *= 0.5; } return s; }
const n1 = (t, seed = 0) => vn3(t, seed * 13.7, 0.5) * 2 - 1;                        // smooth 1D noise in -1..1

const EASE = {
  lin: (u) => u, in: (u) => u * u, out: (u) => 1 - (1 - u) * (1 - u), io: (u) => u * u * (3 - 2 * u),
  in3: (u) => u * u * u, out3: (u) => 1 - Math.pow(1 - u, 3), io3: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  in5: (u) => Math.pow(u, 5), out5: (u) => 1 - Math.pow(1 - u, 5),
  back: (u) => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },                 // overshoots, then settles
  hold: (u) => (u < 1 ? 0 : 1),
};

function fixSeam(g, cols, rows, poles) {                                             // the grid's first and last column are the same place: give them one normal
  const n = g.attributes.normal, a = new V3(), b = new V3();
  for (let i = 0; i < rows; i++) { const p = i * cols, q = p + cols - 1; a.fromBufferAttribute(n, p); b.fromBufferAttribute(n, q); a.add(b).normalize(); n.setXYZ(p, a.x, a.y, a.z); n.setXYZ(q, a.x, a.y, a.z); }
  if (poles) for (const i of [0, rows - 1]) { a.set(0, 0, 0); for (let j = 0; j < cols; j++) a.add(b.fromBufferAttribute(n, i * cols + j)); a.normalize(); for (let j = 0; j < cols; j++) n.setXYZ(i * cols + j, a.x, a.y, a.z); }
  n.needsUpdate = true; return g;
}
// A skin lofted along Y. rings: { y, x, z, rx (half depth, along X), rz (half width, along Z), e (2 = ellipse, more = boxier), f(angle) -> radius factor, sk: [bone, weight, bone, weight] }
function yloft(rings, seg = 24, o = {}) {
  let R = rings.map((r) => Object.assign({ x: 0, z: 0, e: 2 }, r));
  const up = R[R.length - 1].y > R[0].y ? 1 : -1;
  const cap = (r, dy) => { const out = [], n = o.capN || 4, h = Math.min(r.rx, r.rz) * (o.capK || 0.85);
    for (let i = 1; i <= n; i++) { const a = (i / n) * PI / 2, c = Math.max(Math.cos(a), 0.003); out.push(Object.assign({}, r, { y: r.y + dy * h * Math.sin(a), rx: r.rx * c, rz: r.rz * c })); } return out; };
  if (o.capA) R = cap(R[0], -up).reverse().concat(R);
  if (o.capB) R = R.concat(cap(R[R.length - 1], up));
  const n = R.length, cols = seg + 1, pos = new Float32Array(n * cols * 3), uv = new Float32Array(n * cols * 2), idx = [];
  const sk = R[0].sk ? { i: new Uint16Array(n * cols * 4), w: new Float32Array(n * cols * 4) } : null, L = [0]; let len = 0;
  for (let i = 1; i < n; i++) { len += Math.abs(R[i].y - R[i - 1].y) + Math.abs(R[i].rx - R[i - 1].rx) * 0.5; L.push(len); }
  for (let i = 0; i < n; i++) { const r = R[i], p = 2 / r.e;
    for (let j = 0; j < cols; j++) { const a = (j / seg) * TAU + (o.rot || 0), c = Math.cos(a), s = Math.sin(a), k = i * cols + j, f = r.f ? r.f(a) : 1;
      pos[k * 3] = r.x + r.rx * f * Math.sign(c) * Math.pow(Math.abs(c), p); pos[k * 3 + 1] = r.y; pos[k * 3 + 2] = r.z + r.rz * f * Math.sign(s) * Math.pow(Math.abs(s), p);
      uv[k * 2] = j / seg; uv[k * 2 + 1] = L[i] / len;
      if (sk) { sk.i[k * 4] = r.sk[0]; sk.w[k * 4] = r.sk[1]; sk.i[k * 4 + 1] = r.sk[2] || 0; sk.w[k * 4 + 1] = r.sk[3] || 0; } } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1; if (up > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  if (sk) { g.setAttribute('skinIndex', new T.BufferAttribute(sk.i, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sk.w, 4)); }
  g.computeVertexNormals(); return fixSeam(g, cols, n, true);
}
// A deformed ball: fn(dir, out) places each point. The seam runs down the back (-X).
function blob(nu, nv, fn) {
  const cols = nu + 1, rows = nv + 1, pos = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2), idx = [], d = new V3(), p = new V3();
  for (let i = 0; i < rows; i++) { const ph = (i / nv) * PI;
    for (let j = 0; j < cols; j++) { const th = (j / nu) * TAU + PI, k = i * cols + j; d.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); fn(d, p);
      pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z; uv[k * 2] = j / nu; uv[k * 2 + 1] = 1 - i / nv; } }
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * cols + j, b = a + 1, c = a + cols, e = c + 1; idx.push(a, b, c, b, e, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return fixSeam(g, cols, rows, true);
}
// A sheet: fn(u, v, out) places each point of a grid, u and v from 0 to 1.
function sheet(nu, nv, fn) {
  const cols = nu + 1, rows = nv + 1, pos = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2), idx = [], p = new V3();
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * cols + i; fn(i / nu, j / nv, p); pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ball = (rx, ry, rz, nu = 20, nv = 14) => blob(nu, nv, (d, p) => p.set(d.x * rx, d.y * ry, d.z * rz));
// A tube swept along a polyline. rad(u) -> radius, or [across the normal, across the binormal]. o.up fixes the first normal.
function sweep(pts, rad, seg = 12, o = {}) {
  const n = pts.length, cols = seg + 1, pos = new Float32Array(n * cols * 3), uv = new Float32Array(n * cols * 2), idx = [];
  const t = new V3(), nn = new V3(), bb = new V3(), prev = new V3(), q = new Q4(), tmp = new V3();
  for (let i = 0; i < n; i++) {
    t.copy(pts[Math.min(i + 1, n - 1)]).sub(pts[Math.max(i - 1, 0)]).normalize();
    if (i === 0) { nn.copy(o.up || (Math.abs(t.y) < 0.9 ? tmp.set(0, 1, 0) : tmp.set(1, 0, 0))); nn.addScaledVector(t, -nn.dot(t)).normalize(); }
    else { q.setFromUnitVectors(prev, t); nn.applyQuaternion(q); nn.addScaledVector(t, -nn.dot(t)).normalize(); }
    prev.copy(t); bb.crossVectors(t, nn);
    let r = typeof rad === 'function' ? rad(i / (n - 1)) : rad; const rn = Math.max(r.length ? r[0] : r, 1e-4), rb = Math.max(r.length ? r[1] : r, 1e-4);
    for (let j = 0; j < cols; j++) { const a = (j / seg) * TAU, k = i * cols + j, c = Math.cos(a) * rn, s = Math.sin(a) * rb;
      pos[k * 3] = pts[i].x + nn.x * c + bb.x * s; pos[k * 3 + 1] = pts[i].y + nn.y * c + bb.y * s; pos[k * 3 + 2] = pts[i].z + nn.z * c + bb.z * s; uv[k * 2] = j / seg; uv[k * 2 + 1] = i / (n - 1); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return fixSeam(g, cols, n, false);
}
const curve = (pts, n, closed) => new T.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))), !!closed, 'catmullrom', 0.5).getPoints(n);
function place(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {      // bake a transform into a geometry
  return g.applyMatrix4(new M4().compose(new V3(x, y, z), new Q4().setFromEuler(new T.Euler(rx, ry, rz, 'XYZ')), new V3(sx, sy, sz)));
}
function tint(g, hex, k = 1) { const c = new T.Color(hex).multiplyScalar(k), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
function merge(list) {                                                               // one geometry out of many: keeps only what they all share
  const names = ['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight'].filter((k) => list.every((g) => g.attributes[k]));
  const out = list.map((g) => { const c = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(c.attributes)) if (!names.includes(k)) c.deleteAttribute(k); return c; });
  return T.mergeGeometries(out, false);
}
const mesh = (g, m, shadow = true) => { const o = new T.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
function at(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = o.data ? T.NoColorSpace : T.SRGBColorSpace; t.wrapS = t.wrapT = o.clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = o.aniso || 4; return t;
}
function normalFromHeight(w, h, hf, strength = 2, o = {}) {                          // hf(x, y) in 0..1, wraps
  return canvasTex(w, h, (c) => { const img = c.createImageData(w, h), H = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] = hf(x, y);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w]) * strength, dy = (H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x]) * strength, l = 1 / Math.hypot(dx, dy, 1), k = (y * w + x) * 4;
      img.data[k] = (-dx * l * 0.5 + 0.5) * 255; img.data[k + 1] = (dy * l * 0.5 + 0.5) * 255; img.data[k + 2] = (l * 0.5 + 0.5) * 255; img.data[k + 3] = 255; }
    c.putImageData(img, 0, 0); }, Object.assign({ data: true }, o));
}
