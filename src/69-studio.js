/* ------------------------------------------------------------------ the studio: TheKings Toons. Its card before the film (the word comes up out of the cloud at sunrise; a crown comes down on the i, which
   takes it badly), and the credits after it. Letters are solids built from the outlines in 22-type.js (Titan One for names, Poppins for the small lines). */

const TXT = (() => {
  // where each character of a line stands (em): [{ ch, x, w }], and how wide the line is. track: extra space between characters
  const lay = (font, text, track = 0) => { const F = TYPE[font], list = []; let x = 0;
    for (let i = 0; i < text.length; i++) { const ch = text[i], g = F.g[ch] || F.g['?']; if (i) x += (F.k[text[i - 1] + ch] || 0) + track; list.push({ ch, x, w: g[0] }); x += g[0]; }
    return { list, w: x }; };
  /* A solid out of outlines. shapes: [[outer, hole, …], …], each a flat list of x, y (em; solids anticlockwise, holes clockwise: so the way out of the solid is always to the right of the way round).
     o: sc, x, y (the outline scaled, then moved); depth (front to back) and bz (how deep the round of the edge is), in the world; bevel (how far the face is drawn in from the outline), in em; steps (pieces in that round);
     front(u), side(u): colours [r, g, b] up the letter (u: 0 at y0, 1 at y1, in em). Faces are flat, edges round, walls smooth round curves and creased at corners. */
  function solid(shapes, o = {}) {
    const D = o.depth === undefined ? 0.2 : o.depth, b = o.bevel === undefined ? 0.02 : o.bevel, bz = o.bz === undefined ? b : o.bz, J = o.steps || 3, sc = o.sc || 1, ox = o.x || 0, oy = o.y || 0;
    const y0 = o.y0 === undefined ? -0.2 : o.y0, y1 = o.y1 === undefined ? 0.75 : o.y1, cF = o.front || (() => [1, 1, 1]), cS = o.side || cF, pos = [], nor = [], col = [], idx = [];
    const push = (x, y, z, nx, ny, nz, c) => { pos.push(ox + x * sc, oy + y * sc, z); nor.push(nx, ny, nz); col.push(c[0], c[1], c[2]); return pos.length / 3 - 1; };
    const tri = (a, e, c) => {      /* (wound to agree with the normals it was given) */
      const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2], ux = pos[e * 3] - ax, uy = pos[e * 3 + 1] - ay, uz = pos[e * 3 + 2] - az, vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
      const gx = uy * vz - uz * vy, gy = uz * vx - ux * vz, gz = ux * vy - uy * vx;
      if (gx * gx + gy * gy + gz * gz < 1e-20) return;
      if (gx * (nor[a * 3] + nor[e * 3] + nor[c * 3]) + gy * (nor[a * 3 + 1] + nor[e * 3 + 1] + nor[c * 3 + 1]) + gz * (nor[a * 3 + 2] + nor[e * 3 + 2] + nor[c * 3 + 2]) >= 0) idx.push(a, e, c); else idx.push(a, c, e); };
    const mix3 = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)];
    const prof = []; for (let j = 0; j <= J; j++) { const th = (PI / 2) * j / J; prof.push({ ins: b * (1 - Math.sin(th)), z: D / 2 - bz * (1 - Math.cos(th)), ns: Math.sin(th), nz: Math.cos(th) }); }
    for (let j = J; j >= 0; j--) { const q = prof[j]; prof.push({ ins: q.ins, z: -q.z, ns: q.ns, nz: -q.nz }); }
    for (const sh of shapes) {
      const info = sh.map((c) => { const n = c.length / 2, P = [], E = []; for (let i = 0; i < n; i++) P.push([c[i * 2], c[i * 2 + 1]]);
        for (let i = 0; i < n; i++) { const a = P[i], q = P[(i + 1) % n], dx = q[0] - a[0], dy = q[1] - a[1], l = Math.hypot(dx, dy) || 1; E.push([dy / l, -dx / l]); }
        return P.map((p, i) => { const n1 = E[i], n0 = E[(i + n - 1) % n], dot = n0[0] * n1[0] + n0[1] * n1[1], k = 1 / Math.max(0.35, 1 + dot), l = Math.hypot(n0[0] + n1[0], n0[1] + n1[1]) || 1;
          return { p, n0, n1, m: [(n0[0] + n1[0]) * k, (n0[1] + n1[1]) * k], sharp: dot < 0.8, ns: [(n0[0] + n1[0]) / l, (n0[1] + n1[1]) / l] }; }); });
      for (const V of info) {      /* the edge and the wall: ring after ring, front to back */
        const n = V.length, R = prof.map((q) => V.map((v) => { const x = v.p[0] - v.m[0] * q.ins, y = v.p[1] - v.m[1] * q.ins, u = sat((y - y0) / (y1 - y0)), c = mix3(cF(u), cS(u), q.ns);
          if (!v.sharp) { const i0 = push(x, y, q.z, v.ns[0] * q.ns, v.ns[1] * q.ns, q.nz, c); return [i0, i0]; }
          return [push(x, y, q.z, v.n0[0] * q.ns, v.n0[1] * q.ns, q.nz, c), push(x, y, q.z, v.n1[0] * q.ns, v.n1[1] * q.ns, q.nz, c)]; }));
        for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, a = R[r][i][1], e = R[r][i2][0], c = R[r + 1][i2][0], d = R[r + 1][i][1]; tri(a, e, c); tri(a, c, d); }
      }
      for (const sgn of [1, -1]) {      /* the two faces */
        const ring = (V) => V.map((v) => new V2(v.p[0] - v.m[0] * b, v.p[1] - v.m[1] * b)), cont = ring(info[0]), holes = info.slice(1).map(ring), base = pos.length / 3;
        for (const p of cont.concat(...holes)) push(p.x, p.y, sgn * D / 2, 0, 0, sgn, cF(sat((p.y - y0) / (y1 - y0))));
        for (const f of T.ShapeUtils.triangulateShape(cont, holes)) tri(base + f[0], base + f[1], base + f[2]);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  }
  // one character as a solid, standing on its baseline with its left edge at x = 0. only: which of its solids to keep (the i without its dot is [0])
  const glyph = (font, ch, o = {}) => { const g = TYPE[font].g[ch] || TYPE[font].g['?']; return solid(o.only ? o.only.map((i) => g[1][i]) : g[1], o); };
  // a whole line as one solid, centred on x = 0 (o.left: begins there). o.size: one em in the world; o.skip: { index: [solids to keep] }
  const line = (font, text, o = {}) => { const L = lay(font, text, o.track || 0), s = o.size || 1, x0 = o.left ? 0 : -L.w / 2, gs = [];
    L.list.forEach((c, i) => { if (c.ch === ' ') return; const g = TYPE[font].g[c.ch] || TYPE[font].g['?'], keep = o.skip && o.skip[i]; gs.push(solid(keep ? keep.map((k) => g[1][k]) : g[1], Object.assign({}, o, { sc: s, x: (x0 + c.x) * s, y: 0 }))); });
    const geo = merge(gs); geo.userData = { w: L.w * s, at: L.list.map((c) => (x0 + c.x) * s), adv: L.list.map((c) => c.w * s) }; return geo; };
  // a line as flat shapes (the small lines of the credits): no edges, no walls
  const flat = (font, text, o = {}) => { const L = lay(font, text, o.track || 0), s = o.size || 1, x0 = -L.w / 2, pos = [], idx = [];
    for (const c of L.list) for (const sh of (TYPE[font].g[c.ch] || TYPE[font].g['?'])[1]) { const R = sh.map((q) => { const P = []; for (let i = 0; i < q.length; i += 2) P.push(new V2((x0 + c.x + q[i]) * s, q[i + 1] * s)); return P; }), base = pos.length / 3;
      for (const p of R[0].concat(...R.slice(1))) pos.push(p.x, p.y, 0);
      for (const f of T.ShapeUtils.triangulateShape(R[0], R.slice(1))) { const a = base + f[0], e = base + f[1], d = base + f[2], ar = (pos[e * 3] - pos[a * 3]) * (pos[d * 3 + 1] - pos[a * 3 + 1]) - (pos[d * 3] - pos[a * 3]) * (pos[e * 3 + 1] - pos[a * 3 + 1]); if (ar >= 0) idx.push(a, e, d); else idx.push(a, d, e); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData = { w: L.w * s }; return g; };
  return { lay, solid, glyph, line, flat };
})();

