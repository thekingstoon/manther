/* ------------------------------------------------------------------ chapter 1: The Smallest Monkey. Beats 4 to 8, at the Last Oasis: morning, the Leap, dusk, night. */
function buildChapter1(ctx) {
  const { oasis, PL } = ctx, HP = PI / 2, { A, B, C } = VIL, O = oasis;
  const woodM = new T.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.85 });
  const mkStick = () => mesh(merge([place(new T.CylinderGeometry(0.016, 0.012, 0.6, 7), 0, -0.28, 0), place(ball(0.03, 0.03, 0.03, 8, 6), 0, 0.02, 0)]), woodM, true);
  const group = (...things) => { const g = new T.Group(); g.add(...things); PL.oasis.add(g); g.visible = false; return g; };
  const day = () => { M.lamp.emissiveIntensity = 0.25; O.vineTo(); };
  const birdsFor = (dur, every = 0.55) => { const L = []; for (let i = 0, t = 0.2; t < dur; i++, t += every + (i * 37 % 10) * 0.04) L.push([t, (k, at) => k.chirp(at, 2300 + (i * 733 % 1900), 2 + (i % 3), 0.35 + (i % 4) * 0.12)]); return L; };
  // the landing: along it from its end at the Gap; its seats are its two sides
  const yLand = dirYaw(0.965, 0.263), rLand = rightOf(yLand), land = (u) => mix3(VIL.landB, VIL.landA, u);
  const seat = (u, sd) => { const p = land(u); return [p[0] + rLand[0] * sd * 0.4, p[1], p[2] + rLand[2] * sd * 0.4]; }, seatYaw = (sd) => yLand - sd * HP;

  /* ============ beat 5 is worked out first, because beat 4 ends on where it begins ============ */
  const FY = C.y, H = VIL.hang, LD = [0.652, 0, 0.758], PP = [-0.758, 0, 0.652];       // Nana's deck; the limb over it runs along LD; PP is square to that
  const M5 = add3([H[0], FY, H[2]], PP, 0.42), yM = dirYaw(-PP[0], -PP[2]), N5 = add3(M5, PP, -0.8), N5b = add3(M5, PP, -1.16), yN = yM + PI;       // where Manny and Nana stand, facing each other
  const PH = [H[0] - LD[0] * 0.35, 7.33, H[2] - LD[2] * 0.35], PD = add3(add3(M5, PP, -0.58), LD, 0.12), yPd = dirYaw(PP[0] * 0.6 + LD[0] * 0.8, PP[2] * 0.6 + LD[2] * 0.8);   // where Pip hangs, and where she lands
  const hdM = [M5[0], FY + 1.2, M5[2]], hdN = [N5[0] + PP[0] * 0.2, FY + 0.98, N5[2] + PP[2] * 0.2], hdN2 = [N5b[0], FY + 1.06, N5b[2]], hdPh = [PH[0], 6.66, PH[2]], hdPd = [PD[0], FY + 0.63, PD[2]], knot = add3(add3(up3(M5, 0.74), LD, 0.135), PP, -0.04), GAPAT = [-7.5, 7.4, 0];
  const pM = up3(M5, 0.655), pN = up3(N5, 0.6 * 0.9), pN2 = up3(N5b, 0.63 * 0.9), pPd = up3(PD, 0.655 * 0.5);
  const D5 = dialog(1.5, [[0, '1.01'], [0.35, '1.02'], [0.3, '1.03'], [2.3, '1.04'], [0.45, '1.05'], [0.5, '1.06'], [1.75, '1.07'], [0.4, '1.08'], [0.45, '1.09']]), t5 = D5.t, e5 = D5.e, T5 = D5.end + 1.0;
  const tFr = e5['1.03'] + 0.3, tTug = t5['1.04'] - 0.45, tDrop = e5['1.06'] + 0.45, tLand = tDrop + 0.5;
  const KM5 = [], KN5 = [], KP5 = []; let tie5 = () => {}, tPull5 = 0;      /* (tie5, tPull5: set below, where beat 5's keys are made; beat 4's update calls tie5 too) */
  { const m = (t, o) => KM5.push(Object.assign({ t, e: 'io' }, o)), n = (t, o) => KN5.push(Object.assign({ t, e: 'io' }, o)), p = (t, o) => KP5.push(Object.assign({ t, e: 'io' }, o));
    const lm = (to, nod, tilt) => lookHd(pM, yM, 1, to, nod, tilt), ln = (to, nod, tilt) => lookHd(pN, yN, 0.9, to, nod + 0.2, tilt), ln2 = (to, nod, tilt) => lookHd(pN2, yN, 0.9, to, nod + 0.08, tilt), lp = (to, nod, tilt) => lookHd(pPd, yPd, 0.5, to, nod, tilt);
    // Manny: the arm on the knot's side held out and back, away from her hands (lower and level with him, his elbow hung beside his hip exactly where she works; straight out to the side it points at the camera and the hand covers his chest), the other hanging; tail going; told about it, the tail stops dead
    const UPR = [-0.32, -0.52, 0.76];      /* (request 15: it was [-0.3, -0.12, 0.62], the forearm turned up and back behind the elbow, which a shoulder does not do: now the whole arm is held out and back, nearly straight) */
    // The sash is round him and not yet tied: its two ends are in her hands (tw0, tw1; tp0, tp1 say where in them), and there is no knot (kn) until she pulls it tight and lets go
    const tRel = tTug + 0.32, TY5 = tying({ w1: [1.3, 2.25], p1: [2.3, 2.7], r1: [3.2, 3.7], w2: [5.0, 6.1], tug: tTug, rel: tRel }), _tyA = new V3(), _tyB = new V3(), _tyN = new V3(), _tyP = new V3(), tPat5 = t5['1.04'] + 0.38, nana5 = ctx.cast.nana, manny5 = ctx.cast.manny;
    /* The tying (tying(), 68-moves.js): the first wrap and the first pull are in the close shot of the knot (1.45 to 2.74); the second wrap is while the camera is behind him; the last pull is the tug, in the second close shot.
       tie5(tt, tl, amb): her fists are put where the tying has them at tt, round the knot as it is at this moment, and the ends of his sash are laid again to them. Called by this beat's update, and by beat 4's with tt 0 (it ends on this beat's first picture). */
    tPull5 = TY5.p1[0];
    tie5 = (tt, tl, amb) => { const w = 1 - sstep(tRel + 0.05, tRel + 0.35, tt), Mk = manny5.b.sashA.matrixWorld;
      if (w > 0) { TY5.at(tt, _tyA, _tyB); fistAt(nana5, 'R', _tyA.applyMatrix4(Mk).multiplyScalar(manny5.k), { w }); fistAt(nana5, 'L', _tyB.applyMatrix4(Mk).multiplyScalar(manny5.k), { w }); manny5.runChains(tl, amb, true); manny5.root.updateMatrixWorld(true); }
      /* the pat: the palm of her near hand on the knot, from his side: fingers along his hip towards his back and a little up */
      const wp = sstep(tPat5 - 0.22, tPat5 - 0.02, tt) * (1 - sstep(tPat5 + 0.1, tPat5 + 0.34, tt));
      if (wp > 0) { _tyA.set(0.3, 0.05, 0.95).normalize(); _tyP.copy(_tyA).multiplyScalar(0.035).applyMatrix4(Mk).multiplyScalar(manny5.k); palmAt(nana5, 'L', _tyP, _tyB.set(-0.9, 0.3, 0.28).transformDirection(Mk), _tyN.copy(_tyA).transformDirection(Mk), wp, [0, -0.085, 0.02]); } };
    const feel = [knot[0] + LD[0] * 0.07 - PP[0] * 0.02, knot[1] + 0.1, knot[2] + LD[2] * 0.07 - PP[2] * 0.02];      /* where his wrist is when his fingers are on the knot: outside it and above (at the knot itself, his hand was in his hip) */
    KM5.push(stand(0, 1, M5, yM, { set: { e: 'hold', hL: HANG.hL, hR: UPR, gR: 0.3, hd: [0.5, -0.5, 0], tl: [0.55, 0.16, 2.6], sash: 1, brow: 0.3, look: [0, 0], kn: 0, tw0: 1, tw1: 1, tp0: Sp('nL', 0, -0.085, 0.03), tp1: Sp('nR', 0, -0.085, -0.03) } }));      /* (tp: at the middle of each of her fists, where fistAt has the fist) */
    for (const q of TY5.keys) KM5.push(q); m(tRel, { tw0: 1, tw1: 1 }); m(tRel + 0.3, { e: 'in', tw0: 0, tw1: 0 });      /* (the knot grows as it is pulled: half at the first pull, whole at the tug; it used to appear) */
    m(t5['1.01'] + 0.1, { hd: [0.5, -0.5, 0] }); m(t5['1.01'] + 0.5, { hd: lm(hdN), brow: 0.5 }); m(t5['1.02'] + 0.2, { hd: lm(hdN, -0.08), brow: 0.75, hR: [-0.28, -0.38, 0.82] }); m(e5['1.02'] + 0.2, { hd: lm(hdN), brow: 0.6 });
    m(tFr - 0.15, { tl: [0.55, 0.16, 2.6], hd: lm(hdN), brow: 0.6, lid: [0.12, 0.15] }); m(tFr + 0.05, { e: 'out', tl: [1.05, 0.02, 0], brow: 0.85, lid: [0, 0], sp: [0, 0, 0], look: [0, 0] });      /* his back and his eyes stay where they were until the tail stops: unsaid, they had been turning towards it since the start of the scene */
    m(tFr + 0.45, { hd: [0.25, 1.15, 0.1], sp: [0, 0.5, 0], look: [0.5, -0.2] });      // he is still looking round at his tail when she pulls the knot tight (he used to look back at the knot first, and the two moves ran into each other: his head and back went round, back, round and back again inside a second)
    m(tTug - 0.05, { p: pM, hd: [0.25, 1.15, 0.1], sp: [0, 0.5, 0], look: [0.5, -0.2], tl: [1.05, 0.02, 0] }); m(tTug + 0.1, { e: 'out', p: add3(pM, PP, -0.05), sp: [0.12, 0.3, 0.1], brow: 0.7 });      /* (jerked towards her: that is the way she pulls now; it was towards the camera) */ m(tTug + 0.45, { p: pM, sp: [0, 0, 0], hd: lm(knot, 0.1), look: [0, 0], brow: 0.3, lid: [0.12, 0.15] }); m(tTug + 1.2, { tl: [0.8, 0.1, 0.25] });
    m(t5['1.04'] + 0.7, { hL: HANG.hL, hR: UPR, hd: lm(knot, 0.1) }); m(t5['1.04'] + 1.4, { hL: [0.2, -0.5, -0.2], hR: Wd(...feel), hd: lm(knot, 0.15), brow: 0.5 });
    m(e5['1.04'] - 0.3, { hd: lm(knot, 0.15), hL: [0.2, -0.5, -0.2], hR: Wd(...feel) }); m(t5['1.05'], { hd: lm(hdN2), brow: 0.7, hL: HANG.hL, hR: HANG.hR }); m(e5['1.05'] + 0.3, { hd: lm(hdN2, -0.05), brow: 0.75 });
    m(e5['1.06'] - 0.9, { brow: 0.7, hd: lm(hdN2) }); m(e5['1.06'] - 0.3, { brow: -0.15, hd: lm(hdN2, 0.12), lid: [0.3, 0.2] });
    m(tDrop + 0.3, { hd: lm(hdN2, 0.12), lean: 0, brow: -0.15 }); held(KM5, tLand - 0.2, 'hL', 'hR'); m(tLand + 0.05, { e: 'out', hd: lm(hdPd), lean: -0.1, brow: 0.5, lid: [0, 0.1], hL: [0.1, -0.4, -0.4], hR: [0.1, -0.4, 0.4] }); m(tLand + 0.8, { lean: 0, brow: 0.2, lid: [0.12, 0.15], hL: HANG.hL, hR: HANG.hR, hd: lm(hdPd) });
    m(t5['1.07'] + 1.5, { hd: lm(hdPd) }); m(t5['1.07'] + 2.0, { hd: lm(GAPAT, 0.1) , brow: 0.05 }); m(t5['1.07'] + 2.9, { hd: lm(GAPAT, 0.1) }); m(t5['1.07'] + 3.4, { hd: lm(hdPd), brow: 0.1 }); m(e5['1.07'], { hd: lm(hdPd, 0, 0.12), brow: -0.1, lid: [0.4, 0.2] });
    held(KM5, t5['1.08'] - 0.4, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); m(t5['1.08'] - 0.14, { hL: [0.1, -0.5, -0.46], hR: [0.1, -0.5, 0.46] }); m(t5['1.08'] + 0.1, { hd: lm(hdPd, 0.06, 0.12), brow: -0.2, lid: [0.45, 0.2], ...HIP }); m(T5 + 0.5, { hd: lm(hdPd, 0.06, 0.1), brow: -0.1 });
    // Nana: stooped over the knot, her hands at it; a look up when she speaks; the last pull, a pat, and she straightens
    // her hands side by side in front of his hip with the fingers to the knot, a hand's width between them (they were at one spot, each through the other, and through his arm)
    const kn = (ld, fr, dy = 0) => Wd(M5[0] + LD[0] * ld - PP[0] * fr, FY + 0.73 + dy, M5[2] + LD[2] * ld - PP[2] * fr);        // a place by the knot: so far to his right, so far in front of him
    // A place by the knot. (fr: in front of him; rt: to his right, which is towards the camera; up.)
    const by = (fr, rt, up) => Wd(knot[0] - PP[0] * fr + LD[0] * rt, knot[1] + up, knot[2] - PP[2] * fr + LD[2] * rt);
    /* her hands: the keys only have them near (tie5 puts the fists exactly, every frame, until she lets go): the near one (L) out along its end, the far one (R) nearer his hip and lower; her right elbow up and out, so that
       that forearm comes down on to its fist from above and goes over the held end, not through it */
    const NEAR = { hL: by(0.2, 0.1, -0.04), hR: by(0.09, -0.04, -0.08), eR: [-0.2, 0.2, 1], eL: [-0.3, -0.6, -0.7] }, PULLED = { hL: by(0.2, 0.12, 0.02), hR: by(0.12, -0.04, -0.14) };
    KN5.push(stand(0, 0.9, N5, yN, { h: 0.6, set: Object.assign({ e: 'hold', lean: 0.38, sp: [0.42, 0.25, 0], hd: ln(knot, -0.25), gL: 0.95, gR: 0.95, brow: 0.1, lid: [0.34, 0.2], tl: [0.2, 0.12, 0.25] }, NEAR) }));
    n(TY5.p1[0], { sp: [0.42, 0.25, 0] }); n(TY5.p1[1], { sp: [0.38, 0.25, 0] }); n(TY5.p1[1] + 0.6, { sp: [0.42, 0.25, 0] });      /* (her back gives a little with each pull) */
    n(tTug - 0.1, Object.assign({ sp: [0.42, 0.25, 0] }, NEAR)); n(tTug + 0.09, Object.assign({ e: 'out', sp: [0.34, 0.25, 0] }, PULLED));      /* the last pull */
    n(tRel, Object.assign({ gL: 0.95, gR: 0.95 }, PULLED)); held(KN5, tRel, 'eL', 'eR'); n(tRel + 0.25, { gL: 0.25, gR: 0.25, hL: by(0.24, 0.16, 0.0), hR: by(0.18, -0.04, -0.12) });      /* and open: the ends drop out of her hands */
    n(t5['1.01'] - 0.2, { hd: ln(knot, -0.25) }); n(t5['1.01'] + 0.15, { hd: ln(hdM, -0.3), brow: -0.25 }); n(e5['1.01'] + 0.3, { hd: ln(hdM, -0.3) }); n(e5['1.01'] + 0.7, { hd: ln(knot, -0.25), brow: 0.1 });
    n(t5['1.03'] - 0.1, { hd: ln(knot, -0.25) }); n(t5['1.03'] + 0.2, { hd: ln(hdM, -0.32), brow: -0.3 }); n(e5['1.03'] + 0.9, { hd: ln(hdM, -0.32), brow: -0.3 }); n(e5['1.03'] + 1.4, { hd: ln(knot, -0.25), brow: 0.1 });
    n(t5['1.04'] + 0.1, { hd: ln(knot, -0.25) });
    n(tPat5, { hL: by(0.11, 0.05, -0.02), gL: 0.1 }); n(t5['1.04'] + 0.6, { hL: by(0.22, 0.12, 0.03), hR: [0.24, -0.44, 0.34], eR: REST.eR, hd: ln(hdM, -0.2), brow: 0.4 });      /* a pat on the knot with her near hand (tie5 puts the palm on it); the right has gone down out of the way */
    n(t5['1.04'] + 1.15, { hL: [0.2, -0.5, -0.31], hR: [0.22, -0.46, 0.3], eL: REST.eL, eR: REST.eR, gL: 0.25 });        /* her hands are away before his comes to feel the knot */
    { const ts = t5['1.04'] + 0.75, rN = rightOf(yN), ft = (pt, sd, dy = 0) => [pt[0] + rN[0] * sd * 0.08, FY + dy, pt[2] + rN[2] * sd * 0.08];
      n(ts, { p: pN, lean: 0.38, fL: ft(N5, -1), fR: ft(N5, 1) }); n(ts + 0.22, { e: 'lin', fR: ft(mix3(N5, N5b, 0.5), 1, 0.04) }); n(ts + 0.42, { e: 'lin', fR: ft(N5b, 1) }); n(ts + 0.5, { e: 'lin', fL: ft(N5, -1) }); n(ts + 0.7, { e: 'lin', fL: ft(mix3(N5, N5b, 0.5), -1, 0.04) }); n(ts + 0.9, { e: 'lin', fL: ft(N5b, -1) });
      n(ts + 0.95, { lean: 0.16, sp: [0.3, 0, 0], p: pN2, hL: [0.2, -0.5, -0.31], hR: [0.22, -0.46, 0.3], hd: ln2(hdM, -0.12), brow: 0.45, lid: [0.3, 0.2], gL: 0.3, gR: 0.3 }); }
    n(e5['1.04'], { hd: ln2(hdM, -0.1, 0.08), brow: 0.45 });
    n(t5['1.06'] - 0.1, { hd: ln2(hdM, -0.1, 0.08), brow: 0.45 }); n(t5['1.06'] + 0.3, { hd: ln2(hdM, -0.05), brow: 0.1, lid: [0.45, 0.2] }); n(e5['1.06'] - 1.2, { hd: ln2(hdM, -0.12) }); n(e5['1.06'] - 0.7, { hd: ln2(hdM, -0.02, -0.08), brow: 0.2 });
    n(tDrop + 0.3, { hd: ln2(hdM, -0.05) }); n(tLand + 0.1, { e: 'out', hd: ln2(hdPd, -0.1), brow: 0.3, lid: [0.2, 0.2] }); n(t5['1.07'] + 3.0, { hd: ln2(hdPd, -0.1) , brow: 0.2 }); n(t5['1.07'] + 3.5, { hd: ln2(hdPd, -0.12, 0.1), brow: 0.35, lid: [0.4, 0.2] }); n(T5 + 0.5, { hd: ln2(hdM, -0.08), brow: 0.3 });
    // Pip: by her feet from the loop of vine, swaying; down between them; and she explains
    const hang = (t, o) => p(t, Object.assign({ p: [PH[0], PH[1] - 0.265, PH[2]], yaw: yM + HP + PI, lean: PI, fL: [PH[0] + 0.03, PH[1], PH[2] - 0.03], fR: [PH[0] - 0.03, PH[1], PH[2] + 0.03], fwL: 0, fwR: 0,      /* each foot on its own side of her: upside down and facing along the limb, her right is +PP (the other way round, her legs crossed) */ fpL: 0.6, fpR: 0.6, hL: [0.12, 0.5, -0.3], hR: [0.12, 0.5, 0.3], tl: [0.3, 0.1, 0.4], sp: [0.1, 0, 0], hd: [-0.3, 0, 0], brow: 0.4, gL: 0.2, gR: 0.2 }, o));
    hang(0, Object.assign({}, REST, { e: 'hold', roll: 0.1, hd: [-0.3, 0, 0], brow: 0.4, tl: [0.3, 0.1, 0.4], gL: 0.2, gR: 0.2 })); for (let i = 1, t = 0.9; t < tDrop - 0.3; i++, t += 0.9) hang(t, { roll: i % 2 ? -0.12 : 0.12, hd: [-0.3, i % 2 ? 0.25 : -0.25, 0] });
    hang(tDrop - 0.25, { roll: 0, hd: [-0.4, 0, 0], sp: [0.3, 0, 0], hL: [0.2, 0.4, -0.2], hR: [0.2, 0.4, 0.2] }); hang(tDrop, { e: 'in', roll: 0, sp: [0.4, 0, 0], hL: [0.2, 0.4, -0.2], hR: [0.2, 0.4, 0.2] });
    const rP = rightOf(yPd), fx = (sd) => [PD[0] + rP[0] * sd * 0.05, FY, PD[2] + rP[2] * sd * 0.05];
    p(tDrop + 0.27, { e: 'lin', p: [lerp(PH[0], PD[0], 0.55), 6.5, lerp(PH[2], PD[2], 0.55)], lean: HP * 0.8, yaw: yPd, fL: Sp('p', 0.1, -0.2, -0.08), fR: Sp('p', 0.1, -0.2, 0.08), hL: [0.2, -0.1, -0.4], hR: [0.2, -0.1, 0.4], sp: [0.5, 0, 0] });
    p(tLand, { e: 'in', p: up3(PD, 0.21), lean: 0.5, yaw: yPd, roll: 0, fL: fx(-1), fR: fx(1), fwL: 1, fwR: 1, hL: [0.25, -0.5, -0.3], hR: [0.25, -0.5, 0.3], sp: [0.5, 0, 0], hd: [-0.5, 0, 0], tl: [0.9, 0.1, 0.3] });
    p(tLand + 0.14, { e: 'out', p: up3(PD, 0.15), lean: 0.6 }); p(tLand + 0.55, { p: pPd, lean: 0, sp: [0, 0, 0], hL: HANG.hL, hR: HANG.hR, hd: lp(hdM), brow: 0.5, tl: [0.6, 0.18, 0.5] });
    const a = t5['1.07'];
    p(a, { hd: lp(hdM), hL: HANG.hL, hR: HANG.hR, sL: REST.sL, sR: REST.sR, gL: 0.2, gR: 0.2 }); p(a + 0.35, { hL: [0.25, -0.38, -0.42], hR: [0.25, -0.38, 0.42], sL: 0.8, sR: 0.8, gL: 0, gR: 0, hd: lp(hdM, -0.1, 0.12), brow: 0.6, sp: [-0.06, 0, 0] }); p(a + 1.0, { hL: [0.25, -0.38, -0.42], hR: [0.25, -0.38, 0.42] });
    p(a + 1.45, { hR: Wd(pPd[0] + (GAPAT[0] - pPd[0]) * 0.022, pPd[1] + 0.34, pPd[2] + (GAPAT[2] - pPd[2]) * 0.022), hL: [0.03, -0.6, -0.27], gR: 0.6, hd: lp(GAPAT, 0.3), sp: [0, -0.3, 0], brow: 0.5 }); p(a + 2.5, { hR: Wd(pPd[0] + (GAPAT[0] - pPd[0]) * 0.022, pPd[1] + 0.36, pPd[2] + (GAPAT[2] - pPd[2]) * 0.022), hd: lp(hdM), sp: [0, -0.2, 0] });
    p(a + 3.0, { hR: [0.28, -0.3, 0.12], hL: [0.3, -0.26, 0.02], gR: 0.5, gL: 0.4, sp: [0, 0, 0], hd: lp(hdN2, 0.05) }); p(a + 3.3, { hL: [0.3, -0.3, 0.06] }); p(a + 3.6, { hL: [0.3, -0.26, 0.02] }); p(a + 4.2, { hR: [0.28, -0.3, 0.12], hL: [0.3, -0.26, 0.02], hd: lp(hdM) });
    p(a + 4.7, { hL: [0.1, 0.2, -0.5], hR: [0.1, 0.2, 0.5], gL: 0, gR: 0, sL: 1, sR: 1, sp: [-0.15, 0, 0], hd: lp(hdM, -0.15), brow: 0.8, p: up3(pPd, 0.03) }); p(a + 5.6, { hL: [0.1, 0.2, -0.5], hR: [0.1, 0.2, 0.5] }); p(e5['1.07'] + 0.3, { hL: HANG.hL, hR: HANG.hR, gL: 0.3, gR: 0.3, sp: [0, 0, 0], brow: 0.4, p: pPd, hd: lp(hdM) });
    p(t5['1.09'] - 0.2, { hd: lp(hdM), hL: HANG.hL, hR: HANG.hR, brow: 0.3, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR }); p(t5['1.09'] + 0.3, { ...HIP, hd: lp(hdM, -0.18), brow: 0.15, sp: [-0.1, 0, 0] });
    p(t5['1.09'] + 1.2, { lid: [0.12, 0.15] }); p(t5['1.09'] + 1.5, { lid: [0.8, 0.5], hd: lp(hdM, -0.3, 0.1), brow: 0.5 }); p(T5 + 0.5, { lid: [0.8, 0.5], hd: lp(hdM, -0.3, 0.1) });
  }
  const stick5 = mkStick(), fx5 = group(stick5); stick5.position.set(C.x - 1.62, FY + 0.62, C.z - 0.25); stick5.rotation.set(0, 0, -0.28);

  /* ============ beat 4: the Last Oasis ============ */
  { const T4 = 25, wAC = pathOf(VIL.brAC), wBC = pathOf((u) => VIL.brBC(1 - u)), first = (K) => [Object.assign({}, K[0], { t: 0, e: 'hold' })];
    const K1 = walk(1.0, 2, 17, wAC, { from: 1.4, to: wAC.len * 0.6 }), K2 = walk(0.94, 4, 15, wBC, { from: 1.2, to: wBC.len * 0.56, first: 1 });
    const K4 = [stand(0, 0.72, land(0.92), yLand), stand(15.3, 0.72, land(0.92), yLand)].concat(walk(0.72, 15.5, 2.4, lineTo(land(0.92), land(0.14)), { gait: 'run' })); K4.push(Object.assign(stand(18.4, 0.72, land(0.14), yLand), { hd: [0.6, 0, 0], lean: 0.25 }));
    const K3 = [sitEdge(0, 1.06, seat(0.32, 1), seatYaw(1), { set: { hd: [0.1, 0.5, 0] } })], K5 = [stand(0, 0.98, [-0.25, A.y, 1.12], 2.4, { set: { hL: [0.1, 0.5, -0.3], hd: [-0.1, 0.3, 0] } }), { t: 3, hL: [0.1, 0.62, -0.5] }, { t: 3.6, hL: [0.1, 0.62, -0.1] }, { t: 4.2, hL: [0.1, 0.62, -0.5] }, { t: 4.8, hL: [0.1, 0.62, -0.1] }, { t: 6, hL: HANG.hL }];
    const KB = [stand(0, 1.2, [-3.3, A.y, 0], PI, { set: { hL: [0.05, 0.75, -0.2], hR: [0.05, 0.75, 0.2], sp: [-0.2, 0, 0] } })]; for (let i = 1; i < 9; i++) KB.push({ t: i * 2.6, e: 'io', sp: [i % 2 ? 0.1 : -0.2, 0, i % 2 ? 0.5 : -0.5], hL: [0.05, 0.75, i % 2 ? 0.1 : -0.3], hR: [0.05, 0.75, i % 2 ? 0.3 : -0.1] });
    for (const K of [K1, K2, K4, K5]) K[0].tl = [0.3, 0.12, 0.3];      /* the troop's tails low, as at the Gap: carried high, they met the backs of their heads */
    sequence({ id: 'oasis', chapter: 'The Smallest Monkey', chapterN: 1, dur: T4, place: 'oasis', look: 'morning', hard: true,
      cast: { manny: first(KM5), nana: first(KN5), pip: first(KP5), brak: KB, t1: K1, t2: K2, t3: K3, t4: K4, t5: K5 }, fxG: group(mkStick()),
      cam(shot) {
        shot([{ t: 0, tg: [-7, 9, -6], az: 44, el: 2.5, d: 150, fov: 36, floor: 12, sh: [-7, 6, -6, 30] }, { t: 8.5, tg: [-7, 8, -6], az: 38, el: 9, d: 62, e: 'lin' }, { t: 15, tg: [-7.2, 6.6, -5], az: 22, el: 17, d: 30, e: 'lin' }, { t: 20.5, tg: [-7.5, 7.3, -0.5], az: 3, el: 5, d: 15.5, e: 'io' }, { t: T4, tg: [-7.5, 7.0, 0], az: -2, el: 3, d: 13.5, e: 'lin' }]);
      },
      bed: (tl) => ({ wind: 0.5 - 0.38 * sstep(4, 14, tl), air: sstep(5, 13, tl) }),
      cues: [...birdsFor(T4, 0.7).filter(([t]) => t > 6), ...[10.5, 12.2, 13.1, 14.6, 16.0, 17.2, 18.8, 20.4, 22.0].map((t, i) => [t, (k, at) => { k.ook(at, 430 + (i * 97 % 260), 0.5 + 0.3 * sstep(10, 18, t)); k.ook(at + 0.16, 470 + (i * 131 % 300), 0.5); if (i % 3 === 0) k.ook(at + 0.34, 620, 0.4); }]),
        ...[[1.0, 293.66], [2.0, 440], [3.0, 587.33], [5.0, 493.88], [6.0, 440], [7.0, 369.99], [9.0, 293.66], [10.0, 440], [11.0, 587.33], [12.0, 739.99], [13.0, 659.26], [14.0, 587.33], [16.0, 440], [17.0, 493.88], [18.0, 587.33], [20.0, 440], [21.0, 369.99], [22.0, 293.66]].map(([t, f]) => [t, (k, at) => k.mar(at, f, 0.1)]),
        ...[1, 5, 9, 13, 17, 21].map((t, i) => [t, (k, at) => k.bass(at, [146.83, 123.47, 146.83, 196, 146.83, 110][i], 3.2, 0.12)])],
      update(tl, amb, fx) { day(); fx.fade = 1 - sstep(0, 1.2, tl); tie5(0, tl, amb); },
    });
  }

  /* ============ beat 5: the sash ============ */
  { const mid = mix3(up3(M5, 0.8), up3(N5, 0.8), 0.5), mid2 = mix3(up3(M5, 0.8), up3(N5b, 0.8), 0.5), azF = 40.7, azM = Math.atan2(-PP[0], -PP[2]) / DEG, sh = [H[0], FY + 0.6, H[2], 4.5];
    const kc = [knot[0] - PP[0] * 0.1, knot[1] + 0.04, knot[2] - PP[2] * 0.1];      /* between the knot and her hands */
    sequence({ id: 'sash', dur: T5, place: 'oasis', look: 'morning', cast: { manny: KM5, nana: KN5, pip: KP5 }, fxG: fx5,
      cam(shot) {
        // the two of them; then her hands, an end of the sash in each: one holds its end taut, the other takes its own round it, and they pull
        shot([{ t: 0, tg: up3(mid, 0.1), az: azF + 6, el: 5, d: 3.5, sh }, { t: 1.45, tg: up3(mid, 0.09), az: azF + 5, el: 5, d: 3.35, e: 'lin' }]);
        shot([{ t: 1.45, tg: kc, az: azF + 2, el: 9, d: 1.05, sh }, { t: t5['1.02'] - 0.1, tg: kc, az: azF - 1, el: 9, d: 0.98, e: 'lin' }]);
        shot([{ t: t5['1.02'] - 0.1, tg: up3(hdM, -0.05), az: azF + 46, el: 2, d: 1.5, sh }, { t: t5['1.03'] + 0.25, tg: up3(hdM, -0.05), az: azF + 44, el: 2, d: 1.44, e: 'lin' }]);
        shot([{ t: t5['1.03'] + 0.25, tg: add3(up3(M5, 0.72), PP, 0.2), az: azF - 118, el: 7, d: 2.5, sh }, { t: tTug - 0.6, tg: add3(up3(M5, 0.76), PP, 0.2), az: azF - 114, el: 6, d: 2.35, e: 'lin' }]);
        // the pull: her hands fly apart, and there is the knot; she lets go, and pats it
        shot([{ t: tTug - 0.6, tg: kc, az: azF + 3, el: 9, d: 1.0, sh }, { t: t5['1.04'] + 0.8, tg: up3(kc, 0.03), az: azF, el: 8, d: 1.12, e: 'lin' }]);
        shot([{ t: t5['1.04'] + 0.8, tg: up3(mid, 0.06), az: azF + 7, el: 4, d: 2.9, sh }, { t: t5['1.05'] - 0.15, tg: up3(mid2, 0.1), az: azF + 4, el: 4, d: 2.8, e: 'io' }]);
        shot([{ t: t5['1.05'] - 0.15, tg: up3(hdM, -0.05), az: azF + 46, el: 2, d: 1.5, sh }, { t: t5['1.06'] - 0.1, tg: up3(hdM, -0.05), az: azF + 44, el: 2, d: 1.45, e: 'lin' }]);
        shot([{ t: t5['1.06'] - 0.1, tg: up3(hdN2, -0.02), az: azF - 44, el: 2, d: 1.5, sh }, { t: tDrop - 0.1, tg: up3(hdN2, -0.02), az: azF - 42, el: 2, d: 1.42, e: 'lin' }]);
        shot([{ t: tDrop - 0.1, tg: up3(mid2, 0.16), az: azF + 2, el: 2, d: 3.9, sh }, { t: t5['1.07'] + 1.1, tg: up3(mid2, -0.08), az: azF, el: 2, d: 3.3, e: 'io' }]);
        shot([{ t: t5['1.07'] + 1.1, tg: up3(hdPd, 0.06), az: azF + 8, el: 9, d: 1.75, sh }, { t: t5['1.08'] - 0.1, tg: up3(hdPd, 0.06), az: azF + 12, el: 9, d: 1.6, e: 'lin' }]);
        shot([{ t: t5['1.08'] - 0.1, tg: up3(hdM, -0.08), az: azF + 40, el: -13, d: 1.6, sh }, { t: t5['1.09'] - 0.1, tg: up3(hdM, -0.08), az: azF + 38, el: -13, d: 1.52, e: 'lin' }]);
        shot([{ t: t5['1.09'] - 0.1, tg: up3(hdPd, 0.02), az: azF + 6, el: 6, d: 1.3, sh }, { t: T5, tg: up3(hdPd, 0.02), az: azF + 10, el: 6, d: 1.2, e: 'lin' }]);
      },
      lines: D5.lines,
      bed: () => ({ wind: 0.1, air: 0.8 }),
      cues: [...birdsFor(T5, 0.9), [tFr + 0.05, (k, at) => k.pat(at)], [tPull5 + 0.1, (k, at) => k.rustle(at, 0.25)], [tTug + 0.06, (k, at) => { k.pat(at); k.whoosh(at, 0.2); }], [t5['1.04'] + 0.38, (k, at) => k.pat(at)], [tDrop + 0.05, (k, at) => k.whoosh(at, 0.3)], [tLand, (k, at) => k.knock(at, 0.6)]],
      update(tl, amb) { day(); tie5(tl, tl, amb); },
    });
  }

  /* ============ beat 6: the Gap ============ */
  { const RY = A.y, LY = B.y, ZB = 0.26, K = { manny: [], pip: [], brak: [], nana: [], t1: [], t2: [], t3: [], t4: [], t5: [] }, PV = VIL.pivot, RG = 6.25, TH1 = 38.5 * DEG, TH2 = Math.asin((-1.0 - VIL.pivot[0]) / 6.25),      /* out almost to the landing; back until his hands are a body's depth short of the trunk */ TOUT = 1.2, TBK = 1.7;
    const t10 = 2.4, e10 = t10 + voxDur('1.10'), tRunB = e10 + 0.45, tOff = tRunB + 1.0, FLY = 1.25, tLandB = tOff + FLY, t11 = tLandB + 1.6, e11 = t11 + voxDur('1.11'), tFlip = e11 + 0.5;
    const tBack = e11 + 1.3, t12 = tBack + 0.5, tR = tBack + 0.95, tB = tR + 1.25, tLook = tB + 1.75, tPov = tLook + 0.75, t13 = tPov + 1.45, e13 = t13 + voxDur('1.13'), tGrab = e13 + 0.75, tSplat = tGrab + TOUT + TBK, tSlide = tSplat + 1.0, tThunk = tSlide + 1.4;
    const t14 = tSplat + 0.75, e14 = t14 + voxDur('1.14'), tHop = e14 - 0.2, t15 = e14 + 0.7, e15 = t15 + voxDur('1.15'), T6 = e15 + 1.5;
    const th = (t) => { const a = t - tGrab; if (a <= 0) return 0; if (a <= TOUT) return -TH1 * Math.sin(HP * a / TOUT); const u = (a - TOUT) / TBK; if (u < 1) return -TH1 + (TH1 + TH2) * (1 - Math.cos(HP * u)); const b = a - TOUT - TBK; return TH2 * Math.exp(-b * 0.45) * Math.cos(b * 1.5); };
    const grip = (an, r = RG) => [PV[0] + r * Math.sin(an), PV[1] - r * Math.cos(an), PV[2]];
    // where everyone is: Brak out on the runway; Manny and Pip at its mouth; Nana and two of the troop on the deck behind; three more across the Gap
    const B0 = [-2.6, RY, ZB], BOFF = [-4.8, RY, ZB], BL = [-10.9, LY, 0.18], M0 = [-1.55, RY, -0.14], M1 = [-1.28, RY, -0.2], ME = [-4.74, RY, 0], P0 = [-1.78, RY, 0.48], PB = [-1.95, RY, 0.3], N0 = [0.62, RY, 1.12], hdB = up3(BL, 0.55);
    const pM0 = up3(M0, 0.655), pP0 = up3(P0, 0.33), SPL = [-0.7, grip(TH2)[1] - 0.72, 0], END = [-1.12, RY + 0.185, 0];
    const track = [[0, up3(B0, 1.5)], [tRunB, up3(B0, 1.5)], [tOff, up3(BOFF, 1.6)], [tOff + FLY * 0.5, [-7.9, RY + 3.1, ZB]], [tLandB, up3(BL, 1.2)], [tBack, up3(BL, 1.2)], [tR, up3(M1, 1.2)], [tB, up3(ME, 1.2)], [tGrab, up3(ME, 1.3)], [tGrab + TOUT, grip(-TH1, RG + 0.6)], [tGrab + TOUT + TBK * 0.6, grip(0, RG + 0.6)], [tSplat, up3(SPL, 0.4)], [tSlide, up3(SPL, 0.4)], [tThunk, up3(END, 0.4)], [T6 + 1, up3(END, 0.4)]];
    const crowd = (name, k, key0, o = {}) => { const L = K[name], p0 = key0.p, yaw = key0.yaw; L.push(Object.assign(key0, { e: 'hold', tl: [0.3, 0.12, 0.3] }));      /* tails low: they look up a good deal, and a tail carried high meets the back of the head */ watch(L, p0, yaw, k, track.filter(([t]) => !(o.skip && o.skip(t))));
      if (!o.quiet) { cheer(L, tLandB + 0.1 + (o.late || 0), 1.3, p0, o.rest); laughing(L, tSplat + 0.5 + (o.late || 0), 1.2, key0.sp); laughing(L, e14 - 1.0 + (o.late || 0) * 0.5, 1.3, key0.sp); } return L; };
    crowd('nana', 0.9, stand(0, 0.9, N0, 2.6, { h: 0.62, set: { lean: 0.14, sp: [0.3, 0, 0], hR: [0.2, -0.42, 0.24], gR: 0.9, lid: [0.34, 0.2] } }), { quiet: true });
    crowd('t4', 0.72, stand(0, 0.72, [1.14, RY, 0.72], 2.8), { late: 0.1 }); crowd('t5', 0.98, stand(0, 0.98, [0.45, RY, -1.15], 3.5), { late: 0.2 });
    crowd('t1', 1.0, stand(0, 1.0, add3(VIL.landA, rLand, 0.55), yLand), { late: 0.15 });
    crowd('t3', 1.06, sitEdge(0, 1.06, seat(0.8, 1), seatYaw(1), { set: { sp: [0.5, 0.5, 0] } }), { late: 0.05, rest: { hL: Sp('r', 0.24, 0.07, -0.17), hR: Sp('r', 0.24, 0.07, 0.17) } });
    crowd('t2', 0.94, sitEdge(0, 0.94, seat(0.93, -1), seatYaw(-1), { set: { sp: [0.5, -0.5, 0] } }), { late: 0.25, rest: { hL: Sp('r', 0.24, 0.07, -0.17), hR: Sp('r', 0.24, 0.07, 0.17) } });
    // Brak: a champion's stretches, a word over his shoulder, the run, twice over in the air, and down on one hand — where he stays, to talk
    { const b = (t, o) => K.brak.push(Object.assign({ t, e: 'io' }, o)), LB = 6 * PI, hand = [BL[0] - 0.02, LY, BL[2]], up = up3(BL, 1.33 * 1.0), k = 1.2;
      K.brak.push(stand(0, k, B0, PI, { set: { e: 'hold', hL: [0.05, 0.78, -0.22], hR: [0.05, 0.78, 0.22], sp: [-0.25, 0, 0.4], hd: [-0.2, 0, 0], tl: [0.6, 0.15, 0.5], brow: 0.5 } }));
      b(1.0, { sp: [-0.25, 0, -0.4], hL: [0.05, 0.78, -0.1], hR: [0.05, 0.78, 0.34] }); b(2.0, { sp: [-0.1, 0, 0.3], hL: [0.05, 0.78, -0.3], hR: [0.05, 0.78, 0.1], hd: [-0.1, 0, 0] });
      b(t10 + 0.2, { sp: [0, 0.75, 0], hd: [0.12, 1.15, 0], hL: [0.3, -0.1, -0.16], hR: [0.36, -0.1, 0.42], gL: 0.9, brow: 0.6, lid: [0.4, 0.3] }); b(t10 + 1.2, { hL: [0.34, -0.05, -0.1], hR: [0.4, -0.05, 0.38] }); b(t10 + 2.0, { sp: [0, 0.75, 0], hd: [0.2, 1.15, 0.1], hL: [0.3, -0.1, -0.16], hR: [0.36, -0.1, 0.42] });
      held(K.brak, t10 + 2.2, 'eL', 'gR', 'sR'); b(t10 + 2.6, { ...HIPL, hR: [0.2, 0.25, 0.3], sR: 1, gR: 0, hd: [0.05, 1.2, 0], brow: 0.75 }); b(e10 - 0.4, { hR: [0.2, 0.3, 0.3], hd: [0.05, 1.2, 0], sp: [0, 0.75, 0] });
      held(K.brak, e10 - 0.05, 'p', 'lean'); b(e10 + 0.3, { sp: [0, 0, 0], hd: [0, 0, 0], hL: [0.03, -0.6, -0.3], hR: [0.03, -0.6, 0.3], eL: REST.eL, gL: REST.gL, gR: 0.3, sR: 0.3, brow: 0.2, lid: [0.2, 0.2], p: up3(B0, 0.6 * k), lean: 0.2 });
      for (const q of walk(k, tRunB, 0.95, lineTo(B0, BOFF), { gait: 'run' })) K.brak.push(q);
      b(tOff - 0.02, { e: 'in', p: up3(BOFF, 0.5 * k), lean: 0.5, roll: 0, hL: [0.1, -0.55, -0.3], hR: [0.1, -0.55, 0.3], jaw: 0 });
      for (let i = 1; i <= 25; i++) { const u = i / 25, tuck = sstep(0.04, 0.2, u) * (1 - sstep(0.8, 0.96, u));
        b(tOff + FLY * u, { e: 'lin', p: [lerp(BOFF[0], BL[0], u), lerp(RY + 0.6 * k, up[1], u) + 1.9 * 4 * u * (1 - u), lerp(ZB, BL[2] + 0.1, u)], lean: 0.5 + (5 * PI - 0.5) * (0.12 * u + 0.88 * u * u * (3 - 2 * u)), yaw: PI,
          fL: Sp('p', lerp(0.05, 0.3, tuck), lerp(-0.56, -0.24, tuck), -0.12), fR: Sp('p', lerp(-0.1, 0.3, tuck), lerp(-0.56, -0.24, tuck), 0.12), fwL: u < 0.1 ? 1 : 0, fwR: u < 0.1 ? 1 : 0, hL: [lerp(0.1, 0.3, tuck), lerp(0.5, -0.3, tuck), -lerp(0.25, 0.36, tuck)], hR: u > 0.86 ? Wd(hand[0], hand[1], hand[2]) : [lerp(0.1, 0.3, tuck), lerp(0.5, -0.3, tuck), lerp(0.25, 0.36, tuck)],        /* tucked, a hand outside each knee: nearer in, they were up to 6 cm inside his shins */
          sp: [0.7 * tuck, 0, 0], hd: [0.3 * tuck, 0, 0] }); }
      const stood = (t, sw, o) => b(t, Object.assign({ p: [up[0] + 0.03 * sw, up[1], up[2] + 0.1 + 0.03 * sw], lean: 5 * PI + 0.05 * sw, yaw: PI, roll: 0.1, hR: Wd(hand[0], hand[1], hand[2]), gR: 0, sR: 0.8, fL: Sp('p', 0.32 + 0.05 * sw, -0.44, -0.16), fR: Sp('p', -0.22 - 0.05 * sw, -0.5, 0.16), sp: [-0.1, 0, 0] }, o));
      stood(tLandB + 0.02, 0, { e: 'out', hL: [0.1, 0.1, -0.6], hd: [-0.5, 0, 0], jaw: 0.3, brow: 0.7 }); stood(tLandB + 0.8, 1, { hL: [0.1, 0.1, -0.6], hd: [-0.5, 0.2, 0] }); stood(t11 - 0.2, -1, { hL: [0.35, -0.2, -0.3], hd: [-0.55, 0, 0], gL: 0.2, jaw: 0 });
      for (let i = 0, t = t11 + 0.3; t < e11; i++, t += 0.85) stood(t, i % 2 ? 1 : -1, { hL: i === 1 ? [0.5, -0.1, -0.2] : [0.4, -0.22, -0.3 + 0.08 * (i % 2)], hd: [-0.55, i % 2 ? 0.12 : -0.08, 0], brow: 0.65 });
      stood(tFlip - 0.1, 0, { e: 'in', hL: [0.3, -0.3, -0.3], hd: [-0.3, 0, 0] }); held(K.brak, tFlip - 0.12, 'eL', 'eR', 'gL', 'fwL', 'fwR');
      const BS = [-10.55, LY, 0.12]; b(tFlip + 0.22, { e: 'lin', p: [-10.75, LY + 1.25, 0.15], lean: 5.5 * PI, roll: 0, hR: [0.2, -0.3, 0.3], hL: [0.2, -0.3, -0.3], fL: Sp('p', 0.2, -0.4, -0.12), fR: Sp('p', 0.2, -0.4, 0.12), sp: [0.3, 0, 0], hd: [0, 0, 0], gR: 0.3, sR: 0.3 });
      K.brak.push(Object.assign(stand(tFlip + 0.5, k, BS, PI, { set: { e: 'out', lean: LB, ...HIP, brow: 0.6, lid: [0.4, 0.3], tl: [0.6, 0.15, 0.5] } }), { p: up3(BS, 0.5 * k) })); b(tFlip + 0.85, { p: up3(BS, 0.655 * k) });
      K.brak.push(Object.assign(stand(tFlip + 1.6, k, BS, 2 * PI, { set: { lean: LB, ...HIP, brow: 0.6, lid: [0.4, 0.3], tl: [0.6, 0.15, 0.5] } })));
      const pB = up3(BS, 0.655 * k), lb = (to, nod) => lookHd(pB, 0, k, to, nod);
      held(K.brak, tGrab - 0.6, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'lean'); watch(K.brak, pB, 0, k, [[tR, up3(M1, 1.2)], [tB, up3(ME, 1.2), { brow: 0.3 }], [tGrab, up3(ME, 1.3), { brow: 0.7, hL: HANG.hL, hR: HANG.hR, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR, lean: LB }], [tGrab + TOUT, grip(-TH1, RG + 0.6), { brow: 0.9, lean: LB - 0.25, hL: [0.3, 0.1, -0.3], hR: [0.3, 0.1, 0.3] }], [tGrab + TOUT + 0.8, grip(0, RG + 0.6), { lean: LB, brow: 0.6 }], [tSplat, up3(SPL, 0.4), { hL: HANG.hL, hR: HANG.hR }]]);
      b(t14 - 0.25, { hd: lb(up3(SPL, 0.4)), hR: [0.03, -0.62, 0.3], hL: [0.03, -0.62, -0.3], sp: [0, 0, 0] }); b(t14 + 0.15, { hR: [0.62, 0.1, 0.12], gR: 0.9, hL: Sp('p', 0.16, 0.2, -0.05), sp: [-0.15, 0, 0], brow: 0.8, lid: [0.5, 0.4] });
      laughing(K.brak, t14 + 1.6, 0.7, [-0.1, 0, 0]); b(t14 + 2.6, { hR: [0.62, 0.05, 0.12], hd: lb(up3(END, 0.4)) }); b(e14 - 0.8, { hR: [0.6, 0.2, 0.1], sp: [-0.2, 0, 0] }); laughing(K.brak, e14 - 0.1, 1.6, [0.1, 0, 0]);
      b(e14 + 2.0, { hR: [0.2, -0.3, 0.2], hL: Sp('p', 0.16, 0.2, -0.05), hd: lb(up3(END, 0.4)), brow: 0.6 }); }
    // Manny: watches; is told; backs up; runs; stops with his toes over; looks down; the vine; out, back, and flat into the trunk; and down it
    { const m = (t, o) => K.manny.push(Object.assign({ t, e: 'io' }, o)), lm0 = (to, nod) => lookHd(pM0, PI, 1, to, nod), wr = (i) => ({ hL: [0.2, -0.42 + 0.02 * (i % 2), -0.15], hR: [0.2, -0.42 - 0.02 * (i % 2), 0.15] });      // his fists together in front of his sash, working against each other (side by side: wrists any nearer and the hands pass through each other)
      K.manny.push(stand(0, 1, M0, PI, { set: Object.assign({ e: 'hold', sash: 1, tl: [0.1, 0.2, 0.15], brow: 0.5, gL: 0.85, gR: 0.85, hd: lm0(up3(B0, 1.5)) }, wr(0)) }));
      for (let i = 1, t = 0.5; t < tBack - 0.3; i++, t += 0.5) m(t, wr(i));
      watch(K.manny, pM0, PI, 1, track.filter(([t]) => t <= tLandB));
      held(K.manny, tLandB - 0.1, 'jaw', 'brow'); m(tLandB + 0.5, { brow: 0.8, jaw: 0.3 }); m(t11 - 0.2, { hd: lm0(hdB), brow: 0.7, jaw: 0 }); m(e11 - 1.4, { hd: lm0(hdB), brow: 0.4 }); m(e11 - 0.6, { brow: -0.05, lid: [0, 0.1] }); m(e11 + 0.35, { hd: lm0(up3(P0, 0.6)), brow: 0.5, sp: [0.1, 0, 0] }); m(e11 + 0.9, { hd: lm0(up3(ME, 1.0), 0.05), sp: [0, 0, 0], brow: 0.3 });
      held(K.manny, tBack - 0.05, 'p', 'fL', 'fR', 'yaw', 'lean');
      for (const q of walk(1, tBack, 0.8, lineTo(M0, M1), { gait: 'creep', backward: true, hands: false })) K.manny.push(q);
      m(tBack + 0.8, Object.assign({ hd: [0.1, 0, 0], brow: -0.1, lid: [0.5, 0.3] }, wr(0))); m(tR - 0.05, { p: up3(M1, 0.52), lean: 0.5, hL: [-0.05, -0.3, -0.33], hR: [-0.05, -0.3, 0.33], hd: [-0.1, 0, 0], lid: [0.9, 0.8], brow: 0.2 });        /* crouched to run, fists drawn back by his ribs: lower, they were 6 cm into his thighs */
      for (const q of walk(1, tR, 1.25, lineTo(M1, ME), { gait: 'run' })) K.manny.push(q);
      m(tB - 0.3, { lid: [0.9, 0.8], hd: [-0.15, 0, 0], jaw: 0 }); m(tB - 0.05, { lid: [0, 0], brow: 0.9, jaw: 0.5, sp: [0, 0, 0] });      /* mouth shut and back straight until he opens his eyes: both had been on their way for seconds, through his line */
      // the stop: heels in, and the arms go round
      const E = [-4.87, RY, 0], fe = { fL: [E[0], RY, 0.09], fR: [E[0], RY, -0.09] };
      m(tB + 0.24, Object.assign({ e: 'out', p: [-4.8, RY + 0.6, 0], lean: -0.28, sp: [-0.2, 0, 0], yaw: PI, hd: [0.2, 0, 0] }, fe)); held(K.manny, tB + 0.12, 'gL', 'gR', 'sL', 'sR', 'tl');      // his fists stay fists until the stop throws his hands open
      for (let i = 0; i <= 18; i++) { const t = tB + 0.3 + i * 0.07, ph = i * 0.07 * TAU * 2.1, tip = 0.3 + 0.2 * Math.sin(i * 0.07 * 5.2);
        m(t, { e: 'lin', p: [-4.84 - 0.1 * tip, RY + 0.63, 0], lean: tip, sp: [-0.25 + 0.2 * Math.cos(ph * 0.5), 0, 0], hL: [0.1 + 0.34 * Math.cos(ph), 0.18 + 0.4 * Math.sin(ph), -0.42], hR: [0.1 + 0.34 * Math.cos(ph + 2.4), 0.18 + 0.4 * Math.sin(ph + 2.4), 0.42], sL: 1, sR: 1, gL: 0, gR: 0, tl: [1.0, -0.02, 1.5], hd: [0.2 + 0.2 * Math.sin(ph), 0, 0] }); }
      m(tLook, { p: [-4.86, RY + 0.65, 0], lean: 0.06, sp: [0, 0, 0], hL: [0, -0.15, -0.6], hR: [0, -0.15, 0.6], fpL: 0, fpR: 0, hd: [0, 0, 0], jaw: 0.1, brow: 0.6, tl: [0.9, 0.0, 0.2] }); m(tLook + 0.4, { hd: [-0.1, 0, 0], jaw: 0, brow: 0.5, lid: [0.5, 0.4] });
      m(tLook + 0.75, { e: 'out', hd: [0.9, 0, 0], sp: [0.2, 0, 0], lid: [0, 0], brow: 0.9 }); m(t13 - 0.5, { hd: [0.9, 0, 0], sp: [0.2, 0, 0] }); m(t13 + 0.1, { hd: [0.15, 1.05, 0], sp: [0, 0.3, 0], brow: 0.85, lid: [0, 0], hL: [0, -0.15, -0.6], hR: [0, -0.15, 0.6] });
      for (let i = 0; i <= 8; i++) m(e13 + 0.1 + i * 0.06, { e: 'lin', p: [-4.86 - (i > 5 ? 0.03 * (i - 5) : 0), RY + 0.65 + 0.012 * (i % 2 ? 1 : -1), 0], lean: 0.06 + 0.036 * i });      /* (no further forward than this: the knot at the end of the vine hangs just there) */
      held(K.manny, e13 + 0.15, 'jaw', 'hL', 'hR', 'hd', 'sp'); held(K.manny, tGrab - 0.13, 'fL', 'fR', 'eL', 'eR'); m(tGrab - 0.12, { hd: [-0.35, 0, 0], sp: [0, 0, 0], hL: [0.3, 0.2, -0.3], hR: [0.3, 0.2, 0.3], gL: 0, gR: 0, sL: 1, sR: 1, jaw: 0.7, brow: 0.9, fwL: 1, fwR: 1 });      // feet where they stood, elbows down and hands open until he grabs, mouth shut until he has said his line: left to themselves they crept there (the elbows over the whole scene: they were up beside his ears by the time he reached the edge; the hands all through his line, across his mouth in the close-up; and his head, turning back to the vine as he spoke, put the vine across his face: now he says it over his shoulder, and then turns and goes)
      m(tGrab - 0.05, { e: 'lin', hL: [0.3, 0.66, -0.14], hR: [0.3, 0.6, 0.14] });      /* up in front of his face and then back to the vine: straight there, both hands went through his head */
      for (let a = 0; a <= TOUT + TBK - 0.02; a += 0.05) { const t = tGrab + a, an = th(t), lg = th(t - 0.07), g = grip(an, RG - 0.3),      /* his hands well above his head, so that his arms have room either side of it */ turn = sstep(TOUT - 0.4, TOUT + 0.5, a), out = sat(a / TOUT), bk = sat((a - TOUT) / TBK), pq = grip(lg, RG + 0.74), rr = rightOf(PI + PI * turn), dl = Math.hypot(g[0] - pq[0], g[1] - pq[1]), sf = (g[0] - pq[0]) / dl, cf = (g[1] - pq[1]) / dl,
          fa = aheadOf(PI + PI * turn), bh = 0.12 * sstep(0.05, 0.4, a), pp = [g[0] - sf * 1.03 - fa[0] * bh, g[1] - cf * 1.03, g[2] - fa[2] * bh],      /* his hips trail behind the vine, but always the same way below his hands: on the vine's own line they were up to 1.2 m from them at the fastest part of the swing, further than his arms reach, and his fists came off it and into each other. And a hand's breadth behind the vine, which then hangs down in front of his face: straight below his hands, the vine ran through his mouth (not at the very start: there his feet have still to clear the end of the runway) */
          vx = -Math.sin(an), vy = Math.cos(an), rv = rr[0] * vx, qx = rr[0] - rv * vx, qy = -rv * vy, qz = rr[2], ql = Math.hypot(qx, qy, qz), X = qx / ql * 0.07, Y = qy / ql * 0.07, Z = qz / ql * 0.07;      /* (vx, vy): up the vine. (X, Y, Z): 7 cm to his right, square to the vine */
        // rr: his right, as he turns: a wrist either side of the vine, so that it runs through his fists and his arms do not cross; one fist above the other along the vine itself (level offsets put one forearm through the other fist while he turned at the top of the swing). sf, cf: the way from his hips up to his hands; he hangs in line with it, whichever way he is facing
        m(t, { e: 'lin', p: [pp[0], pp[1], pp[2]], yaw: PI + PI * turn, lean: Math.atan2(-sf * Math.cos(PI * turn), cf), roll: Math.asin(clamp(-sf * Math.sin(PI * turn), -1, 1)), sp: [0, 0, 0], eL: [0.2, -0.2, -1], eR: [0.2, -0.2, 1], hL: Wd(g[0] - X + vx * 0.07, g[1] - Y + vy * 0.07, g[2] - Z), hR: Wd(g[0] + X - vx * 0.07, g[1] + Y - vy * 0.07, g[2] + Z), gL: 1, gR: 1, sL: 0.3, sR: 0.3,
          fL: Sp('p', lerp(0.1, 0.5, out) * (1 - bk) + 0.2 * bk, lerp(-0.5, -0.3, out) * (1 - bk) - 0.3 * bk, -0.13), fR: Sp('p', lerp(0.0, 0.42, out) * (1 - bk) + 0.16 * bk, lerp(-0.5, -0.36, out) * (1 - bk) - 0.32 * bk, 0.13),      /* knees up from the first: his feet clear the end of the runway as he steps off it, and again on the way back over it */ fwL: 0, fwR: 0, fpL: 0, fpR: 0,
          hd: [bk > 0.3 ? -0.2 : -0.28, 0, 0],      /* looking up along the vine: his head back, clear of the end of it */ jaw: 0.8, brow: 0.9, lid: [0, 0], tl: [0.6, 0.1, 0.4] }); }
      const flatK = (t, y, o) => m(t, Object.assign({ p: [SPL[0], y, 0], yaw: 2 * PI, lean: 0.17, roll: 0, sp: [-0.25, 0, 0], eL: REST.eL, eR: REST.eR, hL: Sp('r', 0.44, 0.56, -0.5), hR: Sp('r', 0.44, 0.56, 0.4), gL: 0, gR: 0, sL: 1, sR: 1, fL: Sp('r', 0.07, -0.46, -0.42), fR: Sp('r', 0.07, -0.46, 0.42), kL: [0.25, 0, -1], kR: [0.25, 0, 1], fwL: 0, fwR: 0, fpL: 1.1, fpR: 1.1, hd: [-0.2, -1.1, 0], jaw: 0.5, brow: 0.4, lid: [0.1, 0.1], tl: [0.7, 0.05, 0.1] }, o));
      held(K.manny, tSplat - 0.25, 'kL', 'kR'); flatK(tSplat, SPL[1], { e: 'in' });      /* his knees turn out when he hits, not gradually from the start of the scene */ flatK(tSplat + 0.5, SPL[1], { lid: [0.6, 0.6], jaw: 0.2, brow: -0.1, tl: [0.2, 0.2, 0.1] }); flatK(tSlide, SPL[1], { lid: [0.6, 0.6], jaw: 0.2, brow: -0.1 });
      m(tThunk - 0.55, { e: 'lin', p: [SPL[0] - 0.12, RY + 0.75, 0], yaw: 2 * PI, lean: 0.08, kL: [0.25, 0, -1], kR: [0.25, 0, 1], fL: Sp('r', 0.07, -0.46, -0.42), fR: Sp('r', 0.07, -0.46, 0.42), hL: Sp('r', 0.44, 0.56, -0.5), hR: Sp('r', 0.44, 0.56, 0.4) });                 // down the trunk as he hit it: with nothing said here his feet and hands were already on their way to where he sits, which took them 5 cm into the trunk
      // he peels off the trunk, turns as he goes, and sits down hard with his back to it. He swings out to turn: turning where he sat, his head, an arm and both feet went through the trunk on the way round
      m(tThunk - 0.4, { e: 'lin', p: [-1.02, RY + 0.72, 0], yaw: 2.08 * PI, lean: -0.1, hd: [-0.1, -0.3, 0], hL: Sp('r', 0.3, 0.45, -0.46), hR: Sp('r', 0.3, 0.45, 0.42), fL: Sp('r', 0.1, -0.44, -0.38), fR: Sp('r', 0.1, -0.44, 0.38) });      /* off it first, */
      m(tThunk - 0.22, { e: 'lin', p: [-1.22, RY + 0.55, 0], yaw: 2.5 * PI, lean: -0.05, hd: [0.1, 0, 0], hL: Sp('r', 0, 0.2, -0.42), hR: Sp('r', 0, 0.2, 0.42), fL: Sp('r', 0.2, -0.38, -0.14), fR: Sp('r', 0.2, -0.38, 0.14), kL: [1, 0.3, -0.4], kR: [1, 0.3, 0.4], fpL: 0.2, fpR: 0.2 });      /* then round, with his feet under him (splayed, the toes of one went 7 cm into the trunk) */
      m(tThunk, { e: 'in', p: END, yaw: 3 * PI, lean: -0.3, sp: [0.45, 0, 0], hL: Sp('r', 0.12, -0.12, -0.3), hR: Sp('r', 0.12, -0.12, 0.3), gL: 0.3, gR: 0.3, sL: 0.3, sR: 0.3, fL: Sp('r', 0.5, -0.18, -0.16), fR: Sp('r', 0.5, -0.18, 0.16), kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4], fwL: 0, fwR: 0, fpL: -0.5, fpR: -0.5, hd: [0.3, 0, 0], lid: [0.7, 0.6], jaw: 0, brow: -0.2, tl: [0.9, 0.12, 0.05] });      /* his tail up behind him: laid out along the deck it ran into the trunk he is leaning on */
      m(tThunk + 0.12, { e: 'out', p: up3(END, 0.03) }); m(tThunk + 0.3, { p: END }); m(tThunk + 0.6, { hd: [0.5, 0, 0], sp: [0.55, 0, 0] }); m(t15 - 0.3, { hd: [0.5, 0, 0], lid: [0.7, 0.6] }); m(t15 + 0.6, { hd: [-0.1, 0.25, 0.1], sp: [0.45, 0, 0], lid: [0.45, 0.3], brow: -0.15 }); m(T6 + 0.5, { hd: [-0.1, 0.25, 0.1] }); }
    // Pip: beside him; a shove to start him; hands over her eyes at the end of it; and over to him with her verdict
    { const p = (t, o) => K.pip.push(Object.assign({ t, e: 'io' }, o)), lp0 = (to, nod) => lookHd(pP0, PI, 0.5, to, nod), pB2 = up3(PB, 0.33), yB = dirYaw(END[0] - PB[0], END[2] - PB[2] + 0.25);
      K.pip.push(stand(0, 0.5, P0, PI, { set: { e: 'hold', tl: [0.5, 0.13, 0.5], hd: lp0(up3(B0, 1.5)), ...HIP, brow: 0.1, lid: [0.4, 0.3] } }));
      const tTurn = tGrab + TOUT + 1.1, yW = dirYaw(SPL[0] - P0[0], SPL[2] - P0[2]), lp1 = (to, nod) => lookHd(pP0, yW, 0.5, to, nod);      // when she spins round after him, and the way she then faces: at the trunk
      watch(K.pip, pP0, PI, 0.5, track.filter(([t]) => t < tTurn)); p(tLandB + 0.6, { brow: 0.0, lid: [0.5, 0.3] }); p(e11 + 0.3, { hd: lp0(up3(M0, 1.2)), brow: 0.5, lid: [0.12, 0.15] });
      p(e11 + 0.7, { ...HIPR }); p(e11 + 1.0, { e: 'out', hR: Wd(M0[0] - 0.02, RY + 0.5, M0[2] + 0.225), eR: REST.eR, gR: 0 }); p(e11 + 1.3, { hR: Wd(M0[0] - 0.02, RY + 0.5, M0[2] + 0.225) }); p(e11 + 1.7, { hR: HANG.hR, gR: REST.gR });        /* and that arm stays down: he runs past on that side, and her elbow was in the way of his */
      p(tGrab + TOUT, { brow: 0.7, lid: [0, 0.1] });
      const hop = (t0, a, b, y0, y1, h = 0.52) => { const r = rightOf(y1), ft = (pt, sd) => [pt[0] + r[0] * sd * 0.045, RY, pt[2] + r[2] * sd * 0.045]; p(t0 + 0.08, { e: 'in', p: up3(a, 0.25), lean: 0.4 }); p(t0 + 0.26, { e: 'lin', p: up3(mix3(a, b, 0.5), h), yaw: (y0 + y1) / 2, lean: 0.3, fL: Sp('p', 0.08, -0.22, -0.08), fR: Sp('p', 0.08, -0.22, 0.08) });
        p(t0 + 0.44, { e: 'lin', p: up3(b, 0.26), yaw: y1, lean: 0.35, fL: ft(b, -1), fR: ft(b, 1) }); p(t0 + 0.62, { e: 'out', p: up3(b, 0.33), lean: 0 }); };
      // he comes back over her head: she spins round after him (she was looking over her shoulder, with her hands up in front of a face that was not there), sees him hit, and cannot look
      const EYES = { hL: [0.2, 0.3, -0.15], hR: [0.2, 0.3, 0.15], eL: [0.4, -1, -0.2], eR: [0.4, -1, 0.2], gL: 0.2, gR: 0.2 };      // her hands to the sides of her head
      held(K.pip, tTurn, 'p', 'fL', 'fR', 'yaw', 'lean', 'hd', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); hop(tTurn, P0, P0, PI, yW, 0.43); p(tTurn + 0.26, { hd: [-0.2, 0, 0], ...HANG, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR }); p(tTurn + 0.5, { hd: lp1(up3(SPL, 0.3)), brow: 0.8, lid: [0, 0] });
      held(K.pip, tSplat + 0.05, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sp'); p(tSplat + 0.32, { e: 'out', ...EYES, hd: [0.12, 0, 0], brow: -0.2, lid: [1, 1], sp: [0.15, 0, 0] });        // head down into her hands
      p(tSplat + 1.0, { ...EYES, hd: [0.12, 0, 0] }); p(tSplat + 1.4, { hL: [0.2, 0.3, -0.21], hR: [0.2, 0.3, 0.21], hd: lp1(up3(SPL, -0.2)), lid: [0.2, 0.2], brow: 0.5 });      /* and a look between them */ p(tThunk + 0.2, { ...HANG, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR, sp: [0, 0, 0], hd: lp1(up3(END, 0.3)), brow: 0.2 });
      held(K.pip, tHop, 'p', 'fL', 'fR', 'yaw', 'lean');
      hop(tHop, P0, mix3(P0, PB, 0.5), yW, (yW + yB) / 2); hop(tHop + 0.6, mix3(P0, PB, 0.5), PB, (yW + yB) / 2, yB);
      const lpb = (to, nod, tilt) => lookHd(pB2, yB, 0.5, to, nod, tilt), fm = up3(END, 0.5);
      // her hands behind her back: one in the other, the wrists bent in (straight, the hands stuck out behind her like fins)
      const BACK = { hL: Sp('p', -0.2, 0.02, -0.13), hR: Sp('p', -0.23, 0.02, 0.13), wL: [-1.2, 0, 0], wR: [-1.2, 0, 0] };      /* measured from her hips, so that they stay where they are when she bends */
      held(K.pip, tHop + 0.85, 'hL', 'hR', 'wL', 'wR'); p(tHop + 1.3, { hd: lpb(fm), sp: [0.2, 0, 0], ...BACK, brow: 0.4 }); p(t15 + 0.2, { hd: lpb(fm, 0, 0.2), sp: [0.3, 0, 0.15], brow: 0.5 }); p(t15 + 1.2, { hd: lpb(fm, 0, 0.2), sp: [0.3, 0, 0.15], hR: BACK.hR, wR: BACK.wR, gR: REST.gR });
      p(t15 + 1.6, { hd: lpb(fm, -0.1, -0.15), sp: [0.2, 0, -0.1], hR: [0.3, -0.2, 0.2], wR: [0, 0, 0], gR: 0.9, brow: 0.7 }); p(e15 + 0.3, { hd: lpb(fm, -0.1, -0.15), hR: [0.3, -0.2, 0.2] }); p(T6 + 0.5, { hd: lpb(fm), hR: BACK.hR, wR: BACK.wR, gR: REST.gR }); }
    const uT = { value: 0 }, LC = [0.2, 0.42, 0.11], fx6 = group(leaves([{ n: 46, at: [-0.5, SPL[1] + 2.4, 0], jit: 1.5, t: tSplat, dt: 0.1, v: [0.5, 2.2], up: 0.4, life: [4, 7], size: 0.08, col: LC }], uT), mkStick());
    const stick6 = fx6.children[1], run = (t0, n, dt, k = 0.5) => { const L = []; for (let i = 0; i < n; i++) L.push([t0 + i * dt, (kk, at) => kk.pat(at)]); return L; };
    sequence({ id: 'gap', dur: T6, place: 'oasis', look: 'morning', cast: K, fxG: fx6, uT,
      cam(shot) {
        const sh = [-5.5, 7.5, 0, 9], shA = [-2.5, 7.8, 0, 5], shB = [-10.8, 7.2, 0, 4];
        shot([{ t: 0, tg: [-6.6, 7.7, 0], az: -3, el: 3, d: 13.5, sh }, { t: t10 - 0.2, tg: [-6.2, 7.7, 0], az: -4, el: 3, d: 12.6, e: 'lin' }]);
        shot([{ t: t10 - 0.2, tg: [-2.35, RY + 1.25, 0.2], az: -38, el: 3, d: 3.7, sh: shA }, { t: tRunB, tg: [-2.4, RY + 1.3, 0.2], az: -33, el: 3, d: 3.4, e: 'lin' }]);
        shot([{ t: tRunB, tg: [-4.6, 8.5, 0], az: 2, el: 1, d: 8.6, on: 'brak', fw: 0.6, sh }, { t: tLandB + 0.1, tg: [-8.6, 8.4, 0], az: -6, el: 1, d: 8.0, fw: 0.6, e: 'lin' }]);
        shot([{ t: tLandB + 0.1, tg: [-11.0, LY + 0.95, 0.1], az: 22, el: 4, d: 4.6, sh: shB }, { t: t11 - 0.1, tg: [-11.0, LY + 0.95, 0.1], az: 18, el: 4, d: 4.1, e: 'out' }]);
        shot([{ t: t11 - 0.1, tg: [-10.9, LY + 0.8, 0.2], az: 84, el: 1, d: 3.7, sh: shB }, { t: e11 + 0.2, tg: [-10.9, LY + 0.62, 0.2], az: 76, el: 1, d: 2.7, e: 'io' }]);
        shot([{ t: e11 + 0.2, tg: [-1.6, RY + 0.95, 0.1], az: -52, el: 4, d: 2.7, sh: shA }, { t: tR, tg: [-1.5, RY + 0.95, 0.05], az: -48, el: 4, d: 2.6, e: 'lin' }]);
        shot([{ t: tR, tg: [-2.6, RY + 0.9, 0], az: -14, el: 4, d: 5.6, on: 'manny', fw: 0.7, sh: shA }, { t: tB + 0.1, tg: [-4.5, RY + 0.9, 0], az: -24, el: 3, d: 4.6, fw: 0.7, e: 'lin' }]);
        shot([{ t: tB + 0.1, tg: [-4.95, RY + 0.85, 0], az: -42, el: -6, d: 3.5, sh: shA }, { t: tPov, tg: [-4.95, RY + 0.9, 0], az: -36, el: -5, d: 3.1, e: 'io' }]);
        shot([{ t: tPov, tg: [-5.35, RY - 0.4, 0], az: 78, el: 64, d: 3.3, fov: 52, sh: [-5.5, 3, 0, 9] }, { t: t13 - 0.15, tg: [-5.45, RY - 0.8, 0], az: 84, el: 68, d: 3.0, fov: 58, e: 'lin' }]);      // from above and behind his head: him, the end of the boards under his feet, and how far down it is (straight down past his own knees, nobody could tell what the two brown lumps in the picture were)
        shot([{ t: t13 - 0.15, tg: [-4.86, RY + 1.2, 0], az: -8, el: 2, d: 1.7, sh: shA }, { t: tGrab - 0.1, tg: [-4.9, RY + 1.2, 0], az: -4, el: 2, d: 1.6, e: 'lin' }]);
        shot([{ t: tGrab - 0.1, tg: [-5.4, 8.6, 0], az: 1, el: 0, d: 9.4, on: 'manny', fw: 0.55, sh }, { t: tSplat + 0.1, tg: [-4.2, 8.9, 0], az: 5, el: 0, d: 8.6, fw: 0.55, e: 'lin' }]);
        shot([{ t: tSplat + 0.1, tg: [-0.9, SPL[1] + 0.25, 0], az: 12, el: -3, d: 2.9, on: 'manny', fw: 0.85, oy: 0.25, sh: [-0.9, 8.2, 0, 4] }, { t: t14 + 0.5, tg: [-0.9, SPL[1] + 0.25, 0], az: 9, el: -3, d: 3.1, fw: 0.85, e: 'lin' }]);
        shot([{ t: t14 + 0.5, tg: [-10.5, LY + 1.25, 0.1], az: 58, el: 2, d: 3.2, sh: shB }, { t: t14 + 2.5, tg: [-10.5, LY + 1.25, 0.1], az: 54, el: 2, d: 3.0, e: 'lin' }]);
        shot([{ t: t14 + 2.5, tg: [-0.95, RY + 0.9, 0.1], az: 8, el: 4, d: 3.4, on: 'manny', fw: 0.6, oy: 0.3, sh: [-0.9, 7.8, 0, 4] }, { t: tHop - 0.2, tg: [-1.0, RY + 0.55, 0.2], az: 4, el: 5, d: 3.0, fw: 0.6, e: 'io' }]);
        shot([{ t: tHop - 0.2, tg: [-1.5, RY + 0.46, 0.1], az: -4, el: 5, d: 2.7, sh: [-0.9, 7.6, 0, 3.5] }, { t: T6, tg: [-1.5, RY + 0.44, 0.1], az: -10, el: 5, d: 2.2, e: 'io' }]);
      },
      lines: [[t10, '1.10'], [t11, '1.11'], [t12, '1.12'], [t13, '1.13'], [t14, '1.14'], [t15, '1.15']],
      bed: (tl) => ({ wind: 0.14 + 0.3 * sstep(tPov - 0.2, tPov + 0.3, tl) * (1 - sstep(t13 - 0.3, t13, tl)), air: 0.7 }),
      cues: [...birdsFor(T6, 1.3), ...run(tRunB + 0.1, 5, 0.19), [tOff, (k, at) => k.whoosh(at, 0.8)], [tOff + 0.35, (k, at) => k.whoosh(at, 0.5)], [tOff + 0.75, (k, at) => k.whoosh(at, 0.5)], [tLandB, (k, at) => k.knock(at, 0.9)], [tLandB + 0.15, (k, at) => k.hoots(at, 16, 1, 1.5)], [tFlip + 0.5, (k, at) => k.knock(at, 0.5)],
        ...run(tBack + 0.2, 2, 0.35), ...run(tR + 0.1, 6, 0.2), [tB + 0.02, (k, at) => k.squeak(at, 0.25, 1.2)], ...[0.3, 0.55, 0.8, 1.05, 1.3].map((d) => [tB + d, (k, at) => k.whoosh(at, 0.25)]), [tPov, (k, at) => k.whoosh(at, 0.7, true)],
        [tGrab, (k, at) => { k.creak(at, 1); k.whoosh(at + 0.1, 0.8); }], [tGrab + TOUT - 0.1, (k, at) => k.creak(at, 1)], [tGrab + TOUT + 0.5, (k, at) => k.whoosh(at, 1)], [tSplat, (k, at) => { k.splat(at, 1); k.rustle(at, 1); }], [tSlide, (k, at) => k.squeak(at, 1.35, 1)], [tThunk, (k, at) => k.knock(at, 0.7)],
        [tSplat + 0.55, (k, at) => k.laugh(at, 5, 0.5, 340)], [tSplat + 0.75, (k, at) => k.laugh(at, 4, 0.4, 420)], [e14 - 0.9, (k, at) => { k.laugh(at, 6, 0.6, 330); k.laugh(at + 0.2, 5, 0.5, 410); k.hoots(at + 0.1, 8, 0.6, 1.2); }], [tHop + 0.5, (k, at) => k.pat(at)], [tHop + 1.1, (k, at) => k.pat(at)]],
      shake: (tl) => 0.1 * pulse(tl, tSplat, 0.4) + 0.03 * pulse(tl, tLandB, 0.25),
      update(tl, amb, fx) { day(); O.vineTo(_hd.set(...grip(th(tl), 1)).sub(_hv.set(PV[0], PV[1], PV[2]))); holdAt(stick6, FILM.cast.nana, 'handR', [N0[0] - 0.3, RY, N0[2] - 0.05]); },
    });
  }

  /* ============ beat 7: what you do after ============ */
  const night = () => { M.lamp.emissiveIntensity = 2.6; O.vineTo(); };
  // a limb, as the oasis built it: where its middle and its top are at a given x
  const limbOf = (pts, r0, r1, n = 22) => { const c = curve(pts.map((p) => new V3(p[0], p[1], p[2])), n), N = c.length - 1;
    return (x) => { let i = 0; while (i < N - 1 && c[i + 1].x < x) i++; const u = sat((x - c[i].x) / (c[i + 1].x - c[i].x)), q = c[i].clone().lerp(c[i + 1], u), r = lerp(r0, r1, Math.pow((i + u) / N, 0.8)); return { c: [q.x, q.y, q.z], r, top: [q.x, q.y + r, q.z] }; }; };
  { const BR0 = limbOf([[0.4, 8.7, 0.1], [FALLX, BR[0].y, 0.25], [3.9, 9.3, 0.45], [5.4, 9.6, 0.6]], 0.27, 0.1), XM = 3.04, XN = 2.32, sM = up3(BR0(XM).top, 0.015), sN = up3(BR0(XN).top, 0.015), YS = HP, kN = 0.9;
    const tW0 = 3.4, tW1 = 6.9, tSat = 8.4, D = dialog(9.4, [[0, '1.16'], [0.7, '1.17'], [0.5, '1.18'], [0.6, '1.19'], [4.6, '1.20'], [0.6, '1.21'], [0.4, '1.22'], [0.6, '1.23']]), t = D.t, e = D.e, tStars = e['1.19'] + 0.9, T7 = D.end + 5.2;
    const KM = [], KN = [], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o)), n = (tt, o) => KN.push(Object.assign({ t: tt, e: 'io' }, o)), STARHD = [-0.6, 0.36, 0];
    KM.push(sitEdge(0, 1, sM, YS, { set: { e: 'hold', sash: 1, sp: [0.8, 0, 0], hd: [0.5, 0, 0], tl: [-1.2, 0.02, 0.08], brow: -0.15, lid: [0.5, 0.3], lean: -0.1 } }));       // a hand on each knee (sitEdge's own): held together between the knees, the fingers went through each other
    m(4.3, { hd: [0.5, 0, 0] }); m(4.9, { hd: [0.35, 0.75, 0], brow: 0.1 }); m(5.6, { hd: [0.35, 0.75, 0] }); m(6.3, { hd: [0.5, 0, 0], brow: -0.15 });
    m(t['1.16'] + 0.9, { hd: [0.5, 0, 0], brow: -0.15 }); m(t['1.16'] + 1.4, { hd: [0.25, 0.8, 0.08], brow: 0.05, lid: [0.35, 0.2] }); m(e['1.17'] - 1.2, { hd: [0.2, 0.8, 0.05], brow: 0.1 }); m(e['1.17'] - 0.4, { brow: 0.45, lid: [0.12, 0.15], sp: [0.65, 0, 0] });
    m(t['1.18'], { hd: [0.08, 0.85, 0], brow: 0.5 }); m(t['1.19'] + 1.5, { hd: [0.1, 0.85, 0], brow: 0.4 }); m(t['1.19'] + 2.3, { hd: [0.45, 0.3, 0], brow: 0.1, lid: [0.35, 0.3] }); m(e['1.19'] - 0.5, { hd: [0.45, 0.3, 0] }); m(e['1.19'] + 0.6, { hd: [0.0, 0, 0], sp: [0.55, 0, 0], brow: 0.3, lid: [0.2, 0.15] });
    m(tStars + 1.2, { hd: [-0.05, 0, 0] }); m(tStars + 2.2, { hd: STARHD, sp: [0.4, 0, 0], brow: 0.6, lid: [0.05, 0.1] }); held(KM, t['1.20'] - 0.3, 'hR', 'gR'); m(t['1.20'] + 0.25, { hR: [0.42, 0.22, 0.02], gR: 0.9, hd: STARHD }); m(e['1.20'] + 0.5, { hR: [0.42, 0.22, 0.02] }); m(e['1.20'] + 1.3, { hR: Sp('r', 0.24, 0.07, 0.17), gR: REST.gR });
    m(t['1.21'] + 2.4, { hd: STARHD }); m(t['1.21'] + 3.0, { hd: [0.05, 0.8, 0], brow: 0.4 }); m(e['1.21'], { hd: [0.05, 0.8, 0] }); m(t['1.22'] + 0.1, { hd: [0, 0.85, -0.08], brow: 0.6 }); m(t['1.23'] + 1.6, { hd: [0, 0.85, 0], brow: 0.75, lid: [0, 0.1], sp: [0.45, 0, 0] }); m(t['1.23'] + 3.4, { hd: [0, 0.85, 0], brow: 0.5 });
    m(t['1.23'] + 5.2, { hd: [-0.3, 0.5, 0], brow: 0.5 }); m(e['1.23'] - 0.6, { hd: STARHD, brow: 0.55, lid: [0.05, 0.1], sp: [0.38, 0, 0] }); m(T7 + 0.5, { hd: [-0.62, 0.36, 0], sp: [0.32, 0, 0], brow: 0.35, lid: [0.2, 0.15] });
    // Nana: along the branch with her stick, round, and down beside him
    const way = pathOf((u) => BR0(lerp(1.2, XN, u)).top, 16), sitN = sitEdge(tSat, kN, sN, YS, { set: { sp: [0.6, 0, 0], hd: [0.1, -0.55, 0], hL: Sp('r', 0.24, 0.04, -0.14), hR: Sp('r', 0.22, 0.06, 0.2), gR: 0.9, lid: [0.34, 0.2], tl: [-1.2, 0.02, 0.08], lean: -0.1, brow: 0.3 } });
    KN.push(Object.assign(stand(0, kN, way.at(0), 0, { h: 0.6, wide: 0.068, set: { e: 'hold', lean: 0.3, sp: [0.3, 0, 0], hR: [0.3, -0.38, 0.29], gR: 0.9, hd: [0.1, 0, 0], lid: [0.34, 0.2], tl: [0.2, 0.1, 0.2] } }), { p: up3(way.at(0), 0.6 * kN), show: 0 })); KN.push({ t: tW0, e: 'hold', show: 1 });
    for (const q of walk(kN, tW0, tW1 - tW0, way, { gait: 'old', wide: 0.068, hands: 'R' })) KN.push(q);        /* 0.05 apart, each foot went 2-3 cm into the other every time it passed */
    held(KN, tW1 + 0.1, 'hR', 'tl', 'gL'); n(tW1 + 0.1, { yaw: 0, lean: 0.3, hd: [0.2, -0.5, 0], fwL: 1, fwR: 1 }); n(tW1 + 0.75, { p: up3(sN, 0.42 * kN), yaw: YS * 0.75, lean: 0.35, hL: Sp('r', 0.3, 0.2, -0.3), hR: Sp('r', 0.3, 0.2, 0.3), gL: 0.2, fL: [XN - 0.1, sN[1] + 0.02, sN[2] - 0.05], fR: [XN + 0.1, sN[1] + 0.02, sN[2] - 0.05] }); KN.push(sitN);
    n(tSat + 0.25, { p: up3(sN, 0.185 * kN - 0.012), sp: [0.7, 0, 0] }); n(tSat + 0.7, { sp: [0.6, 0, 0], hd: [0.08, -0.6, 0] });
    n(t['1.16'] + 1.5, { hd: [0.08, -0.6, 0], brow: 0.35 }); n(t['1.17'] - 0.1, { hd: [-0.05, 0.1, 0], brow: 0.45, lid: [0.45, 0.3] }); n(e['1.17'] - 1.5, { hd: [-0.08, 0.1, 0] }); n(e['1.17'] - 0.9, { hd: [0.1, -0.7, 0.06], brow: 0.5, lid: [0.34, 0.2] }); n(e['1.17'] - 0.5, { hd: [0.2, -0.7, 0.06] }); n(e['1.17'], { hd: [0.1, -0.7, 0.06] });
    n(t['1.19'] + 0.1, { hd: [0.05, -0.75, 0], brow: 0.3 }); n(t['1.19'] + 1.2, { hd: [0.05, -0.75, 0], sp: [0.6, 0, 0] }); n(t['1.19'] + 1.7, { sp: [0.6, 0, 0.28], hd: [0.1, -0.75, 0.1], brow: 0.5 }); n(t['1.19'] + 2.3, { sp: [0.6, 0, 0] }); n(t['1.19'] + 3.3, { hd: [0.05, -0.6, 0] }); n(t['1.19'] + 4.0, { hd: [-0.1, 0.05, 0], brow: 0.35, lid: [0.45, 0.3] }); n(e['1.19'] - 0.3, { hd: [0, 0.05, 0] }); n(e['1.19'] + 0.2, { hd: [0.1, 0.05, 0] });
    n(tStars + 1.6, { hd: [-0.3, 0.1, 0], lid: [0.34, 0.2] }); n(t['1.20'] + 0.8, { hd: [-0.3, 0.1, 0] }); n(t['1.20'] + 1.5, { hd: [-0.55, 0.3, 0], brow: 0.2 }); n(t['1.21'] + 3.6, { hd: [-0.5, 0.3, 0] }); n(t['1.21'] + 4.4, { hd: [0.08, -0.7, 0], brow: -0.1, lid: [0.42, 0.25] }); n(e['1.21'] + 0.3, { hd: [0.08, -0.7, 0] });
    held(KN, t['1.23'] - 0.2, 'hL', 'sp', 'gL', 'sL'); n(t['1.23'] + 0.5, { sp: [0.62, -0.3, 0.2], hd: [0.05, -0.75, 0.12], brow: -0.25, lid: [0.2, 0.2], hL: [0.34, -0.12, -0.02], gL: 0.55, sL: 1 }); n(t['1.23'] + 1.3, { hL: [0.36, -0.08, 0.04] }); n(t['1.23'] + 2.2, { hL: [0.34, -0.12, -0.02], sp: [0.62, -0.3, 0.2], hd: [0.05, -0.75, 0.12] });
    n(t['1.23'] + 2.9, { sp: [0.55, 0, 0], hd: [0.0, -0.2, -0.1], brow: 0.45, hL: Sp('r', 0.24, 0.04, -0.14), gL: 0.3, sL: 0.3, lid: [0.4, 0.3] }); n(t['1.23'] + 3.9, { hd: [-0.4, 0.3, 0], brow: 0.4 }); n(e['1.23'] - 2.4, { hd: [-0.45, 0.3, 0.06], lid: [0.6, 0.4], brow: 0.5 }); n(e['1.23'] + 0.3, { hd: [-0.45, 0.3, 0.06] });
    n(e['1.23'] + 1.5, { hd: [0.05, -0.6, 0], lid: [0.5, 0.3], brow: 0.4 }); n(e['1.23'] + 3.2, { hd: [0.05, -0.6, 0] }); n(T7 + 0.5, { hd: [-0.1, 0.1, 0] });
    const stick = mkStick(), fx7 = group(stick), mid = [2.7, sM[1] + 0.52, 0.3], hM = [XM, sM[1] + 0.62, sM[2]], hN = [XN, sN[1] + 0.56, sN[2]], sh = [2.7, 9.6, 0.3, 4], bk = [2.55, sM[1] + 1.05, -0.6], _tip = [0, 0, 0];
    const taps = []; for (let i = 0; i < 4; i++) taps.push([tW0 + 0.5 + i * 0.95, (k, at) => k.knock(at, 0.3)]);
    sequence({ id: 'dusk', dur: T7, place: 'oasis', lookAt: (tl) => (tl < tStars ? ['sunset', 'dusk0', sstep(0, tStars - 1, tl)] : ['dusk0', 'dusk', sstep(tStars, tStars + 3.2, tl)]), look: 'sunset', cast: { manny: KM, nana: KN }, fxG: fx7,
      cam(shot) {
        shot([{ t: 0, tg: [2.5, 9.7, 0.3], az: 197, el: -5, d: 8.6, sh: [2.7, 9.6, 0.3, 6] }, { t: 3.4, tg: [2.6, 9.7, 0.3], az: 194, el: -4, d: 7.2, e: 'io' }]);
        shot([{ t: 3.4, tg: [2.45, 9.75, 0.3], az: 166, el: 2, d: 4.3, sh }, { t: tSat + 0.4, tg: [2.6, 9.72, 0.3], az: 172, el: 2, d: 3.6, e: 'io' }]);
        shot([{ t: tSat + 0.4, tg: mid, az: 185, el: 1, d: 3.0, sh }, { t: t['1.17'] - 0.15, tg: mid, az: 183, el: 1, d: 2.8, e: 'lin' }]);
        shot([{ t: t['1.17'] - 0.15, tg: hN, az: 166, el: 1, d: 1.55, sh }, { t: t['1.18'] - 0.12, tg: hN, az: 163, el: 1, d: 1.45, e: 'lin' }]);
        shot([{ t: t['1.18'] - 0.12, tg: hM, az: 199, el: 1, d: 1.5, sh }, { t: t['1.19'] - 0.1, tg: hM, az: 201, el: 1, d: 1.45, e: 'lin' }]);
        shot([{ t: t['1.19'] - 0.1, tg: mid, az: 181, el: 1, d: 2.9, sh }, { t: e['1.19'] + 0.9, tg: mid, az: 177, el: 1, d: 2.4, e: 'lin' }]);
        shot([{ t: e['1.19'] + 0.9, tg: bk, az: 17, el: -26, d: 3.5, fov: 42, sh }, { t: t['1.21'] - 0.15, tg: bk, az: 15, el: -27, d: 3.2, fov: 42, e: 'lin' }]);
        shot([{ t: t['1.21'] - 0.15, tg: hN, az: 172, el: 0, d: 1.6, sh }, { t: t['1.22'] - 0.12, tg: hN, az: 168, el: 0, d: 1.45, e: 'lin' }]);
        shot([{ t: t['1.22'] - 0.12, tg: hM, az: 199, el: 1, d: 1.45, sh }, { t: t['1.23'] - 0.1, tg: hM, az: 200, el: 1, d: 1.42, e: 'lin' }]);
        shot([{ t: t['1.23'] - 0.1, tg: hN, az: 164, el: 0, d: 1.5, sh }, { t: t['1.23'] + 3.9, tg: hN, az: 170, el: 0, d: 1.36, e: 'lin' }]);
        shot([{ t: t['1.23'] + 3.9, tg: hM, az: 196, el: -3, d: 1.5, sh }, { t: e['1.23'] + 1.3, tg: hM, az: 190, el: -4, d: 1.25, e: 'lin' }]);
        shot([{ t: e['1.23'] + 1.3, tg: bk, az: 16, el: -27, d: 3.3, fov: 42, sh }, { t: T7, tg: [2.3, sM[1] + 1.9, -1.8], az: 18, el: -32, d: 3.0, fov: 34, e: 'io' }]);
      },
      lines: D.lines,
      bed: (tl) => ({ wind: 0.16, air: 0.3 * (1 - sstep(tStars - 4, tStars + 2, tl)), drone: 0.5 * sstep(tStars, tStars + 4, tl) }),
      cues: [...taps, [tSat + 0.25, (k, at) => k.pat(at)], ...[[0.6, 293.66], [1.4, 369.99], [2.2, 440], [3.4, 369.99], [4.4, 329.63]].map(([tt, f]) => [tt, (k, at) => k.mar(at, f, 0.08)]), [0.6, (k, at) => k.bass(at, 146.83, 4, 0.1)],
        [tStars + 0.6, (k, at) => k.bell(at, 880, 3, 0.04)], [tStars + 1.5, (k, at) => k.bell(at, 1174.66, 3, 0.04)], [tStars + 2.5, (k, at) => { k.bell(at, 1318.5, 4, 0.05); k.shimmer(at); }], [e['1.23'] + 1.4, (k, at) => { k.bell(at, 587.33, 4, 0.05); k.bell(at + 0.9, 880, 4, 0.05); k.bell(at + 1.8, 1174.66, 5, 0.05); k.shimmer(at + 1.8); }]],
      update(tl, amb, fx) { M.lamp.emissiveIntensity = 0.25 + 2.2 * sstep(tStars - 6, tStars + 2, tl); O.vineTo(); fx.fade = Math.max(1 - sstep(0, 1.0, tl), sstep(T7 - 1.1, T7 - 0.1, tl));
        const R = FILM.cast.nana, hp = R.wp('handR', _hv), a = sstep(tW1 + 0.3, tSat + 0.5, tl), b = BR0(clamp(hp.x + 0.14, 0.5, 5)).top;
        _tip[0] = lerp(b[0], hp.x - 0.55, a); _tip[1] = lerp(b[1], hp.y - 0.03, a); _tip[2] = lerp(b[2] - 0.06, hp.z + 0.1, a); holdAt(stick, R, 'handR', _tip); stick.visible = R.skin.visible; },
    });
  }

  /* ============ beat 8: the dare; later; and out across the dunes ============ */
  { const LC = limbOf([[C.x + 0.45, 7.3, C.z + 0.45], [-5.25, 7.56, -15.62], [-3.9, 7.9, -14.1], [-2.6, 8.3, -12.7]], 0.24, 0.1), HB = LC(-4.95), grab = [HB.top[0], HB.top[1] - 0.02, HB.top[2]], kB = 1.2;
    const wAC = pathOf(VIL.brAC), sStop = wAC.len - 0.25, ME = wAC.at(sStop), yME = wAC.yaw(sStop), aM = aheadOf(yME), BX = add3([ME[0], FY, ME[2]], aM, 0.82), yB = yME + PI;
    const tArr = 5.2, tDrop = tArr - 0.15, D = dialog(tArr + 1.0, [[0, '1.24'], [0.45, '1.25'], [0.4, '1.26']]), t = D.t, e = D.e, tUp = e['1.26'] + 0.7, T8 = tUp + 5.4, pM = up3(ME, 0.655), hdBk = [BX[0], FY + 1.52, BX[2]], hdM = up3(ME, 1.2);
    const KM = walk(1, 0, tArr, wAC, { from: wAC.len * 0.52, to: sStop, lean: 0.2, swing: 0.08, bob: 0.008 }), KB = [], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o)), b = (tt, o) => KB.push(Object.assign({ t: tt, e: 'io' }, o)), lm = (to, nod, tilt) => lookHd(pM, yME, 1, to, nod, tilt);
    Object.assign(KM[0], REST, { sash: 1, hd: [0.45, 0, 0], sp: [0.35, 0, 0], brow: -0.15, lid: [0.5, 0.3], tl: [-0.3, 0.1, 0.1] });
    m(tDrop - 0.1, { hd: [0.45, 0, 0], sp: [0.35, 0, 0], brow: -0.15, lid: [0.5, 0.3], jaw: 0, tl: [-0.3, 0.1, 0.1] });      /* nothing of the fright before the fright: his face and tail had been on their way to it all along the bridge */
    m(tDrop + 0.3, { e: 'out', hd: lm(hdBk), sp: [-0.15, 0, 0], lean: -0.15, brow: 0.9, lid: [0, 0], jaw: 0.4, hL: [0.2, -0.2, -0.4], hR: [0.2, -0.2, 0.4], tl: [1.0, 0, 0.3] }); m(tDrop + 1.0, { lean: 0, sp: [0.1, 0, 0], jaw: 0, brow: 0.2, hL: HANG.hL, hR: HANG.hR, tl: [-0.2, 0.1, 0.1] });
    m(t['1.24'] + 0.5, { hd: lm(hdBk) }); m(t['1.24'] + 1.1, { hd: lm(hdBk, 0.45), brow: -0.25, lid: [0.5, 0.3], sp: [0.3, 0, 0] }); m(t['1.24'] + 2.6, { hd: lm(hdBk, 0.45) }); m(t['1.24'] + 3.4, { hd: lm(hdBk), brow: 0.35, lid: [0.12, 0.15], sp: [0.1, 0, 0] }); m(e['1.24'], { hd: lm(hdBk), brow: 0.3 });
    m(t['1.25'], { hd: lm(hdBk, 0, 0.08), brow: -0.3, lid: [0.3, 0.2] }); m(e['1.26'] + 0.2, { hd: lm(hdBk), brow: -0.1 }); m(tUp + 0.5, { hd: lm(up3(hdBk, 1.6)), brow: 0.2 }); m(tUp + 1.6, { hd: [0.3, 0, 0], sp: [0.25, 0, 0], brow: -0.2, lid: [0.4, 0.3] });
    m(tUp + 2.6, { hd: [0.3, 0, 0] }); m(tUp + 3.6, { hd: [-0.55, -0.1, 0], sp: [0, 0, 0], brow: 0.3, lid: [0.1, 0.15] }); m(T8 - 0.6, { hd: [-0.6, -0.1, 0], brow: -0.25, lid: [0.3, 0.2] }); m(T8 + 0.5, { hd: [-0.6, -0.1, 0] });
    // Brak: out of the dark overhead, to hang by one arm in his way
    const hang = (tt, sw, o) => b(tt, Object.assign({ p: [BX[0] + aM[0] * 0.1 * sw, grab[1] - 1.28, BX[2] + aM[2] * 0.1 * sw], yaw: yB, lean: 0.12 * sw, roll: 0.05, hL: Wd(grab[0], grab[1], grab[2]), gL: 1, fL: Sp('p', 0.22, -0.4, -0.12), fR: Sp('p', 0.1, -0.52, 0.12), fwL: 0, fwR: 0 }, o));
    KB.push(Object.assign(stand(0, kB, BX, yB, { set: { e: 'hold', tl: [0.3, 0.12, 0.5], brow: 0.6, lid: [0.35, 0.3] } }), { p: [BX[0], grab[1] + 1.6, BX[2]], fL: Sp('p', 0.22, -0.4, -0.12), fR: Sp('p', 0.1, -0.52, 0.12), fwL: 0, fwR: 0, hL: [0.2, 0.5, -0.2], hR: [0.3, -0.3, 0.3], show: 0 }));      /* not there until he drops: waiting in the air above the limb he was in the corner of the wide shot */
    b(tDrop - 0.02, { e: 'hold', p: [BX[0], grab[1] + 1.2, BX[2]], show: 1 }); hang(tDrop + 0.3, 2.2, { e: 'in', hR: [0.3, -0.3, 0.35], hd: [0.2, 0, 0], jaw: 0.4 }); hang(tDrop + 0.75, -1.4, { hR: [0.3, -0.35, 0.3], hd: [0.25, 0, 0], jaw: 0 }); hang(tDrop + 1.2, 0.7, {}); hang(t['1.24'], 0, { hd: [0.25, 0, 0.1] });
    hang(t['1.24'] + 0.25, 1, { hR: Wd(ME[0] + aM[0] * 0.12, FY + 1.02, ME[2] + aM[2] * 0.12), gR: 0.9, hd: [0.3, 0, 0.1], brow: 0.8 }); hang(t['1.24'] + 0.9, 0, { hR: [0.3, -0.3, 0.3], gR: 0.3 }); hang(t['1.24'] + 1.5, 0, { hR: [0.3, 0.1, 0.25], gR: 0.9, hd: [0.2, 0, -0.1] }); hang(t['1.24'] + 2.4, 0, { hR: [0.3, 0.1, 0.25] });
    hang(t['1.24'] + 3.3, -0.5, { hR: [0.1, 0.25, 0.6], gR: 0.9, hd: [0.05, -0.5, 0], brow: 0.5 }); hang(t['1.24'] + 4.4, 0, { hR: [0.1, 0.25, 0.6], hd: [0.2, 0, 0] }); hang(t['1.24'] + 5.2, 0.6, { hR: [0.22, -0.12, 0.1], gR: 0.6, hd: [0.25, 0, 0.1], brow: 0.8 }); hang(e['1.24'], 0.6, { hR: [0.22, -0.12, 0.1] });
    hang(t['1.26'] - 0.2, 0.4, { hR: [0.3, -0.3, 0.3], gR: 0.3, hd: [0.25, 0, 0] }); hang(t['1.26'] + 0.2, 1.6, { hd: [0.35, 0, 0.15], brow: 0.9, lid: [0.5, 0.4] }); hang(tUp - 0.1, 1.0, { e: 'in', hd: [0.3, 0, 0.1] });
    b(tUp + 0.18, { hR: [0.3, 0.02, 0.55] }); b(tUp + 0.5, { e: 'in', p: [BX[0], grab[1] + 1.4, BX[2]], lean: -0.6, hR: [0.15, 0.55, 0.48] });      /* his free hand goes up round the outside: straight up, it crossed his face in the close-up */ b(tUp + 0.55, { e: 'hold', p: [BX[0], 40, BX[2]] });
    const crick = []; for (let i = 0, tt = 0.3; tt < 60; i++, tt += 0.45 + (i % 3) * 0.07) crick.push([tt, (k, at) => k.chirp(at, 4300 + (i % 4) * 120, 3, 0.12)]);
    const sh = [ME[0], FY + 0.7, ME[2] - 0.4, 4.5], mid = mix3(up3(ME, 1.05), [BX[0], FY + 1.25, BX[2]], 0.5), azS = Math.atan2(aM[2], -aM[0]) / DEG;
    sequence({ id: 'dare', dur: T8, place: 'oasis', look: 'moon', cast: { manny: KM, brak: KB },
      cam(shot) {
        shot([{ t: 0, tg: [-3.4, 6.5, -10.4], az: 112, el: 7, d: 11.5, sh: [-4, 6, -11, 9] }, { t: tDrop - 1.4, tg: [-4.4, 6.5, -12.6], az: 104, el: 6, d: 8.2, e: 'io' }]);
        shot([{ t: tDrop - 1.4, tg: up3(mid, -0.1), az: azS, el: 3, d: 3.9, sh }, { t: t['1.24'] + 0.9, tg: mid, az: azS - 4, el: 3, d: 3.5, e: 'io' }]);
        shot([{ t: t['1.24'] + 0.9, tg: up3(hdBk, -0.12), az: azS + 48, el: -2, d: 2.0, sh }, { t: t['1.24'] + 4.6, tg: up3(hdBk, -0.12), az: azS + 54, el: -2, d: 1.8, e: 'lin' }]);
        shot([{ t: t['1.24'] + 4.6, tg: up3(hdM, -0.04), az: azS - 52, el: 2, d: 1.7, sh }, { t: t['1.26'] - 0.1, tg: up3(hdM, -0.04), az: azS - 56, el: 2, d: 1.55, e: 'lin' }]);
        shot([{ t: t['1.26'] - 0.1, tg: up3(hdBk, -0.1), az: azS + 54, el: -2, d: 1.6, sh }, { t: tUp + 0.2, tg: up3(hdBk, -0.08), az: azS + 56, el: -2, d: 1.5, e: 'lin' }]);
        shot([{ t: tUp + 0.2, tg: up3(mid, 0.0), az: azS + 6, el: 2, d: 3.7, sh }, { t: tUp + 2.4, tg: up3(hdM, -0.1), az: azS - 40, el: 0, d: 2.6, e: 'io' }, { t: T8, tg: up3(hdM, -0.02), az: azS - 104, el: -7, d: 1.5, e: 'io' }]);
      },
      lines: D.lines,
      bed: () => ({ wind: 0.22, drone: 0.25 }),
      cues: [...crick.filter(([tt]) => tt < T8), ...[0.8, 1.9, 3.0, 4.1].map((tt) => [tt, (k, at) => k.creak(at, 0.5)]), [tDrop + 0.05, (k, at) => { k.rustle(at, 0.8); k.whoosh(at, 0.5); }], [tDrop + 0.3, (k, at) => k.creak(at, 1)], [tUp + 0.1, (k, at) => { k.whoosh(at, 0.5); k.rustle(at + 0.2, 0.7); }], [tUp + 0.9, (k, at) => k.laugh(at, 4, 0.35, 250)],
        [tUp + 3.5, (k, at) => { k.bell(at, 880, 4, 0.045); k.shimmer(at + 0.3); }], [tUp + 4.4, (k, at) => k.bell(at, 1174.66, 4, 0.045)]],
      update(tl, amb, fx) { night(); fx.fade = Math.max(1 - sstep(0, 1.2, tl), sstep(T8 - 1.0, T8 - 0.1, tl)); },
    });

    /* ---- later: everyone asleep; Manny with a bag on his back; the bag has opinions ----
       The bag is part of Manny (pack: 1; pk: [how far open its flap is, how hard it wriggles]). Pip rides in it (ride: 1, carried by its bone; rp is where her hips are in it), her legs and tail folded away (tuck: 1). */
    { const R = 1.75, arc = (a) => [C.x + R * Math.cos(a), FY, C.z + R * Math.sin(a)], way = pathOf((u) => arc(lerp(-0.75, 1.05, u)), 40), sS = way.len * 0.56, S8 = way.at(sS), yS = way.yaw(sS), bk = aheadOf(yS + PI), tStop = 5.0;
      const D2 = dialog(tStop + 2.3, [[0, '1.27'], [0.75, '1.28'], [0.35, '1.29'], [0.4, '1.30'], [0.55, '1.31']]), t2 = D2.t, e2 = D2.e, tPop = e2['1.27'] + 0.3, tGo = e2['1.31'] + 1.3, T9 = tGo + 3.6;
      const KM2 = walk(1, 0, tStop, way, { to: sS, gait: 'creep' }), KP2 = [], m2 = (tt, o) => KM2.push(Object.assign({ t: tt, e: 'io' }, o)), p2 = (tt, o) => KP2.push(Object.assign({ t: tt, e: 'io' }, o));
      Object.assign(KM2[0], REST, { sash: 1, pack: 1, pk: [0, 0], hd: [-0.25, 0.3, 0], brow: 0.5, lid: [0.05, 0.1], tl: [0.9, 0.05, 0.1] });
      for (let i = 1; i < 6; i++) m2(i * 0.9, { hd: [-0.25, i % 2 ? -0.5 : 0.5, 0] });
      // the bag wriggles as he stops, and again while he stands very still; then its flap is pushed open from inside
      for (const [tt, wr] of [[tStop - 0.3, 0], [tStop - 0.05, 1], [tStop + 0.75, 1], [tStop + 1.0, 0], [tStop + 1.25, 0.75], [tStop + 1.7, 0.75], [tStop + 1.95, 0], [tPop - 0.1, 0]]) KM2.push({ t: tt, e: 'lin', pk: [0, wr] });
      KM2.push({ t: tPop + 0.12, e: 'out', pk: [1, 0] });
      m2(tStop + 0.1, { hd: [-0.2, 0, 0], lean: 0.32 }); m2(tStop + 0.9, { e: 'out', lean: 0.12, hd: [-0.3, 0, 0], brow: 0.85, lid: [0, 0] }); m2(tStop + 1.9, { hd: [0, 0, 0], brow: -0.2, lid: [0.5, 0.4], lean: 0.08, hL: HANG.hL, hR: HANG.hR });
      m2(t2['1.27'] + 0.2, { hd: [0.1, 0, 0], lid: [0.85, 0.7], brow: -0.25 }); m2(e2['1.27'], { hd: [0.1, 0, 0] }); m2(tPop + 0.5, { hd: [0.05, -0.7, 0], lid: [0.4, 0.3], brow: -0.2 }); m2(t2['1.29'], { hd: [0, -0.85, 0], brow: 0.1, lid: [0.2, 0.2] }); m2(e2['1.29'] + 0.2, { hd: [0, -0.85, 0] });
      m2(e2['1.30'] - 0.3, { hd: [0, -0.85, 0], brow: 0.1 }); m2(e2['1.30'] + 0.25, { hd: [0.05, -0.2, 0], brow: -0.2, lid: [0.5, 0.4] }); m2(t2['1.31'] + 0.1, { hd: [-0.1, 0.1, 0], brow: 0.3, lid: [0.3, 0.2] }); m2(e2['1.31'] + 0.6, { hd: [0.3, 0, 0], lid: [0.6, 0.5], brow: -0.1, sp: [0.2, 0, 0] });
      held(KM2, tGo - 0.05, 'p', 'fL', 'fR', 'yaw', 'lean', 'hL', 'hR', 'sp'); const go = walk(1, tGo, T9 - tGo + 1.2, way, { from: sS, to: way.len, gait: 'creep' }); for (const q of go) KM2.push(q); m2(tGo + 0.6, { hd: [-0.2, 0.3, 0], sp: [0, 0, 0], brow: 0.4, lid: [0.1, 0.1] });
      // Pip: curled up in the bottom of it and out of sight until she has something to say; then up through the top, a hand on each of his shoulders, looking round his right ear
      const rt = rightOf(yS), UP = { rp: [-0.1, -0.13, 0.07], roll: 0.38, lean: 0.12, sp: [0.1, 0, 0] }, onSh = { hL: Sp('mc', -0.01, 0.2, -0.14), hR: Sp('mc', 0.02, 0.19, 0.2) }, inBag = (tt, o) => p2(tt, Object.assign({}, UP, o));
      KP2.push(Object.assign({}, REST, { t: 0, e: 'hold', show: 0, ride: 1, ryaw: 0, tuck: 1, rp: [-0.125, -0.3, 0.05], roll: 0.1, lean: 0, sp: [0, 0, 0], hd: [-0.15, 0, 0], hL: [0.12, -0.12, -0.08], hR: [0.12, -0.12, 0.08], eL: [-0.3, -1, -0.5], eR: [-0.3, -1, 0.5], gL: 0.7, gR: 0.7, brow: 0.3 }));
      p2(tPop - 0.03, { e: 'hold', show: 1 }); held(KP2, tPop - 0.03, 'rp', 'roll', 'lean', 'sp', 'hL', 'hR', 'hd', 'brow', 'lid');
      p2(tPop + 0.11, { e: 'lin', rp: [-0.12, -0.14, 0.09], roll: 0.3, lean: 0, sp: [0.05, 0, 0], hd: [0, 0.2, 0], hL: Sp('mc', -0.13, 0.22, -0.13), hR: Sp('mc', -0.12, 0.22, 0.2) });       // straight up first, clear of his back; then in over his shoulder
      inBag(tPop + 0.27, Object.assign({ e: 'out', rp: [-0.1, -0.1, 0.07], hd: [-0.1, 0.35, 0], brow: 0.5 }, onSh)); inBag(tPop + 0.5, {}); inBag(t2['1.28'] + 0.1, { hd: [0, 0.4, -0.1], brow: 0.2, lid: [0.4, 0.3] }); inBag(t2['1.28'] + 0.9, { rp: [-0.1, -0.12, 0.07], hd: [-0.1, 0.4, 0.1], brow: 0.5, lid: [0.12, 0.15] });
      inBag(e2['1.28'] + 0.2, { hd: [0, 0.4, 0] }); inBag(t2['1.30'] - 0.1, { hd: [0, 0.4, 0], brow: 0.3 }); inBag(t2['1.30'] + 0.3, { rp: [-0.1, -0.11, 0.07], hd: [-0.05, 0.5, -0.15], brow: 0.75, lid: [0.3, 0.2] }); inBag(e2['1.30'] + 0.4, { hd: [0, 0.3, -0.1], brow: 0.6, lid: [0.5, 0.4] });
      inBag(e2['1.31'] + 0.3, { hd: [0, 0.1, 0], brow: 0.4, lid: [0.12, 0.15] }); inBag(e2['1.31'] + 1.0, onSh); inBag(tGo - 0.05, { hR: [0.42, 0.1, 0.1], eR: [-0.3, -1, 0.3], gR: 0.9, hd: [-0.1, 0, 0], brow: 0.6 });         // that way
      // the sleepers: Nana under her roof, the small one beside her
      const flatOn = (k, pt, yaw, o) => Object.assign({}, REST, { t: 0, e: 'hold', p: [pt[0], pt[1] + 0.1 * k, pt[2]], yaw, lean: -HP - 0.05, roll: 0, sp: [0.05, 0, 0], hd: [0.1, 0.4, 0], fL: Sp('p', 0.07, -0.56, -0.1), fR: Sp('p', 0.16, -0.5, 0.12), fwL: 0, fwR: 0, fpL: 0.4, fpR: 0.4, hL: [0.2, -0.2, -0.2], hR: [0.2, -0.36, 0.2], eL: [0, -0.3, -1], eR: [0, -0.3, 1], lid: [1, 1], brow: 0.2, tl: [-0.3, 0.3, 0] }, o);        // elbows out on the boards; one hand on the chest, one on the belly
      const KN2 = [flatOn(0.9, [C.x - 1.25, FY, C.z - 0.95], 2.2)], KT = [flatOn(0.72, [C.x - 1.75, FY, C.z - 0.2], 2.9, { hd: [0.1, -0.5, 0], hL: [0.1, 0.2, -0.3], roll: 0.2 })];
      for (let i = 0; i < 20; i++) { KN2.push({ t: 0.4 + i * 3.1, e: 'io', jaw: 0.05 }, { t: 1.6 + i * 3.1, e: 'io', jaw: 0.5 }, { t: 2.9 + i * 3.1, e: 'io', jaw: 0.1 }); KT.push({ t: 1.2 + i * 2.6, e: 'io', jaw: 0.1 }, { t: 2.2 + i * 2.6, e: 'io', jaw: 0.4 }); }
      const stick = mkStick(), fx9 = group(stick); stick.position.set(C.x - 0.75, FY + 0.03, C.z - 1.35); stick.rotation.set(HP, 0, 0.6);
      const sE = sS + (way.len - sS) * (T9 - tGo) / (T9 - tGo + 1.2), pE = way.at(sE), yE = way.yaw(sE);                        // where he has got to when the scene ends
      const hP = [S8[0] + bk[0] * 0.15 + rt[0] * 0.2, FY + 1.3, S8[2] + bk[2] * 0.15 + rt[2] * 0.2], hM2 = up3(S8, 1.2), azV = Math.atan2(rt[0], rt[2]) / DEG, sh2 = [S8[0], FY + 0.7, S8[2], 4.5];
      sequence({ id: 'sneak', dur: T9, place: 'oasis', look: 'moon', cast: { manny: KM2, pip: KP2, nana: KN2, t4: KT }, fxG: fx9,
        cam(shot) {
          shot([{ t: 0, tg: [C.x - 0.3, FY + 0.6, C.z - 0.3], az: 44, el: 12, d: 6.4, sh: [C.x, FY + 0.5, C.z, 5] }, { t: tStop - 0.6, tg: [C.x + 0.3, FY + 0.7, C.z + 0.2], az: 50, el: 9, d: 5.2, e: 'io' }]);
          shot([{ t: tStop - 0.6, tg: up3(S8, 0.95), az: azV + 292, el: 6, d: 2.45, sh: sh2 }, { t: t2['1.27'] - 0.2, tg: up3(S8, 1.0), az: azV + 306, el: 6, d: 1.95, e: 'io' }]);      // from behind him, a little to his right (the side the next shots are on; the trunk and the roof posts are clear of this): the bag in full view
          shot([{ t: t2['1.27'] - 0.2, tg: up3(hM2, -0.05), az: azV + 95, el: 2, d: 1.5, sh: sh2 }, { t: tPop - 0.05, tg: up3(hM2, -0.05), az: azV + 92, el: 2, d: 1.42, e: 'lin' }]);      // square on: the lantern post stands clear of his head from here
          // the two of them, from in front and to his right. (Further round, the camera would be inside the trunk: that is 1.75 m to his right all the way round this deck.) It goes with them when he walks on
          shot([{ t: tPop - 0.05, tg: mix3(hM2, hP, 0.5), az: azV + 50, el: 4, d: 1.75, sh: sh2 }, { t: tGo, tg: mix3(hM2, hP, 0.5), az: azV + 47, el: 4, d: 1.66, e: 'lin' },
            { t: T9, tg: add3(up3(pE, 1.17), rightOf(yE), 0.08), az: azV + 47 + (yE - yS) / DEG, el: 4, d: 1.85, e: 'lin' }]);
        },
        lines: D2.lines,
        bed: () => ({ wind: 0.16, drone: 0.2 }),
        cues: [...crick.filter(([tt]) => tt < T9), ...[0.3, 3.4, 6.5, 9.6, 12.7, 15.8, 18.9, 22].filter((tt) => tt < T9).map((tt) => [tt, (k, at) => k.snore(at, 0.7)]), ...[1.9, 5.0, 8.1, 11.2, 14.3, 17.4].filter((tt) => tt < T9).map((tt) => [tt, (k, at) => k.snore(at, 0.35)]),
          ...[0.6, 1.5, 2.4, 3.3, 4.2].map((tt) => [tt, (k, at) => k.creak(at, 0.35)]), [tStop - 0.15, (k, at) => { k.rustle(at, 0.6); k.rustle(at + 0.3, 0.5); }], [tStop + 1.25, (k, at) => k.rustle(at, 0.5)], [tPop, (k, at) => k.pat(at)]],
        update(tl, amb, fx) { night(); fx.fade = Math.max(1 - sstep(0, 1.3, tl), sstep(T9 - 1.2, T9 - 0.1, tl)); },
      });
    }
    /* ---- two small shapes on the sand, under the violet star ---- */
    { const A0 = [-8.5, -29], A1 = [-12.3, -44], g = (x, z) => [x, O.h(x, z), z], T10 = 9.5, wM = pathOf((u) => g(lerp(A0[0], A1[0], u), lerp(A0[1], A1[1], u)), 30), wP = pathOf((u) => g(lerp(A0[0], A1[0], u) + 0.75, lerp(A0[1], A1[1], u) + 0.5), 30);
      const KM3 = walk(1, -1, T10 + 2, wM, { to: 11.5 }), KP3 = walk(0.5, -1, T10 + 2, wP, { to: 11.5, stride: 0.5, first: 1 }); Object.assign(KM3[0], REST, { sash: 1, pack: 1, pk: [0, 0], hd: [-0.2, 0, 0], tl: [0.5, 0.2, 0.4] }); Object.assign(KP3[0], REST, { hd: [-0.3, 0.3, 0], tl: [0.7, 0.2, 0.6] });
      sequence({ id: 'dunes', dur: T10, place: 'oasis', look: 'moon', cast: { manny: KM3, pip: KP3 },
        cam(shot) { shot([{ t: 0, tg: [-9.4, 1.5, -34], az: 20, el: 7, d: 9.5, fov: 40, sh: [-9.5, 1, -34, 9] }, { t: 4.2, tg: [-10, 2.0, -37], az: 18, el: 3, d: 9.5, fov: 40, e: 'io' }, { t: T10, tg: [-12.4, 9.5, -46], az: 17, el: -30, d: 9, fov: 34, e: 'io' }]); },
        bed: () => ({ wind: 0.4, drone: 0.7 }),
        cues: [[0.4, (k, at) => k.bell(at, 440, 3.2, 0.06)], [1.6, (k, at) => k.bell(at, 587.33, 3.2, 0.06)], [2.8, (k, at) => k.bell(at, 698.46, 4.2, 0.065)], [5.0, (k, at) => k.bell(at, 880, 4, 0.06)], [6.2, (k, at) => { k.bell(at, 1174.66, 5, 0.06); k.shimmer(at); }], [0.4, (k, at) => k.bass(at, 73.42, 6, 0.16)]],
        update(tl, amb, fx) { night(); fx.fade = Math.max(1 - sstep(0, 1.2, tl), sstep(T10 - 2.0, T10 - 0.2, tl)); },
      });
    }
  }
}
