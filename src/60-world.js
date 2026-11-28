/* ------------------------------------------------------------------ the world round every place: sky, sun or moon, haze, the far dunes; and the looks (times of day) the film moves between */
const SUN = new V3(0, 1, 0), HAZE = new T.Color(1, 1, 1);                             // to the light, and the colour of distance: shared by every shader that needs them
const STAR = new V3(-0.30, 0.60, -0.74).normalize();                                 // where the violet star hangs
const LOOKS = {
  night:   { zen: [0.005, 0.011, 0.038], hor: [0.028, 0.048, 0.11], haze: [0.03, 0.045, 0.095], sunC: [0.42, 0.52, 0.8], disc: 1, dir: [0.5, 0.6, 0.62], lc: 0x9fb6ff, li: 1.5, hs: 0x2a3a66, hg: 0x15110e, hi: 1.0, fc: 0x6f86c8, fi: 0.4,
             fog: 0.0035, stars: 1, starI: 1, exp: 1.3, tint: [0.9, 0.97, 1.12], sat: 0.95, bg: 1, vig: 0.42, gnd: [0.02, 0.025, 0.045] },
  morning: { zen: [0.09, 0.27, 0.74], hor: [0.5, 0.7, 0.98], haze: [0.96, 0.83, 0.66], sunC: [2.6, 2.3, 1.9], disc: 1, dir: [0.42, 0.74, 0.52], lc: 0xfff0d8, li: 5.0, hs: 0xbcd6ff, hg: 0xc8a070, hi: 0.95, fc: 0xcfe0ff, fi: 0.7,
             fog: 0.0032, stars: 0, starI: 0, exp: 1.0, tint: [1.02, 1.0, 0.96], sat: 1.14, bg: 1, vig: 0.6, gnd: [0.62, 0.48, 0.32] },
  sunset:  { zen: [0.13, 0.25, 0.58], hor: [0.52, 0.50, 0.66], haze: [1.08, 0.66, 0.45], sunC: [2.4, 1.5, 0.8], disc: 1, dir: [-0.62, 0.50, -0.60], lc: 0xffc48a, li: 5.4, hs: 0x9fb2ee, hg: 0xa8683c, hi: 0.8, fc: 0xb4c0ff, fi: 1.25,
             fog: 0.008, stars: 0, starI: 0.5, exp: 1.0, tint: [1, 1, 1], sat: 1.1, bg: 1, vig: 0.52, gnd: [0.62, 0.42, 0.28] },
  dusk:    { zen: [0.035, 0.06, 0.2], hor: [0.5, 0.3, 0.34], haze: [0.9, 0.42, 0.26], sunC: [2.0, 0.9, 0.4], disc: 1, dir: [-0.80, 0.13, -0.58], lc: 0xff9a5c, li: 3.4, hs: 0x5d6fc0, hg: 0x70402c, hi: 0.85, fc: 0x8f9cf0, fi: 1.1,
             fog: 0.006, stars: 0.55, starI: 1, exp: 1.12, tint: [1.02, 0.98, 1.04], sat: 1.08, bg: 1, vig: 0.5, gnd: [0.3, 0.2, 0.18] },
  dusk0:   null,                                                                     // dusk before the stars are out: filled in below
  moon:    { zen: [0.006, 0.013, 0.045], hor: [0.03, 0.052, 0.12], haze: [0.035, 0.05, 0.1], sunC: [0.42, 0.52, 0.8], disc: 1, dir: [-0.45, 0.62, 0.64], lc: 0xa8bcff, li: 2.5, hs: 0x3c4f8c, hg: 0x241e1a, hi: 1.5, fc: 0x93a6e6, fi: 1.7,
             fog: 0.0035, stars: 1, starI: 1, exp: 1.5, tint: [0.92, 0.97, 1.1], sat: 1.0, bg: 1, vig: 0.44, gnd: [0.02, 0.025, 0.045] },
  shrine:  { zen: [0.012, 0.016, 0.035], hor: [0.02, 0.025, 0.05], haze: [0.004, 0.005, 0.01], sunC: [0, 0, 0], disc: 0, dir: [0.14, 0.98, 0.1], lc: 0xd0dcff, li: 3.6, hs: 0x1c2444, hg: 0x0a0806, hi: 0.12, fc: 0x40508a, fi: 0.06,
             fog: 0.05, stars: 0, starI: 0, exp: 1.2, tint: [0.95, 0.98, 1.06], sat: 1.05, bg: 0, vig: 0.3, gnd: [0.01, 0.01, 0.02] },
  title:   { zen: [0.03, 0.02, 0.08], hor: [0.9, 0.55, 0.3], haze: [2.4, 1.6, 0.8], sunC: [0, 0, 0], disc: 0, dir: [-0.42, 0.62, 0.66], lc: 0xffe2b0, li: 4.6, hs: 0x4a4070, hg: 0x140a08, hi: 0.5, fc: 0x8a5cff, fi: 2.6, fd: [0.8, 0.3, -0.52],
             fog: 0.0, stars: 0, starI: 0, exp: 1.0, tint: [1, 1, 1], sat: 1.12, bg: 0, vig: 0.34, gnd: [0.05, 0.02, 0.02] },
};
LOOKS.dusk0 = Object.assign({}, LOOKS.dusk, { stars: 0, starI: 0.25 });
function buildWorld(scene, hdr) {
  const S = G.uS.value, W = { look: {}, name: '' };
  const U = { uSun: { value: SUN }, uS: G.uS, uZen: { value: new T.Color() }, uHor: { value: new T.Color() }, uHaze: { value: HAZE }, uGnd: { value: new T.Color() }, uSunC: { value: new T.Color() }, uDisc: { value: 1 },
    uStars: { value: 0 }, uStar: { value: STAR }, uStarI: { value: 0 }, uT: { value: 0 }, uBg: { value: 1 }, uTail: { value: 0 } };
  const skyFS = `uniform vec3 uSun, uZen, uHor, uHaze, uGnd, uSunC, uStar; uniform float uS, uDisc, uStars, uStarI, uT, uBg, uTail; varying vec3 vD;
    float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    void main(){ vec3 d = normalize(vD); float h = d.y, up = clamp(h, 0.0, 1.0), sd = max(dot(d, uSun), 0.0);
      vec3 c = mix(uHor, uZen, pow(up, 0.55));
      c = mix(c, uHaze, pow(1.0 - up, 7.0));
      c += uSunC * (pow(sd, 5.0) * 0.3 + pow(sd, 60.0) * 0.6 + smoothstep(0.99925, 0.9997, sd) * uDisc * 29.0);
      if (uStars > 0.0 && h > -0.02) {                                              // stars: one, sometimes, in each cell of a grid laid through the sky
        vec3 p = d * 190.0, ip = floor(p), fp = fract(p) - 0.5; float n = h31(ip), on = step(0.9925, n), r = length(fp + (vec3(h31(ip + 7.0), h31(ip + 13.0), h31(ip + 19.0)) - 0.5) * 0.5);
        float tw = 0.72 + 0.28 * sin(uT * (1.5 + 5.0 * fract(n * 91.7)) + n * 50.0), mag = 0.25 + 2.6 * pow(fract(n * 331.3), 3.0);
        c += mix(vec3(0.75, 0.85, 1.25), vec3(1.25, 1.05, 0.8), fract(n * 57.1)) * (on * (1.0 - smoothstep(0.03, 0.2, r)) * tw * mag * uStars * smoothstep(-0.02, 0.22, h));
      }
      float vs = max(dot(d, uStar), 0.0);                                           // the violet one: a hard point, a glow, and a breath
      c += vec3(0.62, 0.3, 1.0) * uStarI * (smoothstep(0.999965, 0.99999, vs) * 60.0 + pow(vs, 4000.0) * 4.0 + pow(vs, 300.0) * 0.16) * (0.9 + 0.1 * sin(uT * 1.7));
      if (uTail > 0.0 && vs > 0.9) {                                                // and, once it is on its way down, a tail: up and away from where it is heading
        vec3 tu = normalize(vec3(0.42, 1.0, 0.1) - uStar * dot(vec3(0.42, 1.0, 0.1), uStar)), q = d - uStar * vs; float a = dot(q, tu), b = length(q - tu * a), len = 0.15 * uTail, al = clamp(a / len, 0.0, 1.0), w = mix(0.0012, 0.011, al);
        c += vec3(0.62, 0.34, 1.0) * uStarI * (step(0.0, a) * pow(1.0 - al, 1.5) * exp(-b * b / (w * w)) * 3.0 * (0.85 + 0.15 * sin(uT * 2.3 + a * 300.0)));
      }
      if (h < 0.0) c = mix(uHaze, uGnd, clamp(-h * 2.5 - 0.1, 0.0, 1.0));
      gl_FragColor = vec4(c * uS * uBg, 1.0); }`;
  const skyVS = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const sky = new T.Mesh(new T.SphereGeometry(520, 40, 20), new T.ShaderMaterial({ uniforms: U, vertexShader: skyVS, fragmentShader: skyFS, side: T.BackSide, depthWrite: false, fog: false }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  /* ---- what fur, gold and armour reflect: each look's own sky, without its sun, made once ---- */
  const envs = {}, eU = {}; for (const k in U) eU[k] = { value: U[k].value && U[k].value.clone ? U[k].value.clone() : U[k].value }; eU.uS = { value: 1 }; eU.uBg = { value: 1 }; eU.uDisc = { value: 0 };
  const es = new T.Scene(), eFloor = new T.Mesh(new T.CircleGeometry(49, 32).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0 })); eFloor.position.y = -1.2;
  es.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({ uniforms: eU, vertexShader: skyVS, fragmentShader: skyFS, side: T.BackSide })), eFloor);
  W.prepare = (names) => {
    if (!hdr) return; const pm = new T.PMREMGenerator(G.renderer);
    for (const n of names) { if (envs[n]) continue; const L = LOOKS[n]; eU.uZen.value.setRGB(...L.zen); eU.uHor.value.setRGB(...L.hor); eU.uHaze.value.setRGB(...L.haze); eU.uGnd.value.setRGB(...L.gnd); eU.uSunC.value.setRGB(...L.sunC); eU.uSun.value.set(...L.dir).normalize(); eU.uStars.value = 0; eU.uStarI.value = 0;
      eFloor.material.color.setRGB(...L.gnd); envs[n] = pm.fromScene(es, 0.02, 0.1, 100).texture; }
    pm.dispose();
  };
  W.env = (n) => envs[n];      /* (one of those skies, for a material that is to reflect a sky other than the one it stands under: the studio's gold) */
  /* ---- far dunes: a ring of silhouettes in the haze ---- */
  { const n = 220, pos = [], idx = [], R = 330;
    for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a), k = i % n;
      const hgt = 10 + 62 * Math.pow(vnp(k * 16 / n, 3, 16) * 0.6 + vnp(k * 48 / n, 5, 48) * 0.3 + vnp(k * 180 / n, 7, 180) * 0.1, 1.6);
      pos.push(c * R, -6, s * R, c * R, hgt, s * R); if (i < n) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = W.hills = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uS: G.uS, uHaze: { value: HAZE } }, side: T.DoubleSide, fog: false,
      vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uHaze; uniform float uS; varying float vY; void main(){ vec3 c = mix(uHaze * vec3(0.86, 0.84, 0.9), uHaze * vec3(0.4, 0.4, 0.56), smoothstep(-2.0, 60.0, vY)); gl_FragColor = vec4(c * uS, 1.0); }' }));
    m.frustumCulled = false; m.renderOrder = -9; scene.add(m); }
  /* ---- light ---- */
  const sun = G.sun = new T.DirectionalLight(0xffffff, 1); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.014;
  const fill = new T.DirectionalLight(0xffffff, 1); scene.add(fill);                  // from where the camera stands: faces are never black
  const hemi = new T.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
  scene.fog = new T.FogExp2(0, 0.004);
  const ca = new T.Color(), cb = new T.Color(), shC = new V3(0, 1, 0); let shR = 8, shKey = '';
  const mixC = (out, a, b, f) => (Array.isArray(a) ? out.setRGB(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)) : out.copy(ca.set(a)).lerp(cb.set(b), f));
  // the light of look a, or part way to look b
  W.apply = (an, bn, f) => {
    const A = LOOKS[an], B = LOOKS[bn || an]; f = bn ? f : 0; const L = W.look, mx = (k) => lerp(A[k], B[k], f);
    mixC(U.uZen.value, A.zen, B.zen, f); mixC(U.uHor.value, A.hor, B.hor, f); mixC(HAZE, A.haze, B.haze, f); mixC(U.uGnd.value, A.gnd, B.gnd, f); mixC(U.uSunC.value, A.sunC, B.sunC, f);
    SUN.set(lerp(A.dir[0], B.dir[0], f), lerp(A.dir[1], B.dir[1], f), lerp(A.dir[2], B.dir[2], f)).normalize();
    U.uDisc.value = mx('disc'); U.uStars.value = mx('stars'); U.uStarI.value = mx('starI'); U.uBg.value = mx('bg'); U.uTail.value = lerp(A.tail || 0, B.tail || 0, f); W.hills.visible = U.uBg.value > 0.02;
    mixC(sun.color, A.lc, B.lc, f); sun.intensity = mx('li'); mixC(hemi.color, A.hs, B.hs, f); mixC(hemi.groundColor, A.hg, B.hg, f); hemi.intensity = mx('hi') * (hdr ? 1 : 2.3); mixC(fill.color, A.fc, B.fc, f); fill.intensity = mx('fi');
    scene.fog.color.copy(HAZE).multiplyScalar(S * U.uBg.value); scene.fog.density = mx('fog');
    L.exp = mx('exp'); L.sat = mx('sat'); L.vig = mx('vig'); L.fd = (f > 0.5 ? B : A).fd; L.tint = [lerp(A.tint[0], B.tint[0], f), lerp(A.tint[1], B.tint[1], f), lerp(A.tint[2], B.tint[2], f)];
    const en = f > 0.5 ? bn : an, ek = LOOKS[en].env || en; if (hdr && envs[ek] && scene.environment !== envs[ek]) scene.environment = envs[ek];      /* (env: a look that differs from another only in its lights can name that one, and share the sky it has had made) */
    W.name = en; W.shadow(shC.x, shC.y, shC.z, shR);
  };
  // keep the shadows sharp round one spot: the light's box is r across, centred there
  W.shadow = (x, y, z, r) => {
    const key = [x, y, z, r, SUN.x.toFixed(4), SUN.y.toFixed(4), SUN.z.toFixed(4)].join(); if (key === shKey) return; shKey = key; shC.set(x, y, z); shR = r;
    sun.target.position.copy(shC); sun.position.copy(shC).addScaledVector(SUN, 60); const c = sun.shadow.camera; c.left = -r; c.right = r; c.bottom = -r; c.top = r; c.near = 1; c.far = 130; c.updateProjectionMatrix(); sun.target.updateMatrixWorld();
  };
  W.update = (camera, amb, tg) => { sky.position.copy(camera.position); U.uT.value = amb; if (W.look.fd) fill.position.set(W.look.fd[0], W.look.fd[1], W.look.fd[2]); else { fill.position.copy(camera.position).sub(tg).normalize(); fill.position.y = Math.max(fill.position.y, 0.35); } };
  W.sun = sun; W.fill = fill; W.hemi = hemi; W.skyU = U;
  return W;
}