LOOKS.studio = { zen: [0.03, 0.018, 0.15], hor: [0.46, 0.16, 0.36], haze: [1.25, 0.56, 0.25], sunC: [1.5, 0.92, 0.4], disc: 0.5, dir: [-0.19, 0.076, -1], lc: 0xffd6a0, li: 4.2, hs: 0x9a86e8, hg: 0xffb478, hi: 0.9, fc: 0xfff2e0, fi: 2.3, fd: [-0.56, 0.5, 0.66],
  fog: 0.0, stars: 0.7, starI: 0, exp: 1.0, tint: [1, 1, 1], sat: 1.16, bg: 1, vig: 0.46, gnd: [0.4, 0.2, 0.17] };      /* sunrise, from above the cloud: the sun low and ahead, a little to the left */
LOOKS.goldRoom = Object.assign({}, LOOKS.studio, { zen: [0.6, 0.53, 0.44], hor: [1.25, 1.14, 0.98], haze: [3.0, 2.8, 2.4], gnd: [0.3, 0.21, 0.13], sunC: [0, 0, 0], dir: [0, 1, 0], stars: 0 });      /* never seen: what the gold reflects. A bright room with a brighter line round it at eye height, and a darker floor */
LOOKS.credits = Object.assign({}, LOOKS.studio, { zen: [0, 0, 0], hor: [0, 0, 0], haze: [0, 0, 0], sunC: [0, 0, 0], gnd: [0, 0, 0], disc: 0, stars: 0, bg: 0, dir: [-0.42, 0.5, 0.76], lc: 0xfff0d8, li: 0.9, fi: 1.4, hi: 0.8, vig: 0.5, env: 'studio' });      /* nothing behind the names; the gold still has the sunrise to reflect */

