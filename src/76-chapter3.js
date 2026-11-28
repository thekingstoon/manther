/* ------------------------------------------------------------------ chapter 3: Claws. Beats 14 to 17: the walk home at dawn, the oasis sees a panther, one night outside the trees, and the rock.
   Sequences: home (the dunes), figs (the first tree), panther (Nana's deck and the bridge), onenight (the ground under it), rock (night). */
LOOKS.dawn = { zen: [0.1, 0.19, 0.5], hor: [0.86, 0.6, 0.5], haze: [1.0, 0.66, 0.5], sunC: [2.6, 1.5, 0.8], disc: 1, dir: [0.73, 0.2, 0.635], lc: 0xffc694, li: 4.6, hs: 0x9fb0e6, hg: 0xb07c58, hi: 1.05, fc: 0xffd8c0, fi: 1.25,
  fog: 0.0045, stars: 0.12, starI: 0.7, exp: 1.08, tint: [1.03, 0.99, 0.98], sat: 1.1, bg: 1, vig: 0.5, gnd: [0.5, 0.36, 0.3] };      /* the sun just up, low and warm, on the side the oasis is */
LOOKS.moonRock = Object.assign({}, LOOKS.moon, { fi: 2.5, hi: 1.75, vig: 0.4 });                    /* night at the last rock: moon, and enough thrown back by the sand to see a black face by */
LOOKS.moonTail = Object.assign({}, LOOKS.moonRock, { tail: 1 });                           /* the same night, a night later: the violet star has grown a tail */