/* ------------------------------------------------------------------ things in the air: dust and sparks (soft dots), and leaves (which turn as they fall). All a function of time, so they scrub both ways */
function dots(list, glow, uT) {
  let N = 0; for (const o of list) N += o.n;
  const aO = new Float32Array(N * 4), aV = new Float32Array(N * 4), aP = new Float32Array(N * 4), aC = new Float32Array(N * 4), r = rng(glow ? 5 : 9), d = new V3(), q = new V3(); let k = 0;
  for (const o of list) for (let i = 0; i < o.n; i++, k++) {
    do { q.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); } while (q.lengthSq() > 1 || q.lengthSq() < 1e-3); q.normalize();
    if (o.flat !== undefined) { q.y = Math.abs(q.y) * o.flat; q.normalize(); }
    d.set(o.dir[0], o.dir[1], o.dir[2]).multiplyScalar(1 - o.cone).addScaledVector(q, o.cone); if (d.lengthSq() < 1e-6) d.copy(q); d.normalize().multiplyScalar(lerp(o.v[0], o.v[1], r()));
    const j = o.jit || 0, s = 0.7 + r() * 0.6, c = 0.8 + r() * 0.4, life = lerp(o.life[0], o.life[1], r());
    aO.set([o.at[0] + (r() - 0.5) * 2 * j, o.at[1] + (r() - 0.5) * 2 * j * (o.jy === undefined ? 1 : o.jy), o.at[2] + (r() - 0.5) * 2 * j, o.t + r() * (o.dt || 0)], k * 4);
    aV.set([d.x, d.y, d.z, life], k * 4); aP.set([o.size[0] * s, o.size[1] * s, o.g || 0, o.drag || 0.5], k * 4); aC.set([o.col[0] * c, o.col[1] * c, o.col[2] * c, o.a === undefined ? 1 : o.a], k * 4);
  }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aO', new T.InstancedBufferAttribute(aO, 4)); g.setAttribute('aV', new T.InstancedBufferAttribute(aV, 4)); g.setAttribute('aP', new T.InstancedBufferAttribute(aP, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(aC, 4)); g.instanceCount = N;
  const m = new T.ShaderMaterial({ uniforms: { uT, uS: G.uS, uStretch: { value: glow ? 0.03 : 0 }, uFloor: { value: 0.015 }, uLit: { value: new V3(1, 1, 1) } }, transparent: true, depthWrite: false, blending: glow ? T.AdditiveBlending : T.NormalBlending, fog: false,
    vertexShader: `attribute vec4 aO, aV, aP, aC; uniform float uT, uStretch, uFloor; varying vec2 vUv; varying vec4 vC; varying float vU;
      void main(){ float age = uT - aO.w, u = age / max(aV.w, 1e-3); vUv = position.xy; vC = aC; vU = clamp(u, 0.0, 1.0);
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float k = max(aP.w, 1e-3), e = exp(-k * age), s = (1.0 - e) / k;
        vec3 c = aO.xyz + aV.xyz * s; c.y -= 0.5 * aP.z * age * age; c.y = max(c.y, uFloor);
        vec3 vel = aV.xyz * e; vel.y -= aP.z * age;
        vec4 mv = viewMatrix * vec4(c, 1.0); vec2 vv = (viewMatrix * vec4(vel, 0.0)).xy; float sp = length(vv); vec2 dir = sp > 1e-4 ? vv / sp : vec2(0.0, 1.0);
        float size = mix(aP.x, aP.y, sqrt(vU));
        mv.xy += dir * (position.y * (size + sp * uStretch)) + vec2(-dir.y, dir.x) * (position.x * size);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: glow
      ? 'varying vec2 vUv; varying vec4 vC; varying float vU; uniform float uS; void main(){ float a = max(1.0 - length(vUv), 0.0); a *= a; float f = 1.0 - vU; gl_FragColor = vec4(vC.rgb * (a * f * f * vC.a * uS), 1.0); }'
      : 'varying vec2 vUv; varying vec4 vC; varying float vU; uniform float uS; uniform vec3 uLit; void main(){ float a = 1.0 - smoothstep(0.15, 1.0, length(vUv)); float f = smoothstep(0.0, 0.12, vU) * (1.0 - vU); gl_FragColor = vec4(vC.rgb * uLit * uS, a * f * vC.a); }' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = glow ? 7 : 5; o.userData.n = N; return o;
}
// leaves knocked loose: each { n, at, jit, t, dt, v: [lo, hi], up, life, size, col }; they are thrown, slow, then rock down
function leaves(list, uT) {
  let N = 0; for (const o of list) N += o.n;
  const aO = new Float32Array(N * 4), aV = new Float32Array(N * 4), aP = new Float32Array(N * 4), aC = new Float32Array(N * 4), r = rng(31); let k = 0;
  for (const o of list) for (let i = 0; i < o.n; i++, k++) { const a = r() * TAU, v = lerp(o.v[0], o.v[1], r()), c = 0.75 + r() * 0.5, j = o.jit || 0.4;
    aO.set([o.at[0] + (r() - 0.5) * 2 * j, o.at[1] + (r() - 0.5) * 2 * j * 0.6, o.at[2] + (r() - 0.5) * 2 * j, o.t + r() * (o.dt || 0)], k * 4);
    aV.set([Math.cos(a) * v, (o.up || 0) + (r() - 0.3) * v, Math.sin(a) * v, lerp(o.life[0], o.life[1], r())], k * 4);
    aP.set([o.size * (0.7 + r() * 0.6), r() * TAU, 2 + r() * 3, 0.5 + r()], k * 4); aC.set([o.col[0] * c, o.col[1] * (0.85 + r() * 0.3), o.col[2] * c, r()], k * 4); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aO', new T.InstancedBufferAttribute(aO, 4)); g.setAttribute('aV', new T.InstancedBufferAttribute(aV, 4)); g.setAttribute('aP', new T.InstancedBufferAttribute(aP, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(aC, 4)); g.instanceCount = N;
  const m = new T.ShaderMaterial({ uniforms: { uT, uS: G.uS, uSun: { value: SUN }, uLit: { value: new V3(1, 1, 1) } }, side: T.DoubleSide, fog: false,
    vertexShader: `attribute vec4 aO, aV, aP, aC; uniform float uT; uniform vec3 uSun; varying vec2 vUv; varying vec3 vC; varying float vL;
      void main(){ float age = uT - aO.w, u = age / max(aV.w, 1e-3); vUv = position.xy; vC = aC.rgb;
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float e = exp(-2.2 * age), s = (1.0 - e) / 2.2, fall = 1.35 + 0.8 * aC.a;                       // thrown, then the air has it
        vec3 c = aO.xyz + aV.xyz * s; c.y -= fall * max(age - 0.25, 0.0) + 0.12 * sin(age * aP.z + aP.y);
        c.x += 0.22 * sin(age * aP.z * 0.5 + aP.y) * (1.0 - e); c.z += 0.22 * cos(age * aP.z * 0.43 + aP.y * 1.7) * (1.0 - e);
        float rest = step(c.y, 0.02); c.y = max(c.y, 0.02 + 0.01 * aC.a);
        float a1 = mix(aP.y + age * aP.z, aP.y, rest), a2 = mix(age * aP.w * 3.0 + aP.y * 2.0, 0.06, rest);          // it spins while it falls and lies flat when it lands
        vec3 ax = vec3(cos(a1), 0.0, sin(a1)), ay = vec3(-sin(a1) * cos(a2), sin(a2), cos(a1) * cos(a2)), nn = cross(ax, ay);
        float grow = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.9, 1.0, u));
        vec3 w = c + (ax * position.x * 0.8 + ay * position.y) * aP.x * grow; vL = 0.45 + 0.55 * abs(dot(nn, uSun));
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: 'varying vec2 vUv; varying vec3 vC; varying float vL; uniform float uS; uniform vec3 uLit; void main(){ vec2 p = vUv; if (length(p - vec2(0.62, 0.0)) > 1.18 || length(p + vec2(0.62, 0.0)) > 1.18) discard; float rib = 1.0 - 0.25 * smoothstep(0.06, 0.0, abs(p.x)); gl_FragColor = vec4(vC * uLit * (vL * rib * uS), 1.0); }' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.userData.n = N; return o;
}
