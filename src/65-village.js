/* ------------------------------------------------------------------ the Last Oasis as the troop has built it: decks round the three trunks, the runway and the landing either side of the Gap,
   two rope bridges (and none across the Gap), Nana's roof, the pool. Everything that can be stood on is handed to the place's solids as it is made.
   VIL: the measurements the staging uses. */
const VIL = (() => {
  const A = { x: 0, z: 0, y: 7.1, r: 1.5 }, B = { x: -15.5, z: -1.5, y: 6.5, r: 2.3 }, C = { x: -6.5, z: -17, y: 5.6, r: 2.8 };
  const edgeA = -5.0, edgeB = -10.0;                                                   // the Gap: from the end of the runway to the end of the landing, along z = 0
  const dB = new V3(edgeB - B.x, 0, 0 - B.z).normalize(), landA = [B.x + dB.x * 2.15, B.y, B.z + dB.z * 2.15], landB = [edgeB, B.y, 0];
  const pivot = [-5.3, 14.62, 0], vineL = 6.02;                                        // the vine he grabs, and how far down it hangs. It ends in a knot just below where his hands take it, and hangs an arm's length out from the end of the runway:
                                                                                       // longer, the rest of it ran down through his chest as he swung; nearer, it hung against his chest before he took it
  const dAC = new V3(C.x - A.x, 0, C.z - A.z).normalize(), dBC = new V3(C.x - B.x, 0, C.z - B.z).normalize();
  const span = (a, b, sag) => { const f = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]; f.a = a; f.b = b; f.len = Math.hypot(b[0] - a[0], b[2] - a[2]); return f; };
  const brAC = span([A.x + dAC.x * 1.42, A.y, A.z + dAC.z * 1.42], [C.x - dAC.x * 2.72, C.y, C.z - dAC.z * 2.72], 0.55), brBC = span([B.x + dBC.x * 2.22, B.y, B.z + dBC.z * 2.22], [C.x - dBC.x * 2.72, C.y, C.z - dBC.z * 2.72], 0.6);
  const pool = { x: -7.3, z: -4.4, r: 4.6 };
  const hang = [-5.25, 7.74, -15.62];                                                  // on the limb over Nana's deck: where Pip hangs
  // leaves are left out of these: [from, to, radius]. The Gap and the way the cameras see it; over Nana's deck; along the bridges; the bench at dusk and its view of the sky
  const zones = [[[-1.2, 8.6, 0.6], [-14.2, 8.4, 0.4], 3.1], [[-5, 9.5, 0], [-5, 14.2, 0], 2.0], [[-7.5, 8.5, 1], [-7.5, 10, 15], 3.6], [[C.x, 7.4, C.z], [C.x + 3.4, 7.6, C.z + 8.2], 3.6], [[C.x, 6.6, C.z], [C.x, 8.6, C.z], 3.6],
    [brAC.a, brAC.b, 2.3].map((v, i) => (i < 2 ? [v[0], v[1] + 1.2, v[2]] : v)), [brBC.a, brBC.b, 2.3].map((v, i) => (i < 2 ? [v[0], v[1] + 1.2, v[2]] : v)), [[2.9, 10.0, 0.2], [-4.2, 15.6, -12.8], 2.5], [[2.9, 10.2, 0.2], [2.9, 10.6, 5.5], 1.7], [[2.9, 10.0, 0.2], [-1.3, 18.4, -10.2], 2.3], [[3.2, 9.9, 0.3], [4.4, 8.8, 4.6], 1.2]];
  const _p = new V3(), _a = new V3(), _b = new V3();
  const zoned = (x, y, z, r) => { for (const [a, b, zr] of zones) { _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]).sub(_a); _p.set(x, y, z).sub(_a); const t = clamp(_p.dot(_b) / _b.lengthSq(), 0, 1); if (_p.addScaledVector(_b, -t).length() < r * 0.8 + zr) return true; } return false; };
  return { A, B, C, edgeA, edgeB, landA, landB, pivot, vineL, brAC, brBC, pool, hang, zoned, runY: A.y };
})();