function buildChapter3(ctx) {
  const { oasis, PL, cast } = ctx, HP = PI / 2, O = oasis, { A, B, C } = VIL;
  const HANGM = { hL: [0.06, -0.67, -0.335], hR: [0.06, -0.67, 0.335] }, HIPM = { hL: Sp('p', 0.01, 0.07, -0.315), hR: Sp('p', 0.01, 0.07, 0.315), eL: [-0.5, 0, -1], eR: [-0.5, 0, 1], gL: 1, gR: 1 };
  const SP = { fx: 'spirit' }, _v = new V3(), _w = new V3(), _q = new Q4();
  const group = (...things) => { const g = new T.Group(); if (things.length) g.add(...things); PL.oasis.add(g); g.visible = false; return g; };
  const inHand = (obj, R, bone, x, y, z) => { obj.position.set(x, y, z).applyMatrix4(R.b[bone].matrixWorld).multiplyScalar(R.k); };
  const glowT = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, { clamp: true });
  const halo = (size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.scale.setScalar(size); s.renderOrder = 8; return s; };
  /* the sun-fig, as in chapter 2: gold, and lit from inside */
  const figM = new T.MeshStandardMaterial({ color: 0xffc64a, roughness: 0.45, emissive: 0xffa21e, emissiveIntensity: 2.0 });
  const mkFig = () => { const g = new T.Group(), h = halo(0.3); g.add(mesh(place(blob(14, 10, (d, p) => p.set(d.x * 0.036, d.y * (d.y > 0 ? 0.05 : 0.04), d.z * 0.036)), 0, 0, 0), figM, true), h); g.halo = h; return g; };
  const figGlow = (f, k) => { f.halo.material.color.setRGB(1, 0.66, 0.22).multiplyScalar(k * G.uS.value); };
  /* the band on his arm: it glows when she speaks. Called by every sequence of this chapter, every frame */
  const gold = () => cast.manny.mats.gold, band = (more = 0) => { const g = gold(); g.emissive.setHex(0xff9a2a); g.emissiveIntensity = 0.3 + 2.4 * G.onyx + more; };
  const day = () => { M.lamp.emissiveIntensity = 0.25; O.vineTo(); }, night = () => { M.lamp.emissiveIntensity = 2.6; O.vineTo(); };
  const sand = (list, uT, lit) => { const d = dots(list, false, uT); d.material.uniforms.uLit.value.set(lit[0], lit[1], lit[2]); return d; };
  /* a lot of small round things in one mesh: n copies of a shape, each put where it is wanted every frame (a merged geometry, rewritten; T.InstancedMesh would do as well). set(i, x, y, z, size); tint(i, r, g, b); done() when all are placed. at(i, emit) tells the audit where one is (r0: the radius of the shape at size 1) */
  const batch = (n, unit, mat, r0 = 1) => { const P4 = new Float32Array(n * 4), A = unit.attributes.position.array, N = unit.attributes.normal.array, V = unit.attributes.position.count, ui = unit.index.array, pos = new Float32Array(n * V * 3), nor = new Float32Array(n * V * 3), col = new Float32Array(n * V * 3).fill(1), idx = new Uint16Array(n * ui.length);
    for (let i = 0; i < n; i++) { nor.set(N, i * V * 3); for (let k = 0; k < ui.length; k++) idx[i * ui.length + k] = ui[k] + i * V; }
    const g = new T.BufferGeometry(), aP = new T.BufferAttribute(pos, 3), aC = new T.BufferAttribute(col, 3); g.setAttribute('position', aP); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', aC); g.setIndex(new T.BufferAttribute(idx, 1));
    const o = mesh(g, mat, true); o.frustumCulled = false;
    return { mesh: o, n, at(i, emit) { const j = i * 4; if (P4[j + 1] > -40 && P4[j + 3] > 0) emit(P4[j], P4[j + 1], P4[j + 2], P4[j + 3] * r0); }, set(i, x, y, z, sc = 1) { P4[i * 4] = x; P4[i * 4 + 1] = y; P4[i * 4 + 2] = z; P4[i * 4 + 3] = sc; let b = i * V * 3; for (let k = 0; k < V * 3; k += 3, b += 3) { pos[b] = x + A[k] * sc; pos[b + 1] = y + A[k + 1] * sc; pos[b + 2] = z + A[k + 2] * sc; } },
      tint(i, r, gg, bb) { let b = i * V * 3; for (let k = 0; k < V; k++, b += 3) { col[b] = r; col[b + 1] = gg; col[b + 2] = bb; } aC.needsUpdate = true; }, done() { aP.needsUpdate = true; } }; };
  const birds = (t0, t1, every = 0.7) => { const L = []; for (let i = 0, t = t0; t < t1; i++, t += every + (i * 37 % 10) * 0.05) L.push([t, (k, at) => k.chirp(at, 2300 + (i * 733 % 1900), 2 + (i % 3), 0.3 + (i % 4) * 0.1)]); return L; };

  const DX = 0.2456, DZ = 0.9694, yD = dirYaw(DX, DZ), rt = rightOf(yD);                /* the way home from the Ring, and which side is their right */

  /* ---- what this chapter adds to the oasis: the first fig tree (a small one, at the edge of the sand), with a low branch of figs; and the last rock before the sand.
     They are shown only in this chapter's sequences (`also: [SET3]`): nothing made before it has them in its pictures. ---- */
  const SET3 = group(), FT = [-7.3, -25.4], RK = [-2.6, 0, -29.0], RKTOP = 0.9, RKD = [-0.376, 0, -0.927], RKYAW = 1.956, rnd = rng(303);      /* RKD: the way the rock's long side runs, which is the way he sits facing: out over the sand, at the star */
  const figGeo = blob(12, 9, (d, p) => p.set(d.x * 0.03, d.y * (d.y > 0 ? 0.043 : 0.034), d.z * 0.03)), fruitM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const BF = [];                                                                       /* where each fig hangs under the low branch */
  { const bark = [], leaf = [], P = (a, y, b) => new V3(FT[0] + a, y, FT[1] + b), along = (k, y, side = 0) => P(-DX * k + rt[0] * side, y, -DZ * k + rt[2] * side);
    const limb = (pts, r0, r1, seg = 8, n = 14) => { const c = curve(pts, n); bark.push(sweep(c, (u) => lerp(r0, r1, Math.pow(u, 0.8)), seg)); return c; };
    const clump = (q, r, sq = 0.72) => { const k = rnd() * 50, g = blob(18, 12, (d, pp) => { const n = 0.66 + 0.5 * vn3(d.x * 2.2 + k, d.y * 2.2, d.z * 2.2) + 0.3 * vn3(d.x * 5.5 + k, d.y * 5.5, d.z * 5.5); pp.set(d.x * r * n, d.y * r * sq * n, d.z * r * n); });
      const a = g.attributes, c = new Float32Array(a.position.count * 3), sc = 0.8 + rnd() * 0.4;
      for (let i = 0; i < a.position.count; i++) { const px = a.position.getX(i), py = a.position.getY(i), pz = a.position.getZ(i), up = py / (r * sq), tt = (0.62 + 0.5 * sat(up * 0.5 + 0.5)) * (0.84 + 0.44 * vn3(px * 1.7 + k, py * 1.7, pz * 1.7)), w = vn3(px * 0.9 + k * 2, py * 0.9, pz * 0.9); c[i * 3] = lerp(0.34, 0.6, w) * tt * sc; c[i * 3 + 1] = lerp(0.74, 0.95, w) * tt * sc; c[i * 3 + 2] = lerp(0.2, 0.25, w) * tt * sc; }
      g.setAttribute('color', new T.BufferAttribute(c, 3)); const u = a.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r * 1.9, u.getY(i) * r * 1.05); leaf.push(place(g, q.x, q.y, q.z, 0, rnd() * TAU, 0)); };
    bark.push(sweep(curve([P(0, -0.2, 0), P(0.06, 0.8, 0.04), P(-0.05, 1.7, -0.03), P(0.12, 2.5, 0.1)], 16), (u) => lerp(0.15, 0.07, Math.pow(u, 0.7)) + 0.12 * Math.pow(Math.max(0, 1 - u / 0.12), 2), 10));
    const low = limb([P(0.02, 1.36, 0.02), along(0.4, 1.46, 0.03), along(0.8, 1.42, -0.02), along(1.2, 1.32, 0.04)], 0.06, 0.022);      /* the low branch: out towards whoever comes in from the sand, at the height of his shoulders */
    limb([P(0.02, 1.9, 0), P(0.5, 2.4, -0.4), P(0.95, 2.7, -0.7)], 0.055, 0.02); limb([P(-0.02, 2.1, 0.02), P(-0.5, 2.6, 0.35), P(-0.9, 2.95, 0.6)], 0.055, 0.02); limb([P(0.1, 2.4, 0.1), P(0.2, 3.0, 0.5), P(0.1, 3.4, 0.9)], 0.05, 0.02);
    for (const [a, y, b, r] of [[0.1, 3.15, 0.15, 0.85], [0.95, 2.95, -0.75, 0.62], [-0.95, 3.2, 0.65, 0.66], [0.1, 3.6, 0.95, 0.55], [-0.3, 2.75, -0.5, 0.5]]) clump(P(a, y, b), r);
    clump(along(0.42, 1.64, 0.05), 0.2, 0.6);
    for (let i = 0; i < 14; i++) { const u = 0.4 + 0.6 * ((i + 0.5) / 14), q = low[Math.round(u * 14)], sd = (i % 3 - 1) * 0.045 + (rnd() - 0.5) * 0.02; BF.push(new V3(q.x + rt[0] * sd, q.y - 0.085 - (i % 2) * 0.035 - rnd() * 0.02, q.z + rt[2] * sd)); }
    BF.reverse();                                                                     /* (the ones at its end first: those are the ones he takes) */
    for (const g of bark) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 3); }
    SET3.add(mesh(merge(bark), M.bark, true), mesh(merge(leaf), M.leaf, true));
    /* the rock: long and low, flat enough on top to sit on and to lie on */
    const rock = blob(26, 18, (d, pp) => { const n = 0.86 + 0.22 * vn3(d.x * 1.7 + 4, d.y * 1.7, d.z * 1.7) + 0.08 * vn3(d.x * 5 + 2, d.y * 5, d.z * 5), top = d.y > 0 ? Math.min(1, 0.62 / Math.max(d.y, 0.62)) : 1; pp.set(d.x * 1.25 * n, Math.max(d.y, -0.3) * 1.05 * n * top * (d.y > 0 ? 0.92 : 1), d.z * 0.8 * n); });
    const bits = [place(rock, RK[0], 0.33, RK[2], 0, RKYAW, 0)]; for (let i = 0; i < 7; i++) { const a = rnd() * TAU, r = 1.5 + rnd() * 1.3, sz = 0.1 + rnd() * 0.16, k = i * 2.7; bits.push(place(blob(8, 6, (d, pp) => pp.copy(d).multiplyScalar(sz * (0.7 + 0.6 * vn3(d.x * 2 + k, d.y * 2, d.z * 2)))), RK[0] + Math.cos(a) * r, sz * 0.3, RK[2] + Math.sin(a) * r * 0.8, 0, rnd() * 3, 0, 1.3, 0.6, 1)); }
    for (const g of bits) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3, u.getY(i) * 2); }
    SET3.add(mesh(merge(bits), new T.MeshStandardMaterial({ color: 0xa3978c, map: TX.stone, normalMap: TX.stoneN, normalScale: new V2(1.1, 1.1), roughness: 0.92 }), true));
    O.col.box([RK[0], RKTOP - 0.5, RK[2]], [0.98, 0.5, 0.52], RKYAW, 'rock', true);
  }
  ctx.SET3 = SET3; ctx.FT3 = FT;      /* (later chapters come back to that tree) */

  /* ============ beat 14: the walk home. The tail has ideas of its own; so has the nose ============ */
  { const P0 = [-10.2, -36], g3 = (s, w = 0, y = 0) => { const x = P0[0] + DX * s + rt[0] * w, z = P0[1] + DZ * s + rt[2] * w; return [x, O.h(x, z) + y, z]; };
    const azF = azOf(DX, DZ), azR = azOf(rt[0], rt[2]);                                /* camera angles: from in front of them, and from their right */
    const tTrip = 6.4, tUp = tTrip + 1.7, tSit = tUp + 1.5;
    const D1 = dialog(tTrip + 2.75, [[0, '3.01'], [0.5, '3.02', SP]]), tTake = D1.end + 0.7, tGrab = tTake + 1.25, tHigh = tGrab + 0.6;
    const D2 = dialog(tHigh + 2.3, [[0, '3.03'], [0.45, '3.04']]), tSn = D2.end + 0.3, tChoo = tSn + 1.72, tCatch = tChoo + 0.5;
    const D3 = dialog(tChoo + 1.45, [[0, '3.05'], [0.4, '3.06'], [0.45, '3.07', SP], [0.35, '3.08']]), tTick = D3.end + 1.5, tIn = tTick + 1.4;      /* (tIn: the claws go in between his "hee hee" and his "ha ha"; their two clicks inside either, and the tagger hears him talking) */
    const D4 = dialog(tTick + 3.9, [[0, '3.09'], [0.5, '3.10', SP]]), T14 = D4.end + 1.2, t = Object.assign({}, D1.t, D2.t, D3.t, D4.t), e = Object.assign({}, D1.e, D2.e, D3.e, D4.e);
    const PMK = g3(0.42, 0.68), yP = yD + 0.3, HI = g3(0.26, 0.62, 1.1), HI2 = g3(-0.25, -0.3, 1.05), PSH = g3(0.2, 0.5, 0.72);      /* where Pip stands beside him; how high the tail holds the fig; where it takes it when he grabs at it; and a point over her shoulder */
    /* ---- Manny: walking as if on somebody else's legs; down; up on his hands; and he sits where he fell ---- */
    const wM = pathOf((u) => g3(lerp(-7.6, 0, u)), 30), KM = walk(1, 0, tTrip, wM, { stride: 0.42, hz: 0.345, lift: 0.1, bob: 0.02 }), m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    Object.assign(KM[0], REST, { show: 1, form: 1, sash: 1, band: 1, pack: 1, pk: [0, 0], cL: 0, cR: 0, cg: 0.25, hd: [0.2, 0, 0], brow: 0.1, lid: [0.2, 0.2], tl: [0.2, 0.1, 2.4], roll: 0, sp: [0.1, 0, 0], tlw: 0, tls: 0.3, tlb: [0, 0, 0] });
    for (let i = 0; i * 0.38 < tTrip - 0.4; i++) m(0.19 + i * 0.38, { e: 'io', roll: i % 2 ? 0.07 : -0.07, sp: [0.1, i % 2 ? 0.12 : -0.12, 0] });
    m(2.0, { hd: [0.3, 0.2, 0] }); m(3.4, { hd: [0.3, -0.25, 0], brow: -0.1 }); m(4.8, { hd: [0.25, 0.1, 0] });
    /* the tail comes round the outside of his right leg and across in front of his shins; and that is that */
    KM.push({ t: tTrip - 1.0, e: 'hold', tlp: Sp('r', 0.3, -0.58, -0.22), tls: 0.3, tlb: [rt[0] * 0.55, 0, rt[2] * 0.55] }, { t: tTrip - 0.8, e: 'lin', tlw: 0 }, { t: tTrip - 0.22, e: 'io', tlw: 1 }, { t: tTrip + 0.04, e: 'lin', tlw: 1 }, { t: tTrip + 0.22, e: 'io', tlw: 0 });
    held(KM, tTrip, 'fwL', 'fwR', 'sp', 'kL', 'kR', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'fpL', 'fpR', 'roll', 'hd', 'brow', 'lid', 'jaw', 'lean');
    KM.push({ t: tTrip + 0.1, e: 'lin', fL: g3(0, -0.09), fR: g3(0, 0.09), fwL: 1, fwR: 1 }); KM.push({ t: tTrip + 0.17, e: 'lin', fL: g3(-0.02, -0.09, 0.1), fR: g3(-0.02, 0.09, 0.1) }, { t: tTrip + 0.24, e: 'lin', fL: g3(-0.06, -0.1, 0.2), fR: g3(-0.06, 0.1, 0.19) }, { t: tTrip + 0.3, e: 'lin', fL: g3(-0.1, -0.1, 0.27), fR: g3(-0.1, 0.1, 0.25) });      /* (he goes over on his toes, heels up, and then his feet leave the sand: turning flat where they stood, the toes went 6 cm into it) */
    m(tTrip + 0.06, { hd: [-0.25, 0, 0], jaw: 0.8, brow: 0.95, lid: [0, 0], roll: 0 });
    m(tTrip + 0.2, { e: 'lin', p: g3(0.32, 0, 0.5), yaw: yD, lean: 0.85, sp: [0.1, 0, 0], hL: [0.34, 0.34, -0.3], hR: [0.34, 0.34, 0.3], eL: REST.eL, eR: REST.eR, gL: 0.1, gR: 0.1, sL: 1, sR: 1, tl: [0.3, 0.05, 0.3] });
    m(tTrip + 0.38, { e: 'lin', p: g3(0.58, 0, 0.15), lean: HP - 0.06, sp: [0, 0, 0], hL: [0.06, 0.42, -0.36], hR: [0.06, 0.4, 0.38], eL: [0, -0.3, -1], eR: [0, -0.3, 1], fL: Sp('p', -0.13, -0.48, -0.13), fR: Sp('p', -0.18, -0.45, 0.15), kL: [1, 0, -0.2], kR: [1, 0, 0.2], fwL: 0, fwR: 0, fpL: 0.6, fpR: 0.6, hd: [-0.5, 0, 0], jaw: 0.7 });      /* (flat on his front, knees on the sand and his shins flung up behind him: the knees used to be keyed to bend towards his back, which no knee does) */
    m(tTrip + 0.5, { e: 'out', p: g3(0.64, 0, 0.17) }); m(tTrip + 0.62, { e: 'in', p: g3(0.66, 0, 0.15) }); m(tTrip + 0.62, { fL: Sp('p', -0.13, -0.48, -0.13), fR: Sp('p', -0.18, -0.45, 0.15) }); m(tTrip + 0.95, { e: 'in', fL: Sp('p', 0.1, -0.58, -0.13), fpL: 1.2 }); m(tTrip + 1.1, { e: 'in', fR: Sp('p', 0.1, -0.575, 0.15), fpR: 1.2 });      /* (and down they come, one after the other) */
    m(tTrip + 0.9, { hd: [0.1, 0, 0], lid: [1, 0.8], jaw: 0.1, brow: -0.2, tl: [0.3, 0.14, 0.5] });
    /* a moment face down; his head comes up; then his hands under him and back onto his feet; and down onto his seat, legs out in front */
    m(tUp - 0.4, { hd: [0.1, 0, 0], lid: [1, 0.8] }); m(tUp, { hd: [-0.55, 0, 0], lid: [0.5, 0.4], brow: -0.4, jaw: 0.3, hL: [0.1, 0.36, -0.36], hR: [0.1, 0.36, 0.38] });
    held(KM, tUp + 0.2, 'p', 'lean', 'fL', 'fR', 'hL', 'hR', 'kL', 'kR', 'fwL', 'fwR', 'fpL', 'fpR', 'eL', 'eR', 'sp', 'gL', 'gR', 'sL', 'sR');
    m(tUp + 0.27, { e: 'lin', fL: Sp('p', -0.06, -0.5, -0.13), fR: Sp('p', -0.06, -0.5, 0.15), fpL: 0.5, fpR: 0.5 });      /* (his feet come up off the sand before they are drawn under him: straight along it, the toes went through it) */
    m(tUp + 0.34, { e: 'lin', fL: g3(0.3, -0.13, 0.14), fR: g3(0.3, 0.13, 0.14), fwL: 1, fwR: 1, fpL: 0, fpR: 0 });
    m(tUp + 0.46, { e: 'lin', p: g3(0.6, 0, 0.36), lean: 0.95, sp: [0.1, 0, 0], fL: g3(0.3, -0.13), fR: g3(0.3, 0.13), fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.3, -0.6], kR: [1, 0.3, 0.6], hd: [-0.5, 0, 0], eL: REST.eL, eR: REST.eR, hL: [0.36, -0.2, -0.26], hR: [0.36, -0.2, 0.26] });
    m(tUp + 0.95, { p: g3(0.3, 0, 0.36), lean: 0.3, sp: [0.2, 0, 0], hL: [0.3, -0.18, -0.28], hR: [0.3, -0.18, 0.28], gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2, hd: [-0.1, 0, 0], lid: [0.3, 0.3], brow: -0.3, jaw: 0, tl: [0.3, 0.14, 0.5] });
    const SIT = g3(-0.04, 0, 0.185), legs = { fL: g3(0.44, -0.2, 0.04), fR: g3(0.44, 0.2, 0.04), fwL: 0, fwR: 0, fpL: -0.5, fpR: -0.5, kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4] }, sit = (o) => Object.assign({ p: SIT, yaw: yD, lean: -0.2, roll: 0, sp: [0.34, 0, 0] }, legs, o);
    const KNEES = { hL: Sp('r', 0.36, 0.19, -0.25), hR: Sp('r', 0.36, 0.19, 0.25), eL: [-0.3, -0.8, -0.6], eR: [-0.3, -0.8, 0.6], gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2 }, UPH = { hL: [0.44, 0.08, -0.23], hR: [0.44, 0.08, 0.23], eL: [-0.2, -0.8, -0.6], eR: [-0.2, -0.8, 0.6], gL: 0.08, gR: 0.08, sL: 1, sR: 1 };      /* his hands held up in front of his chest, fingers spread: where he can see what has come out of them, and we can see his face */
    m(tSit - 0.3, { p: g3(0.02, 0, 0.26), lean: 0, hL: Sp('r', 0.3, 0.3, -0.36), hR: Sp('r', 0.3, 0.3, 0.36), eL: [-0.3, -0.8, -0.6], eR: [-0.3, -0.8, 0.6] });
    m(tSit, sit({ hL: Sp('r', 0.3, 0.22, -0.36), hR: Sp('r', 0.3, 0.22, 0.36), hd: [0.1, 0, 0], brow: -0.4, lid: [0.4, 0.4] })); m(tSit + 0.4, KNEES);
    /* "Who keeps doing that?": a look back over each shoulder. "That is your tail.": a look at the band; and round at the tail, which is up and looking back at him */
    m(t['3.01'] + 0.1, { hd: [0, 0.95, 0], sp: [0.34, 0.5, 0], brow: -0.5, lid: [0.2, 0.3] }); m(t['3.01'] + 0.9, { hd: [0, 0.95, 0], sp: [0.34, 0.5, 0] }); m(t['3.01'] + 1.4, { hd: [0, -0.95, 0], sp: [0.34, -0.5, 0] }); m(e['3.01'] + 0.2, { hd: [0, -0.95, 0], sp: [0.34, -0.5, 0] });
    m(t['3.02'] + 0.3, { hd: [0.4, 0.5, 0], sp: [0.34, 0, 0], brow: 0.3, hL: [0.34, 0.02, -0.3], eL: [-0.2, -0.8, -0.8], gL: 0.3 }); m(e['3.02'] + 0.1, { hd: [0.4, 0.5, 0], hL: [0.34, 0.02, -0.3] });
    KM.push({ t: e['3.02'] - 0.3, e: 'io', tl: [0.3, 0.14, 0.5] }, { t: e['3.02'] + 0.4, e: 'io', tl: [1.3, 0.12, 0.9] });
    m(e['3.02'] + 0.6, Object.assign({ hd: [-0.1, -1.05, 0], sp: [0.3, -0.55, 0], brow: 0.7, lid: [0.05, 0.1] }, KNEES)); m(tTake + 0.3, { hd: [-0.1, -1.05, 0], sp: [0.3, -0.55, 0] });
    /* the tail: over Pip's shoulder; to the fig; and up with it, out of her reach */
    KM.push({ t: tTake - 0.25, e: 'hold', tlp: Wd(...PSH), tls: -1, tlb: [0, 0, 0] }, { t: tTake - 0.2, e: 'lin', tlw: 0 }, { t: tTake + 0.5, e: 'io', tlw: 1 }, { t: tTake + 0.8, e: 'io', tlp: Wd(...PSH) }, { t: tGrab, e: 'io', tlp: Sp('pL', 0, -0.075, 0.22) }, { t: tGrab + 0.12, e: 'io', tlp: Sp('pL', 0, -0.075, 0.22) }, { t: tHigh, e: 'io', tlp: Wd(...HI) });
    m(tGrab - 0.2, { hd: [0.1, -0.7, 0], sp: [0.3, -0.3, 0], brow: 0.8, lid: [0, 0.05] }); m(tHigh + 0.3, { hd: [-0.35, -0.6, 0], sp: [0.2, -0.3, 0], brow: 0.9, jaw: 0.2 }); m(t['3.03'] - 0.3, { hd: [-0.35, -0.6, 0], jaw: 0.2 });
    m(t['3.03'] + 0.4, { hd: [0.15, -0.75, 0], brow: 0.5, jaw: 0, lid: [0.1, 0.15] }); m(e['3.03'] + 0.1, { hd: [0.15, -0.75, 0] });
    /* "That wasn't me." (a hand on his chest) "I mean, it's mine," (a thumb at it) "but it wasn't me." (and a grab at the fig, which is not there any more; and another) */
    held(KM, t['3.04'] - 0.2, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'sp');
    m(t['3.04'] + 0.25, { hR: [0.22, -0.02, 0.1], eR: [-0.2, -0.8, 0.6], gR: 0.2, sR: 0.6, hd: [0.1, -0.7, 0], brow: 0.8 }); m(t['3.04'] + 1.0, { hR: [0.22, -0.02, 0.1], hd: [0.1, -0.7, 0] });
    m(t['3.04'] + 1.5, { hR: [0.1, 0.3, 0.5], eR: [-0.3, -0.5, 1], gR: 0.8, hd: [-0.2, -0.5, 0], brow: 0.5 }); m(t['3.04'] + 2.1, { hR: [0.1, 0.3, 0.5] });
    m(t['3.04'] + 2.55, { e: 'out', hR: [0.3, 0.62, 0.5], eR: [0, -0.3, 1], gR: 0.1, sR: 1, sp: [0.1, -0.4, -0.1], hd: [-0.4, -0.6, 0], brow: 0.6 });
    KM.push({ t: t['3.04'] + 2.3, e: 'io', tlp: Wd(...HI) }, { t: t['3.04'] + 2.6, e: 'io', tlp: Wd(...HI2) }, { t: t['3.04'] + 3.2, e: 'io', tlp: Wd(...HI2) }, { t: t['3.04'] + 3.55, e: 'io', tlp: Wd(...HI) });
    m(t['3.04'] + 2.95, { hR: Sp('r', 0.36, 0.19, 0.25), eR: [-0.3, -0.8, 0.6], gR: 0.4, sR: 0.2, hL: [0.2, 0.62, -0.5], eL: [0, -0.3, -1], gL: 0.1, sL: 1, sp: [0.1, 0.45, 0.1], hd: [-0.4, 0.7, 0] });
    m(t['3.04'] + 3.5, { hL: [0.2, 0.62, -0.5], sp: [0.1, 0.45, 0.1], hd: [-0.4, 0.7, 0] }); m(e['3.04'] + 0.2, Object.assign({ sp: [0.3, 0, 0], hd: [0.05, -0.2, 0], brow: 0.2 }, KNEES));
    /* sand, up his nose. Ah... ah... and the whole of him goes into it. Ten claws */
    held(KM, tSn, 'lean', 'sp', 'hd', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'jaw', 'brow', 'lid');
    m(tSn + 0.3, { hd: [-0.15, 0, 0], brow: 0.6, lid: [0.5, 0.5], jaw: 0.25, hL: Sp('r', 0.3, 0.3, -0.3), hR: Sp('r', 0.3, 0.3, 0.3), gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 });
    m(tSn + 0.75, { lean: -0.3, sp: [0.2, 0, 0], hd: [-0.3, 0, 0], jaw: 0.1, lid: [0.6, 0.6] }); m(tSn + 1.15, { lean: -0.42, sp: [0.05, 0, 0], hd: [-0.5, 0, 0], jaw: 0.5, lid: [0.8, 0.8], brow: 0.9, hL: Sp('r', 0.22, 0.42, -0.34), hR: Sp('r', 0.22, 0.42, 0.34) });
    m(tChoo - 0.12, { lean: -0.5, sp: [-0.1, 0, 0], hd: [-0.6, 0, 0], jaw: 0.7, lid: [1, 1] });
    m(tChoo + 0.07, { e: 'lin', lean: 0.2, sp: [0.6, 0, 0], hd: [0.55, 0, 0], jaw: 0.9, lid: [1, 1], brow: -0.3, hL: Sp('r', 0.62, 0.26, -0.26), hR: Sp('r', 0.62, 0.26, 0.24), eL: [-0.2, -0.3, -1], eR: [-0.2, -0.3, 1], gL: 0, gR: 0, sL: 1, sR: 1 });
    KM.push({ t: tChoo - 0.02, e: 'lin', cL: 0, cR: 0, cg: 0.25 }, { t: tChoo + 0.06, e: 'out', cL: 1, cR: 1, cg: 2.4 }, { t: tChoo + 1.4, e: 'io', cg: 0.3 });
    KM.push({ t: tChoo - 0.03, e: 'lin', tlw: 1 }, { t: tChoo + 0.1, e: 'lin', tlw: 0 }, { t: tChoo - 0.05, e: 'io', tl: [1.3, 0.12, 0.9] }, { t: tChoo + 0.1, e: 'out', tl: [1.45, 0.0, 0] }, { t: tChoo + 1.0, e: 'io', tl: [0.9, 0.12, 0.5] });
    m(tChoo + 0.5, { lean: 0.1, sp: [0.5, 0, 0], hd: [0.45, 0, 0], jaw: 0.3 }); m(tChoo + 0.95, Object.assign({ lean: -0.16, sp: [0.3, 0, 0], hd: [0.2, 0, 0], lid: [0, 0], brow: 0.95, jaw: 0.5 }, UPH));      /* and he sees them */
    /* "I didn't do it the first time!" (to her, hands shaking) "How do I put them away?" (to the band; and he tries to shake them off) */
    m(t['3.06'] + 0.1, { hd: [0.05, -0.6, 0], brow: 0.9, jaw: 0.2 });
    for (let i = 0; i < 7; i++) m(t['3.06'] + 0.25 + i * 0.16, { e: 'io', hL: [0.44, 0.08 + (i % 2 ? 0.04 : -0.04), -0.23], hR: [0.44, 0.08 + (i % 2 ? -0.04 : 0.04), 0.23] });
    m(t['3.06'] + 1.75, { hd: [0.3, 0.45, 0], hL: [0.4, 0.12, -0.3], hR: [0.42, 0.22, 0.12], brow: 0.6 });
    for (let i = 0; i < 6; i++) m(t['3.06'] + 2.3 + i * 0.14, { e: 'io', hL: [0.4, i % 2 ? 0.2 : 0.02, -0.34], hR: [0.4, i % 2 ? 0.02 : 0.2, 0.34], eL: [-0.2, -0.6, -1], eR: [-0.2, -0.6, 1] });
    m(e['3.06'] + 0.3, Object.assign({ hd: [0.3, 0.45, 0], brow: 0.5, lid: [0.1, 0.1], jaw: 0 }, UPH)); m(e['3.07'] - 0.2, { hd: [0.3, 0.45, 0], brow: 0.3, lid: [0.3, 0.3] });
    /* "I am calm!" */
    m(t['3.08'] - 0.05, { hd: [0.3, 0.45, 0], hL: UPH.hL, hR: UPH.hR, lean: -0.16, sp: [0.3, 0, 0] });
    m(t['3.08'] + 0.2, { e: 'out', hL: [0.2, 0.5, -0.62], hR: [0.2, 0.5, 0.62], eL: [-0.3, -0.5, -1], eR: [-0.3, -0.5, 1], lean: -0.05, sp: [0.05, 0.2, 0], hd: [0.2, 0.5, 0], brow: -0.8, lid: [0, 0], jaw: 0.5 });
    m(e['3.08'] + 0.2, { hL: [0.2, 0.5, -0.62], hR: [0.2, 0.5, 0.62], hd: [0.2, 0.5, 0], brow: -0.8 }); m(tTick - 0.7, { hd: [0.1, -0.5, 0], brow: -0.3, lid: [0.2, 0.3], sp: [0.05, 0, 0], jaw: 0.1 }); m(tTick - 0.1, { hd: [0.1, -0.5, 0], hL: [0.2, 0.5, -0.62], hR: [0.2, 0.5, 0.62], lean: -0.05 });
    /* tickled: he folds up and leans away from her, shaking, and his feet go — but his hands stay up and out, clear of her (the arm on her side right over her head), for as long as there are claws on them. When they have gone in and she has stepped back, down come his arms */
    const UPL = (d) => Sp('r', 0.15, 0.78 + d, -0.7), UPR = (d) => Sp('r', 0.1, 0.95 + d, 0.6);      /* (the arm on her side: steep and nearly straight, up over her head) */
    m(tTick + 0.22, { e: 'out', lean: 0.12, roll: -0.12, sp: [0.5, 0.3, -0.22], hL: UPL(0), hR: UPR(0), eL: [-0.2, -0.3, -1], eR: [0.6, 0.7, 0.3], gL: 0.1, gR: 0.1, sL: 1, sR: 1, hd: [0.5, 0.45, -0.2], lid: [1, 0.9], brow: 0.6, jaw: 0.8,
      fL: g3(0.3, -0.16, 0.02), fR: g3(0.28, 0.14, 0.02), fpL: -0.2, fpR: -0.2 });
    for (let i = 0; i < 20; i++) { const tt = tTick + 0.34 + i * 0.13, o = { e: 'io', sp: [0.5 + (i % 2 ? 0.14 : -0.1), 0.3, -0.22], roll: -0.12 + (i % 2 ? 0.05 : -0.05), hd: [0.5 + (i % 2 ? 0.12 : -0.1), 0.45, -0.2], jaw: i % 2 ? 0.9 : 0.5 };
      if (tt < tIn + 0.62) { o.hL = UPL(i % 2 ? 0.04 : -0.03); o.hR = UPR(i % 2 ? -0.03 : 0.04); }
      if (i < 12) { o.fL = g3(0.3 + (i % 2 ? 0.05 : -0.02), -0.16, i % 2 ? 0.13 : 0.02); o.fR = g3(0.28 + (i % 2 ? -0.02 : 0.05), 0.14, i % 2 ? 0.02 : 0.13); } else if (i === 12) { o.fL = g3(0.3, -0.16, 0.02); o.fR = g3(0.28, 0.14, 0.02); }
      m(tt, o); }
    held(KM, tIn + 0.6, 'eL', 'eR', 'gL', 'gR', 'sL', 'sR');
    m(tIn + 0.86, { hL: Sp('r', 0.4, 0.45, -0.6), hR: Sp('r', 0.4, 0.5, 0.5), eL: [0.3, -0.5, -0.8], eR: [0.3, -0.5, 0.8] }); m(tIn + 1.14, Object.assign({}, KNEES));      /* (down round the outside of his head, and onto his knees: all the fight has gone out of him) */
    KM.push({ t: tIn - 0.2, e: 'io', cL: 1, cR: 1, cg: 0.3 }, { t: tIn + 0.35, e: 'io', cL: 0, cR: 0, cg: 0.25 });
    m(tTick + 3.2, Object.assign({ lean: -0.1, roll: 0, sp: [0.45, 0, 0], hd: [0.4, 0, 0], lid: [0.8, 0.7], jaw: 0.4, brow: 0.3 }, legs, KNEES));
    m(t['3.09'] + 0.3, { hd: [0.35, -0.3, 0], lid: [0.4, 0.4], jaw: 0.2 }); m(t['3.10'] - 0.1, { hd: [0.2, 0, 0], lid: [0.3, 0.3], jaw: 0, brow: 0.2 });
    m(t['3.10'] + 0.5, { hL: [0.36, 0.06, -0.26], eL: [-0.2, -0.8, -0.8], gL: 0.3, hd: [0.4, 0.5, 0], brow: -0.2, lid: [0.4, 0.4], sp: [0.4, 0, 0] }); m(e['3.10'] - 0.6, { hL: [0.36, 0.06, -0.26], hd: [0.4, 0.5, 0] });
    m(e['3.10'] + 0.3, Object.assign({ hd: [0.5, 0, 0], sp: [0.5, 0, 0], lid: [0.9, 0.8], brow: -0.1 }, KNEES)); m(T14 + 0.5, { hd: [0.5, 0, 0] });
    /* ---- Pip: in front, with the fig held up where she can see it ---- */
    const CUPR = [0.378, -0.137, 0.04];      /* (her right wrist, for that hand to lie against the fig on her left palm: tools/reach.py) */
    const wP = pathOf((u) => g3(lerp(-5.2, 2.6, u), 0.68), 30), KP = walk(0.5, 0, tTrip + 0.5, wP, { stride: 0.5, first: 1, hands: 'L' }), p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    /* the fig is as big as her hand: she carries it standing on her upturned palm, in front of her, fingers curled up round it (it used to be drawn in the middle of a fist held up by her chin) */
    const CARRY = { hL: [0.3, -0.2, -0.2], eL: [-0.6, -0.7, -0.3], wL: [-0.4, 0, 1.7], gL: 0.3, sL: 0.5 }, pPm = up3(PMK, 0.33), lkP = (to, nod, tilt) => lookHd(pPm, yP, 0.5, to, nod, tilt), hdM = g3(0, 0, 0.82), CUP = { hL: [0.32, -0.2, -0.1], eL: [-0.6, -0.7, -0.3], wL: [-0.4, 0, 1.7], gL: 0.3, sL: 0.5, hR: CUPR, eR: [-0.6, -0.7, 0.3], wR: [0, 0, 0], gR: 1, sR: 0.3 };      /* in both hands: on her left palm again, her right hand laid against the side of it */
    Object.assign(KP[0], REST, { show: 1, ride: 0, tuck: 0, hd: [-0.2, 0, 0], brow: 0.6, tl: [0.7, 0.2, 0.6] }, CARRY);
    p(tTrip + 0.3, { hd: [-0.2, 0, 0], brow: 0.6 });
    /* a thud behind her: round she comes, and back to him; and round again, to stand beside him and see what he is looking at */
    const turn = (t0, pt, y0, y1, set) => { held(KP, t0, 'p', 'yaw', 'fL', 'fR', 'lean', 'fwL', 'fwR'); p(t0 + 0.14, { e: 'lin', p: up3(pt, 0.39), yaw: (y0 + y1) / 2, fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 }); KP.push(stand(t0 + 0.3, 0.5, pt, y1, { set: Object.assign({ tl: [0.7, 0.2, 0.6] }, CARRY, set) })); };
    const PA = g3(2.6, 0.68); turn(tTrip + 0.7, PA, yD, yD + PI, { hd: [0.2, 0, 0], brow: 0.8, lid: [0, 0.1] });
    for (const q of walk(0.5, tTrip + 1.5, 1.7, lineTo(PA, PMK), { gait: 'run', stride: 0.5, hands: 'L' })) KP.push(q);
    turn(tTrip + 3.25, PMK, yD + PI, yP, { hd: lkP(hdM), brow: 0.6 });
    p(t['3.01'] + 1.3, { hd: lkP(hdM) }); p(t['3.01'] + 1.8, { hd: lkP(g3(-2.5, 0, 0.3)), brow: 0.4 }); p(e['3.02'], { hd: lkP(g3(-2.5, 0, 0.3)) }); p(e['3.02'] + 0.5, { hd: lkP(hdM, 0, 0.1), brow: 0.5 }); p(tGrab - 0.15, { hd: lkP(hdM, 0, 0.1), hL: CARRY.hL });
    /* the fig goes up past her nose; she looks at her hand; she looks up; two jumps; and a look at him */
    p(tGrab + 0.3, { hd: [0.3, 0.2, 0], brow: 0.9, lid: [0, 0.05], hL: [0.3, -0.12, -0.2], gL: 0.1, sL: 0.8 }); p(tHigh + 0.25, { hd: lkP(HI), brow: 0.9, jaw: 0.3 });
    const jump = (t0, h) => { held(KP, t0, 'p', 'fL', 'fR', 'fwL', 'fwR', 'lean'); p(t0 + 0.12, { e: 'in', p: up3(PMK, 0.25), lean: 0.2, hL: [0.2, -0.3, -0.3], hR: [0.2, -0.3, 0.3], wL: [0, 0, 0], eL: REST.eL });
      p(t0 + 0.34, { e: 'out', p: up3(PMK, 0.33 + h), lean: 0, fL: Sp('p', 0.04, -0.6, -0.12), fR: Sp('p', 0.04, -0.6, 0.12), fwL: 0, fwR: 0, hL: [0.12, 0.74, -0.2], hR: [0.12, 0.76, 0.2], eL: [0.3, -0.5, -1], eR: [0.3, -0.5, 1], gL: 0, gR: 0, sL: 1, sR: 1, hd: lkP(HI, -0.1) });
      const st = stand(t0 + 0.58, 0.5, PMK, yP, { set: { e: 'in', p: up3(PMK, 0.27), lean: 0.25, hL: [0.2, 0.3, -0.3], hR: [0.2, 0.3, 0.3], tl: [0.7, 0.2, 0.6] } }); KP.push(st); p(t0 + 0.74, { e: 'out', p: pPm, lean: 0 }); };
    jump(tHigh + 0.45, 0.24); jump(tHigh + 1.25, 0.28);
    p(tHigh + 2.05, { hL: Sp('p', 0.01, 0.06, -0.295), hR: Sp('p', 0.01, 0.06, 0.295), eL: [-0.5, 0, -1], eR: [-0.5, 0, 1], gL: 1, gR: 1, sL: 0.1, sR: 0.1, hd: lkP(hdM, 0.05), brow: -0.3, lid: [0.4, 0.3], jaw: 0 });
    p(e['3.03'] + 0.2, { hd: lkP(hdM, 0.05), brow: -0.3 }); p(t['3.04'] + 2.7, { hd: lkP(HI2, 0), brow: 0.3 }); p(t['3.04'] + 3.6, { hd: lkP(HI), brow: 0.3 }); p(tSn + 0.4, { hd: lkP(hdM), brow: 0.6, lid: [0.1, 0.15] });
    /* he sneezes: a step back from it; the fig comes down into her hands; and she has seen the claws */
    held(KP, tChoo - 0.1, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'lean', 'wL', 'wR');
    p(tChoo + 0.16, { e: 'out', lean: -0.2, hd: [-0.2, 0.2, 0], brow: 0.95, lid: [0, 0], jaw: 0.4, hL: [0.2, 0.2, -0.3], hR: [0.2, 0.2, 0.3], eL: [-0.3, -0.9, -0.5], eR: [-0.3, -0.9, 0.5], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 });
    p(tCatch - 0.12, Object.assign({ lean: 0, hd: lkP(HI, 0.2) }, CUP, { hL: [0.34, -0.1, -0.1], hR: [0.3, 0.04, 0.2], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 }));      /* her left palm out under it, the right hand ready */
    p(tCatch + 0.1, Object.assign({ e: 'out' }, CUP, { hR: [0.32, 0.02, 0.18], gR: 0.1, sR: 0.8 })); p(tCatch + 0.42, { hR: CUP.hR, gR: 1, sR: 0.3 });      /* (it lands on her palm; then the other hand comes onto it) */ p(tCatch + 0.5, { hd: [0.4, 0, 0], brow: 0.5, jaw: 0 }); p(t['3.05'] - 0.2, { hd: lkP(g3(0.5, 0, 0.5)), brow: 0.95, lid: [0, 0], jaw: 0.2 });
    for (let i = 0; i < 5; i++) p(t['3.05'] + 0.05 + i * 0.17, { e: 'io', p: up3(pPm, i % 2 ? 0 : 0.05) });
    p(e['3.05'] + 0.3, { p: pPm, hd: lkP(hdM), brow: 0.8 }); p(t['3.07'], { hd: lkP(hdM), brow: 0.5 }); p(e['3.08'] + 0.1, { hd: lkP(hdM, 0, 0), brow: 0.3 });
    /* a long look at him. Then one hand under his arm */
    p(e['3.08'] + 0.6, { hd: lkP(hdM, 0, 0.18), brow: -0.1, lid: [0.4, 0.3] }); p(tTick - 0.55, { hd: lkP(hdM, 0, 0.18), brow: -0.1, hL: CUP.hL, hR: CUP.hR });
    /* in she goes: two steps to his side, the fig held out behind her on its palm, and her free hand (the one the camera is on the side of) in under his arm at his ribs, fingers going; she looks up at his face the while. Then back to where she stood */
    const PTK_A = 0.2, PTK_B = 0.5, PTK = g3(PTK_A, PTK_B), yTK = dirYaw(-rt[0] + DX * 0.12, -rt[2] + DZ * 0.12), pTK = up3(PTK, 0.325), TK = g3(0.14, 0.13, 0.53),      /* (TK: her wrist, for her fingertips to be on his flank as he leans away from her: tools/where.py) */
      lkT = (to, nod, tilt) => lookHd(pTK, yTK, 0.5, to, nod, tilt), AWAY = { hL: [0.0, -0.24, -0.42] };      /* (the fig hand: back behind her, where its light is not in the middle of things) */
    held(KP, tTick - 0.62, 'p', 'yaw', 'fL', 'fR', 'lean', 'roll', 'fwL', 'fwR', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'wR', 'hd', 'brow', 'lid', 'jaw');
    for (const q of walk(0.5, tTick - 0.6, 0.42, lineTo(PMK, PTK), { gait: 'run', stride: 0.36, lift: 0.1, lean: 0.25, hands: false })) KP.push(q);
    p(tTick - 0.36, Object.assign({ hR: [0.3, 0.02, 0.26], eR: [-0.3, -0.6, 0.8], wR: [0, 0, 0], gR: 0.1, sR: 1, brow: 0.7, lid: [0.05, 0.1], jaw: 0.3 }, CARRY, AWAY));
    KP.push(stand(tTick - 0.1, 0.5, PTK, yTK, { h: 0.63, set: Object.assign({ lean: 0.22, sp: [0.2, 0, 0], tl: [0.7, 0.2, 0.6], hd: lkT(hdM, -0.1), brow: 0.8, lid: [0.05, 0.1], jaw: 0.5, hR: Wd(TK[0], TK[1], TK[2]), eR: [-0.2, -0.7, 0.7], gR: 0.2, sR: 1 }, CARRY, AWAY) }));
    for (let i = 0; i < 15; i++) p(tTick + i * 0.1, { e: 'io', hR: Wd(TK[0] + DX * (i % 4 < 2 ? 0.02 : -0.02), TK[1] + (i % 2 ? 0.035 : -0.025), TK[2] + DZ * (i % 4 < 2 ? 0.02 : -0.02)), gR: i % 2 ? 0.62 : 0.12, sR: 1, p: up3(pTK, i % 2 ? 0.012 : 0), lean: 0.22, jaw: i % 2 ? 0.6 : 0.4 });
    held(KP, tIn - 0.04, 'hd', 'brow', 'lid', 'eR', 'sp');
    p(tIn + 0.24, { hR: [0.28, -0.02, 0.26], eR: [-0.3, -0.6, 0.8], gR: 0.3, sR: 0.6, lean: 0.1, hd: lkT(g3(0.11, -0.7, 0.97)), brow: 0.9, lid: [0, 0], jaw: 0.3 });      /* (the claws have gone: she has seen it, and stops) */
    held(KP, tIn + 0.26, 'p', 'yaw', 'fL', 'fR', 'fwL', 'fwR', 'lean', 'hL', 'tl');      /* and a hop back to where she stood, still facing him: his arms are on their way down */
    p(tIn + 0.34, { e: 'out', p: up3(PTK, 0.27), lean: 0.1 }); p(tIn + 0.5, { e: 'lin', p: up3(g3((PTK_A + 0.42) / 2, (PTK_B + 0.68) / 2), 0.43), yaw: (yTK + yP) / 2, lean: 0, fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 });
    KP.push(stand(tIn + 0.66, 0.5, PMK, yP, { set: Object.assign({ tl: [0.7, 0.2, 0.6], hd: lkP(hdM), brow: 0.4, lid: [0.2, 0.2], hR: HANG.hR, gR: 0.4, sR: 0.2 }, CARRY) }));
    /* "Tickling works." To nobody; and then to the band */
    p(t['3.09'] - 0.5, Object.assign({ hd: [0, -0.25, 0], brow: 0.1, lid: [0.45, 0.35] }, CARRY, { hR: HANG.hR, eR: REST.eR, gR: 0.4, sR: 0.2 })); p(e['3.09'] + 0.2, { hd: [0, -0.25, 0] });
    p(t['3.10'] + 0.4, { hd: lkP(g3(-0.1, -0.3, 0.6)), brow: 0.4, lid: [0.3, 0.25] }); p(e['3.10'] - 0.5, { hd: lkP(g3(-0.1, -0.3, 0.6)) }); p(e['3.10'] + 0.2, { hd: [0.25, 0, 0], brow: 0.5, lid: [0.2, 0.2] }); p(T14 + 0.5, { hd: [0.25, 0, 0] });
    /* ---- the fig; the sand ---- */
    const figA = mkFig(); COL.thing('the fig', figA, FIG_CAP[0], [0, FIG_CAP[1], 0]); const PXF = { position: new V3(), quaternion: new Q4() }, figS0 = new V3(), uT = { value: 0 }, fxG = group(figA), lit = [1.0, 0.78, 0.62], _pl = new V3(), _pr = new V3(), HIv = new V3(...HI);
    const puff = (o) => Object.assign({ jit: 0.25, jy: 0.1, dt: 0.1, cone: 0.75, life: [0.7, 1.5], size: [0.08, 0.46], g: 1.2, drag: 2.2, col: [1.25, 1.05, 0.82], a: 0.6 }, o);
    fxG.add(sand([puff({ n: 46, at: g3(0.95, 0, 0.05), t: tTrip + 0.36, dir: [DX, 0.5, DZ], v: [0.6, 2.2] }), puff({ n: 14, at: g3(1.25, 0, 0.3), jit: 0.1, t: tUp - 0.05, dt: 0.4, dir: [0, -1, 0], cone: 0.3, v: [0.1, 0.5], life: [0.4, 0.8], size: [0.02, 0.07], g: 3 }),
      puff({ n: 60, at: g3(0.62, 0, 0.42), jit: 0.12, t: tChoo + 0.02, dt: 0.06, dir: [DX, -0.25, DZ], cone: 0.35, v: [2.5, 6], life: [0.5, 1.1], size: [0.04, 0.34], drag: 3.2, g: 0.4 })], uT, lit));
    const palm = (R, bone, out) => { R.b[bone].getWorldQuaternion(_q); R.wp(bone, out); return out.add(_w.set(0, -0.085 * R.k, 0).applyQuaternion(_q)); };
    const steps = []; for (let i = 0; i < 15; i++) steps.push([0.2 + i * 0.41, (k, a) => k.step(a, 0.2)]); for (let i = 0; i < 9; i++) steps.push([tTrip + 1.55 + i * 0.19, (k, a) => k.pat(a)]);
    /* (nothing creeps towards a pose it is not due to take for seconds yet: tools/drift.py) */
    held(KM, tTick - 0.12, 'roll', 'fL', 'fR', 'fpL', 'fpR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'jaw'); held(KM, t['3.04'] + 2.6, 'hL', 'eL', 'gL', 'sL');
    held(KP, tGrab - 0.1, 'gL', 'sL', 'jaw'); held(KP, tHigh - 0.1, 'jaw'); held(KP, tHigh + 0.4, 'hR', 'eL', 'eR', 'gR', 'sR', 'hL', 'gL', 'sL', 'wL');  held(KP, t['3.05'] - 0.05, 'p');
    sequence({ id: 'home', chapter: 'Claws', chapterN: 3, dur: T14, place: 'oasis', look: 'dawn', cast: { manny: KM, pip: KP }, fxG, uT,
      cam(shot) { const sh = (s, r = 7) => { const c = g3(s, 0, 0.6); return [c[0], c[1], c[2], r]; }, two = g3(0.2, 0.26, 0.6), hP = up3(PMK, 0.52);
        /* the oasis ahead, and two walkers; then from in front: the small one leading with the prize, the black one behind on legs he has not got the hang of */
        shot([{ t: 0, tg: g3(-4.6, 0.3, 1.1), az: azF + 196, el: 9, d: 7.6, fov: 40, sh: sh(-5, 8) }, { t: 2.7, tg: g3(-2.6, 0.3, 1.0), az: azF + 192, el: 8, d: 6.6, fov: 40, e: 'lin' }]);
        shot([{ t: 2.7, tg: g3(-3.5, 0.2, 0.45), az: azF - 16, el: 5, d: 5.4, on: 'manny', oy: -0.15, fw: 0.7, sh: sh(-2, 8) }, { t: tTrip - 0.95, tg: g3(-0.9, 0.2, 0.45), az: azF - 20, el: 5, d: 5.0, fw: 0.7, e: 'lin' }]);
        /* his legs: the tail comes round them */
        shot([{ t: tTrip - 0.95, tg: g3(-0.9, 0, 0.25), az: azR + 48, el: 4, d: 1.9, fov: 40, on: 'manny', bone: 'pelvis', oy: -0.4, fw: 1, sh: sh(0, 4) }, { t: tTrip + 0.14, tg: g3(0, 0, 0.25), az: azR + 44, el: 4, d: 1.9, fov: 40, fw: 1, e: 'lin' }]);
        shot([{ t: tTrip + 0.14, tg: g3(0.3, 0, 0.5), az: azR + 30, el: 5, d: 3.5, sh: sh(0) }, { t: tUp + 0.3, tg: g3(0.6, 0, 0.4), az: azR + 34, el: 6, d: 3.1, e: 'io' }]);
        shot([{ t: tUp + 0.3, tg: two, az: azF + 22, el: 6, d: 3.3, sh: sh(0) }, { t: tTake - 0.1, tg: two, az: azF + 18, el: 6, d: 3.0, e: 'lin' }]);
        /* the tail, over her shoulder, and away with the fig */
        shot([{ t: tTake - 0.1, tg: up3(hP, -0.05), az: azF + 10, el: 2, d: 1.9, sh: sh(0, 4) }, { t: tHigh + 0.3, tg: up3(hP, 0.2), az: azF + 6, el: 0, d: 2.1, e: 'io' }]);
        shot([{ t: tHigh + 0.3, tg: g3(0.2, 0.3, 0.75), az: azF + 20, el: 3, d: 3.3, sh: sh(0) }, { t: tSn - 0.1, tg: g3(0.2, 0.3, 0.7), az: azF + 16, el: 3, d: 3.0, e: 'lin' }]);
        /* the sneeze */
        shot([{ t: tSn - 0.1, tg: g3(0.1, -0.05, 0.66), az: azF + 40, el: 4, d: 2.5, sh: sh(0, 4) }, { t: tChoo - 0.1, tg: g3(0.1, -0.05, 0.7), az: azF + 38, el: 4, d: 2.3, e: 'lin' }, { t: tChoo + 0.25, tg: g3(0.3, -0.05, 0.5), az: azF + 38, el: 5, d: 2.5, e: 'out' }]);
        shot([{ t: tChoo + 0.25, tg: g3(0.2, 0.3, 0.72), az: azF + 20, el: 3, d: 3.2, sh: sh(0) }, { t: t['3.06'] + 1.6, tg: g3(0.2, 0.3, 0.66), az: azF + 16, el: 3, d: 2.9, e: 'lin' }]);
        shot([{ t: t['3.06'] + 1.6, tg: g3(0.25, -0.02, 0.74), az: azF - 6, el: 7, d: 1.75, sh: sh(0, 4) }, { t: t['3.08'] - 0.25, tg: g3(0.25, -0.02, 0.74), az: azF - 10, el: 7, d: 1.6, e: 'lin' }]);
        shot([{ t: t['3.08'] - 0.25, tg: g3(0.2, 0.2, 0.7), az: azF + 14, el: 4, d: 3.0, sh: sh(0) }, { t: tTick - 0.62, tg: g3(0.2, 0.22, 0.67), az: azF + 12, el: 4, d: 2.9, e: 'lin' }]);
        /* the tickle: near, from in front of him, she in profile beside him: what her hand is doing at his ribs is in the picture, and both their faces */
        shot([{ t: tTick - 0.62, tg: g3(0.1, 0.3, 0.6), az: azF + 10, el: 4, d: 2.35, sh: sh(0, 4) }, { t: tTick + 1.9, tg: g3(0.1, 0.28, 0.6), az: azF + 6, el: 4, d: 2.2, e: 'lin' }, { t: t['3.09'] - 0.2, tg: g3(0.15, 0.3, 0.54), az: azF + 8, el: 5, d: 2.3, e: 'io' }]);
        shot([{ t: t['3.09'] - 0.2, tg: up3(hP, 0.0), az: azF - 30, el: 2, d: 1.45, sh: sh(0, 4) }, { t: t['3.10'] - 0.1, tg: up3(hP, 0.0), az: azF - 26, el: 2, d: 1.38, e: 'lin' }]);
        shot([{ t: t['3.10'] - 0.1, tg: g3(0.15, 0.05, 0.62), az: azF + 26, el: 5, d: 2.2, sh: sh(0, 4) }, { t: T14, tg: g3(0.2, 0.2, 0.62), az: azF + 18, el: 5, d: 2.9, e: 'io' }]);
      },
      lines: [...D1.lines, ...D2.lines, ...D3.lines, ...D4.lines, [tTrip + 0.05, 'x.whoa2', { mute: 1 }], [tSn, 'x.snz1', { mute: 1 }], [tTick + 0.15, 'x.hee', { mute: 1, rate: 1.3, gain: 1.2 }], [tTick + 1.8, 'x.haha', { mute: 1, rate: 1.45 }]],   /* sped up, the spoken "hee hee, ha ha" is heard as laughing (tagger 0.4-0.67); at its own speed, as speech */
      bed: () => ({ wind: 0.34, air: 0.12 }),
      cues: [...steps, ...[[0.5, 293.66], [1.3, 369.99], [2.1, 440], [3.3, 493.88], [4.1, 440], [4.9, 369.99]].map(([tt, f]) => [tt, (k, a) => k.mar(a, f, 0.09)]), [0.5, (k, a) => k.bass(a, 146.83, 4, 0.1)],
        [tTrip - 0.5, (k, a) => k.whoosh(a, 0.45)], [tTrip, (k, a) => k.rustle(a, 0.7)], [tTrip + 0.36, (k, a) => { k.thud(a, 0.6); k.skid(a + 0.02, 0.3); }], [tUp + 0.4, (k, a) => k.rustle(a, 0.5)], [tSit - 0.05, (k, a) => k.pat(a)],
        [tTake + 0.1, (k, a) => k.whoosh(a, 0.3)], [tGrab, (k, a) => { k.pat(a); k.bell(a, 1318.5, 1.5, 0.04); }], [tGrab + 0.25, (k, a) => k.whoosh(a, 0.35)], [tHigh + 0.79, (k, a) => k.pat(a)], [tHigh + 1.59, (k, a) => k.pat(a)],
        [t['3.04'] + 2.5, (k, a) => k.whoosh(a, 0.3)], [t['3.04'] + 3.45, (k, a) => k.whoosh(a, 0.3)], [tSn + 0.25, (k, a) => k.sniff(a)], [tSn + 0.8, (k, a) => k.sniff(a, 1.2)],
        [tChoo, (k, a) => { k.sneeze(a, 0.7); k.shing(a + 0.03, 0.9, 0.7); k.shing(a + 0.07, 1.0, 0.7); }], [tCatch, (k, a) => k.pat(a)], /* nothing under the laugh: three rustles here were louder than he was */
        [tIn, (k, a) => { k.pat(a); k.pat(a + 0.07); } /* the claws go in with two soft clicks, in the gap in his laugh: anything longer, or on top of it, and the laugh is no longer heard as one */], [t['3.02'] - 0.1, (k, a) => k.bell(a, 587.33, 2.5, 0.04)], [t['3.10'] - 0.1, (k, a) => k.bell(a, 440, 3, 0.04)]],
      update(tl, amb, fx) { day(); band(); fx.fade = Math.max(1 - sstep(0, 1.4, tl), sstep(T14 - 0.7, T14 - 0.05, tl)); const pip = cast.pip, mn = cast.manny;
        /* the fig: on her left palm; in the crook of the end of his tail, which hooks round it; in the air; and on her left palm again, with her right hand against it until that hand has something else to do */
        const hk = sstep(tGrab - 0.02, tGrab + 0.32, tl) * (1 - sstep(tChoo, tChoo + 0.1, tl)); if (hk > 0) hookTail(mn, 0.75 * hk, 1.2 * hk);      /* (the end of his tail comes to lie against it, and then curls round it) */
        if (tl < tGrab) hold(figA, pip, 'L', FIG_RP, FIG_ON_PALM.L);
        else if (tl < tChoo) { const u = sstep(tGrab, tGrab + 0.14, tl); crook(mn, figA, FIG_CAP[0] + 0.006);
          if (u < 1) { hold(PXF, pip, 'L', FIG_RP, Object.assign({ peek: 1 }, FIG_ON_PALM.L)); figA.position.lerpVectors(PXF.position, figA.position, u); figA.quaternion.slerpQuaternions(PXF.quaternion, figA.quaternion, u); }
          figS0.copy(figA.position); figS0.got = true; }
        else { const u = sat((tl - tChoo) / (tCatch - tChoo)), onR = 1 - sstep(tTick - 0.62, tTick - 0.45, tl); hold(PXF, pip, 'L', FIG_RP, Object.assign({ peek: 1 }, FIG_ON_PALM.L));
          figA.position.copy(figS0.got ? figS0 : HIv).lerp(PXF.position, u); figA.position.y += 0.3 * 4 * u * (1 - u); figA.quaternion.slerp(PXF.quaternion, u);
          hold(figA, pip, 'L', FIG_RP, Object.assign({ u: sstep(0.8, 1, u) }, FIG_ON_PALM.L)); if (onR > 0 && u >= 1) hold(figA, pip, 'R', FIG_RP, { u: 0 }); }
        figGlow(figA, 0.16); },
    });
  }

  /* ============ beat 14, later: the first tree. He sneezes at a branch of figs, and comes away with one on every claw ============ */
  { const gp = (k, w = 0, y = 0) => { const x = FT[0] - DX * k + rt[0] * w, z = FT[1] - DZ * k + rt[2] * w; return [x, O.h(x, z) + y, z]; };      /* k: how far short of the tree, back the way they came; w: to their right */
    const S0 = gp(3.9), S1 = gp(1.82), tStop = 2.1, tSn = 1.75, tChoo = tSn + 1.28, tOpen = tChoo + 1.25, D = dialog(tChoo + 2.35, [[0, '3.11']]), TF = D.end + 1.5, t = D.t, e = D.e;
    const KM = walk(1, 0, tStop, lineTo(S0, S1), { stride: 0.42, hz: 0.345 }), m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o)), ARM = { eL: [-0.2, -0.6, -1], eR: [-0.2, -0.6, 1], gL: 0.05, gR: 0.05, sL: 1, sR: 1 };
    Object.assign(KM[0], REST, { show: 1, form: 1, sash: 1, band: 1, pack: 1, pk: [0, 0], cL: 0, cR: 0, cg: 0.25, hd: [-0.1, 0, 0], brow: 0.5, lid: [0.1, 0.15], tl: [0.2, 0.1, 0.8], tlw: 0 });
    m(tSn - 0.2, { hd: [-0.1, 0, 0], brow: 0.5, lid: [0.1, 0.15], jaw: 0 }); m(tSn + 0.25, { hd: [-0.25, 0, 0], brow: 0.7, lid: [0.5, 0.5], jaw: 0.3 });
    held(KM, tStop + 0.05, 'p', 'lean', 'sp', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR');
    m(tSn + 0.7, { lean: -0.12, sp: [-0.05, 0, 0], hd: [-0.4, 0, 0], jaw: 0.5, lid: [0.8, 0.8], brow: 0.9, hL: [0.2, -0.2, -0.36], hR: [0.2, -0.2, 0.36], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 }); m(tChoo - 0.1, { lean: -0.22, sp: [-0.2, 0, 0], hd: [-0.55, 0, 0], jaw: 0.7, lid: [1, 1], hL: [0.1, -0.05, -0.4], hR: [0.1, -0.05, 0.4] });
    /* choo: all of him, straight at the branch; and both hands go in among the figs */
    m(tChoo + 0.07, Object.assign({ e: 'lin', lean: 0.3, sp: [0.45, 0, 0], hd: [0.5, 0, 0], jaw: 0.9, lid: [1, 1], brow: -0.3, hL: [0.6, 0.12, -0.16], hR: [0.6, 0.1, 0.16] }, ARM));
    KM.push({ t: tChoo - 0.02, e: 'lin', cL: 0, cR: 0, cg: 0.25 }, { t: tChoo + 0.06, e: 'out', cL: 1, cR: 1, cg: 2.4 }, { t: tChoo + 1.6, e: 'io', cg: 0.3 }, { t: tChoo - 0.05, e: 'io', tl: [0.2, 0.1, 0.8] }, { t: tChoo + 0.1, e: 'out', tl: [1.3, 0, 0] }, { t: tChoo + 1.2, e: 'io', tl: [0.7, 0.14, 0.5] });
    m(tChoo + 0.5, { lean: 0.26, sp: [0.4, 0, 0], hd: [0.45, 0, 0], jaw: 0.3 });
    /* he opens one eye; then both. He brings them up to look */
    m(tOpen - 0.3, { lid: [1, 1], hd: [0.45, 0, 0] }); m(tOpen, { lid: [0.5, 0.5], hd: [0.3, 0, 0], brow: 0.3, jaw: 0.1 });
    const SHOW = { hL: [0.4, -0.14, -0.36], hR: [0.4, -0.14, 0.36], eL: [-0.1, -1, -0.5], eR: [-0.1, -1, 0.5], gL: 0, gR: 0, sL: 1, sR: 1 };      /* a hand held up either side of his face, fingers spread: five figs a side */
    m(tOpen + 0.6, Object.assign({ lean: 0.03, sp: [0.08, 0, 0], hd: [0.3, 0, 0], lid: [0, 0], brow: 0.95, jaw: 0.4 }, SHOW));
    m(t['3.11'] - 0.1, { hd: [0.3, 0, 0], brow: 0.95, jaw: 0 }); m(t['3.11'] + 0.3, { hd: [0.3, 0.4, 0], hL: [0.4, -0.06, -0.36], brow: 0.5, lid: [0.2, 0.2] }); m(t['3.11'] + 1.0, { hd: [0.3, -0.4, 0], hR: [0.4, -0.06, 0.36], hL: SHOW.hL }); m(e['3.11'] + 0.3, { hd: [0.1, 0, 0], brow: 0.7, lid: [0.1, 0.1], hR: SHOW.hR });
    m(TF + 0.5, { hd: [0.1, 0, 0] });
    /* Pip: beside him, on the side away from the tree's shade, the sun-fig in her fist; back a step at the bang; and up at what he has got */
    const P0p = gp(3.5, -0.62), P1p = gp(1.6, -0.62), KP = walk(0.5, 0, tStop + 0.1, lineTo(P0p, P1p), { stride: 0.5, first: 1, hands: 'L' }), p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o)), pP = up3(P1p, 0.33), hM = up3(S1, 1.2), CARRY = { hL: [0.3, -0.2, -0.2], eL: [-0.6, -0.7, -0.3], wL: [-0.4, 0, 1.7], gL: 0.3, sL: 0.5 };      /* on her upturned left palm, as she left the dunes */
    Object.assign(KP[0], REST, { show: 1, ride: 0, tuck: 0, hd: [-0.2, 0, 0], brow: 0.5, tl: [0.7, 0.2, 0.6] }, CARRY);
    p(tSn + 0.3, { hd: lookHd(pP, yD, 0.5, hM), brow: 0.6 }); held(KP, tChoo - 0.05, 'p', 'lean', 'hL', 'hR'); p(tChoo + 0.18, { e: 'out', p: up3(pP, 0.05), lean: -0.25, hd: [-0.2, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.4, hR: [0.2, 0.2, 0.36] }); p(tChoo + 0.6, { p: pP, lean: 0, jaw: 0 });
    p(tOpen + 0.4, { hd: lookHd(pP, yD, 0.5, up3(gp(1.2), 1.1)), brow: 0.9, hR: HANG.hR }); p(t['3.11'] + 0.4, { hd: lookHd(pP, yD, 0.5, up3(gp(1.2), 1.1), -0.1), brow: 0.8, jaw: 0.3 }); p(TF + 0.5, { hd: lookHd(pP, yD, 0.5, up3(gp(1.2), 1.1), -0.1) });
    const figB = mkFig(), figsI = batch(14, figGeo, fruitM, 0.03), uT = { value: 0 }, fxG = group(figB, figsI.mesh); COL.thing('the fig', figB, FIG_CAP[0], [0, FIG_CAP[1], 0]); COL.thing('a fig', (emit) => { if (COL.shown(figsI.mesh)) for (let i = 0; i < 14; i++) figsI.at(i, emit); }, { claws: 1 }); for (let i = 0; i < 14; i++) figsI.tint(i, 0.17 + 0.05 * (i % 3), 0.05 + 0.02 * (i % 2), 0.2 + 0.05 * (i % 4));
    const br = gp(0.75, 0, 1.36), lit = [1.0, 0.85, 0.7];
    fxG.add(leaves([{ n: 34, at: br, jit: 0.4, t: tChoo + 0.03, dt: 0.12, v: [0.8, 2.6], up: 0.9, life: [1.6, 2.8], size: 0.07, col: [0.36, 0.78, 0.24] }], uT));
    fxG.add(sand([{ n: 30, at: gp(1.2, 0, 1.3), jit: 0.1, jy: 0.5, t: tChoo + 0.02, dt: 0.05, dir: [DX, 0.05, DZ], cone: 0.4, v: [2, 5], life: [0.4, 0.9], size: [0.04, 0.3], g: 0.3, drag: 3.2, col: [1.2, 1.0, 0.8], a: 0.5 }], uT, lit));
    const azS = azOf(-rt[0], -rt[2]), azFr = azOf(DX, DZ), mid = gp(1.2, 0, 1.0);
    sequence({ id: 'figs', dur: TF, place: 'oasis', look: 'dawn', lookAt: () => ['dawn', 'morning', 0.3], cast: { manny: KM, pip: KP }, fxG, uT, also: [SET3],
      cam(shot) { const sh = [mid[0], 1, mid[2], 6];
        /* from their left: he comes up to the branch, and lets fly at it */
        shot([{ t: 0, tg: gp(1.6, 0, 1.0), az: azS + 12, el: 5, d: 4.6, fov: 38, sh }, { t: tChoo + 0.5, tg: gp(1.3, 0, 1.05), az: azS + 8, el: 5, d: 3.9, fov: 38, e: 'lin' }, { t: tOpen - 0.2, tg: gp(1.3, 0, 1.05), az: azS + 7, el: 5, d: 3.8, fov: 38, e: 'lin' }]);
        /* his hands, and him behind them */
        shot([{ t: tOpen - 0.2, tg: gp(1.55, 0, 1.08), az: azFr + 12, el: 12, d: 1.9, sh }, { t: TF, tg: gp(1.58, 0, 1.1), az: azFr + 8, el: 11, d: 1.7, e: 'lin' }]);
      },
      lines: [...D.lines, [tChoo - 0.87, 'x.snz2', { mute: 1 }]],             /* x.snz2 is the first sneeze again from its second "ah": the burst belongs 0.87 s into it */
      bed: () => ({ wind: 0.22, air: 0.4 }),
      cues: [...birds(0.4, TF, 0.9).filter((c) => c[0] < tSn - 0.3 || c[0] > tChoo + 0.8) /* a bird over the sneeze and it stops being one (the tagger: 0.85 falls to 0.2) */, ...[0.3, 0.7, 1.1, 1.5, 1.9].map((tt) => [tt, (k, a) => k.step(a, 0.2)]), [tSn + 0.15, (k, a) => k.sniff(a)], [tChoo, (k, a) => { k.sneeze(a, 0.7); k.shing(a + 0.03, 0.9, 0.55); k.shing(a + 0.07, 1.0, 0.55); k.rustle(a + 0.05, 0.9); }], [tChoo + 0.3, (k, a) => k.rustle(a, 0.6)], [tChoo + 0.62, (k, a) => k.step(a, 0.14)], [tChoo + 0.78, (k, a) => k.step(a, 0.12)],
        [tOpen + 0.5, (k, a) => { k.bell(a, 880, 2.5, 0.05); k.bell(a + 0.15, 1174.66, 2.5, 0.05); }], [e['3.11'] + 0.2, (k, a) => k.mar(a, 587.33, 0.1)], [e['3.11'] + 0.45, (k, a) => k.mar(a, 880, 0.1)]],
      update(tl, amb, fx) { day(); band(); fx.fade = Math.max(1 - sstep(0, 0.9, tl), sstep(TF - 0.8, TF - 0.05, tl)); const mn = cast.manny, got = tl >= tChoo + 0.06;
        hold(figB, cast.pip, 'L', FIG_RP, FIG_ON_PALM.L); figGlow(figB, 0.12);
        /* the figs: fourteen under the branch; once he has sneezed, ten of them one on each claw, and four on the sand */
        for (let i = 0; i < 14; i++) { if (got && i < 10) { const x = i < 5 ? 'L' : 'R', j = i % 5, kk = j === 4 ? 0.92 : 1; _v.set(0, -0.052 * kk, (x === 'R' ? 1 : -1) * 0.022 * kk).applyMatrix4(mn.b['ch' + x + j].matrixWorld); }
          else { const u = tl - (tChoo + 0.1 + (i - 10) * 0.07), q = BF[i]; if (i < 10 || u <= 0) _v.copy(q); else { const w = 0.45 * Math.min(u, 0.5), x = q.x + DX * w, z = q.z + DZ * w; _v.set(x, Math.max(O.h(x, z) + 0.04, q.y - 4.9 * u * u), z); } }      /* the four he does not get are shaken off, and lie under the branch: it is left bare */
          figsI.set(i, _v.x, _v.y, _v.z, got && i < 10 ? 0.78 : 1); }
        figsI.done(); },
    });
  }

  /* ============ beat 15: Panther! Breakfast on Nana's deck and along the bridge; a black shape with amber eyes; fruit; and the bridge ============
     The bridge from A hangs from its end at A once his claws have been through the ropes at this end: it swings down until its foot is on the sand (O.bridge), and what was laid out along it comes down it. */
  const FY = C.y, DAC = [0.3571, 0, 0.9341], LAT = [0.9341, 0, -0.3571], MA = [C.x + DAC[0] * 2.72, FY, C.z + DAC[2] * 2.72], BLEN = VIL.brAC.len, TH = 0.411;
  const limbOf = (pts, r0, r1, n = 22) => { const c = curve(pts.map((q) => new V3(q[0], q[1], q[2])), n), N = c.length - 1;
    return (x) => { let i = 0; while (i < N - 1 && c[i + 1].x < x) i++; const u = sat((x - c[i].x) / (c[i + 1].x - c[i].x)), q = c[i].clone().lerp(c[i + 1], u), r = lerp(r0, r1, Math.pow((i + u) / N, 0.8)); return { c: [q.x, q.y, q.z], r, top: [q.x, q.y + r, q.z] }; }; };
  const LC = limbOf([[C.x + 0.45, 7.3, C.z + 0.45], [-5.25, 7.56, -15.62], [-3.9, 7.9, -14.1], [-2.6, 8.3, -12.7]], 0.24, 0.1);
  const brPt = (th, x, side = 0, up = 0) => { O.bridge(th); O.bridgeAt(1 - x / BLEN, side, up, _v); const r = [_v.x, _v.y, _v.z]; O.bridge(0); return r; };      /* a point on the bridge when it hangs at th: x metres from its end at this deck, side across it (+ is east), up above its boards */
  const mouth = (along, side = 0, y = 0) => [MA[0] + DAC[0] * along + LAT[0] * side, FY + y, MA[2] + DAC[2] * along + LAT[2] * side];      /* by the mouth of the bridge on the deck: along it (out over the bridge is +), and across */
  const END = brPt(TH, 0), BS = [END[0] - DAC[0] * 0.75, 0, END[2] - DAC[2] * 0.75], yDn = dirYaw(-DAC[0], -DAC[2]);      /* where the foot of the bridge comes down; where Brak ends up, just past it; and the way down it */
  const FRUIT = { melon: [0.11, [0.3, 0.52, 0.2]], orange: [0.062, [0.95, 0.5, 0.1]], mango: [0.07, [0.92, 0.72, 0.16]], fig: [0.045, [0.3, 0.13, 0.36]] }, unitBall = blob(10, 7, (d, q) => q.copy(d));
  const heapAt = (n, R, H, seed) => { const r = rng(seed), out = []; for (let j = 0; j < n; j++) { const a = j * 2.4 + r() * 0.5, rr = R * Math.sqrt((j + 0.5) / n) * (0.8 + 0.3 * r()), kind = j % 5 === 0 ? 'melon' : j % 2 ? 'orange' : 'mango'; out.push({ kind, x: Math.cos(a) * rr, z: Math.sin(a) * rr, y: FRUIT[kind][0] + H * Math.max(0, 1 - rr / R) * (0.6 + 0.4 * r()) }); } return out; };
  const squatK = (k, pt, yaw, o) => { const r = rightOf(yaw); return Object.assign({ p: [pt[0], pt[1] + 0.36 * k, pt[2]], yaw, lean: 0.3, roll: 0, sp: [0.2, 0, 0], fL: [pt[0] - r[0] * 0.13 * k, pt[1], pt[2] - r[2] * 0.13 * k], fR: [pt[0] + r[0] * 0.13 * k, pt[1], pt[2] + r[2] * 0.13 * k], fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.3, -0.6], kR: [1, 0.3, 0.6] }, o); };
  const tuck = { fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 };
  const D15b = {};                                                                    /* what beat 16 needs to know of how beat 15 ended */
  { const E0 = [-7.7, FY, -17.45], E1 = [-7.85, FY, -16.05], MM = mouth(-0.12), BRm = mouth(-0.3, -0.05), HEAP = mouth(-0.75, 0.62), yToB = dirYaw(BRm[0] - E1[0], BRm[2] - E1[2]), yToM = yToB + PI, yOut = dirYaw(DAC[0], DAC[2]);
    const tSee = 3.4, D12 = dialog(5.0, [[0, '3.12']]), tPan = D12.t['3.12'], tPanic = tPan + 0.25, tGrabM = 7.4, D13 = dialog(8.5, [[0, '3.13']]);
    const tF1 = D13.end + 0.55, tF2 = tF1 + 1.35, tF3 = tF2 + 1.4, tHit3 = tF3 + 0.52, tWipe = tHit3 + 0.5, tWalk = tWipe + 1.5, tAt = tWalk + 1.9, D14 = dialog(tAt + 0.25, [[0, '3.14']]), tCut = D14.t['3.14'] + 1.45, tLand = tCut + 0.95;
    const tPip = tCut + 1.7, tBury = tCut + 3.5, D15 = dialog(tBury + 0.8, [[0, '3.15']]), tHead = D15.end + 0.55, D16 = dialog(tHead + 0.55, [[0, '3.16']]), tTick = D16.end + 0.6, TT = tTick + 2.7, t = Object.assign({}, D12.t, D13.t, D14.t, D15.t, D16.t), e = Object.assign({}, D12.e, D13.e, D14.e, D15.e, D16.e);
    const thAt = (tl) => { const u = (tl - tCut) / 0.95; if (u <= 0) return 0; if (u < 1) return TH * u * u; return TH - 0.035 * Math.sin(Math.min((tl - tLand) / 0.3, 1) * PI); };
    /* ---- Manny: out of the shade under the roof; and what he gets for it ---- */
    const KM = walk(1, tSee, 2.3, lineTo(E0, E1), { stride: 0.42, hz: 0.345 }), m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o)), hdB = up3(BRm, 1.5), pE = up3(E1, 0.655), lk = (to, nod, tilt) => lookHd(pE, yToB, 1, to, nod, tilt);
    KM.unshift(Object.assign({}, KM[0], REST, { t: 0, e: 'hold', show: 0, form: 1, sash: 1, band: 1, pack: 1, pk: [0, 0], cL: 0, cR: 0, cg: 0.25, glow: 2.6, hd: [0.1, 0, 0], brow: 0.3, lid: [0.1, 0.15], tl: [0.3, 0.12, 0.6], tlw: 0 })); KM.push({ t: tSee - 0.05, e: 'hold', show: 1 });
    KM.push({ t: tSee + 1.4, e: 'io', glow: 2.6 }, { t: tSee + 2.6, e: 'io', glow: 0.6 });
    m(tSee + 1.2, { hd: [0.05, -0.3, 0], brow: 0.5 }); m(tSee + 2.3, { hd: lk(hdB), brow: 0.6, lid: [0.1, 0.1] });
    KM.push(stand(tSee + 2.5, 1, E1, yToB, { set: { ...HANGM, hd: lk(hdB), brow: 0.6, tl: [0.3, 0.12, 0.6] } }));
    /* they scream; he looks behind him for the panther; a wave */
    m(tPanic + 0.3, { hd: lk(hdB), brow: 0.95, lid: [0, 0.05], jaw: 0.2 }); m(tPanic + 0.9, { hd: [0, -1.1, 0], sp: [0, -0.5, 0] }); m(tPanic + 1.6, { hd: [0, -1.1, 0], sp: [0, -0.5, 0] }); m(tPanic + 2.1, { hd: lk(hdB), sp: [0, 0, 0], brow: 0.4, jaw: 0 });
    held(KM, tGrabM - 0.2, 'hR', 'eR', 'gR', 'sR'); m(tGrabM + 0.2, { hR: [0.3, 0.3, 0.34], eR: [-0.2, -0.8, 0.6], gR: 0.1, sR: 0.8, brow: 0.7 }); m(tGrabM + 0.45, { hR: [0.3, 0.34, 0.2] }); m(tGrabM + 0.7, { hR: [0.3, 0.3, 0.38] }); m(tGrabM + 0.95, { hR: [0.3, 0.34, 0.2] }); m(t['3.13'] + 0.3, { hR: HANGM.hR, eR: REST.eR, gR: REST.gR, sR: REST.sR, brow: 0.2, lid: [0.1, 0.15] });
    m(e['3.13'], { hd: lk(hdB), brow: 0.6 });
    /* a melon: he ducks it */
    held(KM, tF1 + 0.25, 'p', 'lean', 'sp', 'fL', 'fR', 'hL', 'hR', 'kL', 'kR', 'eL', 'eR'); m(tF1 + 0.45, Object.assign(squatK(1, E1, yToB, { e: 'out', lean: 0.5, sp: [0.4, 0, 0], hd: [0.5, 0, 0], brow: 0.95, lid: [0.9, 0.8], jaw: 0.4, hL: [0.2, 0.44, -0.3], hR: [0.2, 0.44, 0.3], eL: [0, -0.3, -1], eR: [0, -0.3, 1], gL: 0.2, gR: 0.2 })));
    m(tF1 + 0.85, { hd: [0.3, 0, 0], lid: [0.3, 0.3] }); KM.push(stand(tF1 + 1.2, 1, E1, yToB, { set: { ...HANGM, eL: REST.eL, eR: REST.eR, hd: lk(hdB), brow: 0.8, lid: [0, 0.1], jaw: 0.2, tl: [0.3, 0.12, 0.6] } }));
    /* a fig, low: he jumps it */
    held(KM, tF2 + 0.3, 'p', 'fL', 'fR', 'lean', 'fwL', 'fwR', 'hL', 'hR'); m(tF2 + 0.4, { e: 'in', p: up3(E1, 0.5), lean: 0.2 });
    m(tF2 + 0.58, Object.assign({ e: 'out', p: up3(E1, 1.0), lean: 0.1, hL: [0.2, 0.3, -0.5], hR: [0.2, 0.3, 0.5], hd: [0.5, 0, 0], brow: 0.9 }, { fL: Sp('p', 0.16, -0.26, -0.15), fR: Sp('p', 0.16, -0.26, 0.15), fwL: 0, fwR: 0 }));
    KM.push(stand(tF2 + 0.82, 1, E1, yToB, { set: { e: 'in', p: up3(E1, 0.52), lean: 0.25, hL: [0.2, 0.1, -0.4], hR: [0.2, 0.1, 0.4], hd: [0.3, 0, 0], tl: [0.3, 0.12, 0.6] } })); m(tF2 + 1.0, { e: 'out', p: pE, lean: 0, hL: HANGM.hL, hR: HANGM.hR, hd: lk(hdB), brow: 0.7, lid: [0.1, 0.1] });
    /* "Wait," a hand up: and an orange, in the face */
    m(tF3 + 0.2, { hR: [0.36, 0.3, 0.3], eR: [-0.2, -0.8, 0.6], gR: 0, sR: 1, jaw: 0.4, brow: 0.6 }); m(tHit3 - 0.04, { hR: [0.36, 0.3, 0.3], hd: lk(hdB), lean: 0, sp: [0, 0, 0] });
    const E2 = [E1[0] - Math.cos(yToB) * 0.22, FY, E1[2] + Math.sin(yToB) * 0.22], pE2 = up3(E2, 0.655);
    m(tHit3 + 0.07, { e: 'out', hd: [-0.55, 0, 0.1], sp: [-0.3, 0, 0], lean: -0.14, lid: [1, 1], jaw: 0.6, brow: 0.3, hL: [0.1, -0.2, -0.5], hR: [0.1, -0.1, 0.55] });
    { const r = rightOf(yToB); held(KM, tHit3 + 0.02, 'p', 'fL', 'fR'); KM.push({ t: tHit3 + 0.14, e: 'lin', fR: [E2[0] + r[0] * 0.09, FY + 0.04, E2[2] + r[2] * 0.09] }, { t: tHit3 + 0.24, e: 'lin', fR: [E2[0] + r[0] * 0.09, FY, E2[2] + r[2] * 0.09] }, { t: tHit3 + 0.26, e: 'lin', fL: [E1[0] - r[0] * 0.09, FY, E1[2] - r[2] * 0.09] }, { t: tHit3 + 0.36, e: 'lin', fL: [E2[0] - r[0] * 0.09, FY + 0.04, E2[2] - r[2] * 0.09] }, { t: tHit3 + 0.46, e: 'lin', fL: [E2[0] - r[0] * 0.09, FY, E2[2] - r[2] * 0.09] }); m(tHit3 + 0.4, { p: pE2 }); }
    /* he wipes it off with the back of his arm; shakes his head; and goes to them, hands out, to be seen properly */
    m(tWipe, { hd: [0.2, 0, 0], sp: [0.1, 0, 0], lean: 0, hR: [0.3, 0.26, 0.02], eR: [-0.1, -0.5, 1], gR: 0.5, sR: 0.2, hL: HANGM.hL, lid: [1, 1], jaw: 0.2, brow: -0.3 }); m(tWipe + 0.4, { hR: [0.3, 0.3, -0.16], hd: [0.2, -0.3, 0] }); m(tWipe + 0.75, { hR: [0.3, 0.22, 0.2], hd: [0.2, 0.2, 0], lid: [0.4, 0.4] });
    m(tWipe + 1.0, { hd: [0.1, 0.5, 0] }); m(tWipe + 1.15, { hd: [0.1, -0.5, 0] }); m(tWipe + 1.3, { hd: lk(hdB), hR: HANGM.hR, eR: REST.eR, gR: REST.gR, lid: [0.1, 0.15], brow: 0.5, jaw: 0 });
    held(KM, tWalk - 0.02, 'p', 'yaw', 'lean', 'fL', 'fR', 'hL', 'hR', 'sp', 'fwL', 'fwR'); for (const q of walk(1, tWalk, tAt - tWalk, lineTo(E2, MM), { stride: 0.4, hands: false, hz: 0.345 })) KM.push(q);
    m(tWalk + 0.4, { hL: [0.3, -0.1, -0.4], hR: [0.3, -0.1, 0.4], eL: REST.eL, eR: REST.eR, gL: 0.05, gR: 0.05, sL: 0.8, sR: 0.8, hd: [0.05, 0, 0], brow: 0.8 }); m(tAt, { hL: [0.3, -0.1, -0.4], hR: [0.3, -0.1, 0.4] });
    KM.push(stand(tAt + 0.1, 1, MM, yOut, { set: { hL: [0.3, -0.1, -0.4], hR: [0.3, -0.1, 0.4], gL: 0.05, gR: 0.05, sL: 0.8, sR: 0.8, hd: [0.05, 0, 0], brow: 0.8, lid: [0.05, 0.1], tl: [0.3, 0.12, 0.6] } }));
    /* "It's me! It's Manny!": both arms over his head, twice; and the third time they come down wide, with ten claws on the ends of them, through the ropes either side of him */
    const UPW = (a) => ({ hL: [0.16, 0.72, -0.2 - a], hR: [0.16, 0.72, 0.2 + a], eL: [0.2, -0.4, -1], eR: [0.2, -0.4, 1], gL: 0, gR: 0, sL: 1, sR: 1 }), cutR = brPt(0, 0.14, -0.5, 0.78), cutL = brPt(0, 0.14, 0.5, 0.78);
    for (let i = 0; i < 5; i++) m(t['3.14'] + 0.05 + i * 0.26, Object.assign({ brow: 0.9, lid: [0, 0.05] }, UPW(i % 2 ? 0.34 : 0)));
    m(tCut - 0.14, Object.assign({ sp: [-0.1, 0, 0] }, UPW(0.3))); KM.push({ t: tCut - 0.12, e: 'lin', cL: 0, cR: 0, cg: 0.25 }, { t: tCut - 0.04, e: 'out', cL: 1, cR: 1, cg: 2.4 }, { t: tCut + 1.5, e: 'io', cg: 0.3 });
    m(tCut + 0.02, { e: 'in', hL: Wd(cutL[0], cutL[1] + 0.02, cutL[2]), hR: Wd(cutR[0], cutR[1] + 0.02, cutR[2]), eL: [-0.2, -0.4, -1], eR: [-0.2, -0.4, 1], sp: [0.15, 0, 0], brow: 0.9 });
    m(tCut + 0.16, { hL: [0.2, -0.25, -0.62], hR: [0.2, -0.25, 0.62], sp: [0.1, 0, 0] });
    /* the bridge is not there. He looks at where it was; at his hands; over the edge */
    m(tCut + 0.5, { hd: [0.1, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.4, hL: [0.2, -0.25, -0.62], hR: [0.2, -0.25, 0.62] }); m(tCut + 1.1, { hd: [0.5, 0, 0], sp: [0.25, 0, 0], lean: 0.12 }); m(tBury - 0.6, { hd: [0.6, 0, 0], sp: [0.3, 0, 0], lean: 0.14, jaw: 0.5 });
    m(tBury + 0.3, Object.assign({ hd: [0.3, 0, 0], sp: [0.15, 0, 0], lean: 0.05, jaw: 0.1, brow: 0.9 }, { hL: [0.4, 0.0, -0.3], hR: [0.4, 0.0, 0.3], eL: [-0.2, -0.8, -0.6], eR: [-0.2, -0.8, 0.6] }));
    m(t['3.15'] + 0.3, { hd: [0.55, 0, 0], sp: [0.3, 0, 0], lean: 0.14, brow: 0.6 }); m(t['3.15'] + 0.9, { hd: [0.25, 0, 0], hL: [0.42, 0.12, -0.26], hR: [0.42, 0.12, 0.26], sp: [0.15, 0, 0] }); m(t['3.15'] + 1.8, { hd: [0.25, 0, 0] }); m(t['3.15'] + 2.2, { hd: [0.55, 0, 0], sp: [0.3, 0, 0], hL: [0.3, -0.2, -0.5], hR: [0.3, -0.2, 0.5], brow: 0.3 }); m(e['3.15'] + 0.3, { hd: [0.55, 0, 0] });
    m(tTick - 0.3, { hd: [0.5, 0, 0], sp: [0.3, 0, 0], lean: 0.14, hL: [0.3, -0.2, -0.5], hR: [0.3, -0.2, 0.5], roll: 0 });
    /* a small hand comes round from the bag */
    /* tickled: he hunches and shakes, and his hands go out wide and low, away from himself and from her: nothing of his is between us and what her hand is doing on his chest */
    const OUTL = (d) => [0.16, -0.36 + d, -0.72], OUTR = (d) => [0.16, -0.4 + d, 0.72];
    m(tTick + 0.25, { e: 'out', lean: 0.1, roll: 0.06, sp: [0.3, 0.12, 0.1], hL: OUTL(0), hR: OUTR(0), eL: [-0.8, -0.2, -0.6], eR: [-0.8, -0.2, 0.6], gL: 0.1, gR: 0.1, sL: 1, sR: 1, hd: [0.35, 0.3, 0.25], lid: [1, 0.9], brow: 0.6, jaw: 0.7 });
    for (let i = 0; i < 9; i++) m(tTick + 0.37 + i * 0.13, { e: 'io', sp: [0.3 + (i % 2 ? 0.1 : -0.06), i % 2 ? 0.2 : 0.04, 0.1], hd: [0.35 + (i % 2 ? 0.1 : -0.08), 0.3, 0.25], jaw: i % 2 ? 0.85 : 0.5, hL: OUTL(i % 2 ? 0.05 : -0.03), hR: OUTR(i % 2 ? -0.03 : 0.05) });
    KM.push({ t: tTick + 0.85, e: 'io', cL: 1, cR: 1 }, { t: tTick + 1.3, e: 'io', cL: 0, cR: 0, cg: 0.25 });      /* (they go in as his laugh runs out: the clicks are at its end) */
    /* he straightens first, hands out wide; only then do they go down by his sides, shut tight (straight down from where she tickled him, the right one went through his own hip: 8 cm, half a second) */
    held(KM, tTick + 1.25, 'lid', 'brow'); held(KM, tTick + 1.4, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'roll', 'lean');
    m(tTick + 1.75, { lean: 0, roll: 0, sp: [0.05, 0, 0], hd: [0.2, 0, 0], lid: [0.2, 0.2], jaw: 0.1, brow: 0.5, hL: [0.1, -0.42, -0.52], hR: [0.1, -0.42, 0.52], eL: REST.eL, eR: REST.eR, gL: 1, gR: 1, sL: 0.3, sR: 0.3 });
    m(tTick + 2.1, { hL: [0.02, -0.66, -0.36], hR: [0.02, -0.66, 0.36], sL: 0.1, sR: 0.1 });
    m(tTick + 2.3, { hd: [0.5, 0, 0], brow: 0.8, jaw: 0.25 }); m(TT + 0.5, { hd: [0.5, 0, 0] });
    KM.push({ t: tPip - 0.15, e: 'lin', pk: [0, 0.6] }, { t: tPip + 0.1, e: 'out', pk: [1, 0] });
    /* ---- Pip: asleep in the bag, until the noise. Then up over his shoulder; and she knows what to do about claws ---- */
    const UPB = { rp: [-0.1, -0.13, 0.07], roll: 0.38, lean: 0.12, sp: [0.1, 0, 0] }, onSh = { hL: Sp('mc', -0.01, 0.2, -0.14), hR: Sp('mc', 0.02, 0.19, 0.2) }, KP = [], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    KP.push(Object.assign({}, REST, { t: 0, e: 'hold', show: 0, ride: 1, ryaw: 0, tuck: 1, rp: [-0.125, -0.3, 0.05], roll: 0.1, lean: 0, sp: [0, 0, 0], hd: [-0.15, 0, 0], hL: [0.12, -0.12, -0.08], hR: [0.12, -0.12, 0.08], eL: [-0.3, -1, -0.5], eR: [-0.3, -1, 0.5], gL: 0.7, gR: 0.7, brow: 0.3, lid: [0.5, 0.4] }));
    p(tPip - 0.03, { e: 'hold', show: 1 }); held(KP, tPip - 0.03, 'rp', 'roll', 'lean', 'sp', 'hL', 'hR', 'hd', 'brow', 'lid');
    p(tPip + 0.11, { e: 'lin', rp: [-0.12, -0.14, 0.09], roll: 0.3, lean: 0, sp: [0.05, 0, 0], hd: [0, 0.2, 0], hL: Sp('mc', -0.13, 0.22, -0.13), hR: Sp('mc', -0.12, 0.22, 0.2) });
    p(tPip + 0.3, Object.assign({ e: 'out', hd: [0.2, 0.35, 0], brow: 0.8, lid: [0.1, 0.1] }, UPB, onSh, { rp: [-0.1, -0.1, 0.07] })); p(tBury - 0.3, Object.assign({ hd: [0.5, 0.3, 0], brow: 0.9, lid: [0, 0.05] }, UPB));
    p(t['3.15'] + 1.0, { hd: [0.2, 0.75, 0], brow: 0.3, lid: [0.3, 0.25] }); p(e['3.15'], { hd: [0.2, 0.75, 0] }); p(tTick - 0.6, { hd: [0.3, 0.6, -0.1], brow: -0.1, lid: [0.4, 0.3] });
    /* she comes up further over his shoulder, and her free hand goes down the front of him to his ribs: fingers going, where his own arms are not in the way of our seeing it */
    const UPT = { rp: [-0.06, -0.06, 0.1], roll: 0.5, lean: 0.3, sp: [0.2, 0, 0] }, TK2 = (d) => Sp('mc', 0.065, 0.03 + d, 0.13);
    held(KP, tTick - 0.3, 'hR', 'eR', 'gR', 'sR', 'rp', 'roll', 'lean', 'sp'); p(tTick - 0.02, Object.assign({ e: 'out' }, UPT));
    for (let i = 0; i < 10; i++) p(tTick - 0.02 + i * 0.1, { e: 'io', hR: TK2(i % 2 ? 0.03 : -0.02), eR: [0.6, 0.2, 1], gR: i % 2 ? 0.62 : 0.12, sR: 1, brow: 0.6, jaw: i % 2 ? 0.5 : 0.3 });
    held(KP, tTick + 1.0, 'rp', 'roll', 'lean', 'sp', 'hL'); p(tTick + 1.4, Object.assign({ gR: 0.7, sR: 0.1, eR: [-0.3, -1, 0.5], hd: [0.1, 0.4, 0], brow: 0.5, lid: [0.2, 0.2], jaw: 0 }, UPB, onSh)); p(TT + 0.5, { hd: [0.1, 0.4, 0] });
    /* ---- Brak: breakfast; a melon; "Get behind me!"; back along the bridge as it comes for him; and down with the bridge ---- */
    const KB = [], b = (tt, o) => KB.push(Object.assign({ t: tt, e: 'io' }, o)), kB = 1.2, B0 = mouth(-0.55, -0.1), yIn = dirYaw(-DAC[0], -DAC[2]), yBM = dirYaw(E1[0] - BRm[0], E1[2] - BRm[2]), pB = up3(BRm, 0.655 * kB), lb = (to, nod, tilt) => lookHd(pB, yBM, kB, to, nod, tilt), hdM = up3(E1, 1.2);
    const W0 = { wL: [0, 0, 0], wR: [0, 0, 0] }, OVER = { hL: [0.36, 0.06, -0.21], hR: [0.36, 0.06, 0.21], eL: [-0.2, -0.6, -1], eR: [-0.2, -0.6, 1], gL: 0.2, gR: 0.2, sL: 0.6, sR: 0.6, wL: [-1, -1.2, 0], wR: [-1, -1.2, 0] }, HIGH = { hL: [0.05, 0.7, -0.21], hR: [0.05, 0.7, 0.21], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], ...W0 };      /* (the wrists in OVER: tools/palm.py. A hand on each side of it, fingers forward and thumbs up. With the wrists straight both hands lay on top of it, fingers through each other, 4.7 cm) */      /* a melon held in both hands in front of his chest; and up behind his head, to throw */
    KB.push(stand(0, kB, B0, yIn + 0.5, { set: { e: 'hold', show: 1, tl: [0.3, 0.12, 0.5], hL: HANG.hL, hR: [0.3, 0.26, 0.12], eR: [-0.2, -0.8, 0.6], gR: 0.6, hd: [0.2, 0, 0], brow: 0.3, lid: [0.3, 0.3], free: 0 } }));
    for (let i = 0; i < 6; i++) { b(0.5 + i * 0.75, { jaw: 0.5, hR: [0.3, 0.3, 0.1] }); b(0.85 + i * 0.75, { jaw: 0.1, hR: [0.3, 0.2, 0.14] }); }
    held(KB, tPanic - 0.05, 'p', 'yaw', 'fL', 'fR', 'hR', 'hd', 'jaw', 'brow', 'lid'); b(tPanic + 0.15, { e: 'out', hd: [0, 0.6, 0], brow: 0.95, lid: [0, 0], jaw: 0.6, hR: [0.2, -0.2, 0.4], gR: 0.2 });
    KB.push({ t: tPanic + 0.45, e: 'lin', p: up3(BRm, 0.75 * kB), yaw: (yIn + 0.5 + yBM) / 2, ...tuck }); KB.push(stand(tPanic + 0.7, kB, BRm, yBM, { set: { hd: lb(hdM), brow: 0.95, lid: [0, 0], jaw: 0.3, tl: [0.3, 0.12, 0.5], hR: [0.2, -0.2, 0.4], gR: 0.2 } }));
    /* down to the heap for a melon, and up with it */
    b(tGrabM - 0.3, { hd: lb(hdM), jaw: 0.3 }); held(KB, tGrabM - 0.25, 'p', 'lean', 'sp', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR');
    const LUN = up3(mix3(BRm, HEAP, 0.4), 0.52 * kB), HTOP = 0.66;      /* HTOP: how high above the boards a melon sits that is on top of the heap: his hands come down on that one, not into the heap for one */ b(tGrabM, { p: LUN, lean: 0.45, sp: [0.3, 0.9, 0], hL: Wd(HEAP[0] - 0.14, FY + HTOP, HEAP[2] + 0.14), hR: Wd(HEAP[0] + 0.14, FY + HTOP, HEAP[2] - 0.12), eL: [-0.3, -0.5, -1], eR: [-0.3, -0.5, 1], gL: 0.2, gR: 0.2, hd: [0.3, 0.5, 0], jaw: 0, ...W0 });
    b(tGrabM + 0.55, Object.assign({ p: pB, lean: -0.05, sp: [-0.1, 0, 0], hd: lb(hdM), brow: -0.6, lid: [0.1, 0.2], jaw: 0.2 }, OVER)); b(t['3.13'] + 0.9, Object.assign({ hd: lb(hdM) }, OVER));
    b(t['3.13'] + 1.2, { hd: [0, -0.9, 0], sp: [-0.1, -0.4, 0], brow: -0.3 }); b(e['3.13'] - 0.2, { hd: [0, -0.9, 0], sp: [-0.1, -0.4, 0] }); b(e['3.13'] + 0.15, { hd: lb(hdM), sp: [-0.25, 0, 0], lean: -0.15, brow: -0.7 });
    /* a throw: up over his head and back with it, all of him leaning back; a beat; then forward with everything, the melon leaving his hands at tt; and his arms carry on down after it */
    const hurl = (tt) => { b(tt - 0.58, Object.assign({}, OVER)); b(tt - 0.26, Object.assign({ lean: -0.24, sp: [-0.34, 0, 0], hd: [-0.2, 0, 0], jaw: 0.1 }, OVER, HIGH)); b(tt - 0.1, Object.assign({ lean: -0.3, sp: [-0.4, 0, 0] }, OVER, { hL: [-0.02, 0.72, -0.21], hR: [-0.02, 0.72, 0.21], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1] }, W0));
      b(tt + 0.03, { e: 'lin', lean: 0.32, sp: [0.4, 0, 0], hd: [0.15, 0, 0], hL: [0.56, 0.34, -0.19], hR: [0.56, 0.34, 0.19], eL: [-0.2, -0.6, -1], eR: [-0.2, -0.6, 1], gL: 0, gR: 0, sL: 1, sR: 1, jaw: 0.7 });
      b(tt + 0.2, { e: 'out', lean: 0.46, sp: [0.5, 0, 0], hL: [0.5, -0.16, -0.24], hR: [0.5, -0.16, 0.24] }); b(tt + 0.42, { lean: 0.42, sp: [0.45, 0, 0], hL: [0.46, -0.22, -0.26], hR: [0.46, -0.22, 0.26] });
      b(tt + 0.85, { lean: 0, sp: [0, 0, 0], hd: lb(hdM), hL: HANG.hL, hR: HANG.hR, eL: REST.eL, eR: REST.eR, gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2, jaw: 0.2 }); };
    hurl(tF1);
    /* another; and that one goes too */
    const tG2 = tF1 + 1.3, tF4 = tHit3 + 0.75;
    held(KB, tG2 - 0.3, 'p', 'lean', 'sp', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'hd'); b(tG2, { p: LUN, lean: 0.45, sp: [0.3, 0.9, 0], hL: Wd(HEAP[0] - 0.16, FY + HTOP, HEAP[2] + 0.06), hR: Wd(HEAP[0] + 0.1, FY + HTOP, HEAP[2] - 0.16), eL: [-0.3, -0.5, -1], eR: [-0.3, -0.5, 1], gL: 0.2, gR: 0.2, hd: [0.3, 0.5, 0], ...W0 });
    b(tG2 + 0.55, Object.assign({ p: pB, lean: -0.05, sp: [-0.1, 0, 0], hd: lb(hdM), brow: -0.6 }, OVER)); b(tF4 - 0.4, Object.assign({ hd: lb(hdM) }, OVER)); hurl(tF4);
    /* it is coming this way. Back along the bridge, a hand on the rope; and a third melon, from the heap he passes */
    const xB = 2.75, SB = -0.27, Bb = brPt(0, xB, SB), wB = pathOf((u) => { const x = lerp(-0.3, xB, u); return x < 0 ? mouth(x, -0.05 + (SB + 0.05) * sat((x + 0.3) / 0.3)) : brPt(0, x, SB); }, 24);      /* SB: he keeps to the west side of the boards; the heaps lie along the east side */
    held(KB, tWalk - 0.25, 'p', 'yaw', 'lean', 'fL', 'fR', 'hL', 'hR', 'sp', 'fwL', 'fwR', 'hd'); for (const q of walk(kB, tWalk - 0.2, 2.0, wB, { backward: true, stride: 0.34, hands: false })) KB.push(q);
    b(tWalk + 0.3, { hL: [0.3, 0.1, -0.4], hR: [0.3, 0.1, 0.4], eL: REST.eL, eR: REST.eR, gL: 0, gR: 0, sL: 1, sR: 1, brow: 0.95, lid: [0, 0], jaw: 0.4, hd: [0.1, 0, 0] });
    const H1 = brPt(0, 1.9, 0.2, 0.25), tG3 = tWalk + 1.25; b(tG3 - 0.3, { hR: [0.3, 0.1, 0.4], hL: [0.3, 0.1, -0.4], sp: [0, 0, 0], ...W0 }); b(tG3, { hL: Wd(H1[0], H1[1], H1[2]), eL: [0, -0.5, -1], gL: 0.3, sp: [0.3, 0.5, 0.2], hd: [0.3, 0.3, 0] }); b(tG3 + 0.5, Object.assign({ sp: [-0.1, 0, 0], hd: [0.1, 0, 0], brow: -0.4 }, OVER));
    KB.push(stand(tWalk + 1.85, kB, Bb, yIn, { set: Object.assign({ hd: [0.1, 0, 0], brow: 0.3, lid: [0.05, 0.1], jaw: 0.3, tl: [0.3, 0.12, 0.5] }, OVER) })); b(t['3.14'] + 0.9, Object.assign({ hd: [0.1, 0, 0], brow: 0.5 }, OVER));
    /* the bridge goes. He does not, for a moment. Then he does: onto it, where it now lies; down it on his seat; and off the end onto the sand */
    const pBb = up3(Bb, 0.655 * kB), onR = brPt(TH, xB, SB, 0.2 * kB + 0.06), offR = brPt(TH, 0.25, -0.1, 0.2 * kB + 0.06), sitB = [BS[0], 0.185 * kB, BS[2]];
    KB.push({ t: tCut - 0.02, e: 'hold', free: 1 }); held(KB, tCut, 'wL', 'wR'); b(tCut + 0.1, { hd: [0.1, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.5 }); b(tCut + 0.26, { e: 'in', p: pBb, hd: [0.7, 0, 0], sp: [0.3, 0, 0], jaw: 0.9, fL: Sp('p', 0.02, -0.56, -0.14), fR: Sp('p', 0.02, -0.56, 0.14), fwL: 0, fwR: 0 });
    for (const q of drop(tCut + 0.3, 0.85, pBb, onR, 6, 0.1)) KB.push(q);
    b(tCut + 0.7, Object.assign({ lean: -0.3, sp: [0.2, 0, 0], hd: [0.3, 0, 0], fL: Sp('r', 0.4, -0.3, -0.2), fR: Sp('r', 0.4, -0.3, 0.2), kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4], fpL: -0.3, fpR: -0.3, lid: [0.9, 0.8] }, OVER, { hL: [0.2, 0.6, -0.5], hR: [0.2, 0.6, 0.5] }, W0));
    b(tCut + 1.17, { e: 'lin', p: onR, lean: -0.45, sp: [0.4, 0, 0], fL: Sp('r', 0.5, -0.42, -0.2), fR: Sp('r', 0.5, -0.42, 0.2), hL: Sp('r', 0.1, 0.3, -0.5), hR: Sp('r', 0.1, 0.3, 0.5), eL: REST.eL, eR: REST.eR, gL: 0, gR: 0, jaw: 0.9, lid: [0, 0], brow: 0.95, hd: [0.2, 0, 0] });
    KB.push({ t: tCut + 1.75, e: 'in', p: offR, lean: -0.5 }, { t: tCut + 1.95, e: 'lin', p: up3(sitB, 0.2), lean: -0.2, fL: Sp('r', 0.5, -0.2, -0.2), fR: Sp('r', 0.5, -0.2, 0.2) }, { t: tCut + 2.08, e: 'lin', p: sitB, lean: -0.25, sp: [0.4, 0, 0], fL: Sp('r', 0.5, -0.18, -0.2), fR: Sp('r', 0.5, -0.18, 0.2), fpL: -0.5, fpR: -0.5, hL: Sp('r', -0.2, 0.03, -0.4), hR: Sp('r', -0.2, 0.03, 0.4), jaw: 0.5, lid: [1, 0.8] });
    KB.push({ t: tCut + 2.1, e: 'hold', free: 0 });
    /* he hears it; looks round and up; arms over his head; and it has him */
    b(tCut + 2.45, { hd: [0.1, 0, 0], lid: [0.3, 0.3], jaw: 0.2 }); b(tCut + 2.75, { e: 'out', hd: [-0.5, 1.1, 0], sp: [0.2, 0.6, 0], brow: 0.95, lid: [0, 0], jaw: 0.7 });
    b(tCut + 3.05, { hL: [0.1, 0.6, -0.2], hR: [0.1, 0.6, 0.2], eL: [0, -0.3, -1], eR: [0, -0.3, 1], hd: [0.4, 0.3, 0], sp: [0.5, 0.2, 0], lean: 0, lid: [1, 1] });
    b(tCut + 3.35, { e: 'in', p: [BS[0] + DAC[0] * 0.2, 0.17 * kB, BS[2] + DAC[2] * 0.2], lean: -1.35, sp: [0.1, 0, 0], hd: [0.2, 0, 0], hL: Sp('r', 0.1, 0.25, -0.4), hR: Sp('r', 0.1, 0.25, 0.4), fL: Sp('r', 0.6, 0.0, -0.2), fR: Sp('r', 0.6, 0.0, 0.2), kL: [0.3, 1, -0.3], kR: [0.3, 1, 0.3], fpL: -0.6, fpR: -0.6, jaw: 0.3 });
    /* out of it comes his head */
    b(tHead - 0.25, { lean: -1.35, hd: [0.2, 0, 0], lid: [1, 1], jaw: 0.3 }); b(tHead + 0.2, { e: 'out', p: [BS[0] + DAC[0] * 0.1, 0.19 * kB, BS[2] + DAC[2] * 0.1], lean: -0.22, sp: [0.3, 0, 0], hd: [-0.1, 0, 0], lid: [0, 0], brow: 0.95, jaw: 0.5, hL: Sp('r', 0.2, 0.2, -0.4), hR: Sp('r', 0.2, 0.2, 0.4) });
    b(t['3.16'] - 0.1, { hd: [-0.4, 0.2, 0], brow: 0.95, jaw: 0.2 }); b(t['3.16'] + 0.5, { hR: Sp('r', 0.3, 0.75, 0.3), eR: [-0.2, -0.5, 1], gR: 0.9, sR: 0.1, hd: [-0.45, 0.2, 0] }); b(e['3.16'] + 0.2, { hR: Sp('r', 0.3, 0.75, 0.3), hd: [-0.45, 0.2, 0], jaw: 0.4 }); b(TT + 0.5, { hd: [-0.45, 0.2, 0] });
    D15b.brak = { p: [BS[0] + DAC[0] * 0.1, 0.19 * kB, BS[2] + DAC[2] * 0.1], yaw: yDn };
    /* ---- the troop at breakfast; and gone: two along the other bridge, two up onto the limb overhead (from where there are figs to throw), and the small one behind the trunk ---- */
    const eat = (K, t0, n, ph) => { for (let i = 0; i < n; i++) { K.push({ t: t0 + ph + i * 0.9, e: 'io', hR: [0.28, 0.32, 0.08], jaw: 0.55, hd: [0.25, 0, 0] }, { t: t0 + ph + 0.4 + i * 0.9, e: 'io', hR: [0.3, 0.05, 0.2], jaw: 0.1, hd: [0.1, i % 2 ? 0.25 : -0.25, 0] }); } };
    const flee = (k, K, t0, from, T_) => { const way = pathOf((u) => (u < 0.1 ? mix3(from, [-7.866, FY, -14.647], u / 0.1) : VIL.brBC(1 - (u - 0.1) / 0.9 * 0.75)), 40); held(K, t0, 'p', 'yaw', 'lean', 'fL', 'fR', 'sp', 'hL', 'hR', 'kL', 'kR', 'fwL', 'fwR'); for (const q of walk(k, t0 + 0.15, T_, way, { gait: 'run', hands: false })) K.push(q);
      K.push({ t: t0 + 0.2, e: 'out', hL: [0.1, 0.62, -0.42], hR: [0.1, 0.62, 0.42], eL: REST.eL, eR: REST.eR, jaw: 0.9, brow: 0.95, lid: [0, 0], hd: [-0.1, 0, 0] }, { t: t0 + T_ + 0.2, e: 'hold', show: 0 }); };
    const P1 = [-6.95, FY, -14.75], P2 = [-4.62, FY, -15.95], P3 = [-7.3, FY, -15.2], P4 = [-6.1, FY, -16.05], P5 = [-6.2, FY, -15.4], cHeap = [HEAP[0], FY + 0.4, HEAP[2]];
    const K1 = [squatK(1.0, P1, dirYaw(0.2, -1), Object.assign({}, REST, { t: 0, e: 'hold', show: 1, tl: [0.3, 0.12, 0.3], hL: [0.2, -0.3, -0.25], hR: [0.3, 0.05, 0.2], gR: 0.6 }))]; eat(K1, 0, 5, 0.2);
    const K3 = [squatK(1.06, P3, dirYaw(1, -0.3), Object.assign({}, REST, { t: 0, e: 'hold', show: 1, tl: [0.3, 0.12, 0.3], hL: [0.2, -0.3, -0.25], hR: [0.3, 0.05, 0.2], gR: 0.6 }))]; eat(K3, 0, 5, 0.6);
    K3.push({ t: tPanic - 0.35, e: 'io', hd: [0, -0.9, 0], jaw: 0.1 }, { t: tPanic - 0.12, e: 'out', hd: [-0.1, -0.9, 0], brow: 0.95, lid: [0, 0], jaw: 0.9 }); flee(1.06, K3, tPanic, P3, 2.6); K1.push({ t: tPanic + 0.1, e: 'out', hd: [0, 0.6, 0], brow: 0.95, lid: [0, 0], jaw: 0.9 }); flee(1.0, K1, tPanic + 0.35, P1, 2.7);
    /* the two who go up: a jump, a hand on the limb, and there they hang, legs drawn up, with the other hand for throwing */
    const hangK = (K, k, G, yaw, sw, o) => K.push(Object.assign({ e: 'io', p: [G[0], G[1] - 1.07 * k + 0.02 * sw, G[2]], yaw, lean: 0.1 * sw, roll: 0.05, hL: Wd(G[0], G[1], G[2]), eL: [0.2, -0.2, -1], gL: 1, fL: Sp('p', 0.22, -0.34, -0.12), fR: Sp('p', 0.14, -0.44, 0.12), fwL: 0, fwR: 0, fpL: 0, fpR: 0, kL: [1, 0.3, -0.5], kR: [1, 0.3, 0.5] }, o));
    const goUp = (K, k, t0, from, G, yaw) => { held(K, t0, 'p', 'yaw', 'lean', 'fL', 'fR', 'sp', 'hL', 'hR', 'kL', 'kR', 'fwL', 'fwR', 'eL', 'eR'); const under = [G[0], FY, G[2]];
      K.push({ t: t0 + 0.12, e: 'out', hd: [-0.2, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.9 }); for (const q of walk(k, t0 + 0.15, 0.55, lineTo(from, under), { gait: 'run', hands: false })) K.push(q);
      K.push({ t: t0 + 0.78, e: 'in', p: up3(under, 0.45 * k), lean: 0.2, hL: [0.2, 0.5, -0.3], hR: [0.2, 0.3, 0.3], eL: [0.2, -0.2, -1], gL: 0 }); hangK(K, k, G, yaw, 1.5, { t: t0 + 1.12, e: 'out', hR: [0.15, -0.5, 0.36], eR: REST.eR, hd: [0.1, 0, 0] }); hangK(K, k, G, yaw, -1, { t: t0 + 1.5 }); hangK(K, k, G, yaw, 0.5, { t: t0 + 1.9 }); hangK(K, k, G, yaw, 0, { t: t0 + 2.3 }); };
    const G2 = LC(-4.7).top, G5 = LC(-5.5).top, yH = (G) => dirYaw(E1[0] - G[0], E1[2] - G[2]);
    const K2 = [stand(0, 0.94, P2, dirYaw(-0.6, 0.6),      /* (he stood with a shin in the heap, and ran through the edge of it) */
       { set: { e: 'hold', show: 1, tl: [0.3, 0.12, 0.3], hR: [0.3, 0.05, 0.2], gR: 0.6 } })]; eat(K2, 0, 5, 0.4); goUp(K2, 0.94, tPanic + 0.2, P2, G2, yH(G2));
    const K5 = [squatK(0.98, P5, dirYaw(1, 1), Object.assign({}, REST, { t: 0, e: 'hold', show: 1, tl: [0.3, 0.12, 0.3], hL: [0.2, -0.3, -0.25], hR: [0.3, 0.05, 0.2], gR: 0.6 }))]; eat(K5, 0, 5, 0); goUp(K5, 0.98, tPanic + 0.45, P5, G5, yH(G5));
    /* throwing from up there: the free hand goes up into the leaves, comes back with a fig, and lets fly */
    const lob = (K, tt, k) => { K.push({ t: tt - 0.9, e: 'io', hR: [0.1, 0.7, 0.3], eR: [0.2, -0.2, 1], gR: 0.2 }, { t: tt - 0.5, e: 'io', hR: [-0.1, 0.4, 0.45], gR: 0.8 }, { t: tt - 0.2, e: 'io', hR: [-0.2, 0.42, 0.42], sp: [0, -0.4, 0] }, { t: tt + 0.05, e: 'lin', hR: [0.55, 0.2, 0.2], eR: [-0.2, -0.6, 1], gR: 0, sp: [0.2, 0.3, 0], jaw: 0.7 }, { t: tt + 0.5, e: 'io', hR: [0.15, -0.5, 0.36], eR: REST.eR, sp: [0, 0, 0], jaw: 0.2 }); };
    const tE4 = tHit3 + 1.25; lob(K5, tF2, 0.98); lob(K5, tE4, 0.98); lob(K2, tF3, 0.94);
    for (const [K, k, G] of [[K2, 0.94, G2], [K5, 0.98, G5]]) { K.push({ t: tPanic + 2.6, e: 'io', hd: [0.2, 0, 0], brow: 0.8, lid: [0.05, 0.1] }, { t: tWalk + 0.6, e: 'io', hd: [0.3, 0, 0] });
      /* it comes nearer: they draw their legs up out of its way */
      K.push({ t: tWalk + 1.4, e: 'io', p: [G[0], G[1] - 0.86 * k, G[2]], fL: Sp('p', 0.26, -0.16, -0.14), fR: Sp('p', 0.24, -0.2, 0.14), hd: [0.5, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.4, hR: [0.2, 0.5, 0.3], eR: [0.2, -0.2, 1], gR: 0.3 }, { t: tCut + 0.3, e: 'io', hd: [0.5, 0.3, 0] }, { t: tCut + 1.2, e: 'io', hd: [0.8, 0.6, 0], jaw: 0.7 }, { t: TT + 0.5, e: 'io', hd: [0.8, 0.6, 0] }); }
    /* the small one: round behind the trunk, and one eye out */
    const P4b = [-5.55, FY, -17.25], K4 = [squatK(0.72, P4, dirYaw(-0.3, 1), Object.assign({}, REST, { t: 0, e: 'hold', show: 1, tl: [0.3, 0.12, 0.3], hL: [0.2, -0.3, -0.25], hR: [0.3, 0.05, 0.2], gR: 0.6 }))]; eat(K4, 0, 5, 0.75);
    held(K4, tPanic + 0.3, 'p', 'yaw', 'lean', 'fL', 'fR', 'sp', 'hL', 'hR', 'kL', 'kR', 'fwL', 'fwR'); K4.push({ t: tPanic + 0.4, e: 'out', brow: 0.95, lid: [0, 0], jaw: 0.8, hd: [-0.1, 0, 0] });
    for (const q of walk(0.72, tPanic + 0.45, 0.9, pathOf((u) => { const a = lerp(1.1, -0.26, u); return [C.x + Math.cos(a) * 1.0, FY, C.z + Math.sin(a) * 1.1]; }, 16), { gait: 'run' })) K4.push(q);
    K4.push(squatK(0.72, P4b, dirYaw(-1, 0.5), { t: tPanic + 1.6, e: 'io', hL: [0.25, 0.1, -0.2], hR: [0.25, 0.1, 0.2], hd: [0.1, 0.5, 0], brow: 0.9, lid: [0, 0.05], jaw: 0.2 })); K4.push({ t: TT + 0.5, e: 'io', hd: [0.1, 0.5, 0] });
    /* ---- fruit. One mesh: the heap on the deck (it stays); three heaps along the bridge (they come down it); and what gets thrown ---- */
    const deckH = heapAt(16, 0.34, 0.26, 11), brH = [[1.9, 21, 12], [3.1, 22, 13], [4.3, 22, 14]].map(([x, n, sd]) => ({ x, list: heapAt(n, 0.3, 0.26, sd) })), NB = 65, thrown = [], NF = 16 + NB + 8, fr = batch(NF, unitBall, fruitM), uT = { value: 0 }, fxG = group(), G15 = group(fr.mesh);
    let fi = 0; const kinds = []; for (const f of deckH) { kinds.push(f.kind); fi++; } const slide = [];
    COL.thing('fruit', (emit) => { if (COL.shown(fr.mesh)) for (let i = 0; i < NF; i++) fr.at(i, emit); });      /* (all of it: the heap on the deck, what is in a hand or in the air, and what comes down the bridge: Brak is meant to be under that, not in it) */
    for (let h = 0; h < 3; h++) for (const f of brH[h].list) { const j = slide.length, rr = rng(500 + j), a = j * 2.4, rho = Math.sqrt((j + 0.5) / NB);      /* each one: where it lies on the bridge; when it lets go; and where in the pile over him it ends */
      slide.push({ i: fi, x: brH[h].x - f.x, side: 0.27 + f.z * 0.55, up: f.y, t0: tCut + 0.45 + h * 0.42 + rr() * 0.35, v: 0.9 + 0.3 * rr(), end: [BS[0] + DAC[0] * 0.3 + (-DAC[0] * Math.cos(a) * 1.0 + LAT[0] * Math.sin(a) * 0.72) * rho, FRUIT[f.kind][0] + 0.58 * Math.sqrt(Math.max(0, 1 - rho * rho)), BS[2] + DAC[2] * 0.3 + (-DAC[2] * Math.cos(a) * 1.0 + LAT[2] * Math.sin(a) * 0.72) * rho], rho, a }); kinds.push(f.kind); fi++; }
    const hdMn = up3(E1, 1.2), toss = (kind, tGrab, t0, T_, src, dst, h, after, who, bone) => { thrown.push({ i: fi, kind, tGrab, t0, T: T_, src, dst, h, after, who, bone }); kinds.push(kind); fi++; };
    /* where a thing to be thrown is, until it goes (asked every frame, with the time; f: its entry in `thrown`; r: its radius). over: between both palms, which hold2 puts on it (and lets go back to their keys once it has gone);
       inR: in the right hand, fingers round it. After it has gone, each says where it would be if it had not: that is where its flight starts from. */
    const PX = { position: new V3(), quaternion: new Q4() };
    const over = (R) => (out, tl, f, r) => { const tLet = Math.min(f.t0, f.tLet || 1e9);
      if (tl < f.tGrab) hold2(PX, R, r, { ease: sstep(f.tGrab - 0.2, f.tGrab, tl) }); else if (tl < tLet) hold2(PX, R, r); else { hold2(PX, R, r, { peek: 1 }); const v = 1 - sat((tl - tLet) / 0.12); if (v > 0) { out.copy(PX.position); hold2(PX, R, r, { ease: v }); return out; } }
      return out.copy(PX.position); };
    const inR = (R) => (out, tl, f, r) => { hold(PX, R, 'R', [r, r, r], { peek: tl < f.tGrab || tl >= f.t0 }); return out.copy(PX.position); };
    const west = (y) => [E1[0] - 1.9, y, E1[2] - 0.75];
    toss('melon', tGrabM, tF1, 0.56, over(cast.brak), [E1[0], FY + 1.5, E1[2]], 0.12, { fly: west(FY + 0.9), T: 0.42 }, null);            /* his first: over Manny's head, as it turns out */
    toss('fig', tF2 - 0.8, tF2, 0.55, inR(cast.t5), [E1[0] + 0.05, FY + 0.2, E1[2]], 0.15, { fly: west(FY + 0.05), T: 0.5 }, null);                 /* low: he jumps it */
    toss('orange', tF3 - 0.8, tF3, tHit3 - tF3, inR(cast.t2), [hdMn[0] + 0.1, hdMn[1] + 0.02, hdMn[2] + 0.06], 0.2, { splat: 1 }, null);                    /* and this one finds him */
    /* from somebody in the next tree, and in the one after: not seen until they are in the air.
       (These two used to say where they came from into the wrong vector: each sat, until it was thrown, wherever the fruit before it in the list had been put, and then set off from the middle of the oasis.) */
    toss('mango', tF1 + 0.5, tF1 + 0.5, 0.95, (out) => out.set(-1.5, 9.2, -8.5), [E1[0] + 0.5, FY + 0.07, E1[2] + 0.55], 0.6, { fly: [E1[0] - 0.8, FY + 0.07, E1[2] + 1.25], T: 0.6, h: 0.3 }, null);
    toss('orange', tF2 + 0.75, tF2 + 0.75, 0.9, (out) => out.set(-12.5, 8.6, -8.0), [E1[0] - 0.35, FY + 0.06, E1[2] - 0.6], 0.5, { splat: 1 }, null);
    toss('melon', tG2, tF4, 0.6, over(cast.brak), [E2[0], FY + 1.68, E2[2]], 0.15, { fly: west(FY + 0.9), T: 0.45 }, null);      /* (over his head: he is busy with the orange, and does not duck. At 1.45 it went through the top of it) */
    toss('fig', tE4 - 0.8, tE4, 0.5, inR(cast.t5), [E2[0] - 0.12, FY + 1.05, E2[2] - 0.1], 0.15, { fly: [E2[0] - 0.5, FY + 0.05, E2[2] - 0.5], T: 0.45, h: 0.2 }, null);        /* off the bag on his back */
    toss('melon', tG3, 1e9, 1, over(cast.brak), [0, 0, 0], 0, null, null); thrown[thrown.length - 1].tLet = tCut + 0.3;                                                                                           /* the third: he still has it when the bridge goes */
    for (let i = 0; i < NF; i++) { const c = FRUIT[kinds[i]][1], q = 0.85 + 0.3 * ((i * 0.618) % 1); fr.tint(i, c[0] * q, c[1] * q, c[2] * q); }
    const lit = [1, 0.95, 0.85], burst = (at, tt, col, n = 26) => ({ n, at, jit: 0.05, t: tt, dt: 0.03, dir: [-0.6, 0.5, -0.3], cone: 0.9, v: [0.8, 3.2], life: [0.4, 0.9], size: [0.03, 0.12], g: 5, drag: 1.5, col, a: 0.9 });
    fxG.add(sand([burst([hdMn[0] + 0.1, hdMn[1], hdMn[2] + 0.06], tHit3, [1.0, 0.55, 0.12], 34), burst([E1[0] - 0.35, FY + 0.08, E1[2] - 0.6], tF2 + 1.65, [1.0, 0.55, 0.12], 20),
      { n: 60, at: [END[0], 0.1, END[2]], jit: 0.5, jy: 0.1, t: tLand, dt: 0.08, dir: [0, 1, 0], cone: 0.9, v: [0.6, 2.6], life: [0.8, 1.8], size: [0.1, 0.6], g: 0.8, drag: 2, col: [1.15, 1.0, 0.8], a: 0.5 },
      { n: 40, at: [BS[0], 0.1, BS[2]], jit: 0.4, jy: 0.1, t: tCut + 2.08, dt: 0.06, dir: [-DAC[0], 0.8, -DAC[2]], cone: 0.8, v: [0.5, 2], life: [0.6, 1.4], size: [0.08, 0.5], g: 0.8, drag: 2, col: [1.15, 1.0, 0.8], a: 0.5 }], uT, lit));
    /* half a melon, for a hat */
    const hat = mesh(new T.SphereGeometry(0.115, 14, 8, 0, TAU, 0, PI / 2), new T.MeshStandardMaterial({ color: 0x4f8a34, roughness: 0.6, side: T.DoubleSide }), true); G15.add(hat); hat.visible = false;
    const _a = new V3(), _b = new V3(), cam0 = [-6.25, FY + 0.75, -15.2], azN = 12;
    /* a thrown thing that has missed: on from where it passed him to the point it was sent for (v 0..1); then, if that point is on the deck, it lies there; if not, it is a thing falling, at the speed it had, until the sand has it.
       (It used to stop 0.6 of the way further on and hang there: under the deck, out of sight from up here, but in the sky of the next sequence, which is played on the ground.) */
    const flyOn = (f, tl, r, out) => { const A = f.after, q = A.fly, hh = A.h || 0, tt = tl - f.t0 - f.T, v = tt / A.T, d = f.dst;
      if (v <= 1) return out.set(lerp(d[0], q[0], v), lerp(d[1], q[1], v) + hh * 4 * v * (1 - v), lerp(d[2], q[2], v));
      if (Math.hypot(q[0] - C.x, q[2] - C.z) < C.r - 0.1 && q[1] < FY + 0.3) return out.set(q[0], q[1], q[2]);
      const vx = (q[0] - d[0]) / A.T, vz = (q[2] - d[2]) / A.T, vy = (q[1] - d[1] - 4 * hh) / A.T;
      if (f.land === undefined) { let w = 0; for (; w < 5; w += 0.01) { const x = q[0] + vx * w, z = q[2] + vz * w; if (q[1] + vy * w - 4.9 * w * w <= O.h(x, z) + r) break; } f.land = w; }
      const w = Math.min(tt - A.T, f.land), x = q[0] + vx * w, z = q[2] + vz * w; return out.set(x, Math.max(q[1] + vy * w - 4.9 * w * w, O.h(x, z) + r), z); };
    const fruitAt = (tl, th) => { let k = 0; for (const f of deckH) { fr.set(k, HEAP[0] + f.x, FY + f.y, HEAP[2] + f.z, FRUIT[f.kind][0]); k++; }
      for (const s of slide) { const r = FRUIT[kinds[s.i]][0], dt = tl - s.t0; let x = s.x; if (dt > 0) x = s.x - 0.5 * 2.6 * dt * dt * s.v;
        if (x > 0.05) { O.bridgeAt(1 - x / BLEN, s.side, s.up - 0.2 * sat(dt * 2) * (s.up - r), _a); COL.outOf(_a, r); fr.set(s.i, _a.x, _a.y, _a.z, r); }
        else { const tOff = s.t0 + Math.sqrt(2 * (s.x - 0.05) / (2.6 * s.v)), u = sat((tl - tOff) / 0.4), pop = sstep(tHead - 0.1, tHead + 0.5, tl) * (s.rho < 0.5 ? 1 : 0), e2 = s.end; O.bridgeAt(1 - 0.05 / BLEN, s.side, r, _a);
          _b.set(e2[0] + (-DAC[0] * Math.cos(s.a) + LAT[0] * Math.sin(s.a)) * 0.6 * pop, e2[1] * (1 - pop) + r * pop, e2[2] + (-DAC[2] * Math.cos(s.a) + LAT[2] * Math.sin(s.a)) * 0.6 * pop); _a.lerp(_b, u); _a.y += 0.25 * 4 * u * (1 - u); COL.outOf(_a, r); fr.set(s.i, _a.x, _a.y, _a.z, r); } }      /* (he is under the heap, not in the fruit: each one that would be in him lies against him instead) */
      for (const f of thrown) { const r = FRUIT[f.kind][0];
        if (tl < f.tGrab) { f.src(_a, tl, f, r); fr.set(f.i, 0, -50, 0, r); }      /* (not there yet; but a hand may be on its way to it) */
        else if (tl < f.t0) { f.src(_a, tl, f, r);
          /* the one he never throws: out of his hands as the bridge goes, up, and down onto the sand beside where he ends; it rolls a little further when he comes up out of the heap */
          if (f.tLet && tl > f.tLet) { const u = sat((tl - f.tLet) / 1.9), pop = sstep(tHead - 0.1, tHead + 0.5, tl); _b.set(BS[0] - DAC[0] * 0.1 + LAT[0] * (0.8 + 0.5 * pop), r, BS[2] - DAC[2] * 0.1 + LAT[2] * (0.8 + 0.5 * pop)); _a.lerp(_b, u); _a.y += 1.2 * 4 * u * (1 - u) * (1 - u); }
          else { if (!f.s0) f.s0 = new V3(); f.s0.copy(_a); f.got = true; }      /* (where it was when last held is where its flight starts) */
          fr.set(f.i, _a.x, _a.y, _a.z, r); }
        else { if (!f.s0) f.s0 = new V3(); if (tl - f.t0 < 0.2 || !f.got) { f.src(_a, tl, f, r); if (!f.got) { f.s0.copy(_a); f.got = true; } } const u = (tl - f.t0) / f.T;      /* (the hands are let back to their keys; and if the film was not played through the throw, it starts from where they are now) */
          if (u <= 1) { _a.set(lerp(f.s0.x, f.dst[0], u), lerp(f.s0.y, f.dst[1], u) + f.h * 4 * u * (1 - u), lerp(f.s0.z, f.dst[2], u)); fr.set(f.i, _a.x, _a.y, _a.z, r); }
          else if (f.after && f.after.fly) { flyOn(f, tl, r, _a); COL.outOf(_a, r); fr.set(f.i, _a.x, _a.y, _a.z, r); }      /* (what has gone on past him and lies on the sand: beside whoever comes to stand there, not in his foot) */
          else fr.set(f.i, 0, -50, 0, r); } }
      fr.done(); };
    held(KM, tPip - 0.3, 'pk'); held(KM, tSee + 2.3, 'jaw', 'lid'); held(KM, tF3 + 0.1, 'jaw'); held(KM, tTick - 0.3, 'jaw', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'lid', 'brow'); held(KB, tPanic - 0.06, 'fwL', 'fwR', 'eR', 'gR');
    for (const [K, ts] of [[K2, [tF3]], [K5, [tF2, tE4]]]) { for (const tt of ts) held(K, tt - 1.0, 'hR', 'eR', 'gR', 'sp'); held(K, tWalk + 0.9, 'p', 'fL', 'fR', 'hR', 'eR', 'gR'); }
    sequence({ id: 'panther', dur: TT, place: 'oasis', look: 'morning', cast: { manny: KM, pip: KP, brak: KB, t1: K1, t2: K2, t3: K3, t4: K4, t5: K5 }, fxG, uT, also: [SET3, G15],
      cam(shot) { const sh = [-6.0, FY + 0.6, -15.4, 6], shG = [BS[0], 1.5, BS[2], 9], mM = up3(MM, 1.15), mid = [-6.6, FY + 0.95, -15.3];
        /* breakfast */
        shot([{ t: 0, tg: cam0, az: azN, el: 10, d: 8.6, fov: 36, sh }, { t: tSee, tg: [cam0[0], cam0[1] - 0.1, cam0[2]], az: azN - 4, el: 9, d: 7.6, fov: 36, e: 'lin' }]);
        /* out of the shade under the roof: two eyes, and the rest of him after them */
        shot([{ t: tSee, tg: [-7.7, FY + 0.95, -17.1], az: 12, el: 14, d: 4.0, sh }, { t: tPanic - 0.1, tg: [-7.8, FY + 0.95, -16.5], az: 8, el: 13, d: 3.6, e: 'lin' }]);
        /* and everybody goes */
        shot([{ t: tPanic - 0.1, tg: cam0, az: azN - 6, el: 9, d: 8.2, fov: 38, sh }, { t: tGrabM - 0.1, tg: cam0, az: azN - 9, el: 9, d: 7.8, fov: 38, e: 'lin' }]);
        /* Brak, and his melon */
        shot([{ t: tGrabM - 0.1, tg: up3(BRm, 1.35), az: -78, el: 1, d: 2.7, sh }, { t: tF1 - 0.62, tg: up3(BRm, 1.4), az: -72, el: 1, d: 2.5, e: 'lin' }]);
        /* the fruit: square on to the line between them and near, the thrower on the right and him on the left, so that a throw is all in one picture: the wind-up, the melon across, and what he does about it.
           (It was cut to at the top of the wind-up, from behind the troop and far off: a dot left a back and crossed the deck.) */
        shot([{ t: tF1 - 0.62, tg: [-6.72, FY + 1.02, -15.36], az: -31.5, el: 6, d: 3.75, fov: 40, sh }, { t: tF3 - 0.15, tg: [-6.86, FY + 1.0, -15.45], az: -28, el: 6, d: 3.5, fov: 40, e: 'lin' }]);
        shot([{ t: tF3 - 0.15, tg: up3(E1, 1.1), az: 20, el: 4, d: 3.0, sh }, { t: tWalk - 0.2, tg: up3(E2, 1.1), az: 16, el: 4, d: 2.8, e: 'lin' }]);
        /* over to them; the wave; and the ropes */
        shot([{ t: tWalk - 0.2, tg: [-6.2, FY + 1.05, -15.0], az: -34, el: 5, d: 4.6, sh }, { t: tAt + 0.2, tg: [mM[0] + 0.3, mM[1], mM[2] + 0.4], az: -40, el: 5, d: 3.6, e: 'io' }, { t: tCut - 0.22, tg: [mM[0] + 0.3, mM[1], mM[2] + 0.4], az: -42, el: 5, d: 3.4, e: 'lin' }]);
        shot([{ t: tCut - 0.22, tg: [cutR[0], cutR[1] + 0.1, cutR[2]], az: -22, el: 7, d: 1.55, sh }, { t: tCut + 0.34, tg: [cutR[0], cutR[1] + 0.02, cutR[2]], az: -24, el: 7, d: 1.6, e: 'lin' }]);
        /* the whole of it, from the pool side: the bridge comes down like a drawbridge, and Brak after it */
        shot([{ t: tCut + 0.34, tg: [-4.9, 3.3, -12.6], az: -62, el: 0, d: 9.4, fov: 42, floor: 0.4, sh: shG }, { t: tCut + 2.2, tg: [-5.0, 2.2, -12.9], az: -58, el: 1, d: 8.4, fov: 42, e: 'io' }]);
        /* at the foot of it: here comes breakfast */
        shot([{ t: tCut + 2.2, tg: [BS[0] + DAC[0] * 0.5, 0.8, BS[2] + DAC[2] * 0.5], az: -136, el: 7, d: 3.9, floor: 0.2, sh: shG }, { t: tBury + 0.5, tg: [BS[0] + DAC[0] * 0.3, 0.6, BS[2] + DAC[2] * 0.3], az: -130, el: 8, d: 3.5, e: 'lin' }]);
        /* up on the deck: sorry */
        shot([{ t: tBury + 0.5, tg: up3(MM, 1.18), az: 28, el: -12, d: 2.9, sh }, { t: tHead - 0.3, tg: up3(MM, 1.18), az: 24, el: -12, d: 2.7, e: 'lin' }]);
        shot([{ t: tHead - 0.3, tg: [BS[0] + DAC[0] * 0.15, 0.7, BS[2] + DAC[2] * 0.15], az: -128, el: 10, d: 2.7, floor: 0.2, sh: shG }, { t: tTick - 0.25, tg: [BS[0] + DAC[0] * 0.15, 0.8, BS[2] + DAC[2] * 0.15], az: -122, el: 10, d: 2.4, e: 'lin' }]);
        shot([{ t: tTick - 0.25, tg: up3(MM, 1.2), az: 24, el: 2, d: 2.2, sh }, { t: TT, tg: up3(MM, 1.2), az: 20, el: 2, d: 2.05, e: 'lin' }]);      /* (from in front of him and a little to the side Pip is on) */
      },
      lines: [...D12.lines, [tPan + 0.04, 'x.pan1', { mute: 1, rate: 1.1 }], [tPan + 0.1, 'x.pan2', { mute: 1, rate: 0.96 }], [tPan + 0.07, 'x.pan3', { mute: 1, rate: 1.22, gain: 0.8 }], ...D13.lines, ...D14.lines, ...D15.lines, ...D16.lines,
        [tHit3 + 0.02, 'x.oof', { mute: 1, rate: 1.1 }], [tTick + 0.18, 'x.hee', { mute: 1, rate: 1.3, gain: 1.2 }]],
      bed: () => ({ wind: 0.12, air: 0.8 }),
      cues: [...birds(0.2, tPanic - 0.4, 0.5), ...[0.6, 1.5, 2.3, 3.2, 4.0].map((tt, i) => [tt, (k, a) => { k.ook(a, 430 + (i * 97 % 260), 0.35); if (i % 2) k.ook(a + 0.18, 520, 0.3); }]), ...[[0.5, 293.66], [1.5, 440], [2.5, 587.33], [3.5, 493.88]].map(([tt, f]) => [tt, (k, a) => k.mar(a, f, 0.09)]),
        [tSee + 0.2, (k, a) => { k.bass(a, 73.42, 3, 0.16); k.bell(a, 311.13, 3, 0.05); }], [tPanic, (k, a) => k.hoots(a, 22, 1.5, 2.2)], [tPanic + 0.3, (k, a) => { k.rustle(a, 0.8); k.creak(a + 0.2, 0.8); }], [tPanic + 1.0, (k, a) => { k.rustle(a, 0.6); k.creak(a, 0.6); }],
        [tGrabM + 0.5, (k, a) => k.pat(a)], [tF1, (k, a) => k.whoosh(a, 0.7)], [tF1 + 0.98, (k, a) => k.thud(a, 0.3)], [tF2, (k, a) => k.whoosh(a, 0.4)], [tF2 + 0.82, (k, a) => k.pat(a)], [tF3, (k, a) => k.whoosh(a, 0.5)], [tHit3, (k, a) => k.squish(a, 1)],
        [tF1 + 1.45, (k, a) => k.knock(a, 0.5)], [tF2 + 1.65, (k, a) => k.squish(a, 0.6)], [tF4, (k, a) => k.whoosh(a, 0.7)], [tE4 + 0.5, (k, a) => k.knock(a, 0.4)], ...[0.3, 1.2, 2.3, 3.1].map((d) => [tF1 + d, (k, a) => k.hoots(a, 6, 0.8, 0.8)]),
        ...[0.2, 0.6, 1.0, 1.4].map((d) => [tWalk + d, (k, a) => { k.step(a, 0.25); k.creak(a + 0.1, 0.5); }]), [tCut - 0.08, (k, a) => { k.shing(a, 1.2); k.shing(a + 0.04, 1.35); }], [tCut, (k, a) => { k.twang(a, 1); k.twang(a + 0.06, 0.8); }], [tCut + 0.15, (k, a) => k.creak(a, 1.5)], [tCut + 0.3, (k, a) => k.whoosh(a, 1.2, true)],
        [tLand, (k, a) => { k.thud(a, 1); k.knock(a + 0.02, 0.8); }], [tCut + 1.17, (k, a) => k.thud(a, 0.6)], [tCut + 1.2, (k, a) => k.skid(a, 0.6)], [tCut + 2.08, (k, a) => k.thud(a, 0.5)], [tCut + 0.6, (k, a) => k.tumble(a, 2.6, 1)], [tCut + 2.4, (k, a) => k.tumble(a, 1.2, 0.9)],
        [tBury, (k, a) => k.squish(a, 0.7)], [tPip, (k, a) => k.pat(a)], [tHead, (k, a) => { k.squish(a, 0.5); k.tumble(a, 0.5, 0.5); }], [tTick + 1.25, (k, a) => { k.pat(a); k.pat(a + 0.07); } /* two soft clicks as the claws go in, at the end of the laugh and not inside it */], [tTick + 0.1, (k, a) => k.rustle(a, 0.4)]],
      shake: (tl) => 0.07 * pulse(tl, tLand, 0.4) + 0.02 * pulse(tl, tCut + 2.6, 0.9),
      update(tl, amb, fx) { day(); band(); fx.fade = Math.max(1 - sstep(0, 1.0, tl), sstep(TT - 0.6, TT - 0.05, tl)); const th = thAt(tl); O.bridge(th); fruitAt(tl, th);
        const bk = cast.brak; hat.visible = tl >= tHead - 0.25; if (hat.visible) { bk.b.skull.getWorldQuaternion(hat.quaternion); hat.position.set(0.02, 0.2, 0).applyMatrix4(bk.b.skull.matrixWorld).multiplyScalar(bk.k); } },
    });
    D15b.fruit = () => { O.bridge(TH); fruitAt(TT + 5, TH); }; D15b.G15 = G15; D15b.hat = hat; D15b.lie = () => thrown.filter((f) => f.after && f.after.fly).map((f) => { flyOn(f, TT + 5, FRUIT[f.kind][0], _a); return [f.kind, +_a.x.toFixed(2), +_a.y.toFixed(2), +_a.z.toFixed(2), +(f.land === undefined ? -1 : f.land).toFixed(2)]; });
  }

  /* ============ beat 16: one night. On the sand at the foot of the bridge: Nana, and her nose; and the troop, and its nerves ============ */
  { const kB = 1.2, MG = [-8.4, 0, -12.6], PG = [-8.55, 0, -11.85], NM = [-7.46, 0, -12.55], yE = dirYaw(1, 0.05), yW = yE + PI, hM = up3(MG, 1.2), hN = up3(NM, 1.0), hP = up3(PG, 0.6), hBk = [BS[0] + DAC[0] * 0.1, 1.05, BS[2] + DAC[2] * 0.1];
    const TP = { t1: [1.0, [-6.5, 0, -10.5]], t2: [0.94, [-5.6, 0, -11.35]], t3: [1.06, [-4.0, 0, -14.3]], t5: [0.98, [-7.5, 0, -10.0]], t4: [0.72, [-6.95, 0, -9.9]] };
    const D17 = dialog(4.3, [[0, '3.17']]), tStop = 6.9, D18 = dialog(9.2, [[0, '3.18'], [0.4, '3.19'], [0.5, '3.20']]), tLook = D18.end + 0.5, D21 = dialog(tLook + 2.6, [[0, '3.21'], [0.35, '3.22'], [0.45, '3.23']]), tGo = D21.end + 0.9, TT = tGo + 5.2;
    const t = Object.assign({}, D17.t, D18.t, D21.t), e = Object.assign({}, D17.e, D18.e, D21.e);
    /* ---- Manny: standing very still, hands where everybody can see them ---- */
    const KM = [stand(0, 1, MG, yE, { set: { e: 'hold', show: 1, form: 1, sash: 1, band: 1, pack: 1, pk: [0, 0], cL: 0, cR: 0, cg: 0.25, tlw: 0, hL: [0.26, -0.2, -0.4], hR: [0.26, -0.2, 0.4], gL: 0.1, gR: 0.1, sL: 0.6, sR: 0.6, hd: [0.1, 0.2, 0], brow: 0.7, lid: [0.05, 0.1], tl: [0.1, 0.1, 0.3] } })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o)), pM = up3(MG, 0.655), lm = (to, nod, tilt) => lookHd(pM, yE, 1, to, nod, tilt);
    m(1.2, { hd: lm([-6.0, 1.2, -11]) }); m(2.4, { hd: lm([-4.5, 1.2, -13.5]) }); m(3.6, { hd: lm([-6.2, 0.9, -9.5]), brow: 0.5 }); m(tStop - 0.6, { hd: lm(hN), brow: 0.6, lid: [0.1, 0.1] });
    m(tStop + 0.4, { hd: lm(hN, 0.1), hL: HANGM.hL, hR: HANGM.hR, gL: REST.gL, gR: REST.gR, sL: REST.sL, sR: REST.sR, brow: 0.5 }); m(t['3.18'] - 0.3, { hd: lm(hN, 0.1) });
    /* she sniffs her way up him; he holds his breath. "Behind his ears": she has him by one, and down comes his head */
    m(t['3.18'] + 0.3, { hd: [0.3, 0, 0], brow: 0.8, lid: [0, 0.05] }); m(t['3.18'] + 2.0, { hd: [0.3, 0, 0] });
    m(t['3.18'] + 2.55, { hd: [0.5, 0.55, -0.35], sp: [0.3, 0, -0.15], lean: 0.04, brow: 0.3, lid: [0.6, 0.3], jaw: 0.2 }); m(t['3.18'] + 4.0, { hd: [0.5, 0.55, -0.35], sp: [0.3, 0, -0.15], lean: 0.04 }); m(t['3.18'] + 4.6, { hd: lm(hN, 0.05), sp: [0, 0, 0], lean: 0, brow: 0.6, lid: [0.1, 0.15], jaw: 0 });
    m(e['3.18'] + 0.3, { hd: lm([-5.8, 1.2, -11]), brow: 0.8 }); m(t['3.19'] + 0.6, { hd: lm(hP, 0.1), brow: 0.6 }); m(e['3.19'], { hd: lm(hP, 0.1) }); m(t['3.20'] + 0.5, { hd: lm(hBk), brow: 0.2 });
    m(t['3.20'] + 1.0, { hL: [0.02, -0.66, -0.36], hR: [0.02, -0.66, 0.36], gL: 1, gR: 1, sL: 0.1, sR: 0.1, sp: [0.12, 0, 0] });      /* (claws? what claws: two fists, held well down) */
    m(e['3.20'] - 0.4, { hd: lm(hBk), brow: -0.1, lid: [0.3, 0.3] }); m(tLook + 0.5, { hd: [0.4, 0, 0], sp: [0.2, 0, 0], brow: -0.3, lid: [0.5, 0.4] }); m(t['3.21'] - 0.2, { hd: [0.4, 0, 0] }); m(t['3.21'] + 0.5, { hd: lm(hN, 0.1), brow: 0.3, lid: [0.2, 0.2] });
    m(t['3.21'] + 2.4, { hd: lm(hN, 0.1) }); m(t['3.21'] + 3.2, { hd: [0.35, -0.5, 0], brow: -0.3, lid: [0.5, 0.4] }); m(e['3.21'], { hd: [0.35, -0.5, 0] }); m(t['3.22'] + 0.4, { hd: lm(hP, 0.1), brow: 0.2, lid: [0.2, 0.2] });
    /* down to her height for it */
    const yMP = dirYaw(PG[0] - MG[0], PG[2] - MG[2]); held(KM, t['3.23'] - 0.75, 'p', 'yaw', 'lean', 'sp', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'fL', 'fR', 'kL', 'kR', 'fwL', 'fwR'); KM.push({ t: t['3.23'] - 0.55, e: 'lin', p: up3(MG, 0.75), yaw: (yE + yMP) / 2, ...tuck });
    m(t['3.23'] - 0.3, Object.assign(squatK(1, MG, yMP, { e: 'lin', p: up3(MG, 0.6), hd: [0.2, 0, 0], brow: 0.3, lid: [0.2, 0.2], hL: Sp('r', 0.34, 0.16, -0.26), hR: Sp('r', 0.34, 0.16, 0.26), eL: REST.eL, eR: REST.eR, gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2 }))); m(t['3.23'] - 0.05, { p: up3(MG, 0.36) });
    /* and he pats her on the head: an open hand, palm down, onto the top of it (the hair of it is 0.82 m up: tools/where.py and tools/fine.py; the wrist turned so that the palm is level: tools/palm.py), three times, and it stays there while he finishes */
    const PAT = (d) => Wd(PG[0] - 0.015, 0.84 + d, PG[2] - 0.076), PATW = [0.3, -0.8, -0.2], tP1 = t['3.23'] + 0.62, PATS = [tP1, tP1 + 0.36, tP1 + 0.72];
    KM.push({ t: t['3.23'] + 0.12, e: 'io', wR: [0, 0, 0] }); held(KM, t['3.23'] + 0.12, 'hR', 'eR', 'gR', 'sR');
    m(t['3.23'] + 0.42, { hR: Wd(PG[0] - 0.03, 0.9, PG[2] - 0.2), eR: [-0.2, -0.6, 1], wR: PATW, gR: 0.12, sR: 0.35, hd: [0.25, 0, 0], brow: 0.4 });
    for (const c of PATS) { m(c, { e: 'in', hR: PAT(-0.008), gR: 0.2 }); m(c + 0.18, { e: 'out', hR: PAT(c === PATS[2] ? 0 : 0.05), gR: 0.12 }); }
    m(e['3.23'] - 0.5, { hR: PAT(0), wR: PATW, gR: 0.16, eR: [-0.2, -0.6, 1], sR: 0.35 }); m(e['3.23'] - 0.22, { hR: Wd(PG[0] - 0.03, 0.88, PG[2] - 0.2), wR: PATW, eR: [-0.2, -0.6, 1], sR: 0.35 });      /* (the elbow is held where it is until the hand has left: easing on to where it rests, it turned the hand up on its edge on her head) */ m(e['3.23'] + 0.2, { hR: Sp('r', 0.34, 0.16, 0.26), eR: REST.eR, wR: [0, 0, 0], gR: 0.4, hd: [0.2, 0, 0], brow: 0.5 });
    /* he stays down with her for as long as he is talking to her, and only then gets up (he used to start getting up the moment he was down: three seconds of it) */
    held(KM, e['3.23'] + 0.15, 'p', 'yaw', 'lean', 'roll', 'sp', 'fL', 'fR', 'kL', 'kR', 'fwL', 'fwR', 'fpL', 'fpR', 'hL', 'eL', 'gL', 'sL');
    /* his tail hears the verdict before he answers it */
    held(KM, t['3.21'] + 0.4, 'tl'); m(t['3.21'] + 2.6, { tl: [-0.2, 0.08, 0.1] });
    /* and his hands stay where everybody can see them until she is in front of him */
    held(KM, tStop - 0.4, 'hL', 'hR', 'gL', 'gR', 'sL', 'sR');
    KM.push(stand(tGo - 0.1, 1, MG, yMP, { set: { ...HANGM, hd: [0.3, 0, 0], brow: -0.2, lid: [0.4, 0.35], tl: [-0.2, 0.08, 0.1] } }));
    { const EX = [-12.6, 0, -17.6]; KM.push({ t: tGo + 0.25, e: 'lin', p: up3(MG, 0.75), yaw: yMP + 0.9, ...tuck }); KM.push(stand(tGo + 0.5, 1, MG, dirYaw(EX[0] - MG[0], EX[2] - MG[2]), { set: { ...HANGM, hd: [0.4, 0, 0], sp: [0.25, 0, 0], brow: -0.2, lid: [0.5, 0.4], tl: [-0.2, 0.08, 0.1] } }));
      for (const q of walk(1, tGo + 0.6, 7.5, lineTo(MG, EX), { stride: 0.4, hz: 0.345, lean: 0.14 })) KM.push(q); }
    /* ---- Pip: beside him ---- */
    const KP = [stand(0, 0.5, PG, yE, { set: { e: 'hold', show: 1, ride: 0, tuck: 0, ...HIP, hd: [-0.1, -0.3, 0], brow: -0.3, lid: [0.3, 0.2], tl: [0.7, 0.2, 0.6] } })], pp = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o)), pP = up3(PG, 0.33), lp = (to, nod, tilt) => lookHd(pP, yE, 0.5, to, nod, tilt);
    pp(2.0, { hd: lp([-6, 1.2, -11], 0, 0), brow: -0.4 }); pp(tStop - 1.2, { hd: lp(hN), brow: 0.4 }); pp(t['3.18'] + 1.0, { hd: lp(hN) }); pp(t['3.18'] + 4.2, { hd: lp(hM), brow: 0.6 });
    held(KP, t['3.19'] - 0.3, 'p', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'yaw', 'fL', 'fR'); pp(t['3.19'], { hL: [0.1, 0.5, -0.4], hR: [0.1, 0.5, 0.4], eL: REST.eL, eR: REST.eR, gL: 0, gR: 0, sL: 1, sR: 1, hd: lp([-6, 1.2, -11], -0.1), brow: 0.9, lid: [0, 0.05] });
    for (let i = 0; i < 6; i++) pp(t['3.19'] + 0.15 + i * 0.2, { p: up3(pP, i % 2 ? 0 : 0.07) }); pp(t['3.19'] + 1.5, { p: pP, hL: Wd(MG[0] + 0.05, 0.8, MG[2] + 0.3), gL: 0.9, hR: HANG.hR, hd: lp([-5.5, 1.2, -11.5], -0.1) }); pp(e['3.19'], { hL: Wd(MG[0] + 0.05, 0.8, MG[2] + 0.3) });      /* (she points at him with the hand on his side of her: it was the other one, across her own throat) */
    pp(t['3.20'] + 0.4, { ...HIP, hd: lp(hBk), brow: -0.5, lid: [0.3, 0.2] }); pp(tLook + 1.0, { hd: lp(hN), brow: 0.2 }); pp(t['3.21'] + 3.0, { hd: lp(hN), brow: 0.3, lid: [0.1, 0.1] }); pp(e['3.21'] + 0.1, { hd: lp(hN, -0.1), brow: -0.6, lid: [0.1, 0.1] });
    held(KP, t['3.22'] - 0.1, 'p', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); pp(t['3.22'] + 0.1, { hL: [0.1, -0.5, -0.4], hR: [0.1, -0.5, 0.4], eL: REST.eL, eR: REST.eR, gL: 1, gR: 1, sL: 0.1, sR: 0.1, p: up3(pP, 0.06), hd: lp(hN, -0.2), brow: -0.8 }); pp(t['3.22'] + 0.3, { p: pP }); pp(t['3.22'] + 0.5, { p: up3(pP, 0.05) }); pp(t['3.22'] + 0.7, { p: pP });
    pp(t['3.23'] - 0.3, { hd: [0, -0.8, 0], brow: 0.1, lid: [0.2, 0.2], hL: HANG.hL, hR: HANG.hR, gL: 0.4, gR: 0.4 }); held(KP, t['3.23'] + 0.5, 'p', 'hd', 'lid');
    for (const c of [0.62, 0.98, 1.34]) { pp(t['3.23'] + c + 0.03, { e: 'in', p: up3(pP, -0.012), hd: [0.14, -0.8, 0], lid: [0.7, 0.7] }); pp(t['3.23'] + c + 0.2, { e: 'out', p: c > 1.3 ? up3(pP, -0.004) : pP, hd: [c > 1.3 ? 0.08 : 0.02, -0.8, 0], lid: [0.35, 0.35] }); }      /* (her head goes down a little under each pat, and she shuts her eyes for it) */
    pp(e['3.23'] - 0.5, { p: up3(pP, -0.004), hd: [0.08, -0.8, 0], brow: 0.3 }); pp(e['3.23'] + 0.15, { p: pP, hd: [-0.1, -0.8, 0], brow: 0.4, lid: [0.2, 0.2] }); pp(tGo + 1.5, { hd: lp([-10.5, 1, -15]), brow: 0.6, lid: [0.2, 0.2] });
    { const way = lineTo(PG, [-9.4, 0, -13.1]); held(KP, tGo + 2.2, 'p', 'yaw', 'fL', 'fR', 'lean', 'fwL', 'fwR', 'hL', 'hR'); KP.push({ t: tGo + 2.35, e: 'lin', p: up3(PG, 0.39), yaw: yE + 1.3, ...tuck }); KP.push(stand(tGo + 2.5, 0.5, PG, dirYaw(-0.85, -1.25), { set: { hL: HANG.hL, hR: HANG.hR, tl: [0.7, 0.2, 0.6] } })); for (const q of walk(0.5, tGo + 2.6, 1.5, way, { stride: 0.5 })) KP.push(q); pp(TT + 0.5, { hd: [0.1, 0, 0], brow: 0.5, lid: [0.3, 0.3], tl: [0.2, 0.2, 0.2] }); }
    /* ---- Nana: through the troop, tapping; and up him with her nose ---- */
    const kN = 0.9, N0 = [-5.9, 0, -8.3], wN = pathOf((u) => { const a = [N0, [-6.05, 0, -10.9], [-6.9, 0, -12.2], NM], x = u * 3, i = Math.min(2, Math.floor(x)); return mix3(a[i], a[i + 1], x - i); }, 30), KN = walk(kN, 0.8, tStop - 0.8, wN, { stride: 0.3, wide: 0.068, hands: 'R', lean: 0.22 }), n = (tt, o) => KN.push(Object.assign({ t: tt, e: 'io' }, o));
    const pN = up3(NM, 0.6 * kN), ln = (to, nod, tilt) => lookHd(pN, yW, kN, to, nod + 0.15, tilt), GR = { hR: [0.24, -0.42, 0.3], eR: REST.eR, gR: 0.95 };
    Object.assign(KN[0], REST, { show: 1, sp: [0.4, 0, 0], hd: [-0.2, 0, 0], brow: -0.3, lid: [0.34, 0.2], tl: [0.2, 0.12, 0.25] }, GR); KN.unshift(Object.assign({}, KN[0], { t: 0, e: 'hold' }));
    n(t['3.17'] + 0.2, { hd: [-0.2, 0.5, 0] }); n(t['3.17'] + 1.2, { hd: [-0.2, -0.5, 0] }); n(e['3.17'], { hd: [-0.25, 0, 0] });
    KN.push(stand(tStop + 0.15, kN, NM, yW, { h: 0.6, set: Object.assign({ lean: 0.3, sp: [0.4, 0, 0], hd: ln(hM, -0.3), brow: -0.2, lid: [0.34, 0.2], tl: [0.2, 0.12, 0.25], hL: [0.26, -0.42, -0.43] }, GR) })); n(t['3.18'] - 0.4, { hd: ln(hM, -0.3) });
    /* chest; shoulder; and round behind an ear */
    const sniff = (tt, hd, more) => { n(tt, Object.assign({ hd, lean: 0.4, sp: [0.5, 0, 0] }, more)); n(tt + 0.14, { hd: [hd[0] - 0.08, hd[1], hd[2]] }); n(tt + 0.28, { hd }); n(tt + 0.42, { hd: [hd[0] - 0.08, hd[1], hd[2]] }); n(tt + 0.56, { hd }); };
    sniff(tStop + 0.9, [0.1, 0, 0], {}); sniff(t['3.18'] - 0.1, [0.0, 0.25, 0], {}); sniff(t['3.18'] + 0.9, [-0.3, -0.25, 0], {});
    n(t['3.18'] + 1.75, { hL: [0.3, -0.2, -0.45], eL: [0, -0.6, -1], gL: 0.3, sp: [0.4, 0, 0], lean: 0.3 }); n(t['3.18'] + 2.2, { hL: Wd(MG[0] + 0.16, 1.36, MG[2] - 0.12), eL: [0.2, -0.6, -1], gL: 0.6, hd: ln(hM, -0.35), brow: 0.2 }); n(t['3.18'] + 2.6, { hL: Wd(MG[0] + 0.3, 1.14, MG[2] - 0.14), hd: [-0.15, 0.3, 0.2] }); n(t['3.18'] + 3.9, { hL: Wd(MG[0] + 0.3, 1.14, MG[2] - 0.14), eL: [0.2, -0.6, -1], gL: 0.6, hd: [-0.15, 0.3, 0.2], brow: -0.4, sp: [0.4, 0, 0] });      /* (elbow and spine held until she lets go: left to ease towards what follows, her elbow went back past her ear while her hand was still on his, and the forearm crossed through her own head) */
    n(t['3.18'] + 4.4, { hL: [0.26, -0.42, -0.43], eL: REST.eL, gL: 0.4, hd: ln(hM, -0.3), p: pN, lean: 0.28, brow: 0.3, sp: [0.4, 0, 0] });
    /* "This is Manny": to all of them */
    n(t['3.18'] + 4.9, { hd: [-0.25, -1.0, 0], sp: [0.4, -0.5, 0], brow: 0.1 }); n(e['3.18'] + 0.2, { hd: [-0.25, -1.0, 0], sp: [0.4, -0.5, 0] }); n(t['3.19'] + 0.8, { hd: ln(hP, 0.2), sp: [0.4, 0, 0], brow: 0.4 }); n(e['3.19'] - 0.2, { hd: ln(hP, 0.2), sp: [0.4, 0, 0] }); n(t['3.20'] + 0.5, { hd: [-0.2, -1.0, 0], sp: [0.4, -0.5, 0], brow: -0.2 });
    n(e['3.20'], { hd: [-0.2, -1.0, 0], sp: [0.4, -0.5, 0] }); n(tLook + 0.5, { hd: [-0.25, -0.5, 0], sp: [0.4, -0.3, 0], brow: -0.3 }); n(tLook + 1.3, { hd: [-0.25, -1.15, 0], sp: [0.4, -0.6, 0] }); n(tLook + 2.1, { hd: [-0.2, -0.8, 0], sp: [0.4, -0.4, 0], brow: -0.1, lid: [0.45, 0.3] });
    n(t['3.21'] - 0.1, { hd: ln(hM, -0.3), sp: [0.4, 0, 0], brow: 0.3, lid: [0.34, 0.2] }); n(t['3.21'] + 0.4, { hL: Wd(MG[0] + 0.24, 0.98, MG[2] - 0.3), eL: [0, -0.8, -0.6], gL: 0.3 }); n(t['3.21'] + 2.6, { hL: Wd(MG[0] + 0.24, 0.98, MG[2] - 0.3), hd: ln(hM, -0.3) });
    n(t['3.21'] + 3.3, { hd: ln(hM, -0.25, 0.1), brow: 0.5 }); n(e['3.21'] + 0.2, { hL: [0.26, -0.42, -0.43], eL: REST.eL, gL: 0.4, hd: ln(hM, -0.3) }); n(t['3.22'] + 0.5, { hd: ln(hP, 0.25), brow: 0.4 }); n(tGo + 0.3, { hd: ln(hM, -0.2), brow: 0.2 }); n(tGo + 2.2, { hd: [-0.2, 0.9, 0], sp: [0.4, 0.4, 0] }); n(TT + 0.5, { hd: [-0.2, 0.9, 0] });
    /* ---- Brak, in his breakfast; and the others, each with a melon up, until they are told ---- */
    const KB = [Object.assign({}, REST, { t: 0, e: 'hold', show: 1, free: 0, p: D15b.brak.p, yaw: D15b.brak.yaw, lean: -0.22, roll: 0, sp: [0.3, 0, 0], fL: Sp('r', 0.6, 0.0, -0.2), fR: Sp('r', 0.6, 0.0, 0.2), kL: [0.3, 1, -0.3], kR: [0.3, 1, 0.3], fwL: 0, fwR: 0, fpL: -0.6, fpR: -0.6, hL: Sp('r', 0.2, 0.2, -0.4), hR: Sp('r', 0.2, 0.2, 0.4), hd: [-0.1, 1.0, 0], brow: -0.5, lid: [0.2, 0.2], tl: [0.2, 0.1, 0.2] })], b = (tt, o) => KB.push(Object.assign({ t: tt, e: 'io' }, o));
    b(t['3.17'] + 0.5, { hd: [-0.1, 0.6, 0] }); b(t['3.18'] + 5.0, { hd: [-0.1, 1.0, 0], brow: -0.2 }); b(t['3.20'] - 0.3, { hd: [-0.2, 1.05, 0], brow: -0.6, jaw: 0 });
    b(t['3.20'] + 0.15, { hR: Sp('r', 0.05, 0.62, 0.55), eR: [-0.2, -0.3, 1], gR: 0.9, sR: 0.1, sp: [0.3, 0.5, 0] }); b(t['3.20'] + 1.1, { hR: Sp('r', 0.05, 0.62, 0.55) }); b(t['3.20'] + 1.5, { hR: Sp('r', -0.35, 0.75, 0.1), hd: [-0.4, 0.5, 0] }); b(t['3.20'] + 2.5, { hR: Sp('r', -0.35, 0.75, 0.1) });
    b(t['3.20'] + 3.0, { hR: Sp('r', 0.3, 0.5, 0.5), hd: [-0.2, 0.3, 0], sp: [0.3, 0.2, 0], brow: 0.3 }); b(e['3.20'] + 0.2, { hR: Sp('r', 0.3, 0.5, 0.5) }); b(tLook + 0.6, { hR: Sp('r', 0.2, 0.2, 0.4), gR: 0.4, hd: [0.3, 0.6, 0], sp: [0.3, 0, 0], brow: -0.1, lid: [0.5, 0.4] }); b(TT + 0.5, { hd: [0.3, 0.6, 0] });
    const KT = {}, melons = [], OVER = { hL: [0.1, 0.78, -0.17], hR: [0.1, 0.78, 0.17], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], gL: 0.2, gR: 0.2, sL: 0.6, sR: 0.6 }, melM = new T.MeshStandardMaterial({ color: 0x4f8a34, roughness: 0.6 }), fxG = group();
    Object.keys(TP).forEach((nm, i) => { const [k, pt] = TP[nm], yaw = dirYaw(MG[0] - pt[0], MG[2] - pt[2]), small = nm === 't4', K = [stand(0, k, pt, yaw, { set: Object.assign({ e: 'hold', show: 1, tl: [0.3, 0.12, 0.3], hd: [0.05, 0, 0], brow: -0.5, lid: [0.1, 0.15], jaw: 0.3 }, small ? { hL: [0.2, 0.1, -0.2], hR: [0.2, 0.1, 0.2], brow: 0.9 } : OVER) })], pK = up3(pt, 0.655 * k), lk = (to, nod) => lookHd(pK, yaw, k, to, nod); KT[nm] = K;
      const q = (tt, o) => K.push(Object.assign({ t: tt, e: 'io' }, o)), tDn = t['3.17'] + 1.0 + i * 0.32;
      if (!small) { for (let j = 0; j < 8; j++) q(0.3 + j * 0.36 + i * 0.07, { p: up3(pK, j % 2 ? 0.04 : 0), jaw: j % 2 ? 0.7 : 0.3 }); q(3.4, { p: pK, jaw: 0.1, hd: lk(up3(N0, 1), 0), brow: 0.3 }); q(tDn - 0.4, Object.assign({ hd: lk(hN, 0) }, OVER));
        /* down it comes: out in front of his face, not through it; held out at arm's length; and dropped from there, clear of his knees */
        q(tDn - 0.16, { e: 'lin', hL: [0.4, 0.56, -0.17], hR: [0.4, 0.56, 0.17], eL: [0, -0.6, -1], eR: [0, -0.6, 1] }); q(tDn + 0.06, { e: 'lin', hL: [0.5, 0.16, -0.17], hR: [0.5, 0.16, 0.17], eL: REST.eL, eR: REST.eR, hd: [0.3, 0, 0], brow: 0.2 });
        held(K, tDn, 'lean'); q(tDn + 0.3, { e: 'out', hL: [0.48, -0.1, -0.17], hR: [0.48, -0.1, 0.17], lean: 0.12 }); q(tDn + 0.42, { hL: [0.46, -0.08, -0.26], hR: [0.46, -0.08, 0.26], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 }); q(tDn + 0.95, { hL: HANG.hL, hR: HANG.hR, gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2, lean: 0, hd: lk(hN, 0) });
        const mel = mesh(new T.SphereGeometry(0.11, 12, 8), melM, true); fxG.add(mel); COL.thing('a melon', mel, 0.11); melons.push({ mel, R: cast[nm], tDn, rest: [pt[0] + Math.cos(yaw) * 0.56 * k, 0.11, pt[2] - Math.sin(yaw) * 0.56 * k] }); }
      else { const hide = TP.t1[1]; q(3.4, { hd: lk(up3(N0, 1), 0) }); q(t['3.20'] + 2.6, { hd: lk(hBk, 0), brow: 0.9 }); held(K, t['3.20'] + 3.2, 'p', 'yaw', 'fL', 'fR', 'hL', 'hR', 'lean', 'fwL', 'fwR'); for (const w of walk(k, t['3.20'] + 3.3, 0.8, lineTo(pt, [hide[0] + 0.35, 0, hide[2] + 0.55]), { gait: 'run' })) K.push(w); q(t['3.20'] + 4.3, { hd: [0.1, 0.6, 0], brow: 0.95, lid: [0, 0] }); }
      q(t['3.18'] + 5.2, { hd: lk(hN, 0), brow: 0.4 }); q(t['3.20'] + 0.4, { hd: lk(hBk, 0), brow: 0.1 }); if (!small) { q(tLook + 0.3 + i * 0.3, { hd: lk(hN, 0), sp: [0, 0, 0], lid: [0.1, 0.15] }); q(tLook + 0.9 + i * 0.3, { hd: [0.6, 0, 0], sp: [0.2, 0, 0], brow: -0.2, lid: [0.6, 0.5] }); q(tGo + 1.0, { hd: [0.5, 0, 0], sp: [0.2, 0, 0] }); q(tGo + 2.5, { hd: lk([-10.5, 1, -15], 0), sp: [0, 0, 0], lid: [0.3, 0.3] }); } q(TT + 0.5, { brow: 0.1 }); });
    const stick = mesh(merge([place(new T.CylinderGeometry(0.016, 0.012, 0.6, 7), 0, -0.28, 0), place(ball(0.03, 0.03, 0.03, 8, 6), 0, 0.02, 0)]), new T.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.85 }), true); fxG.add(stick);
    const _tip = [0, 0, 0], taps = []; for (let i = 0; i < 9; i++) taps.push([1.0 + i * 0.66, (k, a) => k.knock(a, 0.3)]);
    held(KM, t['3.18'] + 2.2, 'sp', 'lean', 'jaw'); held(KM, t['3.20'] + 0.6, 'hL', 'hR', 'gL', 'gR', 'sL', 'sR'); held(KN, t['3.21'] + 0.05, 'hL', 'eL', 'gL'); held(KN, tGo + 1.7, 'sp'); held(KB, t['3.20'] - 0.15, 'hR', 'eR', 'gR', 'sR', 'sp');
    sequence({ id: 'onenight', dur: TT, place: 'oasis', look: 'morning', cast: Object.assign({ manny: KM, pip: KP, nana: KN, brak: KB }, KT), fxG, also: [SET3, D15b.G15],
      cam(shot) { const sh = [-6.6, 1, -12, 8], two = mix3(hM, hN, 0.5);
        shot([{ t: 0, tg: [-6.7, 0.95, -11.9], az: -166, el: 9, d: 6.4, fov: 40, floor: 0.3, sh }, { t: t['3.17'] - 0.2, tg: [-6.7, 0.95, -11.9], az: -160, el: 8, d: 5.9, fov: 40, e: 'lin' }]);
        shot([{ t: t['3.17'] - 0.2, tg: [-6.7, 0.9, -11.6], az: 172, el: 4, d: 4.3, on: 'nana', bone: 'chest', oy: 0.05, fw: 0.8, sh }, { t: tStop + 0.3, tg: [-7.6, 0.9, -12.5], az: 176, el: 4, d: 3.6, fw: 0.8, e: 'lin' }]);
        /* her and him, side on: nose first */
        shot([{ t: tStop + 0.3, tg: [two[0], 1.0, two[2]], az: 178, el: 3, d: 2.9, sh }, { t: t['3.18'] + 2.1, tg: [two[0], 1.02, two[2]], az: 174, el: 3, d: 2.6, e: 'lin' }]);
        shot([{ t: t['3.18'] + 2.1, tg: [two[0] - 0.12, 1.14, two[2]], az: 196, el: 4, d: 1.6, sh }, { t: t['3.18'] + 4.5, tg: [two[0] - 0.12, 1.14, two[2]], az: 192, el: 4, d: 1.5, e: 'lin' }]);
        shot([{ t: t['3.18'] + 4.5, tg: [two[0], 1.0, two[2]], az: 170, el: 3, d: 2.9, sh }, { t: t['3.19'] - 0.15, tg: [two[0], 1.0, two[2]], az: 168, el: 3, d: 2.8, e: 'lin' }]);
        shot([{ t: t['3.19'] - 0.15, tg: up3(hP, -0.1), az: 62, el: 1, d: 1.6, sh }, { t: t['3.20'] - 0.15, tg: up3(hP, -0.1), az: 58, el: 1, d: 1.5, e: 'lin' }]);
        /* Brak, from his heap */
        shot([{ t: t['3.20'] - 0.15, tg: [hBk[0], 0.85, hBk[2]], az: -118, el: 6, d: 2.9, floor: 0.2, sh }, { t: tLook - 0.1, tg: [hBk[0], 0.85, hBk[2]], az: -112, el: 6, d: 2.6, e: 'lin' }]);
        /* the troop: nobody looks at anybody */
        shot([{ t: tLook - 0.1, tg: [-6.4, 1.0, -10.9], az: -150, el: 3, d: 4.3, sh }, { t: t['3.21'] - 0.2, tg: [-6.1, 1.0, -11.0], az: -144, el: 3, d: 4.0, e: 'lin' }]);
        shot([{ t: t['3.21'] - 0.2, tg: [hN[0] - 0.2, hN[1] + 0.02, hN[2]], az: 186, el: 2, d: 1.75, sh }, { t: t['3.21'] + 3.0, tg: [hN[0] - 0.2, hN[1] + 0.02, hN[2]], az: 182, el: 2, d: 1.65, e: 'lin' }]);
        shot([{ t: t['3.21'] + 3.0, tg: up3(hM, 0.0), az: 150, el: -3, d: 1.8, sh }, { t: t['3.22'] - 0.15, tg: up3(hM, 0.0), az: 146, el: -3, d: 1.7, e: 'lin' }]);
        shot([{ t: t['3.22'] - 0.15, tg: up3(hP, -0.1), az: 62, el: 1, d: 1.5, sh }, { t: t['3.23'] - 0.25, tg: up3(hP, -0.1), az: 60, el: 1, d: 1.45, e: 'lin' }]);
        shot([{ t: t['3.23'] - 0.25, tg: [-8.5, 0.72, -12.1], az: 36, el: 3, d: 2.0, sh }, { t: tGo - 0.15, tg: [-8.5, 0.72, -12.1], az: 32, el: 3, d: 1.9, e: 'lin' }]);      /* (on their faces, and on his hand on her head: it used to be from behind the two of them) */
        /* he goes; they watch him go */
        shot([{ t: tGo - 0.15, tg: [-9.5, 0.95, -14.0], az: -148, el: 4, d: 5.6, fov: 40, sh: [-9.5, 1, -14, 9] }, { t: TT, tg: [-10.4, 0.95, -15.0], az: -152, el: 4, d: 4.8, fov: 40, e: 'lin' }]);      /* (from behind them, a rope of the fallen bridge lay across the picture, and he had his back to it) */
      },
      lines: [...D17.lines, ...D18.lines, ...D21.lines],
      bed: () => ({ wind: 0.14, air: 0.6 }),
      cues: [...taps.filter(([tt]) => tt < tStop), ...birds(7, TT, 1.3), [0.3, (k, a) => k.hoots(a, 16, 1.2, 2.4)], [2.0, (k, a) => k.hoots(a, 8, 0.8, 1.4)], ...[0, 1, 2, 3].map((i) => [t['3.17'] + 1.45 + i * 0.32, (k, a) => k.thud(a, 0.35)]),
        ...[tStop + 0.95, tStop + 1.25, t['3.18'] - 0.05, t['3.18'] + 0.25, t['3.18'] + 0.95, t['3.18'] + 1.25].map((tt) => [tt, (k, a) => k.sniff(a, 0.9)]), [tLook + 0.2, (k, a) => k.hoots(a, 7, 0.5, 1.6)], [tLook + 1.3, (k, a) => k.hoots(a, 5, 0.4, 1.2)],
        [t['3.22'] + 0.3, (k, a) => k.pat(a)], [t['3.22'] + 0.7, (k, a) => k.pat(a)], ...[0.9, 1.4, 1.9, 2.4, 2.9, 3.4, 3.9, 4.4].map((d) => [tGo + d, (k, a) => k.step(a, 0.2)]), [tGo + 0.6, (k, a) => k.bell(a, 293.66, 4, 0.05)], [tGo + 1.8, (k, a) => k.bell(a, 220, 4.5, 0.05)], [tGo + 3.0, (k, a) => k.bell(a, 196, 5, 0.05)]],
      update(tl, amb, fx) { day(); band(); fx.fade = Math.max(1 - sstep(0, 1.0, tl), sstep(TT - 1.6, TT - 0.1, tl)); D15b.fruit(); const bk = cast.brak, hat = D15b.hat; hat.visible = true; bk.b.skull.getWorldQuaternion(hat.quaternion); hat.position.set(0.02, 0.2, 0).applyMatrix4(bk.b.skull.matrixWorld).multiplyScalar(bk.k);
        /* the melons: between both palms (hold2 puts the hands on them) until they are let go; then they drop, and the hands go back to their keys */
        for (const o of melons) { const tRel = o.tDn + 0.3, u = sat((tl - tRel) / 0.3);
          if (u <= 0) { hold2(o.mel, o.R, 0.11); if (!o.h0) o.h0 = new V3(); if (tl > tRel - 0.06) o.h0.copy(o.mel.position); }
          else { hold2(o.mel, o.R, 0.11, { ease: 1 - sat((tl - tRel) / 0.15) }); if (!o.h0) o.h0 = new V3(o.rest[0], 0.8, o.rest[2]); o.mel.position.set(lerp(o.h0.x, o.rest[0], u), lerp(o.h0.y, o.rest[1], u * u), lerp(o.h0.z, o.rest[2], u)); } }
        const R = cast.nana; R.wp('handR', _v); _tip[0] = _v.x + 0.1 * Math.cos(R.root.rotation.y); _tip[1] = 0; _tip[2] = _v.z - 0.1 * Math.sin(R.root.rotation.y); holdAt(stick, R, 'handR', _tip); },
    });
  }

  /* ============ beat 17: the last rock before the sand. Night; the band; and a moth ============ */
  { const yS = dirYaw(RKD[0], RKD[2]), rS = rightOf(yS), at = (f, w = 0, y = 0) => [RK[0] + RKD[0] * f + rS[0] * w, RKTOP + y, RK[2] + RKD[2] * f + rS[2] * w];      /* on the rock: f towards the sand (the way he faces), w to his right */
    const SITP = at(0.3, 0, 0.185), feet = { fL: at(0.76, -0.18, 0.04), fR: at(0.76, 0.18, 0.04), fwL: 0, fwR: 0, fpL: -0.4, fpR: -0.4, kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4] }, KNEES = { hL: Sp('r', 0.36, 0.19, -0.25), hR: Sp('r', 0.36, 0.19, 0.25), eL: [-0.3, -0.8, -0.6], eR: [-0.3, -0.8, 0.6], gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2 };
    const D24 = dialog(3.6, [[0, '3.24'], [0.7, '3.25', SP], [0.9, '3.26'], [0.8, '3.27', SP]]), tHand = D24.end + 0.7, D28 = dialog(tHand + 1.3, [[0, '3.28']]), D29 = dialog(D28.end + 1.5, [[0, '3.29', SP]]), tMoth = D29.t['3.29'] + 2.6, tNose = D29.end + 0.9, tClaw = tNose + 1.3;
    const D30 = dialog(tClaw + 1.2, [[0, '3.30'], [0.5, '3.31', SP]]), tBack = D30.end + 0.5, tSky = tBack + 1.7, D32 = dialog(tSky + 1.3, [[0, '3.32', SP]]), tEnd = tSky + 3.2, TT = D32.end + 2.2;
    const t = Object.assign({}, D24.t, D28.t, D29.t, D30.t, D32.t), e = Object.assign({}, D24.e, D28.e, D29.e, D30.e, D32.e), STv = [STAR.x, STAR.y, STAR.z];
    const K = [Object.assign({}, REST, { t: 0, e: 'hold', show: 1, form: 1, sash: 1, band: 1, pack: 0, cL: 0, cR: 0, cg: 0.25, cross: 0, p: SITP, yaw: yS, lean: -0.12, roll: 0, sp: [0.5, 0, 0], hd: [0.45, 0, 0], brow: -0.3, lid: [0.5, 0.45], tl: [0.2, 0.1, 0.1], tlw: 1, tlp: Wd(...at(0.98, -0.1, 0.05)), tls: 0.2, tlb: [rS[0] * 0.6, 0, rS[2] * 0.6] }, feet, KNEES)], m = (tt, o) => K.push(Object.assign({ t: tt, e: 'io' }, o));
    m(t['3.24'] - 0.3, { hd: [0.45, 0, 0] }); m(t['3.24'] + 0.4, { hd: [0.3, 0.35, 0], brow: -0.4 }); m(e['3.24'] + 0.2, { hd: [0.4, 0.3, 0], lid: [0.5, 0.45] });
    m(t['3.25'] + 0.5, { hd: [0.35, 0.5, 0], hL: [0.36, 0.0, -0.3], eL: [-0.2, -0.8, -0.8], gL: 0.3, brow: 0, lid: [0.3, 0.3] }); m(t['3.25'] + 2.4, { hd: [0.35, 0.5, 0] }); m(e['3.25'] - 0.4, { hd: [0.2, 0.45, 0.1], brow: 0.3 }); m(e['3.25'] + 0.3, { hd: [0.3, 0.3, 0], brow: -0.1 });
    m(t['3.26'] - 0.1, Object.assign({ hd: [0.1, 0, 0], sp: [0.4, 0, 0], brow: 0.3, lid: [0.2, 0.25] }, KNEES)); m(t['3.26'] + 1.4, { hd: [0.25, 0.45, 0], hL: [0.36, 0.0, -0.3], eL: [-0.2, -0.8, -0.8], brow: 0.5 }); m(e['3.26'] + 0.3, { hd: [0.25, 0.45, 0], brow: 0.6, lid: [0.1, 0.15] });
    m(t['3.27'] + 2.2, { hd: [0.25, 0.45, 0] }); m(t['3.27'] + 3.4, Object.assign({ hd: [-0.35, 0.1, 0], sp: [0.3, 0, 0], brow: 0.5 }, KNEES)); m(t['3.27'] + 6.0, { hd: [-0.35, 0.1, 0] }); m(t['3.27'] + 7.0, { hd: [0.3, 0.45, 0], hL: [0.36, 0.0, -0.3], eL: [-0.2, -0.8, -0.8], brow: 0.7, lid: [0.05, 0.1] }); m(e['3.27'] + 0.2, { hd: [0.3, 0.45, 0] });
    /* one hand out in front of him. "Claws." Harder. "Claws, please." One eye open. Nothing */
    m(tHand, Object.assign({ hd: [0.2, 0, 0], sp: [0.35, 0, 0], brow: 0.3 }, KNEES)); m(tHand + 0.6, { hR: [0.5, 0.06, 0.16], eR: [-0.2, -0.8, 0.6], gR: 0, sR: 1, hd: [0.3, -0.25, 0], brow: -0.5, lid: [0.2, 0.3] });
    m(t['3.28'] + 0.5, { hR: [0.52, 0.08, 0.16], hd: [0.3, -0.25, 0], brow: -0.8, lid: [0.5, 0.5], sp: [0.4, 0, 0] }); for (let i = 0; i < 6; i++) m(t['3.28'] + 0.7 + i * 0.1, { e: 'io', hR: [0.52, 0.08 + (i % 2 ? 0.012 : -0.012), 0.16] });
    m(t['3.28'] + 1.6, { brow: -0.9, lid: [1, 0.9], jaw: 0.15 }); m(e['3.28'] + 0.2, { brow: -0.9, lid: [1, 0.9], hR: [0.52, 0.08, 0.16] }); m(e['3.28'] + 0.7, { lid: [0.6, 0.9], brow: 0.2, jaw: 0 }); m(e['3.28'] + 1.3, { lid: [0.2, 0.25], brow: 0.5, hd: [0.3, -0.25, 0] });
    m(t['3.29'] + 0.5, Object.assign({ hd: [0.35, 0.45, 0], brow: 0.1 }, KNEES, { hL: [0.36, 0.0, -0.3], eL: [-0.2, -0.8, -0.8] })); m(t['3.29'] + 2.3, { hd: [0.35, 0.45, 0] }); m(e['3.29'] - 0.3, Object.assign({ hd: [0.3, 0.1, 0], brow: -0.2, lid: [0.4, 0.4] }, KNEES));
    /* something small and pale, out of the dark: he watches it come. It lands on his nose. He looks at it, with both eyes */
    m(tNose - 1.4, { hd: [0.1, -0.5, 0], brow: 0.5, lid: [0.1, 0.15], look: [0, 0], cross: 0 }); m(tNose - 0.7, { hd: [0, -0.3, 0], brow: 0.7 }); m(tNose - 0.1, { hd: [-0.05, 0, 0], brow: 0.8, look: [0, 0], cross: 0.3 });
    m(tNose + 0.3, { hd: [-0.05, 0, 0], cross: 1, look: [0, -0.1], brow: 0.95, lid: [0, 0], hL: Sp('r', 0.3, 0.3, -0.3), hR: Sp('r', 0.3, 0.3, 0.3), gL: 0.1, gR: 0.1, sL: 0.9, sR: 0.9 }); m(tClaw - 0.1, { cross: 1, look: [0, -0.1], hd: [-0.05, 0, 0] });
    K.push({ t: tClaw - 0.02, e: 'lin', cL: 0, cR: 0, cg: 0.25 }, { t: tClaw + 0.06, e: 'out', cL: 1, cR: 1, cg: 2.6 }, { t: tClaw + 1.6, e: 'io', cg: 0.5 });
    m(tClaw + 0.1, { e: 'out', hd: [-0.25, 0, 0], sp: [0.1, 0, 0], lean: -0.2, hL: Sp('r', 0.36, 0.42, -0.34), hR: Sp('r', 0.36, 0.42, 0.34), eL: [-0.2, -0.8, -0.6], eR: [-0.2, -0.8, 0.6], gL: 0, gR: 0, sL: 1, sR: 1, jaw: 0.3 });
    m(tClaw + 0.6, { cross: 1, hd: [-0.4, 0.2, 0] }); m(tClaw + 1.0, { cross: 0, look: [0, 0], hd: [-0.5, 0.4, 0], brow: 0.6 });
    m(t['3.30'] - 0.1, { hd: [0.15, 0, 0], sp: [0.3, 0, 0], lean: -0.12, brow: -0.2, lid: [0.3, 0.3], jaw: 0, hL: Sp('r', 0.36, 0.36, -0.3), hR: Sp('r', 0.36, 0.36, 0.3) }); m(e['3.30'] + 0.2, { hd: [0.2, 0.2, 0] }); m(t['3.31'] + 0.6, { hd: [0.3, 0.45, 0], brow: -0.4, lid: [0.4, 0.4] }); m(e['3.31'], { hd: [0.3, 0.45, 0] });
    /* and back he goes, flat on the rock, his hands held up out of harm's way; and then down */
    held(K, tBack, 'p', 'lean', 'sp', 'hd', 'hL', 'hR', 'fL', 'fR', 'kL', 'kR', 'fpL', 'fpR', 'eL', 'eR'); K.push({ t: tBack + 0.1, e: 'io', tlw: 1 }, { t: tBack + 0.5, e: 'io', tlw: 0 }, { t: tBack + 0.4, e: 'io', tl: [0.2, 0.1, 0.1] });
    m(tBack + 0.9, { p: at(0.3, 0, 0.14), lean: -1.47, sp: [0.05, 0, 0], hd: [-0.05, 0, 0], hL: Sp('r', 0.0, 0.5, -0.36), hR: Sp('r', 0.0, 0.5, 0.36), eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], fL: at(0.86, -0.16, 0.04), fR: at(0.9, 0.16, 0.04), kL: [0.3, 1, -0.3], kR: [0.3, 1, 0.3], fpL: -0.3, fpR: -0.3, brow: 0.2, lid: [0.2, 0.25], br: 0.4 });
    m(tSky + 0.5, { hd: [-0.05, 0.2, 0], brow: 0.5, lid: [0.1, 0.15] }); m(tEnd, { hd: [-0.05, 0.2, 0] }); m(tEnd + 1.0, { hL: Sp('r', -0.2, 0.34, -0.42), hR: Sp('r', -0.2, 0.34, 0.42), eL: [0, -0.3, -1], eR: [0, -0.3, 1], hd: [-0.05, 0, 0], lid: [0.6, 0.5], brow: 0.1 }); m(e['3.32'] - 0.4, { lid: [0.85, 0.7] }); m(TT - 0.8, { lid: [1, 1], brow: 0.15 }); m(TT + 0.5, { lid: [1, 1] });
    /* the moth */
    const mothM = new T.MeshBasicMaterial({ color: 0xe9e2cc, side: T.DoubleSide }), wingG = new T.BufferGeometry(); wingG.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.012, 0, 0, -0.016, 0.046, 0, 0.022, 0, 0, -0.016, 0.036, 0, -0.03, 0.046, 0, 0.022]), 3));
    const moth = new T.Group(), wL = new T.Mesh(wingG, mothM), wR = new T.Mesh(wingG, mothM), bd = new T.Mesh(place(ball(0.006, 0.006, 0.02, 6, 5), 0, 0, 0), mothM); wR.scale.x = -1; moth.add(wL, wR, bd); moth.scale.setScalar(0.72); const fxG = group(moth);
    const _n = new V3(), _f = new V3(), far = new V3(...at(0.4, 2.6, 1.9)), nose = (out) => out.set(0.184, 0.088, 0).applyMatrix4(cast.manny.b.skull.matrixWorld), qSit = new Q4(-0.5, -0.5, -0.5, 0.5), UPY = new V3(0, 1, 0);      /* the end of his nose; and how a moth sits on it: wings flat to his face, head up */
    const crick = []; for (let i = 0, tt = 0.3; tt < 80; i++, tt += 0.45 + (i % 3) * 0.07) crick.push([tt, (k, a) => k.chirp(a, 4300 + (i % 4) * 120, 3, 0.1)]);
    held(K, t['3.25'] + 0.1, 'hL', 'eL', 'gL'); held(K, t['3.26'] + 1.0, 'hL', 'eL'); held(K, t['3.27'] + 6.4, 'hL', 'eL'); held(K, t['3.29'] + 0.1, 'hL', 'eL'); held(K, t['3.28'] + 1.3, 'jaw');
    /* the arm with the band on it stays up while he is looking at it, and goes back to his knee in under a second (not all the way through her line); and the start, when the claws come, is a start (his back had been straightening for ten seconds to be ready for it) */
    held(K, t['3.26'] - 0.9, 'hL', 'eL', 'gL'); held(K, t['3.27'] + 2.6, 'hL', 'eL'); held(K, tHand - 0.8, 'hL', 'eL'); held(K, e['3.29'] - 1.1, 'hL', 'eL'); held(K, tClaw - 0.02, 'sp', 'lean');
    sequence({ id: 'rock', dur: TT, place: 'oasis', look: 'moonRock', lookAt: (tl) => ['moonRock', 'moonTail', sstep(tBack, tSky, tl)], cast: { manny: K }, fxG, also: [SET3],
      cam(shot) { const hd = at(0.3, 0, 0.82), sh = [RK[0], 1, RK[2], 5], azS = azOf(RKD[0], RKD[2]), sky = [RK[0] + STv[0] * 30, 1 + STv[1] * 30, RK[2] + STv[2] * 30];
        /* the rock, and the lights of home behind it */
        shot([{ t: 0, tg: [RK[0], 1.3, RK[2]], az: azS + 14, el: 2, d: 9.5, fov: 38, sh }, { t: t['3.24'] - 0.3, tg: [RK[0], 1.3, RK[2]], az: azS + 10, el: 2, d: 7.2, fov: 38, e: 'io' }]);
        shot([{ t: t['3.24'] - 0.3, tg: up3(hd, -0.1), az: azS + 32, el: 2, d: 2.9, sh }, { t: t['3.26'] - 0.3, tg: up3(hd, -0.1), az: azS + 26, el: 2, d: 2.6, e: 'lin' }]);
        shot([{ t: t['3.26'] - 0.3, tg: up3(hd, -0.02), az: azS - 24, el: 0, d: 1.9, sh }, { t: t['3.27'] + 3.0, tg: up3(hd, -0.02), az: azS - 30, el: 0, d: 1.8, e: 'lin' }]);
        /* over his shoulder: the sand, the sky, and the star she is talking about without saying so */
        shot([{ t: t['3.27'] + 3.0, tg: up3(hd, 0.55), az: azS + 163, el: -27, d: 2.5, fov: 42, floor: 0.25, sh }, { t: tHand - 0.1, tg: up3(hd, 0.6), az: azS + 159, el: -28, d: 2.35, fov: 42, e: 'lin' }]);
        shot([{ t: tHand - 0.1, tg: at(0.5, 0.08, 0.72), az: azS - 34, el: 5, d: 1.9, sh }, { t: t['3.29'] - 0.2, tg: at(0.5, 0.08, 0.72), az: azS - 28, el: 5, d: 1.75, e: 'lin' }]);
        shot([{ t: t['3.29'] - 0.2, tg: up3(hd, -0.1), az: azS + 30, el: 2, d: 2.7, sh }, { t: tNose - 1.5, tg: up3(hd, -0.1), az: azS + 24, el: 2, d: 2.5, e: 'lin' }]);
        /* the moth; his nose; his eyes */
        shot([{ t: tNose - 1.5, tg: up3(hd, 0.02), az: azS - 16, el: 2, d: 2.0, sh }, { t: tNose + 0.2, tg: up3(hd, 0.0), az: azS - 8, el: 2, d: 1.45, e: 'io' }, { t: tClaw + 1.0, tg: up3(hd, 0.0), az: azS - 6, el: 2, d: 1.5, e: 'lin' }]);
        shot([{ t: tClaw + 1.0, tg: up3(hd, -0.08), az: azS + 14, el: 3, d: 2.3, sh }, { t: tBack + 0.2, tg: up3(hd, -0.08), az: azS + 10, el: 3, d: 2.1, e: 'lin' }, { t: tSky, tg: at(0.1, 0, 0.45), az: azS + 60, el: 12, d: 2.8, e: 'io' }]);
        shot([{ t: tSky, tg: sky, az: azS + 180, el: -34, d: 29.4, fov: 30, floor: 0.2, sh }, { t: tEnd, tg: sky, az: azS + 180, el: -35, d: 29.5, fov: 26, e: 'lin' }]);
        shot([{ t: tEnd, tg: at(-0.15, 0, 0.3), az: azS + 20, el: 58, d: 2.4, sh }, { t: TT, tg: at(-0.2, 0, 0.3), az: azS + 16, el: 62, d: 2.0, e: 'lin' }]);      /* from over his feet: his face the right way up */
      },
      lines: [...D24.lines, ...D28.lines, ...D29.lines, ...D30.lines, ...D32.lines],
      bed: () => ({ wind: 0.2, drone: 0.5 }),
      cues: [...crick.filter(([tt]) => tt < TT - 1), [0.8, (k, a) => k.bell(a, 293.66, 4, 0.05)], [2.0, (k, a) => k.bell(a, 440, 4, 0.05)], [t['3.27'] + 3.2, (k, a) => { k.bell(a, 587.33, 4, 0.045); k.shimmer(a + 0.3); }], [t['3.27'] + 5.5, (k, a) => k.bell(a, 880, 4, 0.04)],
        [tMoth, (k, a) => k.flutter(a, 1.6, 0.8)], [tMoth + 1.7, (k, a) => k.flutter(a, tNose - tMoth - 1.8, 1)], [tNose, (k, a) => k.pat(a)], [tNose + 0.5, (k, a) => k.ting(a)], [tClaw, (k, a) => { k.shing(a, 1.2); k.shing(a + 0.04, 1.35); }], [tClaw + 0.12, (k, a) => k.flutter(a, 1.4, 1)],
        [tBack + 0.85, (k, a) => k.pat(a)], [tSky + 0.2, (k, a) => { k.bell(a, 311.13, 5, 0.06); k.bass(a, 77.78, 5, 0.14); }], [tSky + 1.4, (k, a) => k.bell(a, 466.16, 5, 0.05)], [tEnd + 0.4, (k, a) => { k.bell(a, 587.33, 5, 0.045); k.shimmer(a + 0.4); }], [TT - 2.0, (k, a) => k.bell(a, 293.66, 5, 0.05)]],
      update(tl, amb, fx) { night(); band(1.2 * pulse(tl, tClaw, 1.2)); O.bridge(TH); fx.fade = Math.max(1 - sstep(0, 1.6, tl), sstep(TT - 1.9, TT - 0.1, tl)); nose(_n);
        /* the moth: in from the dark, round once, down onto his nose; and at the bang, off and up */
        let flap = 30; if (tl < tNose) { const u = sstep(tMoth, tNose, tl), w = 1 - u; _f.copy(far).lerp(_n, u); _f.x += 0.5 * w * Math.sin(u * 9) + 0.06 * w * Math.sin(amb * 9); _f.y += 0.3 * w * Math.sin(u * 13 + 1) + 0.05 * w * Math.sin(amb * 7); _f.z += 0.5 * w * Math.cos(u * 9); moth.visible = tl > tMoth; }
        else if (tl < tClaw + 0.08) { _f.copy(_n); flap = 2.2; moth.visible = true; }
        else { const dt = tl - tClaw - 0.08; _f.copy(_n); _f.y += 0.9 * dt + 0.25 * dt * dt; _f.x += RKD[0] * 0.5 * dt + 0.2 * Math.sin(dt * 7); _f.z += RKD[2] * 0.5 * dt + 0.2 * Math.cos(dt * 5.5); moth.visible = dt < 5; }
        moth.position.copy(_f); if (tl >= tNose && tl < tClaw + 0.08) { cast.manny.b.skull.getWorldQuaternion(moth.quaternion); moth.quaternion.multiply(qSit); } else moth.quaternion.setFromAxisAngle(UPY, amb * 2.3);
        const a = flap > 5 ? 0.9 * Math.sin(amb * flap) : 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(amb * flap)); wL.rotation.z = a; wR.rotation.z = -a; },
    });
  }
}
