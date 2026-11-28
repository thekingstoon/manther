/* ------------------------------------------------------------------ chapter 6: Grimhorn.
   Sequence `giant` (beats 25 to 30) is the one-minute film, shot for shot, with room made for the lines. Its parts come from grimStory() (79a-chapter6-old.js) on that film's own story clock, and are given their times here.
   What is new in it: the lines, and what is done while they are said (the pauses); the giant after the cut (he turns his back and goes to the middle of the Ring; the roar turns him round); and the end (6.15, 6.16). */
function buildChapter6(ctx) {
  const { ring, PL, cast } = ctx, Mn = cast.manny, Gr = cast.grim, SP = { fx: 'spirit' }, vd = voxDur;
  const groupR = (...th) => { const g = new T.Group(); if (th.length) g.add(...th); PL.ring.add(g); g.visible = false; return g; };
  const band = (more = 0) => { const g = Mn.mats.gold; g.emissive.setHex(0xff9a2a); g.emissiveIntensity = 0.3 + 2.4 * G.onyx + more; };
  const blink = (K, t, lid) => K.push({ t: t - 0.02, lid }, { t: t + 0.05, lid: [1, lid[1]] }, { t: t + 0.12, lid: [1, lid[1]] }, { t: t + 0.2, lid });
  const dropAt = (K, t, ...names) => { for (const k of K) if (Math.abs(k.t - t) < 1e-6) for (const n of names) delete k[n]; };      /* a pause ends on a key that puts everything back as it was: this takes out of it what the pause has changed for good */

  /* ---- the giant on his feet. A body at c = [x, z] facing psi (0: +X) stands with its left foot a little ahead: gStance. gStep: one foot from a to b. gWalk: from stance to stance, two steps each (a turn on the spot).
     gGo: strides, straight ahead, the last one closing up. Every footfall is noted in GST, for the sound ---- */
  const GST = [];
  const gStance = (c, psi) => { const fx = Math.cos(psi), fz = -Math.sin(psi), lx = -Math.sin(psi), lz = -Math.cos(psi); return { fL: [c[0] + 0.08 * fx + 0.21 * lx, 0, c[1] + 0.08 * fz + 0.21 * lz], fR: [c[0] - 0.08 * fx - 0.21 * lx, 0, c[1] - 0.08 * fz - 0.21 * lz], fyL: psi + 0.2, fyR: psi - 0.2 }; };
  const gStep = (K, x, t, dt, a, b, fy0, fy1) => { K.push({ t, ['f' + x]: a, ['fy' + x]: fy0 }, { t: t + dt * 0.5, ['f' + x]: [(a[0] + b[0]) / 2, 0.13, (a[2] + b[2]) / 2] }, { t: t + dt, ['f' + x]: b, ['fy' + x]: fy1 }); GST.push(t + dt); };
  const gWalk = (K, t0, from, ways, dt = 0.36, y = 1.12) => { let t = t0, cur = gStance(from[0], from[1]), pc = from; K.push(Object.assign({ t }, cur, { p: [from[0][0], y, from[0][1]], yaw: from[1] }));
    for (const w of ways) { const nx = gStance(w[0], w[1]);
      gStep(K, 'L', t, dt, cur.fL, nx.fL, cur.fyL, nx.fyL); gStep(K, 'R', t + dt, dt, cur.fR, nx.fR, cur.fyR, nx.fyR);
      K.push({ t: t + dt, e: 'lin', p: [(pc[0][0] + w[0][0]) / 2, y - 0.03, (pc[0][1] + w[0][1]) / 2], yaw: (pc[1] + w[1]) / 2 }, { t: t + 2 * dt, e: 'lin', p: [w[0][0], y, w[0][1]], yaw: w[1] }); t += 2 * dt; cur = nx; pc = w; }
    return t; };
  const gGo = (K, t0, c, psi, n, S, dt, y = 1.12) => { const fx = Math.cos(psi), fz = -Math.sin(psi), lx = -Math.sin(psi), lz = -Math.cos(psi), at = (u, sd) => [c[0] + u * fx + sd * 0.21 * lx, 0, c[1] + u * fz + sd * 0.21 * lz];
    const u = { L: 0.08, R: -0.08 }; let t = t0, uc = 0; K.push({ t, p: [c[0], y, c[1]], yaw: psi });
    for (let i = 0; i < n; i++) { const x = i % 2 ? 'R' : 'L', o = i % 2 ? 'L' : 'R', sd = x === 'L' ? 1 : -1, nu = i === n - 1 ? u[o] + sd * 0.16 : u[o] + S, fy = psi + sd * 0.2;
      gStep(K, x, t, dt, at(u[x], sd), at(nu, sd), fy, fy); u[x] = nu; const nc = (u.L + u.R) / 2;
      K.push({ t: t + dt * 0.5, e: 'lin', p: [c[0] + (uc + nc) / 2 * fx, y - 0.035, c[1] + (uc + nc) / 2 * fz] }, { t: t + dt, e: 'lin', p: [c[0] + nc * fx, y, c[1] + nc * fz] }); uc = nc; t += dt; }
    return { t, c: [c[0] + uc * fx, c[1] + uc * fz] }; };

  /* ============ beats 25 to 30: the pillar; he lands; a pet; the helm; that's high; decided ============ */
  { const fig = ctx.fig5.mk(), fxG = groupR(ctx.pit2.hole.clone(), ctx.pit2.rubble.clone(), fig);
    { const c = Math.cos(PYAW), s = Math.sin(PYAW), x = -0.26 * c + 0.26 * s, z = 0.26 * s + 0.26 * c; fig.position.set(PILX + x, 1.9 + 0.2 * Math.sqrt(1 - (x * x + z * z) / 0.1936) + 0.043, PILZ + z); }      /* the fig: on the stone still, behind his right heel (in chapter 5 he sat, and it lay where he now has a foot) */
    /* three lights of the giant's colour: what is lit in him, his fist as it fills, and the one that crosses the pillar before he comes down. They are in this sequence's own group: no other sequence pays for them */
    const vLight = new T.PointLight(0x9a3cff, 0, 7, 2), fistLight = new T.PointLight(0xb478ff, 0, 14, 2), omen = new T.PointLight(0xa050ff, 0, 9, 2); omen.position.set(PILX + 2.0, 6.2, PILZ - 0.7); fxG.add(vLight, fistLight, omen); (FILM.lit || (FILM.lit = [])).push({ g: fxG, things: [PL.ring, Mn.skin, Gr.skin] });
    /* The pauses made in the story for the lines (story time, seconds): */
    const GSL = 1 / 0.78;      /* the giant's lines are his recordings played at 0.78 of their speed (tools/giantvoice.py): what he does on a word of them is written for the recording, and comes that much later */
    const L1 = 0.5 + vd('6.01') + 0.7, L2 = 0.5 + vd('6.02') + 0.5 + vd('6.03') + 0.4 + vd('6.04') + 0.55 + vd('6.05') + 0.7, L3 = 0.35 + vd('6.06') + 0.4, L4 = 0.5 + vd('6.09') + 0.6, Lg = 2.6, Ln = 0.7 + vd('6.11') + 0.1, Lm = 0.25 + vd('6.12') + 0.35;
    const PS = (q) => [[q.S_RISE + 2.3, L1],      /* he is on his feet: "A small sun. Under a small rock. On a very small world." */
      [q.S_RISE + 3.05, L2],                      /* the helm has turned to the pillar: "And a small... what are you?" "I'm the guardian." "You are a monkey." "Partly." */
      [q.S_FIGHT - 0.75, L3],                     /* squared up: "Four hundred suns. Not one was guarded by a pet." */
      [q.SA + 5.05, L4],                          /* at the top, above the cloud, his eyes open: "Oh. That's high." */
      [q.SC + 5.0, Lg],                           /* the giant turns his back on what is in the crater, and goes */
      [q.SC + 5.95, Ln],                          /* face down: "Everyone's good at falling, Manny." */
      [q.SC + 6.5, Lm]];                          /* his head is up: "The trick is what you do after." */
    const Lf = 3.3;      /* and the fall, which the old film did not show: a pause of the story just before its cut to the crater */
    const O = grimStory(Mn, Gr, fxG, (q) => [...PS(q), [q.SC - 0.0005, Lf]]), m = O.m, CK = O.CK, f = CK.f, N = (t) => f(O.P(t)), R = m.S_E2;      /* f: a story time on this sequence's clock · N: an old film time on it */
    const [tP1, tP2, tP3, tP4, tPg, tPn, tPm] = PS(m).map((q) => f(q[0])), tC = f(m.SC), tG = f(m.SC + 4.3), tR = f(m.G_ROAR + 2.95), tFall = f(m.SC - 0.0005), tImp = tFall + 2.78;
    const t01 = tP1 + 0.5, t02 = tP2 + 0.5, t03 = t02 + vd('6.02') + 0.5, t04 = t03 + vd('6.03') + 0.4, t05 = t04 + vd('6.04') + 0.55, t06 = tP3 + 0.35, t07 = f(R + 1.78), t08 = f(O.M3(4.5)) + 0.3, t09 = tP4 + 0.5;
    const t10 = tG + 0.5, t11 = tPn + 0.7, t12 = tPm + 0.25, t13 = f(m.SC + 8.25), t14 = t13 + vd('6.13') + 0.05, t15 = tR + 2.9, t16 = t15 + vd('6.15') + 0.75, TT = t16 + vd('6.16') + 0.9;
    /* the two parts on this sequence's clock; at each pause, everything as it was when the pause began, and again when it ends */
    const onClock = (Ks, upTo) => { const K = []; for (const k of Ks) if (upTo === undefined || k.t < upTo) K.push(Object.assign({}, k, { t: f(k.t) }));
      for (const [s, L] of PS(m)) if (upTo === undefined || s < upTo) { const st = O.stateAt(Ks, s); K.push(Object.assign({}, st, { t: f(s) }), Object.assign({}, st, { t: f(s) + L })); } return K; };
    const KM = onClock(O.KH), KG = onClock(O.KV, m.SC), km = (...ks) => KM.push(...ks), kg = (...ks) => KG.push(...ks);

    /* ---- he is on his feet: "A small sun." (down, at the floor it lies under) "Under a small rock." "On a very small world." (up, and round at it) ---- */
    kg({ t: tP1 + 0.25, hd: [0, 0, 0], sp: [0.1, 0, 0], glow: 14 }, { t: t01 + 0.3 * GSL, hd: [0.34, -0.1, 0], glow: 17 }, { t: t01 + 1.5 * GSL, hd: [0.34, -0.1, 0], sp: [0.1, 0, 0] }, { t: t01 + 2.0 * GSL, hd: [0.5, 0.12, 0.08], sp: [0.2, 0, 0] },
      { t: t01 + 3.3 * GSL, hd: [0.5, 0.12, 0.08], sp: [0.2, 0, 0] }, { t: t01 + 4.1 * GSL, hd: [-0.12, -0.5, 0], sp: [0.06, -0.15, 0] }, { t: t01 + 5.0 * GSL, hd: [-0.1, 0.3, 0], sp: [0.08, 0.1, 0], glow: 14 }, { t: t01 + 5.6 * GSL, hd: [0, 0.05, 0], sp: [0.1, 0, 0] });
    { const s = O.stateAt(O.KH, m.S_RISE + 2.3); blink(KM, tP1 + 1.9, s.lid); blink(KM, tP1 + 4.7, s.lid); }
    /* ---- the helm has turned to the pillar, and tilts at what is on it. "what are you?": he leans to look. "You are a monkey.": upright; that is settled. "Partly.": the helm tilts the other way ---- */
    kg({ t: tP2 + 0.35, hd: [-0.08, 0.3, 0.1], glow: 18 }, { t: t02 + 1.3 * GSL, hd: [-0.08, 0.3, 0.1], sp: [0.1, 0.1, 0] }, { t: t02 + 1.75 * GSL, hd: [-0.02, 0.32, 0.16], sp: [0.2, 0.14, 0] },
      { t: t04 - 0.15, hd: [-0.02, 0.32, 0.16], sp: [0.2, 0.14, 0] }, { t: t04 + 0.35, hd: [-0.1, 0.3, 0], sp: [0.08, 0.1, 0], glow: 14 }, { t: t05 + 0.2, hd: [-0.1, 0.3, 0] }, { t: t05 + 0.9, hd: [-0.06, 0.3, -0.12], glow: 18 });
    { const s = O.stateAt(O.KH, m.S_RISE + 3.05);      /* Manny on his pillar: "I'm the guardian": up a little on his hands; "Partly": his head on one side */
      km({ t: t03 - 0.3, p: s.p, sp: s.sp, hd: s.hd, brow: s.brow }, { t: t03 + 0.1, p: up3(s.p, 0.04), sp: [0.4, 0, 0], hd: [s.hd[0] + 0.1, 0, 0], brow: 0.7 }, { t: t04 - 0.1, p: up3(s.p, 0.04), sp: [0.4, 0, 0], hd: [s.hd[0] + 0.1, 0, 0] },
        { t: t04 + 0.7, p: s.p, sp: s.sp, hd: s.hd, brow: 1 }, { t: t05 - 0.1, hd: s.hd, brow: 1 }, { t: t05 + 0.15, hd: [s.hd[0] + 0.05, 0, 0.14], brow: 0.5 }, { t: t05 + 1.0, hd: [s.hd[0] + 0.05, 0, 0.14], brow: 0.5 });
      blink(KM, tP2 + 1.2, s.lid); blink(KM, t04 + 0.9, s.lid); }
    /* ---- squared up. "Four hundred suns.": he looks away over the pillars. "Not one was guarded by a pet.": and down at him. (Manny goes on bouncing on his toes) ---- */
    kg({ t: t06 + 0.2 * GSL, hd: [0.28, 0, 0], sp: [0.1, 0, 0] }, { t: t06 + 0.9 * GSL, hd: [0.1, -0.25, 0], sp: [0.04, -0.1, 0] }, { t: t06 + 1.9 * GSL, hd: [0.1, -0.25, 0], sp: [0.04, -0.1, 0] }, { t: t06 + 2.5 * GSL, hd: [0.4, 0.04, 0.1], sp: [0.2, 0, 0], glow: 9 }, { t: t06 + 3.9 * GSL, hd: [0.4, 0.04, 0.1], sp: [0.2, 0, 0] });
    for (let t = tP3 + 0.23, i = 0; t < tP3 + L3 - 0.1; t += 0.23, i++) km({ t, p: [-1.75, i % 2 ? 0.54 : 0.5, 0] });
    /* ---- above the cloud. "Oh.": he rolls far enough to look down past his shoulder. "That's high." ---- */
    { const s = O.stateAt(O.KH, m.SA + 5.05);
      km({ t: tP4 + 0.3, roll: 0, hd: s.hd, brow: s.brow, lid: s.lid }, { t: t09 + 0.1, roll: 0.7, hd: [0.2, 0.7, 0], brow: -0.5, lid: [0.02, 0.1] }, { t: t09 + 0.9, roll: 0.75, hd: [0.22, 0.75, 0] },
        { t: t09 + 1.2, roll: 0.85, hd: [0.25, 0.9, 0], brow: -0.7 }, { t: tP4 + L4, roll: 0.7, hd: [0.2, 0.7, 0], brow: -0.6, lid: [0.02, 0.1] });
      dropAt(KM, tP4 + L4, 'roll', 'hd', 'brow', 'lid'); km({ t: tP4 + L4, roll: 0.7, hd: [0.2, 0.7, 0], brow: -0.6, lid: [0.02, 0.1] }); }
    /* ---- the fall. Over and over, everything flailing; and into the Ring. (By the cut he is as the old film finds him: on his hands and knees in the broken stone) ---- */
    const FAZ = 50;
    { const TF = tFall, L0 = O.stateAt(O.KH, m.SA + 5.05).lean, DOWN = Object.assign({}, O.KH.find((k) => k.t === m.SC)); delete DOWN.t; delete DOWN.e;
      km({ t: TF, p: [-2.4, 95.7, 0.4], lean: L0, roll: 0.7 }, { t: tImp, p: [CX - 0.08, 0.34, CZ], e: 'in' }, { t: TF + 0.3, hd: [0.3, 0, 0], brow: -0.8, lid: [0.02, 0.08], jaw: 1, roll: 0.3 }, { t: tImp, lean: L0 + TAU + 2.95, roll: 0, e: 'lin' });
      for (let i = 0, t = TF + 0.2; t < tImp - 0.1; i++, t += 0.16) { const a = i % 2 ? 1 : -1; km({ t, e: 'lin', hL: [0.2 + 0.25 * a, 0.25 - 0.2 * a, -0.6], hR: [0.2 - 0.25 * a, 0.25 + 0.2 * a, 0.6], eL: [-0.5, -0.3, -0.8], eR: [-0.5, -0.3, 0.8], gL: 0.2, gR: 0.2, sL: 1, sR: 1, fL: Sp('p', 0.25 * a, -0.45, -0.2), fR: Sp('p', -0.25 * a, -0.45, 0.2), tl: [0.3 + 0.3 * a, 0.05, 0.3] }); }
      km(Object.assign({ t: tImp + 0.07, e: 'out' }, DOWN, { p: [DOWN.p[0], DOWN.p[1] - 0.04, DOWN.p[2]] }), { t: tImp + 0.3, p: DOWN.p });
      kg({ t: TF + 0.2, hd: [-0.55, 0, 0] }, { t: TF + 1.3, hd: [-0.78, 0.05, 0] }, { t: TF + 2.3, hd: [-0.5, 0.05, 0] }, { t: tImp + 0.15, hd: [0.08, 0.05, 0], sp: [0.08, 0.05, 0] }); }      /* (the giant's helm follows him down) */
    /* ---- the crater. While the giant goes, and while she speaks, he is on his hands and knees getting his breath; by the end of what she says he has stopped to listen ---- */
    for (let i = 0, t = tPg + 0.3; t < tPg + Lg - 0.2; t += 0.45, i++) km({ t, sp: [i % 2 ? 0.44 : 0.53, 0, 0], jaw: i % 2 ? 0.14 : 0.28 });
    for (let i = 0, t = tPn + 0.3; t < t11 + 1.2; t += 0.45, i++) km({ t, sp: [i % 2 ? 0.44 : 0.53, 0, 0], jaw: i % 2 ? 0.14 : 0.28 });
    km({ t: t11 + 1.7, sp: [0.48, 0, 0], jaw: 0.08, brow: 0.5 }, { t: t11 + 2.4, brow: -0.25 }, { t: tPn + Ln - 0.35, sp: [0.48, 0, 0], jaw: 0.08, brow: -0.25 });
    /* ---- his head is up: "The trick is what you do after." ---- */
    km({ t: t12 + 0.3, hd: [-0.2, 0.08, 0], glow: 1.0 }, { t: t12 + 1.5, hd: [-0.3, 0.05, 0], glow: 1.5 }); dropAt(KM, tPm + Lm, 'hd', 'glow');
    /* ---- "I'm Manther.": up out of his crouch a little; and on the name, the claws catch the light ---- */
    km({ t: t16 - 0.5, p: [CX + 0.23, 0.46, CZ - 0.02], lean: 0.48, cg: 0.25 }, { t: t16 + 0.25, p: [CX + 0.25, 0.53, CZ - 0.02], lean: 0.3, cg: 1 }, { t: t16 + 1.4, cg: 1 }, { t: t16 + 1.75, cg: 3, e: 'out' }, { t: TT, cg: 1.6, p: [CX + 0.25, 0.53, CZ - 0.02], lean: 0.3 });

    /* ---- the giant, after the cut. He has come to look at what he hit. "Four hundred and one.": he turns his back on it and goes to the middle of the Ring, and stands over what is under it; his fist begins to fill.
       The roar stops him: his head comes round, and then all of him ---- */
    const ARMS = { hL: [0.12, -0.9, -0.52], hR: [0.12, -0.9, 0.52], eL: [-0.6, -0.3, -0.75], eR: [-0.6, -0.3, 0.75] }, c0 = [-2.6, 0], T2 = TAU;
    kg(Object.assign({ t: tC, e: 'hold', p: [c0[0], 1.12, c0[1]], yaw: PI, lean: 0.1, roll: 0, sp: [0.16, 0, 0], hd: [0.45, 0.06, 0.12], fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.1, -0.3], kR: [1, 0.1, 0.3], wL: [0, 0, 0], wR: [0, 0, 0],
      gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1, glow: 6, charge: 9, free: 2 }, ARMS, gStance(c0, PI)));
    kg({ t: tC + 2.5, charge: 2.5 }, { t: tG - 0.2, hd: [0.45, 0.06, 0.12], lean: 0.1, sp: [0.16, 0, 0], glow: 6 }, { t: t10 + 0.2, hd: [0.5, 0.06, 0.12], glow: 12 }, { t: t10 + 1.0, hd: [0.12, 0, 0], lean: 0.05, sp: [0.05, 0, 0], glow: 9 });
    GST.length = 0;
    const tGo = gWalk(KG, t10 + 0.9, [c0, PI], [[[-2.5, 0.08], PI * 1.5], [[-2.35, 0], T2]], 0.34), gone = gGo(KG, tGo, [-2.35, 0], T2, 5, 0.8625, 0.52), gx = gone.c[0];      /* (five strides: he comes to stand 0.2 short of where he landed, and turning round puts him on it: x = 1.3, where the old film's blows were written for him) */
    kg({ t: gone.t + 0.3, hd: [0.12, 0, 0], lean: 0.05, sp: [0.05, 0, 0] }, { t: gone.t + 1.3, hd: [0.55, 0, 0], lean: 0.12, sp: [0.2, 0, 0], glow: 9 });
    { const tF = f(m.G_UP), tRo = f(m.G_ROAR + 1.1);
      kg({ t: tF, hL: ARMS.hL, eL: ARMS.eL, charge: 2.5, glow: 9 }, { t: tF + 2.5, hL: [0.3, -0.35, -0.52], eL: [-0.6, -0.1, -0.7], charge: 30, glow: 14 }, { t: f(m.G_ROAR + 0.9), hL: [0.34, 0.1, -0.5], eL: [-0.5, 0.3, -0.8], charge: 60, glow: 20, sp: [0.26, -0.2, 0], hd: [0.55, 0, 0] },
        { t: tRo + 0.25, hd: [0.55, 0, 0], charge: 60, sp: [0.26, -0.2, 0] }, { t: tRo + 0.6, hd: [0.2, 0.5, 0], charge: 30, e: 'out' }, { t: tRo + 1.6, hd: [0.1, 0.85, 0], sp: [0.1, 0.5, 0], lean: 0.05, hL: [0.2, -0.6, -0.56], eL: ARMS.eL, charge: 12, glow: 16 },
        { t: tR + 0.3, hd: [0.1, 0.85, 0], sp: [0.1, 0.5, 0] }); }
    const tBack = gWalk(KG, tR + 0.4, [gone.c, T2], [[[gx + 0.1, 0.06], T2 + PI / 2], [[gx + 0.2, 0], T2 + PI]], 0.36), GX = gx + 0.2, stepsG = GST.slice();
    kg(Object.assign({ t: tBack + 0.25, hd: [0.2, 0.05, 0], sp: [0.06, 0, 0], lean: 0.06, glow: 20, charge: 9 }, ARMS), { t: t15 + 0.2, hd: [0.2, 0.05, 0.14], glow: 24 }, { t: t16, hd: [0.2, 0.05, 0.14] }, { t: t16 + 1.9, hd: [0.24, 0.05, 0], glow: 28 }, { t: TT, glow: 28 });

    /* the fall's own air, dust and light (on this sequence's time) */
    const kitF = fxKit6(fxG), uTf = { value: 0 }, fallTop = new V3(-2.4, 96, 0.4), fallR = kitF.ribbon([5.0, 3.4, 8.0]), _fh = new V3(), _ft = new V3(), SANDF = [0.9, 0.68, 0.48];
    { const dotsOn = (list, glow) => { const d = dots(list, glow, uTf); d.material.side = T.DoubleSide; return d; }, CL = [1.3, 1.12, 1.0], D = { dt: 0, dir: [0, 1, 0], cone: 1, jit: 0.3, jy: 0.3, a: 0.3, col: SANDF, drag: 2.4, g: -0.1 };
      fxG.add(dotsOn([Object.assign({}, D, { t: tFall + 2.0, at: [-4.5, CLOUD_Y, 0.5], n: 40, flat: 0.22, v: [4, 15], life: [1.3, 2.8], size: [1.4, 6.5], g: 0, drag: 1.9, col: CL, a: 0.5, jit: 1.2 }),      /* out of the cloud */
        Object.assign({}, D, { t: tImp, at: [CX, 0.1, CZ], n: 60, flat: 0.16, v: [3.5, 11], life: [1.2, 2.8], size: [0.3, 1.9], a: 0.3, jit: 0.4, jy: 0.1 }),      /* into the Ring: a wall of dust going out over the paving */
        Object.assign({}, D, { t: tImp, at: [CX, 0.2, CZ], n: 40, cone: 0.8, v: [3, 9], life: [0.7, 1.5], size: [0.03, 0.026], g: 9.8, drag: 0.4, col: [0.2, 0.15, 0.11], a: 1 }),      /* chips of it */
        Object.assign({}, D, { t: tImp + 0.1, dt: 0.6, at: [CX, 0.3, CZ], n: 30, flat: 0.5, v: [0.5, 2.6], life: [3.2, 5.4], size: [0.35, 1.7], drag: 1.9, jit: 0.5 })], false),      /* and what hangs over him afterwards */
        dotsOn([{ t: tImp, dt: 5, at: [CX, 1.0, CZ], n: 60, dir: [0, 1, 0], cone: 1, v: [0.05, 0.3], life: [2.5, 5], size: [0.007, 0.007], g: -0.03, drag: 0.4, col: [3.2, 2.2, 1.2], a: 0.8, jit: 2.2, jy: 0.45 }], true));      /* motes in the low sun */
      kitF.ring(tFall + 2.0, 1.7, -4.5, 0.5, 1.5, 30, [1.7, 1.1, 3.4], 1, true, CLOUD_Y - 0.4); kitF.star(tImp - 0.01, 0.4, new V3(CX, 0.5, CZ), 2, 7, [9, 8, 7], 0.5); kitF.ring(tImp + 0.02, 1.0, CX, CZ, 0.4, 9, SANDF, 0.45, false); }
    const growls = [[t01, vd('6.01')], [t02, vd('6.02')], [t04, vd('6.04')], [t06, vd('6.06')], [t07, vd('6.07')], [t10, vd('6.10')], [t15, vd('6.15')]];      /* while he is speaking, he does not also growl */
    const oldCues = O.CUES.map(([t, fn]) => [N(t), fn]).filter(([t, fn]) => !(String(fn).includes('growl') && growls.some(([a, d]) => t > a - 0.8 && t < a + d + 0.1)) && !/k\.(land|ting)\(/.test(String(fn)));      /* (and the landing is heard where it is now seen) */
    sequence({ id: 'giant', chapter: 'Grimhorn', chapterN: 6, dur: TT, place: 'ring', look: 'sunset', hard: true, cast: { manny: KM, grim: KG }, fxG, shake: (tl) => O.fx.shake(tl) + 0.2 * pulse(tl, tImp, 0.8),
      cam(shot) {
        /* the old film's shots, on this clock. fv (on the giant's chest) and fw (on Manny's hips) become `on` */
        const B = O.SHOTS.map((ks) => { const k0 = ks[0], fol = ks.some((k) => k.fv) ? 'grim' : ks.some((k) => k.fw) ? 'manny' : null, dm = Math.max(...ks.map((k) => k.d || 0));
          const out = ks.map((k) => { const c = Object.assign({}, k, { t: N(k.t) }); if (fol === 'grim' && k.fv !== undefined) c.fw = k.fv; delete c.fv; delete c.fo; return c; });
          if (fol === 'grim') Object.assign(out[0], { on: 'grim', bone: 'chest', oy: k0.fo === undefined ? 0.3 : k0.fo }); else if (fol) Object.assign(out[0], { on: 'manny', bone: 'pelvis', oy: 0.1 });
          out[0].sh = k0.tg[1] > 20 || dm > 30 ? [0, 1, 0, 16] : [k0.tg[0], 1, k0.tg[2], clamp(dm * 1.3, 5.5, 14)]; return out; });
        /* the giant after the cut is not where the old film had him: its shot of him waiting is replaced (he turns his back, and goes) */
        const iG = B.findIndex((ks) => Math.abs(ks[0].t - tG) < 1e-3); B[iG] = [{ t: tG, tg: [c0[0] + 0.1, 1.62, 0], az: -62, el: -8, d: 3.7, sh: [c0[0], 1, 0, 7] }, { t: t10 + 1.0, tg: [c0[0] + 0.1, 1.64, 0], az: -59, el: -8, d: 3.5, e: 'lin' }, { t: B[iG + 1][0].t, tg: [c0[0] + 0.9, 1.5, 0], az: -57, el: -7, d: 3.6, e: 'io' }];
        /* what is cut into them: [from, to, keys] */
        const helm = (t0, t1, k = 1) => [t0, t1, [{ t: t0, tg: [1.2, 2.2, 0], az: -64, el: -12, d: 1.9 * k, sh: [1.3, 1, 0, 6] }, { t: t1, tg: [1.2, 2.2, 0], az: -61, el: -12, d: 1.78 * k, e: 'lin' }]];
        const perch = (t0, t1, k = 1) => [t0, t1, [{ t: t0, tg: [PILX + 0.33, 2.72, PILZ - 0.12], az: 74, el: -10, d: 1.75 * k, fr: 1, sh: [PILX, 1, PILZ, 6] }, { t: t1, tg: [PILX + 0.33, 2.73, PILZ - 0.12], az: 71, el: -10, d: 1.66 * k, e: 'lin' }]];
        const CUTS = [helm(f(m.S_RISE + 2.5), t03 - 0.2), perch(t03 - 0.2, t04 - 0.15), helm(t04 - 0.15, t05 - 0.2, 0.92), perch(t05 - 0.2, t05 + vd('6.05') + 0.55, 0.9),
          [t09 - 0.3, tP4 + L4 - 0.05, [{ t: t09 - 0.3, tg: [-2.5, 95.9, 0.9], az: -90, el: 7, d: 1.75, fw: 1, on: 'manny', bone: 'head', oy: 0, fr: 1, sh: [0, 1, 0, 16] }, { t: tP4 + L4 - 0.05, az: -84, el: 10, d: 1.55, fw: 1, e: 'lin' }]],      /* his face, and under it the cloud he has come up through */
          [tFall, tC, [{ t: tFall, tg: [-2.4, 95, 0.4], az: -35, el: 14, d: 3.6, fw: 1, on: 'manny', fr: 1, sh: [0, 1, 0, 16] }, { t: tFall + 1.8, az: -11, el: 30, d: 3.0, fw: 1, e: 'lin' }]],      /* the fall: beside him as he goes */
          [tR + 0.3, 1e9, [{ t: tR + 0.3, tg: [-3.0, 1.1, 0.3], az: -76, el: -2, d: 5.4, sh: [-3, 1, 0, 9] }, { t: t15 - 0.4, tg: [-3.0, 1.1, 0.3], az: -74, el: -2, d: 5.2, e: 'lin' }]]];      /* the end: the roar has turned him round */
        const base = new Track(); { const all = []; for (const ks of B) ks.forEach((k, i) => { const c = Object.assign({}, k); delete c.on; delete c.bone; delete c.oy; delete c.sh; if (i === 0) Object.assign(c, { fw: c.fw || 0, fov: c.fov || 34, fr: c.fr || 0, e: 'hold' }); all.push(c); });
          all.sort((a, b) => a.t - b.t || (a.e === 'hold' ? 1 : 0) - (b.e === 'hold' ? 1 : 0)); base.keys(all); }
        const _tg = new V3(), baseAt = (t) => { base.vec('tg', t, _tg, 0, 1, 0); return { t, tg: [_tg.x, _tg.y, _tg.z], az: base.num('az', t), el: base.num('el', t), d: base.num('d', t, 0, 6), fw: base.num('fw', t, 0, 0), fov: base.num('fov', t, 0, 34), fr: base.num('fr', t, 0, 0) }; };
        B.forEach((ks, i) => { const s0 = ks[0].t, s1 = i + 1 < B.length ? B[i + 1][0].t : 1e9, k0 = ks[0], who = { sh: k0.sh }; if (k0.on) Object.assign(who, { on: k0.on, bone: k0.bone, oy: k0.oy });
          let cur = ks; for (const [c0t, c1t, keys] of CUTS) { if (c0t < s0 || c0t >= s1) continue;
            const part = cur.filter((k) => k.t < c0t - 1e-3); if (part.length) { part.push(Object.assign(baseAt(c0t - 1e-3), { e: 'lin' })); shot(part); } shot(keys);
            cur = c1t < s1 - 1e-3 ? [Object.assign(baseAt(c1t), who), ...ks.filter((k) => k.t > c1t + 1e-3)] : null; if (!cur) break; }
          if (cur) shot(cur); });
        shot([{ t: tFall + 1.8, tg: [0.6, 26, 0], az: 20, el: -15.2, d: 95.3, fr: 1, sh: [0, 1, 0, 16] }, { t: tFall + 2.45, tg: [0.6, 19, 0], az: 19.6, el: -11.1, d: 93.7, fr: 1, e: 'in' }]);      /* from a long way off: out of the cloud, and the camera tips down after him (it stays where it is: 1 m off the ground) */
        shot([{ t: tFall + 2.45, tg: [CX + 1.8, 5.6, CZ - 0.3], az: FAZ, el: -8, d: 24, fov: 46, fr: 1, sh: [CX + 1.5, 1, CZ, 13] }, { t: tC, tg: [CX + 1.6, 5.1, CZ - 0.3], az: FAZ - 1, el: -7.5, d: 22.6, fr: 1, e: 'lin' }]);      /* and into the Ring: from well back and low, so that he is seen all the way down the last fifteen metres */
        shot([{ t: t15 - 0.4, tg: [GX - 0.1, 2.2, 0], az: -64, el: -12, d: 1.9, sh: [GX, 1, 0, 6] }, { t: t16 - 0.45, tg: [GX - 0.1, 2.2, 0], az: -61, el: -12, d: 1.78, e: 'lin' }]);
        shot([{ t: t16 - 0.45, tg: [CX + 0.3, 0.9, CZ], az: 108, el: -6, d: 1.9, sh: [CX, 1, CZ, 6] }, { t: TT, tg: [CX + 0.3, 0.94, CZ], az: 103, el: -7, d: 1.66, e: 'lin' }]);
      },
      lines: [[t01, '6.01'], [t02, '6.02'], [t03, '6.03'], [t04, '6.04'], [t05, '6.05'], [t06, '6.06'], [t07, '6.07'], [t08, '6.08', { fx: 'spirit', gain: 1.25 }], [t09, '6.09'], [tFall + 0.35, 'x.fall', { gain: 0.9 }], [t10, '6.10'], [t11, '6.11', { gain: 0.8 }], [t12, '6.12'], [t13, '6.13', SP], [t14, '6.14'], [t15, '6.15'], [t16, '6.16']],
      cues: [...oldCues, [tFall + 0.15, (k, a) => k.fall(a, 2.55)], [tFall + 2.0, (k, a) => k.burst(a)], [tImp, (k, a) => k.land(a)], ...stepsG.map((t) => [t, (k, a) => k.step(a, 1.2)]), [t10 + 1.0, (k, a) => k.whoosh(a, 0.8, true)], [tR + 0.5, (k, a) => k.whoosh(a, 0.9, true)], [t16 + 1.75, (k, a) => k.shing(a, 1.2, 0.6)]],
      bed: (tl) => { const s = CK.story(tl), fly = s < m.SC ? Math.max(sstep(m.SA, m.SA + 0.36, s) * (1 - sstep(m.SC - 1.2, m.SC - 0.2, s)), 0.6 * (1 - sstep(2.6, 5.4, tl))) : 0, end = s >= m.SC ? sstep(m.G_HEAD, m.G_CLAW, s) : 0;
        return { wind: 0.5 + 2.9 * Math.max(fly, sstep(tFall, tFall + 0.4, tl) * (1 - sstep(tImp - 0.1, tImp + 0.15, tl))), drone: 1.2 * end, sub: 0.35 * sstep(m.S_HIT, m.S_HIT + 1.5, s) * (1 - fly) }; },
      update(tl, amb, fx, camera) { const s = CK.story(tl), on = s > m.S_FALL - 0.3;
        ring.crack.visible = true; ring.pit.visible = s >= m.S_HIT; ring.slam.visible = s >= O.M3(4.1); ring.crater.visible = ring.rubble.visible = tl >= tImp; Gr.skin.visible = on;
        Gr.mats.glowM.emissiveIntensity *= 1 + 0.8 * Gr.talk;      /* the light in him jumps as he speaks: the helm has no mouth */
        Gr.b.chest.getWorldPosition(vLight.position); vLight.position.y += 0.1; vLight.intensity = on ? Gr.num('glow', tl, 0, 5) * 0.45 * (1 + 0.5 * Gr.talk) : 0;
        Gr.b.handL.getWorldPosition(fistLight.position); fistLight.intensity = on ? Math.max(0, Gr.num('charge', tl, 0, 2.5) - 2.5) * 0.8 : 0;
        omen.intensity = 150 * sstep(m.S_NOTICE + 0.1, m.S_FALL + 0.3, s) * (1 - sstep(m.S_HIT - 0.3, m.S_HIT, s));
        if (s < m.S_LEAP) ctx.keepHands();      /* (on the pillar: no finger in its stone) */
        O.fx.update(tl, camera); fx.flash = O.fx.flash(tl) + 0.45 * pulse(tl, tImp - 0.02, 0.3); fx.ink = O.fx.ink(tl); fx.hit = O.fx.blowAt; fx.fade = 1 - sstep(0, 1.2, tl); band();
        uTf.value = tl; kitF.update(tl); const uf = (tl - tFall) / (tImp + 0.6 - tFall); const below = tl >= tFall + 1.8; if (below) O.fx.lines.visible = false; Mn.b.pelvis.getWorldPosition(_fh); if (tl > tImp) _fh.set(CX, 0.1, CZ);
        if (fallR.show(uf > 0.05 && uf < 1 && !(below && _fh.y > CLOUD_Y - 0.5))) { _ft.copy(fallTop); if (below) _ft.lerp(_fh, (fallTop.y - CLOUD_Y) / (fallTop.y - _fh.y)); const far = camera.position.distanceTo(_fh); fallR.set(_ft, _fh, Math.max(0.1, far * (far > 40 ? 0.006 : 0.0035)), Math.max(0.3, far * (far > 40 ? 0.011 : 0.006)), tl > tImp ? 1 - (tl - tImp) / 0.6 : 1, camera); } },      /* the line he draws coming down */
    });
    ctx.c6 = { O, endH: O.stateAt(KM, TT), endG: O.stateAt(KG, TT), gStance, gStep, gWalk, gGo, GST, band, blink, dropAt, groupR, fig };      /* for beats 31 and 32 (79c-chapter6b.js): how the two of them stand as this sequence ends, and the giant's feet */
  }
  buildChapter6b(ctx);
}
