/* ------------------------------------------------------------------ chapter 6, beats 31 and 32: round two, and what was inside the armour.
   Nothing here was in the one-minute film, though round two uses two of its blows again (the backhand; the uppercut), where they were written: the giant at x = 1.3 facing -X, his left towards +Z.
   Sequences: round2 (beat 31), compact (beat 32). */
function buildChapter6b(ctx) {
  const { ring, PL, cast } = ctx, Mn = cast.manny, Gr = cast.grim, C6 = ctx.c6, O = C6.O, SP = { fx: 'spirit' }, vd = voxDur;
  const { gStance, gStep, gWalk, gGo, GST, band, blink, groupR } = C6, HS = O.HOLD.stance, VS = O.VOLD.stance;
  const dotsOn = (list, glow, uT) => { const d = dots(list, glow, uT); d.material.side = T.DoubleSide; return d; };
  const c6b = {};
  const CLAWS = { gL: 0.3, gR: 0.3, sL: 1, sR: 1, cL: 1, cR: 1 }, GOLD = [9, 5.6, 1.6], VIO = [5.5, 2.2, 11], WHITE = [10, 9, 8], SAND = [0.9, 0.68, 0.48], CHIP = [0.2, 0.15, 0.11];
  /* Manny on all fours, bounding (the old film's gallop): n bounds of BD from [x0, z0] along the unit [dx, dz], 0.4 s each. Returns when he is down from the last, on hands and feet */
  const bound4 = (K, t0, x0, z0, dx, dz, n, BD) => { const yaw = Math.atan2(-dz, dx), P = (a, y, s = 0) => [x0 + dx * a - dz * s, y, z0 + dz * a + dx * s];      /* (a: along; s: to his right) */
    for (let i = 0; i < n; i++) { const a = i * BD, t = t0 + i * 0.4;
      K.push({ t, p: P(a + 0.05, 0.42), yaw, lean: 0.7, roll: 0, sp: [0.55, 0, 0], hd: [-0.8, 0, 0], hL: Wd(...P(a + 0.47, 0.06, -0.2)), hR: Wd(...P(a + 0.47, 0.06, 0.22)), eL: [-0.5, -0.7, -0.5], eR: [-0.6, -0.6, 0.55], fL: P(a + 0.17, 0, -0.14), fR: P(a + 0.11, 0, 0.15), fyL: yaw, fyR: yaw, fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.25], tl: [0.5, 0.08, 0.3], e: 'in' },
        { t: t + 0.07, fwL: 0, fwR: 0, fpL: -0.8, fpR: -0.8 },
        { t: t + 0.2, p: P(a + 0.55 * BD, 0.8), lean: 0.88, sp: [-0.1, 0, 0], hd: [-0.95, 0, 0], hL: [0.62, 0.22, -0.2], hR: [0.62, 0.22, 0.2], fL: Sp('p', -0.08, -0.53, -0.1), fR: Sp('p', -0.14, -0.5, 0.1), tl: [0.25, 0.04, 0.2], e: 'out' },
        { t: t + 0.33, fpL: 0, fpR: 0 }); }
    const a = n * BD, te = t0 + n * 0.4;
    K.push({ t: te, p: P(a + 0.05, 0.44), yaw, lean: 0.64, sp: [0.5, 0, 0], hd: [-0.75, 0, 0], hL: Wd(...P(a + 0.47, 0.06, -0.2)), hR: Wd(...P(a + 0.47, 0.06, 0.22)), fL: P(a + 0.17, 0, -0.14), fR: P(a + 0.11, 0, 0.15), fwL: 1, fwR: 1, fpL: 0, fpR: 0, tl: [0.5, 0.08, 0.3], e: 'in' });
    return te; };
  /* his fighting stance (the old film's, which stood at [-1.75, 0] facing +X) anywhere: at c = [x, z], facing psi; claws out */
  const stanceM = (c, psi) => { const cs = Math.cos(psi), sn = Math.sin(psi), W = (a, s) => [c[0] + a * cs + s * sn, 0, c[1] - a * sn + s * cs];
    return Object.assign({}, HS, CLAWS, { p: [c[0], 0.53, c[1]], yaw: psi - 0.45, fL: W(0.24, -0.17), fR: W(-0.22, 0.2), fyL: psi, fyR: psi - 0.7, glow: 1.6, brow: 1, lid: [0.3, 0.55], cg: 0.6, jaw: 0.1 }); };

  /* ============ beat 31: round two ============ */
  { const fig = ctx.fig5.mk(), fxG = groupR(ctx.pit2.hole.clone(), ctx.pit2.rubble.clone(), fig), uT = { value: 0 }, kit = fxKit6(fxG); fig.position.copy(C6.fig.position);
    const vLight = new T.PointLight(0x9a3cff, 0, 7, 2), fistLight = new T.PointLight(0xb478ff, 0, 14, 2), goldL = new T.PointLight(0xffb040, 0, 12, 2); fxG.add(vLight, fistLight, goldL);      /* (three, as in `giant`: the same shaders serve) */
    const eH = C6.endH, eG = C6.endG, KM = [Object.assign({ t: 0, e: 'hold' }, eH, { ride: 0, rp: [-0.22, 0.86, 0], ryaw: 0 })], KG = [Object.assign({ t: 0, e: 'hold' }, eG, { sc1: 0, sc2: 0, sc3: 0, sc1c: 0, sc2c: 0 })], km = (...k) => KM.push(...k), kg = (...k) => KG.push(...k);
    const SPK = [], spark = (t, at, n, col, sp = 1) => SPK.push({ t, at, n, cone: 1, dir: [0, 1, 0], v: [1.5 * sp, 7 * sp], life: [0.18, 0.5], size: [0.016, 0.006], g: 9, drag: 2.5, col, a: 1, jit: 0.03 });
    const cues = [], cue = (t, fn) => cues.push([t, fn]), FL = [], flash = (t, k, d) => FL.push([t, k, d]), SH = [], shake = (t, k, d) => SH.push([t, k, d]), _cuP = new V3(), _cuF = new V3(), _cuN = new V3();

    /* ---- 31a. He comes in on all fours. The giant's backhand (the old film's) goes over him, and as it goes his claws go through the armour of the forearm: four bright lines. "That's new." ---- */
    const run = (() => { const a = [eH.p[0], eH.p[2]], b = [0.06, 0.08], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L }; })();
    km({ t: 0.35, p: eH.p, lean: eH.lean, sp: eH.sp }, { t: 0.62, p: [eH.p[0] - 0.12, 0.4, eH.p[2]], lean: 0.62, sp: [0.5, 0, 0], e: 'in' });
    const tA = bound4(KM, 0.76, run.a[0], run.a[1], run.d[0], run.d[1], 3, (run.L - 0.05) / 3), T0 = tA - 1.95;      /* T0: the old film's clock for its first exchange, here: the backhand is at T0 + 2.2 */
    for (let i = 0; i < 3; i++) cue(0.76 + i * 0.4, (k, a) => k.step(a, 0.55)); cue(tA, (k, a) => k.step(a, 0.6));
    /* The cut. The backhand is the old film's, at its own speed; what is new is that it is seen. He is down on all fours under it and his right hand goes up, palm up, claws out, into the way of the arm: the armour is dragged
       across his claws by its own swing, and drives his hand down as it goes over. tCa..tCb is the thirtieth of a second in which the forearm is on his claws; `slow` (in the sequence, below) makes that half a second on the screen.
       For that time his hand is not where these keys say but where `update` puts it (palmAt): the points of his claws on the line the giant's rig gives (Gr.scar.fore), turned as it says. The four furrows are laid where those
       points were then MEASURED to go (tools/scar.py --write -> 65a-scars.js) and are there as far as the claws have got (sc1c). Change a key here, or the line, and measure again: NOTES, request 23. */
    const tCa = T0 + 2.146, tCb = T0 + 2.176, CLAW_AT = [0, -0.19, 0.139];      /* CLAW_AT: the middle of the four points, in the hand (gR 0.3, sR 0.45: measured), less 13 mm: so deep are the two middle claws in the armour, and the outer two, which the roundness of the arm falls away from, are in it too (tools/scar.py prints how deep) */
    km({ t: T0 + 2.08, p: [0.05, 0.28, 0.05], yaw: 0, lean: 0.85, sp: [0.5, 0, 0], hd: [-0.75, 0.3, 0], hL: Wd(0.44, 0.06, -0.3), tl: [0.15, 0.04, 0.2], brow: 1, ee: { p: 'out', lean: 'out', tl: 'out' } },
      { t: T0 + 2.0, hR: [0.42, 0.2, 0.3], eR: [0.6, -0.6, 0.1], gR: 0.3, sR: 0.45 },
      { t: T0 + 2.105, hR: Wd(0.71, 0.87, 0.115), eR: [0.6, -0.6, 0.1], gR: 0.3, sR: 0.45, cg: 2, sp: [0.42, 0.2, 0], hd: [-0.9, 0.25, 0], e: 'out' },      /* up, beside his head, palm turning to the sky. (eR: the elbow under the hand, in front of him: out to the side it was where the fist that follows the forearm goes by) */
      { t: tCa, hR: Wd(0.71, 0.87, 0.115), eR: [0.6, -0.6, 0.1], p: [0.05, 0.24, 0.05], lean: 0.92, sp: [0.38, 0.3, 0], hd: [-0.95, 0.3, 0], cg: 3, e: 'lin' },      /* (these two: where palmAt has the wrist at each end of the cut, as tools/scar.py prints it) */
      { t: tCb, hR: Wd(0.755, 0.71, 0.065), eR: [0.6, -0.6, 0.1], p: [0.05, 0.225, 0.05], lean: 0.92, sp: [0.42, 0.2, 0], cg: 3, e: 'lin' },      /* driven down a hand's length: and he is flat under it, for the fist comes after the forearm, a hand's breadth over his head */
      { t: T0 + 2.24, hR: Wd(0.72, 0.6, -0.1), eR: [0.6, -0.6, 0.1], gR: 0.3, hd: [-0.9, 0.5, 0], e: 'out' },                                              /* carried a little the way the arm went, and let go */
      { t: T0 + 2.42, hR: Wd(0.46, 0.42, 0.3), eR: [-0.3, -0.5, 0.8], sp: [0.3, 0, 0], p: [0.08, 0.34, 0.05], lean: 0.8, hd: [-0.8, 0.2, 0], cg: 1 },      /* back to his side (not on, as it used to go: into the giant's shin) */
      { t: T0 + 2.66, p: [0.05, 0.38, 0.05], lean: 0.6, sp: [0.4, 0, 0], hR: [0.3, 0.1, 0.35], hL: [0.3, 0.1, -0.35], fwL: 1, fwR: 1, fpL: 0, fpR: 0 }, { t: T0 + 2.72, fwL: 0, fwR: 0, fpL: -0.6, fpR: -0.6 },
      { t: T0 + 2.94, p: [-0.95, 1.0, 0.03], yaw: -0.2, lean: 0.1, sp: [0.2, 0, 0], hd: [-0.3, 0, 0], fL: Sp('p', 0.15, -0.4, -0.12), fR: Sp('p', 0.05, -0.45, 0.12), tl: [0.3, 0.05, 0.3], e: 'out' },      /* and back out of reach */
      Object.assign({ t: T0 + 3.18, e: 'in' }, stanceM([-1.75, 0], 0)), { t: T0 + 3.3, p: [-1.75, 0.5, 0] }, { t: T0 + 3.5, p: [-1.75, 0.53, 0] });
    kg({ t: T0 + 1.5, p: [1.3, 1.12, 0], sp: eG.sp, lean: eG.lean, hd: eG.hd, hR: VS.hR, eR: VS.eR, gR: 0.92, sR: 0.1 }, { t: T0 + 1.72, hR: [0.12, -0.9, 0.52], eR: [-0.6, -0.3, 0.75], lean: 0.06, hd: [0.3, 0, 0], sp: [0.06, 0, 0] },
      { t: T0 + 2.0, hR: [0.5, -0.12, -0.42], eR: [-0.3, -0.5, 0.8], sp: [0.2, 0.55, 0], lean: 0.2, p: [1.3, 1.08, 0], hd: [0.45, -0.2, 0] }, { t: T0 + 2.2, hR: [0.93, -0.42, 0.1], sp: [0.3, -0.1, 0], lean: 0.32, ee: { hR: 'in', sp: 'in' } },
      { t: T0 + 2.36, hR: [0.25, -0.3, 0.93], sp: [0.25, -0.65, 0], eR: [-0.6, -0.2, 0.6], e: 'out' }, { t: T0 + 2.85, hR: [0.15, -0.86, 0.55], eR: [-0.6, -0.3, 0.75], sp: [0.1, -0.1, 0], lean: 0.1, p: [1.3, 1.12, 0], hd: [0.05, 0.35, 0] },
      { t: tCa, sc1: 0, sc1c: 0 }, { t: tCa + 0.002, sc1: 4.5, e: 'lin' }, { t: tCb, sc1: 4.5, sc1c: 1, e: 'lin' }, { t: T0 + 2.6, sc1: 3.6 }, { t: T0 + 3.6, sc1: 2.4 });
    cue(T0 + 2.0, (k, a) => k.whoosh(a, 1.6, true)); cue(T0 + 2.07, (k, a) => k.omen(a, 1.0)); cue(tCa, (k, a) => { k.shing(a, 0.8, 0.9); k.rip(a); k.squeak(a, 0.42, 3); });      /* (no flash over it now: it is there to be seen) */
    SPK.push({ t: tCa, dt: tCb - tCa, at: [0.69, 0.95, -0.05], n: 40, dir: [-0.3, -1, 0.5], cone: 0.5, v: [1, 4.5], life: [0.08, 0.3], size: [0.008, 0.003], g: 9, drag: 2.5, col: [6, 3.6, 1.2], a: 1, jit: 0.03 });      /* (down and away behind his hand: what is cut has to be seen) */
    /* he has felt that: the arm comes up where he can see it */
    const t17 = T0 + 4.15;
    kg({ t: T0 + 3.3, hR: [0.15, -0.86, 0.55], eR: [-0.6, -0.3, 0.75], hd: [0.05, 0.35, 0], sp: [0.1, -0.1, 0], gR: 0.92, sR: 0.1, glow: eG.glow }, { t: T0 + 3.95, hR: [0.52, 0.2, 0.22], eR: [-0.1, -0.8, 0.6], hd: [0.34, -0.3, 0.1], sp: [0.12, -0.15, 0], glow: 14, gR: 0.5, sR: 0.3 },
      { t: t17 + vd('6.17') + 0.35, hR: [0.52, 0.2, 0.22], eR: [-0.1, -0.8, 0.6], hd: [0.34, -0.3, 0.1], sp: [0.12, -0.15, 0], glow: 14 }, { t: t17 + vd('6.17') + 0.95, hR: VS.hR, eR: VS.eR, hd: [0.3, 0, 0], sp: [0.1, 0, 0], glow: 26, gR: 0.92, sR: 0.1 });
    for (let t = T0 + 3.73, i = 0; t < t17 + vd('6.17') + 0.9; t += 0.23, i++) km({ t, p: [-1.75, i % 2 ? 0.54 : 0.5, 0] });

    /* ---- 31b. Tail round a horn, up, and claws across the helm. The giant punches at him, and hits his own head: the helm rings like a bell ---- */
    const tB = t17 + vd('6.17') + 1.0, tHa = tB + 2.12, tHb = tB + 2.4, HORN = { hL: Sp('Vh', -0.04, 0.37, -0.27), hR: Sp('Vh', -0.04, 0.37, 0.27) }, SHO = { fL: Sp('Vc', -0.02, 0.44, -0.3), fR: Sp('Vc', -0.02, 0.44, 0.3) };
    km({ t: tB, p: [-1.75, 0.44, 0], lean: 0.5, sp: [0.4, 0, 0], yaw: -0.45 }, { t: tB + 0.14, fwL: 1, fwR: 1, fpL: 0, fpR: 0 }, { t: tB + 0.18, fwL: 0, fwR: 0, fpL: -0.7, fpR: -0.7 },
      ...arc(tB + 0.15, 0.4, [-1.75, 0.5, 0], [-0.4, 0.5, 0.12], 0.4, 5), { t: tB + 0.35, yaw: 0, lean: 0.7, sp: [0.1, 0, 0], hL: [0.5, 0.2, -0.25], hR: [0.5, 0.2, 0.25], fL: Sp('p', -0.1, -0.5, -0.1), fR: Sp('p', -0.16, -0.48, 0.1), tl: [0.3, 0.05, 0.3] },
      { t: tB + 0.55, lean: 0.5, sp: [0.45, 0, 0], fL: [-0.2, 0, -0.02], fR: [-0.52, 0, 0.26], fwL: 1, fwR: 1, fpL: 0, fpR: 0, hL: [0.3, -0.2, -0.3], hR: [0.3, -0.2, 0.3] }, { t: tB + 0.62, fwL: 0, fwR: 0, fpL: -0.9, fpR: -0.9 },
      ...arc(tB + 0.6, 0.55, [-0.4, 0.5, 0.12], [1.0, 2.7, 0.42], 0.5, 6),      /* up past his left side */
      { t: tB + 0.85, lean: 0.2, sp: [0.1, 0, 0], hd: [-0.4, 0, 0], hL: [0.3, 0.5, -0.3], hR: [0.3, 0.5, 0.3], fL: Sp('p', 0.1, -0.5, -0.12), fR: Sp('p', 0, -0.55, 0.12), tl: [0.9, 0.1, 0.4], jaw: 0.5 },
      { t: tB + 0.92, tlw: 0, tlp: Sp('Vh', -0.03, 0.45, -0.29), ride: 0 }, { t: tB + 1.05, tlw: 1, tlp: Sp('Vh', -0.03, 0.45, -0.29) },      /* his tail takes the horn, and brings him round on to the shoulders */
      Object.assign({ t: tB + 1.4, ride: 1, rp: [-0.22, 0.86, 0], lean: 0.75, roll: 0, sp: [0.5, 0, 0], hd: [0.3, 0, 0], gL: 0.9, gR: 0.9, sL: 0.2, sR: 0.2, kL: [0.6, 0.5, -1], kR: [0.6, 0.5, 1], fwL: 0, fwR: 0, fpL: -0.3, fpR: -0.3, jaw: 0.2, e: 'out' }, HORN, SHO),
      { t: tB + 1.24, fL: Sp('Vc', -0.02, 0.66, -0.3), fR: Sp('Vh', -0.3, 0.34, 0.04), e: 'lin' },      /* (his feet on the way there: the near one comes down on its shoulder from above, the far one goes round behind the helm, not through it) */
      { t: tB + 1.45, tlw: 1 }, { t: tB + 1.7, tlw: 0, tl: [0.9, 0.1, 0.5] },
      Object.assign({ t: tB + 1.85, lean: 0.75, sp: [0.5, 0, 0], gL: 0.9, gR: 0.9 }, HORN),
      /* The rake. His left hand keeps its horn. His right goes over the top of the helm and down the face to the far cheek, sets its claws there, and he PULLS: up across the mask, the visor and the brow, rearing back with it,
         and the giant's head comes up with the pull. As for the forearm (31a): from tHa to tHb the hand is where `update` puts it, its claws on the line Gr.scar.helm gives, and the furrows are laid where the points were
         measured to go (tools/scar.py), there as far as the claws have got (sc2c). */
      { t: tB + 1.96, hR: Sp('Vh', 0.2, 0.5, 0.16), eR: [-0.2, 0.3, 0.9], gR: 0.3, sR: 0.45, cg: 0.6, lean: 0.9, sp: [0.62, 0, 0], hd: [0.5, 0, 0], jaw: 0.6, e: 'out' },      /* up, and over */
      { t: tHa, hR: Sp('Vh', 0.282, 0.194, 0.03), eR: [0.2, 0.4, 0.9], gR: 0.3, sR: 0.45, lean: 1.05, sp: [0.75, -0.15, 0], hd: [0.6, 0, 0], cg: 3, e: 'io' },      /* (the wrist at each end of the rake: where palmAt has it, as tools/scar.py prints it) */
      { t: tHb, hR: Sp('Vh', 0.326, 0.414, 0.125), gR: 0.3, sR: 0.45, lean: 0.7, sp: [0.4, 0.12, 0], hd: [0.4, 0, 0], cg: 3, e: 'in' },
      { t: tHb + 0.13, hR: Sp('Vh', 0.3, 0.68, 0.32), eR: [0.1, 0.4, 0.9], gR: 0.3, sR: 0.45, lean: 0.62, sp: [0.35, 0.2, 0], cg: 2, jaw: 0.8, e: 'out' },      /* torn free: the hand goes on up */
      Object.assign({ t: tB + 2.72, lean: 0.8, sp: [0.55, 0, 0], hd: [0.6, 0, 0], gL: 0.9, gR: 0.9, sL: 0.2, sR: 0.2, cg: 1, jaw: 0.35, eR: [-0.5, -0.8, 0.25] }, HORN),
      /* the fist is coming: he is gone, over the giant's back */
      Object.assign({ t: tB + 3.02, ride: 1, lean: 0.6, sp: [0.3, 0, 0], hd: [0.2, 0.5, 0] }, SHO), { t: tB + 3.1, ride: 0, p: [1.6, 2.5, 0], yaw: PI, fwL: 0, fwR: 0 },      /* (SHO: his feet stay on the shoulders until he goes. Without it they slid, the whole of the ride, towards where they are in the leap after it: through the pauldrons and into the chest) */
      ...arc(tB + 3.1, 0.55, [1.6, 2.5, 0], [3.3, 0.5, 0.2], 0.45, 6), { t: tB + 3.3, lean: -0.3, sp: [-0.2, 0, 0], hd: [0.3, 0, 0], hL: [0.3, 0.4, -0.4], hR: [0.3, 0.4, 0.4], gL: 0.3, gR: 0.3, sL: 1, sR: 1, fL: Sp('p', 0.3, -0.4, -0.12), fR: Sp('p', 0.25, -0.44, 0.12), tl: [0.3, 0.05, 0.3], jaw: 0.5 },
      Object.assign({ t: tB + 3.68, e: 'in' }, stanceM([3.3, 0.2], PI)), { t: tB + 3.8, p: [3.3, 0.47, 0.2] }, { t: tB + 4.0, p: [3.3, 0.53, 0.2] });
    kg({ t: tB + 0.3, hL: VS.hL, hR: VS.hR, eL: VS.eL, eR: VS.eR, hd: [0.3, 0, 0], gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1 }, { t: tB + 0.7, hL: [0.5, 0.0, -0.45], hR: [0.5, 0.0, 0.45], eL: [-0.5, -0.5, -0.7], eR: [-0.5, -0.5, 0.7], gL: 0.3, gR: 0.3, sL: 1, sR: 1, hd: [0.2, 0.2, 0], sp: [0.16, 0, 0] },      /* hands, to catch what is coming */
      { t: tB + 1.1, hd: [-0.45, 0.4, 0], sp: [-0.05, 0.2, 0], hL: [0.4, 0.4, -0.5], hR: [0.4, 0.2, 0.5] }, { t: tB + 1.5, hd: [-0.3, 0.6, 0], p: [1.3, 1.12, 0], sp: [-0.05, 0.2, 0] }, { t: tB + 1.6, p: [1.3, 1.07, 0], sp: [0.14, 0, 0], e: 'out' },      /* something has landed on him */
      { t: tB + 1.85, p: [1.3, 1.12, 0], hd: [0.1, -0.55, 0], sp: [0.08, 0, 0], hL: [0.45, -0.2, -0.4], hR: [0.45, -0.2, 0.4] }, { t: tB + 2.1, hd: [0.1, 0.5, 0] },
      { t: tHa, hd: [0.1, 0.15, 0], glow: 26 }, { t: tHb, hd: [-0.2, -0.1, 0], glow: 36, sp: [-0.08, 0, 0], e: 'in' }, { t: tB + 2.7, hd: [-0.1, 0, 0], glow: 22, sp: [0.05, 0, 0], hR: [0.45, -0.2, 0.4], eR: [-0.5, -0.5, 0.7] },      /* claws across the mask: his head comes up with them */
      { t: tHa, sc2: 0, sc2c: 0 }, { t: tHa + 0.02, sc2: 4.5, e: 'lin' }, { t: tHb, sc2: 4.5, sc2c: 1, e: 'lin' }, { t: tB + 3.4, sc2: 2.4 },
      { t: tB + 2.85, hR: [0.25, 0.3, 0.98], eR: [-0.3, 0.3, 1], gR: 0.92, sR: 0.1, sp: [0, -0.35, 0], hd: [-0.1, -0.2, 0] },      /* that fist goes out, and round, at what is sitting on his head */
      { t: tB + 3.12, hR: [0.03, 0.72, 0.16], eR: [-0.2, 0.5, 1], sp: [0.05, 0.3, 0], e: 'in' },      /* and lands on his head */
      { t: tB + 3.16, hd: [0.2, 0.35, -0.5], p: [1.3, 1.12, 0], glow: 40, e: 'out' }, { t: tB + 3.45, hR: [0.3, 0.3, 0.7], eR: [-0.4, -0.2, 0.9], p: [1.36, 1.1, -0.06] },
      { t: tB + 4.0, hR: [0.35, -0.3, 0.6], hL: [0.35, -0.3, -0.6], eL: [-0.5, -0.5, -0.7], eR: [-0.5, -0.5, 0.7], gL: 0.4, gR: 0.4, sL: 0.6, sR: 0.6 });
    { const tH = tB + 3.2; for (let i = 0; i < 20; i++) { const A = 0.4 * Math.exp(-i * 0.16), s = i % 2 ? 1 : -1; kg({ t: tH + i * 0.085, e: 'lin', hd: [0.12, 0.3 * A * s, 0.9 * A * s], sp: [0.04, 0, 0.18 * A * -s], glow: i % 2 ? 12 : 30 }); } kg({ t: tH + 1.8, hd: [0.15, 0, 0], sp: [0.06, 0, 0], glow: 20, p: [1.3, 1.12, 0] }); }
    cue(tB + 0.15, (k, a) => k.whoosh(a, 0.8)); cue(tB + 0.6, (k, a) => k.whoosh(a, 1.1)); cue(tB + 1.05, (k, a) => k.pat(a)); cue(tB + 1.5, (k, a) => k.step(a, 0.8));
    cue(tHa, (k, a) => { k.shing(a, 0.9, 0.9); k.squeak(a, tHb - tHa, 3); }); cue(tHb - 0.06, (k, a) => k.rip(a)); cue(tB + 2.9, (k, a) => k.whoosh(a, 1.5, true));      /* (no flash over the rake: it is there to be seen) */
    cue(tB + 3.12, (k, a) => { k.punch(a, 1.3, true); k.bell(a, 196, 3.2, 0.16); k.bell(a + 0.01, 277.2, 2.6, 0.08); }); flash(tB + 3.12, 0.3, 0.2); shake(tB + 3.12, 0.06, 0.6); cue(tB + 3.68, (k, a) => k.step(a, 0.6));

    spark(tCb, [0.7, 0.9, -0.08], 12, GOLD, 0.7); spark(tB + 3.12, [1.3, 2.42, 0.12], 30, VIO, 1.2);
    SPK.push({ t: tHa, dt: tHb - tHa, at: [1.1, 2.24, 0], n: 34, dir: [-0.6, -1, 0], cone: 0.6, v: [0.8, 3.5], life: [0.12, 0.4], size: [0.008, 0.003], g: 9, drag: 2.5, col: [6, 3.6, 1.2], a: 1, jit: 0.05 });      /* (the rake: out of the mask, and down) */

    /* ---- 31c. The arch. Manny goes to it and waits under it; the giant comes with his fist full; the fist finds the pillar; the lintel comes down round his horns. "I meant to do that." He pulls it off ---- */
    const A0 = TAU + PI, tC = tB + 4.2, PX = 12.75, PZ = 3.416;      /* A0: the way the giant faces (-X), as his keys have counted it so far · the pillar that goes: the one at 15 degrees */
    const DST = [], dust = (o) => DST.push(Object.assign({ n: 20, dt: 0, dir: [0, 1, 0], cone: 1, v: [1, 3], life: [1, 2], size: [0.3, 1.2], g: -0.1, drag: 2.4, col: SAND, a: 0.3, jit: 0.3, jy: 0.3 }, o));
    const dC = (() => { const a = [3.3, 0.2], b = [11.75, 2.45], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L }; })();
    km({ t: tC + 0.2, p: [3.3, 0.53, 0.2], yaw: PI - 0.45, lean: HS.lean }, { t: tC + 0.42, p: [3.3, 0.45, 0.2], yaw: PI * 0.5, lean: 0.6, e: 'in' });
    const tRun = bound4(KM, tC + 0.5, dC.a[0], dC.a[1], dC.d[0], dC.d[1], 4, (dC.L - 0.05) / 4); for (let i = 0; i < 4; i++) cue(tC + 0.5 + i * 0.4, (k, a) => k.step(a, 0.45));
    const psiW = PI - 0.26, cw = Math.cos(psiW), sw = Math.sin(psiW), cWait = [11.95, 2.5], Ww = (a, s2) => [cWait[0] + a * cw + s2 * sw, 0, cWait[1] - a * sw + s2 * cw];
    const STAND = { lean: 0.06, roll: 0, sp: [0.05, 0, 0], hd: [0.05, 0, 0], hL: [0.05, -0.62, -0.3], hR: [0.05, -0.62, 0.3], eL: [-0.5, -0.4, -0.8], eR: [-0.6, -0.3, 0.75], wL: [0, 0, 0], wR: [0, 0, 0], kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.25], fwL: 1, fwR: 1, fpL: 0, fpR: 0, jaw: 0, brow: 0.6, lid: [0.3, 0.5], glow: 1.4, cg: 0.4 };
    km({ t: tRun + 0.12, fwL: 0, fwR: 0 }, Object.assign({ t: tRun + 0.55, p: [cWait[0], 0.67, cWait[1]], yaw: psiW, fL: Ww(0.05, -0.13), fR: Ww(-0.05, 0.13), fyL: psiW, fyR: psiW, tl: [0.7, 0.1, 0.5] }, STAND, CLAWS));      /* up on his feet under the arch, turned to face what is coming */
    for (let i = 0; i < 9; i++) km({ t: tRun + 0.9 + i * 0.5, tl: [i % 2 ? 0.85 : 0.55, 0.1, 0.5] });
    km({ t: tRun + 1.4, hd: [0.05, 0, 0] }, { t: tRun + 1.9, hd: [0, 0, 0.16], brow: 0.3 }, { t: tRun + 3.2, hd: [0, 0, 0.16] });
    const tGt = tC + 1.9, psiG = A0 + PI - 0.2;
    kg({ t: tGt - 0.2, hL: [0.35, -0.3, -0.6], hR: [0.35, -0.3, 0.6], hd: [0.15, 0, 0], lean: 0.06, sp: [0.06, 0, 0], charge: 2.5 }, { t: tGt + 0.5, hd: [0.2, 0.7, 0], sp: [0.06, 0.3, 0] });      /* his head goes round first */
    GST.length = 0; const tGs = gWalk(KG, tGt, [[1.3, 0], A0], [[[1.35, 0.06], A0 + PI / 2], [[1.5, 0.04], psiG]], 0.3);
    kg({ t: tGs, hd: [0.3, 0, 0], sp: [0.2, 0, 0], lean: 0.14, hR: VS.hR, eR: VS.eR, hL: [-0.22, -0.7, -0.56], eL: [-0.9, 0.1, -0.5], gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1, glow: 26 }, { t: tGs + 3.4, charge: 75, e: 'lin' });
    const arr = gGo(KG, tGs, [1.5, 0.04], psiG, 11, 0.905, 0.36), sA = gStance(arr.c, psiG), tP = arr.t + 0.55, psiP = A0 + PI - 0.604, tHit = tP + 0.85, t18 = tHit + 2.7, tT = t18 + vd('6.18') + 0.5, tD = tT + 1.9;
    kg({ t: arr.t + 0.02, lean: 0.14, sp: [0.2, 0, 0], hL: [-0.22, -0.7, -0.56], eL: [-0.9, 0.1, -0.5], hd: [0.3, 0, 0] },
      { t: arr.t + 0.34, p: [arr.c[0] - 0.08, 1.02, arr.c[1]], yaw: psiG, lean: 0.2, sp: [0.2, 0.75, 0], hL: [-0.4, -0.2, -0.62], eL: [-0.9, 0.3, -0.5], hd: [0.3, -0.5, 0], charge: 90, glow: 30 },      /* back, and round */
      { t: tP, p: [11.78, 1.0, 2.75], yaw: psiP, lean: 0.45, sp: [0.3, -0.55, 0], hL: Wd(12.42, 1.7, 3.2), eL: [-0.2, -0.9, -0.5], hR: [-0.2, -0.4, 0.6], hd: [0.15, 0.2, 0], e: 'in' },      /* and all of him behind it */
      { t: tP + 0.12, charge: 90, hL: Wd(12.42, 1.7, 3.2) }, { t: tP + 0.35, charge: 2.5 },
      { t: tP + 0.5, p: [12.3, 1.08, 2.45], lean: 0.12, sp: [0.1, 0, 0], hL: [0.3, -0.5, -0.5], eL: [-0.5, -0.5, -0.7], hR: [0.2, -0.6, 0.55], hd: [0.2, 0.2, 0], glow: 16 },      /* nothing was there to stop him: he is through, and under the lintel */
      { t: tP + 0.72, hd: [-0.75, 0, 0], sp: [-0.12, 0, 0], lean: 0 },      /* up: what is that noise */
      { t: tHit - 0.02, p: [12.3, 1.1, 2.45], hL: [0.3, -0.5, -0.5], hR: [0.2, -0.6, 0.55], gL: 0.92, gR: 0.92 },
      { t: tHit + 0.07, p: [12.3, 0.93, 2.45], lean: 0.1, sp: [0.3, 0, 0], hd: [0.3, 0, 0], hL: [0.25, -0.2, -0.95], hR: [0.25, -0.2, 0.95], eL: [-0.5, 0.2, -0.8], eR: [-0.5, 0.2, 0.8], gL: 0.3, gR: 0.3, sL: 1, sR: 1, glow: 34, e: 'out' },      /* and it is on him */
      { t: tHit + 0.9, p: [12.3, 1.06, 2.45], sp: [0.12, 0, 0], hd: [0.1, 0, 0], glow: 14 }, { t: tHit + 1.5, hd: [0.1, -0.5, 0] }, { t: tHit + 2.0, hd: [0.1, 0.5, 0] },
      { t: tHit + 2.5, hd: [0, 0, 0], hL: [0.3, -0.45, -0.7], hR: [0.3, -0.45, 0.7], eL: [-0.5, -0.4, -0.7], eR: [-0.5, -0.4, 0.7], gL: 0.9, gR: 0.9, sL: 0.1, sR: 0.1 },
      { t: t18 + 0.2, hd: [-0.12, 0.35, 0], sp: [0.02, 0.15, 0], p: [12.3, 1.1, 2.45] }, { t: t18 + vd('6.18') + 0.3, hd: [-0.12, 0.35, 0], sp: [0.02, 0.15, 0] },      /* "I meant to do that." */
      { t: tT + 0.35, hL: [0.02, 0.4, -0.66], hR: [0.02, 0.4, 0.66], eL: [-0.4, -0.5, -0.8], eR: [-0.4, -0.5, 0.8], gL: 0.4, gR: 0.4, sL: 0.6, sR: 0.6, hd: [0.2, 0, 0], sp: [0.1, 0, 0] },      /* he takes hold of it */
      { t: tT + 0.8, glow: 34, sp: [0.16, 0, 0], hL: [0.02, 0.4, -0.66], hR: [0.02, 0.4, 0.66] }, { t: tT + 0.9, hL: [0.02, 0.4, -1.0], hR: [0.02, 0.4, 1.0], sp: [-0.1, 0, 0], hd: [-0.2, 0, 0], e: 'out' },      /* and it comes apart */
      { t: tT + 1.6, hL: VS.hL, hR: VS.hR, eL: VS.eL, eR: VS.eR, gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1, sp: [0.1, 0, 0], hd: [0.2, 0, 0], glow: 24 });
    kg({ t: tP - 0.2, fL: sA.fL, fyL: psiG + 0.2 }, { t: tP - 0.1, fL: [(sA.fL[0] + 12.0) / 2, 0.12, (sA.fL[2] + 2.5) / 2] }, { t: tP, fL: [12.0, 0, 2.5], fyL: psiP + 0.2 }); gStep(KG, 'R', tP + 0.12, 0.3, sA.fR, [12.2, 0, 2.15], psiG - 0.2, psiP - 0.2);
    const stepsC = GST.slice(); for (const t of stepsC) cue(t, (k, a) => k.step(a, 1.1)); cue(tGs + 0.2, (k, a) => k.charge(a, 3.4, 0.5)); cue(tP - 0.2, (k, a) => k.whoosh(a, 1.7, true));
    cue(tP, (k, a) => k.blow(a)); flash(tP, 0.55, 0.3); shake(tP, 0.22, 0.9); cue(tHit, (k, a) => { k.slam(a); k.punch(a + 0.02, 1.2, true); }); shake(tHit, 0.16, 0.7); flash(tHit, 0.2, 0.2);
    cue(tT + 0.35, (k, a) => k.creak(a, 3)); cue(tT + 0.9, (k, a) => { k.knock(a, 1.6); k.thud(a + 0.45, 0.8); k.thud(a + 0.6, 0.7); });
    spark(tP, [12.42, 1.7, 3.2], 70, VIO, 1.6); spark(tP, [12.42, 1.7, 3.2], 30, WHITE, 1.2);
    dust({ t: tP, at: [PX, 2.6, PZ], n: 70, v: [1.5, 6], life: [1.2, 2.8], size: [0.5, 2.6], a: 0.34, jit: 0.6, jy: 3 }); dust({ t: tP, at: [PX, 1.8, PZ], n: 50, cone: 0.8, v: [3, 9], life: [0.7, 1.5], size: [0.035, 0.03], g: 9.8, drag: 0.4, col: CHIP, a: 1, jit: 0.4, jy: 4 });
    dust({ t: tHit, at: [12.4, 2.3, 2.4], n: 46, v: [1.5, 5], life: [1.1, 2.4], size: [0.4, 2.0], a: 0.32, jit: 0.6, jy: 1 }); dust({ t: tHit, at: [12.6, 0.2, 0.6], n: 30, flat: 0.3, v: [1.5, 5], life: [1, 2.2], size: [0.3, 1.6], a: 0.3, jit: 1.2, jy: 0.1 });
    dust({ t: tT + 0.9, at: [12.3, 2.3, 2.45], n: 20, v: [1, 3], life: [0.7, 1.4], size: [0.2, 0.9], a: 0.25 });
    /* Manny is not there when the fist comes: up, and down again on the Ring's side of him */
    const psiD = -1.144;
    km({ t: tP - 0.24, p: [cWait[0], 0.55, cWait[1]], lean: 0.3, sp: [0.3, 0, 0], hd: [0, 0, 0] }, { t: tP - 0.12, fwL: 1, fwR: 1, fpL: 0, fpR: 0 }, { t: tP - 0.08, fwL: 0, fwR: 0, fpL: -0.8, fpR: -0.8 },
      ...arc(tP - 0.12, 0.54, [cWait[0], 0.6, cWait[1]], [11.3, 0.5, 0.3], 1.0, 6), { t: tP + 0.14, yaw: psiW + 1.2, lean: 0.9, sp: [0.3, 0, 0], hL: [0.4, 0.2, -0.4], hR: [0.4, 0.2, 0.4], fL: Sp('p', 0.2, -0.35, -0.12), fR: Sp('p', 0.1, -0.4, 0.12), tl: [0.3, 0.05, 0.3], hd: [-0.3, 0, 0] },
      Object.assign({ t: tP + 0.44, e: 'in' }, stanceM([11.3, 0.3], psiD + TAU)), { t: tHit + 0.3, hd: [-0.6, 0.3, 0], brow: 0.2 },
      { t: tHit + 1.2, p: [11.3, 0.62, 0.3], lean: 0.1, sp: [0.1, 0, 0], hd: [-0.35, 0.45, 0.2], hL: [0.05, -0.6, -0.3], hR: [0.05, -0.6, 0.3], brow: -0.1, lid: [0.2, 0.4], jaw: 0.05, e: 'io' },      /* up off his hands, to look at that */
      { t: t18 + 0.6, hd: [-0.35, 0.45, 0.2] }, { t: t18 + 1.1, hd: [-0.3, 0.45, -0.2], brow: 0.35, lid: [0.42, 0.5] }, { t: tT + 0.4, hd: [-0.3, 0.45, -0.2] });
    for (let i = 0; i < 12; i++) km({ t: tP + 0.9 + i * 0.5, tl: [i % 2 ? 0.8 : 0.5, 0.1, 0.5] });
    /* what is broken: the stump of the pillar, the stub of the lintel on the other one, and what lies about */
    const stone = M.stone, brokenG = new T.Group(), beamP = new T.Group(), beam = mesh(place(new T.BoxGeometry(1.12, 0.5, 5.616), 0, 0, 2.808), stone, true), lying = mesh(place(new T.BoxGeometry(1.12, 0.5, 3.0), 0, 0, 0), stone, true), collar = [0, 1].map(() => new T.Group());
    { const bits = [], uvs = (g, su, sv) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv); return g; }, h = 1.75, r = rng(61);
      bits.push(uvs(place(new T.CylinderGeometry(0.80, 0.86, 0.24, 24), PX, 0.12, PZ), 1.6, 0.1), uvs(place(new T.CylinderGeometry(0.62, 0.78, 0.2, 24), PX, 0.34, PZ), 1.3, 0.1));
      const sh = new T.CylinderGeometry(0.45, 0.52, h - 0.44, 64, 1, true), p = sh.attributes.position;
      for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), f = 1 - 0.05 * Math.pow(0.5 + 0.5 * Math.cos(a * 16), 0.6); let y = p.getY(k); if (y > 0) y -= 0.1 + 0.55 * vnp(((a + PI) / TAU) * 9 + 2.3, 2, 9); p.setXYZ(k, p.getX(k) * f, y, p.getZ(k) * f); }
      sh.computeVertexNormals(); bits.push(uvs(place(sh, PX, 0.44 + (h - 0.44) / 2, PZ), 1, (h - 0.44) / 3), place(ball(0.44, 0.2, 0.44, 12, 6), PX, h - 0.5, PZ));
      bits.push(uvs(place(new T.BoxGeometry(1.12, 0.5, 2.616), PX, 5.97, -2.808), 0.3, 0.7));
      for (const [x, z, L, ry] of [[14.0, 4.3, 1.0, 0.4], [14.4, 2.5, 0.8, 1.9], [13.0, 5.2, 0.9, 2.6]]) bits.push(uvs(place(new T.CylinderGeometry(0.47, 0.47, L, 20), x, 0.45, z, PI / 2, 0, ry), 1, 0.3));
      for (let i = 0; i < 14; i++) { const a = r() * TAU, d = 0.7 + r() * 1.9, s2 = 0.07 + r() * 0.16, k = i * 5; bits.push(place(blob(7, 5, (dd, q) => q.copy(dd).multiplyScalar(s2 * (0.7 + 0.6 * vn3(dd.x * 2 + k, dd.y * 2, dd.z * 2)))), PX + Math.cos(a) * d * 0.9 + 0.3, s2 * 0.5, PZ + Math.sin(a) * d, r() * 3, r() * 3, 0, 1, 0.75, 1.2)); }
      brokenG.add(mesh(merge(bits), stone, true));
      /* the collar: a length of the lintel with a hole knocked through it, in two halves (it comes apart down the middle). x: the way he faces; z: across his shoulders */
      for (const sd of [-1, 1]) collar[sd < 0 ? 0 : 1].add(mesh(merge([place(new T.BoxGeometry(0.26, 0.26, 0.75), 0.43, 0, sd * 0.375), place(new T.BoxGeometry(0.26, 0.26, 0.75), -0.43, 0, sd * 0.375), place(new T.BoxGeometry(0.6, 0.26, 0.38), 0, 0, sd * 0.56)]), stone, true)); }      /* (a slab of it, half the lintel's depth: at its whole depth it stood up to the top of his helm, and was a block with horns) */
    beamP.position.set(PX, 5.97, -1.5); beamP.add(beam); lying.position.set(PX - 0.15, 0.25, 0.25); lying.rotation.y = 0.1; fxG.add(brokenG, beamP, lying, collar[0], collar[1]);
    const _cp = new V3(), _cq = new Q4(), _cs = new V3(), _co = new V3(), CAT = [[13.6, 0.21, 0.9, 0.6], [11.3, 0.21, 4.3, 2.2]];      /* CAT: where the two halves of the collar come to lie: x, y, z, and how they are turned */

    /* ---- 31d. The middle of the Ring again. The fist fills a third time; the same uppercut. "Not again!" "Yes. Again." He lands on the fist and is thrown, on purpose: up through the cloud; over; and down claws first, the way the giant came.
       He hits the chest plate, and it cracks from collar to belt; gold light runs out through the joints of the floor ---- */
    const LB = -TAU, t19 = tD + 0.9, t20 = tD + 2.2, tJ = tD + 3.5, tTB = tJ + 0.97, tL = tTB + 0.14, tV = tL + 3.7, tI = tV + 1.5, TT = tI + 6.2;      /* LB: his lean has gone once round (the old film's back flip), and his keys count from there */
    { const st = O.stateAt([Object.assign({ t: 0 }, HS), ...O.HOLD.first, ...O.HOLD.last], 4.62);
      km(Object.assign({ t: tD, e: 'hold' }, st, CLAWS, { glow: 1.6, cg: 0.6, brow: 1, lid: [0.3, 0.5], jaw: 0.1, ride: 0, tlw: 0 }), { t: t20 + 0.9, hd: st.hd, brow: 1 }, { t: t20 + 1.15, hd: [st.hd[0] - 0.1, st.hd[1], 0], glow: 2.2 });
      for (const k of O.seg(O.HOLD.last.filter((q) => q.t > 4.7 && q.t < 5.3), tJ - 4.78)) { const c = Object.assign({}, k); delete c.gL; delete c.gR; delete c.sL; delete c.sR; km(c); } }
    km({ t: tJ + 0.74, p: [-0.2, 1.95, 0.25], lean: LB + 0.1, sp: [0.1, 0, 0], hL: [0.2, 0.2, -0.6], hR: [0.2, 0.2, 0.6], fL: Sp('p', 0.06, -0.4, -0.1), fR: Sp('p', 0.06, -0.4, 0.1), hd: [-0.2, 0.3, 0], jaw: 0.4, tl: [0.5, 0.08, 0.3], e: 'out' },
      { t: tTB, p: [0.2, 2.1, 0.3], lean: LB + 0.3, sp: [0.3, 0, 0], hL: [0.3, 0.0, -0.55], hR: [0.3, 0.0, 0.55], fL: Sp('p', 0.05, -0.42, -0.1), fR: Sp('p', 0.05, -0.42, 0.1), fpL: 0, fpR: 0, hd: [-0.3, 0, 0], brow: 1, e: 'lin' },      /* on the fist, as it comes */
      { t: tL, p: [0.72, 3.2, 0.32], lean: LB, sp: [-0.1, 0, 0], hL: [-0.05, -0.5, -0.4], hR: [-0.05, -0.5, 0.4], fL: Sp('p', 0, -0.6, -0.08), fR: Sp('p', 0, -0.6, 0.08), fpL: -1, fpR: -1, hd: [-0.5, 0, 0], jaw: 0.5, glow: 2.2, e: 'lin' },      /* and off the top of it */
      { t: tL + 2.6, p: [0.4, 92, 0.3], e: 'out' }, { t: tL + 2.2, lean: LB - 0.15, hL: [0.1, -0.2, -0.7], hR: [0.1, -0.2, 0.7], hd: [-0.3, 0, 0], jaw: 0.2, sp: [-0.1, 0, 0] },
      { t: tL + 3.1, p: [0.55, 92.6, 0.3], lean: LB + 0.9, sp: [0.6, 0, 0], hL: [0.4, -0.1, -0.3], hR: [0.4, -0.1, 0.3], fL: Sp('p', 0.25, -0.3, -0.1), fR: Sp('p', 0.25, -0.3, 0.1), fpL: 0, fpR: 0, hd: [0.3, 0, 0], jaw: 0.1 },      /* over */
      { t: tV, p: [0.8, 92.2, 0.2], lean: LB + PI - 0.15, sp: [0.2, 0, 0], hL: [0.3, 0.5, -0.2], hR: [0.3, 0.5, 0.2], fL: Sp('p', 0.1, -0.5, -0.08), fR: Sp('p', 0.1, -0.5, 0.08), hd: [-0.3, 0, 0] },
      { t: tV + 0.25, lean: LB + PI, sp: [-0.05, 0, 0], hL: [0.12, 0.78, -0.13], hR: [0.12, 0.78, 0.13], eL: [-0.6, 0.6, -0.5], eR: [-0.6, 0.6, 0.5], fL: Sp('p', 0, -0.63, -0.07), fR: Sp('p', 0, -0.63, 0.07), fpL: -1, fpR: -1, hd: [-0.65, 0, 0], jaw: 1, brow: 1, glow: 2.6, cg: 3, tl: [0.2, 0.03, 0.2] },      /* and down, claws first */
      { t: tI, p: [0.62, 1.78, 0.02], e: 'in3' }, { t: tI + 0.001, lean: LB + PI, hL: [0.12, 0.78, -0.13], hR: [0.12, 0.78, 0.13] },
      { t: tI + 0.1, p: [0.45, 1.95, 0.03], lean: LB + PI + 0.9, sp: [0.5, 0, 0], hL: [0.3, 0.2, -0.3], hR: [0.3, 0.2, 0.3], fL: Sp('p', 0.2, -0.35, -0.1), fR: Sp('p', 0.2, -0.35, 0.1), fpL: 0, fpR: 0, jaw: 0.4, cg: 1.5, e: 'out' },
      ...arc(tI + 0.1, 0.52, [0.45, 1.95, 0.03], [-1.7, 0.56, 0.02], 0.6, 6), { t: tI + 0.4, lean: LB + TAU - 0.2, sp: [0.2, 0, 0], eL: HS.eL, eR: HS.eR },
      Object.assign({ t: tI + 0.64, e: 'in' }, stanceM([-1.75, 0], 0), { lean: LB + TAU + HS.lean }), { t: tI + 0.8, p: [-1.75, 0.47, 0] }, { t: tI + 1.1, p: [-1.75, 0.53, 0] },
      { t: tI + 2.4, p: [-1.75, 0.53, 0], lean: LB + TAU + HS.lean, sp: HS.sp, hd: HS.hd }, Object.assign({ t: tI + 3.3, p: [-1.72, 0.67, 0], yaw: -0.2, lean: LB + TAU + 0.06 }, STAND, CLAWS, { brow: 0.7, glow: 1.6 }), { t: TT, glow: 1.4 });
    cue(tJ + 0.06, (k, a) => k.whoosh(a, 0.9)); cue(tJ + 0.35, (k, a) => k.step(a, 0.5)); cue(tJ + 0.49, (k, a) => k.whoosh(a, 0.9));
    /* the giant: in from the arch, the fist filling; the old film's blow, with Manny on the fist this time */
    kg({ t: tD - 0.001, p: [12.3, 1.12, 2.45] }, Object.assign({ t: tD, e: 'hold' }, VS, gStance([5.2, 0], PI), { p: [5.2, 1.12, 0], yaw: PI, lean: 0.12, roll: 0, sp: [0.16, 0, 0], hd: [0.3, 0, 0], hL: [-0.22, -0.7, -0.56], eL: [-0.9, 0.1, -0.5], glow: 24, charge: 20, sc1: 2.4, sc2: 2.4, sc3: 0, free: 2 }), { t: tTB - 0.9, charge: 70, e: 'lin' });
    GST.length = 0; const inn = gGo(KG, tD + 0.05, [5.2, 0], PI, 5, 1.045, 0.36); for (const t of GST) cue(t, (k, a) => k.step(a, 1.2));
    { const W5 = { p: [0.98, 0.98, 0], yaw: PI, lean: 0.26, sp: [0.3, 0.75, 0], hd: [0.1, -0.55, 0], hR: [0.52, -0.2, 0.3], hL: [-0.22, -0.7, -0.56], eL: [-0.9, 0.1, -0.5] };
      kg(Object.assign({ t: inn.t + 0.5, glow: 14 }, W5), Object.assign({ t: tTB - 0.75, glow: 18 }, W5));
      for (const k of O.seg(O.VOLD.last.filter((q) => q.t > 5.01 && q.t < 5.76), tTB - 5.75)) kg(k.hL && k.hL.s === 'Hr' ? Object.assign({}, k, { hL: Sp('Hr', 0.05, -0.46, 0) }) : k); }
    kg({ t: tL, p: [0.92, 1.175, 0], lean: -0.05, sp: [-0.22, -0.8, 0], hL: Sp('Hr', 0.05, -0.5, 0), eL: [-0.6, 0.5, -0.6], hR: [-0.25, -0.35, 0.5], hd: [-0.6, 0, 0], charge: 90, e: 'lin' }, { t: tL + 0.14, hL: [0.2, 0.93, -0.32] },
      { t: tL + 1.4, p: [0.92, 1.175, 0], lean: -0.05, sp: [-0.22, -0.8, 0], hL: [0.2, 0.93, -0.32], eL: [-0.6, 0.5, -0.6], hR: [-0.25, -0.35, 0.5], charge: 30, glow: 22 },
      { t: tL + 2.6, p: [0.95, 1.12, 0], lean: 0.05, sp: [0.04, 0.1, 0], hL: VS.hL, eL: VS.eL, hR: VS.hR, hd: [-0.55, 0, 0], charge: 2.5, glow: 8 }, { t: tV + 0.3, hd: [-0.55, 0, 0], sp: [0.04, 0.1, 0], lean: 0.05 },
      { t: tV + 0.8, hd: [-0.78, 0, 0], sp: [-0.14, 0, 0], lean: -0.04, glow: 14 },      /* that noise again; from above */
      { t: tV + 1.3, hL: [0.3, 0.3, -0.7], hR: [0.3, 0.3, 0.7], eL: [-0.5, 0.2, -0.8], eR: [-0.5, 0.2, 0.8], gL: 0.3, gR: 0.3, sL: 1, sR: 1, sp: [-0.2, 0, 0], p: [0.95, 1.12, 0] },      /* his hands come up: too late, and too wide */
      { t: tI + 0.07, p: [1.42, 1.05, 0], lean: -0.22, sp: [-0.3, 0, 0], hd: [-0.4, 0, 0], hL: [0.2, 0.1, -0.98], hR: [0.2, 0.1, 0.98], glow: 46, e: 'out' },
      { t: tI - 0.01, sc3: 0 }, { t: tI + 0.05, sc3: 10, e: 'lin' }, { t: tI + 2.0, sc3: 5 },
      { t: tI + 1.3, p: [1.5, 1.12, 0], lean: 0, sp: [0.02, 0, 0], hd: [0.2, 0, 0], hL: [0.2, -0.4, -0.8], hR: [0.2, -0.4, 0.8], glow: 20 }, { t: tI + 2.4, hd: [0.5, 0, 0], sp: [0.14, 0, 0], hL: [0.15, -0.8, -0.6], hR: [0.15, -0.8, 0.6], gL: 0.5, gR: 0.5 },      /* he looks down at it */
      { t: TT, glow: 9, hd: [0.5, 0, 0] });
    gStep(KG, 'R', tI + 0.04, 0.2, [1.06, 0, -0.21], [1.56, 0, -0.21], PI - 0.2, PI - 0.2); gStep(KG, 'L', tI + 0.22, 0.22, [0.9, 0, 0.21], [1.42, 0, 0.21], PI + 0.2, PI + 0.2);      /* a step back, and another: he keeps his feet */
    for (let i = 0; i < 14; i++) kg({ t: tI + 2.6 + i * 0.24, e: 'lin', glow: i % 2 ? 6 + 8 * Math.exp(-i * 0.2) : 22 * Math.exp(-i * 0.12) + 6 });
    cue(tD + 0.3, (k, a) => k.charge(a, tTB - tD - 0.35, 0.55)); cue(tTB - 0.07, (k, a) => k.whoosh(a, 1.4, true)); cue(tL, (k, a) => k.launch(a)); flash(tL, 0.4, 0.4); shake(tL, 0.12, 0.6);
    cue(tL + 0.52, (k, a) => k.burst(a)); cue(tV + 0.72, (k, a) => k.roar(a, 1.0)); cue(tV + 0.3, (k, a) => k.fall(a, 1.2)); cue(tV + 1.22, (k, a) => k.burst(a));
    cue(tI, (k, a) => { k.blow(a); k.shing(a + 0.02, 0.7, 0.6); k.bell(a + 0.25, 146.83, 5, 0.1); k.bell(a + 0.6, 293.66, 5, 0.07); k.bell(a + 1.1, 440, 5, 0.05); });      /* (not the landing's boom as well: the two together were over the top of the scale) */ flash(tI, 0.8, 0.45); shake(tI, 0.26, 1.0);
    cue(tI + 0.64, (k, a) => k.step(a, 0.7)); cue(tI + 0.24, (k, a) => k.step(a, 1.2)); cue(tI + 0.44, (k, a) => k.step(a, 1.2)); cue(tI + 1.6, (k, a) => k.shimmer(a));
    spark(tL, [0.72, 2.8, 0.32], 50, VIO, 1.5); spark(tI, [0.8, 1.75, 0], 90, GOLD, 1.8); spark(tI, [0.8, 1.75, 0], 50, WHITE, 1.4);
    dust({ t: tI, at: [0.9, 0.1, 0], n: 44, flat: 0.16, v: [3.5, 9], life: [1.0, 2.2], size: [0.2, 1.3], a: 0.3, jy: 0.1 });
    { const CL = [1.3, 1.12, 1.0], tUp = tL + 0.52, tDn = tV + 1.22;      /* through the cloud, going up and coming down */
      for (const t of [tUp, tDn]) { dust({ t, at: [0.6, CLOUD_Y, 0.3], n: 40, flat: 0.22, v: [4, 15], life: [1.3, 2.8], size: [1.4, 6.5], g: 0, drag: 1.9, col: CL, a: 0.5, jit: 1.2 }); kit.ring(t, 1.7, 0.6, 0.3, 1.5, 30, t === tUp ? [1.7, 1.1, 3.4] : [3.4, 2.2, 0.8], 1, true, CLOUD_Y - 0.4); kit.star(t - 0.01, 0.4, new V3(0.6, CLOUD_Y, 0.3), 2, 8, t === tUp ? [5, 3.4, 8] : [8, 5.4, 2], 0.4); } }
    kit.star(tI - 0.01, 0.5, new V3(0.8, 1.75, 0), 2.2, 9, [12, 7.5, 2.4], 0.5); kit.ring(tI, 0.9, 0.9, 0, 0.5, 13, [9, 5.5, 1.6], 1, true); kit.ring(tI + 0.02, 1.2, 0.9, 0, 0.4, 11, SAND, 0.45, false);
    kit.star(tP - 0.01, 0.4, new V3(12.42, 1.7, 3.2), 1.6, 6, [9, 5, 16], 0.5); kit.star(tL - 0.002, 0.3, new V3(0.72, 2.8, 0.32), 1.4, 4.6, [9, 5, 16], 0.5);
    const trail = kit.ribbon([5.0, 3.4, 8.0]), bolt = kit.ribbon([10.0, 6.2, 1.8]), launchAt = new V3(0.72, 2.8, 0.32), boltTop = new V3(0.8, 330, 0.2), hp = new V3(), vp = new V3(), hitAt = new V3(0.8, 1.75, 0);
    fxG.add(dotsOn(SPK, true, uT), dotsOn(DST, false, uT));

    c6b.endH = O.stateAt(KM, TT); c6b.endG = O.stateAt(KG, TT);
    ctx.archDown = c6b.down = () => { const g = new T.Group(); g.add(brokenG.children[0].clone(), lying.clone()); collar.forEach((c, i) => { const q = c.children[0].clone(), E = CAT[i]; q.position.set(E[0], E[1], E[2]); q.rotation.set(0, E[3], 0); g.add(q); }); return g; };      /* the arch as it now lies (with ring.fall(1)): for every sequence after this one */
    sequence({ id: 'round2', dur: TT, place: 'ring', look: 'sunset', hard: true, cast: { manny: KM, grim: KG }, fxG,
      cutT: { fore: [tCa, tCb, 'R'], helm: [tHa, tHb, 'R'] },      /* when each cut is made, and with which hand: for tools/scar.py, which measures where the claws go */
      slow: [[T0 + 2.06, T0 + 2.125, 3], [T0 + 2.125, T0 + 2.19, 14], [T0 + 2.19, T0 + 2.27, 3]],      /* the cut (31a), seen: a fifteenth of a second of it takes most of one */
      shake: (tl) => { let s2 = 0; for (const [t, k, d] of SH) s2 += k * pulse(tl, t, d); return s2; },
      cam(shot) {
        shot([{ t: 0, tg: [-2.6, 1.1, 0.3], az: 6, el: 4, d: 10.2, sh: [-2.5, 1, 0, 12] }, { t: 0.7, tg: [-2.6, 1.1, 0.3], az: 6, el: 4, d: 10.0, e: 'lin' }, { t: tA + 0.1, tg: [0.3, 1.05, 0.1], az: 13, el: 4, d: 6.0, e: 'io' }]);
        shot([{ t: tA + 0.1, tg: [0.66, 0.88, -0.02], az: 176, el: -24, d: 1.55, floor: 0.1, sh: [0.6, 1, 0, 4] }, { t: tCa, tg: [0.68, 0.92, -0.04], az: 172, el: -26, d: 1.3, e: 'lin' }, { t: T0 + 2.27, tg: [0.68, 0.9, -0.06], az: 168, el: -26, d: 1.22, e: 'lin' }, { t: T0 + 2.7, tg: [0.6, 0.8, -0.05], az: 166, el: -22, d: 1.5, e: 'out' }]);      /* from the ground on his left, looking up: the arm comes over him at the lens, his hand is up in it, and what his claws do to it is seen. (Most of this shot is the slow motion) */
        shot([{ t: T0 + 2.7, tg: [-0.3, 1.1, 0], az: 12, el: 3, d: 6.4, sh: [0, 1, 0, 8] }, { t: T0 + 3.75, tg: [-0.3, 1.1, 0], az: 10, el: 3, d: 6.2, e: 'lin' }]);
        shot([{ t: T0 + 3.75, tg: [1.05, 1.72, -0.2], az: 214, el: -6, d: 2.7, sh: [1.3, 1, 0, 6] }, { t: tB - 0.15, tg: [1.05, 1.74, -0.2], az: 209, el: -6, d: 2.5, e: 'lin' }]);
        shot([{ t: tB - 0.15, tg: [0.2, 1.45, 0.1], az: 10, el: 2, d: 7.2, sh: [0.5, 1, 0, 9] }, { t: tB + 1.75, tg: [0.9, 1.75, 0.05], az: 14, el: 2, d: 5.8, e: 'io' }]);
        shot([{ t: tB + 1.75, tg: [1.12, 2.26, 0], az: -66, el: -6, d: 2.3, sh: [1.3, 1, 0, 6] }, { t: tHa, tg: [1.08, 2.16, 0], az: -72, el: -5, d: 1.5, e: 'io' }, { t: tHb + 0.1, tg: [1.1, 2.3, 0], az: -70, el: -5, d: 1.75, e: 'lin' }, { t: tB + 2.72, tg: [1.1, 2.3, 0], az: -68, el: -5, d: 1.8, e: 'lin' }]);      /* his face, and what comes down over it: in, as the claws go on */
        shot([{ t: tB + 2.72, tg: [1.25, 2.3, 0], az: -82, el: -2, d: 4.6, sh: [1.3, 1, 0, 7] }, { t: tB + 4.3, tg: [1.25, 2.25, 0], az: -78, el: -2, d: 4.3, e: 'lin' }]);      /* from in front: the fist comes round at what is on his head, and what is on his head has gone */
        shot([{ t: tB + 4.3, tg: [1.2, 2.2, 0], az: -64, el: -12, d: 1.9, sh: [1.3, 1, 0, 6] }, { t: tC + 1.5, tg: [1.2, 2.2, 0], az: -60, el: -12, d: 1.8, e: 'lin' }]);
        /* the arch */
        shot([{ t: tC + 1.5, tg: [5.5, 1.0, 1.0], az: 92, el: 4, d: 8.8, fr: 1, sh: [9, 1, 1.5, 12] }, { t: tC + 2.75, tg: [6.5, 1.0, 1.2], az: 92, el: 4, d: 7.8, fr: 1, e: 'lin' }]);      /* from outside the arch: he comes to it, and turns */
        shot([{ t: tC + 2.75, tg: [1.5, 1.8, 0], az: 100, el: -4, d: 3.6, fw: 1, on: 'grim', bone: 'chest', oy: 0.3, sh: [1.5, 1, 0, 7] }, { t: tGs + 1.0, az: 96, el: -4, d: 3.4, fw: 1, e: 'lin' }]);      /* the giant: round, the fist filling, and after him */
        shot([{ t: tGs + 1.0, tg: [8.5, 1.3, 1.8], az: 94, el: 3, d: 7.1, fr: 1, sh: [10, 1, 2, 12] }, { t: tP - 0.35, tg: [8.9, 1.4, 1.9], az: 93, el: 3, d: 6.7, fr: 1, e: 'lin' }]);      /* past Manny, waiting under the arch: here he comes */
        shot([{ t: tP - 0.35, tg: [12.0, 1.6, 2.8], az: 200, el: 2, d: 6.2, fr: 1, sh: [12, 1, 2.5, 9] }, { t: tP + 0.32, tg: [12.1, 1.7, 2.8], az: 203, el: 2, d: 6.4, fr: 1, e: 'lin' }]);      /* the fist, and the pillar */
        shot([{ t: tP + 0.32, tg: [12.6, 3.6, 1.6], az: 250, el: -25, d: 7.5, fr: 1, floor: 0.3, sh: [12, 1, 2.5, 10] }, { t: tHit + 0.12, tg: [12.5, 3.0, 1.9], az: 252, el: -22, d: 7.5, fr: 1, e: 'lin' }]);      /* from low inside the Ring: the lintel comes down */
        shot([{ t: tHit + 0.12, tg: [12.3, 2.0, 2.5], az: 255, el: -4, d: 5.0, fr: 1, sh: [12, 1, 2.5, 8] }, { t: t18 + vd('6.18') + 0.15, tg: [12.3, 2.05, 2.5], az: 251, el: -4, d: 4.3, fr: 1, e: 'lin' }]);      /* the dust goes; and there he is, wearing it */
        shot([{ t: t18 + vd('6.18') + 0.15, tg: [11.3, 0.98, 0.3], az: 58, el: 2, d: 1.9, fr: 1, sh: [11.3, 1, 0.3, 6] }, { t: tT + 0.25, tg: [11.3, 0.99, 0.3], az: 55, el: 2, d: 1.8, fr: 1, e: 'lin' }]);      /* Manny has seen that */
        shot([{ t: tT + 0.25, tg: [12.3, 1.9, 2.5], az: 250, el: 0, d: 6.6, fr: 1, sh: [12, 1, 2.5, 9] }, { t: tD, tg: [12.3, 1.9, 2.5], az: 247, el: 0, d: 6.9, fr: 1, e: 'lin' }]);
        /* the middle of the Ring */
        shot([{ t: tD, tg: [0.6, 1.25, 0], az: 6, el: 4, d: 9.2, sh: [0.5, 1, 0, 10] }, { t: tJ, tg: [-0.3, 1.25, 0], az: 4, el: 4, d: 8.2, e: 'lin' }, { t: tTB - 0.25, tg: [-0.2, 1.3, 0], az: 3, el: 4, d: 8.0, e: 'lin' }]);
        shot([{ t: tTB - 0.25, tg: [0.5, 2.3, 0.2], az: 20, el: -12, d: 6.2, sh: [0.5, 1, 0, 9] }, { t: tL + 0.45, tg: [0.5, 2.6, 0.2], az: 22, el: -14, d: 6.4, e: 'lin' }]);      /* on to the fist, and off the top of it */
        shot([{ t: tL + 0.45, tg: [0.6, 46, 0.3], az: -40, el: 80, d: 38.6, fw: 1, on: 'manny', fr: 1, sh: [0, 1, 0, 16] }, { t: tL + 1.1, az: -18, el: 78, d: 4.4, fw: 1, e: 'lin' }]);      /* from over the cloud: he comes up through it */
        shot([{ t: tL + 1.1, tg: [0.4, 80, 0.3], az: -50, el: 30, d: 7.5, fw: 1, on: 'manny', fr: 1, sh: [0, 1, 0, 16] }, { t: tL + 2.7, az: -34, el: 18, d: 4.0, fw: 1, e: 'out' }, { t: tV + 0.3, az: -28, el: 12, d: 3.3, fw: 1 }]);      /* the top; and over */
        shot([{ t: tV + 0.3, tg: [0.8, 60, 0.2], az: 0, el: 86, d: 33.5, fr: 1, sh: [0, 1, 0, 16] }, { t: tV + 0.95, tg: [0.8, 60, 0.2], az: 4, el: 86, d: 33, fr: 1, e: 'lin' }]);      /* from above: he goes down into the cloud */
        shot([{ t: tV + 0.95, tg: [1.0, 2.1, 0], az: -68, el: -22, d: 4.6, floor: 0.2, sh: [1, 1, 0, 8] }, { t: tI, tg: [1.0, 2.1, 0], az: -66, el: -22, d: 4.4, e: 'lin' }]);      /* the giant, from below: and what is coming down on him */
        shot([{ t: tI, tg: [0.4, 1.4, 0], az: 8, el: 3, d: 7.6, sh: [0.5, 1, 0, 10] }, { t: tI + 1.7, tg: [0, 1.3, 0], az: 6, el: 4, d: 8.2, e: 'lin' }]);
        shot([{ t: tI + 1.7, tg: [-1.0, 0, 0.4], az: 24, el: 52, d: 17, fr: 1, sh: [0, 1, 0, 14] }, { t: tI + 3.6, tg: [-1.0, 0, 0.4], az: 30, el: 56, d: 19, fr: 1, e: 'lin' }]);      /* the Ring from above: gold in every joint of it */
        shot([{ t: tI + 3.6, tg: [1.42, 1.72, 0], az: -76, el: -5, d: 2.7, sh: [1.5, 1, 0, 6] }, { t: TT, tg: [1.42, 1.72, 0], az: -72, el: -5, d: 2.5, e: 'lin' }]);      /* the crack; and the light in him going */
      },
      lines: [[t17, '6.17'], [t18, '6.18'], [t19, '6.19', SP], [t20, '6.20'], [tV + 0.2, 'x.dive', { gain: 0.9 }]      /* (the scream is x.aah2 under a name of its own: a recording used a second time more than thirty seconds after its first never plays — NOTES, request 20) */],
      cues,
      bed: (tl) => ({ wind: 0.5 + 2.6 * sstep(tL, tL + 0.4, tl) * (1 - sstep(tI - 0.4, tI, tl)), sub: 0.3 * (1 - sstep(tI, tI + 2, tl)), drone: 0.9 * sstep(tI + 0.4, tI + 2.5, tl) }),
      update(tl, amb, fx, camera) {
        ring.crack.visible = ring.pit.visible = ring.slam.visible = ring.crater.visible = ring.rubble.visible = true;
        const down = tl >= tP && tl < tD; if (tl >= tP) ring.fall(1); brokenG.visible = tl >= tP;
        beamP.visible = tl >= tP && tl < tHit; if (beamP.visible) beamP.rotation.x = 0.74 * Math.pow(sat((tl - tP - 0.1) / (tHit - tP - 0.1)), 2.2); lying.visible = tl >= tHit;
        /* the collar: on his shoulders, and going where his chest goes; then its two halves, thrown */
        const cOn = tl >= tHit && tl < tD; for (const c of collar) c.visible = tl >= tHit;
        if (tl >= tHit) { Gr.b.chest.matrixWorld.decompose(_cp, _cq, _cs); const u = sat((tl - tT - 0.82) / 0.75), open = sstep(tT + 0.78, tT + 0.9, tl);
          collar.forEach((c, i) => { const sd = i ? 1 : -1; _co.set(0.0, 0.67, sd * 0.45 * open).applyQuaternion(_cq).add(_cp);
            if (u <= 0) { c.position.copy(_co); c.quaternion.copy(_cq); c.rotateZ(-0.1); c.rotateX(0.07); }      /* (round his horns, down on the crown of the helm, a little askew: his visor looks out under it) */ else { const E = CAT[i]; c.position.set(lerp(_co.x, E[0], u), lerp(_co.y, E[1], u) + 1.6 * u * (1 - u), lerp(_co.z, E[2], u)); c.quaternion.copy(_cq); c.rotateX(sd * 2.2 * u); c.rotateY(E[3] * u); if (u >= 1) { c.rotation.set(0, E[3], 0); c.position.set(E[0], E[1], E[2]); } } });
          if (!cOn) collar.forEach((c, i) => { const E = CAT[i]; c.rotation.set(0, E[3], 0); c.position.set(E[0], E[1], E[2]); }); }
        /* his claws, on the armour: for as long as a cut lasts, the hand is where the points of its claws have to be */
        /* (the forearm: BEFORE the cut the hand is already as it will cut, and stands still in the world where the beginning of the cut is going to be when the arm gets there (SCARS.at: measured, tools/scar.py): the arm comes
           down on the points. It used to turn into place in the last hundredth of a second, and its claws went through 10 cm of forearm on the way) */
        { const A = SCARS.at && SCARS.at.fore, w = (A ? sstep(T0 + 2.05, T0 + 2.105, tl) : sstep(tCa - 0.012, tCa, tl)) * (1 - sstep(tCb, tCb + 0.012, tl)); if (w > 0) { const S = Gr.scar.fore, mw = Gr.b[S.bone].matrixWorld, u = sat((tl - tCa) / (tCb - tCa));
            if (A && tl < tCa) { _cuP.fromArray(A.P); _cuF.fromArray(A.fw); _cuN.fromArray(A.nrm); } else { S.at(u, _cuP).applyMatrix4(mw); _cuF.copy(S.fw).transformDirection(mw); S.nrmAt(u, _cuN).transformDirection(mw); }
            palmAt(Mn, 'R', _cuP, _cuF, _cuN, w, CLAW_AT); } }
        { const w = sstep(tHa - 0.05, tHa, tl) * (1 - sstep(tHb, tHb + 0.04, tl)); if (w > 0) { const S = Gr.scar.helm, mw = Gr.b[S.bone].matrixWorld, u = Math.pow(sat((tl - tHa) / (tHb - tHa)), 1.5);      /* (it catches, and then it tears) */
            S.at(u, _cuP).applyMatrix4(mw); palmAt(Mn, 'R', _cuP, _cuF.copy(S.fw).transformDirection(mw), S.nrmAt(u, _cuN).transformDirection(mw), w, CLAW_AT); } }
        /* his hands on the horns, for as long as he rides: the palm against the outside of the horn, the fingers round the front of it (the keys alone had the wrist INSIDE the horn and the fingers through it) */
        { const on = sstep(tB + 1.22, tB + 1.4, tl), off = 1 - sstep(tB + 3.0, tB + 3.08, tl); hornGrip(Mn, Gr, 'L', on * off); hornGrip(Mn, Gr, 'R', (on * (1 - sstep(tB + 1.85, tB + 1.95, tl)) + sstep(tB + 2.56, tB + 2.72, tl)) * off); }
        Gr.mats.glowM.emissiveIntensity *= 1 + 0.8 * Gr.talk;
        Gr.b.chest.getWorldPosition(vLight.position); vLight.position.y += 0.1; vLight.intensity = Gr.num('glow', tl, 0, 5) * 0.45 * (1 + 0.5 * Gr.talk);
        Gr.b.handL.getWorldPosition(fistLight.position); fistLight.intensity = Math.max(0, Gr.num('charge', tl, 0, 2.5) - 2.5) * 0.8;
        /* the line he leaves going up; the bolt he is, coming down; the air going past him */
        Mn.b.pelvis.getWorldPosition(hp); const ut = (tl - tL) / 3.2, ub = (tl - tI) / 0.75;
        if (trail.show(ut >= 0 && ut < 1)) { const far = camera.position.distanceTo(launchAt); trail.set(launchAt, hp, Math.max(0.1, far * 0.0035), Math.max(0.34, far * 0.006), Math.pow(1 - ut, 1.3), camera); }
        if (bolt.show(tl > tV + 0.45 && ub < 1)) { if (ub > 0) vp.copy(hitAt); else vp.copy(hp); bolt.set(boltTop, vp, 0.5, ub > 0 ? 0.55 * (1 - ub) + 0.05 : 0.6, ub > 0 ? Math.pow(1 - ub, 1.4) : 1.5, camera); }
        const fly = tl > tL && tl < tI; kit.lines.visible = fly; if (fly) { const y0 = Mn.num('p', tl - 0.02, 1, 0), y1 = Mn.num('p', tl + 0.02, 1, 0), vy = Math.abs(y1 - y0) / 0.04; kit.lineU.uC.value.copy(hp); kit.lineU.uV.value = vy; kit.lineU.uA.value = sat(vy / 16) * sstep(tL, tL + 0.12, tl) * 0.9; }
        /* gold: in the joints of the floor, running out from under him; and on everything near */
        const g = sstep(tI, tI + 0.15, tl); ring.gold.value = 7 * g * (0.75 + 0.25 * Math.sin(amb * 5)); ring.goldR.value = 1 + 22 * sstep(tI, tI + 1.8, tl); ring.goldC.value.set(0.9, 0);
        goldL.position.set(0.9, 0.5, 0); goldL.intensity = 60 * g * (1 - 0.6 * sstep(tI + 0.3, tI + 2.5, tl));
        uT.value = tl; kit.update(tl); let fl = 0; for (const [t, k, d] of FL) fl += k * pulse(tl, t, d); fx.flash = fl; fx.ink = tl >= tI + 0.03 && tl < tI + 0.14 ? 1 : 0; fx.hit = hitAt; band(sstep(tI, tI + 0.3, tl) * 1.5); },
    });
  }

  /* ============ beat 32: compact. The armour stops, and comes down in a heap; the helm rolls to Manny's feet, and out of it climbs Grimhorn ============ */
  { const Im = cast.imp, fig = ctx.fig5.mk(), fxG = groupR(ctx.pit2.hole.clone(), ctx.pit2.rubble.clone(), fig, c6b.down()), uT = { value: 0 }, kit = fxKit6(fxG); fig.position.copy(C6.fig.position);
    const vLight = new T.PointLight(0x9a3cff, 0, 7, 2), goldL = new T.PointLight(0xffb040, 0, 12, 2), bootL = new T.PointLight(0xff9a50, 0, 5, 2); fxG.add(vLight, goldL, bootL);
    const KM = [Object.assign({ t: 0, e: 'hold' }, c6b.endH)], KG = [Object.assign({ t: 0, e: 'hold' }, c6b.endG)], KI = [], km = (...k) => KM.push(...k), kg = (...k) => KG.push(...k), ki = (...k) => KI.push(...k);
    const SPK = [], DST = [], cues = [], cue = (t, fn) => cues.push([t, fn]), FL = [], flash = (t, k, d) => FL.push([t, k, d]), SH = [], shake = (t, k, d) => SH.push([t, k, d]);
    const dust = (o) => DST.push(Object.assign({ n: 20, dt: 0, dir: [0, 1, 0], cone: 1, v: [1, 3], life: [1, 2], size: [0.3, 1.2], g: -0.1, drag: 2.4, col: SAND, a: 0.3, jit: 0.3, jy: 0.3 }, o));
    const tPl = 1.7, tCol = 2.8, tHelm = 3.1, tRest = 5.0, KICK = [5.7, 6.1, 6.4], tOut = 6.9, t21 = 8.2, tPick = t21 + vd('6.21') + 0.35, tUp = tPick + 1.0, t22 = tUp + 0.9, t23 = t22 + vd('6.22') + 0.35, t24 = t23 + vd('6.23') + 0.4;
    const tBite = t24 + vd('6.24') + 0.55, tGo = tBite + 0.65, t25 = tGo + 0.25, t26 = t25 + vd('6.25') + 0.5, t27 = t26 + vd('6.26') + 0.25, tQ = t27 + 1.7, t28 = tQ + 1.5, t29 = t28 + vd('6.28') + 0.4, t30 = t29 + vd('6.29') + 0.45, TT = t30 + vd('6.30') + 4.4;
    const HR = new V3(-1.22, 0.165, 0.12), I0 = [-0.78, 0, 0.24], yI = 2.91, HOLDP = [-1.16, 1.03, 0.06], SG = [-0.799, 0.181, 0.235];      /* HR: where the helm comes to rest, at his feet · I0: where Grimhorn stands to say what he thinks · HOLDP: where the points of two of Manny's claws have him by the cape, out in front of Manny · SG: about where they took it */
    /* The hold. Manny's hand is palm down over him, its fingers pointing away from Manny (thAt: how far round from straight away from him; TH while he is held: away from us too), and the points of the forefinger's claw
       and the thumb's meet a hand's breadth under the palm (pinchPose): that is where the hem of Grimhorn's cape is, and he hangs from it tipped forward (LEANH), as a kitten held by the scruff does, the cape standing straight up
       off his collar (CB1; CB0: lying down his back, where the claws take it). He faces the way the wrist is from the claws: at Manny when he is taken (yI), half to Manny and half to us when he is held (yH).
       wof: where a hand turned that far has its wrist, from the points of the claws · WH: Manny's wrist while he holds him · tLift: the cape has come tight and his feet leave the floor · tArr: he is where he will be looked at ·
       DUCK: his hips when the hand comes over him and he ducks · PK: where the claws take the cape, and SG: where it has come tight (both measured: tools/probe.py) · LA: where his hips are when he goes up */
    const yH = 4.1, TH = yH - PI, LEANH = 1.0, CB0 = 2.5, CB1 = LEANH, tLift = tPick + 0.8, tArr = tUp + 0.3, UPH = new V3(0, 1, 0), _fw = new V3(), fI = [Math.cos(yI), 0, -Math.sin(yI)];
    const wof = (th) => [0.0526 * Math.sin(th) - 0.0962 * Math.cos(th), 0.1666, 0.0526 * Math.cos(th) + 0.0962 * Math.sin(th)], WH = add3(HOLDP, wof(TH)), thAt = (tl) => lerp(yI - PI, TH, EASE.io(sat((tl - tLift) / (tArr - tLift) * 0.8)));
    const PK = [-0.767, 0.136, 0.243], LA = [-1.163, 0.927, 0.068];
    const pinAt = (tl, out) => { const u = sat((tl - tLift) / (tArr - tLift)), e = EASE.io(u), ey = EASE.io(Math.min(1, u * 1.25)), h = sstep(tArr, tArr + 0.6, tl);      /* where the points of the claws are, from the time they have lifted him */
      return out.set(lerp(SG[0], HOLDP[0], e) + 0.004 * h * Math.sin(1.3 * tl + 2), lerp(SG[1], HOLDP[1], ey) + 0.005 * h * Math.sin(2.1 * tl), lerp(SG[2], HOLDP[2], e) + 0.003 * h * Math.sin(1.7 * tl + 4)); };

    /* ---- the armour: the light goes out of it; a plate lets go; and all of it comes down ---- */
    for (let i = 0; i < 7; i++) kg({ t: 0.2 + i * 0.2, e: 'lin', glow: i % 2 ? 2.5 : 8 * Math.exp(-i * 0.3) + 2 }); kg({ t: 1.7, glow: 1.2, charge: 0, sc3: 5 }, { t: 2.7, glow: 0.5, sc3: 1.6, sc1: 1.2, sc2: 1.2 }, { t: 6, glow: 0.3, sc3: 0.6, sc1: 0.8, sc2: 0.8 });
    kg({ t: tCol - 0.3, p: [1.5, 1.12, 0], lean: 0, sp: [0.14, 0, 0], hd: [0.5, 0, 0], hL: [0.15, -0.8, -0.6], hR: [0.15, -0.8, 0.6], kL: [1, 0.1, -0.3], kR: [1, 0.1, 0.3] },
      { t: tCol + 0.25, p: [1.5, 0.98, 0], lean: 0.1, sp: [0.4, 0, 0.1], hd: [0.7, 0, 0.2], e: 'in' },      /* the knees go */
      { t: tCol + 0.62, p: [1.42, 0.52, 0.02], lean: 0.35, sp: [0.8, 0, 0.15], hL: Wd(0.95, 0.14, 0.72), hR: Wd(1.0, 0.14, -0.68), eL: [-0.3, -0.6, -0.8], eR: [-0.3, -0.6, 0.8], kL: [1, 0.2, -0.9], kR: [1, 0.2, 0.9], gL: 0.3, gR: 0.3, sL: 0.5, sR: 0.5, e: 'in' },
      { t: tCol + 0.98, p: [1.3, 0.4, 0.04], lean: 0.95, sp: [1.0, 0, 0.2], roll: 0.12, e: 'out' }, { t: tCol + 1.25, p: [1.28, 0.38, 0.04], lean: 0.98 });      /* and over, on to what was its front */
    cue(0.3, (k, a) => { k.whoosh(a, 0.5); k.rustle(a + 0.1, 1.4); k.rustle(a + 0.6, 1.0); }); cue(tPl + 0.5, (k, a) => { k.punch(a, 0.9, true); k.knock(a + 0.18, 0.8); }); cue(tCol + 0.3, (k, a) => k.tumble(a, 1.1, 1.4)); cue(tCol + 0.95, (k, a) => { k.thud(a, 1.1); k.slam(a + 0.05); });
    shake(tCol + 0.95, 0.08, 0.5); cue(tHelm + 0.35, (k, a) => k.punch(a, 0.7, true)); cue(tHelm + 0.5, (k, a) => k.tumble(a, 1.3, 0.7)); for (const t of KICK) cue(t, (k, a) => k.knock(a, 0.7));
    dust({ t: 0.35, at: [1.3, 1.7, 0], n: 16, v: [0.3, 1.2], life: [1, 2], size: [0.1, 0.7], g: -0.4, col: [1.2, 1.1, 1.3], a: 0.22, jit: 0.25 }); dust({ t: tCol + 0.9, at: [1.2, 0.2, 0], n: 34, flat: 0.3, v: [1, 3.6], life: [1, 2.2], size: [0.25, 1.5], a: 0.3, jit: 0.5, jy: 0.2 });
    /* ---- Manny: watches it; looks down at what has come to his feet; and bends to hear what is knocking in it ---- */
    km({ t: 1.0, hd: c6b.endH.hd, brow: 0.7 }, { t: tPl + 0.7, hd: [0.1, -0.2, 0], brow: 0.3 }, { t: tCol + 0.2, hd: [0.05, 0, 0], brow: 0.2, lid: [0.2, 0.35] }, { t: tCol + 0.9, p: [-1.72, 0.67, 0], lean: 0.06 },
      { t: tCol + 1.2, p: [-1.76, 0.66, 0], lean: 0, hd: [0.15, 0, 0], brow: -0.2, lid: [0.1, 0.2] }, { t: tHelm + 1.2, hd: [0.35, 0.1, 0] }, { t: tRest + 0.1, hd: [0.62, 0.15, 0], lean: 0.12, sp: [0.12, 0, 0], brow: 0.1 },
      { t: KICK[0] + 0.12, p: [-1.76, 0.66, 0], lean: 0.12 }, { t: KICK[0] + 0.25, p: [-1.8, 0.67, 0], lean: 0.04, hd: [0.5, 0.15, 0], brow: -0.4, lid: [0.05, 0.15], e: 'out' },      /* it knocked */
      { t: KICK[1] + 0.3, p: [-1.72, 0.6, 0.02], lean: 0.34, sp: [0.3, 0, 0], hd: [0.7, 0.2, 0.12], brow: -0.1, lid: [0.2, 0.3] }, { t: tOut - 0.1, p: [-1.72, 0.6, 0.02], lean: 0.34, hd: [0.7, 0.2, 0.12] },
      { t: tOut + 0.6, p: [-1.74, 0.64, 0.02], lean: 0.2, hd: [0.72, 0.3, 0.1], brow: -0.3, lid: [0.1, 0.2] }, { t: tOut + 1.3, hd: [0.74, 0.12, 0.14] }, { t: t21 + 1.0, hd: [0.74, 0.12, 0.14], brow: -0.3 }, { t: t21 + 1.4, hd: [0.72, 0.12, -0.14], brow: 0.1, lid: [0.3, 0.4] });
    /* ---- Grimhorn: out of the neck of it, up on to it, and down; and what he thinks of that ---- */
    ki(stand(0, 0.15, I0, yI, { set: { show: 0, free: 1, hd: [-0.55, 0, 0], brow: 0.9, lid: [0.15, 0.35], tl: [0.3, 0.1, 0.2], gL: 0.9, gR: 0.9 } }), { t: tOut - 0.02, show: 0 }, { t: tOut, e: 'hold', show: 1 });
    { const FT = { fL: Sp('p', 0.02, -0.62, -0.09), fR: Sp('p', 0.02, -0.62, 0.09) }, S0 = stand(0, 0.15, I0, yI);
      ki(Object.assign({ t: tOut - 0.05, p: [HR.x + 0.05, 0.1, HR.z + 0.16], yaw: 1.2, lean: 0.5, hL: [0.3, 0.3, -0.2], hR: [0.3, 0.3, 0.2] }, FT), { t: tOut + 0.4, p: [HR.x + 0.02, 0.3, HR.z + 0.1], lean: 0.3, hL: [0.3, 0.0, -0.3], hR: [0.3, 0.0, 0.3], hd: [0.2, 0, 0], e: 'out' },      /* up out of it */
        { t: tOut + 0.6, p: [HR.x, 0.42, HR.z + 0.04], lean: 0.05, yaw: 2.0, hL: [0.1, -0.3, -0.4], hR: [0.1, -0.3, 0.4], hd: [-0.3, 0, 0] }, { t: tOut + 0.85, p: [HR.x, 0.42, HR.z + 0.04], hd: [-0.6, 0.3, 0] },      /* on top of it: and there is who did this */
        ...arc(tOut + 0.9, 0.34, [HR.x, 0.42, HR.z + 0.04], S0.p, 0.12, 4), { t: tOut + 1.24, yaw: yI, lean: 0.25, fL: S0.fL, fR: S0.fR, hL: [0.2, -0.3, -0.35], hR: [0.2, -0.3, 0.35] }, { t: tOut + 1.4, lean: 0, hd: [-0.6, 0, 0], hL: [0.05, -0.4, -0.4], hR: [0.05, -0.4, 0.4] });
      /* "You scratched it!": an arm flung back at the helm. "Do you know how long that takes to polish?": both fists at the monkey, and a stamp for every word */
      ki({ t: t21 - 0.1, hR: [0.05, -0.4, 0.4], sp: [0, 0, 0] }, { t: t21 + 0.25, hR: [-0.3, 0.1, 0.6], eR: [-0.6, 0.3, 0.7], sp: [0, -0.5, 0], hd: [-0.55, -0.2, 0], gR: 0.2, brow: 1 }, { t: t21 + 0.8, hR: [-0.3, 0.1, 0.6], sp: [0, -0.5, 0] },
        { t: t21 + 1.05, hL: [0.35, 0.3, -0.25], hR: [0.35, 0.3, 0.25], eL: REST.eL, eR: REST.eR, gL: 0.95, gR: 0.95, sp: [-0.1, 0, 0], hd: [-0.65, 0, 0] });
      for (let i = 0; i < 6; i++) ki({ t: t21 + 1.2 + i * 0.16, e: 'lin', p: up3(S0.p, i % 2 ? 0 : 0.018), hL: [0.35, i % 2 ? 0.3 : 0.4, -0.25], hR: [0.35, i % 2 ? 0.4 : 0.3, 0.25] });
      ki({ t: t21 + 2.3, p: S0.p, hL: [0.1, -0.3, -0.42], hR: [0.1, -0.3, 0.42], gL: 0.9, gR: 0.9, hd: [-0.65, 0, 0] });
      /* picked up by the cape. The hand comes over him: he looks up at it, and ducks. The hem of his cape goes up behind him, and then so does he: tipped forward under it, his legs left behind, swinging;
         and when he has stopped swinging he has a great deal to say */
      const DN = (x, z) => Sp('r', x, -0.618, z), DL = { fL: DN(0.03, -0.085), fR: DN(0.03, 0.085), fwL: 0, fwR: 0, fpL: 1.0, fpR: 1.0 };      /* legs that hang: straight down from his hips whichever way the rest of him is tipped */
      const DUCK = [S0.p[0] - fI[0] * 0.014, S0.p[1] - 0.014, S0.p[2] - fI[2] * 0.014];
      ki({ t: tPick + 0.02, p: S0.p, lean: 0, yaw: yI, fL: S0.fL, fR: S0.fR, hd: [-0.65, 0, 0], brow: 0.9 }, { t: tPick + 0.13, hd: [-0.95, 0, 0], brow: -0.5, lid: [0.02, 0.1], hL: [0.25, 0.3, -0.4], hR: [0.25, 0.3, 0.4], gL: 0.2, gR: 0.2 },      /* the hand, over him */
        { t: tPick + 0.34, p: DUCK, lean: 0.95, hd: [0.45, 0, 0], hL: [0.14, 0.52, -0.2], hR: [0.14, 0.52, 0.2], eL: [0.2, -0.3, -1], eR: [0.2, -0.3, 1], lid: [0.6, 0.7], fL: S0.fL, fR: S0.fR, fwL: 1, fwR: 1, e: 'out' },      /* down: his arms over his head, his eyes shut */
        { t: tLift, p: DUCK, lean: 0.95, yaw: yI, hd: [0.45, 0, 0], lid: [0.6, 0.7], hL: [0.14, 0.52, -0.2], hR: [0.14, 0.52, 0.2] }, { t: tLift - 0.1, lid: [0.02, 0.1], brow: -0.5, e: 'hold' },      /* (something has his cape) */
        Object.assign({ t: tLift + 0.18, hL: [0.3, 0.1, -0.5], hR: [0.3, 0.1, 0.5], eL: REST.eL, eR: REST.eR, gL: 0.1, gR: 0.1, hd: [-0.2, 0, 0] }, DL),
        { t: tArr, p: LA, e: 'io' }, { t: tArr + 0.5, hd: [-0.47, 0, 0], brow: 0.2, lid: [0.1, 0.2], hL: [0.2, -0.1, -0.45], hR: [0.2, -0.1, 0.45], gL: 0.5, gR: 0.5 },
        { t: t22 - 0.1, hd: [-0.47, 0, 0], brow: 0.9, lid: [0.2, 0.35], hL: [0.05, -0.3, -0.4], hR: [0.05, -0.3, 0.4], gL: 0.95, gR: 0.95 }, { t: t22 + vd('6.22') + 0.1, hd: [-0.47, 0.08, 0.08], brow: 1 });
      for (let t = tLift; t < t23 - 0.15; t += 0.07) { const u = (t - tLift) / (tArr - tLift), d = t - tArr;      /* (as he is lifted towards Manny his legs are left behind; where the hand stops they come through, and he swings until he has stopped) */
        ki({ t: t + 0.07, e: 'lin', lean: d < 0 ? lerp(0.95, LEANH + 0.32, EASE.out(Math.min(1, u * 2))) : LEANH + 0.32 * Math.exp(-2.6 * d) * Math.cos(11.5 * d), yaw: lerp(yI, yH, EASE.io(sat(u * 0.8))) + (d > 0 ? 0.22 * Math.exp(-1.2 * d) * Math.sin(5 * d) : 0), roll: d > 0 ? 0.1 * Math.exp(-2 * d) * Math.sin(9 * d) : 0 }); }
      for (let i = 0, t = t23 - 0.1; t < t24 - 0.3; i++, t += 0.17) ki({ t, e: 'lin', hL: [0.3, i % 2 ? 0.45 : 0.05, -0.3], hR: [0.3, i % 2 ? 0.05 : 0.45, 0.3], fL: DN(i % 2 ? 0.2 : -0.12, -0.085), fR: DN(i % 2 ? -0.12 : 0.2, 0.085), lean: LEANH + (i % 2 ? 0.1 : -0.05), yaw: yH + 0.07 * Math.sin(i * 0.9), roll: i % 2 ? 0.04 : -0.04 });
      ki(Object.assign({ t: t24 - 0.1, hL: [0.1, -0.1, -0.4], hR: [0.1, -0.1, 0.4], lean: LEANH, yaw: yH, roll: 0, hd: [-0.47, 0, 0], brow: 0.9 }, DL), { t: t24 + vd('6.24') + 0.2, hd: [-0.47, 0, 0], jaw: 0, brow: 0.5 },
        { t: tBite - 0.15, hd: [0.5, 0.2, 0], jaw: 0.9, hL: [0.2, -0.1, -0.3], hR: [0.25, 0.25, 0.1], eR: [-0.3, -0.5, 0.8], lid: [0.3, 0.3], lean: LEANH }, { t: tBite, hd: [0.95, 0.2, 0], jaw: 0.9 }, { t: tBite + 0.06, jaw: 0, e: 'lin' },      /* the button on his collar: bitten */
        /* his boots light under him; Manny lets go; he comes upright on them, and up he goes */
        { t: tBite + 0.25, lean: LEANH, fL: DN(0.03, -0.085), fR: DN(0.03, 0.085) }, { t: tGo - 0.1, lean: 0.8, hd: [-0.45, 0, 0], brow: 0.9, lid: [0.1, 0.3], hL: [0, -0.5, -0.3], hR: [0, -0.5, 0.3], fL: DN(0, -0.07), fR: DN(0, 0.07), e: 'io' },
        { t: tGo - 0.02, p: LA }, { t: tGo, p: LA, yaw: yH, lean: 0.45, e: 'lin' }, { t: tGo + 0.12, lean: 0, e: 'out' }, { t: tGo + 1.5, p: [LA[0], 62, LA[2]], e: 'in' }, { t: tGo + 3.3, p: [LA[0], 340, LA[2]], e: 'lin' }, { t: tGo + 0.3, hd: [0.5, 0, 0], hL: [-0.1, -0.5, -0.4], hR: [0.3, 0.3, 0.3], brow: 1 }); }
    /* ---- Manny picks him up ---- */
    km({ t: tPick - 0.1, p: [-1.74, 0.64, 0.02], lean: 0.2, sp: [0.12, 0, 0], hR: c6b.endH.hR, eR: c6b.endH.eR, gR: 0.3, sR: 1 },
      { t: tPick + 0.3, p: [-1.45, 0.44, 0.08], lean: 0.62, sp: [0.45, 0.1, 0], hd: [0.5, 0.15, 0], hR: Wd(...add3(up3(PK, 0.12), wof(yI - PI))), eR: [-0.3, -0.7, 0.7], gR: 0.14, sR: 0.5, brow: 0, lid: [0.3, 0.4] },      /* down to him: his hand out over him */
      { t: tPick + 0.52, hR: Wd(...add3(PK, wof(yI - PI))) }, { t: tLift, p: [-1.45, 0.44, 0.08], lean: 0.62, sp: [0.45, 0.1, 0], hd: [0.5, 0.15, 0], hR: Wd(...add3(SG, wof(yI - PI))), e: 'io' },      /* two claws for the hem of his cape; the cape comes up; then what is in it */
      { t: tArr, p: [-1.72, 0.67, 0], lean: 0.05, sp: [0.02, 0.1, 0], hd: [0.3, 0.2, 0.1], hR: Wd(...WH), eR: [-0.3, -0.8, 0.5], hL: [0.05, -0.45, -0.36], eL: [-0.6, -0.3, -0.75], gL: 0.4, e: 'io' },      /* and up, to where he can be looked at */
      { t: t22 + 0.2, hd: [0.3, 0.2, 0.18], brow: 0.05, lid: [0.34, 0.4] }, { t: t23 + 0.6, hd: [0.28, 0.2, -0.08], brow: 0.2 }, { t: t24 - 0.2, hd: [0.28, 0.2, -0.08] }, { t: t24 + 0.15, hd: [0.3, 0.2, 0], brow: 0.65, lid: [0.4, 0.5] },
      { t: tBite + 0.3, hd: [0.3, 0.2, 0], brow: 0.1, hR: Wd(...WH), gR: 0.14 }, { t: tGo - 0.16, brow: -0.5, lid: [0.02, 0.1], hR: Wd(...WH), gR: 0.14, sR: 0.5 },
      { t: tGo + 0.02, hR: [0.3, 0.1, 0.62], eR: [-0.5, -0.4, 0.8], gR: 0.15, sR: 1, e: 'out' }, { t: tGo + 0.14, p: [-1.8, 0.66, 0], lean: -0.08, hd: [-0.4, 0.2, 0], e: 'out' },      /* that was hot: the claws let go, and the hand is out of the way before he goes up through where it was */
      { t: tGo + 0.3, hR: [0.35, 0.0, 0.5] }, { t: tGo + 0.44, hR: [0.3, 0.14, 0.62] }, { t: tGo + 0.58, hR: [0.35, 0.0, 0.5] }, { t: tGo + 0.75, hR: [0.3, 0.1, 0.58], hd: [-0.95, 0.1, 0], brow: 0.3, lid: [0.2, 0.3] },
      { t: t26 - 0.3, hR: [0.05, -0.62, 0.3], eR: [-0.6, -0.3, 0.75], gR: 0.3, hd: [-0.98, 0.05, 0], p: [-1.76, 0.67, 0], lean: -0.05, brow: 0.6 }, { t: t27 + 0.9, hd: [-0.98, 0.05, 0] },
      { t: tQ + 0.6, hd: [-0.3, 0, 0], lean: 0.04, brow: 0.2 }, { t: tQ + 1.3, hd: [0.05, 0, 0], sp: [0.1, 0, 0] },      /* gone. He lets his breath go */
      { t: t28 - 0.5, hL: [0.05, -0.45, -0.36], eL: [-0.6, -0.3, -0.75], hd: [0.05, 0, 0] }, { t: t28 + 0.3, hL: [0.3, -0.14, -0.2], eL: [-0.2, -0.9, -0.6], gL: 0.3, sL: 0.2, hd: [0.45, 0.3, 0], brow: 0.2, lid: [0.3, 0.4] },      /* the band: she has something to say */
      { t: t29 - 0.1, hd: [0.45, 0.3, 0], brow: 0.2 }, { t: t29 + 0.25, hd: [0.4, 0.3, 0.1], brow: 0.75, lid: [0.4, 0.5] }, { t: t30 + 0.3, hd: [0.4, 0.3, 0.1], brow: 0.75 }, { t: t30 + 0.8, hd: [0.42, 0.3, 0], brow: 0.05, lid: [0.3, 0.35] },
      { t: t30 + 1.8, hL: [0.3, -0.14, -0.2], eL: [-0.2, -0.9, -0.6], hd: [0.42, 0.3, 0] }, { t: t30 + 2.6, hL: [0.05, -0.62, -0.3], eL: [-0.5, -0.4, -0.8], gL: 0.3, hd: [-0.1, -0.5, 0], sp: [0.02, -0.2, 0], brow: 0.1 }, { t: TT, hd: [-0.12, -0.55, 0] });
    cue(tOut, (k, a) => k.pat(a)); cue(tOut + 1.24, (k, a) => k.step(a, 0.2)); for (let i = 0; i < 6; i++) cue(t21 + 1.2 + i * 0.16, (k, a) => k.pat(a)); cue(tPick + 0.6, (k, a) => k.rustle(a, 0.4));
    cue(tBite + 0.04, (k, a) => k.knock(a, 0.5)); cue(tBite + 0.25, (k, a) => k.fire(a, 0.7, 1.2)); cue(tGo, (k, a) => { k.launch(a); k.fall(a + 0.1, 0.01); }); cue(tGo + 0.05, (k, a) => k.squeak(a, 2.2, 1.4)); flash(tGo, 0.3, 0.3);
    cue(tQ + 0.2, (k, a) => k.shimmer(a)); cue(t28 - 0.4, (k, a) => { k.bell(a, 587.33, 4, 0.05); k.bell(a + 0.5, 440, 4, 0.04); }); cue(t30 + 0.9, (k, a) => { k.bell(a, 293.66, 6, 0.06); k.bell(a + 0.9, 369.99, 6, 0.05); k.bell(a + 1.8, 440, 6, 0.05); k.bass(a, 146.83, 8, 0.09); });
    /* his boots: fire under him in Manny's hand, and a line of it all the way up */
    { const FIRE = [9, 4.2, 1.4], V2c = [5.5, 2.2, 11]; SPK.push({ t: tBite + 0.25, dt: 0.4, at: [LA[0], LA[1] - 0.1, LA[2]], n: 40, dir: [0, -1, 0], cone: 0.5, v: [0.5, 2.2], life: [0.2, 0.5], size: [0.012, 0.004], g: 3, drag: 1.5, col: FIRE, a: 1, jit: 0.02 });
      for (let i = 0; i < 46; i++) { const fr = i / 45, y = LA[1] - 0.06 + fr * 61; SPK.push({ t: tGo + 1.5 * Math.sqrt(fr), dt: 0.04, at: [LA[0], y, LA[2]], n: 5, dir: [0, -1, 0], cone: 0.6, v: [0.3, 2.5], life: [0.5, 1.3], size: [0.03 + 0.5 * fr, 0.01], g: 2, drag: 1.2, col: i % 3 ? FIRE : V2c, a: 1, jit: 0.04 + fr * 0.4 }); }
      dust({ t: tGo, dt: 0.3, at: [LA[0], LA[1] - 0.05, LA[2]], n: 14, v: [0.2, 1], life: [0.8, 1.6], size: [0.06, 0.5], g: -0.3, col: [0.7, 0.66, 0.75], a: 0.3, jit: 0.05 }); }
    kit.star(t27 + 0.9, 1.7, new V3(LA[0], 300, LA[2]), 30, 2, [7, 3, 14], 0.4);      /* a violet dot; then nothing */
    fxG.add(dotsOn(SPK, true, uT), dotsOn(DST, false, uT));
    const _a = new V3(), _b = new V3(), _q = new Q4(), _q2 = new Q4(), _q3 = new Q4(), _e = new T.Euler(), _m = new M4(), AZ3 = new V3(0, 0, 1), AX3 = new V3(1, 0, 0);
    const putBone = (bone, wpos, wquat) => { const par = bone.parent; bone.position.copy(par.worldToLocal(_b.copy(wpos))); par.getWorldQuaternion(_q2); bone.quaternion.copy(_q2.invert()).multiply(wquat); bone.updateMatrixWorld(true); };      /* a bone, put where it is wanted in the world whatever it hangs from */
    const QF = new Q4().setFromEuler(new T.Euler(1.3, 0.55, 0.2)), PLATE = { R: [new V3(1.95, 0.16, -1.0), new T.Euler(1.5, 0.4, 0.3)], L: [new V3(2.25, 0.16, 0.95), new T.Euler(-1.4, 0.2, -0.5)] }, B1 = new V3(0.72, 0.2, 0.06);
    ctx.c6end = { H: O.stateAt(KM, TT), G: O.stateAt(KG, TT), HR: HR.toArray(), heap() { for (const x of ['R', 'L']) putBone(Gr.b['pauld' + x], PLATE[x][0], _q.setFromEuler(PLATE[x][1])); putBone(Gr.b.head, HR, QF); } };      /* (chapter 7: the heap as it was left. heap(): every frame, after the bodies are posed) */
    sequence({ id: 'compact', dur: TT, place: 'ring', look: 'sunset', lookAt: (tl) => ['sunset', 'dusk0', 0.5 * sstep(t28, TT, tl)], hard: true, cast: { manny: KM, grim: KG, imp: KI }, fxG, who: { GRIMHORN: 'imp' },
      shake: (tl) => { let s2 = 0; for (const [t, k, d] of SH) s2 += k * pulse(tl, t, d); return s2; },
      cam(shot) {
        const CT = [HOLDP[0] + 0.01, HOLDP[1] - 0.05, HOLDP[2] + 0.04];      /* the hand over him, the two claws, and Grimhorn under them */
        shot([{ t: 0, tg: [0.1, 1.15, 0], az: 9, el: 4, d: 7.8, sh: [0, 1, 0, 10] }, { t: tHelm + 0.85, tg: [0.2, 1.0, 0], az: 12, el: 4, d: 7.2, e: 'lin' }]);
        shot([{ t: tHelm + 0.85, tg: [0.2, 0.3, 0.1], az: 24, el: 7, d: 3.0, sh: [-0.5, 1, 0, 7] }, { t: tRest + 0.2, tg: [-1.15, 0.32, 0.12], az: 32, el: 8, d: 2.4, e: 'out' }]);      /* with the helm, as it rolls */
        shot([{ t: tRest + 0.2, tg: [-1.2, 0.26, 0.25], az: 34, el: 8, d: 1.9, sh: [-1.2, 1, 0.2, 5] }, { t: tOut + 1.3, tg: [-1.16, 0.26, 0.32], az: 40, el: 8, d: 1.6, e: 'lin' }]);
        shot([{ t: tOut + 1.3, tg: [I0[0] - 0.03, 0.15, I0[2]], az: -30, el: 4, d: 0.74, sh: [-1.2, 1, 0.3, 5] }, { t: t21 + 1.0, tg: [I0[0] - 0.03, 0.155, I0[2]], az: -26, el: 4, d: 0.62, e: 'lin' }]);      /* Grimhorn: about as tall as the helm is wide */
        shot([{ t: t21 + 1.0, tg: [-1.7, 1.2, 0], az: 42, el: -30, d: 2.0, floor: 0.06, sh: [-1.5, 1, 0.2, 5] }, { t: t21 + 1.75, tg: [-1.7, 1.2, 0], az: 40, el: -30, d: 1.9, floor: 0.06, e: 'lin' }]);      /* and what he is shouting up at */
        shot([{ t: t21 + 1.75, tg: [I0[0] - 0.03, 0.155, I0[2]], az: -26, el: 4, d: 0.62, sh: [-1.2, 1, 0.3, 5] }, { t: tPick + 0.1, tg: [I0[0] - 0.03, 0.155, I0[2]], az: -23, el: 4, d: 0.6, e: 'lin' }]);
        shot([{ t: tPick + 0.1, tg: [-1.2, 0.5, 0.26], az: 26, el: 4, d: 2.3, sh: [-1.4, 1, 0.2, 6] }, { t: t22 - 0.35, tg: [-1.42, 0.98, 0.14], az: 21, el: 2, d: 2.5, e: 'lin' }]);      /* two claws, and the hem of a cape */
        shot([{ t: t22 - 0.35, tg: [-1.47, 1.12, 0.08], az: 52, el: -3, d: 1.65, sh: [-1.5, 1, 0, 5] }, { t: t23 - 0.15, tg: [-1.47, 1.12, 0.08], az: 48, el: -3, d: 1.55, e: 'lin' }]);      /* Manny, and what he has hold of */
        shot([{ t: t23 - 0.15, tg: CT, az: 12, el: -4, d: 0.72, sh: [-1.5, 1, 0, 5] }, { t: t24 - 0.12, tg: CT, az: 8, el: -4, d: 0.66, e: 'lin' }]);      /* what he has hold of */
        shot([{ t: t24 - 0.12, tg: [-1.47, 1.12, 0.08], az: 50, el: -3, d: 1.6, sh: [-1.5, 1, 0, 5] }, { t: tBite - 0.25, tg: [-1.47, 1.12, 0.08], az: 47, el: -3, d: 1.55, e: 'lin' }]);
        shot([{ t: tBite - 0.25, tg: CT, az: 10, el: -4, d: 0.7, sh: [-1.5, 1, 0, 5] }, { t: tGo + 0.06, tg: CT, az: 8, el: -4, d: 0.68, e: 'lin' }]);
        shot([{ t: tGo + 0.06, tg: [-1.4, 2.0, 0.1], az: 16, el: -24, d: 6.4, floor: 0.2, sh: [-1.5, 1, 0, 7] }, { t: t26 - 0.25, tg: [-1.4, 3.4, 0.1], az: 18, el: -34, d: 6.8, floor: 0.2, e: 'lin' }]);      /* from the floor: up he goes */
        shot([{ t: t26 - 0.25, tg: [-1.72, 1.22, 0], az: 34, el: 48, d: 3.2, sh: [-1.5, 1, 0, 6] }, { t: t27 + 1.0, tg: [-1.72, 1.22, 0], az: 30, el: 50, d: 3.5, e: 'lin' }]);      /* from where he went: Manny, calling after him */
        shot([{ t: t27 + 1.0, tg: [LA[0], 40, LA[2]], az: 0, el: -84, d: 39.6, floor: 0.2, fr: 1, sh: [0, 1, 0, 12] }, { t: tQ + 1.0, tg: [LA[0], 40, LA[2]], az: 3, el: -84, d: 39.6, floor: 0.2, fr: 1, e: 'lin' }]);      /* straight up: a violet dot */
        shot([{ t: tQ + 1.0, tg: [-1.62, 1.12, -0.06], az: 62, el: 0, d: 2.0, sh: [-1.5, 1, 0, 6] }, { t: t30 + vd('6.30') + 0.7, tg: [-1.62, 1.14, -0.06], az: 56, el: 0, d: 1.75, e: 'lin' }]);      /* the band */
        shot([{ t: t30 + vd('6.30') + 0.7, tg: [0, 1.5, 0], az: 36, el: 6, d: 12.5, sh: [0, 1, 0, 14] }, { t: TT, tg: [0, 2.0, 0], az: 40, el: 8, d: 15.5, e: 'lin' }]);
      },
      lines: [[t21, '6.21'], [t22, '6.22'], [t23, '6.23'], [t24, '6.24'], [t25, '6.25'], [t26, '6.26'], [t27, '6.27', { gain: 0.45 }], [t28, '6.28', SP], [t29, '6.29'], [t30, '6.30', SP]],
      cues,
      bed: (tl) => ({ wind: 0.5, drone: 0.7 * (1 - sstep(tGo, tGo + 2, tl)) + 0.5 * sstep(t30, TT, tl), air: 0.3 * sstep(tQ, t28, tl) }),
      update(tl, amb, fx, camera) {
        ring.crack.visible = ring.pit.visible = ring.slam.visible = ring.crater.visible = ring.rubble.visible = true; ring.fall(1);
        ring.gold.value = (5 - 3.6 * sstep(0, 20, tl)) * (0.8 + 0.2 * Math.sin(amb * 3)); ring.goldR.value = 23; ring.goldC.value.set(0.9, 0); goldL.position.set(0.9, 0.5, 0); goldL.intensity = 18 * (1 - sstep(0, 12, tl));
        Gr.b.chest.getWorldPosition(vLight.position); vLight.position.y += 0.1; vLight.intensity = Gr.num('glow', tl, 0, 5) * 0.45;
        /* the plates that let go: a shoulder's, first; the other as it all comes down */
        for (const [x, t0] of [['R', tPl], ['L', tCol + 0.35]]) { const u = sat((tl - t0) / 0.55); if (u <= 0) continue; const bone = Gr.b['pauld' + x], E = PLATE[x]; bone.getWorldPosition(_a); bone.getWorldQuaternion(_q);
          _a.set(lerp(_a.x, E[0].x, u), lerp(_a.y, E[0].y, u * u), lerp(_a.z, E[0].z, u)); _q.slerp(_q3.setFromEuler(E[1]), u); if (u >= 1) _a.y += 0.03 * pulse(tl, t0 + 0.55, 0.25); putBone(bone, _a, _q); }
        /* the helm: off, down in front of the heap, and along the floor to his feet; then what is in it wants to be out */
        if (tl >= tHelm) { const head = Gr.b.head, u1 = sat((tl - tHelm) / 0.35), u2 = EASE.out(sat((tl - tHelm - 0.35) / 1.5)); head.getWorldPosition(_a);
          if (u1 < 1) { _a.set(lerp(_a.x, B1.x, u1), lerp(_a.y, B1.y, u1 * u1), lerp(_a.z, B1.z, u1)); } else { _a.lerpVectors(B1, HR, u2); _a.y += 0.16 * Math.abs(Math.sin(u2 * 9)) * (1 - u2); }
          const left = (HR.x - _a.x) / 0.17; _q.setFromAxisAngle(AZ3, -left).multiply(QF); let k = 0; for (const t of KICK) k += pulse(tl, t, 0.3); _a.y += 0.07 * k; _q.multiply(_q3.setFromAxisAngle(AX3, 0.3 * k));
          if (tl > tOut - 0.1 && tl < tOut + 1.0) { const w = Math.sin(sat((tl - tOut + 0.1) / 1.1) * PI); _q.multiply(_q3.setFromAxisAngle(AX3, 0.12 * w * Math.sin(tl * 30))); }      /* (it rocks as he climbs out of it) */
          putBone(head, _a, _q); }
        /* Grimhorn by the cape, between the points of two claws. hw: how far Manny's hand is the pinch (it is one as it comes down over him, and until it lets go) · cw: how far the pinch has the cape (and so him) ·
           bt: which way the gathered hem is from his collar. Until he is off the floor the claws are where the keys have his cape; after that they are where pinAt says, and he is moved until his cape is there */
        const hw = sstep(tPick + 0.05, tPick + 0.3, tl) * (1 - sstep(tGo - 0.14, tGo - 0.05, tl)), cw = sstep(tPick + 0.52, tPick + 0.62, tl) * (tl < tGo ? 1 : 0);
        if (hw > 0 || cw > 0) { const bt = lerp(CB0, CB1, sstep(tPick + 0.6, tLift + 0.04, tl)), lift = sstep(tLift, tLift + 0.25, tl), th = thAt(tl);
          Im.capeAt(bt, _a); Im.b.chest.localToWorld(_a).multiplyScalar(Im.k); pinAt(tl, _b).lerp(_a, 1 - lift); _b.y += 0.12 * (1 - sstep(tPick + 0.3, tPick + 0.52, tl));      /* (they come down on the cape from over his back, open, and close on it) */
          if (hw > 0) { palmAt(Mn, 'R', _b, _fw.set(Math.cos(th), 0, -Math.sin(th)), UPH, hw, PINCH_AT); pinchPose(Mn, 'R', hw * (0.7 + 0.3 * sstep(tPick + 0.5, tPick + 0.6, tl))); }
          if (cw > 0) { Im.cape(cw * (1 - sstep(tGo - 0.14, tGo - 0.05, tl)), bt); _b.sub(_a).multiplyScalar(cw * Im.ik); Im.root.position.add(_b); Im.root.updateMatrixWorld(true); } }
        Im.b.pelvis.getWorldPosition(bootL.position).multiplyScalar(Im.k); bootL.position.y -= 0.08; bootL.intensity = 30 * sstep(tBite + 0.25, tBite + 0.5, tl) * (1 - sstep(tGo + 0.3, tGo + 1.2, tl));
        uT.value = tl; kit.update(tl); let fl = 0; for (const [t, k, d] of FL) fl += k * pulse(tl, t, d); fx.flash = fl; fx.fade = sstep(TT - 1.6, TT - 0.1, tl); band(1.2 * sstep(t28 - 0.6, t28, tl) * (1 - sstep(t30 + 1.2, t30 + 2.4, tl))); },
    });
  }
}