function buildVillage(O, grp, col, limb) {
  const wood = [], rope = [], thatch = [], cloth = [], rnd = rng(77), { A, B, C } = VIL;
  const yawOf = (dx, dz) => Math.atan2(-dz, dx);
  const board = (len, w, th, x, y, z, yaw, pitch = 0, list = wood, hex = 0x8a6a48) => { list.push(tint(place(new T.BoxGeometry(len, th, w), x, y, z, 0, yaw, pitch), hex, 0.72 + 0.5 * rnd())); };
  const pole = (a, b, r, list = wood, hex = 0x77593c) => { list.push(tint(sweep([new V3(...a), new V3(...b)], () => r, 7), hex, 0.8 + 0.3 * rnd())); };
  const line = (pts, r, list = rope, hex = 0xb39565) => { list.push(tint(sweep(pts.map((p) => (p.isVector3 ? p : new V3(...p))), () => r, 5), hex, 0.85 + 0.3 * rnd())); };
  // the limbs that carry things: the runway, the one the vine hangs from, the landing, and the one over Nana's deck
  limb([[-0.5, 6.68, 0], [-2.6, 6.76, 0.03], [-5.25, 6.8, 0]].map((p) => new V3(...p)), 0.31, 0.24, 10, 12);
  limb([[-0.1, 10.8, 0.1], [-2.6, 13.7, 0.1], [-5.2, 14.78, 0], [-7.7, 15.25, -0.3]].map((p) => new V3(...p)), 0.3, 0.1);
  limb([[B.x + 0.5, 5.95, B.z + 0.14], [-12.6, 6.08, -0.72], [VIL.edgeB + 0.12, 6.16, 0]].map((p) => new V3(...p)), 0.31, 0.22, 10, 12);
  limb([[C.x + 0.45, 7.3, C.z + 0.45], [-5.25, 7.56, -15.62], [-3.9, 7.9, -14.1], [-2.6, 8.3, -12.7]].map((p) => new V3(...p)), 0.24, 0.1);
  limb([[B.x - 0.5, 8.4, B.z + 0.3], [B.x - 2.8, 9.1, B.z + 1.8], [B.x - 4.6, 9.4, B.z + 3.2]].map((p) => new V3(...p)), 0.26, 0.09); limb([[B.x + 0.2, 9.6, B.z - 0.5], [B.x + 1.4, 10.4, B.z - 2.6], [B.x + 2.2, 10.8, B.z - 4.4]].map((p) => new V3(...p)), 0.25, 0.09);
  limb([[C.x - 0.5, 9.2, C.z], [C.x - 2.6, 9.9, C.z + 0.6], [C.x - 4.6, 10.2, C.z + 1.4]].map((p) => new V3(...p)), 0.26, 0.09); limb([[C.x + 0.4, 10.2, C.z - 0.4], [C.x + 2.4, 10.9, C.z - 1.4], [C.x + 4.4, 11.2, C.z - 2.0]].map((p) => new V3(...p)), 0.25, 0.09);
  { const H = VIL.hang, t = new T.TorusGeometry(0.2, 0.016, 6, 18); rope.push(tint(place(t, H[0] - 0.652 * 0.35, 7.5, H[2] - 0.758 * 0.35, 0, 0.86 + PI / 2, 0), 0x6f7d3e)); }      // a loop of vine round the limb: Pip's perch
  // a deck round a trunk: boards laid side by side, cut to the circle and round the trunk; a rim beam, struts, posts and a rope where nothing joins it
  const deck = (D, rt, turn, open) => {
    const c = Math.cos(turn), s = Math.sin(turn);
    for (let v = -D.r + 0.15; v < D.r; v += 0.3) { const hl = Math.sqrt(D.r * D.r - v * v), cut = Math.abs(v) < rt ? Math.sqrt(rt * rt - v * v) : 0;
      for (const [u0, u1] of cut ? [[-hl, -cut], [cut, hl]] : [[-hl, hl]]) { const u = (u0 + u1) / 2; board(u1 - u0, 0.28, 0.06, D.x + u * c + v * s, D.y - 0.03 - 0.008 * rnd(), D.z - u * s + v * c, turn); } }
    const ring = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU; ring.push(new V3(D.x + Math.cos(a) * (D.r - 0.06), D.y - 0.13, D.z + Math.sin(a) * (D.r - 0.06))); } line(ring, 0.07, wood, 0x6d5136);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; pole([D.x + Math.cos(a) * (D.r - 0.15), D.y - 0.1, D.z + Math.sin(a) * (D.r - 0.15)], [D.x + Math.cos(a) * rt * 0.9, D.y - 1.5, D.z + Math.sin(a) * rt * 0.9], 0.055); }
    const tops = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, free = !open.some(([a0, w]) => Math.abs(((a - a0 + PI * 3) % TAU) - PI) < w), x = D.x + Math.cos(a) * (D.r - 0.1), z = D.z + Math.sin(a) * (D.r - 0.1);
      if (free) { pole([x, D.y - 0.1, z], [x, D.y + 0.62, z], 0.035); tops.push(new V3(x, D.y + 0.58, z)); } else if (tops.length > 1) { line(tops.splice(0), 0.016); } else tops.length = 0; }
    if (tops.length > 1) line(tops, 0.016);
    col.disc([D.x, D.y, D.z], D.r, 0.5, 'deck');                                             // deep, so that whatever gets under its top comes out upwards
  };
  const ang = (dx, dz) => Math.atan2(dz, dx);
  deck(A, 0.72, 0.3, [[ang(-1, 0), 0.5], [ang(VIL.brAC.b[0] - A.x, VIL.brAC.b[2] - A.z), 0.45], [ang(-0.2, 1), 0.85]]);
  deck(B, 0.74, 1.0, [[ang(VIL.landB[0] - B.x, VIL.landB[2] - B.z), 0.36], [ang(VIL.brBC.b[0] - B.x, VIL.brBC.b[2] - B.z), 0.3]]);
  deck(C, 0.74, 0.6, [[ang(A.x - C.x, A.z - C.z), 0.26], [ang(B.x - C.x, B.z - C.z), 0.26], [ang(0.652, 0.758), 0.52], [ang(-0.3, 1), 0.3]]);
  // a walk of boards from a to b (level), w wide
  const walkway = (a, b, w) => { const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz), yaw = yawOf(dx, dz), n = Math.round(len / 0.27);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; board(len / n - 0.02, w * (0.96 + 0.08 * rnd()), 0.06, lerp(a[0], b[0], u), a[1] - 0.03 - 0.008 * rnd(), lerp(a[2], b[2], u), yaw + 0.03 * (rnd() - 0.5)); }
    for (const sd of [-1, 1]) { const ox = (-dz / len) * sd * (w / 2 - 0.1), oz = (dx / len) * sd * (w / 2 - 0.1); pole([a[0] + ox, a[1] - 0.1, a[2] + oz], [b[0] + ox, b[1] - 0.1, b[2] + oz], 0.05); }
    col.box([(a[0] + b[0]) / 2, a[1] - 0.25, (a[2] + b[2]) / 2], [len / 2, 0.25, w / 2], yaw, 'deck', true); };
  walkway([-1.25, A.y, 0], [VIL.edgeA, A.y, 0], 1.0); walkway(VIL.landA, VIL.landB, 1.1);
  // a rope bridge: boards on a sagging line, a hand rope either side
  const bridge = (f, w, wd = wood, rp = rope) => { const n = Math.round(f.len / 0.3), dx = f.b[0] - f.a[0], dz = f.b[2] - f.a[2], yaw = yawOf(dx, dz), nx = -dz / f.len, nz = dx / f.len;      /* wd, rp: where its boards and its ropes go (the posts at its ends belong to the decks) */
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = f(u), q = f(u + 0.01); board(0.25, w, 0.05, p[0], p[1] - 0.025, p[2], yaw, Math.atan2(q[1] - p[1], f.len * 0.01), wd); }
    for (const sd of [-1, 1]) { const ox = nx * sd * (w / 2 + 0.03), oz = nz * sd * (w / 2 + 0.03), hi = [], lo = [];
      for (let i = 0; i <= 24; i++) { const p = f(i / 24); lo.push(new V3(p[0] + ox, p[1] - 0.06, p[2] + oz)); hi.push(new V3(p[0] + ox * 1.12, p[1] + 0.78 - 0.1 * Math.sin((i / 24) * PI), p[2] + oz * 1.12)); }
      line(lo, 0.028, rp); line(hi, 0.022, rp);
      for (let i = 1; i < 24; i += 2) line([lo[i], hi[i]], 0.011, rp);
      for (const e of [0, 24]) pole([lo[e].x, lo[e].y - 0.05, lo[e].z], [hi[e].x, hi[e].y + 0.06, hi[e].z], 0.045); }
    const m = Math.ceil(f.len / 0.2); for (let i = 0; i < m; i++) { const p = f((i + 0.5) / m); col.box([p[0], p[1] - 0.2, p[2]], [f.len / m / 2 + 0.02, 0.2, w / 2], yaw, 'bridge', true); } };
  const woodAC = [], ropeAC = []; bridge(VIL.brAC, 0.9, woodAC, ropeAC); bridge(VIL.brBC, 0.9);
  // Nana's roof: half a cone of thatch over the back of her deck, on poles; baskets, a mat, lanterns
  { const roof = new T.ConeGeometry(2.75, 1.5, 22, 3, true, -0.25, PI + 0.5), p = roof.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.05 * vn3(p.getX(i) * 3, y * 3, p.getZ(i) * 3) + (y < -0.7 ? 0.04 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 26) : 0); p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k); }
    roof.computeVertexNormals(); const ph = 1.94; thatch.push(tint(place(roof, C.x, C.y + 2.8, C.z, 0, ph, 0), 0xc9aa5e));                    // open towards the other two trees
    for (let i = 0; i < 5; i++) { const th = -0.15 + (i / 4) * (PI + 0.3), lx = Math.sin(th) * 2.5, lz = Math.cos(th) * 2.5, x = C.x + lx * Math.cos(ph) + lz * Math.sin(ph), z = C.z - lx * Math.sin(ph) + lz * Math.cos(ph); pole([x, C.y - 0.05, z], [x, C.y + 2.16, z], 0.05); }
    for (const [dx, dz, r, h, hex] of [[-1.5, -1.3, 0.3, 0.42, 0xb08a4e], [-1.95, -0.6, 0.22, 0.3, 0x9a7440], [-0.3, -1.9, 0.26, 0.36, 0xa58248]]) wood.push(tint(place(new T.CylinderGeometry(r, r * 0.8, h, 14), C.x + dx, C.y + h / 2, C.z + dz), hex));
    cloth.push(tint(place(new T.CylinderGeometry(0.11, 0.11, 1.3, 10), C.x - 0.9, C.y + 0.11, C.z - 1.75, 0, 0.5, PI / 2), 0xb5372c));
    cloth.push(tint(place(new T.PlaneGeometry(0.5, 1.15, 1, 4), C.x + 1.0, C.y + 1.5, C.z - 2.2, 0, 2.8, 0), 0xb5372c)); }
  // the pool: water lying in the sand, wet sand round it, stones and reeds at the edge
  { const P = VIL.pool, bits = [], reeds = [];
    O.water = at(new T.Mesh(new T.CircleGeometry(P.r, 44), new T.MeshStandardMaterial({ color: 0x2c7c84, roughness: 0.06, metalness: 0.55 })), P.x, 0.03, P.z, -PI / 2); O.water.receiveShadow = true;
    const wet = at(new T.Mesh(new T.RingGeometry(P.r - 0.1, P.r + 0.75, 44), new T.MeshStandardMaterial({ color: 0x9d835c, roughness: 0.8 })), P.x, 0.012, P.z, -PI / 2); wet.receiveShadow = true; grp.add(O.water, wet);
    for (let i = 0; i < 22; i++) { const a = rnd() * TAU, r = P.r + 0.1 + rnd() * 0.5, s = 0.14 + rnd() * 0.3, k = i * 2.3; bits.push(place(blob(8, 6, (d, p) => p.copy(d).multiplyScalar(s * (0.7 + 0.6 * vn3(d.x * 2 + k, d.y * 2, d.z * 2)))), P.x + Math.cos(a) * r, s * 0.25, P.z + Math.sin(a) * r, 0, rnd() * 3, 0, 1.3, 0.6, 1)); }
    for (let i = 0; i < 46; i++) { const a = (i % 5) * 1.3 + 0.4 * rnd() + (i > 30 ? 2.2 : 0), r = P.r - 0.2 + rnd() * 0.7, h = 0.5 + rnd() * 0.8; reeds.push(tint(place(new T.ConeGeometry(0.035, h, 4), P.x + Math.cos(a) * r, h / 2, P.z + Math.sin(a) * r, 0.2 * (rnd() - 0.5), 0, 0.2 * (rnd() - 0.5)), 0x6f9a3c, 0.7 + 0.5 * rnd())); }
    grp.add(mesh(merge(bits), new T.MeshStandardMaterial({ color: 0x9c8f82, roughness: 0.9 }), true), mesh(merge(reeds), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), true)); }
  // vines: a few that only hang there, and the one he will grab (on its own, so that it can swing)
  for (const [x, y, z, len] of [[-3.2, 13.9, 0.1, 3.2], [-6.9, 15.0, -0.2, 2.4], [-12.4, 9.0, 1.0, 2.2], [-2.1, 8.5, -3.3, 1.6], [-8.3, 8.3, -18.1, 1.3]]) line(curve([[x, y, z], [x + 0.04, y - len * 0.5, z + 0.03], [x - 0.02, y - len, z]], 8), 0.022, rope, 0x6f7d3e);
  { const L = VIL.vineL, g = [tint(place(new T.CylinderGeometry(0.03, 0.024, L, 7, 12), 0, -L / 2, 0), 0x6b7a3a), tint(place(ball(0.036, 0.04, 0.036, 10, 8), 0, -L - 0.015, 0), 0x5f6e34)];
    for (let i = 0; i < 6; i++) g.push(tint(place(ball(0.012, 0.07, 0.045, 6, 5), 0.03 * (i % 2 ? 1 : -1), -0.8 - i * 0.85, 0, 0, i * 1.9, 0.9 * (i % 2 ? 1 : -1)), 0x5c9a3a));
    O.vine = at(mesh(merge(g), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), true), ...VIL.pivot); grp.add(O.vine);
    // the vine hangs along dir (straight down if none is given); the audit knows where it is
    const cap = col.prop('the vine', 0.028, 0.036, true), dn = new V3(0, -1, 0), d = new V3();
    O.vineTo = (dir) => { d.copy(dir || dn).normalize(); O.vine.quaternion.setFromUnitVectors(dn, d); cap.a.set(...VIL.pivot); cap.b.copy(cap.a).addScaledVector(d, L + 0.015); }; O.vineTo(); }
  // lanterns: paper by day, light by night
  { const lamps = [], strings = []; O.lamps = [];
    for (const [x, y, z] of [[A.x + 1.0, A.y + 1.55, A.z - 1.0], [B.x + 1.9, B.y + 1.5, B.z + 1.3], [C.x + 2.5, C.y + 1.75, C.z - 0.9], [C.x - 0.5, C.y + 1.9, C.z - 1.55], [VIL.brAC(0.5)[0], VIL.brAC(0.5)[1] + 0.95, VIL.brAC(0.5)[2] + 0.5]]) {
      lamps.push(place(ball(0.11, 0.14, 0.11, 10, 8), x, y, z)); pole([x, y + 0.13, z], [x, y + 0.5, z], 0.008, rope, 0x5a4a36); O.lamps.push([x, y, z]); }
    M.lamp = new T.MeshStandardMaterial({ color: 0xf2c27a, emissive: 0xffa040, emissiveIntensity: 0.25, roughness: 0.7 }); grp.add(mesh(merge(lamps), M.lamp, false));
    for (const [x, y, z] of [[A.x + 1.0, A.y, A.z - 1.0], [B.x + 1.9, B.y, B.z + 1.3], [C.x + 2.5, C.y, C.z - 0.9]]) { pole([x, y - 0.05, z], [x, y + 2.05, z], 0.035); } }
  const vc = (list, o) => mesh(merge(list), new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.88 }, o)), true);
  /* The bridge from A to C hangs from its end at A: O.bridge(th) swings its other end down by th (0: as built, tied to Nana's deck). O.bridgeAt(u, side, up, out) is a point on it as it now hangs:
     u along it from A (0) to C (1), side across it, up above its boards. */
  { const f = VIL.brAC, a = new V3(...f.a), D = new V3(f.b[0] - f.a[0], 0, f.b[2] - f.a[2]).normalize(), ax = new V3(D.z, 0, -D.x), lat = new V3(-D.z, 0, D.x), g = new T.Group(), q = new Q4();
    const mw = vc(woodAC, { normalMap: TX.bark, normalScale: new V2(0.35, 0.35) }), mr = vc(ropeAC, { roughness: 0.95 }); mw.position.copy(a).negate(); mr.position.copy(a).negate(); g.position.copy(a); g.add(mw, mr); grp.add(g);
    O.brAC = g; O.bridge = (th = 0) => { if (O.bridgeTh === th) return; O.bridgeTh = th; q.setFromAxisAngle(ax, th); g.quaternion.copy(q); }; O.bridgeTh = 0;
    O.bridgeAt = (u, side, up, out) => { const p = f(u); return out.set(p[0] + lat.x * side, p[1] + up, p[2] + lat.z * side).sub(a).applyQuaternion(q).add(a); };
    O.bridgeDir = D; O.bridgeLat = lat; }
  grp.add(vc(wood, { normalMap: TX.bark, normalScale: new V2(0.35, 0.35) }), vc(rope, { roughness: 0.95 }), vc(thatch, { roughness: 1, side: T.DoubleSide }), vc(cloth, { roughness: 0.9, side: T.DoubleSide }));
}