function buildStudio(grp, room) {
  const St = { grp }, EM = 1, KY = 0.18, TY = -0.78, TS = 0.92, DEPTH = 0.26;      /* (KY, TY: the baselines of the two lines; TS: the second line's size) */
  const goldF = (u) => [1.0, lerp(0.68, 0.85, u), lerp(0.2, 0.42, u * u)], goldS = (u) => [lerp(0.72, 0.92, u), lerp(0.36, 0.55, u), lerp(0.07, 0.17, u)];
  const shine = { uSw: { value: -99 }, uSh: { value: 0 } };
  /* Gold. A flat face mirrors one spot of the sky and so is one flat colour; these faces are given normals that tip up towards the top of a letter and down towards its foot (uBend, about uMid),
     so that each reflects the sky above, the bright horizon across its middle and the ground below: what a bar of gold does. And a band of light can be drawn across it, left to right (uSw, uSh). */
  const mkGold = (bend) => { const m = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.3, metalness: room ? 0.86 : 0.35, envMap: room || null, envMapIntensity: 1 });      /* (without float targets there are no skies to reflect: then it is mostly paint) */
    m.onBeforeCompile = (sh) => { sh.uniforms.uSw = shine.uSw; sh.uniforms.uSh = shine.uSh; sh.uniforms.uBend = { value: bend };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vUpV; varying float vOy, vFc;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvWp = (modelMatrix * vec4(position, 1.0)).xyz; vOy = position.y; vFc = abs(normal.z); vUpV = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vUpV; varying float vOy, vFc; uniform float uSw, uSh, uBend;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tnormal = normalize(normal + vUpV * (uBend * (vOy - 0.42) * vFc * vFc));')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\t{ float sq = (vWp.x - uSw + 0.45 * vWp.y) / 0.26; totalEmissiveRadiance += vec3(1.0, 0.86, 0.55) * (uSh * exp(-sq * sq)); }'); };
    m.customProgramCacheKey = () => 'gold' + bend; return m; };
  const gold = St.gold = mkGold(0.8), goldC = mkGold(0);
  St.goldF = goldF; St.goldS = goldS;
  const cream = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.3, metalness: 0.08, envMap: room || null });
  const creamF = () => [1.0, 0.95, 0.86], creamS = (u) => [lerp(0.2, 0.36, u), lerp(0.06, 0.12, u), lerp(0.42, 0.62, u)];

  /* ---- the two words, a letter at a time: each stands on its own baseline, its middle at x = 0 of its own mesh ---- */
  const logo = St.logo = new T.Group(); grp.add(logo);
  const word = (text, size, by, mat, cf, cs, skipDot) => { const L = TXT.lay('titan', text), out = [];
    L.list.forEach((c, i) => { const only = skipDot && c.ch === 'i' ? [0] : null, g = TXT.glyph('titan', c.ch, { only, sc: size, x: -c.w * size / 2, depth: DEPTH * size, bevel: 0.022, bz: 0.03 * size, steps: 3, front: cf, side: cs, y0: -0.19, y1: 0.72 });
      const m = mesh(g, mat, true); m.userData = { x: (c.x + c.w / 2 - L.w / 2) * size, y: by, ch: c.ch, i }; m.position.set(m.userData.x, by, 0); logo.add(m); out.push(m); });
    return out; };
  const kings = St.kings = word('TheKings', EM, KY, gold, goldF, goldS, true), toons = St.toons = word('Toons', TS, TY, cream, creamF, creamS, false);
  const iM = kings[4], IX = iM.userData.x, stemTop = (() => { const c = TYPE.titan.g.i[1][0][0]; let y = -1; for (let i = 1; i < c.length; i += 2) y = Math.max(y, c[i]); return y; })();      /* (the i, and how tall its stem is) */
  St.IX = IX; St.stemTop = stemTop;

  /* ---- the crown: a band, five points with a ball on each, stones, and a cap of purple velvet inside ---- */
  const crownGeo = (() => { const N = 100, Mr = 6, H = 1.22, HV = 0.6, TH = 0.07, yTop = (a) => HV + (H - HV) * Math.pow(1 - Math.abs(((a * 5 / TAU + 0.5) % 1 + 1) % 1 - 0.5) * 2, 1.2), rad = (y) => 1 + 0.17 * Math.pow(y / H, 1.3);
    const pos = [], idx = [], wall = (inner) => { const base = pos.length / 3; for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, yt = yTop(a); for (let j = 0; j <= Mr; j++) { const y = yt * j / Mr, r = rad(y) - (inner ? TH : 0); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < Mr; j++) { const a = base + i * (Mr + 1) + j, e = a + Mr + 1; if (inner) idx.push(a, a + 1, e, e, a + 1, e + 1); else idx.push(a, e, a + 1, e, e + 1, a + 1); } };
    wall(false); wall(true);
    for (const top of [true, false]) { const base = pos.length / 3; for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, y = top ? yTop(a) : 0; for (const k of [0, TH]) { const r = rad(y) - k; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); } }      /* (the rim along the top, and the one underneath: their own points, so the edge is an edge) */
      for (let i = 0; i < N; i++) { const a = base + i * 2; if (top) idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); else idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } }
    const shell = new T.BufferGeometry(); shell.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); shell.setIndex(idx); shell.computeVertexNormals();
    { const nr = shell.attributes.normal, cols = Mr + 1, a = new V3(), e = new V3(); for (const base of [0, (N + 1) * cols]) for (let j = 0; j < cols; j++) { const p = base + j, q = base + N * cols + j; a.fromBufferAttribute(nr, p); e.fromBufferAttribute(nr, q); a.add(e).normalize(); nr.setXYZ(p, a.x, a.y, a.z); nr.setXYZ(q, a.x, a.y, a.z); } }      /* (where the wall closes on itself: one normal) */
    const parts = [shell, place(new T.TorusGeometry(1.0, 0.085, 10, 56), 0, 0.05, 0, PI / 2, 0, 0), place(new T.TorusGeometry(1.035, 0.05, 8, 56), 0, 0.46, 0, PI / 2, 0, 0)];
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5, r = rad(H) - TH / 2; parts.push(place(new T.SphereGeometry(0.155, 16, 12), Math.sin(a) * r, H + 0.11, Math.cos(a) * r)); }
    const g = merge(parts), pa = g.attributes.position, c = new Float32Array(pa.count * 3);
    for (let i = 0; i < pa.count; i++) { const u = sat(pa.getY(i) / (H + 0.2)), f = goldF(0.25 + 0.75 * u); c[i * 3] = f[0]; c[i * 3 + 1] = f[1]; c[i * 3 + 2] = f[2]; } g.setAttribute('color', new T.BufferAttribute(c, 3));
    const stones = []; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; stones.push([place(new T.SphereGeometry(1, 14, 10), 0, 0, 0, 0, 0, 0, 0.125, 0.15, 0.075), Math.sin(a) * 1.03, 0.255, Math.cos(a) * 1.03, a]); }
    return { g, stones, cap: place(ball(0.9, 0.5, 0.9, 20, 10), 0, 0.5, 0), H: H + 0.26 }; })();
  const gem = (hex) => new T.MeshStandardMaterial({ color: hex, roughness: 0.12, metalness: 0.25, emissive: hex, emissiveIntensity: 0.85 });
  const GEMS = [gem(0xe8203a), gem(0x2a6cff), gem(0x1fbf6a), gem(0x1fbf6a), gem(0x2a6cff)], velvet = new T.MeshStandardMaterial({ color: 0x6a24b8, roughness: 0.95, metalness: 0 });
  St.crown = (size) => { const g = new T.Group(), body = new T.Group(); body.add(mesh(crownGeo.g, goldC, true), mesh(crownGeo.cap, velvet, false));
    crownGeo.stones.forEach(([sg, x, y, z, a], k) => { const s = mesh(sg, GEMS[k], false); s.position.set(x, y, z); s.rotation.y = a; body.add(s); });
    body.scale.setScalar(size); g.add(body); g.userData = { body, tip: crownGeo.H * size }; return g; };
  const CR = 0.23, crown = St.crownM = St.crown(CR); logo.add(crown);      /* (CR: half its width at the band, in em) */

  /* ---- the cloud: heaps of balls, lit from behind by the sun. One mesh; each point's normal leans away from the middle of its heap, so a heap shades as one soft thing ---- */
  const fxG = St.fxG = new T.Group(); grp.add(fxG); fxG.visible = false;
  { const r = rng(2026), pos = [], nrm = [], idx = [], d = new V3(), q = new V3();
    const addBall = (cx, cy, cz, rad, kx, ky, kz, nu, nv) => { const base = pos.length / 3, cols = nu + 1;
      for (let i = 0; i <= nv; i++) { const ph = (i / nv) * PI; for (let j = 0; j <= nu; j++) { const th = (j / nu) * TAU; d.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
        const x = cx + d.x * rad, y = cy + d.y * rad * 0.82, z = cz + d.z * rad; q.set(x - kx, (y - ky) * 1.3, z - kz).normalize().multiplyScalar(0.55).addScaledVector(d, 0.45).normalize(); pos.push(x, y, z); nrm.push(q.x, q.y, q.z); } }
      for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = base + i * cols + j, e = a + 1, c = a + cols, f = c + 1; idx.push(a, e, c, e, f, c); } };
    const heap = (x, top, z, s, nu, nv, tall = 1) => { const n = 6 + Math.floor(r() * 4), cy = top - s * 0.8 * tall; addBall(x, cy, z, s, x, cy - s * 0.5, z, nu, nv);
      for (let i = 0; i < n; i++) { const a = r() * TAU, dd = s * (0.6 + 0.55 * r()), rr = s * (0.42 + 0.34 * r()); addBall(x + Math.cos(a) * dd, cy + s * (0.5 * r() - 0.28) * tall + (tall > 1 ? s * r() * (tall - 1) * 0.6 : 0), z + Math.sin(a) * dd * 0.85, rr, x, cy - s * 0.5, z, nu, nv); } };
    for (let iz = 0; iz < 13; iz++) for (let ix = -9; ix <= 9; ix++) { const z = -2.6 - iz * 3.1 + (r() - 0.5) * 1.6, x = ix * 3.3 * (1 + iz * 0.05) + (r() - 0.5) * 2.2; if (r() < 0.12) continue; heap(x, -2.25 + 0.4 * r() - 0.02 * iz, z, 1.25 + 0.9 * r(), iz < 5 ? 18 : 12, iz < 5 ? 12 : 8); }      /* the sea of it, from just behind the letters */
    for (let ix = -4; ix <= 4; ix++) { if (Math.abs(ix) < 2) continue; heap(ix * 3.4 + (r() - 0.5), -2.5 + 0.3 * r(), 1.5 + 2.4 * r(), 1.3 + 0.6 * r(), 12, 8); }      /* (to either side of them, nearer) */
    for (let i = 0; i < 80; i++) { const a = (r() - 0.5) * 2.3, dist = 46 + 190 * r() * r(), s = 4 + 7 * r() + dist * 0.025; heap(Math.sin(a) * dist, -2.6 + s * 0.18 * r(), -Math.cos(a) * dist, s, 12, 8); }      /* further off, bigger */
    for (const [a, dist, s, tall] of [[-0.72, 150, 15, 2.0], [-0.98, 120, 12, 1.9], [0.5, 170, 19, 2.5], [0.78, 110, 11, 1.8], [0.24, 230, 22, 2.2], [-0.36, 260, 18, 1.7]]) heap(Math.sin(a) * dist, -3 + s * tall * 0.75, -Math.cos(a) * dist, s, 22, 14, tall);      /* and the towers */
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
    const cu = St.cloudU = { uSun: { value: SUN }, uHaze: { value: HAZE }, uS: G.uS, uLit: { value: new V3(1.2, 0.74, 0.6) }, uShade: { value: new V3(0.2, 0.115, 0.36) }, uRim: { value: new V3(2.1, 1.05, 0.4) } };
    const cl = St.clouds = new T.Mesh(g, new T.ShaderMaterial({ uniforms: cu, fog: false,
      vertexShader: 'varying vec3 vN, vW; void main(){ vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform vec3 uSun, uHaze, uLit, uShade, uRim; uniform float uS; varying vec3 vN, vW;
        void main(){ vec3 n = normalize(vN), tv = cameraPosition - vW; float dist = length(tv); vec3 v = tv / dist;
          float wrap = clamp(dot(n, uSun) * 0.6 + 0.4, 0.0, 1.0), up = n.y * 0.5 + 0.5;
          vec3 c = mix(uShade, uLit, wrap * wrap) * mix(0.66, 1.12, up);
          float edge = pow(1.0 - max(dot(n, v), 0.0), 3.0), toSun = smoothstep(0.55, 1.0, dot(-v, uSun));
          c += uRim * (edge * (0.25 + 1.6 * toSun));                               /* its edges, with the light coming through them */
          c = mix(c, uHaze * vec3(0.8, 0.72, 0.9), 1.0 - exp(-dist * 0.0085));
          gl_FragColor = vec4(c * uS, 1.0); }` }));
    cl.frustumCulled = false; fxG.add(cl); }

  /* ---- sparks where the crown lands, a drift of them at the end, and one long glint off its top ---- */
  const uT = St.uT = { value: 0 };
  St.sparks = (tLand, tDaa, top) => { const m = dots([
    { t: tLand, dt: 0.03, at: [IX, top, 0.12], n: 54, dir: [0, 1, 0], cone: 0.92, v: [1.0, 4.4], life: [0.35, 0.95], size: [0.05, 0.006], g: 5.5, drag: 1.5, col: [9, 6, 2], a: 1, jit: 0.1 },
    { t: tDaa, dt: 1.6, at: [0, 0.2, 0.35], n: 80, dir: [0, 1, 0], cone: 1, v: [0.04, 0.3], life: [0.5, 1.2], size: [0.04, 0.0], g: -0.08, drag: 0.5, col: [9, 6.4, 2.4], a: 1, jit: 2.8, jy: 0.42 }], true, uT);
    m.material.side = T.DoubleSide; m.material.uniforms.uFloor.value = -99; fxG.add(m); return m; };
  const glintU = { uA: { value: 0 }, uS: G.uS };
  const glint = St.glint = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: glintU, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uA, uS; varying vec2 vUv;
      void main(){ vec2 p = abs(vUv); float d = length(p), star = max(exp(-p.x * 46.0) * exp(-p.y * 3.4), exp(-p.y * 46.0) * exp(-p.x * 3.4)), core = exp(-d * d * 70.0);
        gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * ((star * 5.0 + core * 9.0) * uA * (1.0 - smoothstep(0.6, 1.0, d)) * uS), 1.0); }` }));
  glint.renderOrder = 9; glint.frustumCulled = false; glint.visible = false; grp.add(glint);

  /* ---- how the card plays: every part of it from the sequence's clock ---- */
  const spring = (x, f, k) => (x <= 0 ? 0 : Math.exp(-k * x) * Math.cos(TAU * f * x)), bump = (x, w) => (x <= 0 || x >= w ? 0 : Math.sin(PI * x / w));
  // rest: everything where it ends up (the credits' last card)
  St.rest = () => { for (const m of kings.concat(toons)) { m.visible = true; m.position.set(m.userData.x, m.userData.y, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); }
    crown.visible = true; crown.position.set(IX, KY + stemTop, 0); crown.rotation.set(0, 0.5, -0.16); crown.scale.set(1, 1, 1); logo.position.set(0, 0, 0); logo.scale.setScalar(1); logo.rotation.set(0, 0, 0); shine.uSh.value = 0; glint.visible = false; };
  /* T: { tIn (the word begins to come up), tLook (the i looks for its dot), tFall (the crown is let go), tLand, tPop (the second word), tDaa (the last chord), tGlint } */
  St.play = (tl, T_, camera) => {
    St.rest();
    kings.forEach((m, i) => { const t0 = T_.tIn + i * 0.085, u = sat((tl - t0) / 0.8), e = EASE.back(u); m.visible = tl > t0; m.position.y = m.userData.y - 3.6 * (1 - e); const st = 1 + 0.16 * bump(tl - t0, 0.5) - 0.07 * bump(tl - t0 - 0.62, 0.3); m.scale.set(1 / Math.sqrt(st), st, 1); });
    /* the i: stands up tall and looks about for what it has not got; sees it coming, and ducks; is hit; and takes a while over it */
    const dl = tl - T_.tLand, here = tl > T_.tIn + 4 * 0.085 + 0.8, look = sstep(T_.tLook, T_.tLook + 0.28, tl) * (1 - sstep(T_.tLand - 0.2, T_.tLand - 0.06, tl)), duck = sstep(T_.tLand - 0.2, T_.tLand - 0.05, tl) * (dl < 0 ? 1 : 0);
    if (here) { const sy = 1 + 0.26 * look - 0.2 * duck + (dl <= 0 ? 0 : -0.5 * Math.exp(-4.6 * dl) * Math.sin(TAU * 3.1 * dl)), w = 1 / Math.sqrt(Math.max(0.3, sy)); iM.scale.set(w, sy, w);
      iM.rotation.x = -0.2 * look + 0.05 * spring(dl, 2.2, 3.4); iM.rotation.z = 0.2 * look * Math.sin(TAU * 1.9 * (tl - T_.tLook)) * (1 - sstep(T_.tLand - 0.45, T_.tLand - 0.25, tl)); }
    /* its neighbours lean away from the blow, and the whole word dips under it */
    if (dl > 0) { kings[3].rotation.z = 0.085 * spring(dl, 2.6, 4.2); kings[5].rotation.z = -0.085 * spring(dl, 2.6, 4.2); kings[2].rotation.z = 0.03 * spring(dl - 0.04, 2.6, 4.2); kings[6].rotation.z = -0.03 * spring(dl - 0.04, 2.6, 4.2);
      for (const m of kings) m.position.y += -0.07 * Math.exp(-7 * dl) * Math.cos(TAU * 2.4 * dl); }
    /* the crown: let go high above, turning as it comes; then it sits on whatever the i is doing, and rocks until it has settled a little askew */
    const top = KY + stemTop * iM.scale.y;
    if (tl < T_.tFall) crown.visible = false;
    else if (dl < 0) { const sF = (tl - T_.tFall) / (T_.tLand - T_.tFall), u = 1 - (0.35 * sF + 0.65 * sF * sF); crown.position.set(IX + 0.16 * u, top + 2.35 * u, 0); crown.rotation.set(0.45 * u, 0.5 + 5.5 * u, -0.16 - 0.8 * u); }      /* (already falling when it comes into the picture) */
    else { crown.position.set(IX, top + 0.17 * bump(dl - 0.14, 0.3) + 0.05 * bump(dl - 0.47, 0.16), 0); crown.rotation.set(0.1 * spring(dl, 2.2, 3.4), 0.5, -0.16 + 0.42 * Math.exp(-3.0 * dl) * Math.sin(TAU * 2.7 * dl)); const cs = 1 - 0.28 * Math.exp(-14 * dl) * Math.sin(TAU * 4.2 * dl); crown.scale.set(1 / Math.sqrt(cs), cs, 1 / Math.sqrt(cs)); }
    /* the second word: a letter at a time, each too big for a moment */
    toons.forEach((m, i) => { const t0 = T_.tPop + i * 0.11, u = sat((tl - t0) / 0.42); m.visible = tl > t0; const s = u >= 1 ? 1 : Math.max(0.001, EASE.back(u) + 0.22 * Math.sin(PI * u)); m.scale.set(s, s, s); m.rotation.z = 0.5 * (1 - u) * (i % 2 ? 1 : -1); m.position.y = m.userData.y + 0.32 * TS * (1 - s); });
    /* the last chord: all of it swells once; light runs across the gold; and the crown's top catches the sun */
    const dd = tl - T_.tDaa; logo.scale.setScalar(1 + 0.045 * bump(dd, 0.42)); shine.uSw.value = lerp(-4.2, 4.6, sat(dd / 1.15)); shine.uSh.value = dd > 0 && dd < 1.15 ? 1.2 * Math.sin(PI * dd / 1.15) : 0;
    const dg = (tl - T_.tGlint) / 0.75; glint.visible = dg > 0 && dg < 1;
    if (glint.visible) { crown.updateMatrixWorld(true); glint.position.set(0, crown.userData.tip * 0.98, 0).applyMatrix4(crown.matrixWorld); glint.quaternion.copy(camera.quaternion); glint.rotateZ(0.4 * dg); glint.scale.setScalar(1.75 * Math.pow(Math.sin(PI * dg), 0.7)); glintU.uA.value = Math.sin(PI * dg); }
  };
  return St;
}

