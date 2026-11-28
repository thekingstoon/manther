/* ------------------------------------------------------------------ chapter 4: The Leap. Beats 18 to 21: training at the Ring (to music), the pebble, the oasis on fire and the Leap, and the wraps.
   Sequences: train1 (morning: the pillar, the arch), train2 (noon: lunch, melons), train3 (sunset: pillar to pillar, the whole ring), pebble (the streak), leap (the Gap, burning), counts (night). */
LOOKS.noon = Object.assign({}, LOOKS.morning, { dir: [0.22, 0.94, 0.26], li: 5.6, hi: 1.05, haze: [0.98, 0.9, 0.78], exp: 1.02 });      /* the sun overhead: short shadows */
LOOKS.fireA = Object.assign({}, LOOKS.dusk, { zen: [0.03, 0.035, 0.1], hor: [0.42, 0.16, 0.1], haze: [0.75, 0.3, 0.14], lc: 0xff8a40, li: 4.4, hs: 0x5a5a9a, hg: 0xb85420, hi: 1.25, fc: 0xff7a38, fi: 1.5, fog: 0.011, stars: 0.3, exp: 1.12, vig: 0.42 });      /* dusk, and a tree alight: everything is lit from the fire's side and from below */
LOOKS.fireB = Object.assign({}, LOOKS.fireA, { li: 3.5, hi: 1.0, fi: 1.05 });                    /* the same as the flames dip: the two are mixed back and forth, and that is the flicker */
LOOKS.smokeNight = Object.assign({}, LOOKS.moon, { fi: 2.3, hi: 1.7, fog: 0.012, haze: [0.07, 0.07, 0.1], vig: 0.4 });      /* the fire is out: night, smoke hanging in it */
LOOKS.violetNight = Object.assign({}, LOOKS.smokeNight, { zen: [0.05, 0.02, 0.12], hor: [0.2, 0.08, 0.3], hs: 0x8a5ad8, fc: 0xb48cff, fi: 3.0, tail: 1 });      /* the same, as his light crosses the sky */

