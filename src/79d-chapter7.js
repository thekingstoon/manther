/* ------------------------------------------------------------------ chapter 7: Home. Beats 33 and 34: the Ring, next morning.
   Sequence: dawn (gold in the floor and one green shoot; he is asleep against the armour; the troop, with melons; Pip up his arm; the claws go in; the hug; "Manther!").
   Beat 35 (his pillar that evening, the star, the hangar, the last card) is 79e-chapter7b.js.
   The sun comes up over the fallen arch (+X). He sits against the west face of the heap, facing west; they come in from the west, past his pillar, with the sun in their faces. */
LOOKS.dawnRing = Object.assign({}, LOOKS.dawn, { fc: 0xffd2b4, fi: 1.9, fd: [-0.7, 0.45, 0.35], hi: 1.3, env: 'dawn' });      /* dawn, with more of the bright western sky on what faces away from the sun (most of this is played towards it) */

function buildChapter7(ctx) {
  const { ring, PL, cast } = ctx, Mn = cast.manny, Pp = cast.pip, Nn = cast.nana, Bk = cast.brak, Gr = cast.grim, E6 = ctx.c6end, SP = { fx: 'spirit' }, vd = voxDur, C7 = ctx.c7 = {};
  const groupR = (...th) => { const g = new T.Group(); if (th.length) g.add(...th); PL.ring.add(g); g.visible = false; return g; };
  const band = (more = 0) => { const g = Mn.mats.gold; g.emissive.setHex(0xff9a2a); g.emissiveIntensity = 0.3 + 2.4 * G.onyx + more; };
  const mv = (K, t0, dur, o, e = 'io') => { held(K, t0, ...Object.keys(o)); K.push(Object.assign({ e }, o, { t: t0 + dur })); };
  /* go(K, k, t0, dur, from, to, o): walk (or o.gait) from one floor point to another, from wherever the body's keys last had it */
  const go = (K, k, t0, dur, from, to, o = {}) => { held(K, t0 - 0.01, 'p', 'yaw', 'lean', 'fL', 'fR', 'fwL', 'fwR', 'fpL', 'fpR', 'sp'); if (o.hands !== false) held(K, t0 - 0.01, 'hL', 'hR', 'eL', 'eR'); const W = walk(k, t0, dur, o.via ? pathOf((u) => [0, 1, 2].map((j) => (1 - u) * (1 - u) * from[j] + 2 * u * (1 - u) * o.via[j] + u * u * to[j])) : lineTo(from, to), o)      /* (via: round by way of that point, in a curve) */
   ; for (const q of W) K.push(q); return W.end; };
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], faceTo = (a, b) => dirYaw(b[0] - a[0], b[2] - a[2]);

  /* ---- what has come up overnight: a shoot (a stem and two leaves). One, at dawn; by evening they are all over the floor ---- */
  const leafM = new T.MeshStandardMaterial({ color: 0x62c040, roughness: 0.5, emissive: 0x1e4a10, emissiveIntensity: 0.5 });
  const shootGeo = merge([place(new T.CylinderGeometry(0.0035, 0.0055, 0.075, 6), 0, 0.037, 0, 0, 0, 0.08), place(ball(0.03, 0.0035, 0.014, 10, 6), 0.027, 0.083, 0, 0, 0, 0.55), place(ball(0.026, 0.0035, 0.013, 10, 6), -0.022, 0.08, 0.002, 0, 0, -0.62)]);
  C7.leafM = leafM; C7.shootGeo = shootGeo; C7.groupR = groupR; C7.band = band; C7.mv = mv;
  /* Manny as chapter 6 left him, without what belonged to where he stood then: the way each foot was turned (fyL, fyR: with those channels in a track a foot keeps that heading whichever way the body turns; his feet pointed east all through `dawn`,
     backwards when he stood, and one was turned into the stone of the pillar in `evening`) and what he rode */
  C7.H = Object.assign({}, E6.H); for (const k of ['fyL', 'fyR', 'ride', 'rp', 'ryaw']) delete C7.H[k];
  /* the Ring as the fight left it: the hole he came up through in chapter 2, the arch down, every crack; and gold in the joints of the floor */
  C7.setRing = (gold, amb) => { ring.crack.visible = ring.pit.visible = ring.slam.visible = ring.crater.visible = ring.rubble.visible = true; ring.fall(1); ring.gold.value = gold * (0.82 + 0.18 * Math.sin(amb * 0.9)); ring.goldR.value = 23; ring.goldC.value.set(0.9, 0); };
  C7.dress = (...more) => groupR(ctx.pit2.hole.clone(), ctx.pit2.rubble.clone(), ctx.archDown(), ...more);

  /* ============ beats 33 and 34 ============ */
  { const S = [0.09, 0, -0.1], yW = PI, C = [-0.5, 0, -0.9], HR = E6.HR, SH0 = [-4.25, 0, -4.2], fig = ctx.fig5.mk(); fig.position.copy(ctx.c6.fig.position);
    const stones = mesh(merge([place(blob(9, 7, (d, p) => p.copy(d).multiplyScalar(0.075 * (0.75 + 0.5 * vn3(d.x * 2 + 5, d.y * 2, d.z * 2)))), SH0[0] - 0.1, 0.03, SH0[2] + 0.03, 0, 0.4, 0, 1, 0.62, 0.9), place(blob(9, 7, (d, p) => p.copy(d).multiplyScalar(0.06 * (0.75 + 0.5 * vn3(d.x * 2 + 9, d.y * 2, d.z * 2)))), SH0[0] + 0.085, 0.025, SH0[2] - 0.02, 0, 1.9, 0, 1.1, 0.6, 0.85)]), M.stone, true);
    const shoot = mesh(shootGeo, leafM, true); shoot.position.set(SH0[0], 0, SH0[2]); shoot.rotation.y = 0.7;
    const melM = new T.MeshStandardMaterial({ color: 0x4f8a34, roughness: 0.6 }), fxG = C7.dress(fig, stones, shoot), melons = [], cues = [], cue = (t, fn) => cues.push([t, fn]);
    const at = (f, l, y = 0) => [S[0] - f, y, S[2] + l];      /* from where he sits: f ahead of him (west), l to his left (south) */
    const cAt = (dx, dz, y = 0) => [C[0] + dx, y, C[2] + dz];      /* from where he stands to be hugged */
    /* for the hug he turns to her, HUGT to his left; and what follows is placed from him as he then stands: hAt(ahead of him, to his left, height); hD(ahead, up, left): a direction */
    const HUGT = 0.52, hC = Math.cos(HUGT), hS = Math.sin(HUGT), yTurn = yW + HUGT, hAt = (a, l, y = 0) => [C[0] - a * hC + l * hS, y, C[2] + a * hS + l * hC], hD = (a, y, l) => [-a * hC + l * hS, y, a * hS + l * hC];

    /* ---- when things happen ---- */
    const tWake = 9.4, tRun = 11.4, t01 = tRun + 1.9, tStop = t01 + vd('7.01') + 0.25, tSee = tStop + 0.55, tLow = tSee + 0.75, t02 = tLow + 0.8, tPip = t02 + vd('7.02') - 0.15, tOn = tPip + 1.55, t03 = tOn + 0.2;
    const tN = t03 + vd('7.03') + 0.25, t04 = tN + 0.35, t05 = t04 + vd('7.04') + 0.45, t06 = t05 + vd('7.05') + 0.5, tUp = t06 + vd('7.06') + 0.7, tC = tUp + 2.6, tIn = tUp + 1.75, tHalt = tC + 0.2;
    const t07 = tHalt + 0.65, t08 = t07 + vd('7.07') + 0.35, tShut = t08 + vd('7.08') + 0.3, tClaw = tShut + 1.35, tClawL = tClaw + 1.75, t09 = tClawL + 0.8, tHug = t09 + vd('7.09') + 0.35, tAll = tHug + 1.2, tLift = tAll + 3.9;
    const t10 = tLift + 0.75, t11 = t10 + vd('7.10') + 0.4, t12 = t11 + vd('7.11') + 0.5, t13 = t12 + vd('7.12') + 0.3, SHOUT = [0.06, 0.88, 1.7].map((q) => t13 + q), TT = t13 + vd('7.13') + 4.2;

    /* ---- the armour, as it lay ---- */
    const KG = [Object.assign({ t: 0, e: 'hold' }, E6.G, { glow: 0.12, charge: 0 })];

    /* ---- Manny: asleep against it; woken; "A bit."; up, and to them; his claws; the hug; and up over Brak's head ---- */
    const SIT = { p: at(0, 0, 0.185), yaw: yW, lean: -0.42, roll: 0, sp: [0.1, 0, 0], free: 2, fL: at(0.8, 0.17, 0.05), fwL: 0, fpL: -0.9, kL: [1, 0.3, -0.25], fR: at(0.45, -0.2, 0), fwR: 1, fpR: 0, kR: [0.3, 1, 0.4],
      hR: Sp('r', 0.36, 0.2, 0.25), eR: [-0.3, -0.8, 0.6], gR: 0.3, sR: 0.3, wR: [0, 0, 0], hL: Wd(...at(0.1, 0.37, 0.04)), eL: [-0.4, -0.5, -0.8], gL: 0.2, sL: 0.4, wL: [0, 0, 0],
      hd: [0.42, 0.25, 0.22], brow: 0.1, lid: [1, 0.3], jaw: 0.2, look: [0, 0], tl: [0.2, 0.3, 0.4], tlp: Wd(...at(0.42, -0.52, 0.03)), tlw: 1, cL: 1, cR: 1, br: 1 };
    const KM = [Object.assign({ t: 0, e: 'hold' }, C7.H, SIT)], m = (tt, o) => KM.push(Object.assign({ e: 'io' }, o, { t: tt })), h = (tt, dur, o) => mv(KM, tt, dur, o);
    for (let i = 0; i < 3; i++) { m(1.6 + i * 2.7, { sp: [0.1, 0, 0], jaw: 0.2 }); m(2.9 + i * 2.7, { sp: [0.03, 0, 0], jaw: 0.32 }); }      /* asleep: in, and out */
    h(tWake, 0.25, { lid: [1, 0.3], brow: -0.3 }); h(tWake + 0.5, 0.3, { lid: [0.5, 0.3], brow: 0.2, jaw: 0 }); h(tWake + 1.3, 0.7, { hd: [0.02, 0.05, 0], lean: -0.36, lid: [0.2, 0.25], brow: 0.5 });      /* an ear for it; an eye; and his head comes up */
    h(tStop - 0.6, 0.5, { hd: [0.05, -0.12, 0], brow: 0.75, lid: [0.1, 0.2] }); h(tSee - 0.1, 0.45, { hR: Sp('r', 0.3, 0.5, 0.34), eR: [-0.2, -0.8, 0.5], gR: 0.1, sR: 0.9, wR: [0.3, 0, 0], brow: 0.4 });      /* ... and a hand for Brak: here */
    h(t02 + 0.9, 0.5, { hR: Sp('r', 0.36, 0.2, 0.25), eR: [-0.3, -0.8, 0.6], gR: 0.3, sR: 0.3, wR: [0, 0, 0], brow: 0.15, lid: [0.3, 0.35] });
    h(tPip + 0.35, 0.4, { hd: [0.2, 0.5, 0], brow: 0.5 }); h(tOn - 0.35, 0.3, { hd: [0.1, 0.3, 0.1], lid: [0.5, 0.4] }); h(tOn, 0.16, { hd: [0.22, 0, 0], lean: -0.3, lid: [0.7, 0.5] }); h(tOn + 0.3, 0.4, { hd: [0.06, 0, 0], lean: -0.34, lid: [0.25, 0.3], look: [0, 0.6], brow: 0.6 });      /* she is on his head */
    h(tN - 0.2, 0.5, { hd: [-0.08, -0.3, 0], look: [0, 0], brow: 0.3 }); h(t05 - 0.25, 0.3, { hd: [0.1, -0.2, 0.12], brow: -0.2, lid: [0.4, 0.4], sp: [0.16, 0, 0] }); h(t05 + 0.1, 0.25, { hR: Sp('r', 0.34, 0.38, 0.28), gR: 0.5, wR: [0.2, 0, 0.3] });      /* "A bit." */
    h(t06 - 0.15, 0.4, { hd: [-0.08, -0.3, 0], brow: 0.3, lid: [0.2, 0.25], hR: Sp('r', 0.36, 0.2, 0.25), gR: 0.3, wR: [0, 0, 0] }); h(t06 + 0.5, 0.5, { brow: 0.6, lid: [0.35, 0.5] });
    /* up: forward on to his feet, a hand down either side; and over to them, his arms opening */
    held(KM, tUp, 'p', 'lean', 'sp', 'fL', 'fR', 'fwL', 'fwR', 'fpL', 'fpR', 'kL', 'kR', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'wL', 'wR', 'hd', 'tlp', 'tlw', 'tl');
    m(tUp + 0.45, { p: at(0.14, 0.07, 0.24), lean: 0.35, sp: [0.5, 0, 0], fL: at(0.44, 0.33), fwL: 1, fpL: 0, kL: [0.4, 1, -0.4], fR: at(0.42, 0.03), hL: Wd(...at(0.2, 0.5, 0.035)), hR: Wd(...at(0.2, -0.24, 0.035)), eL: [-0.5, -0.3, -1], eR: [-0.5, -0.3, 1], gL: 0.5, gR: 0.5, hd: [-0.3, 0, 0], tlw: 0 });
    m(tUp + 0.95, { p: at(0.4, 0.2, 0.43), lean: 0.55, sp: [0.3, 0, 0], kL: [1, 0.3, -0.5], kR: [1, 0.3, 0.5], hL: Wd(...at(0.34, 0.5, 0.2)), hR: Wd(...at(0.34, -0.16, 0.2)), hd: [-0.4, 0, 0], brow: -0.3, lid: [0.5, 0.5] });
    const P0 = at(0.42, 0.2);      /* (he gets up a little to his left: straight ahead of him is Nana, and his head went into her) */
    m(tUp + 1.5, Object.assign(stand(0, 1, P0, yW), { free: 0, cL: 1, cR: 1, gL: 0.25, gR: 0.25, sL: 0.6, sR: 0.6, hL: [0.06, -0.62, -0.34], hR: [0.06, -0.62, 0.34], hd: [0, 0, 0], brow: 0.3, lid: [0.25, 0.3], tl: [0.5, 0.15, 0.3] }));
    go(KM, 1, tUp + 1.7, tC - tUp - 1.7, P0, C, { hands: false, via: [-0.2, 0, -0.45] });      /* (round in front of Nana, not past her elbow) */ m(tC + 0.1, { yaw: yW, lean: 0 });
    h(tUp + 1.9, 0.7, { hL: [0.32, -0.2, -0.22], hR: [0.28, 0.02, 0.56], eL: [-0.2, -0.8, -0.3], eR: [-0.2, -0.5, 1], gL: 0.08, gR: 0.08, sL: 1, sR: 1, brow: 0.8, lid: [0.2, 0.5] });      /* come here, all of you */
    h(tHalt + 0.3, 0.4, { brow: -0.2, hd: [0, 0.2, 0.1] }); h(t07 + 0.5, 0.3, { look: [0, 0.6], hd: [-0.12, 0, 0] }); h(t07 + 1.2, 0.45, { look: [0, 0], hd: [0.5, 0, 0], hL: [0.36, -0.12, -0.24], hR: [0.36, -0.12, 0.24], eL: [-0.4, -0.8, -0.5], eR: [-0.4, -0.8, 0.5], wL: [0.5, 0, 0], wR: [0.5, 0, 0], brow: 0.6 });      /* his hands: oh */
    h(t08 + 0.1, 0.3, { hd: [0.3, 0, 0], brow: 0.3 }); h(tShut - 0.05, 0.3, { hd: [0.02, 0, 0], lid: [1, 0.3], brow: 0, sp: [0, 0, 0] }); h(tShut + 0.3, 0.75, { sp: [-0.12, 0, 0], p: up3(C, 0.668) }); h(tShut + 1.1, 0.9, { sp: [0.05, 0, 0], p: up3(C, 0.655) });      /* eyes shut: in; and out */
    h(tClaw - 0.45, 0.4, { hR: [0.36, 0.04, 0.24], eR: [-0.3, -0.9, 0.4], wR: [0.2, 0, 0], sR: 0.9, gR: 0.12 }); m(tClaw + 1.55, { e: 'hold', cR: 0 }); h(tClawL - 0.35, 0.3, { hL: [0.36, 0.04, -0.24], eL: [-0.3, -0.9, -0.4], wL: [0.2, 0, 0], sL: 0.9, gL: 0.12 }); m(tClawL + 0.62, { e: 'hold', cL: 0 });
    h(t09 - 0.1, 0.4, { lid: [0.2, 0.25], hd: [0.42, 0, 0], brow: 0.6 }); h(t09 + 0.5, 0.4, { hd: [0, 0, 0], brow: 0.8, lid: [0.3, 0.5], gL: 0.3, gR: 0.3, sL: 0.3, sR: 0.3 });
    h(tHug - 0.1, 0.22, { hL: [0.1, -0.2, -0.3], hR: [0.1, -0.2, 0.3], eL: [-0.4, -0.7, -0.5], eR: [-0.4, -0.7, 0.5], wL: [0, 0, 0], wR: [0, 0, 0], tlp: Wd(...hAt(-0.2, -0.24, 0.06)), tlw: 1 });      /* his hands come down, close to him: she is right there */
    h(tHug + 0.12, 0.38, { hL: [0.02, -0.45, -0.5], hR: [0.02, -0.45, 0.5], gL: 0.1, gR: 0.1, sL: 0.5, sR: 0.5 });      /* and open, low */
    { const st = stand(0, 1, C, yTurn); held(KM, tHug + 0.05, 'p', 'yaw', 'fL', 'fR'); m(tHug + 0.28, { fL: st.fL }); m(tHug + 0.5, { yaw: yTurn, fL: st.fL, fR: st.fR, p: up3(C, 0.595) }); }      /* he turns to her, and bends his knees: down to her height */
    h(tHug + 0.72, 0.3, { hL: Wd(...hAt(0.40, 0.58, 0.72)), hR: Wd(...hAt(0.42, -0.12, 0.86)), eL: [-0.2, -0.5, -1], eR: [-0.2, -0.5, 1], gL: 0, gR: 0, sL: 0.1, sR: 0.1, hd: [0.1, 0, 0], lid: [1, 0.5] });      /* out round her */
    m(tHug + 1.17, { hR: Wd(...hAt(0.58, 0.0, 0.86)) });      /* (his right hand round behind her before it comes in: straight in, its thumb went through her side) */
    h(tHug + 1.02, 0.3, { hL: Wd(...hAt(0.473, 0.381, 0.716)), hR: Wd(...hAt(0.499, 0.175, 0.86)) });      /* and in: one hand on the small of her back, the other above it (laid there in update) */
    h(tLift - 0.9, 0.15, { hL: Wd(...hAt(0.40, 0.58, 0.72)), hR: Wd(...hAt(0.42, -0.12, 0.86)) });      /* he lets her go: out round her again */
    h(tLift - 0.75, 0.3, { hL: [0.02, -0.45, -0.5], hR: [0.02, -0.45, 0.5], gL: 0.2, gR: 0.2, sL: 0.5, sR: 0.5, hd: [0, 0, 0], lid: [0.2, 0.4], p: up3(C, 0.655) });      /* low and wide again, the way they came (her arms are still coming off his shoulders); and he stands */
    h(tLift - 0.45, 0.3, { hL: [0.28, -0.12, -0.5], hR: [0.28, -0.12, 0.5], eL: [0.2, -0.6, -1], eR: [0.2, -0.6, 1] });      /* then half up, elbows forward: Brak's hands are coming in behind them */
    /* Brak has him by the middle: up, over his head, facing the way Brak faces */
    const UP = hAt(-0.3, 0, 1.93), LEGS = { fL: Sp('p', 0.26, -0.5, -0.13), fR: Sp('p', 0.3, -0.46, 0.13), fwL: 0, fwR: 0, fpL: 0.5, fpR: 0.5, kL: [1, 0.2, -0.3], kR: [1, 0.2, 0.3] };
    held(KM, tLift + 0.1, 'p', 'lean', 'hL', 'hR', 'eL', 'eR', 'hd', 'fL', 'fR', 'fwL', 'fwR', 'fpL', 'fpR', 'kL', 'kR', 'lid', 'brow', 'sp');
    m(tLift + 0.3, { free: 0 }); m(tLift + 0.32, { e: 'hold', free: 2 }); m(tLift + 0.35, { hd: [0, 0, 0], lid: [0.05, 0.1], brow: 0.95, hL: [0.2, -0.1, -0.5], hR: [0.2, -0.1, 0.5] });
    m(tLift + 1.05, Object.assign({ e: 'out', p: UP, lean: 0.05, sp: [0.1, 0, 0], hL: [0.14, 0.1, -0.6], hR: [0.14, 0.1, 0.6], eL: [-0.3, -0.6, -1], eR: [-0.3, -0.6, 1], hd: [0.3, 0, 0], tl: [0.9, 0.1, 0.5] }, LEGS));
    h(t10 + 0.6, 0.4, { hd: [0.45, 0.25, 0], brow: 0.2, lid: [0.3, 0.35] }); h(t11 - 0.3, 0.3, { hd: [0.5, 0, 0], brow: -0.25, lid: [0.35, 0.3], hL: [0.1, -0.2, -0.42], hR: [0.1, -0.2, 0.42] }); h(t12 + 0.3, 0.4, { hd: [0.15, 0, 0], brow: 0.85, lid: [0.2, 0.5] });
    /* The three cheers: he is THROWN, and what is thrown goes as a thrown thing goes. For each, TOSS says: R when Brak's hands let go (on the shout; the third a little after it, for it is the big one), T how long the heave
       before it takes, F how long he is in the air; and from those, with g: h, how high above the hands he gets (g F^2 / 8), and D, how far under the hold the heave has to begin for him to leave them that fast (v0 T / 2).
       So: Brak sinks under him (knees and elbows), heaves, lets go; he rises out of the hands, slowing (ease 'out'), opens out at the top, falls back (ease 'in') between the open hands, and Brak gives under him as he
       lands — which is the sinking for the next heave. He is not a sitting statue that jumps: he gathers as he is lowered, flings wide at the top, and comes down feet first.
       (It used to be: up 35 to 45 cm in a quarter of a second out of hands that rose by ten, and back, in one pose.) */
    const GRAV = 9.81, yREL = 0.03, TOSS = SHOUT.map((ts, j) => { const big = j === 2, R = ts + (big ? 0.1 : 0), T = big ? 0.2 : 0.17, F = big ? 0.7 : 0.5, v0 = GRAV * F / 2; return { R, T, F, h: GRAV * F * F / 8, D: v0 * T / 2 }; }), LAND = TOSS[2].R + TOSS[2].F;
    const GATHER = { fL: Sp('p', 0.32, -0.4, -0.14), fR: Sp('p', 0.35, -0.37, 0.14), hL: [0.24, -0.08, -0.5], hR: [0.24, -0.08, 0.5], sp: [0.22, 0, 0], hd: [0.12, 0, 0], lean: 0.12, jaw: 0.15, tl: [0.6, 0.1, 0.4] };
    const FLUNG = { fL: Sp('p', 0.1, -0.62, -0.26), fR: Sp('p', 0.16, -0.6, 0.24), hL: [0.02, 0.62, -0.52], hR: [0.02, 0.62, 0.52], sp: [-0.16, 0, 0], hd: [-0.25, 0, 0], lean: -0.1, jaw: 0.75, tl: [1.0, 0.1, 0.6] };
    const DOWN = { fL: Sp('p', 0.24, -0.52, -0.15), fR: Sp('p', 0.28, -0.48, 0.15), hL: [0.16, 0.3, -0.62], hR: [0.16, 0.3, 0.62], sp: [0, 0, 0], hd: [0.1, 0, 0], lean: 0.02, jaw: 0.4, tl: [1.1, 0.1, 0.5] };
    TOSS.forEach(({ R, T, F, h, D }, j) => {
      if (j === 0) held(KM, R - T - 0.3, 'p', 'hL', 'hR', 'sp', 'hd', 'lean', 'fL', 'fR', 'jaw', 'tl');
      m(R - T, Object.assign({ e: j ? 'out' : 'io', p: up3(UP, -D) }, GATHER));                                             /* down, gathered, in the hands */
      m(R, { e: 'in', p: up3(UP, yREL), sp: [0.04, 0, 0], lean: 0.04, hL: [0.16, 0.2, -0.56], hR: [0.16, 0.2, 0.56], hd: [-0.05, 0, 0] });      /* heaved: the hands let go */
      m(R + F * 0.5, Object.assign({ e: 'io', ee: { p: 'out' }, p: up3(UP, yREL + h), brow: 0.95, lid: [0.1, 0.2] }, FLUNG));      /* the top of it: flung wide */
      m(R + F, Object.assign({ e: 'io', ee: { p: 'in' }, p: up3(UP, yREL) }, DOWN)); });                                    /* and down into them */
    m(LAND + 0.17, Object.assign({ e: 'out', p: up3(UP, -0.2) }, GATHER)); m(LAND + 0.6, Object.assign({ p: UP, lean: 0.05, sp: [0.1, 0, 0], jaw: 0.3 }, LEGS, { hL: [0.14, 0.1, -0.6], hR: [0.14, 0.1, 0.6], hd: [0.3, 0, 0], tl: [0.9, 0.1, 0.5] }));
    m(LAND + 1.15, { hd: [0.2, 0, 0], brow: 0.9, lid: [0.35, 0.6], hL: [0.1, 0.56, -0.46], hR: [0.1, 0.56, 0.46] }); m(TT + 0.5, { brow: 0.9 });

    /* ---- Brak: in front, a melon over his head; the helm; "We'll say I helped."; and at the end the lift ---- */
    const OVER = { hL: [0.1, 0.78, -0.17], hR: [0.1, 0.78, 0.17], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], gL: 0.2, gR: 0.2, sL: 0.6, sR: 0.6 }, LOW = { hL: [0.46, -0.08, -0.17], hR: [0.46, -0.08, 0.17], eL: REST.eL, eR: REST.eR };
    const B0 = [-15.6, 0, -0.5], B1 = [-1.9, 0, 0.2], B3 = hAt(-0.66, 0), kB = 1.2, pB = up3(B1, 0.655 * kB), tDnB = t02 + vd('7.02') + 0.15;
    const KB = [Object.assign(stand(0, kB, B0, 0), OVER, { e: 'hold', show: 0, jaw: 0, brow: -0.7, lid: [0.1, 0.15], tl: [0.5, 0.15, 0.3] })], b = (tt, o) => KB.push(Object.assign({ e: 'io' }, o, { t: tt })), hb = (tt, dur, o) => mv(KB, tt, dur, o);
    b(tRun - 0.62, { show: 0 }); b(tRun - 0.6, { e: 'hold', show: 1 }); go(KB, kB, tRun - 0.6, tStop - tRun + 0.6, B0, B1, { gait: 'run', hands: false });
    b(tStop + 0.12, Object.assign(stand(0, kB, B1, 0), OVER, { lean: -0.1, brow: -0.8, lid: [0.1, 0.15], hd: [0, 0.5, 0] })); b(tStop + 0.42, { hd: [0, -0.5, 0], lean: 0 });      /* where? where? */
    hb(tSee - 0.12, 0.3, { hd: [0.35, -0.05, 0], brow: 0.5, lid: [0.05, 0.1] }); hb(tSee + 0.5, 0.3, { hd: [0.08, -0.1, 0], brow: 0.9 });      /* the helm at his feet; the heap; and who is sitting against it */
    hb(tLow, 0.3, { hL: [0.4, 0.56, -0.17], hR: [0.4, 0.56, 0.17], eL: [0, -0.6, -1], eR: [0, -0.6, 1] }); b(tLow + 0.6, Object.assign({ hd: [0.3, 0, 0], brow: 0.3, lid: [0.3, 0.3] }, LOW));      /* down it comes */
    /* A foot on it. CROWN: the top of the helm AS IT LIES (drawn: x -1.45..-1.05, z 0.12..0.44, highest 0.37 at x -1.2, z 0.28; measured with rays from above, lab/helmtop.js in the notes of request 23) —
       not E6.HR, which is where the head BONE is: his foot used to hang 7 cm over the helm's near edge. He comes half a step to it, his weight over the other leg, and the foot is set down flat on the crown. */
    const CROWN = [-1.24, 0.37, 0.27];
    held(KB, t02 - 0.5, 'p', 'fL', 'fwL', 'fpL', 'kL', 'lean', 'sp'); b(t02 - 0.3, { e: 'lin', fL: [B1[0] + 0.3, 0.5, B1[2] - 0.04], fwL: 0.3, fpL: -0.3, p: [B1[0] + 0.08, 0.81, B1[2] + 0.07] });
    b(t02 - 0.08, { e: 'in', fL: [CROWN[0] - 0.05, CROWN[1] - 0.004, CROWN[2] - 0.01], fwL: 1, fpL: 0, kL: [1, 0.25, -0.12], p: [B1[0] + 0.16, 0.8, B1[2] + 0.1], lean: 0.1, sp: [0.06, 0, 0] });
    b(t02 + 0.1, { p: [B1[0] + 0.19, 0.78, B1[2] + 0.1], lean: 0.14 }); b(t02 + 0.4, { p: [B1[0] + 0.17, 0.795, B1[2] + 0.1], lean: 0.1 });      /* (his weight comes on to it, and settles) */
    hb(t02 - 0.1, 0.3, { hd: [-0.12, -0.25, 0], brow: 0.1, lid: [0.35, 0.3] }); hb(t02 + 1.1, 0.4, { hd: [-0.05, 0.3, 0], brow: 0.6 });
    b(tDnB + 0.3, { hL: [0.46, -0.08, -0.27], hR: [0.46, -0.08, 0.27], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 }); b(tDnB + 0.9, Object.assign({ hL: Sp('p', 0.37, 0.15, -0.1), eL: [0.1, 0.3, -1], gL: 0.5, sL: 0.2, sR: 0.2, hd: [0.1, -0.1, 0], lean: 0.22, sp: [0.2, 0, 0] }, HIPR));      /* (and his left forearm on the knee that is up) */      /* (his right fist on his hip while his foot is up: hanging, that hand was in the helm's horn) */
    hb(tOn - 0.5, 0.4, { hd: [0, -0.15, 0], brow: 0.5 }); held(KB, tUp + 0.8, 'p', 'fL', 'fwL', 'fpL', 'kL', 'lean', 'sp', 'hL', 'eL'); b(tUp + 0.97, { e: 'lin', fL: [B1[0] + 0.3, 0.5, B1[2] - 0.04], fwL: 0.4, hL: HANG.hL, eL: REST.eL }); b(tUp + 1.15, Object.assign(stand(0, kB, B1, faceTo(B1, C)), HIPR, { hd: [0, 0, 0], brow: 0.5, hL: HANG.hL, eL: REST.eL, gL: 0.4 }));      /* (his foot comes off it) */
    hb(tIn + 0.2, 0.6, { hL: [0.3, 0.1, -0.36], hR: [0.3, 0.1, 0.36], brow: 0.9, lean: 0.1 }); hb(tHalt, 0.25, { lean: -0.12, hL: [0.3, 0.3, -0.4], hR: [0.3, 0.3, 0.4], gL: 0.1, gR: 0.1, sL: 0.9, sR: 0.9, brow: 0.2, lid: [0, 0.05], hd: [0.05, 0, 0] });      /* ... claws */
    hb(t08, 0.6, { lean: 0, hL: HANG.hL, hR: HANG.hR, eL: REST.eL, eR: REST.eR, gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2, lid: [0.15, 0.2] }); hb(t09, 0.4, { brow: 0.8 });
    /* round the south of them to behind him; arms round the lot; then his hands to Manny's middle, and up */
    /* (his way: well south of the one of the troop that stands there, round, and north between the troop and the heap of armour; a curve through these points) */
    { const PTS = [B1, [-1.6, 0, 1.5], [-0.1, 0, 1.4], [0.05, 0, -0.3], B3], cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
      const way = pathOf((u) => { const s = Math.min(u * 4, 3.9999), i = Math.floor(s), f = s - i, P = (j) => PTS[Math.max(0, Math.min(4, j))]; return [0, 1, 2].map((j) => cr(P(i - 1)[j], P(i)[j], P(i + 1)[j], P(i + 2)[j], f)); }, 96);
      mv(KB, tHug - 0.15, 0.3, { eL: [-1, -0.4, -0.2], eR: [-1, -0.4, 0.2] }); held(KB, tHug + 0.03, 'p', 'yaw', 'lean', 'fL', 'fR', 'fwL', 'fwR', 'hL', 'hR');      /* (his elbows in: he runs past two heads) */
      for (const q of walk(kB, tHug + 0.05, tAll - tHug + 0.85, way, { gait: 'run', lean: 0.2, lift: 0.12 })) { if (q.t > tHug + 1.0) { delete q.hL; delete q.hR; } KB.push(q); }      /* (a run keys the hands at every stride: not once they are tucked in) */
      const ARMSUP = { hL: [0.1, 0.72, -0.5], hR: [0.1, 0.72, 0.5], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], gL: 0.1, gR: 0.1, sL: 0.9, sR: 0.9 }, TUCK = { hL: [0.2, -0.45, -0.14], hR: [0.2, -0.45, 0.14], eL: [-1, -0.4, -0.2], eR: [-1, -0.4, 0.2], gL: 0.8, gR: 0.8 };
      mv(KB, tHug + 1.05, 0.3, TUCK);      /* the last of the way with his fists in front of him: between Manny's back and the heap there is room for his shoulders, not for his arms; and Pip is on Manny's head, where arms in the air would be */
      b(tAll + 1.25, Object.assign(stand(0, kB, B3, yTurn), TUCK, { lean: 0, hd: [0.1, 0, 0], brow: 0.9 })); b(tAll + 1.7, Object.assign({ sp: [-0.08, 0, 0], hd: [-0.25, 0, 0], lid: [0.3, 0.5], brow: 0.9, jaw: 0.7 }, ARMSUP)); b(tAll + 2.7, { jaw: 0.25, hd: [0.1, 0, 0] }); }      /* behind them all; and there both arms go up, and a whoop */
    /* his hands come down outside everybody, wide and low; and then in, to Manny's waist */
    hb(tLift - 0.95, 0.4, { hL: Wd(...hAt(-0.3, 0.5, 0.95)), hR: Wd(...hAt(-0.3, -0.5, 0.95)), eL: [-0.5, -0.2, -1], eR: [-0.5, -0.2, 1], gL: 0.1, gR: 0.1, sL: 0.4, sR: 0.4, sp: [0.05, 0, 0], hd: [0.2, 0, 0], lid: [0.15, 0.2], jaw: 0 });
    /* his hands at either side of Manny's waist: `py` is how high Manny's hips are. (Where the palms are is settled every frame from where his waist is: see update.) */
    const gripY = (py) => { const a = -0.3 * sat((py - 0.7) / 1.2) - 0.1; return [Wd(...hAt(a, 0.165, py + 0.2)), Wd(...hAt(a, -0.165, py + 0.2))]; }, grip = (tt, py, o) => { const [l, r] = gripY(py); b(tt, Object.assign({ hL: l, hR: r }, o)); };
    held(KB, tLift - 0.35, 'hL', 'hR', 'lean', 'sp', 'hd', 'lid', 'eL', 'eR', 'p', 'gL', 'gR', 'sL', 'sR'); grip(tLift + 0.05, 0.655, { lean: 0.1, sp: [0.12, 0, 0], hd: [0.15, 0.5, 0], lid: [0.15, 0.2], jaw: 0, eL: [-0.5, -0.2, -1], eR: [-0.5, -0.2, 1], gL: 0.1, gR: 0.1, sL: 0.3, sR: 0.3, p: [B3[0], 0.74, B3[2]] }); grip(tLift + 0.32, 0.655, { p: [B3[0], 0.68, B3[2]] });
    grip(tLift + 1.05, 1.93, { e: 'out', lean: 0, sp: [-0.12, 0, 0], hd: [-0.3, 0, 0], eL: [-0.5, -0.2, -1], eR: [-0.5, -0.2, 1], p: up3(B3, 0.655 * kB), brow: 0.9 }); hb(t10 - 0.1, 0.3, { hd: [-0.05, 0, 0], lid: [0.2, 0.4] });
    hb(t11 + 0.1, 0.35, { hd: [-0.5, 0, 0], brow: 0.2 }); hb(t12 - 0.15, 0.3, { hd: [-0.1, 0, 0], brow: 0.95 });
    /* (the cheers: TOSS, above, at Manny's keys. He sinks: half of it his knees, half his elbows; heaves, up on to his toes; lets go, and keeps his hands up there, open, his face turned up after what he threw;
       and gives as it lands in them) */
    { const pB0 = 0.655 * kB; TOSS.forEach(({ R, T, F, D }, j) => {
        if (j === 0) held(KB, R - T - 0.3, 'hL', 'hR', 'p', 'lean', 'sp', 'hd');
        grip(R - T, 1.93 - D, { e: j ? 'out' : 'io', p: up3(B3, pB0 - 0.5 * D), lean: 0.07, sp: [0.02, 0, 0], hd: [-0.2, 0, 0] });
        grip(R, 1.93 + yREL, { e: 'in', p: up3(B3, pB0 + 0.03), lean: 0, sp: [-0.14, 0, 0], hd: [-0.4, 0, 0], jaw: 0.6 });
        grip(R + F * 0.5, 1.93 + yREL, { p: up3(B3, pB0 + 0.01), sp: [-0.16, 0, 0], hd: [-0.55, 0, 0] });
        grip(R + F, 1.93 + yREL, { p: up3(B3, pB0 + 0.02), sp: [-0.12, 0, 0], hd: [-0.45, 0, 0], jaw: 0.3 }); });
      grip(LAND + 0.17, 1.93 - 0.2, { e: 'out', p: up3(B3, pB0 - 0.1), lean: 0.07, sp: [0.02, 0, 0], hd: [-0.2, 0, 0] }); grip(LAND + 0.6, 1.93, { p: up3(B3, pB0), lean: 0, sp: [-0.12, 0, 0], hd: [-0.3, 0, 0] }); }
    b(TT + 0.5, { brow: 0.9 });

    /* ---- the troop: each in at a run to a place behind Brak, the big ones with a melon up; closer, to hug him, and no closer; the hug; back, for the lift; and three cheers.
         [size, where it stops, where it halts, where it hugs from (from C), where it cheers from (from C)] ---- */
    const TP = { t1: [1.0, [-2.75, 0, 1.2], [-0.8, 0, 0.62], [0.2, 1.05], [-0.3, 1.65]], t2: [0.94, [-2.9, 0, -1.62], [-1.64, 0, -1.8], [0.2, -1.0], [-1.1, -1.75]], t3: [1.06, [-3.6, 0, 0.1], [-2.1, 0, -0.9], [1.0, -0.1], [-1.9, -0.3]],
      t5: [0.98, [-3.5, 0, -2.45], [-0.9, 0, -2.44], [-0.5, -1.05], [-0.3, -1.7]], t4: [0.72, [-3.1, 0, 2.0], [-0.5, 0, 0.22], [-0.16, 0.56], [0.16, 1.4]], t6: [0.6, [-2.45, 0, -1.22], [-1.56, 0, -1.19], [-0.1, -0.5], [-1.35, -0.45]] };
    /* VIA2: ways from the stop to the halt that bend (go's `via`): round the south of the fallen helm (it lies at x -1.49 to -1.02, z 0.07 to 0.5, with a horn out to z 0.7), in a file. ROLL: where a melon rolls to, if not the usual way */
    const VIA2 = { t1: [-0.8, 0, 1.6], t4: [-0.2, 0, 1.4], t5: [-2.2, 0, -2.8] }, ROLL = { t2: [-0.77, 0.09], t5: [-0.25, -0.75] };
    const KT = {}, TG = {}, hv1 = new V3(), hv2 = new V3(), hv3 = new V3(), hv5 = new V3(), LAYV = [0, -0.085, PALM + 0.004];
    /* the hug. Nobody leans into anybody: each has a place of its own, and what touches is a hand laid flat on somebody ([hand, on whom, on which bone, where, fingers along, the surface's normal]: those three in the bone's own
       frame, measured with tools/skin.py): the middle one holds on to his left thigh, the littlest to the ends of his sash; one big one has a hand on each of their heads; the rest are close, arms up. */
    const UPL = { hL: [0.12, 0.64, -0.44], eL: [0.3, -0.3, -1] }, UPR = { hR: [0.12, 0.64, 0.44], eR: [0.3, -0.3, 1] };
    const HUG = { t4: { key: { hR: Wd(...hAt(0.015, 0.33, 0.6)), hL: Wd(...hAt(0.085, 0.33, 0.57)), eL: [-0.3, -0.4, -1], eR: [-0.3, -0.4, 1] }, lay: [['R', Mn, 'pelvis', [0.015, -0.07, -0.203], [0, -1, 0], [0, 0, -1]], ['L', Mn, 'pelvis', [0.085, -0.10, -0.203], [0, -1, 0], [0, 0, -1]]], off: { hR: Wd(...hAt(0.015, 0.52, 0.62)), hL: Wd(...hAt(0.085, 0.52, 0.59)) } },
      t6: { key: { hR: Wd(...hAt(0.10, -0.34, 0.56)), hL: Wd(...hAt(0.04, -0.34, 0.59)), eL: [-0.3, -0.4, -1], eR: [-0.3, -0.4, 1] }, lay: [['R', Mn, 'pelvis', [0.10, -0.10, 0.232], [0, -1, 0], [0, 0, 1]], ['L', Mn, 'pelvis', [0.04, -0.07, 0.232], [0, -1, 0], [0, 0, 1]]], off: { hR: Wd(...hAt(0.10, -0.52, 0.58)), hL: Wd(...hAt(0.04, -0.52, 0.61)) } },
      t1: { key: Object.assign({ hR: Wd(...hAt(-0.1, 0.63, 1.2)), eR: [0.2, 1, 0.2] }, UPL), lay: [['R', cast.t4, 'head', [0, 0.352, 0], [0.5, 0, 0.3], [0, 1, 0]]] },
      t2: { key: Object.assign({ hL: Wd(...hAt(-0.1, -0.58, 1.02)), eL: [0.2, 1, -0.2] }, UPR), lay: [['L', cast.t6, 'head', [0, 0.352, 0], [0.5, 0, -0.3], [0, 1, 0]]] },
      t3: { key: Object.assign({}, UPL, UPR), lay: [] }, t5: { key: Object.assign({ hR: HANG.hR, eR: REST.eR }, UPL), lay: [] } };      /* (t5: only the arm away from t2 goes up. The engine keeps limbs out of each other: an arm up beside t2's pushed t2's laid hand 4 cm into the little one's head) */
    Object.keys(TP).forEach((nm, i) => { const [k, A, Hm, gq, lq] = TP[nm], big = k > 0.8, st = [A[0] - 11.6 - (i % 3) * 0.6, 0, A[2] * 0.8], Gp = hAt(gq[0], gq[1]), Lp = cAt(lq[0], lq[1]), tr0 = tRun - 0.35 + i * 0.13, tA = tStop + 0.25 + i * 0.16, tDn = tDnB + 0.35 + i * 0.27, lk = (pt, yaw, to, nod) => lookHd(up3(pt, 0.655 * k), yaw, k, to, nod);
      const K = [Object.assign(stand(0, k, st, 0), big ? OVER : { hL: [0.2, 0.1, -0.25], hR: [0.2, 0.1, 0.25] }, { e: 'hold', show: 0, brow: big ? -0.6 : 0.8, lid: [0.1, 0.15], jaw: 0.3, tl: [0.4, 0.15, 0.3] })], q = (tt, o) => K.push(Object.assign({ e: 'io' }, o, { t: tt })); KT[nm] = K;
      q(tr0 - 0.02, { show: 0 }); q(tr0, { e: 'hold', show: 1 }); go(K, k, tr0, tA - tr0, st, A, { gait: 'run', hands: false });
      const yA = faceTo(A, S), yH = faceTo(Hm, C), yG = faceTo(Gp, C), yL = faceTo(Lp, C);
      q(tA + 0.15, Object.assign(stand(0, k, A, yA), big ? OVER : { hL: [0.2, 0.1, -0.25], hR: [0.2, 0.1, 0.25] }, { hd: [0, i % 2 ? 0.6 : -0.6, 0], brow: big ? -0.6 : 0.8, jaw: 0.2 })); q(tA + 0.6, { hd: [0, i % 2 ? -0.5 : 0.5, 0] });
      q(tSee + 0.5 + i * 0.12, { hd: lk(A, yA, [0.9, 0.4, 0], 0), brow: 0.6, jaw: 0, lid: [0.05, 0.1] }); q(tLow + 0.5 + i * 0.1, { hd: lk(A, yA, up3(S, 0.6), 0), brow: 0.8 });
      if (big) { q(tDn - 0.4, OVER); q(tDn - 0.16, { e: 'lin', hL: [0.4, 0.56, -0.17], hR: [0.4, 0.56, 0.17], eL: [0, -0.6, -1], eR: [0, -0.6, 1] }); q(tDn + 0.06, Object.assign({ e: 'lin', hd: [0.3, 0, 0] }, { hL: [0.5, 0.16, -0.17], hR: [0.5, 0.16, 0.17], eL: REST.eL, eR: REST.eR }));
        held(K, tDn, 'lean'); q(tDn + 0.3, { e: 'out', hL: [0.48, -0.1, -0.17], hR: [0.48, -0.1, 0.17], lean: 0.12 }); q(tDn + 0.42, { hL: [0.46, -0.08, -0.26], hR: [0.46, -0.08, 0.26], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 }); q(tDn + 0.95, { hL: HANG.hL, hR: HANG.hR, gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2, lean: 0, hd: lk(A, yA, up3(S, 0.6), 0) });
        const mel = mesh(new T.SphereGeometry(0.11, 12, 8), melM, true); fxG.add(mel); COL.thing('a melon', mel, 0.11); const sd = A[2] > -0.5 ? 1 : -1; melons.push({ mel, R: cast[nm], tDn, rest: [A[0] + Math.cos(yA) * 0.56 * k, 0.11, A[2] - Math.sin(yA) * 0.56 * k], roll: ROLL[nm] || [0.12, sd * 0.62] }); }
      else { q(tDnB + 0.6, { hL: HANG.hL, hR: HANG.hR }); }
      q(tOn + 0.2, { hd: lk(A, yA, up3(S, 1.0), 0), brow: 0.9, jaw: 0.4 }); q(tOn + 0.9, { jaw: 0 }); q(tUp + 1.2, { hd: lk(A, yA, up3(S, 1.2), 0) });
      /* in, arms out; and not one step more */
      const d0 = nm === 't4' ? -0.45 : nm === 't6' ? 0 : nm === 't2' ? 0.2 : i * 0.07, dIn = nm === 't4' ? 1.25 : tHalt - tIn - 0.1 + i * 0.07 - d0;      /* (who sets off when: the one with furthest to go first; the littlest before the one whose way passes its place) */
      go(K, k, tIn + d0, dIn, A, Hm, { gait: 'walk', hands: false, stride: 0.6, via: VIA2[nm] });
      mv(K, tIn + d0, 0.5, { hL: [0.34, 0.12, -0.3], hR: [0.34, 0.12, 0.3], eL: [-0.3, -1, -0.3], eR: [-0.3, -1, 0.3], brow: 0.9, jaw: 0.3 });      /* (arms out in front, elbows down: elbows out, they were in each other as they came in side by side) */
      q(tHalt + 0.12 + i * 0.03, Object.assign(stand(0, k, Hm, yH), { lean: -0.14, hL: [0.3, 0.3, -0.36], hR: [0.3, 0.3, 0.36], gL: 0.1, gR: 0.1, sL: 0.9, sR: 0.9, hd: lk(Hm, yH, cAt(-0.3, i % 2 ? 0.5 : -0.5, 0.75), 0), brow: 0.1, lid: [0, 0.05], jaw: 0.15 }));
      q(t08 + 0.3 + i * 0.1, { lean: 0, hL: HANG.hL, hR: HANG.hR, gL: 0.4, gR: 0.4, sL: 0.2, sR: 0.2, jaw: 0, lid: [0.12, 0.15] }); q(tClaw - 0.1, { hd: lk(Hm, yH, cAt(-0.3, -0.2, 0.95), 0), brow: 0.5 }); q(tClawL + 0.2, { hd: lk(Hm, yH, cAt(-0.3, 0.2, 0.95), 0) }); q(t09 + 0.4, { hd: lk(Hm, yH, up3(C, 1.15), 0), brow: 0.9 });
      /* the hug: hands on him, a head against whatever is nearest */
      const dG = nm === 't4' ? 0.9 : 0.75, tG = tAll + (nm === 't1' ? 0.8 : nm === 't4' ? 0.6 : nm === 't6' ? 0 : nm === 't2' ? 0.5 : i * 0.09);      /* (two of them have their places where Brak runs: they come when he has passed) */
      go(K, k, tG, dG, Hm, Gp, { gait: 'walk', hands: false, via: nm === 't4' ? hAt(-0.3, 1.15) : null });      /* (the middle one round behind his left elbow, not past it) */
      mv(K, tG, 0.5, nm === 't1' ? { hL: [0.12, 0.64, -0.44], hR: [0.32, 0.12, 0.3], brow: 0.9 } : big ? { hL: [0.32, 0.12, -0.4], hR: [0.32, 0.12, 0.4], brow: 0.9 } : { hL: [0.3, -0.2, -0.2], hR: [0.3, -0.2, 0.2], brow: 0.9 });      /* (the little ones' hands low: his elbows are where their arms would be) */
      q(tG + dG + 0.2, Object.assign(stand(0, k, Gp, yG), HUG[nm].key, { lean: 0, sp: [0, 0, 0], gL: 0, gR: 0, sL: 0.2, sR: 0.2, hd: lk(Gp, yG, up3(C, 1.38), 0), lid: [0.5, 0.5], brow: 0.9, jaw: 0.3 }));
      /* back, to see him go up */
      const tB = tLift - 1.45 + i * 0.04;      /* (they let go before he does: his arms need the room) */
      TG[nm] = [tG + dG - 0.75, tB]; if (HUG[nm].off) { held(K, tB - 0.32, 'hL', 'hR'); q(tB - 0.06, HUG[nm].off); }      /* (hands that lie on him: the keys take them well clear of him before they are let go, or the fingers swing in as they turn) */
      held(K, tB - 0.02, 'hL', 'hR', 'eL', 'eR', 'hd', 'lid', 'lean', 'sp'); go(K, k, tB, 0.95, Gp, Lp, { gait: 'walk', backward: true, hands: false }); q(tB + 0.5, { hL: HANG.hL, hR: HANG.hR, eL: REST.eL, eR: REST.eR, lid: [0.1, 0.15], lean: 0, sp: [0, 0, 0] });
      const pL = up3(Lp, 0.655 * k), ARMS = { hL: [0.12, 0.64, -0.44], hR: [0.12, 0.64, 0.44], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1] };
      q(tB + 1.15, Object.assign(stand(0, k, Lp, yL), { hd: lk(Lp, yL, up3(C, 2.2), 0), brow: 0.9, lid: [0.1, 0.15], jaw: 0.2 })); cheer(K, t10 + 1.0 + i * 0.06, 1.1, pL); q(t11 - 0.2, { hd: lk(Lp, yL, up3(C, 2.3), 0), brow: 0.3, jaw: 0 }); q(t12 + 0.5, { brow: 0.9, jaw: 0.3 });
      SHOUT.forEach((ts, j) => { const d = (i % 3) * 0.03; held(K, ts - 0.2 + d, 'p', 'hL', 'hR', 'eL', 'eR', 'jaw'); q(ts - 0.06 + d, { p: up3(pL, -0.05 * k), jaw: 0.3 }); q(ts + 0.12 + d, Object.assign({ e: 'out', p: up3(pL, 0.07 * k), jaw: 0.9 }, ARMS)); q(ts + 0.5 + d, { p: pL, jaw: 0.25 }); });
      cheer(K, SHOUT[2] + 0.75 + i * 0.05, 2.2, pL, ARMS); q(TT + 0.5, { brow: 0.9 }); });

    /* ---- Nana: last, at a walk; "Did you scream?"; "That's my boy."; and first to him ---- */
    const kN = 0.9, N0 = [-13.8, 0, -0.9], N1 = [-0.896, 0, -0.334], NG = hAt(0.38, 0.26), NL = cAt(-1.5, 0.35), yN1 = faceTo(N1, S), pN = up3(N1, 0.655 * kN);
    const KN = [Object.assign(stand(0, kN, N0, 0), { e: 'hold', show: 0, brow: 0.5, lid: [0.2, 0.25], tl: [0.4, 0.15, 0.3] })], n = (tt, o) => KN.push(Object.assign({ e: 'io' }, o, { t: tt })), hn = (tt, dur, o) => mv(KN, tt, dur, o);
    n(tRun + 1.28, { show: 0 }); n(tRun + 1.3, { e: 'hold', show: 1 }); go(KN, kN, tRun + 1.3, tN - tRun - 1.5, N0, N1, { gait: 'walk', wide: 0.068, via: [-3.0, 0, -1.15], hz: 0.22, swing: 0.06 });      /* (she starts behind the last of the runners, so that none of them runs through her; her way bends north of Brak and his foot on the helm; her hands near her) */
    n(tN + 0.1, Object.assign(stand(0, kN, N1, yN1, { wide: 0.068 }), HIP, { hd: lookHd(pN, yN1, kN, up3(S, 0.75), 0), brow: 0.2, lid: [0.3, 0.3] })); hn(t04 - 0.1, 0.3, { hd: lookHd(pN, yN1, kN, up3(S, 0.75), 0.05, 0.2), brow: 0.8, lean: 0.12 });
    hn(t05 + 0.3, 0.4, { brow: 0.3, lid: [0.4, 0.5], lean: 0.04 }); hn(t06 + 0.2, 0.3, { hd: lookHd(pN, yN1, kN, up3(S, 0.75), 0.2, 0), brow: 0.7, lid: [0.5, 0.6] }); hn(t06 + 0.75, 0.3, { hd: lookHd(pN, yN1, kN, up3(S, 0.75), 0, 0) });
    hn(tUp + 0.7, 0.9, { hd: lookHd(pN, yN1, kN, up3(C, 1.15), 0), yaw: faceTo(N1, C), brow: 0.6 }); hn(tIn + 0.3, 0.5, Object.assign({ hL: [0.3, 0.1, -0.3], hR: [0.3, 0.1, 0.3], eL: [-0.2, -0.5, -1], eR: [-0.2, -0.5, 1], gL: REST.gL, gR: REST.gR, brow: 0.95, lean: 0.1 }));
    hn(tHalt + 0.05, 0.25, { lean: -0.08, hL: [0.26, 0.2, -0.3], hR: [0.26, 0.2, 0.3], brow: 0.3, lid: [0.1, 0.15] }); hn(t07 + 0.6, 0.5, Object.assign({ lean: 0, brow: 0.5 }, HIP)); hn(t09, 0.4, { brow: 0.9, lid: [0.4, 0.5], hL: Sp('r', 0.16, 0.2, -0.08), hR: Sp('r', 0.16, 0.2, 0.08), eL: [-0.3, -0.8, -0.6], eR: [-0.3, -0.8, 0.6], gL: 0.5, gR: 0.5 });      /* (her hands together: held out, they were at his chest) */
    { const yIn = faceTo(N1, NG), st = stand(0, kN, N1, yIn, { wide: 0.068 }); held(KN, tHug - 0.1, 'yaw', 'fL', 'fR', 'hd'); n(tHug + 0.18, { yaw: yIn, fL: st.fL, fR: st.fR, hd: lookHd(pN, yIn, kN, up3(C, 1.2), 0) }); }      /* (she turns to the way she will walk: a walk faces along its path from its first frame) */
    go(KN, kN, tHug + 0.2, 0.55, N1, NG, { gait: 'walk', wide: 0.068, hands: false });
    /* her arms come up, and over his shoulders; her hands flat on his back (update); she stands a little to his left, so that their heads pass */
    mv(KN, tHug + 0.05, 0.25, { hL: Wd(...hAt(0.33, -0.25, 1.24)), hR: Wd(...hAt(0.33, 0.33, 1.22)), eL: [0, 0.5, -1], eR: [0, 0.5, 1], gL: 0.15, gR: 0.15 });      /* (up first, in front of him) */
    mv(KN, tHug + 0.3, 0.32, { hL: Wd(...hAt(0.1, -0.25, 1.21)), hR: Wd(...hAt(0.1, 0.28, 1.2)) });      /* (and over his shoulders, outside his head) */
    n(tHug + 0.95, Object.assign(stand(0, kN, NG, HUGT, { wide: 0.068 }), { lean: 0, sp: [0, 0, 0], hL: Wd(...hAt(-0.14, -0.2, 1.2)), hR: Wd(...hAt(-0.14, 0.2, 1.2)), eL: [0, 0.5, -1], eR: [0, 0.5, 1], gL: 0.15, gR: 0.15, sL: 0.2, sR: 0.2, hd: [0.1, 0, 0], lid: [1, 0.6], brow: 0.9 }));
    n(tHug + 1.2, { hL: Wd(...hAt(-0.114, -0.174, 1.155)), hR: Wd(...hAt(-0.114, 0.174, 1.155)) });      /* (level over each shoulder to behind it; and there her hands turn down: update) */
    held(KN, tLift - 1.05, 'gL', 'gR', 'sL', 'sR'); mv(KN, tLift - 1.05, 0.15, { hL: Wd(...hAt(-0.14, -0.2, 1.2)), hR: Wd(...hAt(-0.14, 0.2, 1.2)), lid: [0.3, 0.5] });      /* and off him, the way they came: up behind his shoulders, */
    n(tLift - 0.75, { hL: Wd(...hAt(0.1, -0.25, 1.21)), hR: Wd(...hAt(0.1, 0.25, 1.21)), eL: [-0.3, 0.2, -1], eR: [-0.3, 0.2, 1] });      /* forward over them, */
    held(KN, tLift - 0.78, 'hd', 'lid', 'lean', 'sp'); go(KN, kN, tLift - 0.75, 1.1, NG, NL, { gait: 'walk', wide: 0.068, backward: true, hands: false }); n(tLift - 0.55, { hL: Wd(...hAt(0.36, -0.27, 1.2)), hR: Wd(...hAt(0.36, 0.5, 1.2)), eL: [-0.4, -0.4, -1], eR: [-0.4, -0.4, 1] }); n(tLift - 0.2, { hL: [0.2, -0.1, -0.42], hR: [0.2, -0.1, 0.42], eL: [-0.2, -0.5, -1], eR: [-0.2, -0.5, 1] });      /* (her hands come straight back, each on its own side of his head; and open) */
    n(tLift + 0.8, Object.assign(stand(0, kN, NL, faceTo(NL, C), { wide: 0.068 }), { hd: lookHd(up3(NL, 0.59), faceTo(NL, C), kN, up3(C, 2.3), 0), brow: 0.9, lid: [0.3, 0.5], hL: Sp('r', 0.16, 0.2, -0.08), hR: Sp('r', 0.16, 0.2, 0.08), eL: [-0.3, -0.8, -0.6], eR: [-0.3, -0.8, 0.6], gL: 0.5, gR: 0.5 }));      /* her hands together */
    SHOUT.forEach((ts) => { hn(ts - 0.1, 0.2, { hL: [0.14, 0.6, -0.36], hR: [0.14, 0.6, 0.36], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], jaw: 0.8 }); n(ts + 0.5, { jaw: 0.2 }); }); n(TT + 0.5, { brow: 0.9 });

    /* ---- Pip: on all fours with the rest; then past Brak, up Manny's arm, and on to his head, where she stays ---- */
    const kP = 0.5, PA0 = [-13.4, 0, 0.9], PA = [-2.2, 0, 0.85], HND = at(0.1, 0.37), RIDE = [-0.02, 0.375, 0], yPA = faceTo(PA, S);
    const SEAT = { ride: 1, rp: RIDE, ryaw: 0, lean: 0.1, roll: 0, sp: [0.2, 0, 0], fL: Sp('r', 0.05, -0.33, -0.31), fR: Sp('r', 0.05, -0.33, 0.31), fwL: 0, fwR: 0, fpL: 0.6, fpR: 0.6, kL: [0.4, 0.3, -1], kR: [0.4, 0.3, 1],
      hL: Sp('r', 0.24, -0.1, -0.15), hR: Sp('r', 0.24, -0.1, 0.15), eL: [-0.3, -0.5, -1], eR: [-0.3, -0.5, 1], gL: 0.5, gR: 0.5, hd: [0, 0, 0], tl: [0.7, 0.1, 0.4] };
    const KP = [onFours(0, kP, PA0, 0, { set: { e: 'hold', show: 0, ride: 0, rp: RIDE, ryaw: 0, free: 0, brow: 0.6, lid: [0.1, 0.15], jaw: 0 } })], p = (tt, o) => KP.push(Object.assign({ e: 'io' }, o, { t: tt })), hp = (tt, dur, o) => mv(KP, tt, dur, o);
    p(tRun - 0.52, { show: 0 }); p(tRun - 0.5, { e: 'hold', show: 1 }); for (const q of gallop(kP, tRun - 0.5, tStop - tRun + 0.75, lineTo(PA0, PA))) KP.push(q);
    p(tStop + 0.55, Object.assign(stand(0, kP, PA, yPA), { hd: [-0.3, 0.3, 0], brow: 0.7 })); hp(tSee + 0.3, 0.3, { hd: lookHd(up3(PA, 0.33), yPA, kP, up3(S, 0.6), 0), brow: 0.95, lid: [0, 0.05], jaw: 0.4 });
    /* she is off: four bounds, the last one on to his hand; up his arm; and round on to the top of his head, facing the way he faces */
    held(KP, tPip - 0.05, 'p', 'yaw', 'lean', 'sp', 'fL', 'fR', 'hL', 'hR', 'fwL', 'fwR', 'hd'); p(tPip, Object.assign(onFours(0, kP, PA, faceTo(PA, HND)), { jaw: 0.3, brow: 0.9, free: 0 }));
    { const PE = [HND[0] - 0.25, 0, HND[2] + 0.06], PV = [-1.2, 0, 1.3]; for (const q of gallop(kP, tPip + 0.05, 0.8, pathOf((u) => [0, 1, 2].map((j) => (1 - u) * (1 - u) * PA[j] + 2 * u * (1 - u) * PV[j] + u * u * PE[j])))) KP.push(q); }      /* (round the south of the helm: the straight way went through its horn) */
    const yUp = faceTo(HND, [S[0] + 0.25, 0, S[2]]); p(tPip + 0.86, { e: 'hold', free: 1 });
    p(tPip + 1.0, { e: 'lin', p: [HND[0] - 0.02, 0.2, HND[2] + 0.02], yaw: yUp, lean: 0.75, sp: [0.4, 0, 0], hL: Sp('r', 0.34, -0.14, -0.1), hR: Sp('r', 0.36, -0.1, 0.1), fL: Sp('r', -0.2, -0.36, -0.1), fR: Sp('r', -0.14, -0.38, 0.1), fwL: 0, fwR: 0, hd: [-0.5, 0, 0] });
    p(tPip + 1.14, { e: 'lin', p: [S[0] - 0.04, 0.78, S[2] + 0.4], lean: 0.5, hL: Sp('r', 0.36, -0.1, -0.1), hR: Sp('r', 0.34, -0.14, 0.1), fL: Sp('r', -0.14, -0.38, -0.1), fR: Sp('r', -0.2, -0.36, 0.1) });
    p(tPip + 1.3, { e: 'lin', p: [S[0] + 0.11, 1.42, S[2] + 0.3], yaw: yUp + 0.6, lean: 0.2, ride: 0 }); p(tPip + 1.44, { e: 'lin', p: [S[0] + 0.21, 1.36, S[2] + 0.13], ride: 0 });      /* (from his hand she springs: up past his shoulder, over, and down on to the top of his head. Climbing his arm, her head went into his whichever way she went) */
    p(tOn, Object.assign({ e: 'out', yaw: yW }, SEAT)); p(tOn + 0.01, { e: 'hold', free: 0 });
    hp(t03 - 0.1, 0.22, { hL: [0.1, 0.62, -0.42], hR: [0.1, 0.62, 0.42], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], gL: 0.1, gR: 0.1, sL: 0.9, sR: 0.9, hd: [-0.3, 0, 0], brow: 0.95, lean: -0.05 });      /* "Ten out of ten!" */
    hp(t03 + vd('7.03') + 0.15, 0.4, { hL: SEAT.hL, hR: SEAT.hR, eL: SEAT.eL, eR: SEAT.eR, gL: 0.5, gR: 0.5, sL: 0.1, sR: 0.1, hd: [0.1, -0.5, 0], lean: 0.1, brow: 0.6 }); hp(t06 + 0.6, 0.4, { hd: [0.2, 0.5, 0] });
    hp(tUp + 0.2, 0.3, { lean: 0.3, hL: Sp('r', 0.26, -0.2, -0.17), hR: Sp('r', 0.26, -0.2, 0.17), gL: 0.9, gR: 0.9, hd: [-0.2, 0, 0], brow: 0.9, lid: [0, 0.05] }); hp(tC, 0.4, { lean: 0.1, hd: [0, 0, 0], brow: 0.6, lid: [0.1, 0.15] });      /* (hold on) */
    hp(tHalt + 0.3, 0.4, { hd: [0.2, 0.6, 0], brow: 0.3 }); hp(t07 - 0.3, 0.35, { lean: 0.95, sp: [0.5, 0, 0], hd: [0.2, 0, 0], brow: -0.2, rp: [0.03, 0.365, 0] }); hp(t07 + 0.85, 0.25, { hR: Sp('r', 0.42, -0.2, 0.3), eR: [-0.2, -0.6, 1], gR: 0.9, hd: [0.3, -0.4, 0] });      /* over his brow, upside down to him: "Manny." And a finger: "Claws." */
    hp(t08 + 0.2, 0.5, { lean: 0.3, sp: [0.2, 0, 0], hR: SEAT.hR, eR: SEAT.eR, gR: 0.5, hL: SEAT.hL, eL: SEAT.eL, gL: 0.5, hd: [0.5, -0.5, 0], brow: 0.6, rp: RIDE }); hp(tClawL + 0.3, 0.3, { hd: [0.5, 0.5, 0] }); hp(t09 + 0.4, 0.4, { hd: [0, 0, 0], lean: 0.1, brow: 0.95 });
    hp(tHug + 1.3, 0.5, { lean: 0.8, sp: [0.5, 0, 0], hL: Sp('r', 0.3, -0.26, -0.24), hR: Sp('r', 0.3, -0.26, 0.24), hd: [0.3, 0.6, 0.2], lid: [1, 0.5] });      /* round his head */
    hp(tLift, 0.4, { lean: 0.25, sp: [0.2, 0, 0], hL: Sp('r', 0.26, -0.2, -0.17), hR: Sp('r', 0.26, -0.2, 0.17), gL: 0.9, gR: 0.9, hd: [-0.1, 0, 0], lid: [0, 0.05], brow: 0.95 }); hp(t10 + 0.5, 0.4, { lid: [0.15, 0.3], hd: [0.2, 0.3, 0] });
    SHOUT.forEach((ts, j) => { if (j < 2) return; hp(ts + 0.1, 0.25, { hL: [0.1, 0.62, -0.42], hR: [0.1, 0.62, 0.42], eL: [0.3, -0.3, -1], eR: [0.3, -0.3, 1], gL: 0.1, gR: 0.1, lean: 0, hd: [-0.3, 0, 0] }); }); p(TT + 0.5, { brow: 0.95 });

    /* ---- Brak's melon; and what is heard ---- */
    { const mel = mesh(new T.SphereGeometry(0.11, 12, 8), melM, true); fxG.add(mel); COL.thing('a melon', mel, 0.11); melons.push({ mel, R: Bk, tDn: tDnB, rest: [B1[0] - 0.15, 0.11, B1[2] + 0.6], roll: [-0.15, 0.05] }); }      /* (down at his side, clear of everybody's way in; it was in front of him, where two of them now come past) */
    for (const o of melons) { cue(o.tDn + 0.6, (k, a) => k.thud(a, 0.5)); cue(o.tDn + 0.75, (k, a) => k.pat(a)); }
    cue(1.2, (k, a) => { k.bell(a, 293.66, 6, 0.045); k.bell(a + 1.6, 440, 6, 0.04); k.bell(a + 3.2, 369.99, 6, 0.04); k.bass(a, 73.42, 9, 0.07); }); cue(5.1, (k, a) => { k.shimmer(a); k.bell(a + 0.3, 880, 4, 0.035); k.bell(a + 0.9, 1174.66, 4, 0.03); });
    cue(2.9, (k, a) => k.snore(a, 0.5)); cue(5.6, (k, a) => k.snore(a, 0.45)); cue(8.3, (k, a) => k.snore(a, 0.5));
    cue(tWake - 0.5, (k, a) => k.hoots(a, 8, 0.25, 2.2)); cue(tWake + 1.2, (k, a) => k.hoots(a, 12, 0.45, 2.4)); cue(tRun, (k, a) => k.hoots(a, 16, 0.8, 2.6)); cue(tRun + 2.4, (k, a) => k.hoots(a, 10, 0.6, 1.6));
    for (let i = 0; i < 14; i++) cue(tRun + 0.2 + i * 0.3, (k, a) => { k.step(a, 0.3 + i * 0.035); k.step(a + 0.13, 0.25 + i * 0.03); });
    cue(tStop, (k, a) => k.skid(a, 0.5)); cue(t02 - 0.08, (k, a) => k.knock(a, 0.7)); cue(tPip + 0.1, (k, a) => { for (let i = 0; i < 7; i++) k.pat(a + i * 0.12); }); cue(tOn, (k, a) => { k.pat(a); k.ook(a + 0.05, 760, 0.5); });
    for (let i = 0; i < 6; i++) cue(tN - 2.6 + i * 0.5, (k, a) => k.step(a, 0.16)); cue(tUp + 0.3, (k, a) => k.rustle(a, 0.5)); cue(tUp + 1.9, (k, a) => k.step(a, 0.2)); cue(tUp + 2.3, (k, a) => k.step(a, 0.2));
    for (let i = 0; i < 6; i++) cue(tIn + 0.15 + i * 0.12, (k, a) => k.step(a, 0.25)); cue(tHalt, (k, a) => { k.skid(a, 0.6); k.sting(a + 0.05); });
    for (let i = 0; i < 5; i++) cue(tClaw + i * 0.3 + 0.04, (k, a) => { k.shing(a, 1.5 - i * 0.12, 0.35); k.ting(a + 0.1); }); for (let i = 0; i < 5; i++) cue(tClawL + i * 0.1 + 0.03, (k, a) => k.shing(a, 1.6 - i * 0.1, 0.28));
    cue(t09 - 0.1, (k, a) => { k.shimmer(a); k.bell(a, 587.33, 4, 0.05); }); cue(tHug + 0.8, (k, a) => k.rustle(a, 0.5)); cue(tAll + 0.5, (k, a) => { k.rustle(a, 0.9); k.hoots(a, 10, 0.5, 1.4); k.laugh(a + 0.5, 5, 0.5, 420); });
    cue(tAll + 0.9, (k, a) => { for (const [d, f] of [[0, 293.66], [0.5, 369.99], [1.0, 440], [1.6, 587.33]]) k.mar(a + d, f, 0.1); k.bass(a, 146.83, 6, 0.1); });
    cue(tLift + 0.35, (k, a) => k.whoosh(a, 0.7)); cue(t10 + 1.2, (k, a) => k.hoots(a, 14, 0.6, 1.2));
    TOSS.forEach(({ R, F }) => cue(R + F, (k, a) => k.pat(a)));      /* (caught) */
    SHOUT.forEach((ts, j) => cue(ts, (k, a) => { k.drum(a, 0.9); k.whoosh(a + 0.05, 0.4); k.mar(a, [293.66, 369.99, 440][j], 0.12); k.mar(a, [440, 554.37, 587.33][j], 0.1); }));
    cue(SHOUT[2] + 0.8, (k, a) => { k.hoots(a, 22, 0.8, 2.6); k.laugh(a + 0.4, 6, 0.5, 380); for (const [d, f] of [[0, 587.33], [0.35, 739.99], [0.7, 880], [1.3, 1174.66]]) k.bell(a + d, f, 5, 0.05); k.bass(a, 73.42, 7, 0.12); });

    const _a = new V3(), _b = new V3(), CLAW = (x, i, e) => { const c = Mn.hands[x].claws[i], s = Mn.hands[x].s; c.piv.scale.setScalar(e > 0.02 ? lerp(0.3, 1, e) : 1e-4); c.h.rotation.x = -s * (1 - e) * 0.6; };
    /* layOn(R, x, Tg, bone, P, fw, nrm, w, off, pole): R's hand x flat on Tg, wherever Tg is: P (the point under the middle of the palm), fw (the fingers' way), nrm (the surface's outward normal) and pole (the elbow's way)
       are in the frame of that bone of Tg, as tools/skin.py gives them; off: how far off the surface the palm is. yMax: the hand goes no higher than that (the world). Fingers flat (g 0) in the keys, or they curl into what the palm is on. */
    const layOn = (R, x, Tg, bone, P, fw, nrm, w, off = 0.004, pole, yMax) => { if (w <= 0) return; const mw = Tg.b[bone].matrixWorld; hv1.set(P[0], P[1], P[2]).applyMatrix4(mw).multiplyScalar(Tg.k); if (yMax !== undefined && hv1.y > yMax) hv1.y = yMax; hv3.set(nrm[0], nrm[1], nrm[2]).transformDirection(mw);
      hv2.set(fw[0], fw[1], fw[2]).transformDirection(mw); hv2.addScaledVector(hv3, -hv2.dot(hv3)).normalize(); LAYV[2] = PALM + off; palmAt(R, x, hv1, hv2, hv3, w, LAYV, pole ? hv5.set(pole[0], pole[1], pole[2]).transformDirection(mw) : undefined); 
      const H = R.hands[x]; for (const f of H.f) { f.p0.rotation.x = lerp(f.p0.rotation.x, 0, w); f.p1.rotation.x = lerp(f.p1.rotation.x, 0, w); } H.t0.rotation.x = lerp(H.t0.rotation.x, -H.s * 0.12, w); H.t1.rotation.x = lerp(H.t1.rotation.x, 0, w); };      /* (fingers straight, thumb off the surface) */
    C7.layOn = layOn;      /* (chapter 7's other sequences lay hands too) */
    const A1 = -68, A2 = 62, ACH = azOf(-0.75, -0.66);      /* A1: from the south-west, towards the sunrise · A2: from the sun's side, their faces lit · ACH: the last picture: straight into the sun, from beyond the shoot */
    sequence({ id: 'dawn', dur: TT, place: 'ring', look: 'dawnRing', chapter: 'Home', chapterN: 7, hard: true, cast: Object.assign({ manny: KM, grim: KG, brak: KB, nana: KN, pip: KP }, KT), fxG, rides: { pip: 'head' },
      cam(shot) {
        shot([{ t: 0, tg: [-0.6, 0.75, 0], az: A1 - 6, el: 5, d: 13.5, fov: 36, sh: [0, 1, 0, 12] }, { t: 5.0, tg: [-0.4, 0.7, 0], az: A1, el: 4, d: 10.5, e: 'lin' }]);      /* the Ring, the morning after: gold in every joint of the floor, and two heaps in the middle of it */
        shot([{ t: 5.0, tg: [SH0[0], 0.06, SH0[2]], az: ACH + 34, el: 9, d: 0.95, floor: 0.04, sh: [SH0[0], 0.5, SH0[2], 3] }, { t: 8.1, tg: [SH0[0], 0.07, SH0[2]], az: ACH + 22, el: 7, d: 0.72, floor: 0.04, e: 'lin' }]);      /* between two stones */
        shot([{ t: 8.1, tg: at(0.1, 0.05, 0.62), az: -52, el: 3, d: 2.7, sh: [0, 1, 0, 5] }, { t: tRun, tg: at(0.1, 0.05, 0.64), az: -58, el: 3, d: 2.35, e: 'lin' }]);      /* him */
        shot([{ t: tRun, tg: [-4.5, 1.0, 0], az: 76, el: 3, d: 9.5, fov: 40, fr: 1, sh: [-4, 1, 0, 12] }, { t: tStop + 0.1, tg: [-2.6, 1.0, 0], az: 70, el: 4, d: 7.2, fov: 40, fr: 1, e: 'lin' }]);      /* over the armour: here they come */
        shot([{ t: tStop + 0.1, tg: up3(B1, 1.22), az: 96, el: -6, d: 2.5, sh: [-1.7, 1, 0.2, 5] }, { t: tSee + 0.25, tg: up3(B1, 1.22), az: 92, el: -6, d: 2.3, e: 'lin' }]);      /* Brak */
        shot([{ t: tSee + 0.25, tg: [-0.45, 0.4, 0], az: -36, el: 9, d: 3.3, sh: [-0.5, 1, 0, 6] }, { t: tLow + 0.35, tg: [-0.4, 0.42, 0], az: -32, el: 9, d: 3.05, e: 'lin' }]);      /* what he sees: the helm, the heap, and Manny against it */
        shot([{ t: tLow + 0.35, tg: [-1.3, 0.5, 0.25], az: 68, el: 5, d: 2.0, sh: [-1.7, 1, 0.2, 6] }, { t: t02 - 0.02, tg: [-1.32, 0.52, 0.25], az: 66, el: 5, d: 1.95, e: 'lin' }, { t: t02 + 0.8, tg: [-1.52, 0.84, 0.2], az: 54, el: 3, d: 3.5, e: 'io' }, { t: tPip + 0.25, tg: [-1.52, 0.84, 0.2], az: 50, el: 3, d: 3.4, e: 'lin' }]);      /* the helm, close and low, and a foot comes down on the crown of it; then back and up to whose foot it is: "We'll say I helped." (It used to be one shot from further off, with the helm cut by the bottom of the picture) */
        shot([{ t: tPip + 0.25, tg: at(0.5, 0.25, 0.5), az: -14, el: 6, d: 3.4, sh: [0, 1, 0, 5] }, { t: tOn + 0.1, tg: at(0.12, 0.1, 0.78), az: -24, el: 4, d: 2.5, e: 'io' }, { t: tN + 0.1, tg: at(0.1, 0.05, 0.86), az: -28, el: 4, d: 2.2, e: 'lin' }]);      /* Pip: across, up his arm, and on */
        shot([{ t: tN + 0.1, tg: [-0.35, 0.82, -0.25], az: 4, el: 3, d: 2.9, sh: [-0.3, 1, -0.2, 5] }, { t: tUp + 0.2, tg: [-0.35, 0.82, -0.25], az: -2, el: 3, d: 2.7, e: 'lin' }]);      /* Nana and him */
        shot([{ t: tUp + 0.2, tg: [-0.9, 0.95, -0.5], az: -30, el: 9, d: 6.4, sh: [-0.8, 1, -0.5, 7] }, { t: tHalt + 0.5, tg: [-0.9, 0.95, -0.6], az: -24, el: 9, d: 5.8, e: 'lin' }]);      /* up, and to them; and they to him; and stop */
        shot([{ t: tHalt + 0.5, tg: cAt(-0.02, 0, 1.36), az: -78, el: 14, d: 2.05, sh: [C[0], 1, C[2], 4] }, { t: tShut + 0.2, tg: cAt(-0.02, 0, 1.34), az: -74, el: 13, d: 1.9, e: 'lin' }, { t: tClaw - 0.3, tg: cAt(-0.02, 0, 1.3), az: -72, el: 12, d: 1.75, e: 'lin' }]);      /* Pip, over his brow; and he shuts his eyes */
        shot([{ t: tClaw - 0.3, on: 'manny', bone: 'handR', oy: -0.12, fw: 1, tg: cAt(-0.3, -0.2, 0.9), az: -152, el: 4, d: 0.74, sh: [C[0], 1, C[2], 3] }, { t: tClawL - 0.25, tg: cAt(-0.3, -0.2, 0.9), az: -146, el: 4, d: 0.68, e: 'lin' }]);      /* one by one */
        shot([{ t: tClawL - 0.25, tg: cAt(-0.12, 0, 1.47), az: -101, el: -7, d: 0.98, fov: 64, sh: [C[0], 1, C[2], 4] }, { t: tHug + 0.2, tg: cAt(-0.12, 0, 1.47), az: -99, el: -7, d: 0.93, fov: 64, e: 'lin' }]);      /* "There." */
        shot([{ t: tHug + 0.2, tg: cAt(-0.2, 0.05, 0.9), az: -20, el: 14, d: 4.6, sh: [C[0], 1, C[2], 6] }, { t: tLift + 0.1, tg: cAt(-0.2, 0, 0.9), az: -32, el: 18, d: 4.0, e: 'lin' }]);      /* the hug */
        shot([{ t: tLift + 0.1, tg: cAt(0.1, 0, 1.5), az: -62, el: -10, d: 5.2, floor: 0.2, sh: [C[0], 1, C[2], 7] }, { t: t11 - 0.25, tg: cAt(0.1, 0, 1.62), az: -56, el: -10, d: 4.9, floor: 0.2, e: 'lin' }]);      /* up he goes */
        shot([{ t: t11 - 0.25, tg: up3(UP, 0.46), az: -76, el: -8, d: 1.9, sh: [C[0], 1.5, C[2], 4] }, { t: t12 - 0.1, tg: up3(UP, 0.46), az: -72, el: -8, d: 1.8, e: 'lin' }]);      /* "Manther." */
        shot([{ t: t12 - 0.1, tg: [B3[0] - 0.1, 1.5, B3[2]], az: -58, el: -4, d: 2.4, sh: [C[0], 1.5, C[2], 4] }, { t: t13 - 0.1, tg: [B3[0] - 0.1, 1.5, B3[2]], az: -54, el: -4, d: 2.3, e: 'lin' }]);      /* "Manther!" */
        shot([{ t: t13 - 0.1, tg: cAt(-0.8, 0, 2.15), az: A2 + 10, el: -1, d: 7.9, sh: [C[0] - 0.6, 1.2, C[2], 7] }, { t: SHOUT[2] - 0.15, tg: cAt(-0.8, 0, 2.15), az: A2 + 5, el: -1, d: 7.6, e: 'lin' }]);      /* all of them, the sun on their faces. Far enough back, and looking up enough, that he and Pip on his shoulder are whole at the top of a toss (Pip's head is 3.8 m up then: at el 2, d 7.0 the top of the picture cut it off); and from far enough round that they go up against the sky and not against the pillar */
        shot([{ t: SHOUT[2] - 0.15, tg: [-1.5, 1.1, -1.8], az: ACH + 3, el: -11.3, d: 4.94, fov: 44, floor: 0.07, fr: 1, sh: [C[0] - 1, 1, C[2], 9] }, { t: TT, tg: [-1.5, 1.2, -1.8], az: ACH + 3, el: -12.4, d: 4.96, fov: 44, floor: 0.07, fr: 1, e: 'out' }]);      /* and from beyond the shoot: the third cheer, into the sun */
      },
      lines: [[t01, '7.01'], [t02, '7.02'], [t03, '7.03'], [t04, '7.04'], [t05, '7.05'], [t06, '7.06'], [t07, '7.07'], [t08, '7.08'], [t09, '7.09', SP], [t10, '7.10'], [t11, '7.11'], [t12, '7.12'], [t13, '7.13']],
      cues,
      bed: (tl) => ({ wind: 0.3, drone: 0.5 * (1 - sstep(tWake, tRun, tl)) + 0.35 * sstep(SHOUT[2], TT, tl), air: 0.25 }),
      update(tl, amb, fx, camera) {
        C7.setRing(2.6 - 1.2 * sstep(tRun, tLift, tl), amb); E6.heap(); fx.fade = Math.max(1 - sstep(0.2, 2.2, tl), sstep(TT - 1.5, TT - 0.1, tl)); band(1.4 * sstep(t09 - 0.4, t09, tl) * (1 - sstep(t09 + 1.0, t09 + 2.2, tl)));
        shoot.scale.setScalar(0.8 + 0.2 * sstep(5, 8.2, tl));
        /* the hug: her hands on his back, his on hers; the troop's on whoever each is next to */
        if (tl > tHug && tl < tLift + 0.2) { const wN = sstep(tHug + 0.95, tHug + 1.2, tl) * (1 - sstep(tLift - 1.05, tLift - 0.9, tl)), wM = sstep(tHug + 1.1, tHug + 1.34, tl) * (1 - sstep(tLift - 0.86, tLift - 0.74, tl));
          /* her wrists over his shoulders, between his neck and the caps of his arms, elbows out; her hands hang behind them, a finger off his back */
          for (const [x, s] of [['L', 1], ['R', -1]]) layOn(Nn, x, Mn, 'chest', [-0.10, 0.16, s * 0.15], [-0.2, -0.958, -s * 0.2], [-0.9, 0.1, s * 0.42], wN, 0.004, [0, 0.5, s]);
          /* his hands on her back, across it, one above the other: the right one (it has further to go) on top */
          layOn(Mn, 'R', Nn, 'spine', [-0.107, 0.15, 0], [0, 0, 1], [-0.99, -0.13, 0], wM); layOn(Mn, 'L', Nn, 'spine', [-0.079, -0.01, 0.035], [0, 0, -1], [-0.975, -0.02, 0.21], wM);
          for (const nm of Object.keys(HUG)) { const [tG, tB] = TG[nm], w = sstep(tG + 0.62, tG + 0.95, tl) * (1 - sstep(tB - 0.25, tB, tl)); if (w > 0) for (const [x, Tg, bone, P, fw, nrm] of HUG[nm].lay) layOn(cast[nm], x, Tg, bone, P, fw, nrm, w); } }
        /* Brak has him by the waist: a palm under either side of his ribs, where they widen, fingers to his front, wherever his waist is; not while he is in the air */
        if (tl > tLift - 0.3) { const wB = sstep(tLift - 0.28, tLift + 0.05, tl), up = Mn.b.pelvis.matrixWorld.elements[13] * Mn.k - UP[1], open = 0.13 * sat((up - 0.03) / 0.07);
          /* (at each cheer he is thrown up out of them: they stay as high as Brak can reach, apart by more than his hips are wide, and close on his waist as it comes back down between them) */
          if (wB > 0) for (const [x, s] of [['R', 1], ['L', -1]]) layOn(Bk, x, Mn, 'pelvis', [0, 0.2, s * (0.129 + open)], [0.99, -0.0445, s * 0.089], [-0.1, -0.445, s * 0.89], wB, 0.016, [-0.5, -0.2, s], UP[1] + 0.22); }
        /* the claws go in one at a time: the little finger first, the thumb last, on his right hand; then the left, all in a breath */
        if (tl > tClaw - 0.1 && tl < tClaw + 1.56) for (let i = 0; i < 5; i++) { const j = i === 4 ? 4 : 3 - i; CLAW('R', j, 1 - sstep(tClaw + i * 0.3, tClaw + i * 0.3 + 0.2, tl)); }
        if (tl > tClawL - 0.1 && tl < tClawL + 0.63) for (let i = 0; i < 5; i++) { const j = i === 4 ? 4 : 3 - i; CLAW('L', j, 1 - sstep(tClawL + i * 0.1, tClawL + i * 0.1 + 0.16, tl)); }
        for (const o of melons) { const tRel = o.tDn + 0.3, u = sat((tl - tRel) / 0.3);
          if (u <= 0) { hold2(o.mel, o.R, 0.11); if (!o.h0) o.h0 = new V3(); o.h0.copy(o.mel.position); }      /* (where it was last held: kept every frame, so that a jump in time to just after it is let go does not bring it from nowhere) */
          else { hold2(o.mel, o.R, 0.11, { ease: 1 - sat((tl - tRel) / 0.15) }); if (!o.h0) o.h0 = new V3(o.rest[0], 0.8, o.rest[2]); const r2 = EASE.out(sat((tl - tRel - 0.3) / 0.9)); o.mel.position.set(lerp(o.h0.x, o.rest[0], u) + o.roll[0] * r2, lerp(o.h0.y, o.rest[1], u * u) + 0.05 * Math.abs(Math.sin(r2 * 6)) * (1 - r2), lerp(o.h0.z, o.rest[2], u) + o.roll[1] * r2); o.mel.rotation.set(r2 * 4 * o.roll[1], 0, -r2 * 4 * o.roll[0]); }
          o.mel.visible = o.R.skin.visible && o.R.num('show', tl, 0, 1) > 0.5; } },
    });
  }
  buildChapter7b(ctx);
}
