/* ------------------------------------------------------------------ the Last Oasis. So far: the sand, and the great fig trees. (Platforms, bridges, the pool and the Gap come with chapter 1.) */
const TREE = { x: 0, z: 0 };                                                          // the tree he falls out of
const FALLX = 2.3;                                                                    // the line he comes down, out from its trunk
const BR = [{ y: 9.0, r: 0.19 }, { y: 6.3, r: 0.2 }, { y: 3.7, r: 0.21 }];            // the three branches across that line: centre height and thickness there
function buildOasis(grp) {
  const O = {}, rnd = rng(41), col = O.col = COL.place((x, z) => O.h(x, z));
  /* ---- sand: level where the trees stand, dunes beyond ---- */
  const duneH = O.h = (x, z) => { const r = Math.hypot(x, z), k = sstep(24, 110, r); return k * (9 * fbm3(x * 0.011 + 3, 0.5, z * 0.011, 3) + 5 * (1 - Math.abs(2 * vn3(x * 0.024, 2.5, z * 0.02 + 7) - 1))) - 0.4 * k; };
  { const g = new T.PlaneGeometry(760, 760, 150, 150).rotateX(-PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, duneH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); TX.sand.repeat.set(250, 250);
    const m = M.sand = new T.MeshStandardMaterial({ color: 0xdcbd90, normalMap: TX.sand, normalScale: new V2(0.55, 0.55), roughness: 0.96, metalness: 0 });
    O.sand = mesh(g, m, false); grp.add(O.sand); }
  /* ---- a great fig tree: buttressed trunk, heavy limbs, hanging roots, leaves in clumps ---- */
  const bark = [], leaf = [], P = (x, y, z) => new V3(x, y, z);
  const limb = (pts, r0, r1, seg = 10, n = 22, name = 'branch') => { const c = curve(pts, n), rad = (u) => lerp(r0, r1, Math.pow(u, 0.8)); bark.push(sweep(c, rad, seg)); col.chain(c, rad, name); return c; };
  const clump = (x, y, z, r, sq = 0.72) => { const k = rnd() * 50, g = blob(22, 14, (d, p) => { const n = 0.66 + 0.5 * vn3(d.x * 2.2 + k, d.y * 2.2, d.z * 2.2) + 0.3 * vn3(d.x * 5.5 + k, d.y * 5.5, d.z * 5.5) + 0.1 * vn3(d.x * 13 + k, d.y * 13, d.z * 13); p.set(d.x * r * n, d.y * r * sq * n, d.z * r * n); });
    const a = g.attributes, c = new Float32Array(a.position.count * 3), s = 0.8 + rnd() * 0.4;
    for (let i = 0; i < a.position.count; i++) { const px = a.position.getX(i), py = a.position.getY(i), pz = a.position.getZ(i), up = py / (r * sq), t = (0.62 + 0.5 * sat(up * 0.5 + 0.5)) * (0.84 + 0.44 * vn3(px * 1.7 + k, py * 1.7, pz * 1.7)), w = vn3(px * 0.9 + k * 2, py * 0.9, pz * 0.9); c[i * 3] = lerp(0.34, 0.6, w) * t * s; c[i * 3 + 1] = lerp(0.74, 0.95, w) * t * s; c[i * 3 + 2] = lerp(0.2, 0.25, w) * t * s; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); const u = a.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r * 1.9, u.getY(i) * r * 1.05); leaf.push(place(g, x, y, z, 0, rnd() * TAU, 0)); };
  function tree(ox, oz, h, turn, gag) {
    const at = (x, y, z) => { const c = Math.cos(turn), s = Math.sin(turn); return P(ox + x * c - z * s, y, oz + x * s + z * c); }, top = h * 0.62;
    // the trunk, wider and fluted at the foot
    { const c = curve([at(0, -0.3, 0), at(0.05, top * 0.35, 0.05), at(-0.1, top * 0.7, -0.05), at(0.15, top, -0.1)], 30), rad = (u) => lerp(0.98, 0.56, Math.pow(u, 0.7)) + 0.75 * Math.pow(Math.max(0, 1 - u / 0.1), 2); bark.push(sweep(c, rad, 20)); col.chain(c, rad, 'trunk'); }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.63, c = Math.cos(a), s = Math.sin(a); limb([at(c * 0.5, 1.5, s * 0.5), at(c * 1.15, 0.5, s * 1.15), at(c * 2.0, 0.05, s * 2.0), at(c * 2.8, -0.25, s * 2.8)], 0.3, 0.08, 8, 14, 'root'); }
    // the limbs that carry the crown
    const crown = [[2.1, 3.0], [-2.2, 1.9], [-0.6, -2.7], [1.2, -2.2], [-2.6, -0.6]];
    crown.forEach(([x, z], i) => { limb([at(0.1, top - 0.6, 0), at(x * 0.5, top + (h - top) * 0.35, z * 0.5), at(x, top + (h - top) * 0.62, z), at(x * 1.5, h * 0.94, z * 1.5)], 0.38, 0.1); });
    // lower branches all round; on the tree he falls from, three of them lie across his way down
    if (gag) {
      limb([at(0.4, 8.7, 0.1), at(FALLX, BR[0].y, 0.25), at(3.9, 9.3, 0.45), at(5.4, 9.6, 0.6)], 0.27, 0.1);
      limb([at(0.45, 6.0, -0.05), at(FALLX, BR[1].y, 0.15), at(3.8, 6.5, -0.15), at(5.2, 6.7, -0.4)], 0.28, 0.1);
      limb([at(0.6, 3.45, 0.2), at(FALLX, BR[2].y, 0.3), at(3.6, 3.78, 0.5), at(4.8, 3.7, 0.75)], 0.29, 0.1);
      limb([at(-0.5, 5.2, -0.3), at(-2.0, 5.8, -1.5), at(-3.4, 6.1, -2.9), at(-4.3, 6.0, -3.9)], 0.27, 0.09); limb([at(-0.2, 7.6, -0.5), at(-1.2, 8.4, -2.4), at(-1.8, 8.9, -4.2)], 0.25, 0.09);
    }                                                                                 // the other two get theirs from the village (65-village.js)
    // roots let down from the branches
    for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = 3.3 + rnd() * 1.9, x = Math.cos(a) * r, z = Math.sin(a) * r - (gag ? 1.4 : 0), y = h * (0.42 + rnd() * 0.22), len = 1.5 + rnd() * 2.6; if (gag && Math.abs(x - FALLX) < 1.1 && z > -1) continue;
      { const q = at(x, y - len * 0.6, z); if (VIL.zoned(q.x, q.y, q.z, 1.2)) continue; }
      bark.push(sweep(curve([at(x, y, z), at(x + 0.05, y - len * 0.5, z + 0.04), at(x - 0.03, y - len, z)], 8), (u) => 0.035 * (1 - 0.5 * u), 5)); }
    // the crown: clumps of leaf. On his tree a chimney is left open down the line of the fall, so he can be seen coming
    const R = h * 0.5;
    for (let i = 0; i < 34; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * R, x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = h * (0.56 + 0.4 * rnd()) - rr * 0.12, r = 1.7 + rnd() * 1.5;
      if (gag && y < h * 0.9 && Math.hypot(x - FALLX, Math.max(0, -z + 0.2) * 0.8) < r + 1.3 && z > -r - 1.2) continue;
      const q = at(x, y, z); if (VIL.zoned(q.x, q.y, q.z, r)) continue; clump(q.x, q.y, q.z, r); }
    if (gag) for (const [x, y, z, r] of [[FALLX + 0.3, h * 0.96, 0.4, 2.6], [FALLX - 2.2, h * 0.93, 1.6, 2.2], [FALLX + 2.6, h * 0.9, -0.6, 2.4], [4.9, 9.7, 0.4, 1.3], [4.7, 6.9, -0.5, 1.2], [-3.9, 6.4, -3.6, 1.3], [-1.8, 9.3, -4.0, 1.5], [4.4, 3.9, 0.9, 0.9]]) { const q = at(x, y, z); clump(q.x, q.y, q.z, r); }
  }
  tree(TREE.x, TREE.z, 16.5, 0, true); tree(VIL.B.x, VIL.B.z, 17, 2.1, false); tree(VIL.C.x, VIL.C.z, 16, 4.0, false);
  buildVillage(O, grp, col, limb);
  for (const g of bark) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3, u.getY(i) * 5); }
  M.bark = new T.MeshStandardMaterial({ color: 0x8a7361, normalMap: TX.bark, normalScale: new V2(1.1, 1.1), roughness: 0.94 });
  M.leaf = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, map: TX.leaf, roughness: 0.85 });
  O.bark = mesh(merge(bark), M.bark, true); O.leaf = mesh(merge(leaf), M.leaf, true); grp.add(O.bark, O.leaf);
  // a few dry bushes and stones so the sand has a scale
  { const bits = []; for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 5 + rnd() * 34, s = 0.12 + rnd() * 0.3, k = i * 3.1; bits.push(place(blob(8, 6, (d, p) => p.copy(d).multiplyScalar(s * (0.7 + 0.6 * vn3(d.x * 2 + k, d.y * 2, d.z * 2)))), Math.cos(a) * r, s * 0.3, Math.sin(a) * r, 0, rnd() * 3, 0, 1.3, 0.6, 1)); }
    grp.add(mesh(merge(bits), new T.MeshStandardMaterial({ color: 0xb09a80, roughness: 0.95 }), true)); }
  return O;
}