function buildChapter4(ctx) {
  const { ring, oasis, PL, cast } = ctx, HP = PI / 2, O = oasis;
  const SP = { fx: 'spirit' }, _v = new V3(), _w = new V3();
  const groupR = (...th) => { const g = new T.Group(); if (th.length) g.add(...th); PL.ring.add(g); g.visible = false; return g; };
  const groupO = (...th) => { const g = new T.Group(); if (th.length) g.add(...th); PL.oasis.add(g); g.visible = false; return g; };
  const dotsOn = (list, glow, uT) => { const d = dots(list, glow, uT); d.material.side = T.DoubleSide; return d; };      /* dots() winds its quads backwards: drawn front faces only (the default), nothing of them appears. This chapter's are drawn from both sides */
  const sandP = (list, uT, lit) => { const d = dotsOn(list, false, uT); d.material.uniforms.uLit.value.set(lit[0], lit[1], lit[2]); return d; };
  const puff = (o) => Object.assign({ jit: 0.25, jy: 0.1, dt: 0.1, cone: 0.75, life: [0.7, 1.5], size: [0.08, 0.46], g: 1.2, drag: 2.2, col: [1.25, 1.05, 0.82], a: 0.6 }, o);
  const PIL = (i, r = PIL_R) => { const a = (15 + 30 * (((i % 12) + 12) % 12)) * DEG; return [Math.cos(a) * r, Math.sin(a) * r]; };      /* where pillar i stands (0..11, going round) */
  const M0 = { e: 'hold', show: 1, form: 1, sash: 1, band: 1, pack: 1, pk: [0, 0], cL: 0, cR: 0, cg: 0.25, tlw: 0, wraps: 0, free: 0 };      /* Manny as he now is */
  const P0 = { e: 'hold', show: 1, ride: 0, tuck: 0 };
  const cut = (k) => Object.assign(k, { e: 'hold' });                                 /* a whole key that a body jumps to (a cut in the picture) */
  const FLAT = { lean: HP - 0.06, sp: [0, 0, 0], hL: [0.06, 0.42, -0.36], hR: [0.06, 0.4, 0.38], eL: [0, -0.3, -1], eR: [0, -0.3, 1], fL: Sp('p', 0.1, -0.58, -0.13), fR: Sp('p', 0.1, -0.575, 0.15), kL: [1, 0, -0.2], kR: [1, 0, 0.2], fwL: 0, fwR: 0, fpL: 1.2, fpR: 1.2 };      /* flat on his front (hips 0.15 above the ground) */
  /* the tune of the training: his theme (the title's), quieter, round and round; nothing of the melody is played over a line */
  const BT = 0.45, NOTE = { D5: 587.33, Fs5: 739.99, A5: 880, B5: 987.77, E5: 659.26, A4: 440, D6: 1174.66 };
  const MEL = [[0, 'D5'], [0.5, 'Fs5'], [1, 'A5'], [2, 'B5'], [2.5, 'A5'], [3, 'Fs5'], [4, 'E5'], [4.5, 'D5'], [5, 'E5'], [5.5, 'Fs5'], [6.5, 'D5'], [7, 'A4'], [8, 'D5'], [8.5, 'Fs5'], [9, 'A5'], [10, 'D6'], [10.5, 'B5'], [11, 'A5'], [12, 'Fs5'], [12.5, 'E5'], [13, 'D5']], BASS = [146.83, 146.83, 110, 110, 146.83, 146.83, 98, 110];
  const tune = (t0, t1, quiet = [], lv = 1) => { const L = [], hush = (tt) => quiet.some(([a, b]) => tt > a - 0.15 && tt < b + 0.05);
    for (let b = 0, tt = t0; tt < t1 - 0.2; b++, tt = t0 + b * BT) { const q = hush(tt) ? 0.45 : 1;
      L.push([tt, (k, a) => (b % 2 ? k.slap(a, 0.32 * q * lv) : k.drum(a, 0.5 * q * lv))], [tt + BT / 2, (k, a) => k.shaker(a, 0.26 * q * lv)]);
      if (b % 2 === 0) L.push([tt, (k, a) => k.bass(a, BASS[(b / 2) % 8], BT * 1.7, 0.13 * q * lv)]); }
    for (let bar = 0; t0 + bar * 16 * BT < t1; bar++) for (const [b, nm] of MEL) { const tt = t0 + (bar * 16 + b) * BT; if (tt < t1 - 0.3 && !hush(tt)) L.push([tt, (k, a) => k.mar(a, NOTE[nm], 0.1 * lv)]); }
    return L; };
  const spans = (D, ...ids) => ids.map((id) => [D.t[id], D.e[id]]);
  const gold = () => cast.manny.mats.gold, band = (more = 0) => { const g = gold(); g.emissive.setHex(0xff9a2a); g.emissiveIntensity = 0.3 + 2.4 * G.onyx + more; };
  const glowT = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, { clamp: true });
  const halo = (size) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowT, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sp.scale.setScalar(size); sp.renderOrder = 8; return sp; };
  const HANGM = { hL: [0.06, -0.67, -0.335], hR: [0.06, -0.67, 0.335] };
  const UPB = { rp: [-0.1, -0.13, 0.07], roll: 0.38, lean: 0.12, sp: [0.1, 0, 0] }, onSh = { hL: Sp('mc', -0.01, 0.2, -0.14), hR: Sp('mc', 0.02, 0.19, 0.2) };
  const riding = (o) => Object.assign({}, REST, { t: 0, e: 'hold', show: 1, ride: 1, ryaw: 0, tuck: 1, eL: [-0.3, -1, -0.5], eR: [-0.3, -1, 0.5], gL: 0.7, gR: 0.7, brow: 0.4 }, UPB, onSh, o);      /* Pip, up in the bag, a hand on each of his shoulders */
  /* on all fours, and stretched out in the air, said relative to himself (hips 0.46 above what he is on): for where the collision guard is off (`free: 1`: pillar tops, the lintels) */
  const CR = { lean: 1.15, sp: [-0.1, 0, 0], hL: Sp('r', 0.55, -0.455, -0.15), hR: Sp('r', 0.55, -0.455, 0.15), eL: [-0.7, 0.2, -0.7], eR: [-0.7, 0.2, 0.7], fL: Sp('r', -0.1, -0.46, -0.11), fR: Sp('r', -0.1, -0.46, 0.11), kL: [1, 0, -0.35], kR: [1, 0, 0.35], fpL: 0, fpR: 0, hd: [-0.9, 0, 0], gL: 0.1, gR: 0.1, sL: 0.6, sR: 0.6 };
  const FLY = { lean: 1.3, sp: [-0.25, 0, 0], hL: [0.18, 0.62, -0.2], hR: [0.18, 0.62, 0.2], eL: [0, -0.3, -1], eR: [0, -0.3, 1], fL: Sp('p', 0.04, -0.6, -0.1), fR: Sp('p', 0.04, -0.6, 0.1), fpL: 0.9, fpR: 0.9, hd: [-1.0, 0, 0] };
  const PILH = [5.2, 1.6, 3.0, 5.2, 5.2, 2.4, 2.8, 5.2, 5.2, 3.4, 5.2, 5.2], TOP = (i) => { const j = ((i % 12) + 12) % 12, q = PIL(j); return [q[0], PILH[j] > 5 ? 6.22 : PILH[j] - 0.28, q[1]]; };      /* what he stands on at pillar i: the lintel over a tall one, the broken top of a short one */
  /* hop(K, t0, T, A, B, H, land): from all fours on A through the air to all fours on B (world points), H above the straight line half way; land false leaves the arrival to the caller */
  const hop = (K, t0, T_, A, B, H = 1.2, land = true) => { const yw = dirYaw(B[0] - A[0], B[2] - A[2]), at = (u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u) + H * 4 * u * (1 - u) + 0.46, lerp(A[2], B[2], u)];
    K.push(Object.assign({ t: t0 + 0.02, e: 'lin', p: at(0), yaw: yw, roll: 0, fwL: 1, fwR: 1 }, CR));
    K.push(Object.assign({ t: t0 + T_ * 0.22, e: 'lin', p: at(0.22), fwL: 0, fwR: 0 }, FLY), { t: t0 + T_ * 0.5, e: 'lin', p: at(0.5) }, Object.assign({ t: t0 + T_ * 0.78, e: 'lin', p: at(0.78), fwL: 0, fwR: 0 }, FLY, { lean: 1.05, hd: [-0.7, 0, 0] }));
    if (land) K.push(Object.assign({ t: t0 + T_, e: 'lin', p: at(1), fwL: 1, fwR: 1 }, CR)); return yw; };

  /* ---- the fallen arch: a beam of the Ring lying across two stumps, out in the sand beyond its east side. Shown only in this chapter's Ring sequences (`also: [SET4]`). ---- */
  const ARX = 18.5, ARTOP = 1.9, ARZ0 = -3.1, ARZ1 = 3.1, SET4 = groupR();
  { const parts = [place(new T.BoxGeometry(0.5, 0.34, ARZ1 - ARZ0), ARX, ARTOP - 0.17, 0)];
    for (const z of [-2.45, 2.45]) parts.push(place(new T.CylinderGeometry(0.45, 0.47, 0.8, 20), ARX, 0.4, z), place(new T.CylinderGeometry(0.43, 0.45, 0.76, 20), ARX + 0.03, 1.18, z + 0.02));
    parts.push(place(new T.BoxGeometry(0.5, 0.34, 1.3), ARX - 0.9, 0.14, ARZ0 - 1.9, 0.04, 0.6, 0.08));      /* the end that broke off it */
    parts.push(place(new T.BoxGeometry(1.7, 0.5, 0.6), 16.2, 0.25, 7.0, 0, 0.05, 0));                    /* a block, table high: the melons */
    SET4.add(mesh(merge(parts), M.stone, true)); }
  ctx.SET4 = SET4;

  /* ============ beat 18, morning: straight into a pillar; along the arch and off the end of it ============ */
  { const S0 = [-3.5, 0, 0.2], PX = PIL(0), dU = (() => { const dx = PX[0] - S0[0], dz = PX[1] - S0[2], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })(), yU = dirYaw(dU[0], dU[1]), rU = rightOf(yU);
    const along = (d, y = 0, sd = 0) => [PX[0] - dU[0] * d + rU[0] * sd, y, PX[1] - dU[1] * d + rU[2] * sd];      /* a point d metres short of the pillar's middle, on his line */
    const E0 = along(1.25), tGo = 1.25, TG = 1.86, tHit = tGo + TG, tSlide = tHit + 0.55, tDown = tSlide + 0.75, PP1 = [9.8, 0, -0.6], yP1 = dirYaw(PX[0] - PP1[0], PX[1] - PP1[2]);
    const D1 = dialog(tHit + 1.55, [[0, '4.01', SP], [0.45, '4.02']]), tArch = D1.end + 0.75;
    /* the arch */
    const yN = dirYaw(0, -1), tStep = tArch + 0.9, TW = 5.0, tEnd = tStep + TW, tTip = tEnd + 0.75, tLand = tTip + 0.62, D2 = dialog(tLand + 0.95, [[0, '4.03', SP], [0.5, '4.04']]), TT = D2.end + 0.9;
    const t = Object.assign({}, D1.t, D2.t), e = Object.assign({}, D1.e, D2.e);
    /* ---- Manny ---- */
    const KM = [onFours(0, 1, S0, yU, { set: Object.assign({}, M0, { hd: [-0.8, 0, 0], brow: -0.6, lid: [0.25, 0.3], tl: [0.7, 0.1, 0.9] }) })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    for (let i = 0; i < 4; i++) m(0.2 + i * 0.24, { p: [S0[0] - dU[0] * 0.06, 0.4 + (i % 2) * 0.05, S0[2] - dU[1] * 0.06], roll: i % 2 ? 0.1 : -0.1, lean: 1.2 });      /* settling himself, like a cat that is about to go */
    m(tGo - 0.04, { p: [S0[0], 0.46, S0[2]], roll: 0, lean: 1.1 });
    const G1 = gallop(1, tGo, TG, lineTo(S0, E0)); for (const q of G1) KM.push(q);
    m(tGo + 0.3, { brow: -0.8, lid: [0.2, 0.25], jaw: 0.25, hd: [-1.1, 0, 0] });
    /* into it: flat against the shaft, arms round it, a cheek on the stone; then down it */
    const hug = (y, r = 0.5) => ({ hL: Wd(...along(0.14, y, -r)), hR: Wd(...along(0.14, y, r)), eL: [0, -0.2, -1], eR: [0, -0.2, 1], gL: 0, gR: 0, sL: 1, sR: 1 }), legs = (y) => ({ fL: along(0.3, y, -0.52), fR: along(0.3, y, 0.52), kL: [0.3, 0.2, -1], kR: [0.3, 0.2, 1], fwL: 0, fwR: 0, fpL: 0.4, fpR: 0.4 });      /* arms and legs round the shaft */
    KM.push({ t: tHit - 0.03, e: 'hold', free: 1 }); held(KM, tHit - 0.04, 'eL', 'eR', 'kL', 'kR', 'gL', 'gR', 'sL', 'sR');
    m(tHit + 0.05, Object.assign({ e: 'lin', p: along(0.66, 1.0), yaw: yU, lean: 0.04, roll: 0, sp: [-0.1, 0, 0], hd: [-0.2, 1.0, 0.1], brow: 0.9, lid: [0, 0], jaw: 0.5, tl: [0.2, 0.02, 0.1] }, hug(1.55), legs(0.62)));
    m(tSlide, Object.assign({ p: along(0.66, 1.0), hd: [-0.2, 1.0, 0.1], lid: [0.7, 0.6], jaw: 0.2 }, hug(1.55), legs(0.62)));
    m(tSlide + 0.4, Object.assign({ e: 'in', p: along(0.9, 0.56), lean: -0.2 }, hug(1.1, 0.54), { fL: along(0.75, 0.5, -0.5), fR: along(0.75, 0.5, 0.5) }));
    m(tDown, Object.assign({ e: 'out', p: along(1.55, 0.16), lean: -1.32, sp: [0.1, 0, 0], hd: [0.35, 0, 0], lid: [1, 1], brow: -0.2, jaw: 0.15, fL: along(0.92, 0.42, -0.2), fR: along(0.9, 0.5, 0.22), kL: [0.3, 1, -0.3], kR: [0.3, 1, 0.3], hL: [-0.1, 0.02, -0.62], hR: [-0.1, 0.02, 0.62], eL: [-0.3, -1, -0.3], eR: [-0.3, -1, 0.3], gL: 0.3, gR: 0.3, sL: 0.3, sR: 0.3 }));
    KM.push({ t: tDown + 0.02, e: 'hold', free: 0 }); m(t['4.01'] + 0.2, { lid: [0.5, 0.4], hd: [0.2, 0, 0] });      /* (on the sand again: with the guard off his tail hung a metre down through it) */ m(e['4.02'] + 0.2, { lid: [0.9, 0.9], hd: [0.4, 0, 0] });
    /* on the arch: arms out, one foot in front of the other */
    const ARS = [ARX, ARTOP, 2.45], ARE = [ARX, ARTOP, ARZ0 + 0.14], OUT = (a) => ({ hL: [0.02, -0.06 + a, -0.74], hR: [0.02, -0.06 - a, 0.74], eL: [-0.3, -0.9, -0.3], eR: [-0.3, -0.9, 0.3], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 });
    KM.push(cut(stand(tArch, 1, ARS, yN, { wide: 0.035, set: Object.assign({}, M0, OUT(0), { free: 1, hd: [0.45, 0, 0], brow: -0.5, lid: [0.2, 0.25], tl: [0.5, 0.25, 0.8] }) })));
    for (const q of walk(1, tStep, TW, lineTo(ARS, ARE), { stride: 0.26, wide: 0.035, hands: false, lean: 0.03 })) KM.push(q);
    for (let i = 0, n = Math.round((tEnd - tArch) / 0.42); i < n; i++) { const a = (i % 2 ? 0.16 : -0.16) * (0.5 + 0.5 * ((i * 7) % 5) / 4); m(tArch + 0.3 + i * 0.42, Object.assign({ roll: -a * 0.7, sp: [0.06, 0, a * 0.5] }, OUT(a))); }
    m(tStep + 2.4, { hd: [0.3, 0, 0], brow: 0.1, jaw: 0.1 }); m(tEnd - 0.5, { hd: [0.1, 0, 0], brow: 0.5, lid: [0.12, 0.15], jaw: 0.25 });      /* (it is going well. He looks up) */
    /* one step too many: a foot on nothing, arms going, and over */
    held(KM, tEnd + 0.02, 'p', 'lean', 'roll', 'sp', 'fL', 'fR', 'hL', 'hR', 'fwL', 'fwR', 'fpL', 'fpR', 'kL', 'kR');
    m(tEnd + 0.3, { fL: [ARX - 0.035, ARTOP - 0.12, ARZ0 - 0.2], fwL: 0.3, fpL: 0.4, lean: 0.2, hd: [0.6, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.6, hL: [0.3, 0.3, -0.6], hR: [-0.2, 0.4, 0.6] });
    m(tEnd + 0.52, { lean: 0.5, hL: [-0.2, 0.5, -0.6], hR: [0.3, 0.2, 0.6], p: [ARX, ARTOP + 0.62, ARZ0 + 0.02] });
    m(tTip, { e: 'in', lean: 1.0, p: [ARX, ARTOP + 0.52, ARZ0 - 0.2], hL: [0.3, 0.45, -0.5], hR: [0.3, 0.45, 0.5], fR: [ARX + 0.035, ARTOP + 0.1, ARZ0 + 0.3], fwR: 0, fpR: 0.6, fL: [ARX - 0.035, ARTOP - 0.2, ARZ0 - 0.1], fwL: 0, jaw: 0.85 });
    m(tLand, Object.assign({ e: 'in', p: [ARX, 0.15, ARZ0 - 1.0], roll: 0, hd: [-0.3, 0, 0], jaw: 0.4, tl: [0.3, 0.1, 0.4] }, FLAT));
    KM.push({ t: tLand + 0.02, e: 'hold', free: 0 }); m(tLand + 0.5, { hd: [0.12, 0, 0], lid: [1, 0.9], jaw: 0.1, brow: -0.2 }); m(TT + 0.5, { hd: [0.12, 0, 0] });
    /* ---- Pip: watching from the side; then sitting on the end of the arch ---- */
    const pP1 = up3(PP1, 0.33), lp1 = (to, nod, tilt) => lookHd(pP1, yP1, 0.5, to, nod, tilt), KP = [stand(0, 0.5, PP1, yP1, { set: Object.assign({}, P0, HIP, { hd: lp1(S0), brow: 0.4, lid: [0.1, 0.12], tl: [0.7, 0.2, 0.6] }) })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    p(tGo, { hd: lp1(S0) }); p(tHit - 0.1, { e: 'lin', hd: lp1(E0) }); p(tHit + 0.3, { hd: lp1(E0, -0.1), brow: 0.9, lid: [0, 0.05], jaw: 0.3 }); p(tDown + 0.2, { hd: lp1(along(1.6, 0.2), 0.05), brow: 0.3, lid: [0.2, 0.2], jaw: 0 });
    held(KP, t['4.02'] - 0.25, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); p(t['4.02'] + 0.1, { hL: [0.2, -0.2, -0.5], hR: [0.2, -0.2, 0.5], eL: [-0.4, -0.9, -0.2], eR: [-0.4, -0.9, 0.2], gL: 0.1, gR: 0.1, sL: 0.6, sR: 0.6, hd: lp1(along(1.6, 0.2), 0, 0.15), brow: 0.6 }); p(e['4.02'] + 0.3, { hd: lp1(along(1.6, 0.2), 0.05, 0) });
    const SEAT = [ARX - 0.82, 0.31, ARZ0 - 1.72], yE = dirYaw(0.25, 1), pS = up3(SEAT, 0.1), ls = (to, nod, tilt) => lookHd(pS, yE, 0.5, to, nod, tilt);      /* (on the piece that broke off the arch's end, looking back along it at him) */
    KP.push(cut(sitEdge(tArch, 0.5, SEAT, yE, { set: Object.assign({}, P0, { hd: ls(up3(ARS, 0.9)), brow: 0.5, lid: [0.1, 0.12], tl: [0.4, 0.15, 0.4] }) })));
    p(tStep + 2.5, { hd: ls([ARX, ARTOP + 0.9, 0]) }); p(tEnd, { hd: ls([ARX, ARTOP + 0.9, ARZ0 + 0.2]), brow: 0.7 }); p(tTip + 0.1, { hd: ls([ARX, ARTOP + 0.6, ARZ0]), brow: 0.95, lid: [0, 0.05], jaw: 0.3 }); p(tLand + 0.3, { hd: ls([ARX, 0.2, ARZ0 - 1], 0.05), brow: 0.2, lid: [0.2, 0.2], jaw: 0 });
    p(t['4.04'] - 0.1, { hd: ls([ARX + 1.5, 0.6, ARZ0 + 2], 0, 0.2), brow: 0.6 }); p(TT + 0.5, { hd: ls([ARX + 1.5, 0.6, ARZ0 + 2], 0.05, 0.1) });
    /* ---- dust ---- */
    const uT = { value: 0 }, lit = [1.0, 0.92, 0.8], fxG = groupR();
    fxG.add(sandP([puff({ n: 34, at: along(0.5, 5.0), jit: 0.45, jy: 0.3, t: tHit + 0.04, dt: 0.5, dir: [0, -1, 0], cone: 0.5, v: [0.1, 1.2], life: [1.2, 2.2], size: [0.03, 0.2], g: 2.4, drag: 1.4 }), puff({ n: 22, at: along(0.7, 1.1), jit: 0.3, t: tHit + 0.01, dir: [-dU[0], 0.3, -dU[1]], v: [0.5, 2] }),
      puff({ n: 40, at: [ARX, 0, ARZ0 - 0.9], jit: 0.35, t: tLand, dir: [0, 0.6, -0.5], v: [0.6, 2.4] })], uT, lit));
    const azS = azOf(-dU[1], dU[0]), steps = G1.steps.map(([tt, w]) => [tt, (k, a) => k.step(a, w === 'h' ? 0.3 : 0.42)]), wsteps = []; for (let i = 0; i < 18; i++) wsteps.push([tStep + (i + 0.9) * TW / 19, (k, a) => k.step(a, 0.16)]);
    sequence({ id: 'train1', chapter: 'The Leap', chapterN: 4, dur: TT, place: 'ring', look: 'morning', hard: true, cast: { manny: KM, pip: KP }, fxG, uT, also: [SET4],
      cam(shot) { const sh = [4, 1, 2, 16], shA = [ARX, 1, 0, 9];
        shot([{ t: 0, tg: [S0[0] + dU[0] * 0.6, 0.55, S0[2] + dU[1] * 0.6], az: azS + 38, el: 5, d: 4.6, fov: 38, sh }, { t: tGo + 0.25, tg: [S0[0] + dU[0] * 0.9, 0.55, S0[2] + dU[1] * 0.9], az: azS + 34, el: 5, d: 4.4, fov: 38, e: 'lin' }]);
        shot([{ t: tGo + 0.25, tg: [S0[0] + dU[0] * 2.1, 0.7, S0[2] + dU[1] * 2.1], az: azS + 16, el: 4, d: 6.2, fov: 40, sh }, { t: tHit - 0.02, tg: along(1.25, 0.7), az: azS + 6, el: 4, d: 6.0, fov: 40, e: 'lin' }]);      /* (beside him all the way: he goes at one speed along one line, so the camera's keys say it) */
        shot([{ t: tHit - 0.02, tg: along(0.9, 1.25), az: azS + 4, el: 3, d: 4.6, fov: 38, sh: [PX[0], 1, PX[1], 7] }, { t: t['4.02'] - 0.3, tg: along(1.0, 1.0), az: azS + 8, el: 4, d: 4.2, fov: 38, e: 'io' }]);
        shot([{ t: t['4.02'] - 0.3, tg: up3(PP1, 0.52), az: azOf(PX[0] - PP1[0], PX[1] - PP1[2]) + 24, el: 3, d: 1.7, sh: [PP1[0], 0.5, PP1[2], 4] }, { t: tArch, tg: up3(PP1, 0.52), az: azOf(PX[0] - PP1[0], PX[1] - PP1[2]) + 20, el: 3, d: 1.6, e: 'lin' }]);
        shot([{ t: tArch, tg: [ARX, 2.2, 0.6], az: 171, el: -1, d: 9.6, fov: 30, sh: shA }, { t: tEnd + 0.2, tg: [ARX, 2.25, -1.6], az: 173, el: -1, d: 7.6, fov: 30, e: 'lin' }]);      /* (from beyond its end, along it: his arms are out to the sides, and from the side nothing of them was seen) */
        shot([{ t: tEnd + 0.2, tg: [ARX, 1.8, -2.5], az: 66, el: 2, d: 5.6, fov: 38, sh: shA }, { t: tTip, tg: [ARX, 1.7, -2.7], az: 64, el: 2, d: 5.4, fov: 38, e: 'lin' }, { t: tLand + 0.2, tg: [ARX, 1.0, -3.1], az: 62, el: 4, d: 5.6, fov: 38, e: 'io' }, { t: t['4.04'] - 0.3, tg: [ARX, 0.9, -3.2], az: 60, el: 5, d: 5.4, fov: 38, e: 'lin' }]);
        shot([{ t: t['4.04'] - 0.3, tg: [SEAT[0], 0.62, SEAT[2]], az: 40, el: 3, d: 1.8, sh: shA }, { t: TT, tg: [SEAT[0], 0.62, SEAT[2]], az: 36, el: 3, d: 1.7, e: 'lin' }]);
      },
      lines: [...D1.lines, ...D2.lines, [tHit + 0.03, 'x.oof2', { mute: 1 }], [tTip + 0.05, 'x.whoa2', { mute: 1 }]],
      cues: [...tune(0.1, TT, spans({ t, e }, '4.01', '4.02', '4.03', '4.04')), ...steps, ...wsteps, [tHit, (k, a) => { k.thud(a, 1.3); k.punch(a + 0.01, 0.6); }], [tHit + 0.25, (k, a) => k.rustle(a, 0.6)], [tSlide, (k, a) => k.squeak(a, 0.7, 0.7)], [tDown - 0.05, (k, a) => k.thud(a, 0.5)],
        [tEnd + 0.3, (k, a) => k.whoosh(a, 0.5)], [tLand, (k, a) => { k.thud(a, 1.1); k.rustle(a + 0.05, 0.7); }]],
      bed: () => ({ wind: 0.2, air: 0.5 }),
    });
  }

  /* ============ beat 18, noon: lunch, hanging from the arch by his tail; and the melons, which will not be clawed ============ */
  { const yW = dirYaw(-1, 0), yN = dirYaw(0, -1), rN = rightOf(yN), HX = ARX + 0.4, HY = 1.2, PIN = [ARX - 0.06, ARTOP + 0.035, 0], uT = { value: 0 }, fxG = groupR();
    const fig = mesh(place(blob(14, 10, (d, q) => q.set(d.x * 0.036, d.y * (d.y > 0 ? 0.05 : 0.04), d.z * 0.036)), 0, 0, 0), new T.MeshStandardMaterial({ color: 0x6d3b78, roughness: 0.5 }), true); fxG.add(fig);
    const rindM = new T.MeshStandardMaterial({ color: 0x4f8a34, roughness: 0.6, side: T.DoubleSide }), redM = new T.MeshStandardMaterial({ color: 0xe2463c, roughness: 0.5 });
    const MEL = [[15.72, 0.615, 7.0], [16.2, 0.615, 7.0], [16.68, 0.615, 7.0]], mel = MEL.map((q) => { const o = mesh(new T.SphereGeometry(0.115, 16, 12), rindM, true); o.position.set(q[0], q[1], q[2]); fxG.add(o); return o; });
    const half = () => { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.115, 14, 8, 0, TAU, 0, PI / 2), rindM, true), mesh(place(new T.CircleGeometry(0.11, 14), 0, 0.002, 0, HP, 0, 0), redM, false)); fxG.add(g); g.visible = false; return g; }, hA = half(), hat = half();
    const D3 = dialog(2.5, [[0, '4.05', SP], [0.45, '4.06']]), tMel = D3.end + 1.3, D4 = dialog(tMel + 0.9, [[0, '4.07']]), t = Object.assign({}, D3.t, D4.t), e = Object.assign({}, D3.e, D4.e), t7 = t['4.07'], tButt = e['4.07'] + 1.0, tSplit = tButt + 0.55, TT = tSplit + 2.5;
    /* ---- Manny, upside down ---- */
    const KM = [Object.assign({ t: 0, p: [HX, HY, 0], yaw: yW, lean: PI, roll: 0, sp: [0.25, 0, 0] }, REST, M0, { free: 1, tlw: 1, tlp: Wd(...PIN), tls: -1, tlb: [0.34, 0.3, 0], hL: [0.3, 0.27, -0.07], wL: [-0.5, -0.5, 0], eL: [0.3, -0.5, -1], gL: 0.8, hR: [0.1, 0.6, 0.25], eR: [0.3, 0, 1], gR: 0.3,      /* (hands are said from the chest: his mouth is 0.17 ahead of it and 0.36 beyond) */
      fL: Sp('p', 0.44, -0.02, -0.09), fR: Sp('p', 0.4, 0.06, 0.1), kL: [0.8, -0.3, -0.7], kR: [0.8, -0.3, 0.7], fwL: 0, fwR: 0, hd: [0.05, 0, 0], brow: 0.3, lid: [0.3, 0.3] })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    for (let i = 0; 0.55 + i * 1.1 < tMel - 0.1; i++) m(0.55 + i * 1.1, { p: [HX + (i % 2 ? 0.04 : -0.04), HY, (i % 2 ? 0.05 : -0.05)], roll: i % 2 ? 0.07 : -0.07, hR: [0.1, 0.6, i % 2 ? 0.31 : 0.19] });
    const chew = (a, b) => { for (let i = 0, tt = a; tt < b; i++, tt += 0.17) KM.push({ t: tt, e: 'io', jaw: i % 2 ? 0.4 : 0.1 }); };
    const biteAt = (tt) => { held(KM, tt - 0.3, 'hL'); m(tt, { hL: [0.25, 0.33, -0.02], jaw: 0.6 }); m(tt + 0.14, { jaw: 0.05 }); m(tt + 0.42, { hL: [0.3, 0.27, -0.07] }); };
    biteAt(0.8); chew(1.1, t['4.05'] + 0.3); m(t['4.05'] + 0.5, { hd: [0.1, -0.5, 0], brow: -0.4, lid: [0.4, 0.35], jaw: 0.1 }); m(e['4.05'] + 0.2, { hd: [0.05, -0.2, 0], brow: 0.1 }); m(e['4.06'] + 0.2, { hd: [0.05, 0, 0], brow: 0.4, lid: [0.5, 0.45] }); biteAt(e['4.06'] + 0.5); chew(e['4.06'] + 0.8, tMel - 0.05);
    /* ---- Manny at the melons ---- */
    const M2 = [16.2, 0, 8.02], ft = (z) => ({ fL: [M2[0] - rN[0] * 0.1, 0, z - rN[2] * 0.1], fR: [M2[0] + rN[0] * 0.1, 0, z + rN[2] * 0.1] });
    KM.push(cut(stand(tMel, 1, M2, yN, { set: Object.assign({}, M0, HANGM, { hd: [0.3, 0, 0], brow: -0.5, lid: [0.2, 0.25], tl: [0.5, 0.2, 0.6] }) })));
    m(t7 - 0.22, { hR: [0.1, -0.2, 0.42], eR: [-0.6, -0.4, 0.6], gR: 0, sR: 1, sp: [0, 0.3, 0], brow: -0.8 }); m(t7 + 0.1, { e: 'out', hR: [0.66, 0.1, 0.1], eR: [0, -0.7, 0.7], lean: 0.12, sp: [0.1, -0.25, 0], hd: [0.2, 0, 0] }); m(t7 + 0.75, { hR: [0.66, 0.1, 0.1], lean: 0.12 });
    m(t7 + 1.15, { hR: [0.36, 0.14, 0.1], eR: [-0.2, -0.9, 0.5], lean: 0.02, sp: [0.15, 0, 0], hd: [0.42, -0.15, 0], brow: 0.6, lid: [0.1, 0.12] }); for (let i = 0; i < 4; i++) m(t7 + 1.85 + i * 0.11, { hR: [0.36, i % 2 ? 0.2 : 0.1, 0.1] });
    m(t7 + 2.45, { e: 'out', hR: [0.6, 0.04, 0.1], eR: [0, -0.7, 0.7], hd: [0.25, 0, 0], brow: -0.3 }); m(e['4.07'] + 0.1, { hR: [0.6, 0.04, 0.1] });
    m(e['4.07'] + 0.55, { hR: HANGM.hR, eR: REST.eR, gR: 0.45, sR: 0.08, sp: [0.22, 0, 0], lean: 0, hd: [0.4, 0, 0], brow: 0.1, lid: [0.45, 0.4] }); held(KM, tButt - 0.05, 'p', 'lean', 'sp', 'hd', 'hL', 'hR', 'eL', 'eR', 'fL', 'fR', 'brow', 'lid');
    m(tButt + 0.28, Object.assign({ p: [M2[0], 0.64, 7.74], lean: -0.18, sp: [-0.15, 0, 0], hd: [-0.2, 0, 0], brow: -0.9, lid: [0.2, 0.25], hL: Wd(15.92, 0.52, 7.3), hR: Wd(16.48, 0.52, 7.3), eL: [-0.5, -0.3, -1], eR: [-0.5, -0.3, 1], gL: 0.1, gR: 0.1 }, ft(7.74)));
    m(tSplit, { e: 'in', p: [M2[0], 0.66, 7.7], lean: 1.02, sp: [0.5, 0, 0], hd: [0.55, 0, 0], lid: [1, 1] }); m(tSplit + 0.4, { p: [M2[0], 0.66, 7.7], lean: 1.02, sp: [0.5, 0, 0], hd: [0.55, 0, 0] });
    m(tSplit + 1.15, { p: [M2[0], 0.655, 7.76], lean: 0, sp: [0, 0, 0], hd: [-0.1, 0, 0.12], lid: [0.5, 0.5], brow: 0.3, cross: 0.9, jaw: 0.15, hL: HANGM.hL, hR: HANGM.hR, eL: REST.eL, eR: REST.eR }); for (let i = 0; i < 3; i++) m(tSplit + 1.5 + i * 0.35, { roll: i % 2 ? -0.07 : 0.07, hd: [-0.05, 0, i % 2 ? -0.12 : 0.12] }); m(TT + 0.5, { roll: 0, cross: 0.6 });
    KM.push({ t: tMel + 0.1, e: 'hold', cross: 0 });
    /* ---- Pip: on the arch above him; then beside the block ---- */
    const SE = [ARX + 0.14, ARTOP, 0.95], yE = dirYaw(1, 0), pS = up3(SE, 0.1), KP = [sitEdge(0, 0.5, SE, yE, { set: Object.assign({}, P0, { hd: lookHd(pS, yE, 0.5, [HX + 0.3, 0.9, 0.2]), brow: 0.4, lid: [0.12, 0.15], tl: [0.4, 0.15, 0.4] }) })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    p(t['4.05'] + 0.6, { hd: lookHd(pS, yE, 0.5, [HX + 0.3, 0.9, 0.2], 0, 0.2), brow: 0.6 }); p(e['4.06'] + 0.4, { hd: lookHd(pS, yE, 0.5, [HX + 0.3, 0.9, 0.2], 0.05, -0.1), brow: 0.2, lid: [0.3, 0.3] });
    const PP2 = [15.02, 0, 7.55], yP2 = dirYaw(1, 0.25), pP2 = up3(PP2, 0.33), l2 = (to, nod, tilt) => lookHd(pP2, yP2, 0.5, to, nod, tilt);
    KP.push(cut(stand(tMel, 0.5, PP2, yP2, { set: Object.assign({}, P0, HIP, { hd: l2([16.2, 1.2, 8.0]), brow: 0.4, lid: [0.1, 0.12], tl: [0.7, 0.2, 0.6] }) })));
    p(t7 + 0.3, { hd: l2(MEL[1]), brow: 0.7 }); p(t7 + 1.3, { hd: l2([16.3, 1.1, 7.8]) }); p(e['4.07'] + 0.4, { hd: l2(MEL[1]), brow: 0.2, lid: [0.3, 0.3] }); p(tButt + 0.3, { hd: l2([16.2, 1.2, 7.8]), brow: 0.6 });
    held(KP, tSplit - 0.1, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); p(tSplit + 0.12, { e: 'out', hd: l2(MEL[1], -0.1), brow: 0.95, lid: [0, 0.05], jaw: 0.4, hL: [0.1, 0.3, -0.4], hR: [0.1, 0.3, 0.4], eL: REST.eL, eR: REST.eR, gL: 0, gR: 0, sL: 1, sR: 1 });
    p(tSplit + 1.3, { hd: l2([16.2, 1.3, 7.8]), brow: 0.7, lid: [0.1, 0.1], jaw: 0.1, hL: [0.21, 0.35, -0.07], hR: [0.21, 0.34, 0.08], eL: [-0.2, -1, -0.4], eR: [-0.2, -1, 0.4], gL: 0.3, gR: 0.3, sL: 0.2, sR: 0.2 }); for (let i = 0; i < 5; i++) p(tSplit + 1.5 + i * 0.16, { p: up3(pP2, i % 2 ? 0 : 0.03), sp: [i % 2 ? 0.12 : 0.02, 0, 0] });
    fxG.add(dotsOn([{ n: 40, at: MEL[1], jit: 0.06, t: tSplit, dt: 0.04, dir: [0, 0.7, 0.2], cone: 0.9, v: [0.8, 3], life: [0.4, 0.9], size: [0.02, 0.05], g: 7, drag: 0.6, col: [0.95, 0.25, 0.2], a: 0.9 }], false, uT));
    sequence({ id: 'train2', dur: TT, place: 'ring', look: 'noon', hard: true, cast: { manny: KM, pip: KP }, fxG, uT, also: [SET4],
      cam(shot) { const shA = [ARX, 1, 0, 9], shM = [16.2, 1, 7.6, 6];
        shot([{ t: 0, tg: [ARX + 0.3, 1.0, 0.25], az: 66, el: 1, d: 4.3, sh: shA }, { t: tMel, tg: [ARX + 0.3, 0.95, 0.2], az: 72, el: 1, d: 3.8, e: 'lin' }]);
        shot([{ t: tMel, tg: [16.1, 0.95, 7.7], az: 152, el: 5, d: 3.6, sh: shM }, { t: tButt + 0.1, tg: [16.1, 0.95, 7.7], az: 148, el: 5, d: 3.3, e: 'lin' }]);
        shot([{ t: tButt + 0.1, tg: [16.2, 0.8, 7.4], az: 100, el: 3, d: 2.9, sh: shM }, { t: tSplit + 0.7, tg: [16.2, 0.8, 7.4], az: 104, el: 3, d: 2.8, e: 'lin' }]);
        shot([{ t: tSplit + 0.7, tg: [16.1, 1.1, 7.7], az: 158, el: 2, d: 2.9, sh: shM }, { t: TT, tg: [16.1, 1.12, 7.7], az: 154, el: 2, d: 2.7, e: 'lin' }]);
      },
      lines: [...D3.lines, ...D4.lines],
      cues: [...tune(0.1, TT, spans({ t, e }, '4.05', '4.06', '4.07')), [t7 + 0.05, (k, a) => k.whoosh(a, 0.5)], [t7 + 2.42, (k, a) => k.whoosh(a, 0.35)], [tSplit, (k, a) => { k.knock(a, 1); k.splat(a + 0.01, 0.9); }], [tSplit + 0.5, (k, a) => k.squish(a, 0.5)]],
      bed: () => ({ wind: 0.16, air: 0.6 }),
      update(tl) { band(); const R = cast.manny; fig.visible = tl < tMel; if (fig.visible) hold(fig, R, 'L', FIG_R, FIG_HOLD);
        const sp = tl >= tSplit; mel[1].visible = !sp; hA.visible = hat.visible = sp; mel[0].visible = mel[2].visible = tl >= tMel;
        if (sp) { const u = sstep(tSplit, tSplit + 0.5, tl); hA.position.set(MEL[1][0] - 0.05 - 0.2 * u, MEL[1][1] - 0.115 * u + 0.1 * 4 * u * (1 - u), MEL[1][2] - 0.04); hA.rotation.set(0, 0, HP + (HP + 0.25) * u);
          R.b.skull.getWorldQuaternion(hat.quaternion); hat.position.set(0.01, 0.19, 0).applyMatrix4(R.b.skull.matrixWorld).multiplyScalar(R.k); } },
    });
  }

  /* ============ beat 18, sunset: pillar to pillar. One; two; and the third is a tall one ============ */
  { const A = TOP(1), B = TOP(2), PX = PIL(3), dC = (() => { const dx = PX[0] - B[0], dz = PX[1] - B[2], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })(), yBC = dirYaw(dC[0], dC[1]), rC = rightOf(yBC), yAB = dirYaw(B[0] - A[0], B[2] - A[2]);
    const on3 = (d, y, sd = 0) => [PX[0] - dC[0] * d + rC[0] * sd, y, PX[1] - dC[1] * d + rC[2] * sd], hug = (y) => ({ hL: Wd(...on3(0.14, y, -0.5)), hR: Wd(...on3(0.14, y, 0.5)), eL: [0, -0.2, -1], eR: [0, -0.2, 1], gL: 0, gR: 0, sL: 1, sR: 1 }), legs = (y) => ({ fL: on3(0.3, y, -0.52), fR: on3(0.3, y, 0.52), kL: [0.3, 0.2, -1], kR: [0.3, 0.2, 1], fwL: 0, fwR: 0, fpL: 0.4, fpR: 0.4 });
    const tJ1 = 1.0, TJ = 0.8, tJ2 = tJ1 + TJ + 1.15, tMiss = tJ2 + 0.74, tSl = tMiss + 0.5, tBot = tSl + 1.25, TT = tBot + 0.7, HY = 4.05, PP = [3.0, 0, 6.6], yP = dirYaw(0.05, 1), pP = up3(PP, 0.33), lp = (to, nod, tilt) => lookHd(pP, yP, 0.5, to, nod, tilt);
    const KM = [Object.assign({ t: 0, e: 'io', p: [A[0], A[1] + 0.46, A[2]], yaw: yAB, roll: 0, fwL: 1, fwR: 1 }, REST, M0, CR, { free: 1, tl: [0.6, 0.1, 0.6], brow: -0.6, lid: [0.2, 0.25] })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    for (let i = 0; i < 3; i++) m(0.25 + i * 0.24, { p: [A[0], A[1] + 0.42 + (i % 2) * 0.05, A[2]], roll: i % 2 ? 0.1 : -0.1 }); m(tJ1, { p: [A[0], A[1] + 0.46, A[2]], roll: 0 });
    hop(KM, tJ1, TJ, A, B, 1.25); m(tJ1 + TJ + 0.15, { p: [B[0], B[1] + 0.4, B[2]], lean: 1.25 }); m(tJ1 + TJ + 0.5, { p: [B[0], B[1] + 0.5, B[2]], lean: 0.95, hd: [-0.6, -0.6, 0], brow: 0.6, lid: [0.1, 0.12], jaw: 0.2 });      /* made it. He looks round at her */
    m(tJ2 - 0.3, { yaw: yBC, hd: [-1.0, 0, 0], brow: -0.7, lid: [0.2, 0.25], jaw: 0, lean: 1.15, p: [B[0], B[1] + 0.44, B[2]] });
    hop(KM, tJ2, tMiss - tJ2 + 0.1, B, on3(0.2, HY - 1.1), 2.0, false);
    m(tMiss + 0.03, Object.assign({ e: 'lin', p: on3(0.66, HY), yaw: yBC, lean: 0.04, roll: 0, sp: [-0.1, 0, 0], hd: [-0.2, 1.0, 0.1], brow: 0.9, lid: [0, 0], jaw: 0.5, tl: [0.2, 0.02, 0.1] }, hug(HY + 0.55), legs(HY - 0.38)));
    m(tSl, Object.assign({ p: on3(0.66, HY), lid: [0.7, 0.6], jaw: 0.2 }, hug(HY + 0.55), legs(HY - 0.38)));
    m(tBot, Object.assign({ e: 'io', p: on3(0.74, 1.05), lid: [1, 1], jaw: 0.1 }, hug(1.6), legs(0.66))); m(TT + 0.5, { hd: [-0.1, 1.0, 0.1] });
    const KP = [stand(0, 0.5, PP, yP, { set: Object.assign({}, P0, HIP, { hd: lp(up3(A, 0.5)), brow: 0.5, lid: [0.1, 0.12], tl: [0.7, 0.2, 0.6] }) })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    p(tJ1, { hd: lp(up3(A, 0.5)) }); p(tJ1 + TJ, { e: 'lin', hd: lp(up3(B, 0.5)), brow: 0.8 }); p(tJ2, { hd: lp(up3(B, 0.5)) }); p(tMiss, { e: 'lin', hd: lp(on3(0.7, HY)) }); p(tMiss + 0.25, { brow: 0.95, lid: [0, 0.05], jaw: 0.3 }); p(tBot, { hd: lp(on3(0.7, 1.2)), brow: 0.2, lid: [0.25, 0.25], jaw: 0 });
    const uT = { value: 0 }, fxG = groupR(); fxG.add(sandP([puff({ n: 26, at: on3(0.5, 5.6), jit: 0.45, jy: 0.3, t: tMiss + 0.04, dt: 0.5, dir: [0, -1, 0], cone: 0.5, v: [0.1, 1.2], life: [1.2, 2.2], size: [0.03, 0.2], g: 2.4, drag: 1.4 }), puff({ n: 18, at: on3(0.7, HY), jit: 0.3, t: tMiss + 0.01, dir: [-dC[0], 0.3, -dC[1]], v: [0.5, 2] })], uT, [1.0, 0.8, 0.62]));
    sequence({ id: 'train3', dur: TT, place: 'ring', look: 'sunset', hard: true, cast: { manny: KM, pip: KP }, fxG, uT, also: [SET4],
      cam(shot) { const sh = [3, 2, 11, 12];
        shot([{ t: 0, tg: [4.6, 2.6, 12.0], az: 184, el: -6, d: 11.5, fov: 44, sh }, { t: tJ2 - 0.15, tg: [3.6, 2.9, 12.2], az: 186, el: -6, d: 10.8, fov: 44, e: 'lin' }]);
        shot([{ t: tJ2 - 0.15, tg: [-0.6, 3.5, 12.75], az: 196, el: -7, d: 9.6, fov: 42, sh: [0, 3, 12.7, 9] }, { t: tMiss + 0.3, tg: [-1.8, 3.6, 12.75], az: 198, el: -6, d: 8.2, fov: 42, e: 'lin' }, { t: TT, tg: [-2.6, 2.3, 12.75], az: 200, el: -3, d: 6.6, fov: 42, e: 'io' }]);
      },
      lines: [[tJ2 + 0.08, 'x.whoa2', { mute: 1 }], [tMiss + 0.02, 'x.oof', { mute: 1 }]],
      cues: [...tune(0.1, TT), [tJ1, (k, a) => k.whoosh(a, 0.6)], [tJ1 + TJ, (k, a) => k.thud(a, 0.6)], [tJ2, (k, a) => k.whoosh(a, 0.7)], [tMiss, (k, a) => { k.thud(a, 1.3); k.punch(a + 0.01, 0.6); }], [tMiss + 0.25, (k, a) => k.rustle(a, 0.6)], [tSl, (k, a) => k.squeak(a, 1.2, 0.7)]],
      bed: () => ({ wind: 0.24, air: 0.3 }),
    });
  }

  /* ============ beat 18, as the sun goes down: the whole ring of pillar tops, all the way round ============ */
  { const LIN = new Set(['3-4', '7-8', '10-11', '11-0']), LND = [2.5, 0, 9.5], ST = [2.15, 0, 8.95], PPL = [1.45, 0, 8.25], yMP = dirYaw(PPL[0] - ST[0], PPL[2] - ST[2]), yPM = yMP + PI, pPL = up3(PPL, 0.33), lpl = (to, nod, tilt) => lookHd(pPL, yPM, 0.5, to, nod, tilt);
    const KM = [Object.assign({ t: 0, e: 'io', p: up3(TOP(3), 0.46), yaw: dirYaw(TOP(4)[0] - TOP(3)[0], TOP(4)[2] - TOP(3)[2]), roll: 0, fwL: 1, fwR: 1 }, REST, M0, CR, { free: 1, tl: [0.7, 0.1, 0.9], brow: -0.7, lid: [0.2, 0.25] })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    const legs = [], steps = [], whoo = []; let tt = 0.7;
    for (let j = 3; j < 14; j++) { const a = ((j % 12) + 12) % 12, b = (a + 1) % 12, A = TOP(a), B = TOP(b);
      if (LIN.has(a + '-' + b)) { const G = gallop(1, tt, 0.75, lineTo(A, B)); for (const q of G) KM.push(q); for (const [ts] of G.steps) steps.push(ts); KM.push(Object.assign({ t: tt + 0.01, e: 'lin', fwL: 1, fwR: 1 }, { eL: CR.eL, eR: CR.eR, kL: CR.kL, kR: CR.kR, hd: [-1.05, 0, 0] })); legs.push([tt, tt + 0.75, a, b]); tt += 0.75; }
      else { const dy = B[1] - A[1]; hop(KM, tt, 0.72, A, B, dy > 1 ? 1.5 : dy < -1 ? 0.9 : 1.2); whoo.push(tt); legs.push([tt, tt + 0.72, a, b]); tt += 0.72; } }
    const tOff = tt, tL = tOff + 0.7, D5 = dialog(tL + 1.5, [[0, '4.08'], [0.45, '4.09', SP], [0.45, '4.10']]), t = D5.t, e = D5.e, TT = D5.end + 0.9;
    hop(KM, tOff, tL - tOff, TOP(2), LND, 0.7); whoo.push(tOff);
    KM.push({ t: tL + 0.02, e: 'hold', free: 0 }); m(tL + 0.3, { e: 'out', p: [lerp(LND[0], ST[0], 0.7), 0.44, lerp(LND[2], ST[2], 0.7)] });
    KM.push(stand(tL + 1.0, 1, ST, yMP, { set: Object.assign({}, { hL: [0.1, 0.34, -0.74], hR: [0.1, 0.34, 0.74], eL: [-0.3, -0.9, -0.3], eR: [-0.3, -0.9, 0.3], gL: 0, gR: 0, sL: 1, sR: 1, hd: [0.2, 0, 0], brow: 0.9, lid: [0.05, 0.1], jaw: 0.45, tl: [0.8, 0.25, 1.2] }) }));
    for (let i = 0; tL + 1.2 + i * 0.33 < TT; i++) m(tL + 1.2 + i * 0.33, { sp: [i % 2 ? 0.1 : -0.02, 0, 0] });                    /* out of breath */
    m(t['4.08'] + 0.9, Object.assign({ gL: 1, gR: 1, sL: 0.1, sR: 0.1, jaw: 0.2 }, HIP)); m(t['4.09'] + 0.25, { hd: [0.2, -0.6, 0], brow: -0.4, lid: [0.3, 0.3] }); m(e['4.09'] + 0.1, { hd: [0.25, -0.6, 0], brow: -0.6 });
    held(KM, t['4.10'] - 0.2, 'hL', 'eL', 'gL'); m(t['4.10'] + 0.15, { hL: [0.32, 0.06, -0.2], eL: [-0.2, -0.9, -0.5], gL: 0.8, hd: [0.35, -0.45, 0], brow: 0.5, lid: [0.1, 0.12] }); m(e['4.10'] + 0.3, { hd: [0.3, -0.4, 0], brow: 0.2 }); m(TT + 0.5, { hd: [0.3, -0.4, 0] });
    /* Pip: turning her head after him as far as it goes; then up and down on the spot */
    const KP = [stand(0, 0.5, PPL, yPM, { set: Object.assign({}, P0, { hL: [0.1, 0.3, -0.42], hR: [0.1, 0.3, 0.42], gL: 0, gR: 0, sL: 1, sR: 1, hd: lpl(up3(TOP(3), 0.5)), brow: 0.9, lid: [0.02, 0.06], jaw: 0.3, tl: [0.8, 0.25, 1.2] }) })], p = (tt2, o) => KP.push(Object.assign({ t: tt2, e: 'io' }, o));
    for (const [a0, a1, a, b] of legs) p(a1, { e: 'lin', hd: lpl(up3(TOP(b), 0.5)) }); p(tL, { e: 'lin', hd: lpl(up3(LND, 0.5)) }); p(tL + 0.9, { hd: lpl(up3(ST, 1.1)) });
    cheer(KP, t['4.08'] - 0.1, 2.2, pPL); p(e['4.08'] + 0.3, Object.assign({ p: pPL, hd: lpl(up3(ST, 1.1)), brow: 0.7, jaw: 0, gL: 1, gR: 1 }, HIP)); p(t['4.09'] + 0.5, { hd: lpl(up3(ST, 0.9), 0, 0.15), brow: 0.2 }); p(TT + 0.5, { hd: lpl(up3(ST, 1.1)) });
    const uT = { value: 0 }, fxG = groupR(); fxG.add(sandP([puff({ n: 36, at: LND, jit: 0.3, t: tL, dir: [ST[0] - LND[0], 0.5, ST[2] - LND[2]], v: [0.6, 2.4] })], uT, [1.0, 0.76, 0.6]));
    const pan = legs.map(([a0, a1, a, b]) => ({ t: a1, tg: up3(TOP(b), 0.5), az: 270 - (15 + 30 * (b < 3 ? b + 12 : b)), el: Math.asin(clamp((2.2 - TOP(b)[1] - 0.5) / 12.8, -0.5, 0.5)) / DEG, d: 12.8, fov: 25, e: 'lin' })), mid = [(ST[0] + PPL[0]) / 2, 0.72, (ST[2] + PPL[2]) / 2];
    sequence({ id: 'lap', dur: TT, place: 'ring', look: 'sunset', lookAt: (tl) => ['sunset', 'dusk0', 0.35 + 0.2 * sstep(0, tL, tl)], hard: true, cast: { manny: KM, pip: KP }, fxG, uT, also: [SET4],
      cam(shot) { const sh = [0, 3, 0, 16];
        shot([{ t: 0, tg: up3(TOP(3), 0.5), az: 270 - 105, el: Math.asin((2.2 - 6.72) / 12.8) / DEG, d: 12.8, fov: 25, sh }, { t: 0.7, tg: up3(TOP(3), 0.5), az: 270 - 105, el: Math.asin((2.2 - 6.72) / 12.8) / DEG, d: 12.8, fov: 25, e: 'lin' }, ...pan,
          { t: tL + 0.25, tg: up3(LND, 0.5), az: 270 - 75 - 360, el: 4, d: 9.0, fov: 25, e: 'lin' }]);
        shot([{ t: tL + 0.25, tg: mid, az: azOf(0.7, -0.7) + 8, el: 4, d: 3.9, sh: [mid[0], 0.7, mid[2], 5] }, { t: t['4.09'] - 0.2, tg: mid, az: azOf(0.7, -0.7) + 2, el: 4, d: 3.5, e: 'lin' }]);
        shot([{ t: t['4.09'] - 0.2, tg: up3(ST, 1.2), az: azOf(PPL[0] - ST[0], PPL[2] - ST[2]) - 32, el: 2, d: 2.1, sh: [ST[0], 1, ST[2], 4] }, { t: TT, tg: up3(ST, 1.2), az: azOf(PPL[0] - ST[0], PPL[2] - ST[2]) - 28, el: 2, d: 1.95, e: 'lin' }]);
      },
      lines: [...D5.lines, [0.75, 'x.woo', { mute: 1 }], [2.6, 'x.aah3', { mute: 1 }], [4.9, 'x.waah', { mute: 1 }], [6.5, 'x.woo', { mute: 1, rate: 1.12 }], [tOff + 0.02, 'x.yah', { mute: 1 }]],
      cues: [...tune(0.1, tL - 0.1, [], 1.25), [tL, (k, a) => { k.drum(a, 0.75); for (const f of [293.66, 440, 587.33, 739.99, 880]) k.mar(a, f, 0.09); k.bass(a, 73.42, 2.2, 0.17); k.thud(a + 0.02, 0.65); k.skid(a + 0.05, 0.7); }],
        ...whoo.map((w) => [w, (k, a) => k.whoosh(a, 0.5)]), ...steps.map((w) => [w, (k, a) => k.step(a, 0.25)]), ...legs.filter((q) => !LIN.has(q[2] + '-' + q[3])).map((q) => [q[1], (k, a) => k.thud(a, 0.45)])],
      bed: () => ({ wind: 0.3, air: 0.15 }),
      update() { band(); },
    });
  }

  /* ============ beat 19: a violet streak over their heads; a flash beyond the dunes; and a glow there that does not go out ============ */
  { const ST = [2.15, 0, 8.95], PPL = [1.45, 0, 8.25], yMP = dirYaw(PPL[0] - ST[0], PPL[2] - ST[2]), yPM = yMP + PI, yS = dirYaw(0, 1), IMP = [25, 2, 290], SKY0 = [-20, 70, 60], tuck = { fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 };
    const tStreak = 0.9, D6 = dialog(tStreak + 0.5, [[0, '4.11']]), tFall = tStreak + 1.2, tBoom = tFall + 2.5, D7 = dialog(tBoom + 1.7, [[0, '4.12', SP], [0.5, '4.13']]), tDrop = D7.end + 0.3, D8 = dialog(tDrop + 0.5, [[0, '4.14']]), tMount = D8.end + 0.3, TG = 2.5, TT = tMount + 0.35 + TG + 0.2;
    const t = Object.assign({}, D6.t, D7.t, D8.t), e = Object.assign({}, D6.e, D7.e, D8.e), pPL = up3(PPL, 0.33), lpp = (yw) => (to, nod, tilt) => lookHd(pPL, yw, 0.5, to, nod, tilt), sky = (u) => [lerp(SKY0[0], IMP[0], u), lerp(SKY0[1], IMP[1], u * u * 0.4 + u * 0.6), lerp(SKY0[2], IMP[2], u)];
    const KM = [stand(0, 1, ST, yMP, { set: Object.assign({}, M0, HIP, { hd: [0.3, -0.4, 0], brow: 0.2, lid: [0.12, 0.15], tl: [0.6, 0.2, 0.7] }) })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    m(tStreak + 0.25, { hd: [-0.75, 0.3, 0], brow: 0.9, lid: [0, 0.05], jaw: 0.2 });
    held(KM, tFall + 0.1, 'p', 'yaw', 'fL', 'fR', 'fwL', 'fwR', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); KM.push(Object.assign({ t: tFall + 0.34, e: 'lin', p: up3(ST, 0.73) }, tuck));
    KM.push(stand(tFall + 0.6, 1, ST, yS, { set: Object.assign({}, HANGM, { hd: [-0.45, 0, 0], brow: 0.9, lid: [0, 0.05], jaw: 0.25, tl: [0.3, 0.05, 0.2] }) }));
    m(tBoom - 0.3, { hd: [-0.1, 0, 0] }); m(tBoom + 0.12, { e: 'out', hd: [0.08, 0, 0], lid: [0.7, 0.7], brow: -0.3, hR: [0.32, 0.3, 0.16], eR: [-0.3, -0.8, 0.5], gR: 0.1 }); m(tBoom + 1.1, { lid: [0.05, 0.1], brow: 0.6, hR: HANGM.hR, eR: REST.eR, gR: 0.45, hd: [0, 0, 0], jaw: 0.1 });
    m(t['4.12'] + 0.3, { hd: [0.25, -0.55, 0], brow: 0.1 }); m(e['4.12'] - 0.2, { hd: [0.25, -0.55, 0] }); m(t['4.13'] - 0.1, { hd: [0, 0, 0], brow: 0.8, lid: [0, 0.05] }); m(e['4.13'], { hd: [0.05, 0, 0], brow: 0.5 });
    held(KM, tDrop - 0.02, 'p', 'lean', 'sp', 'hL', 'hR', 'fL', 'fR', 'eL', 'eR', 'kL', 'kR', 'hd', 'gL', 'gR', 'sL', 'sR'); KM.push(onFours(tDrop + 0.4, 1, ST, yS, { set: { hd: [-0.7, 0, 0], brow: -0.5, lid: [0.15, 0.2], jaw: 0, tl: [0.6, 0.1, 0.8] } }));
    m(t['4.14'] - 0.05, { hd: [-0.5, 0.95, 0], brow: 0.3 }); m(e['4.14'] + 0.1, { hd: [-0.5, 0.95, 0] });
    KM.push(cut(onFours(tMount, 1, ST, yS, { set: Object.assign({}, M0, { pk: [1, 0], hd: [-0.72, 0, 0], brow: -0.8, lid: [0.2, 0.25], tl: [0.7, 0.1, 0.9] }) })));
    const WAY = lineTo(ST, [-1.0, 0, 28]), G2 = gallop(1, tMount + 0.35, TG, WAY); for (const q of G2) KM.push(q);
    const KP = [stand(0, 0.5, PPL, yPM, { set: Object.assign({}, P0, HIP, { hd: lpp(yPM)(up3(ST, 1.1)), brow: 0.5, lid: [0.1, 0.12], tl: [0.7, 0.2, 0.6] }) })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    p(tStreak + 0.15, { hd: [-0.8, 0.2, 0], brow: 0.95, lid: [0, 0.03], jaw: 0.3 }); held(KP, t['4.11'] - 0.2, 'hR', 'eR', 'gR', 'sR'); p(t['4.11'] + 0.15, { hR: [0.2, 0.62, 0.3], eR: [0, -0.5, 1], gR: 0.9, sR: 0.1 });
    held(KP, tFall + 0.3, 'p', 'yaw', 'fL', 'fR', 'fwL', 'fwR'); KP.push(Object.assign({ t: tFall + 0.5, e: 'lin', p: up3(PPL, 0.4) }, tuck)); KP.push(stand(tFall + 0.75, 0.5, PPL, yS, { set: { hR: [0.45, 0.3, 0.12], eR: [0, -0.6, 1], gR: 0.9, hL: HANG.hL, hd: [-0.4, 0, 0], brow: 0.9, lid: [0, 0.03], jaw: 0.2 } }));
    p(e['4.11'] + 0.2, { hR: HANG.hR, eR: REST.eR, gR: 0.45, jaw: 0 }); p(tBoom + 0.12, { e: 'out', hd: [0.15, 0, 0], lid: [0.85, 0.85], hL: [0.24, 0.3, -0.1], hR: [0.24, 0.3, 0.1], eL: REST.eL, eR: REST.eR }); p(tBoom + 1.2, { hd: [-0.1, 0, 0], lid: [0.05, 0.08], brow: 0.7, hL: HANG.hL, hR: HANG.hR });
    p(t['4.13'] - 0.2, { hd: lpp(yS)(up3(ST, 1.2)), brow: 0.3 }); p(t['4.14'] + 0.3, { hd: lpp(yS)(up3(ST, 0.6)), brow: 0.7 });
    KP.push(cut(riding({ t: tMount, hd: [-0.15, 0, 0], brow: 0.8, lid: [0.05, 0.1] })));
    const uT = { value: 0 }, fxG = groupR(), head = halo(16), glow = halo(170), flare = halo(60), core = halo(44); fxG.add(head, glow, flare, core); glow.position.set(IMP[0], 12, IMP[2]); flare.position.set(IMP[0], 6, IMP[2]); core.position.set(IMP[0], 5, IMP[2]);
    { const trail = []; for (let i = 0; i < 70; i++) { const u = i / 69; trail.push({ n: 3, at: sky(u), jit: 0.8, t: tFall + u * (tBoom - tFall), dt: 0.05, dir: [0, 1, 0], cone: 1, v: [0.2, 1.5], life: [0.8, 1.6], size: [5, 0.6], g: 0, drag: 1, col: [0.9, 0.5, 1.6], a: 0.8 }); } fxG.add(dotsOn(trail, true, uT)); }
    const mid = [(ST[0] + PPL[0]) / 2, 0.85, (ST[2] + PPL[2]) / 2], at = (s) => WAY(s / 19.3);
    sequence({ id: 'pebble', dur: TT, place: 'ring', look: 'sunset', lookAt: (tl) => ['sunset', 'dusk0', 0.55 + 0.4 * sstep(0, tBoom + 2, tl)], cast: { manny: KM, pip: KP }, fxG, uT, also: [SET4],
      cam(shot) { const sh = [mid[0], 0.8, mid[2], 6];
        shot([{ t: 0, tg: mid, az: azOf(0.7, -0.7) + 4, el: -7, d: 3.3, sh }, { t: tFall + 0.15, tg: [mid[0], 0.95, mid[2]], az: azOf(0.7, -0.7), el: -9, d: 3.0, e: 'lin' }]);
        shot([{ t: tFall + 0.15, tg: [1.9, 2.5, 16], az: 184, el: -4, d: 10.2, fov: 42, sh }, { t: t['4.12'] - 0.3, tg: [1.9, 2.3, 16], az: 185, el: -3, d: 9.0, fov: 42, e: 'lin' }]);
        shot([{ t: t['4.12'] - 0.3, tg: up3(ST, 1.25), az: 22, el: 0, d: 2.3, sh }, { t: tDrop, tg: up3(ST, 1.25), az: 17, el: 0, d: 2.1, e: 'lin' }]);
        shot([{ t: tDrop, tg: [1.8, 0.62, 8.8], az: 58, el: 6, d: 3.5, sh }, { t: tMount, tg: [1.8, 0.6, 8.8], az: 54, el: 6, d: 3.3, e: 'lin' }]);
        shot([{ t: tMount, tg: [ST[0], 0.9, ST[2] + 1.5], az: 208, el: 5, d: 6.0, fov: 38, sh: [1, 1, 13, 12] }, { t: TT, tg: up3(at(14), 1.0), az: 198, el: 4, d: 9.5, fov: 38, e: 'lin' }]);
      },
      lines: [...D6.lines, ...D7.lines, ...D8.lines],
      cues: [[tStreak - 0.4, (k, a) => k.fall(a, tBoom - tStreak + 0.4)], [tBoom + 0.05, (k, a) => { k.omen(a, 3.6); k.thud(a + 0.85, 1.2); }], [tDrop + 0.3, (k, a) => k.thud(a, 0.4)], ...G2.steps.map(([tt, w]) => [tt, (k, a) => k.step(a, w === 'h' ? 0.3 : 0.42)])],
      bed: (tl) => ({ wind: 0.3, drone: 0.55 * sstep(tBoom, tBoom + 2, tl) }),
      update(tl, amb, fx) { band(); const u = clamp((tl - tFall) / (tBoom - tFall), 0, 1), q = sky(u); head.visible = tl > tFall - 0.05 && tl < tBoom; head.position.set(q[0], q[1], q[2]); head.material.color.setRGB(0.8, 0.5, 1.5).multiplyScalar(3 * G.uS.value);
        const k = sstep(tBoom, tBoom + 0.25, tl), after = Math.max(0, tl - tBoom); glow.visible = flare.visible = core.visible = k > 0; glow.material.color.setRGB(1.0, 0.34, 0.2).multiplyScalar((0.8 + 0.15 * n1(tl * 5)) * k * G.uS.value); core.material.color.setRGB(1.0, 0.55, 0.25).multiplyScalar((2.2 + 0.8 * n1(tl * 7 + 3)) * k * G.uS.value); flare.material.color.setRGB(1.0, 0.7, 0.9).multiplyScalar(4 * k * Math.exp(-after * 1.6) * G.uS.value);
        if (tl > tBoom) fx.flash = Math.max(fx.flash, 0.55 * Math.exp(-after * 3.5)); },
    });
  }

  /* ============ beat 20: the oasis on fire. Up the fallen bridge, along the runway, and off the end of it ============ */
  const { A, B, C } = VIL, TH = 0.411, day = () => { M.lamp.emissiveIntensity = 2.2; O.vineTo(); O.bridge(TH); };      /* (the bridge he cut in chapter 3 still lies with its foot on the sand: it is the way up) */
  const ramp = (u) => { O.bridge(TH); O.bridgeAt(u, 0, 0, _v); const r = [_v.x, _v.y, _v.z]; O.bridge(0); return r; };
  cast.t4.carry = { rig: cast.brak, bone: 'chest' }; cast.t6.carry = { rig: cast.brak, bone: 'chest' }; cast.t4.carrySeq = cast.t6.carrySeq = true; cast.t4.ext.bc = cast.t6.ext.bc = { rig: cast.brak, bone: cast.brak.b.chest }; cast.manny.ext.bL = { rig: cast.brak, bone: cast.brak.b.handL };      /* the little ones can be on Brak's back */
  const fireOf = (at, n, size, o = {}) => Object.assign({ n, at, jit: 0.9, jy: 0.3, t: 0, dt: 60, dir: [0.1, 1, 0], cone: 0.35, v: [1.4, 3.4], life: [0.6, 1.3], size: [size, size * 0.2], g: -2.2, drag: 0.8, col: [2.3, 0.82, 0.16], a: 0.75 }, o);
  const smokeOf = (at, n, size, o = {}) => Object.assign({ n, at, jit: 1.0, jy: 0.4, t: 0, dt: 60, dir: [0.25, 1, 0.05], cone: 0.3, v: [1.0, 2.4], life: [3, 6], size: [size, size * 3.2], g: -0.5, drag: 0.4, col: [0.2, 0.17, 0.15], a: 0.2 }, o);
  const emberOf = (at, n, o = {}) => Object.assign({ n, at, jit: 1.2, jy: 0.5, t: 0, dt: 60, dir: [0.2, 1, 0], cone: 0.6, v: [1, 3.2], life: [2, 4.5], size: [0.07, 0.03], g: -0.7, drag: 0.5, col: [3.4, 1.5, 0.4], a: 1 }, o);
  const FIRES = [[-13.4, 10.6, -0.6], [-15.6, 11.6, 1.2], [-12.2, 9.6, -2.6]], GF = [-6.3, 0.2, 0.7];      /* GF: the bough burning on the bank under the Gap */
  { const E = [VIL.edgeA, A.y, 0], LB = [VIL.edgeB, B.y, 0], yWest = dirYaw(-1, 0), yEast = dirYaw(1, 0), F1 = ramp(1), uT = { value: 0 }, fxG = groupO();
    const pts = [[-13.5, 0, -13.2], [-10.2, 0, -14.6], ramp(0.985), ramp(0.9), ramp(0.7), ramp(0.5), ramp(0.3), ramp(0.1), ramp(0.02), [-1.05, A.y, -0.55], [-1.9, A.y, -0.02], [-3.4, A.y, 0], [-5.0, A.y, 0]].map((q) => new V3(q[0], q[1], q[2]));
    const CV = curve(pts, 240), WAY = pathOf((u) => { const f = u * 240, i = Math.min(239, Math.floor(f)), a = CV[i], b = CV[i + 1], k = f - i; return [lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k)]; }, 240);
    let sFoot = 0, sTop = 0; for (let i = 0, best = 1e9, bt = 1e9; i <= 400; i++) { const q = WAY.at(WAY.len * i / 400), d = Math.hypot(q[0] - F1[0], q[1] - F1[1], q[2] - F1[2]), d2 = Math.hypot(q[0] + 0.6, q[1] - A.y, q[2] + 1.2); if (d < best) { best = d; sFoot = WAY.len * i / 400; } if (d2 < bt) { bt = d2; sTop = WAY.len * i / 400; } }
    const D15 = dialog(0.5, [[0, '4.15']]), tRun = 3.0, tFoot = tRun + 1.0, tOff = tFoot + 4.0, D16 = dialog(tFoot + 0.45, [[0, '4.16']]), D17 = dialog(tOff - 1.9, [[0, '4.17']]);
    const tS0 = tOff + 0.28, tS1 = tS0 + 2.4, tCatch = tS1 + 0.42, D18 = dialog(tCatch + 2.0, [[0, '4.18'], [0.3, '4.19'], [0.25, '4.20']]), t = Object.assign({}, D15.t, D16.t, D17.t, D18.t), e = Object.assign({}, D15.e, D16.e, D17.e, D18.e);
    const tGrab = e['4.20'] + 0.8, tSnap = tGrab + 0.55, tHaul = tSnap + 1.5, tOver = tHaul + 6.9, D21 = dialog(tOver + 0.8, [[0, '4.21']]), TT = D21.end + 1.0;      /* tGrab: Brak's hand closes on the tail · tSnap: the vine goes · tHaul: Manny starts up · tOver: all of them are on the boards */ Object.assign(t, D21.t); Object.assign(e, D21.e);
    const warp = (tl) => (tl < tS0 ? tl : tl < tS1 ? tS0 + (tl - tS0) * 0.25 : tS0 + (tS1 - tS0) * 0.25 + (tl - tS1));      /* the fire's clock: a quarter speed while he is at the top of the Leap */
    /* ---- Manny ---- */
    const KM = [onFours(0, 1, WAY.at(0), WAY.yaw(0), { set: Object.assign({}, M0, { pk: [1, 0], hd: [-0.72, 0, 0], brow: -0.8, lid: [0.2, 0.25], tl: [0.7, 0.1, 0.9] }) })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    KM.push(Object.assign({}, KM[0], { t: tRun - 0.01 })); const Ga = gallop(1, tRun, tFoot - tRun, WAY, { to: sFoot }), Gb = gallop(1, tFoot, tOff - tFoot, WAY, { from: sFoot, dl: (sd) => (sd < sTop ? -0.36 : 0) }); for (const q of [...Ga, ...Gb]) KM.push(q);
    KM.push({ t: tFoot + 0.05, e: 'hold', pk: [0, 0] }, { t: tFoot + 0.4, e: 'hold', free: 1 }, { t: tFoot + 0.3, e: 'io', hd: [-1.05, 0, 0] }); held(KM, tOff - 0.03, 'eL', 'eR', 'kL', 'kR');
    m(t['4.17'] - 0.1, { lid: [0.9, 0.9], brow: -0.9 }); m(tOff - 0.1, { lid: [1, 1] });      /* (not looking down: not looking at all) */
    /* ---- the landing's own frame: along it towards the Gap (al), across it (la: south is +, his left when he faces along it), from the middle of its lip. Its boards are 6 cm thick with their tops at DT; the limb that carries it
       ends 12 cm beyond the lip, under the middle. All of this is played at la = LS: south of the limb, so that nothing is under the boards there but air, and on the cameras' side ---- */
    const L0 = VIL.landB, LAp = VIL.landA, _ll = Math.hypot(L0[0] - LAp[0], L0[2] - LAp[2]), aL = [(L0[0] - LAp[0]) / _ll, 0, (L0[2] - LAp[2]) / _ll], lL = [-aL[2], 0, aL[0]], DT = L0[1] - 0.003, LS = 0.34, HY = DT + 0.016;
    const dk = (al, la, y) => [L0[0] + aL[0] * al + lL[0] * la, y, L0[2] + aL[2] * al + lL[2] * la], yIn = dirYaw(-aL[0], -aL[2]), yB = dirYaw(lL[0], lL[2]), inV = new V3(-aL[0], 0, -aL[2]), upV = new V3(0, 1, 0), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    /* a list of [time, values…] read back smoothly: it goes through each row without stopping unless the row is a turning point or a hold */
    const through = (S) => { const n = S.length, mm = S[0].length, D = S.map(() => new Array(mm).fill(0));
      for (let j = 1; j < mm; j++) for (let i = 1; i < n - 1; i++) { const d0 = (S[i][j] - S[i - 1][j]) / (S[i][0] - S[i - 1][0]), d1 = (S[i + 1][j] - S[i][j]) / (S[i + 1][0] - S[i][0]); D[i][j] = d0 * d1 > 0 ? 2 * d0 * d1 / (d0 + d1) : 0; }
      return (tt) => { if (tt <= S[0][0]) return S[0]; if (tt >= S[n - 1][0]) return S[n - 1]; let i = 1; while (S[i][0] < tt) i++; const a = S[i - 1], b = S[i], h = b[0] - a[0], u = (tt - a[0]) / h, u2 = u * u, u3 = u2 * u;
        return a.map((v, j) => (j === 0 ? tt : (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * D[i - 1][j] + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * h * D[i][j])); }; };

    /* the Leap: up off the end; a long time at the top; and short. His hands come down on the boards a foot in from the lip, the claws go in, and they are dragged back to the lip as the rest of him swings in under it */
    const tC = tCatch, CAT = dk(0.60, LS, 5.95), HW = (al, sd, lift = 0, out = 0) => Wd(...dk(al, LS + sd * (0.17 + out), HY + lift));      /* HW: a wrist on the boards (sd 1: his left hand; out: further out to that side) */
    const arc = (x) => { const u = (E[0] - x) / 4.45; return [x, A.y + 0.46 + 1.35 * 4 * u * (1 - u) * 0.96 - 1.55 * u * u, CAT[2] * u * u]; };      /* his hips over the Gap: highest a little before half way; drifting south to where he will catch it */
    KM.push(Object.assign({ t: tOff + 0.12, e: 'lin', p: arc(-5.85), yaw: yWest, roll: 0, fwL: 0, fwR: 0 }, FLY, { lean: 1.0, eL: [0, -0.3, -1], eR: [0, -0.3, 1], kL: [1, 0, -0.3], kR: [1, 0, 0.3], tl: [0.9, 0.04, 0.3], jaw: 0.85, brow: 0.9, tw0: 0, tw1: 0, tlv: 0 }));
    KM.push({ t: tS0, e: 'lin', p: arc(-6.9), lean: 1.12 }, { t: tS1, e: 'lin', p: arc(-8.1), lean: 1.02, hL: [0.3, 0.52, -0.3], hR: [0.3, 0.52, 0.3] }, { t: tS0 + 0.9, e: 'io', lid: [1, 0.2] }, { t: tS0 + 1.4, e: 'io', lid: [0.9, 0], hd: [-0.55, 0, 0.2], brow: 0.95 }, { t: tS1, e: 'io', lid: [0, 0], hd: [-0.9, 0, 0] });
    KM.push({ t: tS0 - 0.05, e: 'lin', tw0: 1, tw1: 1, tp0: Sp('p', -0.5, 0.14, -0.1), tp1: Sp('p', -0.46, 0.02, 0.12) }); for (let i = 0; tS0 + i * 0.3 < tC; i++) KM.push({ t: tS0 + i * 0.3, e: 'io', tp0: Sp('p', -0.5, 0.14 + (i % 2 ? 0.07 : -0.04), -0.1), tp1: Sp('p', -0.46, 0.02 + (i % 2 ? -0.05 : 0.06), 0.12) });
    KM.push({ t: tC + 0.3, e: 'io', tw0: 0, tw1: 0 });
    /* his legs hang straight down whatever the rest of him is doing (Sp('r'): from the hips, by his heading only). His elbows: EUP, up and behind him, over the lip, while his forearms are on the boards; EHANG, behind and out, when he hangs */
    const DANG = { fL: Sp('r', 0.05, -0.585, -0.11), fR: Sp('r', 0.01, -0.585, 0.11), kL: [1, 0, -0.2], kR: [1, 0, 0.2], fwL: 0, fwR: 0, fpL: 0.7, fpR: 0.7 }, EUP = { eL: [-0.8, 0.6, -0.35], eR: [-0.8, 0.6, 0.35] }, EHANG = { eL: [-0.7, -0.2, -0.6], eR: [-0.7, -0.2, 0.6] };
    KM.push({ t: tC - 0.16, e: 'hold', cL: 1, cR: 1, cg: 0.9 }); m(tC - 0.15, { hL: [0.5, 0.46, -0.17], hR: [0.5, 0.46, 0.17], gL: 0, gR: 0, sL: 0.8, sR: 0.8, jaw: 0.9, eL: [0.2, 0.2, -0.9], eR: [0.2, 0.2, 0.9] });
    /* his hands come down on the boards while his shoulders are still as high as the boards are; they are dragged back to the lip as he goes down past it (the forearms over the lip, the elbows above it); and only then does he drop to the length of his arms */
    KM.push(Object.assign({ t: tC, e: 'lin', p: CAT, yaw: yIn, lean: 0.7, sp: [-0.15, 0, 0], hd: [-0.75, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.7, hL: HW(-0.30, 1), hR: HW(-0.30, -1) }, EUP));
    KM.push({ t: tC + 0.14, e: 'lin', p: dk(0.42, LS, 5.73), lean: 0.38 }, { t: tC + 0.2, e: 'lin', p: dk(0.39, LS, 5.54), lean: 0.2, sp: [0, 0, 0], hL: HW(0.035, 1), hR: HW(0.035, -1) }, Object.assign({ t: tC + 0.28, e: 'lin', p: dk(0.37, LS, 5.39), lean: 0.08 }, EHANG), Object.assign({ t: tC + 0.3, e: 'lin' }, DANG));
    KM.push({ t: tC + 0.42, e: 'lin', p: dk(0.30, LS, 5.36), lean: -0.1, hd: [-0.3, 0, 0], fL: Sp('r', 0.22, -0.54, -0.11), fR: Sp('r', 0.16, -0.55, 0.11) });      /* in against the end of it, his legs swinging on under it */
    m(tC + 0.8, { p: dk(0.37, LS, 5.37), lean: 0.06, jaw: 0.4, fL: DANG.fL, fR: DANG.fR }); m(tC + 1.15, { p: dk(0.33, LS, 5.38), lean: 0, hd: [0.2, 0.3, 0], jaw: 0.3, lid: [0.1, 0.12], brow: 0.6, tl: [0.2, 0.03, 0.2] });
    /* ---- Brak, by one hand from a burning vine under the landing's south edge, facing south; two little ones on his back ---- */
    const VT = dk(-0.75, 0.5, 6.35), FV = [VT[0], 4.75, VT[2]], PB0 = dk(-0.47, 0.5, 3.31), LT = 1.158, LB_ = 1.28, FG = 0.24, CN = dk(0.03, LS, DT + 0.035), CNV = new V3(...CN);      /* LT: his tail, taut · LB_: Brak, from between his fists to his hips · FG: his right fist above his left on the tail (his arms are bent, elbows out: hanging at arm's length, the lower fist was in the forearm of the upper) · CN: the lip, where the tail goes over it */
    const HSW = (() => { const hx = -0.9 * aL[0] + 0.16 * lL[0], hz = -0.9 * aL[2] + 0.16 * lL[2], hl = Math.hypot(hx, hz); return [hx / hl, hz / hl]; })(), TH0 = 0.317, ZETA = 0.42;      /* HSW: the way he swings (world x, z): from under the tail's root towards where the vine had him */
    /* Manny's hips from the moment the vine goes: [time after tHaul, along, height, lean]. The yank; then up on his claws, hand over hand: a pull-up, over the lip on his belly, and on along the boards */
    const dSn = tSnap - tHaul, SMf = through([[dSn - 9, 0.33, 5.38, 0], [dSn, 0.33, 5.38, 0], [dSn + 0.18, 0.27, 5.325, -0.04], [dSn + 0.6, 0.31, 5.35, 0.02], [0, 0.31, 5.35, 0.02], [0.7, 0.26, 5.74, 0.05], [1.05, 0.27, 5.70, 0.08], [1.4, 0.24, 6.22, 0.42], [1.55, 0.22, 6.36, 0.6], [1.7, 0.16, 6.48, 0.75], [2.05, 0.15, 6.47, 0.78],
      [2.4, -0.02, 6.72, 0.95], [2.75, -0.25, 6.88, 1.18], [3.05, -0.27, 6.88, 1.18], [3.6, -0.55, 6.88, 1.18], [3.9, -0.57, 6.88, 1.18], [4.45, -0.85, 6.88, 1.18], [4.7, -0.87, 6.88, 1.18], [5.2, -1.1, 6.88, 1.18], [5.6, -1.2, 6.79, 1.34], [6.2, -1.3, 6.65, HP - 0.06]]);
    const rootOf = (sm) => [sm[1] + 0.10 * Math.cos(sm[3]) - 0.01 * Math.sin(sm[3]), sm[2] + 0.10 * Math.sin(sm[3]) + 0.01 * Math.cos(sm[3])];      /* where his tail leaves him: [along, height] */
    /* the swing, worked out once in steps of a fiftieth of a second: a pendulum from the root of his tail (from the lip, once the tail runs over it), shorter and quicker as the tail is hauled in, dying away */
    const DTS = 0.02, NSW = Math.ceil((tHaul + 5.4 - tSnap) / DTS), SWG = new Float32Array(NSW + 1); let tVia = 1e9;
    { let ph = 0; for (let i = 0; i <= NSW; i++) { const tt = tSnap + i * DTS, rt = rootOf(SMf(tt - tHaul)), via = rt[0] < 0.03, lr = via ? Math.max(0.1, LT - Math.hypot(rt[0] - 0.03, rt[1] - CN[1])) : LT; if (via && tVia > 1e8) tVia = tt;
        SWG[i] = TH0 * Math.exp(-ZETA * i * DTS) * Math.cos(ph); ph += Math.sqrt(9.8 / (lr + 1.05)) * DTS; } }
    const swing = (tt) => { if (tt <= tSnap) return TH0; const f = Math.min(NSW - 1e-3, (tt - tSnap) / DTS), i = Math.floor(f); return lerp(SWG[i], SWG[i + 1], f - i); };
    /* where his tail is held, given where it leaves him (world): [the lower fist, the way up the tail from there] */
    const _tr = new V3(), _tf = new V3(), _tu = new V3(), _tp = new V3();
    const tailEnd = (root, tt, F, U) => { const via = tt >= tVia, P = via ? CNV : root, lr = via ? Math.max(0.1, LT - root.distanceTo(CNV)) : LT, th = swing(tt), sn = Math.sin(th), cs = Math.cos(th);
      F.set(P.x + lr * HSW[0] * sn, P.y - lr * cs, P.z + lr * HSW[1] * sn); U.set(-HSW[0] * sn, cs, -HSW[1] * sn); return lr; };
    const rootW = (tt, out) => { const sm = SMf(tt - tHaul), rt = rootOf(sm), q = dk(rt[0], LS, rt[1]); return out.set(q[0], q[1], q[2]); };      /* the same root, from his keys: for laying out Brak's */
    const F0 = (() => { tailEnd(rootW(tGrab, _tr), tGrab, _tf, _tu); return [_tf.x, _tf.y, _tf.z]; })();      /* where the end of his tail waits for Brak's hand */
    /* ---- Manny: the tail let down; the yank; the haul ---- */
    const hdB = lookHd(dk(0.33, LS, 5.38), yIn, 1, up3(PB0, 0.75));
    KM.push({ t: tC + 1.2, e: 'hold', tls: 0.6, tlp: Wd(F0[0] + 0.3 * aL[0], F0[1] - 0.02, F0[2] + 0.3 * aL[2]) }, { t: t['4.18'] - 0.5, e: 'lin', tlw: 0 }, { t: t['4.18'] + 0.1, e: 'io', tlw: 1, tlp: Wd(...F0) });
    for (let i = 0, tt = t['4.18'] + 0.5; tt < tGrab - 0.5; i++, tt += 0.45) KM.push({ t: tt, e: 'io', tlp: Wd(F0[0] + (i % 2 ? 0.07 : -0.05) * aL[0], F0[1], F0[2] + (i % 2 ? 0.07 : -0.05) * aL[2]) });      /* its end swings a little, waiting */
    KM.push({ t: tGrab - 0.3, e: 'io', tlp: Wd(...F0) }, { t: tGrab - 0.02, e: 'lin', tlp: Wd(...F0) }, { t: tGrab, e: 'lin', tlp: Sp('bL', 0, -0.085, 0.03) }, { t: tSnap, e: 'io', tls: 0.6 }, { t: tSnap + 0.15, e: 'io', tls: 0 }, { t: tVia, e: 'hold', tlv: 1, tlv1: Wd(...CN) });
    m(t['4.18'] - 0.35, { hd: hdB, brow: 0.4, lid: [0.1, 0.12], jaw: 0.2 }); m(e['4.19'], { hd: hdB, brow: -0.5 }); m(e['4.20'] + 0.2, { hd: hdB, brow: -0.2 }); m(tSnap - 0.05, { hd: hdB, brow: 0.3, jaw: 0.1 });
    m(tSnap + 0.2, { e: 'out', hd: [-0.5, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.75, cross: 0.8 }); m(tSnap + 0.9, { hd: [-0.2, 0, 0.1], brow: -0.9, lid: [0.5, 0.5], jaw: 0.4, cross: 0.2 }); m(tHaul - 0.1, { hd: [-0.4, 0, 0], brow: -0.9, lid: [0.4, 0.4], jaw: 0.15, cross: 0 });
    KM.push({ t: tC + 1.3, e: 'hold', cross: 0 });
    /* his hands on the boards during the haul: [lifted at, down at, along] after tHaul; before the first, at the lip */
    const PLT = { R: [[0.70, 1.05, -0.38], [2.75, 3.05, -1.0], [4.45, 4.7, -1.5]], L: [[1.7, 2.05, -0.66], [3.6, 3.9, -1.25], [5.2, 5.45, -1.72]] }, tRel = tHaul + 5.4, tFlat = tHaul + 6.2;      /* tRel: his feet let go of the boards · tFlat: he is flat on them */
    const handM = (x, tt) => { const th = tt - tHaul; let al = 0.035, lift = 0, w = 1, out = 0;
      for (const [t0, t1, a1] of PLT[x]) { if (th >= t1) al = a1; else { if (th > t0) { const u = (th - t0) / (t1 - t0); lift = 0.14 * Math.sin(PI * u); out = 0.13 * Math.sin(PI * u); w = 1 - 0.7 * Math.sin(PI * u); al = lerp(al, a1, ease(u)); } break; } }      /* (up, and out round his own chest, which is low over the boards: straight forward, the hand went through it) */
      return { al, lift, w, out }; };
    for (let i = 0, n = Math.ceil((tFlat - tSnap + 0.04) / 0.05); i <= n; i++) { const tt = lerp(tSnap - 0.04, tFlat, i / n), sm = SMf(tt - tHaul), a = handM('L', tt), b = handM('R', tt);
      KM.push({ t: tt, e: 'lin', p: dk(sm[1], LS, sm[2]), lean: sm[3], hL: HW(a.al, 1, a.lift, a.out), hR: HW(b.al, -1, b.lift, b.out) }); }
    held(KM, tHaul + 1.0, 'eL', 'eR', 'sp'); m(tHaul + 1.5, { eL: [-0.6, 0.4, -0.7], eR: [-0.6, 0.4, 0.7], sp: [0.15, 0, 0] }); m(tHaul + 2.9, { eL: [-0.7, 0.2, -0.7], eR: [-0.7, 0.2, 0.7], sp: [-0.1, 0, 0] });
    /* his legs: they hang, and kick as he pulls (the right one only ever backwards: the end of the limb is in front of it). Then a knee comes up and out to the side and that foot is on the boards; the other leg trails over the lip
       and follows; and they step after him, never further behind him than a leg is long */
    const FT = (al, sd, lift = 0) => dk(al, LS + sd * 0.12, DT + lift); held(KM, tHaul - 0.02, 'fL', 'fR');
    m(tHaul + 0.35, { fL: Sp('r', -0.1, -0.5, -0.11), fR: Sp('r', 0.05, -0.58, 0.11) }); m(tHaul + 0.7, { fL: Sp('r', 0.04, -0.585, -0.11), fR: Sp('r', -0.08, -0.53, 0.11) }); m(tHaul + 1.2, { fL: Sp('r', -0.12, -0.5, -0.11), fR: Sp('r', 0.0, -0.585, 0.11) });
    m(tHaul + 1.55, { fL: Sp('r', 0.02, -0.585, -0.11), fR: Sp('r', -0.1, -0.52, 0.11) }); m(tHaul + 2.03, { fL: Sp('r', 0.0, -0.585, -0.11), fR: Sp('r', -0.08, -0.57, 0.11) }); held(KM, tHaul + 2.04, 'fwL', 'fwR', 'fpL', 'fpR', 'kL', 'kR');
    KM.push({ t: tHaul + 2.27, e: 'io', fL: dk(0.13, LS + 0.3, DT + 0.1), fwL: 0.5, fpL: 0.3, kL: [0.3, 0.3, -1] }, { t: tHaul + 2.45, e: 'io', fL: FT(-0.06, 1), fwL: 1, fpL: 0, kL: [1, 0, -0.7] }, { t: tHaul + 3.0, e: 'io', kL: [1, 0, -0.12] });
    KM.push({ t: tHaul + 2.4, e: 'io', fR: dk(0.26, LS - 0.1, 6.2), kR: [0.3, 0.3, 1], fpR: 1.0 }, { t: tHaul + 2.75, e: 'io', fR: dk(0.13, LS - 0.12, DT + 0.1), kR: [0.3, 0.3, 1] }, { t: tHaul + 2.95, e: 'io', fR: FT(-0.10, -1), fwR: 1, fpR: 0, kR: [1, 0, 0.5] }, { t: tHaul + 3.3, e: 'io', kR: [1, 0, 0.35] });
    for (const [tt, sd, a0, a1, s0, s1] of [[3.3, 1, -0.06, -0.40, 1, 0.45], [3.62, -1, -0.10, -0.50, -1, -1], [4.15, 1, -0.40, -0.72, 0.45, 0.45], [4.46, -1, -0.50, -0.82, -1, -1]]) { const nm = sd > 0 ? 'fL' : 'fR'; KM.push({ t: tHaul + tt, e: 'lin', [nm]: FT(a0, s0) }, { t: tHaul + tt + 0.13, e: 'lin', [nm]: FT((a0 + a1) / 2, (s0 + s1) / 2, 0.07) }, { t: tHaul + tt + 0.26, e: 'lin', [nm]: FT(a1, s1) }); }      /* (the left one steps in under him: outside, its knee came up into the arm that hand is on) */
    /* each pull hurts */
    for (const [a, b] of [[0.05, 0.7], [1.1, 1.7], [2.1, 2.75], [3.1, 3.6], [3.95, 4.45], [4.75, 5.2]]) { m(tHaul + a + 0.12, { brow: -0.95, lid: [0.75, 0.75], jaw: 0.55, hd: [-0.55, 0, a > 2 ? 0.12 : 0] }); m(tHaul + b, { brow: -0.6, lid: [0.3, 0.3], jaw: 0.25, hd: [-0.75, 0, 0] }); }
    /* he goes down on his front where he is: his hands stay where his claws have them, his legs slide out behind him, and his tail, let go of, lies back along the boards */
    held(KM, tRel, 'fL', 'fR', 'fwL', 'fwR', 'fpL', 'fpR', 'kL', 'kR'); held(KM, tHaul + 4.8, 'tl'); KM.push({ t: tFlat - 0.3, e: 'hold', free: 0 });
    m(tFlat, { hd: [0.1, 0.6, 0], lid: [1, 0.9], jaw: 0.3, brow: -0.2, tl: [-1.5, -0.02, 0.05], sp: FLAT.sp, fL: FLAT.fL, fR: FLAT.fR, kL: FLAT.kL, kR: FLAT.kR, fwL: 0, fwR: 0, fpL: 1.2, fpR: 1.2 }); m(tHaul + 5.3, { tl: [-1.5, -0.02, 0.05] });
    KM.push({ t: tHaul + 4.85, e: 'io', tlw: 1 }, { t: tHaul + 5.15, e: 'io', tlw: 0 }, { t: tOver - 0.3, e: 'hold', cL: 1, cR: 1 }, { t: tOver, e: 'io', cL: 0, cR: 0 });      /* (his claws go back in, where he lies) */ for (let i = 0; tFlat + 0.3 + i * 0.4 < TT; i++) m(tFlat + 0.3 + i * 0.4, { sp: [i % 2 ? 0.06 : -0.03, 0, 0] });
    /* ---- Pip: off his back at the foot of the bridge; and under the Gap at the end ---- */
    const PF = [F1[0] - 1.5, 0, F1[2] + 0.9], yPF = dirYaw(A.x - PF[0], A.z - PF[2]), pPF = up3(PF, 0.33), PG = [-10.7, 0, 4.4], yPG = dirYaw(-0.3, -4.4), pPG = up3(PG, 0.33);
    const KP = [riding({ hd: [-0.15, 0, 0], brow: 0.8, lid: [0.05, 0.1] })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    KP.push(cut(stand(tFoot + 0.05, 0.5, PF, yPF, { h: 0.4, set: Object.assign({}, P0, { lean: 0.5, hL: Sp('r', 0.3, -0.36, -0.2), hR: Sp('r', 0.3, -0.36, 0.2), hd: [-0.5, 0, 0], brow: 0.9, lid: [0, 0.05], tl: [0.7, 0.2, 0.6] }) })));
    KP.push(stand(tFoot + 0.42, 0.5, PF, yPF, { set: { hd: lookHd(pPF, yPF, 0.5, ramp(0.6)), brow: 0.9, lid: [0, 0.05], hL: [0.2, 0.3, -0.5], hR: [0.25, 0.42, 0.3], gL: 0, gR: 0, sL: 1, sR: 1 } })); p(e['4.16'], { hd: lookHd(pPF, yPF, 0.5, ramp(0.1)), hL: [0.1, 0.36, -0.2], hR: [0.1, 0.36, 0.2] });
    KP.push(cut(stand(tC + 0.7, 0.5, PG, yPG, { set: Object.assign({}, P0, { hd: lookHd(pPG, yPG, 0.5, dk(0.3, LS, 5.6)), brow: 0.9, lid: [0, 0.05], hL: [0.1, 0.36, -0.12], hR: [0.1, 0.36, 0.12], gL: 0.2, gR: 0.2, tl: [0.7, 0.2, 0.6] }) })));
    cheer(KP, t['4.21'] - 0.15, 0.9, pPG); p(t['4.21'] + 1.2, Object.assign({ p: pPG, hd: lookHd(pPG, yPG, 0.5, dk(-1.2, 0.3, 6.9), 0, 0.15), brow: 0.2, jaw: 0, gL: 1, gR: 1 }, HIPL, { hR: [0.3, 0.3, 0.14], eR: [-0.2, -0.8, 0.5], gR: 0.9 })); p(TT + 0.5, { hd: lookHd(pPG, yPG, 0.5, dk(-1.2, 0.3, 6.9), 0, 0.15) });
    /* ---- Brak ---- */
    const hdM = lookHd(PB0, yB, 1.2, dk(0.33, LS, 6.0)), KB = [Object.assign({ t: 0, e: 'io', p: PB0, yaw: yB, lean: 0, roll: 0, sp: [0, 0, 0] }, REST, { show: 1, free: 1, hR: Wd(FV[0], FV[1] - 0.1, FV[2]), eR: [0.3, 0, 1], gR: 1, wL: [0, 0, 0], wR: [0, 0, 0], hL: [0.25, 0.1, -0.55], eL: [-0.2, -0.8, -0.6], gL: 0, sL: 1,
      fL: Sp('p', 0.08, -0.58, -0.13), fR: Sp('p', -0.04, -0.6, 0.12), fwL: 0, fwR: 0, fpL: 0.6, fpR: 0.6, hd: [-0.5, 0.2, 0], brow: 0.95, lid: [0, 0.03], jaw: 0.3, tl: [0.3, 0.2, 0.9] })], b = (tt, o) => KB.push(Object.assign({ t: tt, e: 'io' }, o));
    for (let i = 0; 0.35 + i * 0.7 < tGrab - 0.5; i++) b(0.35 + i * 0.7, { roll: i % 2 ? 0.06 : -0.06, fL: Sp('p', i % 2 ? 0.16 : -0.02, -0.57, -0.13), fR: Sp('p', i % 2 ? -0.06 : 0.12, -0.58, 0.12), hL: [0.25, i % 2 ? 0.22 : 0.05, -0.55] });
    b(tOff + 0.2, { hd: [-0.7, 0.9, 0], jaw: 0.5 }); b(tC + 0.5, { hd: hdM, jaw: 0.5 }); b(t['4.18'] + 0.3, { hd: lookHd(PB0, yB, 1.2, F0), brow: 0.6, jaw: 0.1 }); b(t['4.19'] - 0.15, { hd: hdM, brow: 0.95, jaw: 0.2, lid: [0, 0.03] }); b(e['4.20'], { hd: lookHd(PB0, yB, 1.2, F0), brow: 0.5 });
    held(KB, t['4.19'] - 0.2, 'hL', 'eL', 'gL'); b(t['4.19'] + 0.2, { hL: Wd(F0[0] - 0.22 * aL[0], F0[1] + 0.12, F0[2] - 0.22 * aL[2] + 0.1), eL: [0.2, -0.3, -1], gL: 0, sL: 1 }); b(e['4.19'] + 0.15, { hL: [0.2, 0.0, -0.5], gL: 0.3 });      /* (he points at it, and takes his hand away again) */
    held(KB, tGrab - 0.45, 'hL', 'eL', 'gL', 'sL', 'roll'); b(tGrab - 0.04, { hL: Wd(F0[0], F0[1] - 0.1, F0[2]), eL: [0.2, -0.3, -1], gL: 0.1, sL: 0.6, roll: 0.1 }); b(tGrab + 0.08, { gL: 1, sL: 0.1, brow: 0.9, lid: [0.6, 0.6], jaw: 0.4 });
    /* his hips when he has the lip: [time after tHaul, along, height, lean, across] */
    const SBf = through([[4.2, 0.30, 5.05, 0, LS], [4.6, 0.33, 5.12, 0, 0.14], [4.85, 0.34, 5.12, 0, 0.1], [5.1, 0.34, 5.10, 0, -0.06], [5.65, 0.30, 5.62, 0.05, -0.2], [5.85, 0.29, 6.16, 0.42, -0.2], [6.0, 0.26, 6.33, 0.6, -0.2], [6.15, 0.19, 6.476, 0.75, -0.2], [6.4, -0.02, DT + 0.26, 0.95, -0.2], [6.75, -0.2, DT + 0.44, 1.05, -0.23], [7.1, -0.32, DT + 0.552, 1.1, -0.27]]);
    /* (off the tail and well to the side as he takes the lip: he comes on to the boards beside Manny's legs, not over them. With his hands either side of the tail, his left arm came down through Manny's foot) */
    const tRlip = tHaul + 4.6, tLlip = tHaul + 5.1, tOffTail = tHaul + 4.85, BW = (sd, lift = 0) => Wd(...dk(0.02, -0.2 + sd * 0.165, DT + 0.019 + lift)), BH = (al, ac, lift = 0) => Wd(...dk(al, ac, DT + 0.019 + lift)), BF = (al, ac, lift = 0) => dk(al, ac, DT + lift);      /* BW: a wrist of his on the lip · BH: on the boards · BF: a foot on them */
    for (let tt = tSnap, i = 0; tt < tHaul + 7.12; tt += 0.05, i++) { const th = tt - tHaul, k = { t: tt, e: 'lin' }, yw = yB - HP * ease((th - 1.0) / 2.6), f = aheadOf(yw), r = rightOf(yw);
      tailEnd(rootW(tt, _tr), tt, _tf, _tu); const tb = 1.25 * swing(tt - 0.08), ux = -HSW[0] * Math.sin(tb), uy = Math.cos(tb), uz = -HSW[1] * Math.sin(tb), fm = [_tf.x + FG / 2 * _tu.x, _tf.y + FG / 2 * _tu.y, _tf.z + FG / 2 * _tu.z];
      let pp = [fm[0] - LB_ * ux, fm[1] - LB_ * uy, fm[2] - LB_ * uz], ln = Math.atan2(ux * f[0] + uz * f[2], uy), rl = Math.asin(clamp(ux * r[0] + uz * r[2], -1, 1));
      const dr = ease((tt - tSnap) / 0.28); pp = [lerp(PB0[0], pp[0], dr), lerp(PB0[1], pp[1], dr), lerp(PB0[2], pp[2], dr)]; ln *= dr; rl *= dr;      /* (he drops onto it as the vine goes) */
      if (th > 4.2) { const sb = SBf(th), q = dk(sb[1], sb[4], sb[2]), u = ease((th - 4.2) / 0.6); pp = [lerp(pp[0], q[0], u), lerp(pp[1], q[1], u), lerp(pp[2], q[2], u)]; ln = lerp(ln, sb[3], u); rl *= 1 - u; }
      k.p = pp; k.yaw = yw; k.lean = ln; k.roll = rl;
      if (tt < tOffTail) k.hL = Wd(_tf.x - 0.09 * _tu.x, _tf.y - 0.09 * _tu.y, _tf.z - 0.09 * _tu.z);
      if (tt > tSnap + 0.5 && th < 4.2) k.hR = Wd(_tf.x + (FG - 0.09) * _tu.x, _tf.y + (FG - 0.09) * _tu.y, _tf.z + (FG - 0.09) * _tu.z);
      KB.push(k); }
    KB.push({ t: tSnap + 0.1, e: 'lin', hR: Wd(FV[0], FV[1] - 0.1, FV[2]), gR: 1 }, { t: tSnap + 0.2, e: 'lin', gR: 0.2 }, { t: tSnap + 0.48, e: 'lin', gR: 0.3 }, { t: tSnap + 0.56, e: 'lin', gR: 1 });
    held(KB, tSnap, 'tl'); b(tSnap + 0.4, { tl: [0.25, 0.08, 0.3] }); b(tSnap + 0.12, { hd: [-0.6, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.8, eL: [0.3, 0, -1], eR: [0.3, 0, 1] }); b(tSnap + 1.2, { hd: [-0.75, 0, 0], jaw: 0.4, lid: [0, 0.05] }); b(tHaul + 2.0, { hd: [-0.8, 0, 0], jaw: 0.2 });
    for (let i = 0, tt = tSnap + 0.3; tt < tHaul + 5.0; i++, tt += 0.36) b(tt, { fL: Sp('p', i % 2 ? 0.2 : -0.08, -0.56, -0.13), fR: Sp('p', i % 2 ? -0.1 : 0.16, -0.57, 0.12) });      /* his legs go */
    KB.push({ t: tHaul + 4.2, e: 'lin', gR: 1 }, { t: tHaul + 4.3, e: 'lin', gR: 0, sR: 0.8, hR: Wd(_tf.x, CN[1] - 0.25, _tf.z) }, { t: tHaul + 4.5, e: 'lin', hR: BW(-1, 0.1) }, { t: tRlip, e: 'lin', hR: BW(-1) }, { t: tOffTail, e: 'lin', gL: 1 }, { t: tOffTail + 0.08, e: 'lin', gL: 0, sL: 0.8 }, { t: tLlip - 0.08, e: 'lin', hL: BW(1, 0.1) }, { t: tLlip, e: 'lin', hL: BW(1) });
    b(tHaul + 5.3, { hd: [-0.6, 0, 0], brow: -0.8, lid: [0.5, 0.5], jaw: 0.5, eL: [-0.5, 0.3, -0.8], eR: [-0.5, 0.3, 0.8] });
    /* over the lip and on to hands and feet beside Manny's legs, and there he stays, head down. A hand forward while the other still has the lip, then that one; a foot up over the lip and on to the boards, then the other.
       (Flat on his front he was half over Manny, or his legs stood out over the Gap: lying down, a big body has nowhere to be on that landing) */
    const BK = (th, o) => KB.push(Object.assign({ t: tHaul + th, e: 'io' }, o));
    BK(5.95, { hR: BW(-1) }); BK(6.08, { hR: BH(-0.25, -0.5, 0.07) }); BK(6.2, { hR: BH(-0.5, -0.42) }); BK(6.6, { hR: BH(-0.5, -0.42) }); BK(6.72, { hR: BH(-0.8, -0.45, 0.14) }); BK(6.85, { hR: BH(-1.04, -0.45) });
    BK(6.2, { hL: BW(1), eL: [-0.5, 0.3, -0.8] }); BK(6.33, { hL: BH(-0.3, -0.07, 0.12) }); BK(6.38, { eL: [-0.5, 0.1, -0.6] }); BK(6.45, { hL: BH(-0.62, -0.1) }); BK(6.5, { eL: [-0.4, -0.8, -0.1] }); BK(6.9, { hL: BH(-0.62, -0.1) }); BK(7.02, { hL: BH(-0.85, -0.1, 0.12) }); BK(7.15, { hL: BH(-1.04, -0.09) });      /* (the left one is off the lip before his thigh comes over it there; and once it is down that elbow points back along him, not out over Manny's foot) */
    held(KB, tHaul + 6.35, 'fR', 'fpR', 'fwR', 'kR'); BK(6.55, { fR: BF(0.24, -0.25, 0.14), fpR: 0.3, kR: [0.6, 0.3, 0.8] }); BK(6.78, { fR: BF(-0.2, -0.4), fwR: 1, fpR: 0, kR: [1, 0, 0.35] });
    held(KB, tHaul + 6.8, 'fL', 'fpL', 'fwL', 'kL'); BK(6.98, { fL: BF(0.22, 0.0, 0.14), fpL: 0.3, kL: [0.6, 0.3, -0.8] }); BK(7.18, { fL: BF(-0.2, -0.14), fwL: 1, fpL: 0, kL: [1, 0, -0.35] });
    held(KB, tHaul + 6.3, 'sp', 'hd', 'tl', 'eR'); BK(7.3, { sp: [-0.15, 0, 0], hd: [0.35, 0, 0], brow: -0.3, lid: [0.6, 0.6], jaw: 0.45, eL: [-0.6, -0.4, -0.2], eR: [-0.7, 0.2, 0.7], tl: [0.5, 0.1, 0.4] });
    for (let i = 0; tHaul + 7.6 + i * 0.45 < TT + 0.5; i++) BK(7.6 + i * 0.45, { p: dk(-0.32, -0.27, DT + 0.552 + (i % 2 ? 0.012 : -0.008)), sp: [i % 2 ? -0.1 : -0.18, 0, 0] });      /* (he gets his breath) */
    BK(8.6, { hd: [0.25, -0.5, 0], lid: [0.3, 0.3], jaw: 0.3, brow: 0.2 }); b(TT + 0.5, { hd: [0.25, -0.5, 0] });
    const ride = (rp, o) => Object.assign({}, REST, { t: 0, e: 'hold', show: 1, ride: 1, ryaw: 0, tuck: 1, rp, lean: 0.1, hL: Sp('bc', 0.03, 0.16, -0.17), hR: Sp('bc', 0.03, 0.16, 0.17), eL: [-0.3, -1, -0.5], eR: [-0.3, -1, 0.5], gL: 0.8, gR: 0.8, brow: 0.9, lid: [0, 0.05], jaw: 0.2, hd: [-0.2, 0.3, 0] }, o);
    const K4 = [ride([-0.3, 0.06, -0.1], {})], K6 = [ride([-0.3, -0.24, 0.1], { hL: Sp('bc', 0.0, -0.06, -0.19), hR: Sp('bc', 0.0, -0.06, 0.19), hd: [-0.2, -0.3, 0] })];
    for (const K of [K4, K6]) K.push({ t: tSnap + 0.15, e: 'io', lid: [0.9, 0.9], jaw: 0.6 }, { t: tHaul + 4, e: 'io', lid: [0.5, 0.5], jaw: 0.3 }, { t: tOver + 0.5, e: 'io', lid: [0, 0.05], jaw: 0.1, hd: [-0.5, K === K4 ? 0.5 : -0.5, 0] }, { t: TT + 0.5, e: 'io', hd: [-0.5, K === K4 ? 0.5 : -0.5, 0] });
    /* ---- things: the vine, taut to his fist; the sawn end of the limb; what the claws leave in the boards; the fires; smoke ---- */
    const vineM = new T.MeshStandardMaterial({ color: 0x4c4a2a, roughness: 0.9, emissive: 0xff5a10, emissiveIntensity: 0.25 }), vine = mesh(place(new T.CylinderGeometry(0.026, 0.026, 1, 7), 0, -0.5, 0), vineM, true), vstub = mesh(place(new T.CylinderGeometry(0.026, 0.02, 1, 7), 0, -0.5, 0), vineM, true); fxG.add(vine, vstub);
    const _dn = new V3(0, -1, 0), _vd = new V3(), VTV = new V3(...VT), FVV = new V3(...FV), span = (o, a, d, len) => { o.position.copy(a); o.quaternion.setFromUnitVectors(_dn, d); o.scale.set(1, len, 1); };
    { const cap = mesh(new T.CircleGeometry(0.224, 20), new T.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9, side: T.DoubleSide }), true), ax = new V3(0.967, 0.028, 0.256).normalize(); cap.position.set(-9.88, 6.16, 0).addScaledVector(ax, -0.004); cap.quaternion.setFromUnitVectors(new V3(0, 0, 1), ax); fxG.add(cap); }
    const markM = new T.MeshStandardMaterial({ color: 0xf2dcae, roughness: 0.8, emissive: 0x7a5a2c, emissiveIntensity: 0.4 }), TIP = [[0.0275, 0.239], [0.0092, 0.248], [-0.0092, 0.242], [-0.0275, 0.226]], markG = new T.BoxGeometry(1, 0.004, 0.006), marks = [];
    const mark = (x, al0, al1, t0, t1) => { const sd = x === 'L' ? 1 : -1; for (const [fx, ah] of TIP) { const o = mesh(markG, markM, false); o.rotation.y = yIn; o.visible = false; fxG.add(o); marks.push({ o, la: LS + sd * 0.17 - sd * fx, a0: al0 - ah, a1: al1 - ah, t0, t1 }); } };      /* a claw's cut in the boards, from where it went in (a0) to where it is (a1), drawn out between t0 and t1 */
    for (const x of ['L', 'R']) { mark(x, -0.30, 0.035, tC, tC + 0.2); for (const [, t1, a1] of PLT[x]) mark(x, a1 - 0.02, a1, tHaul + t1 - 0.02, tHaul + t1 + 0.03); }
    const chips = (al, sd, tt, n = 14) => puff({ n, at: dk(al - 0.24, LS + sd * 0.17, DT + 0.02), jit: 0.05, jy: 0.2, t: tt, dt: 0.06, dir: [aL[0] * 0.5, 0.9, aL[2] * 0.5], cone: 0.6, v: [0.6, 2.4], life: [0.3, 0.7], size: [0.014, 0.03], g: 7, drag: 0.8, col: [1.5, 1.25, 0.9], a: 0.95 });
    fxG.add(sandP([puff({ n: 44, at: dk(-0.4, LS, DT + 0.02), jit: 0.2, jy: 0.1, t: tC, dt: 0.2, dir: [aL[0], 0.8, aL[2]], cone: 0.5, v: [0.6, 2.6], life: [0.3, 0.8], size: [0.014, 0.034], g: 7, drag: 0.8, col: [1.5, 1.25, 0.9], a: 0.95 }),
      ...PLT.R.map(([, t1, a1]) => chips(a1, -1, tHaul + t1)), ...PLT.L.map(([, t1, a1]) => chips(a1, 1, tHaul + t1))], uT, [0.9, 0.6, 0.4]));
    fxG.add(dotsOn([...FIRES.map((q) => fireOf(q, 950, 2.3, { jit: 1.3 })), fireOf(GF, 900, 1.4, { jit: 0.7 }), fireOf([GF[0] - 2.6, 0.2, GF[2] - 0.1], 600, 1.1, { jit: 0.5 }), fireOf(VT, 120, 0.2, { jit: 0.05, v: [0.3, 0.9], life: [0.3, 0.6], dt: tSnap }), ...FIRES.map((q) => emberOf(q, 260)), emberOf(GF, 320)], true, uT));
    fxG.add(sandP([...FIRES.map((q) => smokeOf([q[0], q[1] + 1, q[2]], 220, 1.6)), smokeOf([GF[0] - 1.2, 1.6, GF[2] - 2.0], 200, 1.0, { a: 0.13 }), smokeOf([-11.5, 0.6, -13.8], 160, 1.5, { dt: 12, life: [2.5, 5] }), smokeOf(VT, 60, 0.2, { jit: 0.05, dt: tSnap + 1 })], uT, [0.5, 0.3, 0.2]));
    const fireSnd = []; for (let x = 0; x < TT; x += 1.9) fireSnd.push([x, (k, a) => k.fire(a, 2.1, 0.8)]);
    const plants = [...PLT.R, ...PLT.L].map((q) => tHaul + q[1]), azA = (dal, dla) => azOf(aL[0] * dal + lL[0] * dla, aL[2] * dal + lL[2] * dla);      /* azA: the camera angle that looks from that side of the landing (along, across) */
    sequence({ id: 'leap', dur: TT, place: 'oasis', look: 'fireA', lookAt: (tl) => ['fireB', 'fireA', 0.5 + 0.5 * Math.sin(tl * 9.1) * n1(tl * 3.3)], hard: true, cast: { manny: KM, pip: KP, brak: KB, t4: K4, t6: K6 }, fxG,
      cam(shot) { const sh = [-8, 6, 0, 12], shL = [-10, 6, 0.3, 6], q1 = WAY.at(sFoot * 0.5), q2 = WAY.at(sFoot);
        shot([{ t: 0, tg: [-8.2, 5.6, 0], az: 8, el: -2, d: 17, fov: 40, sh }, { t: tRun, tg: [-9.9, 4.9, 0.4], az: 14, el: 0, d: 8.5, fov: 40, e: 'io' }]);
        shot([{ t: tRun, tg: up3(q1, 0.8), az: azOf(0.25, 1), el: 5, d: 7.5, fov: 40, sh: [q1[0], 1, q1[2], 9] }, { t: tFoot + 0.05, tg: up3(q2, 0.9), az: azOf(0.1, 1), el: 5, d: 6.6, fov: 40, e: 'lin' }]);
        shot([{ t: tFoot + 0.05, tg: up3(PF, 0.5), az: azOf(A.x - PF[0], A.z - PF[2]) + 24, el: -4, d: 2.4, fov: 40, sh: [PF[0], 1, PF[2], 8] }, { t: t['4.17'] - 0.25, tg: up3(PF, 0.56), az: azOf(A.x - PF[0], A.z - PF[2]) + 18, el: -5, d: 2.1, fov: 40, e: 'lin' }]);
        shot([{ t: t['4.17'] - 0.25, tg: [-2.6, A.y + 0.75, -0.1], az: -84, el: 1, d: 4.2, fov: 36, sh: [-2, A.y, 0, 7] }, { t: tOff - 0.2, tg: [-3.6, A.y + 0.7, 0], az: -86, el: 1, d: 3.0, fov: 36, e: 'lin' }]);
        shot([{ t: tOff - 0.2, tg: [-7.2, 7.0, 0], az: 6, el: -5, d: 12.5, fov: 38, sh }, { t: tS0 + 0.05, tg: [-7.3, 7.2, 0], az: 6, el: -5, d: 12.2, fov: 38, e: 'lin' }]);
        shot([{ t: tS0 + 0.05, tg: up3(arc(-7.0), 0.1), az: -58, el: -24, d: 3.3, fov: 40, sh }, { t: tS1 - 0.1, tg: up3(arc(-8.0), 0.1), az: -44, el: -20, d: 2.9, fov: 40, e: 'lin' }]);
        /* over the boards, looking down past the lip: his hands come down on them, the claws go in and drag */
        shot([{ t: tS1 - 0.1, tg: dk(-0.16, LS, DT + 0.04), az: azA(-0.94, 0.34), el: 40, d: 1.75, fov: 44, sh: shL }, { t: tC + 0.65, tg: dk(-0.1, LS, DT + 0.02), az: azA(-0.95, 0.3), el: 42, d: 1.6, fov: 44, e: 'lin' }]);
        shot([{ t: tC + 0.65, tg: dk(0.25, LS, 5.9), az: 10, el: -2, d: 6.6, fov: 38, sh }, { t: t['4.18'] - 0.3, tg: dk(0.1, LS, 5.4), az: 12, el: 0, d: 6.0, fov: 38, e: 'io' }]);
        shot([{ t: t['4.18'] - 0.3, tg: dk(-0.1, 0.4, 4.95), az: 14, el: 3, d: 5.0, fov: 38, sh }, { t: t['4.19'] - 0.15, tg: dk(-0.1, 0.4, 4.95), az: 16, el: 3, d: 4.8, fov: 38, e: 'lin' }]);
        shot([{ t: t['4.19'] - 0.15, tg: up3(PB0, 0.72), az: 8, el: 4, d: 2.7, sh }, { t: t['4.20'] - 0.15, tg: up3(PB0, 0.72), az: 4, el: 4, d: 2.5, e: 'lin' }]);      /* (Brak, and the end of the tail by his shoulder) */
        shot([{ t: t['4.20'] - 0.15, tg: dk(0.3, LS, 5.85), az: 32, el: -16, d: 2.5, sh }, { t: tGrab - 0.5, tg: dk(0.3, LS, 5.85), az: 28, el: -15, d: 2.3, e: 'lin' }]);      /* (Manny, from below) */
        shot([{ t: tGrab - 0.5, tg: [F0[0], F0[1] - 0.1, F0[2]], az: 6, el: 6, d: 1.9, sh }, { t: tSnap - 0.08, tg: [F0[0], F0[1] - 0.12, F0[2]], az: 4, el: 6, d: 1.75, e: 'lin' }]);      /* (his hand closing on it) */
        shot([{ t: tSnap - 0.08, tg: dk(0.25, LS, 4.9), az: 13, el: 1, d: 7.0, fov: 38, sh }, { t: tHaul + 0.4, tg: dk(0.25, LS, 4.95), az: 14, el: 1, d: 6.6, fov: 38, e: 'lin' }, { t: tHaul + 2.3, tg: dk(0.1, LS, 5.6), az: 16, el: 2, d: 6.0, fov: 38, e: 'io' }]);
        /* from along the boards: him coming up them on his claws */
        shot([{ t: tHaul + 2.3, tg: dk(-0.75, LS - 0.05, DT + 0.38), az: azA(-1, -0.16), el: 7, d: 2.5, fov: 40, sh: [-10.8, 6.6, 0.2, 5] }, { t: tHaul + 4.25, tg: dk(-1.2, LS - 0.05, DT + 0.36), az: azA(-1, -0.2), el: 8, d: 2.1, fov: 40, e: 'lin' }]);
        shot([{ t: tHaul + 4.25, tg: dk(-0.35, 0.25, 6.2), az: 24, el: 8, d: 4.9, fov: 38, sh: shL }, { t: t['4.21'] - 0.35, tg: dk(-0.9, 0.2, 6.55), az: 30, el: 13, d: 4.5, fov: 38, e: 'io' }]);
        shot([{ t: t['4.21'] - 0.35, tg: up3(PG, 0.56), az: azOf(-0.3, -4.4) - 24, el: -6, d: 2.0, sh: [PG[0], 1, PG[2], 5] }, { t: TT, tg: up3(PG, 0.56), az: azOf(-0.3, -4.4) - 20, el: -6, d: 1.9, e: 'lin' }]);
      },
      lines: [...D15.lines, ...D16.lines, ...D17.lines, ...D18.lines, ...D21.lines, [tOff + 0.3, 'x.aah3', { mute: 1, rate: 0.66 }], [tS1 - 0.25, 'x.waah', { mute: 1, gain: 0.8 }], [tSnap + 0.18, 'x.yah', { mute: 1, gain: 0.8 }], [tHaul + 1.15, 'x.oof', { mute: 1 }], [tFlat - 0.1, 'x.oof2', { mute: 1 }]],
      cues: [...fireSnd, ...[...Ga.steps, ...Gb.steps].map(([tt, w]) => [tt, (k, a) => k.step(a, w === 'h' ? 0.3 : 0.42)]), [tOff, (k, a) => k.whoosh(a, 0.9)], [tS0, (k, a) => k.omen(a, 2.5)], [tC - 0.15, (k, a) => { k.shing(a, 1, 0.7); k.shing(a + 0.05, 1.12, 0.7); }],
        [tC, (k, a) => { k.knock(a, 1); k.knock(a + 0.03, 0.8); k.rip(a + 0.02); }], [tC + 0.3, (k, a) => { k.thud(a, 0.7); k.creak(a + 0.08, 0.8); }], [t['4.18'] - 0.3, (k, a) => k.whoosh(a, 0.35)], [tGrab, (k, a) => k.pat(a)], [tSnap, (k, a) => k.twang(a, 1)], [tSnap + 0.2, (k, a) => { k.creak(a, 1); k.thud(a + 0.02, 0.5); }],
        [tSnap + 0.9, (k, a) => k.whoosh(a, 0.4)], [tSnap + 2.3, (k, a) => k.whoosh(a, 0.3)], ...plants.map((tt) => [tt, (k, a) => { k.knock(a, 0.8); k.shing(a + 0.01, 1.3, 0.3); }]), ...[0.2, 1.3, 2.3, 3.3, 4.1].map((dt) => [tHaul + dt, (k, a) => k.creak(a, 0.6)]),
        [tRlip, (k, a) => k.pat(a)], [tLlip, (k, a) => k.pat(a)], [tHaul + 6.2, (k, a) => k.pat(a)], [tHaul + 6.45, (k, a) => k.pat(a)], [tHaul + 6.78, (k, a) => k.knock(a, 0.5)], [tHaul + 6.85, (k, a) => k.pat(a)], [tHaul + 7.15, (k, a) => k.pat(a)], [tHaul + 7.18, (k, a) => k.knock(a, 0.5)], [tFlat, (k, a) => k.thud(a, 0.6)], ...[[0, 293.66], [0.5, 440], [1.0, 587.33], [1.9, 739.99], [2.4, 880]].map(([dt, f]) => [tOver + 0.2 + dt, (k, a) => k.mar(a, f, 0.09)]), [tOver + 0.2, (k, a) => k.bass(a, 146.83, 4, 0.1)]],
      bed: (tl) => ({ wind: 0.5, drone: 0.5 * sstep(tS0 - 0.1, tS0 + 0.3, tl) * (1 - sstep(tS1 - 0.2, tS1 + 0.2, tl)) }),
      update(tl, amb) { day(); band(); uT.value = warp(tl); const Mn = cast.manny, Bk = cast.brak;
        /* his hands lie on the boards, claws in them */
        if (tl > tC - 0.08) for (const x of ['L', 'R']) { flatHand(Mn, x, inV, upV, tl < tHaul ? sstep(tC - 0.08, tC - 0.01, tl) : handM(x, tl).w); }
        for (const q of marks) { const u = clamp((tl - q.t0) / (q.t1 - q.t0), 0, 1), len = (q.a1 - q.a0) * u; q.o.visible = u > 0 && Math.abs(len) > 1e-4; if (q.o.visible) { const c = dk(q.a0 + len / 2, q.la, DT + 0.0045); q.o.position.set(c[0], c[1], c[2]); q.o.scale.x = Math.abs(len) + 0.012; } }
        /* Brak: a fist on the vine; then on the tail, wherever the tail's root has got to; then his hands on the lip. The vine runs to his fist; the tail is laid again once his fists are where they will be */
        const onVine = 1 - sstep(tSnap + 0.08, tSnap + 0.2, tl); if (onVine > 0) fistAt(Bk, 'R', _w.set(VT[0] + 0.5 * (Bk.b.pelvis.matrixWorld.elements[12] * Bk.k - PB0[0]), FV[1], VT[2] + 0.5 * (Bk.b.pelvis.matrixWorld.elements[14] * Bk.k - PB0[2])), { w: onVine, r: [0.035, 0.035, 0.035] });
        if (tl > tGrab - 0.2 && tl < tLlip) { Mn.wp('tail0', _tr); tailEnd(_tr, tl, _tf, _tu); const wl = sstep(tGrab - 0.18, tGrab - 0.03, tl) * (1 - sstep(tOffTail, tOffTail + 0.12, tl)), wr = sstep(tSnap + 0.38, tSnap + 0.54, tl) * (1 - sstep(tHaul + 4.2, tHaul + 4.3, tl));
          if (wl > 0) fistAt(Bk, 'L', _tf, { w: wl, r: tl > tGrab - 0.02 ? [0.03, 0.03, 0.03] : null }); if (wr > 0) fistAt(Bk, 'R', _tp.copy(_tf).addScaledVector(_tu, FG), { w: wr, r: wr > 0.9 ? [0.03, 0.03, 0.03] : null });
          Mn.runChains(tl, amb, true); Mn.root.updateMatrixWorld(true); }
        const dn = (a, b) => sstep(a - 0.1, a, tl) * (1 - sstep(b, b + 0.1, tl)), th = tl - tHaul; flatHand(Bk, 'R', inV, upV, Math.max(dn(tRlip, tHaul + 5.95), dn(tHaul + 6.2, tHaul + 6.6), dn(tHaul + 6.85, 1e9))); flatHand(Bk, 'L', inV, upV, Math.max(dn(tLlip, tHaul + 6.2), dn(tHaul + 6.45, tHaul + 6.9), dn(tHaul + 7.15, 1e9)));
        if (tl < tSnap) { _w.set(0, -0.085, -0.03).applyMatrix4(Bk.b.handR.matrixWorld).multiplyScalar(Bk.k); _vd.subVectors(_w, VTV); const len = _vd.length(); _vd.multiplyScalar(1 / len); span(vine, VTV, _vd, len); span(vstub, _w, _vd, 0.42); vine.visible = vstub.visible = true; }
        else { const f = tl - tSnap, dy = 4.9 * f * f; _vd.subVectors(FVV, VTV); const len = _vd.length(); _vd.multiplyScalar(1 / len); _w.copy(VTV); _w.y -= dy; _w.x -= 0.25 * f * aL[0]; _w.z -= 0.25 * f * aL[2]; span(vine, _w, _vd, len + 0.42); vine.visible = _w.y > 2.2; vstub.visible = false; }
      },
    });
  }

  /* ============ beat 21: the fire is out. Thanks; the wraps; and what is coming ============ */
  cast.nana.ext.mfL = { rig: cast.manny, bone: cast.manny.b.foreL }; cast.nana.ext.mfR = { rig: cast.manny, bone: cast.manny.b.foreR };      /* her hands can be said from his forearms: Sp('mfL', …) (from the elbow; the wrist is at y -0.35) */
  { const ZN4 = 6.5, MC = [-9.6, 0, 5.4], yS = dirYaw(0, 1), yN = dirYaw(0, -1), PC = [-8.85, 0, 5.75], BC = [-10.95, 0, 5.95], yBM = dirYaw(MC[0] - BC[0], MC[2] - BC[2]), N0 = [-9.3, 0, 10.2], N1 = [-9.58, 0, 6.6], N2 = [-9.6, 0, ZN4], pM = up3(MC, 0.655), pN = up3(N1, 0.59), pB = up3(BC, 0.79), pP = up3(PC, 0.33), SKY = [-9, 30, 40];
    const lm = (to, nod, tilt) => lookHd(pM, yS, 1, to, nod, tilt), ln = (to, nod, tilt) => lookHd(pN, yN, 0.9, to, nod, tilt), lb = (to, nod, tilt) => lookHd(pB, yBM, 1.2, to, nod, tilt), lpc = (to, nod, tilt) => lookHd(pP, yS, 0.5, to, nod, tilt), hdM = up3(MC, 1.2), hdN = up3(N1, 1.0), pN2 = up3(N2, 0.59), ln2 = (to, nod, tilt) => lookHd(pN2, yN, 0.9, to, nod, tilt);
    const D22 = dialog(2.3, [[0, '4.22']]), tNana = D22.end + 0.4, TWK = 3.3, tArr = tNana + TWK, D23 = dialog(tArr + 0.35, [[0, '4.23'], [0.5, '4.24'], [0.45, '4.25']]), tWrap = D23.end + 0.5, tA0 = tWrap + 1.05, tA1 = tA0 + 2.9, tB0 = tA1 + 1.5, tB1 = tB0 + 2.6, tDone = tB1 + 0.5, tSky = tDone + 0.9, D26 = dialog(tSky + 1.5, [[0, '4.26', SP]]), TT = D26.end + 2.2;
    const t = Object.assign({}, D22.t, D23.t, D26.t), e = Object.assign({}, D22.e, D23.e, D26.e);      /* tWrap: he holds out his left arm · tA0..tA1: it is wound · tB0..tB1: his right · tDone: her hands are off him · tSky: the light in the sky */
    const WUPL4 = -0.322, WUPR4 = 0.324;      /* measured with his arms as OUTL / OUTR have them (see WUP) */
    const WUP = { L: WUPL4, R: WUPR4 }, WSD = { L: -1, R: 1 }, ARML = [MC[0] + 0.3, 0.89, MC[2] + 0.46], ARMR = [MC[0] - 0.3, 0.89, MC[2] + 0.46], LKL = [ARML[0], 0.9, ARML[2] + 0.05], LKR = [ARMR[0], 0.9, ARMR[2] + 0.05], Nn = cast.nana, Mn = cast.manny;      /* WUP: which way is up, as an angle round each forearm of his (in its own frame) while he holds it out · WSD: which way round from there is its outer side · ARML, ARMR: about where they are then */
    /* ---- Manny ---- */
    const KM = [stand(0, 1, MC, yS, { set: Object.assign({}, M0, HANGM, { hd: [0.35, 0, 0], sp: [0.15, 0, 0], brow: 0.2, lid: [0.35, 0.3], tl: [0.2, 0.08, 0.2] }) })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o));
    for (let i = 0; i * 0.9 < t['4.22']; i++) m(0.4 + i * 0.9, { sp: [i % 2 ? 0.2 : 0.12, 0, 0] });      /* still getting his breath */
    m(t['4.22'] + 0.2, { hd: lm(up3(BC, 1.5)), brow: 0.5, lid: [0.12, 0.15] }); m(e['4.22'] + 0.3, { hd: lm(up3(BC, 1.5), 0.05), brow: 0.6 }); m(tNana + 1.6, { hd: lm(hdN), sp: [0.05, 0, 0], brow: 0.4 }); m(t['4.23'] + 0.3, { hd: lm(hdN, 0.05), brow: 0.7 });
    held(KM, t['4.24'] - 0.2, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR'); m(t['4.24'] + 1.5, { hd: lm(hdN, 0.1), brow: 0.3 }); m(t['4.24'] + 2.3, { hL: [0.34, 0.02, -0.2], hR: [0.34, 0.02, 0.2], eL: [-0.2, -0.9, -0.5], eR: [-0.2, -0.9, 0.5], gL: 0.1, gR: 0.1, sL: 0.7, sR: 0.7, hd: [0.5, 0, 0], brow: 0.1 });      /* ("I had claws": he looks at his hands) */
    m(e['4.24'] + 0.2, { hd: lm(hdN, 0.08), brow: 0.2 }); m(e['4.25'] - 0.4, { hd: lm(hdN, 0.08), brow: 0.6, lid: [0.08, 0.1] });
    /* one arm at a time, held straight out at her shoulder, the hand shut: the left, then (as that one comes down) the right. He watches the one she is doing. What she winds on is what he wears from then on */
    const OUTL = { hL: [0.6, -0.15, -0.33], eL: [-0.2, -1, -0.3], gL: 1, sL: 0.1 }, OUTR = { hR: [0.6, -0.15, 0.33], eR: [-0.2, -1, 0.3], gR: 1, sR: 0.1 }, DOWNL = { hL: HANGM.hL, eL: REST.eL, gL: 0.45, sL: 0.08 }, DOWNR = { hR: HANGM.hR, eR: REST.eR, gR: 0.45, sR: 0.08 };      /* (fists: the thumb lies along a fist now, 42-monkey.js tuck; standing up off it, it was a thumb held up at her) */
    held(KM, t['4.25'] + 0.3, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR'); m(t['4.25'] + 1.0, Object.assign({}, DOWNL, DOWNR));      /* (his hands come down as she answers him) */
    held(KM, tWrap - 0.3, 'hL', 'eL', 'gL', 'sL'); m(tWrap + 0.25, Object.assign({ hd: lm(ARML, 0.05), brow: 0.5 }, OUTL)); m(tA1 + 0.2, { hd: lm(ARML, 0.05), brow: 0.6 });
    held(KM, tA1 + 0.4, 'hL', 'eL', 'gL', 'sL'); m(tA1 + 0.85, DOWNL); held(KM, tA1 + 0.5, 'hR', 'eR', 'gR', 'sR'); m(tA1 + 0.95, Object.assign({ hd: lm(ARMR, 0.05) }, OUTR)); m(tB1 + 0.1, { hd: lm(ARMR, 0.05) });
    held(KM, tDone + 0.05, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'jaw', 'brow', 'lid'); m(tDone + 0.6, { hL: [0.3, 0.02, -0.2], hR: [0.3, 0.02, 0.2], eL: [-0.2, -0.9, -0.5], eR: [-0.2, -0.9, 0.5], gL: 0.3, gR: 0.3, hd: [0.5, 0, 0], brow: 0.8, jaw: 0.15 });
    m(tSky + 0.35, { hd: lm(SKY), brow: 0.7, lid: [0.02, 0.05], jaw: 0.1, hL: HANGM.hL, hR: HANGM.hR, eL: REST.eL, eR: REST.eR, gL: 0.45, gR: 0.45, sL: 0.08, sR: 0.08 }); m(t['4.26'] + 0.5, { hd: [0.3, -0.5, 0], brow: 0.2, lid: [0.12, 0.15] }); m(t['4.26'] + 2.6, { hd: lm(SKY, 0.1), brow: 0.4 }); m(e['4.26'], { hd: lm(SKY, 0.05), brow: -0.3, lid: [0.2, 0.2] }); m(TT + 0.5, { hd: lm(SKY, 0.05), brow: -0.5 });
    /* ---- Pip, Brak and the little ones ---- */
    const KP = [stand(0, 0.5, PC, yS, { set: Object.assign({}, P0, { hL: HANG.hL, hR: HANG.hR, hd: lpc(hdM), brow: 0.6, lid: [0.1, 0.12], tl: [0.4, 0.15, 0.4] }) })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    p(t['4.22'] + 0.3, { hd: lpc(up3(BC, 1.5)) }); p(tNana + 1.4, { hd: lpc(hdN), brow: 0.4 }); p(t['4.24'] + 0.5, { hd: lpc(hdM), brow: 0.2 }); p(t['4.25'] + 0.4, { hd: lpc(hdN) }); held(KP, e['4.25'] - 0.45, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); p(e['4.25'], Object.assign({ hd: lpc(hdM), brow: 0.9, gL: 1, gR: 1 }, HIP)); p(tWrap + 0.8, { hd: lpc(ARML), brow: 0.8 }); p(tA1 + 0.3, { hd: lpc(ARML) }); p(tA1 + 1.0, { hd: lpc(ARMR) }); held(KP, tSky - 0.15, 'hd', 'brow', 'lid', 'jaw', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR');
    p(tSky + 0.3, { hd: lpc(SKY), brow: 0.9, lid: [0, 0.05], jaw: 0.2, hL: HANG.hL, hR: HANG.hR, gL: 0.45, gR: 0.45 }); p(t['4.26'] + 1.5, { hd: lpc(hdM), brow: 0.3, jaw: 0 }); p(TT + 0.5, { hd: lpc(hdM) });
    const KB = [stand(0, 1.2, BC, yBM, { set: { show: 1, free: 0, hL: [0.26, -0.42, -0.43], hR: [0.26, -0.42, 0.43], sp: [0.2, 0, 0], hd: [0.4, 0, 0], brow: 0.3, lid: [0.3, 0.3], tl: [0.2, 0.1, 0.3] } })], b = (tt, o) => KB.push(Object.assign({ t: tt, e: 'io' }, o));
    b(0.5, { sp: [0.45, 0, 0], p: up3(BC, 0.66) }); b(1.7, { sp: [0.1, 0, 0], p: pB }); b(t['4.22'] - 0.3, { hd: [0.3, 0.3, 0], hR: [0.14, 0.42, 0.14], eR: [-0.3, -0.5, 1], gR: 0.3 }); b(t['4.22'] + 0.5, { hd: lb(hdM, 0.15), brow: 0.6 }); b(e['4.22'] + 0.5, { hd: [0.4, 0.2, 0], hR: [0.26, -0.42, 0.43], eR: REST.eR, brow: 0.2 });
    b(tNana + 1.5, { hd: lb(hdN) }); held(KB, tWrap - 0.2, 'hd', 'brow'); b(tWrap + 0.6, { hd: lb([MC[0], 0.8, MC[2] + 0.4]), brow: 0.5 }); held(KB, tSky - 0.1, 'hd', 'brow', 'lid'); b(tSky + 0.5, { hd: lb(SKY), brow: 0.9, lid: [0, 0.05] }); b(TT + 0.5, { hd: lb(SKY) });
    const little = (rp, pt, kk, t1) => { const K = [Object.assign({}, REST, { t: 0, e: 'hold', show: 1, ride: 1, ryaw: 0, tuck: 1, rp, lean: 0.1, hL: Sp('bc', 0.03, 0.16, -0.17), hR: Sp('bc', 0.03, 0.16, 0.17), eL: [-0.3, -1, -0.5], eR: [-0.3, -1, 0.5], gL: 0.8, gR: 0.8, brow: 0.6, lid: [0.1, 0.1], hd: [-0.1, 0.3, 0] })];
      K.push(cut(stand(t1, kk, [BC[0] - 0.25, 0.75, pt[2]], yBM, { h: 0.5, set: { show: 1, ride: 0, tuck: 0, lean: 0.3, brow: 0.6 } }))); K.push(stand(t1 + 0.45, kk, pt, dirYaw(MC[0] - pt[0], MC[2] - pt[2]), { set: { hd: [-0.35, 0, 0], brow: 0.7, lid: [0.05, 0.1], tl: [0.5, 0.2, 0.5] } })); K.push({ t: tSky - 0.1, e: 'io', hd: [-0.35, 0, 0], brow: 0.7 }, { t: tSky + 0.5, e: 'io', hd: [-0.8, 0, 0], brow: 0.9 }, { t: TT + 0.5, e: 'io', hd: [-0.8, 0, 0] }); return K; };
    const K4 = little([-0.3, 0.06, -0.1], [-11.75, 0, 5.3], 0.72, 0.75), K6 = little([-0.3, -0.24, 0.1], [-11.6, 0, 6.75], 0.6, 1.1);
    /* ---- Nana: through the troop, a ball of pale cloth in each hand ---- */
    const CARRY = { hR: [0.2, -0.3, 0.3], eR: [-0.3, -1, 0.3], gR: 0.5, hL: [0.2, -0.3, -0.3], eL: [-0.3, -1, -0.3], gL: 0.5 }, EW = { eL: [-0.2, -0.35, -1], eR: [-0.2, -0.35, 1] };
    const KN = walk(0.9, tNana, TWK, lineTo(N0, N1), { gait: 'old', wide: 0.068, hands: false }), n = (tt, o) => KN.push(Object.assign({ t: tt, e: 'io' }, o));
    Object.assign(KN[0], REST, CARRY, { show: 1, hd: [0.1, 0, 0], brow: 0.1, lid: [0.34, 0.2], tl: [0.2, 0.1, 0.2] }); KN.push(Object.assign({}, KN[0], { t: 0, e: 'hold' }));
    n(tArr + 0.2, { hd: ln(hdM, -0.1), brow: 0.3 }); held(KN, t['4.23'] - 0.5, 'hR', 'hL', 'gR', 'gL', 'eR', 'eL'); n(t['4.23'] - 0.1, { hR: [0.4, -0.04, 0.16], hL: [0.46, 0.05, -0.16], eR: [-0.2, -1, 0.25], eL: [-0.2, -1, -0.25], gR: 0.3, gL: 0.3, hd: ln(hdM, -0.12) }); held(KN, e['4.23'] + 0.1, 'hR', 'hL', 'gR', 'gL', 'eR', 'eL'); n(e['4.23'] + 0.6, CARRY);      /* ("Arms.": she shows him what she has brought, on her open palms: update() turns them up. The far hand a little higher, so that the camera at her side sees both) */ n(t['4.25'] + 0.2, { hd: ln(hdM, -0.2), brow: -0.2 }); n(t['4.25'] + 1.6, { hd: ln(up3(BC, 1.4), -0.1) }); n(e['4.25'] - 0.5, { hd: ln(hdM, -0.05), brow: 0.4 });
    /* a step in, to where she can reach. The hand that winds is put on its ball in update() (wind, below), going round his arm: these keys only bring it near, over his fist, and take it away afterwards.
       The other keeps its own ball at her side. She bends to the work as it goes up his arm */
    held(KN, tWrap - 0.3, 'p', 'yaw', 'lean', 'fL', 'fR', 'fwL', 'fwR'); for (const q of walk(0.9, tWrap - 0.25, 0.7, lineTo(N1, N2), { gait: 'old', wide: 0.068, hands: false, first: 1 })) KN.push(q);      /* (right foot first: her left hand is still beside that thigh) */
    const RDY = { L: Wd(ARML[0] + 0.28, ARML[1] + 0.05, ARML[2] + 0.2), R: Wd(ARMR[0] - 0.28, ARMR[1] + 0.05, ARMR[2] + 0.2) }, SIDE = { hL: [0.14, -0.42, -0.36], eL: [-0.3, -1, -0.3], hR: [0.14, -0.42, 0.36], eR: [-0.3, -1, 0.3] }, BEND0 = [0.1, 0, 0], BEND1 = [0.2, 0, 0];
    held(KN, tWrap - 0.3, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sp', 'hd', 'brow'); held(KN, tA0 - 0.55, 'hR', 'eR'); n(tA0 - 0.1, { hR: RDY.L, eR: EW.eR, sp: BEND0, hd: ln2(LKL, 0), brow: 0.2 });
    held(KN, tA0, 'sp'); n(tA1, { sp: BEND1 }); held(KN, tA1 - 0.1, 'gR'); n(tA1 + 0.1, { gR: 0.15 });      /* (her palm flat on the end of it) */
    held(KN, tA1 + 0.55, 'hR', 'eR', 'gR'); n(tA1 + 1.05, { hR: SIDE.hR, eR: SIDE.eR, gR: 0.4 }); held(KN, tA1 + 0.3, 'sp', 'hd'); n(tA1 + 0.85, { sp: BEND0, hd: ln2(LKR, 0) });      /* (that hand is empty now, and hangs) */
    held(KN, tB0 - 0.55, 'hL', 'eL'); n(tB0 - 0.1, { hL: RDY.R, eL: EW.eL }); held(KN, tB0, 'sp'); n(tB1, { sp: BEND1 }); held(KN, tB1 - 0.1, 'gL'); n(tB1 + 0.1, { gL: 0.15 }); held(KN, tB1 + 0.55, 'hL', 'hR');
    held(KN, tDone + 0.05, 'eL', 'eR', 'sp', 'gL', 'gR', 'hd', 'brow'); n(tDone + 0.3, { hL: [0.2, -0.25, -0.4] }); held(KN, tDone + 0.3, 'hR'); n(tDone + 0.65, { hL: [0.26, -0.42, -0.43], hR: [0.26, -0.42, 0.43], eL: REST.eL, eR: REST.eR, gL: 0.45, gR: 0.5, sp: [0.3, 0, 0], hd: ln2(hdM, -0.15), brow: 0.6 });      /* (apart first, then down: straight down, her forearm went through her own hip) */
    held(KN, tDone + 0.5, 'p', 'yaw', 'lean', 'fL', 'fR', 'fwL', 'fwR'); for (const q of walk(0.9, tDone + 0.55, 1.5, lineTo(N2, [-9.2, 0, 7.25]), { gait: 'old', wide: 0.068, hands: false, backward: true })) KN.push(q);      /* (a step or two back, to look at him; and out of the last picture of him) */
    held(KN, tSky + 0.2, 'lid'); n(tSky + 0.9, { hd: [-0.5, 0, 0], brow: -0.3, lid: [0.2, 0.15] }); n(TT + 0.5, { hd: [-0.5, 0, 0] });
    /* ---- the troop, in a half ring, all looking at him ---- */
    const KT = {}; [['t1', [-11.9, 0, 8.3]], ['t2', [-10.7, 0, 9.2]], ['t3', [-8.0, 0, 9.1]], ['t5', [-6.9, 0, 7.9]]].forEach(([id, pt], i) => { const yw = dirYaw(MC[0] - pt[0], MC[2] - pt[2]), kk = cast[id].k, pp = up3(pt, 0.655 * kk), lk = (to, nod = 0) => lookHd(pp, yw, kk, to, nod, 0);
      const K = KT[id] = [stand(0, kk, pt, yw, { set: { show: 1, hd: lk(hdM), brow: 0.5, lid: [0.1, 0.12], tl: [0.3, 0.12, 0.3] } })]; K.push({ t: tNana - 0.1, e: 'io', hd: lk(hdM) }, { t: tNana + 0.6 + i * 0.2, e: 'io', hd: lk(up3(N0, 0.9)) }, { t: tArr + 0.3, e: 'io', hd: lk(hdN) }, { t: t['4.24'] + 0.4 + i * 0.1, e: 'io', hd: lk(hdM) }, { t: tSky - 0.1, e: 'io', hd: lk(hdM), brow: 0.5, lid: [0.1, 0.12] }, { t: tSky + 0.4 + i * 0.12, e: 'io', hd: lk(SKY), brow: 0.9, lid: [0, 0.05] }, { t: TT + 0.5, e: 'io', hd: lk(SKY) }); });
    const uT = { value: 0 }, fxG = groupO(), clothM = new T.MeshStandardMaterial({ color: 0xcfc3a8, roughness: 0.9, side: T.DoubleSide });
    /* ---- the wraps go on. Two strips, each in a ball: she brings one in each hand. He holds an arm straight out at her shoulder and her hand takes the ball round it: over the top, down its outer side, under, up the inner side,
       four times, working up from his wrist. Her whole arm goes round with the ball, elbow and all, as an arm stirs a pot: the elbow is sent to the same side of his arm as the hand (armTo's pole), or her forearm
       would have to pass through his fist. His left arm is her right hand's, his right her left's; the other hand keeps its own ball at her side. The palm is always turned to his arm, the ball between: so the cloth leaves the ball
       on the side that her hand is not. At the end the little that is left of the ball is pressed flat on him under her palm.
       Everything goes by one number, how much is on (0..1): the ribbon lying on the arm (made once, in the forearm's own frame, the wrist at y -FA; drawn as far as she has got), the piece from the arm to the ball, where the ball is, and so where her hand is.
       Half a turn square round the wrist end, on up the arm, half a turn square to finish; each turn half over the one before ---- */
    const TURNS = 4, CW = 0.07, RHO = 0.13, A0 = HP, BALL = 0.036, FA = Mn.D.fore, NSEG = TURNS * 32, ATY = -0.09, _wl = new V3(), _wb = new V3(), _wR = new V3(), _wD = new V3(), _wc = new V3(), _wm = new M4();
    const rArm = (u) => (u < 0.17 ? lerp(0.047, 0.055, u / 0.17) : u < 0.41 ? lerp(0.055, 0.052, (u - 0.17) / 0.24) : u < 0.71 ? lerp(0.052, 0.040, (u - 0.41) / 0.3) : lerp(0.040, 0.033, (u - 0.71) / 0.29));      /* how thick his forearm is, u of the way down it (42-monkey.js, ARM) */
    const uMid = (g) => lerp(0.82 - CW / (2 * FA), 0.34 + CW / (2 * FA), clamp((g * TURNS - 0.5) / (TURNS - 1), 0, 1));      /* where along it the middle of the strip is being laid: from the wrist end of what he will wear to the elbow end */
    const sOf = (u) => { const a = 0.08; u = clamp(u, 0, 1); return u < a ? u * u / (2 * a * (1 - a)) : u > 1 - a ? 1 - (1 - u) * (1 - u) / (2 * a * (1 - a)) : (u - a / 2) / (1 - a); };      /* it gets up to its speed, and comes to rest */
    const rBall = (g) => BALL * Math.sqrt(1 - 0.9 * g);      /* a ball, by how much of its strip is off it */
    /* wound(arm, hx, t0, t1): his forearm `arm`, her hand hx, from t0 to t1 */
    const wound = (arm, hx, t0, t1) => { const sd = WSD[arm], up = WUP[arm], fore = Mn.b['fore' + arm], roll = mesh(ball(1, 0.92, 1, 14, 10), clothM, true);
      const rA = (g) => rArm(uMid(g)) + 0.007, rb = rBall, out = (g) => 1 - sstep(1 - 0.3 / TURNS, 1, g), rho = (g) => lerp(rA(g) + rb(g) + 0.014, RHO, out(g));      /* rho: how far from the middle of his arm the ball is: clear of it by the thickness of her fingers, and down on it to end with */
      const lead = (g) => Math.acos(clamp(rA(g) / rho(g), -1, 1)), lead0 = lead(0), aOf = (g) => 2 * PI * TURNS * g + lead(g) - lead0, aEnd = aOf(1);      /* the strip leaves the arm as a tangent: the ball is that much further round than the cloth is on. aOf: the ball's angle from where it starts, which is A0 from the top, on the outer side of his arm: her hand comes to it from that side, and leaves by it */
      const gOf = (a) => { let g = clamp(a / (2 * PI * TURNS), 0, 1); for (let i = 0; i < 8; i++) g = clamp((a - lead(g) + lead0) / (2 * PI * TURNS), 0, 1); return g; };
      const aAt = (tl) => aEnd * sOf((tl - t0) / (t1 - t0)), tOf = (a) => { let lo = t0, hi = t1; for (let i = 0; i < 30; i++) { const md = (lo + hi) / 2; if (aAt(md) < a) lo = md; else hi = md; } return (lo + hi) / 2; };
      const pos = new Float32Array((NSEG + 1) * 6), idx = [];
      for (let i = 0; i <= NSEG; i++) { const g = i / NSEG, th = up + sd * (A0 + 2 * PI * TURNS * g - lead0), um = uMid(g);
        for (let j = 0; j < 2; j++) { const u = um + (j ? -1 : 1) * CW / (2 * FA), r = rArm(u) + (j ? 0.0035 : 0.0065) + 0.0004 * TURNS * g; pos.set([r * Math.cos(th), -u * FA, 0.93 * r * Math.sin(th)], (i * 2 + j) * 3); }      /* j 0: the edge nearer the wrist, which lies over the turn before · j 1: the edge nearer the elbow, on the arm */
        if (i < NSEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const rib = mesh(g, clothM, true); rib.matrixAutoUpdate = false; rib.frustumCulled = false; rib.visible = false;
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); sg.setIndex([0, 1, 2, 1, 3, 2]); const span = mesh(sg, clothM, true); span.matrixAutoUpdate = false; span.frustumCulled = false; span.visible = false;
      fxG.add(rib, span, roll); return { arm, sd, up, hx, fore, roll, t0, t1, rA, rb, rho, out, aAt, gOf, tOf, aEnd, pos, g, sg, rib, span }; };
    const WA = wound('L', 'R', tA0, tA1), WB = wound('R', 'L', tB0, tB1), _shF = new V3(0, 0.12, -1).normalize(), _shD = new V3(0, -1, 0.12).normalize();
    /* one frame of one arm. Until she begins, the ball is in her hand (and goes where her keys take it); while it goes on, the ball is on its strip, on a circle round his arm, and her hand is put on it; at the end there is no ball left */
    const wind = (W, tl) => { const on = tl >= W.t0 - 0.03, gone = tl >= W.t1 + 0.1, a = W.aAt(tl), g = W.gOf(a), k = Math.min(NSEG, Math.floor(g * NSEG + 1e-6)), um = uMid(g), rb = W.rb(g), rho = W.rho(g), th = W.up + W.sd * (A0 + a), M = W.fore.matrixWorld, H = Nn.hands[W.hx];
      W.rib.visible = k > 0; if (k > 0) { W.g.setDrawRange(0, k * 6); W.rib.matrix.copy(M); } W.span.visible = on && !gone; W.roll.visible = !gone; W.roll.scale.setScalar(rb);
      const w = sstep(W.t0 - 0.5, W.t0 - 0.05, tl) * (1 - sstep(W.t1 + 0.3, W.t1 + 0.6, tl)), aty = lerp(-0.17, ATY, W.out(g));      /* w: how far her hand is from where its keys have it: it comes in over his fist, and goes back when the end is pressed down · aty: where on her hand the ball is: in the palm; and the last of it under her fingers (pressed down with her palm, her fingertips were in the crook of his elbow) */
      if (w > 0) { _wl.set(rho * Math.cos(th), -um * FA, rho * Math.sin(th)); _wb.copy(_wl).applyMatrix4(M); _wR.set(Math.cos(th), 0, Math.sin(th)).transformDirection(M); _wD.set(0, 1, 0).transformDirection(M);      /* the ball; outwards from his arm there; and up his arm */
        if (W.span.visible) { const sp = W.sg.attributes.position.array, o = k * 6; for (let i = 0; i < 6; i++) sp[i] = W.pos[o + i]; sp[6] = sp[9] = _wl.x; sp[8] = sp[11] = _wl.z; sp[7] = _wl.y - CW * 0.3; sp[10] = _wl.y + CW * 0.3; W.sg.attributes.position.needsUpdate = true; W.sg.computeVertexNormals(); W.span.matrix.copy(M); }
        palmAt(Nn, W.hx, _wb, _wD, _wR, w, [0, aty, PALM + rb * Nn.ik + 0.001], _wR); if (w < 1) flatHand(Nn, W.hx, _wD, _wR, sstep(0, 0.55, w)); }      /* (fingers up his arm, the palm to his arm with the ball under it, the elbow out on the hand's side of his arm) */
      if (gone) return;
      if (on) { W.roll.position.copy(_wb); _wc.copy(_wb).multiplyScalar(Nn.ik).applyMatrix4(_wm.copy(Nn.b['hand' + W.hx].matrixWorld).invert()); H.close(_wc, rb * Nn.ik, rb * Nn.ik, rb * Nn.ik, lerp(0.2, 0.75, W.out(g))); }      /* (the fingers come off it as it is pressed down: they would be in his arm) */
      else hold(W.roll, Nn, W.hx, [rb, rb, rb], { at: [0, ATY], g: 'key' }); };
    fxG.add(sandP([...FIRES.map((q) => smokeOf([q[0], q[1], q[2]], 110, 1.6, { dt: 40, a: 0.16 })), smokeOf([GF[0], 0.6, GF[2]], 120, 0.9, { dt: 40, a: 0.16 }), smokeOf([-8.9, 0.6, 0.6], 90, 0.8, { dt: 40, a: 0.14 })], uT, [0.5, 0.55, 0.7]), dotsOn([emberOf(GF, 60, { dt: 40, v: [0.4, 1.4] }), emberOf(FIRES[0], 50, { dt: 40, v: [0.3, 1.2] })], true, uT));
    const vio = (tl) => (tl < tSky ? 0 : clamp(0.2 + 0.8 * Math.abs(Math.sin((tl - tSky) * 5.2)) * n1(tl * 2.1 + 5), 0, 1) * sstep(tSky, tSky + 0.3, tl) * (1 - 0.55 * sstep(tSky + 2.5, tSky + 5, tl)));
    sequence({ id: 'counts', dur: TT, place: 'oasis', look: 'smokeNight', lookAt: (tl) => ['smokeNight', 'violetNight', vio(tl)], hard: true, cast: Object.assign({ manny: KM, pip: KP, brak: KB, nana: KN, t4: K4, t6: K6 }, KT), fxG, uT,
      cam(shot) { const sh = [-9.6, 1, 6.4, 7];
        shot([{ t: 0, tg: [-9.7, 1.1, 6.2], az: 20, el: 13, d: 9.5, fov: 38, sh }, { t: t['4.22'] - 0.3, tg: [-9.8, 1.1, 6.1], az: 16, el: 11, d: 8.2, fov: 38, e: 'lin' }]);
        shot([{ t: t['4.22'] - 0.3, tg: [-10.4, 1.25, 5.7], az: 28, el: 2, d: 3.4, sh }, { t: tNana + 0.5, tg: [-10.4, 1.25, 5.7], az: 24, el: 2, d: 3.2, e: 'lin' }]);
        shot([{ t: tNana + 0.5, tg: [-9.4, 0.9, 7.8], az: 196, el: 7, d: 5.4, sh }, { t: tArr + 0.1, tg: [-9.5, 0.9, 7.0], az: 200, el: 6, d: 4.4, e: 'lin' }]);
        shot([{ t: tArr + 0.1, tg: [-9.58, 0.98, 5.95], az: 82, el: 2, d: 3.1, sh }, { t: t['4.24'] - 0.2, tg: [-9.58, 0.98, 5.95], az: 78, el: 2, d: 2.9, e: 'lin' }]);
        shot([{ t: t['4.24'] - 0.2, tg: up3(MC, 1.2), az: 34, el: 0, d: 2.2, sh }, { t: t['4.25'] - 0.2, tg: up3(MC, 1.17), az: 30, el: 0, d: 2.0, e: 'lin' }]);
        shot([{ t: t['4.25'] - 0.2, tg: up3(N1, 0.97), az: 152, el: 1, d: 2.0, sh }, { t: tWrap + 0.1, tg: up3(N1, 0.97), az: 156, el: 1, d: 1.85, e: 'lin' }]);
        shot([{ t: tWrap + 0.1, tg: [ARML[0], 0.9, ARML[2] + 0.2], az: 78, el: 34, d: 1.6, sh }, { t: tA1 + 0.6, tg: [ARML[0], 0.9, ARML[2] + 0.2], az: 70, el: 32, d: 1.45, e: 'lin' }]);      /* (from his left, and above: his arm held out across the picture, her hand going round it, the sand behind) */
        shot([{ t: tA1 + 0.6, tg: [ARMR[0], 0.9, ARMR[2] + 0.2], az: -78, el: 34, d: 1.6, sh }, { t: tDone + 0.1, tg: [ARMR[0], 0.9, ARMR[2] + 0.2], az: -70, el: 32, d: 1.45, e: 'lin' }]);      /* (and from his right, the other) */
        shot([{ t: tDone + 0.1, tg: [-9.58, 0.95, 5.85], az: 104, el: 4, d: 2.9, sh }, { t: tSky, tg: [-9.6, 1.0, 5.8], az: 99, el: 3, d: 2.75, e: 'lin' }]);
        shot([{ t: tSky, tg: [-9.5, 1.15, 5.95], az: 75, el: -6, d: 3.5, sh }, { t: t['4.26'] - 0.2, tg: [-9.5, 1.18, 5.95], az: 72, el: -7, d: 3.2, e: 'lin' }]);      /* (from the east: all their faces turned up to it, in its light. From the south, Nana stepped back into the lens) */
        shot([{ t: t['4.26'] - 0.2, tg: up3(MC, 1.22), az: -28, el: -3, d: 2.3, sh }, { t: TT, tg: up3(MC, 1.25), az: -24, el: -4, d: 1.75, e: 'lin' }]);      /* (from his right: from his left, the back of Nana's head filled a third of it) */
      },
      lines: [...D22.lines, ...D23.lines, ...D26.lines],
      cues: [[0.3, (k, a) => k.fire(a, 2.5, 0.25)], [2.6, (k, a) => k.fire(a, 2.5, 0.15)], ...[...Array(15)].map((_, i) => [tNana + (i + 0.8) * TWK / 16, (k, a) => k.step(a, 0.14)]), ...[293.66, 369.99, 440, 587.33].map((f, i) => [WA.tOf(2 * PI * i + 1.5 * PI), (k, a) => k.mar(a, f, 0.085)]), ...[369.99, 440, 587.33, 739.99].map((f, i) => [WB.tOf(2 * PI * i + 1.5 * PI), (k, a) => k.mar(a, f, 0.085)]),      /* (a note each time it comes over the top) */
        ...[1, 3, 5, 7].map((j) => [WA.tOf(PI * j), (k, a) => k.rustle(a, 0.3)]), ...[1, 3, 5, 7].map((j) => [WB.tOf(PI * j), (k, a) => k.rustle(a, 0.3)]), [tA1 + 0.12, (k, a) => k.pat(a)], [tB1 + 0.12, (k, a) => k.pat(a)],
        [tA0, (k, a) => k.bass(a, 146.83, 7.4, 0.1)], [tDone + 0.1, (k, a) => { k.bell(a, 880, 2.5, 0.045); k.bell(a + 0.15, 1174.66, 2.5, 0.045); }], [tSky, (k, a) => k.omen(a, 4.5)], [tSky + 0.2, (k, a) => k.shimmer(a)], [e['4.26'] + 0.3, (k, a) => k.sting(a)]],
      bed: (tl) => ({ wind: 0.22, drone: 0.25 + 0.6 * sstep(tSky, tSky + 2, tl) }),
      update(tl, amb, fx) { M.lamp.emissiveIntensity = 2.6; O.vineTo(); O.bridge(TH); band(0.6 * vio(tl)); fx.fade = Math.max(1 - sstep(0, 1.2, tl), sstep(TT - 1.3, TT - 0.05, tl));
        const sh = sstep(t['4.23'] - 0.5, t['4.23'] - 0.1, tl) * (1 - sstep(e['4.23'] + 0.1, e['4.23'] + 0.55, tl)); if (sh > 0) { flatHand(Nn, 'L', _shF, _shD, sh); flatHand(Nn, 'R', _shF, _shD, sh); }      /* ("Arms.": palms up, a ball on each) */
        wind(WA, tl); wind(WB, tl); },
    });
  }
}