/* the studio's tune is in B flat (the film's first bells are D, F and A: the card's last chord leads into them) */
const STN = { Bb1: 58.27, Eb2: 77.78, F2: 87.31, Bb2: 116.54, Eb3: 155.56, F3: 174.61, G3: 196, Bb3: 233.08, C4: 261.63, D4: 293.66, Eb4: 311.13, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25, D5: 587.33, Eb5: 622.25, F5: 698.46, G5: 783.99, A5: 880, Bb5: 932.33, C6: 1046.5, D6: 1174.66, Eb6: 1244.51, F6: 1396.91, Bb6: 1864.66 };

/* ============ before the film: the studio's card ============ */
function studioIdent(ctx) {
  ctx.W.prepare(['goldRoom']);
  const St = ctx.studio = buildStudio(ctx.PL.studio, ctx.W.env('goldRoom')), D = 9, T_ = { tIn: 0.95, tLook: 2.75, tFall: 3.55, tLand: 4.0, tPop: 4.62, tDaa: 5.56, tGlint: 6.05 }, tOut = 7.7;
  St.sparks(T_.tLand, T_.tDaa, 0.18 + St.stemTop * 0.6);
  const cues = [], dry = (t, fn) => cues.push([t, fn]), cue = (t, fn) => cues.push([t, (k, a) => { k.room(true); try { fn(k, a); } finally { k.room(false); } }]), N = STN;      /* (cue: heard in the hall, as a band is; dry: not, as a bass should not be) */
  const brass = (t, notes, dur, pk = 0.045) => cue(t, (k, a) => { for (const n of notes) k.horn(a, N[n], dur, pk); });
  /* a roll on the kettledrum and the cymbal coming up under it; three short chords and a long one as the word comes up; up a step, and a chord left hanging while the i looks for its dot */
  cue(0.08, (k, a) => { k.cymbal(a, 0.8, 0.86); for (let i = 0; i < 12; i++) k.timp(a + 0.1 + i * 0.066, N.F2, 0.05 + 0.02 * i, 0.4); });
  brass(T_.tIn, ['Bb3', 'D4', 'F4', 'Bb4'], 0.15); brass(T_.tIn + 0.25, ['Bb3', 'D4', 'F4', 'Bb4'], 0.07); brass(T_.tIn + 0.38, ['Bb3', 'D4', 'F4', 'Bb4'], 0.07); brass(T_.tIn + 0.52, ['Bb3', 'D4', 'F4', 'Bb4', 'D5'], 0.42);
  cue(T_.tIn, (k, a) => { k.timp(a, N.Bb2, 0.8); k.timp(a + 0.52, N.Bb2, 0.6); }); dry(T_.tIn, (k, a) => k.bass(a, N.Bb1, 1.2, 0.2));
  brass(T_.tIn + 1.05, ['Eb4', 'G4', 'Bb4', 'Eb5'], 0.27); cue(T_.tIn + 1.05, (k, a) => k.timp(a, N.Eb3, 0.5)); dry(T_.tIn + 1.05, (k, a) => k.bass(a, N.Eb2, 0.5, 0.18));
  brass(T_.tIn + 1.4, ['F3', 'C4', 'F4', 'Bb4', 'C5', 'F5'], T_.tLand - T_.tIn - 2.0, 0.034); cue(T_.tIn + 1.4, (k, a) => k.timp(a, N.F2, 0.7)); dry(T_.tIn + 1.4, (k, a) => k.bass(a, N.F2, 1.4, 0.16));
  cue(T_.tLook + 0.12, (k, a) => { k.mar(a, N.C6, 0.13); k.mar(a + 0.2, N.F6, 0.13); });      /* (the i: "where is it?") */
  /* the crown: whistling down, the drum rolling up under it; and where the chord that was left hanging should resolve, a spring */
  cue(T_.tLand - 0.56, (k, a) => { k.whistle(a, 0.54, 2050, 500, 1.3); for (let i = 0; i < 8; i++) k.timp(a + i * 0.062, N.F2, 0.05 + 0.022 * i, 0.3); });
  dry(T_.tLand, (k, a) => { k.boing(a, 1.5); k.thud(a, 0.4); });      /* (and nothing else: the band stops for it. The spring is the joke) */
  /* the second word, a note to a letter; and "ta-daa" */
  ['F5', 'Bb5', 'D6', 'F6', 'Bb6'].forEach((n, i) => cue(T_.tPop + i * 0.11 + 0.03, (k, a) => k.pop(a, N[n], 1)));
  brass(T_.tDaa - 0.26, ['F4', 'A4', 'C5', 'F5'], 0.1); cue(T_.tDaa - 0.26, (k, a) => k.timp(a, N.F2, 0.7));
  brass(T_.tDaa, ['Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5', 'Bb5'], 1.9, 0.04); cue(T_.tDaa, (k, a) => { k.timp(a, N.Bb2, 1.0); k.cymbal(a, 0.9); k.bell(a, N.Bb5, 3.2, 0.045); k.bell(a + 0.03, N.D6, 3, 0.04); k.bell(a + 0.06, N.F6, 2.8, 0.035); }); dry(T_.tDaa, (k, a) => k.bass(a, N.Bb1, 3.6, 0.24));
  cue(T_.tGlint, (k, a) => { k.ting(a); k.bell(a, N.Bb6, 2.4, 0.04); });
  sequence({ id: 'ident', dur: D, place: 'studio', look: 'studio', dry: true, fxG: St.fxG, uT: St.uT,
    cam(shot) { shot([{ t: 0, tg: [0, 0.16, 0], az: -15.9, el: -10.1, d: 11.1, fov: 34, floor: -1e3, fr: 1, sh: [0, 0.2, 0, 5] }, { t: tOut, tg: [0, 0.16, 0], az: -6.2, el: -12, d: 7.6, e: 'out' }, { t: D, tg: [0, 0.16, 0], az: -5.6, el: -12, d: 7.5, e: 'lin' }]); },
    cues, bed: (tl) => ({ wind: 0.3 * (1 - sstep(tOut, D - 0.2, tl)), air: 0.35 * (1 - sstep(tOut, D - 0.2, tl)) }),
    shake: (tl) => 0.045 * pulse(tl, T_.tLand, 0.4),
    update(tl, amb, fx, camera) { ctx.W.hills.visible = false; St.logo.visible = true; St.play(tl, T_, camera); fx.fade = Math.max(1 - sstep(0.05, 0.75, tl), sstep(tOut, D - 0.3, tl)); fx.flash = 0.1 * pulse(tl, T_.tLand, 0.25); },
  });
}