/* ------------------------------------------------------------------ the shrine under the Ring: a great stone panther lying on a plinth, one forepaw stretched out with the gold band on it. Her eyes are in its head.
   No lamp is lit down here: the moonlight through the crack, and what little of it reaches the rest, is painted into the stone; her eyes light the face round them. (Walls and paintings come with chapter 2.) */
function buildShrine(grp) {
  const Sh = {}, col = Sh.col = COL.place(() => 0), PZ = 0.42, up = { up: new V3(0, 1, 0) };      // PZ: the side the banded paw lies on
  const EYES = [[-1.925, 2.03, -0.185], [-1.925, 2.03, 0.185]];
  const stone = new T.MeshStandardMaterial({ color: 0x8f8a86, vertexColors: true, map: TX.stone, normalMap: TX.stoneN, normalScale: new V2(1.2, 1.2), roughness: 0.88 });
  const glowU = { uEye: { value: EYES.map((e) => new V3(e[0] + 0.2, e[1] - 0.03, e[2] * 1.2)) }, uGlow: { value: 0 }, uBand: { value: new V3(-0.05, 0.655, PZ) }, uBandG: { value: 0 } };      // uBand, uBandG: where the band is, and how far its light reaches the stone round it
  stone.onBeforeCompile = (sh) => { sh.uniforms.uEye = glowU.uEye; sh.uniforms.uGlow = glowU.uGlow; sh.uniforms.uBand = glowU.uBand; sh.uniforms.uBandG = glowU.uBandG;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uEye[2]; uniform float uGlow; uniform vec3 uBand; uniform float uBandG;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 pv = -vViewPosition; float g = 0.0;
        for (int i = 0; i < 2; i++) { vec3 l = (viewMatrix * vec4(uEye[i], 1.0)).xyz - pv; float d = length(l); g += (0.2 + 0.8 * max(dot(normal, l / d), 0.0)) / (1.0 + d * d * 7.0); }
        totalEmissiveRadiance += vec3(1.0, 0.5, 0.13) * texture2D(map, vMapUv).rgb * (uGlow * g);
        if (uBandG > 0.0) { vec3 l = (viewMatrix * vec4(uBand, 1.0)).xyz - pv; float d = length(l); totalEmissiveRadiance += vec3(1.0, 0.62, 0.2) * texture2D(map, vMapUv).rgb * (uBandG * (0.25 + 0.75 * max(dot(normal, l / d), 0.0)) / (1.0 + d * d * 4.0)); } }`); };
  const pool = (g) => { const p = g.attributes.position, nr = g.attributes.normal, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), d = Math.hypot(x - 0.3, p.getZ(i) - PZ), moon = (1 - sstep(0.5, 2.0, d)) * (1 - sstep(-0.3, -1.3, x)), skim = 0.04 * sat(nr.getY(i) * 0.75 + 0.25) * (1 - sstep(-2.6, -5.8, x)), v = Math.max(moon, skim, 0.004); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const fg = new T.RingGeometry(0.01, 11, 64, 30).rotateX(-PI / 2); { const u = fg.attributes.uv, p = fg.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * 0.4, p.getZ(i) * 0.4); } Sh.floor = mesh(pool(fg), stone, false); grp.add(Sh.floor); Sh.stone = stone; Sh.glowU = glowU;
  const parts = [], B = (x, y, z, rx, ry, rz, nu = 18, nv = 12) => parts.push(place(ball(rx, ry, rz, nu, nv), x, y, z));
  parts.push(place(new T.RoundedBoxGeometry(6.9, 0.5, 2.9, 3, 0.06), -2.3, 0.25, 0)); col.box([-2.3, 0.25, 0], [3.45, 0.25, 1.45], 0, 'plinth', true);
  // the body, lying; chest, neck and shoulders
  parts.push(sweep(curve([[-5.3, 0.95, 0], [-4.6, 1.1, 0], [-3.6, 1.2, 0], [-2.9, 1.28, 0], [-2.5, 1.4, 0]], 22), (u) => [lerp(0.5, 0.62, u) * Math.min(1, 0.55 + u * 5), lerp(0.66, 0.6, u) * Math.min(1, 0.55 + u * 5)], 20, up));
  B(-5.25, 0.95, 0, 0.42, 0.5, 0.6); B(-2.62, 1.3, 0, 0.6, 0.66, 0.6, 22, 16);
  parts.push(sweep(curve([[-2.7, 1.5, 0], [-2.55, 1.75, 0], [-2.42, 1.95, 0]], 8), (u) => [lerp(0.46, 0.38, u), lerp(0.46, 0.38, u)], 18));
  for (const s of [-1, 1]) { B(-2.68, 1.2, s * 0.47, 0.42, 0.5, 0.3); B(-4.55, 1.0, s * 0.6, 0.74, 0.58, 0.36, 22, 14); B(-3.76, 0.63, s * 0.88, 0.37, 0.125, 0.17); }
  // the head
  const HC = [-2.35, 1.98, 0];
  parts.push(place(blob(30, 22, (d, p) => p.set(d.x * (d.x > 0 ? 0.43 : 0.4), d.y * (d.y > 0 ? 0.35 : 0.37), d.z * 0.4)), HC[0], HC[1], HC[2]));
  B(-1.99, 1.86, 0, 0.25, 0.165, 0.215, 22, 14); B(-2.03, 1.725, 0, 0.2, 0.095, 0.175); B(-1.765, 1.915, 0, 0.045, 0.05, 0.095, 12, 8);
  for (const s of [-1, 1]) { B(-2.17, 1.85, s * 0.27, 0.2, 0.17, 0.15);
    parts.push(sweep(curve([[-1.975, 2.15, s * 0.03], [-1.985, 2.175, s * 0.2], [-2.1, 2.14, s * 0.37]], 8), (u) => 0.05 - 0.015 * u, 8));
    parts.push(place(blob(14, 10, (d, p) => p.set(d.x * 0.055, d.y * 0.17, d.z * 0.135)), -2.52, 2.29, s * 0.28, s * 0.3, 0, 0.25)); }
  // forelegs: the right one stretched out, the left one tucked nearer
  const leg = (s, pts, toe) => { const c = curve(pts, 26), rad = (u) => [lerp(0.25, 0.135, u), lerp(0.28, 0.17, u)]; parts.push(sweep(c, rad, 16, up)); col.chain(c, (u) => lerp(0.26, 0.15, u), 'statue');
    parts.push(place(blob(22, 14, (d, p) => p.set(d.x * 0.25, d.y * (d.y > 0 ? 0.13 : 0.1), d.z * 0.23 * (1 - 0.15 * Math.max(0, -d.x)))), toe + 0.1, 0.63, s * PZ)); col.ball([toe + 0.1, 0.6, s * PZ], 0.2, 'statue');
    for (let i = 0; i < 4; i++) B(toe + 0.31 - Math.abs(i - 1.5) * 0.03, 0.585, s * PZ + (i - 1.5) * 0.105, 0.085, 0.068, 0.056, 12, 8); };
  leg(1, [[-2.62, 1.2, 0.5], [-2.25, 0.8, 0.47], [-1.5, 0.68, PZ], [-0.5, 0.65, PZ], [0.12, 0.64, PZ], [0.4, 0.62, PZ]], 0.4);
  leg(-1, [[-2.62, 1.2, -0.5], [-2.25, 0.8, -0.47], [-1.7, 0.68, -PZ], [-1.2, 0.65, -PZ], [-0.9, 0.63, -PZ]], -0.9);
  parts.push(sweep(curve([[-5.5, 0.85, 0.15], [-5.72, 0.62, 0.55], [-5.3, 0.6, 1.08], [-4.3, 0.6, 1.2], [-3.5, 0.6, 1.12]], 20), (u) => 0.105 - 0.045 * u, 10));
  col.ball(HC, 0.44, 'statue'); col.ball([-2.62, 1.3, 0], 0.62, 'statue'); col.cap([-5.0, 1.0, 0], [-3.0, 1.2, 0], 0.6, 0.62, 'statue');
  for (const g of parts) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 2); }
  grp.add(mesh(pool(merge(parts)), stone, true));
  const gold = Sh.gold = new T.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 0.92, emissive: 0xff9a2a, emissiveIntensity: 0 });
  const band = Sh.band = mesh(new T.TorusGeometry(0.186, 0.034, 14, 40), gold, true); band.rotation.y = PI / 2; band.position.set(-0.05, 0.655, PZ); band.scale.set(1.32, 1.1, 1.9); grp.add(band);
  // the shaft of moonlight in the air (what it falls on is lit by the look's own light, from straight above)
  const beamU = Sh.beamU = { uS: G.uS, uA: { value: 0 }, uT: { value: 0 } };
  const beam = new T.Mesh(new T.CylinderGeometry(0.1, 0.46, 8, 32, 1, true), new T.ShaderMaterial({ uniforms: beamU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false,
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uS, uA, uT; varying vec3 vN, vV; varying float vY; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 3.0); gl_FragColor = vec4(vec3(0.5, 0.62, 1.0) * (f * uA * 0.06 * (0.3 + 0.7 * vY) * uS), 1.0); }' }));
  beam.position.set(0.56, 4.2, PZ + 0.1); beam.rotation.z = 0.08; beam.renderOrder = 6; grp.add(beam); Sh.beam = beam;
  // her eyes: set in the statue's face
  const eyeM = Sh.eyeM = new T.MeshBasicMaterial({ color: 0xffb21e }), slitM = new T.MeshBasicMaterial({ color: 0x050200 }); Sh.eyes = [];
  EYES.forEach((q, i) => { const s = i ? 1 : -1, e = new T.Group(), b0 = new T.Mesh(ball(0.014, 0.05, 0.088, 20, 12), eyeM), slit = new T.Mesh(ball(0.005, 0.047, 0.014, 10, 10), slitM); slit.position.x = 0.012; e.add(b0, slit);
    e.position.set(q[0], q[1], q[2]); e.rotation.set(-s * 0.3, -s * 0.42, 0); grp.add(e); Sh.eyes.push(e); });
  // open: 0..1 her eyes · glow: how lit the band is · light: the moon through the crack · face: how far her eyes light the stone round them
  Sh.set = (open, glow, light, amb, face = open) => {
    for (const e of Sh.eyes) { e.visible = open > 0.01; e.scale.set(1.25, 1.25 * Math.max(0.02, open), 1.25); } eyeM.color.setRGB(1.0, 0.62, 0.1).multiplyScalar((0.6 + 2.6 * open) * G.uS.value * (0.94 + 0.06 * Math.sin(amb * 2.1)));
    gold.emissiveIntensity = glow * 1.6; beamU.uA.value = light; beamU.uT.value = amb; glowU.uGlow.value = face * G.uS.value;
  };
  Sh.home = () => { band.visible = true; band.position.set(-0.05, 0.655, PZ); band.quaternion.set(0, 0, 0, 1); band.rotation.y = PI / 2; band.scale.set(1.32, 1.1, 1.9); beam.visible = true; glowU.uBandG.value = 0; if (Sh.crypt) Sh.crypt(false); };      // as the opening finds it: the band on the paw, and nothing of chapter 2
  return Sh;
}

/* ------------------------------------------------------------------ the title: seven letters cut from gold, with three claw marks through them */
function buildTitle(grp) {
  const Ti = {}, LET = {
    M: [[[0, 0], [0, 1], [0.24, 1], [0.42, 0.5], [0.6, 1], [0.84, 1], [0.84, 0], [0.63, 0], [0.63, 0.6], [0.49, 0.22], [0.35, 0.22], [0.21, 0.6], [0.21, 0]]],
    A: [[[0, 0], [0.29, 1], [0.55, 1], [0.84, 0], [0.61, 0], [0.555, 0.21], [0.285, 0.21], [0.23, 0]], [[0.335, 0.4], [0.42, 0.74], [0.505, 0.4]]],
    N: [[[0, 0], [0, 1], [0.21, 1], [0.54, 0.4], [0.54, 1], [0.75, 1], [0.75, 0], [0.54, 0], [0.21, 0.6], [0.21, 0]]],
    T: [[[0, 1], [0.74, 1], [0.74, 0.79], [0.475, 0.79], [0.475, 0], [0.265, 0], [0.265, 0.79], [0, 0.79]]],
    H: [[[0, 0], [0, 1], [0.21, 1], [0.21, 0.605], [0.52, 0.605], [0.52, 1], [0.73, 1], [0.73, 0], [0.52, 0], [0.52, 0.395], [0.21, 0.395], [0.21, 0]]],
    E: [[[0, 0], [0, 1], [0.64, 1], [0.64, 0.79], [0.21, 0.79], [0.21, 0.6], [0.55, 0.6], [0.55, 0.4], [0.21, 0.4], [0.21, 0.21], [0.64, 0.21], [0.64, 0]]],
    R: [[[0, 0], [0, 1], [0.5, 1], [0.7, 0.86], [0.7, 0.54], [0.56, 0.42], [0.74, 0], [0.5, 0], [0.34, 0.38], [0.21, 0.38], [0.21, 0]], [[0.21, 0.57], [0.21, 0.8], [0.44, 0.8], [0.5, 0.76], [0.5, 0.62], [0.44, 0.57]]],
  }, W = { M: 0.84, A: 0.84, N: 0.75, T: 0.74, H: 0.73, E: 0.64, R: 0.74 }, word = 'MANTHER', gap = 0.085, shear = 0.17; Ti.LET = LET; Ti.LW = W;
  let total = -gap; for (const ch of word) total += W[ch] + gap;
  const geos = []; let x = -total / 2;
  for (const ch of word) {
    const [outer, hole] = LET[ch], sh = new T.Shape(outer.map(([a, b]) => new V2(a, b))); if (hole) sh.holes.push(new T.Path(hole.map(([a, b]) => new V2(a, b))));
    const g = new T.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelSegments: 2, curveSegments: 4 });
    g.translate(x, -0.5, -0.12); const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = sat(y + 0.5), fr = p.getZ(i) > 0.1 ? 1 : 0.55; p.setX(i, p.getX(i) + y * shear); c[i * 3] = lerp(0.78, 1.0, u) * fr; c[i * 3 + 1] = lerp(0.36, 0.84, u * u) * fr; c[i * 3 + 2] = lerp(0.06, 0.42, u * u * u) * fr; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); geos.push(g); x += W[ch] + gap;
  }
  const cutU = Ti.cutU = { uCut: { value: 0 }, uHot: { value: 0 } };
  const gold = Ti.gold = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.34, metalness: 0.9, normalMap: TX.plate, normalScale: new V2(0.5, 0.5), side: T.DoubleSide });
  gold.onBeforeCompile = (sh) => {
    sh.uniforms.uCut = cutU.uCut; sh.uniforms.uHot = cutU.uHot;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvOp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vOp; uniform float uCut, uHot;
      float clawD(vec2 p){ vec2 dir = vec2(-0.82, -0.573), nor = vec2(0.573, -0.82); float s = dot(p - vec2(0.15, 0.0), dir), q = dot(p - vec2(0.15, 0.0), nor), d = 1e3;      // three strokes, upper right to lower left
        for (int i = 0; i < 3; i++) { float fi = float(i) - 1.0, len = 1.25 - abs(fi) * 0.16, ss = s + fi * 0.1, w = 0.034 * uCut * pow(max(0.0, 1.0 - (ss * ss) / (len * len)), 0.6);
          d = min(d, abs(q - fi * 0.19 - 0.02 * sin(ss * 3.0 + fi)) - w); }
        return d; }`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n\tfloat cd = clawD(vOp.xy); if (uCut > 0.0 && cd < 0.0) discard;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vec3(1.0, 0.42, 0.08) * (uHot * 3.0 * (1.0 - smoothstep(0.0, 0.05, cd)));');
  };
  const word3 = Ti.word = mesh(merge(geos), gold, false); grp.add(word3);
  const back = new T.Mesh(new T.PlaneGeometry(60, 30), new T.MeshBasicMaterial({ color: 0x030103 })); back.position.z = -9; grp.add(back);
  // a: how far the word has arrived (0..1) · cut: how far the claws have opened it · hot: how the cut edges glow
  Ti.set = (a, cut, hot, amb) => { const e = EASE.out(sat(a)); word3.visible = a > 0.001; word3.scale.setScalar(lerp(1.6, 1, e)); cutU.uCut.value = cut; cutU.uHot.value = hot; };
  return Ti;
}