/* ============ after it: who made it ============ */
function studioCredits(ctx) {
  const St = ctx.studio, grp = ctx.PL.studio, cards = new T.Group(); grp.add(cards); cards.visible = false;
  const small = new T.MeshBasicMaterial({ color: new T.Color(0.9, 0.84, 1.08), fog: false });
  const goldF = St.goldF, goldS = St.goldS;
  const card = (role, name, crownAt) => { const g = new T.Group(), NS = 0.9, a = new T.Mesh(TXT.flat('pop', role, { size: 0.32, track: 0.14 }), small); a.position.y = 0.92; g.add(a);
    const ng = TXT.line('titan', name, { size: NS, depth: 0.2, bevel: 0.02, bz: 0.026, steps: 3, front: goldF, side: goldS, y0: -0.19, y1: 0.72, skip: crownAt === undefined ? null : { [crownAt]: [0] } }), b = mesh(ng, St.gold, false); b.position.y = -0.56; g.add(b);
    if (crownAt !== undefined) { const c = St.crown(0.23 * NS); c.position.set(ng.userData.at[crownAt] + ng.userData.adv[crownAt] / 2, -0.56 + St.stemTop * NS, 0); c.rotation.set(0, 0.5, -0.16); g.add(c); }
    g.visible = false; cards.add(g); return g; };
  const C1 = card('CREATED AND DIRECTED BY', 'TheKings Toons', 4), C2 = card('ANIMATION AND SOUND BY', 'Arena.ai Agent');
  const SLOT = [[0.5, 4.75], [5.25, 9.5], [10.0, 14.3]], D = 15, on = (tl, i) => sstep(SLOT[i][0], SLOT[i][0] + 0.6, tl) * (1 - sstep(SLOT[i][1], SLOT[i][1] + 0.5, tl));
  const cues = [], dry = (t, fn) => cues.push([t, fn]), cue = (t, fn) => cues.push([t, (k, a) => { k.room(true); try { fn(k, a); } finally { k.room(false); } }]), N = STN;
  /* under the names: the card's tune again, on bells, very quietly; and under the studio's mark its last two chords */
  cue(SLOT[0][0], (k, a) => { ['Bb4', 'D5', 'F5', 'Bb5'].forEach((n, i) => k.bell(a + 0.1 + i * 0.42, N[n], 3.4, 0.045)); k.bell(a + 2.3, N.D6, 3, 0.03); }); dry(SLOT[0][0], (k, a) => k.bass(a, N.Bb2, 4.5, 0.11));
  cue(SLOT[1][0], (k, a) => { ['G4', 'Bb4', 'Eb5', 'G5'].forEach((n, i) => k.bell(a + 0.1 + i * 0.42, N[n], 3.4, 0.045)); k.bell(a + 2.3, N.Bb5, 3, 0.03); }); dry(SLOT[1][0], (k, a) => k.bass(a, N.Eb3, 4.5, 0.1));
  cue(SLOT[2][0] + 0.02, (k, a) => { for (const n of ['F4', 'A4', 'C5']) k.horn(a, N[n], 0.1, 0.026); k.timp(a, N.F2, 0.35); for (const n of ['Bb3', 'D4', 'F4', 'Bb4', 'D5']) k.horn(a + 0.26, N[n], 1.5, 0.028); k.timp(a + 0.26, N.Bb2, 0.6);
    k.bell(a + 0.26, N.Bb5, 3.2, 0.04); k.bell(a + 0.3, N.D6, 3, 0.035); k.bell(a + 0.34, N.F6, 2.8, 0.03); k.ting(a + 0.9); k.bell(a + 0.9, N.Bb6, 2.4, 0.03); }); dry(SLOT[2][0] + 0.28, (k, a) => k.bass(a, N.Bb1, 3.4, 0.2));
  sequence({ id: 'credits', dur: D, place: 'studio', look: 'credits', hard: true, dry: true, fxG: cards,
    cam(shot) { for (let i = 0; i < 3; i++) shot([{ t: i ? SLOT[i][0] - 0.25 : 0, tg: [0, i === 2 ? 0.16 : 0.12, 0], az: 0, el: i === 2 ? -4 : 0, d: i === 2 ? 9.6 : 9.4, fov: 34, floor: -1e3, fr: 1, sh: [0, 0.2, 0, 5] }, { t: SLOT[i][1] + 0.5, tg: [0, i === 2 ? 0.16 : 0.12, 0], az: 0, el: i === 2 ? -4 : 0, d: i === 2 ? 9.0 : 8.9, e: 'lin' }]); },
    cues, bed: () => ({ wind: 0 }),
    update(tl, amb, fx, camera) { const k = tl < SLOT[1][0] - 0.25 ? 0 : tl < SLOT[2][0] - 0.25 ? 1 : 2; C1.visible = k === 0; C2.visible = k === 1; St.logo.visible = k === 2; if (k === 2) St.rest(); fx.fade = 1 - on(tl, k); },
  });
}
