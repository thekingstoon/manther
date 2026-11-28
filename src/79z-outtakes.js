/* ------------------------------------------------------------------ the outtakes (beat 36; request 47). Five takes that went wrong, a card, and the studio's mark.
   Not part of the film: buildFilm calls this only in a page built with `tools/build.py --outtakes`, and what it makes is put between the studio's card and the film,
   so the page plays: the card, the outtakes, and then the film as ever. (Everything the film's own tools do with the page still holds; a video of the outtakes is the first minute of it.)

   Four of the five are stretches of sequences the film already has, shown again from a moment `a` of theirs (again()): the same keys, cameras, sounds and update(), moved
   so that `a` is 0, up to where the take goes wrong; from there on the keys are written here. The film's sequences themselves are not touched. */
function buildOuttakes(ctx) {
  const { oasis, PL, cast } = ctx, St = ctx.studio, Mn = cast.manny, HP = PI / 2, N = STN;
  const FILM0 = FILM.seqs.slice(), OUT = [], find = (id) => FILM0.find((q) => q.id === id), lineAt = (S, id) => S.lines.find((l) => l[1] === id)[0];
  const moved = (K, a) => K.map((k) => Object.assign({}, k, { t: k.t - a }));
  const shotsOf = (S) => { const L = []; S.cam((ks) => L.push(ks.map((k) => Object.assign({}, k)))); return L; };      /* every shot of a sequence, as it was written */
  const lastOf = (K, n, t) => { let b = null; for (const q of K) if (q[n] !== undefined && q.t <= t && (!b || q.t >= b.t)) b = q; return b ? b[n] : undefined; };
  const mv = (K, t0, dur, o, e = 'io') => { held(K, t0, ...Object.keys(o)); K.push(Object.assign({ e }, o, { t: t0 + dur })); };
  const without = (K, from, names) => K.map((k) => { if (k.t <= from) return k; const c = Object.assign({}, k); for (const n of names) delete c[n]; return c; });
  const FACE = ['hd', 'brow', 'lid', 'jaw', 'look'];
  const hall = (fn) => (k, a) => { k.room(true); try { fn(k, a); } finally { k.room(false); } };
  const cutTo = (sh, t0, t1, end) => [Object.assign({}, sh[0], { t: t0 }), Object.assign({}, sh[sh.length - 1], { t: t1, e: 'lin' }, end)];      /* a shot of the film's, between other times */
  const sneezeAt = (tC, k0 = 0.75) => [tC, (k, a) => { k.sneeze(a, k0); k.shing(a + 0.03, 0.9, k0); k.shing(a + 0.07, 1.0, k0); }];

  /* a stretch of one of the film's sequences again, from its moment a, for dur seconds.
     o: id · cast: { name: (keys) => keys } what somebody does instead · cam(shot) · lines · cues (as well as the sequence's own, which are kept up to cuesTo) ·
        stop: the sequence's own update() is given no later a time than this (its own clock) · update(tl, amb, fx, camera), after the sequence's own · fxG, uT, shake */
  const again = (id, a, dur, o) => {
    const S = find(id), cs = {}, clock = (tl) => Math.min(tl + a, o.stop === undefined ? 1e9 : o.stop), upto = o.cuesTo === undefined ? dur : o.cuesTo;
    for (const n in S.cast) cs[n] = o.cast && o.cast[n] ? o.cast[n](moved(S.cast[n], a)) : moved(S.cast[n], a);
    const q = { id: o.id, dur, place: S.place, look: S.look, hard: o.hard !== false, cast: cs, who: S.who, rides: S.rides, fxG: o.fxG, uT: o.uT, also: [S.fxG].concat(S.also || []).filter(Boolean),
      cam: o.cam || ((shot) => S.cam((ks) => shot(moved(ks, a)))), lines: o.lines || [],
      cues: (S.cues || []).filter((c) => c[0] >= a && c[0] < a + upto).map((c) => [c[0] - a, c[1]]).concat(o.cues || []),
      shake: (tl) => (S.shake ? S.shake(tl + a) : 0) + (o.shake ? o.shake(tl) : 0),
      update(tl, amb, fx, camera) { if (S.update) S.update(clock(tl), amb, fx, camera); if (S.uT) S.uT.value = clock(tl); fx.fade = 0; if (o.update) o.update(tl, amb, fx, camera); } };
    if (S.bed) q.bed = (tl) => S.bed(tl + a); if (S.lookAt) q.lookAt = (tl) => S.lookAt(tl + a); if (S.cloudA) q.cloudA = (tl) => S.cloudA(tl + a);
    OUT.push(q); return q;
  };

  /* ============ 1: the opening shot again. Onyx, a sneeze from somewhere behind the camera, and claws through the picture ============ */
  { const a = 2.4, D = 7.0, L = 1.85, tC = L + 3.08;      /* L: her line · tC: the choo, as she reaches "for a" */
    again('night', a, D, { id: 'out1', hard: false,
      lines: [[L, 'C.01', { fx: 'spirit' }], [tC - 0.87, 'x.snz2', { mute: 1, gain: 0.9 }], [tC + 0.98, 'C.02']],
      cues: [sneezeAt(tC, 0.8), [tC + 0.05, (k, at) => k.rip(at)]],
      update(tl, amb, fx) { fx.fade = 1 - sstep(0, 0.6, tl); fx.rip = sat((tl - tC - 0.04) / 0.45); fx.flash = 0.9 * sstep(D - 0.1, D, tl); } });
  }

  /* ============ the card: what this is ============ */
  { const g = new T.Group(), small = new T.MeshBasicMaterial({ color: new T.Color(0.9, 0.84, 1.08), fog: false }), D = 2.3;
    const top = new T.Mesh(TXT.flat('pop', 'MANTHER', { size: 0.34, track: 0.34 }), small); top.position.y = 0.98;
    const word = mesh(TXT.line('titan', 'Outtakes', { size: 1.0, depth: 0.22, bevel: 0.02, bz: 0.026, steps: 3, front: St.goldF, side: St.goldS, y0: -0.19, y1: 0.72 }), St.gold, false); word.position.y = -0.6;
    g.add(top, word); PL.studio.add(g); g.visible = false;
    OUT.push({ id: 'outcard', dur: D, place: 'studio', look: 'credits', hard: true, dry: true, fxG: g,
      cam(shot) { shot([{ t: 0, tg: [0, 0.12, 0], az: 0, el: 0, d: 9.7, fov: 34, floor: -1e3, fr: 1, sh: [0, 0.2, 0, 5] }, { t: D, tg: [0, 0.12, 0], az: 0, el: 0, d: 9.0, e: 'lin' }]); },
      cues: [[0.04, hall((k, at) => { for (const n of ['F4', 'A4', 'C5', 'F5']) k.horn(at, N[n], 0.1, 0.03); k.timp(at, N.F2, 0.5); })],
        [0.3, hall((k, at) => { for (const n of ['Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5']) k.horn(at, N[n], 1.25, 0.03); k.timp(at, N.Bb2, 0.8); k.cymbal(at, 0.55); k.bell(at, N.Bb5, 2.2, 0.035); })], [0.3, (k, at) => k.bass(at, N.Bb1, 1.6, 0.18)]],
      bed: () => ({ wind: 0 }),
      update(tl, amb, fx) { St.logo.visible = false; const u = sat(tl / 0.42), s = u >= 1 ? 1 : Math.max(0.001, EASE.back(u)); word.scale.set(s, s, s); top.visible = tl > 0.3;
        fx.flash = 0.9 * (1 - sstep(0, 0.45, tl)); fx.fade = sstep(D - 0.22, D - 0.02, tl); } });
  }

  /* ============ 2: the sash. She ties it; he sneezes; it comes off him in five pieces ============ */
  { const S = find('scared'), SH = shotsOf(S), t510 = lineAt(S, '5.10'), tTie0 = t510 + voxDur('5.10') + 0.3, tTug = lineAt(S, '5.13') + 0.08, a = tTie0 + 3.36, X = tTug + 1.125 - a;      /* (the film's own times, as 79-chapter5.js makes them · X: here, where the film's performance stops) */
    const D = 9.3, tS = 2.35, tC = tS + 1.72, tO = tC + 1.0, t3 = 6.25, tCut = [2.3, tC - 0.4, tC + 0.95, 6.05, t3 + voxDur('C.03') + 0.12];
    const hdM = up3(SH[4][0].tg, 0.22), hdN = up3(SH[3][0].tg, 0.04), cloth = new T.MeshStandardMaterial({ color: 0xa3131a, roughness: 0.88, side: T.DoubleSide });
    let pM = [0, 0, 0], yS = 0, grp = new T.Group(); PL.oasis.add(grp); grp.visible = false;
    const manny = (K0) => { const K = without(K0.filter((k) => k.t <= X), 1.1, FACE), m = (t0, dur, o, e) => mv(K, t0, dur, o, e); pM = lastOf(K, 'p', X); yS = lastOf(K, 'yaw', X);
      const lm = (to, nod, tilt) => lookHd(pM, yS, 1, to, nod, tilt), ARM = { eL: [-0.2, -0.6, -1], eR: [-0.2, -0.6, 1], gL: 0.05, gR: 0.05, sL: 1, sR: 1 };
      /* it begins in his nose: he looks away from it, up, and loses */
      m(1.15, 0.3, { hd: [-0.05, 0.1, 0], brow: 0.4, lid: [0.2, 0.3], jaw: 0 }); m(1.6, 0.25, { hd: [-0.12, 0.05, 0.1], brow: 0.6, lid: [0.4, 0.45] }); m(1.95, 0.3, { hd: [-0.1, 0, -0.08], brow: 0.7, lid: [0.3, 0.4], jaw: 0.1 });
      /* ah, ah, ah (the recording: 0.04, 0.84 and 1.36 into it), and at 1.72 the rest */
      m(tS - 0.05, 0.3, { hd: [-0.25, 0, 0], brow: 0.7, lid: [0.5, 0.5], jaw: 0.35 }); m(tS + 0.4, 0.25, { hd: [-0.14, 0, 0.05], jaw: 0.1, lid: [0.4, 0.5] });
      m(tS + 0.7, 0.3, { lean: -0.1, sp: [-0.05, 0, 0], hd: [-0.4, 0, 0], jaw: 0.5, lid: [0.8, 0.8], brow: 0.9, hL: [0.2, -0.2, -0.36], hR: [0.2, -0.2, 0.36], eL: REST.eL, eR: REST.eR, gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 });
      m(tC - 0.4, 0.3, { lean: -0.2, sp: [-0.2, 0, 0], hd: [-0.55, 0, 0], jaw: 0.7, lid: [1, 1], hL: [0.1, -0.05, -0.4], hR: [0.1, -0.05, 0.4] });
      /* choo: down and across his own middle with both hands, and every claw out */
      K.push(Object.assign({ t: tC + 0.07, e: 'lin', lean: 0.2, sp: [0.4, 0.2, 0], hd: [0.5, 0.15, 0], jaw: 0.9, lid: [1, 1], brow: -0.3, hL: [0.3, -0.5, 0.06], hR: [0.3, -0.52, -0.06] }, ARM));
      K.push({ t: tC - 0.02, e: 'lin', cL: 0, cR: 0, cg: 0.25 }, { t: tC + 0.06, e: 'out', cL: 1, cR: 1, cg: 2.4 }, { t: tC + 1.6, e: 'io', cg: 0.3 });
      held(K, tC + 0.02, 'sash'); K.push({ t: tC + 0.05, e: 'lin', sash: 0 });
      m(tC + 0.2, 0.3, { lean: 0.17, sp: [0.32, 0.15, 0], hd: [0.45, 0.1, 0], jaw: 0.3, hL: [0.3, -0.42, -0.24], hR: [0.3, -0.42, 0.24] });
      /* his eyes open. Down at what is on the sand, his hands held out from himself; and at her */
      m(tO, 0.25, { lid: [0.45, 0.5], brow: 0.2, jaw: 0.1 }); m(tO + 0.3, 0.4, { lean: 0.08, sp: [0.2, 0, 0], hd: [0.62, 0, 0], lid: [0.05, 0.1], brow: -0.55, jaw: 0.3, hL: Sp('p', 0.03, -0.02, -0.38), hR: Sp('p', 0.03, -0.02, 0.38), eL: [-0.6, -0.5, -0.8], eR: [-0.6, -0.5, 0.8], gL: 0, gR: 0, sL: 1, sR: 1 });      /* (measured from his hips, and wide of them: from his chest, bent as he is, they were in his thighs) */
      m(tO + 0.8, 0.4, { lean: 0, sp: [0.06, 0, 0], hd: lm(hdN, 0.05), brow: -0.7, lid: [0.15, 0.2], jaw: 0.15 });
      /* as she says it he gets smaller, and his hands go behind him */
      m(t3 + 0.5, 0.7, { lean: 0.02, sp: [0.16, 0, 0], hd: lm(hdN, 0.16, 0.08), brow: -0.8, lid: [0.3, 0.3], jaw: 0.05, hL: Sp('p', -0.27, 0.1, -0.1), hR: Sp('p', -0.3, 0.1, 0.1), wL: [-1.2, 0, 0], wR: [-1.2, 0, 0], eL: [-1, -0.2, -0.6], eR: [-1, -0.2, 0.6], gL: 0.3, gR: 0.3, sL: 0.3, sR: 0.3 }, 'out'); K.push({ t: t3 + 0.86, e: 'in', hL: Sp('p', -0.2, 0.05, -0.34), hR: Sp('p', -0.22, 0.05, 0.34) });      /* (as Pip's are in chapter 1: BACK, 72-chapter1.js; further back and higher, for he is thicker there. They go round his hips on the way, not through them) */
      m(tCut[4] - 0.3, 0.35, { hd: [0.12, -0.6, 0.1], brow: -0.6, lid: [0.25, 0.2], jaw: 0.1 }); m(tCut[4] + 0.2, 0.3, { jaw: 0.42, brow: -0.8 });      /* round at the camera, and a smile that does not help */
      K.push({ t: D + 0.5, e: 'io', jaw: 0.25 }); return K; };
    const nana = (K0) => { const K = K0.filter((k) => k.t <= X), n = (t0, dur, o, e) => mv(K, t0, dur, o, e), pN = lastOf(K, 'p', X), yN = lastOf(K, 'yaw', X), bk = aheadOf(yN), ln = (to, nod = 0, tilt = 0) => lookHd(pN, yN, 0.9, to, nod + 0.2, tilt);
      const DOWN = { hL: [0.2, -0.5, -0.31], hR: [0.22, -0.46, 0.3], eL: REST.eL, eR: REST.eR, gL: 0.3, gR: 0.3, sL: 0.08, sR: 0.08 };
      n(2.95, 0.35, { hd: ln(hdM, -0.1), brow: -0.3, lid: [0.1, 0.15] });      /* what is he doing */
      n(tC - 0.55, 0.35, Object.assign({ sp: [0.3, 0.2, 0], brow: -0.5, lid: [0.05, 0.1] }, DOWN, { hL: [0.26, -0.2, -0.24], hR: [0.26, -0.2, 0.24], gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 }));
      held(K, tC - 0.02, 'p', 'lean', 'jaw'); K.push({ t: tC + 0.16, e: 'out', p: add3(pN, bk, -0.12), lean: -0.1, sp: [0.1, 0.1, 0], hd: [-0.2, 0.2, 0], brow: 0.95, lid: [0, 0], jaw: 0.4, hL: [0.24, 0.16, -0.28], hR: [0.24, 0.16, 0.28], eL: [-0.3, -0.9, -0.5], eR: [-0.3, -0.9, 0.5] });
      /* her hands come down. The pieces; one after another; and then him */
      n(tC + 0.75, 0.5, Object.assign({ p: up3(pN, 0.03), lean: 0.1, sp: [0.18, 0.1, 0], hd: ln(up3(pM, -0.62), 0.05), brow: 0.05, lid: [0.3, 0.2], jaw: 0 }, DOWN));
      n(tO + 0.5, 0.45, { hd: ln(hdM, -0.08), brow: 0.4, lid: [0.42, 0.25] });
      n(t3 + 1.0, 0.3, { hd: ln(hdM, -0.04, -0.07), brow: 0.45 }); K.push({ t: D + 0.5, e: 'io', brow: 0.45 }); return K; };
    /* the five pieces: three lengths of the band from round him, and its two ends. Each goes its own way, turning, and lies flat where it lands */
    const R0 = 0.155, HB = 0.09, parts = [], rnd = rng(47), LAND = [[0.42, 0.3], [0.2, 0.62], [-0.3, 0.42], [-0.05, 0.78], [0.66, 0.5]];      /* LAND: where each comes to rest, ahead of him and to his right (the camera's side: none of them behind his legs) */
    const arc = (deg) => { const g = new T.CylinderGeometry(R0, R0, HB, 10, 1, true, -deg * DEG / 2, deg * DEG); g.translate(0, 0, -R0 * 0.94); return g; };
    for (let i = 0; i < 5; i++) { const end = i > 2, ms = mesh(end ? new T.PlaneGeometry(0.075, 0.34, 1, 4) : arc(140), cloth, true), fi = end ? HP + (i === 3 ? 0.25 : -0.3) : (i - 1) * 2.05 + 0.2;      /* fi: where round him it is, from his front towards his right */
      ms.rotation.order = 'YXZ'; parts.push({ ms, end, fi, to: LAND[i], up: 0.3 + 0.5 * rnd(), spin: (rnd() - 0.5) * 9, turn: (rnd() - 0.5) * 5, late: 0.05 * i }); grp.add(ms); }
    const pieces = (tl) => { for (const q of parts) { const ms = q.ms, G2 = q.end ? 1.3 : 2.3; ms.visible = tl > tC + 0.035; if (!ms.visible) continue; const tt = Math.max(0, tl - tC - 0.05 - q.late);
      const hd0 = yS + HP - q.fi, r0 = q.end ? R0 + 0.02 : R0 * 0.94, y0 = pM[1] + (q.end ? -0.08 : 0.085), fw = aheadOf(yS), rt = rightOf(yS), lx = pM[0] + fw[0] * q.to[0] + rt[0] * q.to[1], lz = pM[2] + fw[2] * q.to[0] + rt[2] * q.to[1], gy = oasis.h(lx, lz) + 0.04;
      const tL0 = (q.up + Math.sqrt(q.up * q.up + 4 * G2 * (y0 - gy))) / (2 * G2), go = sat((1 - Math.exp(-3 * tt)) / (1 - Math.exp(-3 * tL0))), x = lerp(pM[0] + Math.sin(hd0) * r0, lx, go), z = lerp(pM[2] + Math.cos(hd0) * r0, lz, go), yy = y0 + q.up * tt - G2 * tt * tt, tLand = (q.up + Math.sqrt(q.up * q.up + 4 * G2 * (y0 - gy))) / (2 * G2), dn = sat((tt - tLand + 0.12) / 0.2), ta = Math.min(tt, tLand);
      ms.position.set(x, Math.max(gy, yy), z); ms.rotation.set(lerp(q.spin * ta * (q.end ? 1 : 0.5), -HP, dn), hd0 + q.turn * ta, lerp(q.end ? 0.6 * Math.sin(ta * 7) : 0.5 * Math.sin(ta * 5 + q.fi), 0, dn)); ms.scale.set(1, 1, q.end ? 1 : lerp(1, 0.55, dn)); } };
    const birds = []; for (let i = 0, tt = 0.5; tt < D - 0.4; i++, tt += 1.1 + (i * 37 % 10) * 0.09) if (tt < tS - 0.3 || tt > tC + 0.9) birds.push([tt, (k, at) => k.chirp(at, 2300 + (i * 733 % 1900), 2 + (i % 3), 0.16 + (i % 4) * 0.05)]);
    again('scared', a, D, { id: 'out2', stop: tTug + 1.1, cuesTo: 0, fxG: grp, cast: { manny, nana },
      cam(shot) { shot(cutTo(SH[5], 0, tCut[0])); shot(cutTo(SH[4], tCut[0], tCut[1])); const two = SH[1][0], gnd = [pM[0] + aheadOf(yS)[0] * 0.2 + rightOf(yS)[0] * 0.5, pM[1] - 0.62, pM[2] + aheadOf(yS)[2] * 0.2 + rightOf(yS)[2] * 0.5];
        shot([Object.assign({}, two, { t: tCut[1], tg: up3(two.tg, -0.22), d: 2.75 }), { t: tCut[2], tg: up3(two.tg, -0.3), az: two.az - 3, el: two.el, d: 2.6, e: 'lin' }]);      /* the two of them, from his knees to his head */
        shot([{ t: tCut[2], tg: gnd, az: two.az + 5, el: 50, d: 1.6, sh: two.sh }, { t: tCut[3], tg: gnd, az: two.az + 1, el: 52, d: 1.5, e: 'lin' }]);      /* the sand round his feet, and what is on it */
        shot(cutTo(SH[3], tCut[3], tCut[4])); shot(cutTo(SH[4], tCut[4], D)); },
      lines: [[0.3, '1.01'], [tS, 'x.snz1', { mute: 1 }], [t3, 'C.03']],
      cues: [...birds, [0.35, (k, at) => k.rustle(at, 0.3)], [tTug + 0.05 - a, (k, at) => { k.rustle(at, 0.6); k.pat(at + 0.05); }], [1.3, (k, at) => k.sniff(at)], [1.9, (k, at) => k.sniff(at, 1.2)],
        sneezeAt(tC), [tC + 0.04, (k, at) => k.rip(at)], [tC + 0.7, (k, at) => { k.rustle(at, 0.5); k.pat(at + 0.08); k.pat(at + 0.2); k.pat(at + 0.27); }]],
      shake: (tl) => 0.05 * pulse(tl, tC, 0.35),
      update(tl) { pieces(tl); } });
  }

  /* ============ 3: Grimhorn, on his feet in his crater. His voice goes ============ */
  { const S = find('giant'), t01 = lineAt(S, '6.01'), a = t01 - 2.0, D = 8.3, L = 2.0, tQ = L + 3.2, t5 = tQ + 1.3;      /* tQ: the squeak · t5: the small voice */
    const grim = (K0) => { const K = K0.filter((k) => !(k.t > L + 3.25 && k.t < L + 7.9)), g = (t0, dur, o, e) => mv(K, t0, dur, o, e);      /* (what the helm did for the rest of the line goes) */
      g(tQ, 0.1, { hd: [0.06, 0.05, 0], sp: [-0.05, 0, 0], glow: 30 }, 'out'); g(tQ + 0.18, 0.3, { glow: 6 });      /* up with a jerk; and the light in him sinks */
      g(tQ + 0.4, 0.45, { hL: [0.43, 0.1, -0.1], eL: [-0.2, -0.5, -1], hd: [0.22, 0, 0], sp: [0.14, 0, 0] });      /* his fist to where a mouth would be */
      g(tQ + 0.95, 0.4, { hd: [0.2, 0.42, 0.12], sp: [0.14, 0.12, 0], glow: 9 }); g(t5 - 0.05, 0.3, { hL: [0.38, -0.12, -0.2] });      /* round to the camera; and the fist a little down, to ask */
      g(t5 + 1.3, 0.4, { hd: [0.3, 0.42, 0.2] }); return K; };
    again('giant', a, D, { id: 'out3', cast: { grim },
      lines: [[L, 'C.04'], [tQ, 'x.sqk', { mute: 1, rate: 2.05, gain: 1.1 }], [t5, 'C.05']],
      cues: [[tQ, (k, at) => k.whistle(at, 0.16, 900, 1900, 0.5)]] });
  }

  /* ============ 4: Brak, on one hand, waiting to be told. Pip tells him ============ */
  { const S = find('gap'), SH = shotsOf(S), t11 = lineAt(S, '1.11'), tLand = t11 - 1.6, a = tLand - 0.8, D = 7.0, t6 = 3.4, e6 = t6 + voxDur('C.06'), tF = 5.2, LY = VIL.B.y;
    const BL = [-10.9, LY, 0.18], up = up3(BL, 1.33), hand = [BL[0] - 0.02, LY, BL[2]], PX = [-10.32, LY, -0.5], yP = dirYaw(BL[0] - PX[0], BL[2] + 0.07 - PX[2]), pP = up3(PX, 0.33), LIE = [BL[0] - 0.7, LY + 0.185, BL[2] - 0.26];
    const brak = (K0) => { const K = K0.filter((k) => k.t <= t11 - 0.2 - a + 0.01);
      const stood = (t, sw, o) => K.push(Object.assign({ t, e: 'io', p: [up[0] + 0.03 * sw, up[1], up[2] + 0.1 + 0.03 * sw], lean: 5 * PI + 0.05 * sw, yaw: PI, roll: 0.1, hR: Wd(hand[0], hand[1], hand[2]), gR: 0, sR: 0.8, fL: Sp('p', 0.32 + 0.05 * sw, -0.44, -0.16), fR: Sp('p', -0.22 - 0.05 * sw, -0.5, 0.16), sp: [-0.1, 0, 0] }, o));
      /* he holds it, and looks to see how it went down */
      stood(3.0, 1, { hL: [0.35, -0.2, -0.3], hd: [-0.55, -0.32, 0], brow: 0.65, jaw: 0.3, gL: 0.2 }); stood(3.8, -1, { hL: [0.4, -0.22, -0.3], hd: [-0.55, -0.36, 0], brow: 0.65, jaw: 0.3 });
      stood(e6 + 0.1, 1, { hL: [0.3, -0.3, -0.3], hd: [-0.5, -0.36, 0], brow: -0.5, jaw: 0.45, lid: [0, 0] });      /* two? */
      stood(tF - 0.35, -2, { brow: -0.7 }); stood(tF - 0.12, 2.4, { brow: -0.7, jaw: 0.6 });
      /* and the arm he is on gives way: over on to his back, along the boards */
      { const hk = held(K, tF, 'hL', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'hd', 'lid', 'fL', 'fR', 'roll', 'yaw', 'sp', 'tl'); if (!hk.tl) hk.tl = [0.45, 0.2, 0.3]; }
      K.push({ t: tF + 0.16, e: 'in', p: [up[0] - 0.12, up[1] - 0.24, up[2] + 0.02], lean: 5 * PI + 0.3, hR: Wd(hand[0], hand[1], hand[2]) });
      K.push({ t: tF + 0.44, e: 'lin', p: LIE, lean: 5.5 * PI - 0.06, roll: 0, yaw: PI - 0.24, hR: [-0.04, 0.42, 0.46], hL: [-0.04, 0.36, -0.5], eL: [-0.3, 0.3, -1], eR: [-0.3, 0.3, 1], gL: 0.2, gR: 0.2, sL: 0.9, sR: 0.9,
        fL: Sp('p', 0.06, -0.6, -0.24), fR: Sp('p', 0.06, -0.6, 0.26), sp: [0, 0, 0], hd: [0.1, 0, 0.2], brow: -0.6, lid: [1, 1], jaw: 0.5, tl: [-1.9, -0.32, 0.12] });      /* tl: his tail up between his legs in a hook. (Left as it hung, it is aimed down through the boards; laid along them it reaches the one who sits at his feet.) */
      K.push({ t: tF + 0.54, e: 'out', p: up3(LIE, 0.06) }, { t: tF + 0.7, e: 'in', p: LIE }, { t: tF + 1.2, e: 'io', jaw: 0.2, lid: [1, 1] }, { t: D + 0.5, e: 'io', jaw: 0.2 }); return K; };
    const pip = (K0) => { const first = K0.reduce((b, k) => (k.t < b.t ? k : b)), lk = (to, nod, tilt) => lookHd(pP, yP, 0.5, to, nod, tilt), feet = up3(BL, 2.1), face = [BL[0] + 0.12, LY + 0.42, BL[2] + 0.1];
      const K = [Object.assign({}, first, stand(-5, 0.5, PX, yP, { set: Object.assign({ e: 'hold', hd: lk([-8, LY + 3, 0.2]), brow: 0.3, lid: [0.25, 0.2], tl: [0.7, 0.2, 0.6] }, HIP) }))], p = (t0, dur, o, e) => mv(K, t0, dur, o, e);
      p(0.5, 0.4, { hd: lk(feet) }); p(1.5, 1.3, { hd: lk(face, 0, 0.12), brow: 0.4, lid: [0.4, 0.3] }, 'lin');      /* all the way down him, from his feet */
      p(t6 - 0.25, 0.2, { hd: lk(face, 0.02, 0) }); for (let i = 0; i < 3; i++) p(t6 + 0.1 + i * 0.32, 0.3, { hd: lk(face, 0.02, i % 2 ? 0.1 : -0.1) });      /* (no) */
      p(tF + 0.05, 0.35, { hd: lk(up3(LIE, 0.1)), brow: -0.2, lid: [0.05, 0.1] }, 'in'); p(tF + 0.4, 0.14, { lean: -0.12, jaw: 0.2 }, 'out'); p(tF + 0.62, 0.3, { lean: 0, jaw: 0 });
      p(tF + 1.05, 0.4, { hd: [0.05, 0.9, 0], brow: 0.35, lid: [0.45, 0.3] }); K.push({ t: D + 0.5, e: 'io', brow: 0.35 }); return K; };      /* and round at whoever is filming this */
    const laugh = (K0) => { const K = K0.slice(); laughing(K, tF + 0.75, 1.0, lastOf(K, 'sp', tF) || [0, 0, 0]); return K; };
    again('gap', a, D, { id: 'out4', cuesTo: 2.4, cast: { brak, pip, t1: laugh, t2: laugh, t3: laugh },
      cam(shot) { const A3 = SH[3][0]; shot(moved(SH[2], a)); shot([Object.assign({}, A3, { t: 0.9 }), { t: 3.1, tg: A3.tg, az: 19, el: 4, d: 4.15, e: 'out' }]);
        shot([{ t: 3.1, tg: [-10.84, LY + 0.5, 0], az: 13, el: 2, d: 2.6, sh: A3.sh }, { t: 4.8, tg: [-10.84, LY + 0.5, 0], az: 10, el: 2, d: 2.45, e: 'lin' }]);
        shot([{ t: 4.8, tg: [-11.0, LY + 0.8, 0.1], az: 20, el: 5, d: 4.5, sh: A3.sh }, { t: D, tg: [-11.1, LY + 0.45, 0.05], az: 17, el: 7, d: 3.6, e: 'io' }]); },
      lines: [[t6, 'C.06']],
      cues: [[tF - 0.3, (k, at) => k.creak(at, 0.8)], [tF + 0.42, (k, at) => { k.thud(at, 1); k.slap(at + 0.02, 0.7); k.knock(at + 0.05, 0.6); }], [tF + 0.95, (k, at) => k.laugh(at, 5, 0.5, 430)], [tF + 1.15, (k, at) => k.laugh(at, 4, 0.4, 360)]],
      shake: (tl) => 0.2 * pulse(tl, tF + 0.42, 0.45) });
  }

  /* ============ 5: the names go past. He reads them; he sneezes; and there are fewer of them ============ */
  LOOKS.outtake = Object.assign({}, LOOKS.credits, { li: 3.0, fi: 2.0, hi: 1.0, vig: 0.42 });      /* the credits' light, with enough of it for somebody to stand in */
  { const D = 7.6, tS = 2.5, tC = tS + 1.72 / 1.06, tO = tC + 0.95, tK = tC + 2.1, V = 0.36, CX = 0.85, SZ = 0.28, GAP = 0.46, Y0 = -0.42, FLOOR = -1.5, MP = [-0.7, FLOOR, 0.3], yM = -0.3, pM = up3(MP, 0.655);
    const grp = new T.Group(), small = new T.MeshBasicMaterial({ color: new T.Color(0.9, 0.84, 1.08), fog: false }), uT = { value: 0 }, rnd = rng(36), rows = [], bits = [];
    PL.studio.add(grp); grp.visible = false;
    { const back = new T.Mesh(new T.PlaneGeometry(18, 11), new T.ShaderMaterial({ uniforms: { uS: G.uS }, fog: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uS; varying vec2 vUv; void main(){ float d = length(vUv * vec2(1.0, 0.75)); gl_FragColor = vec4(vec3(0.085, 0.034, 0.16) * (exp(-d * d * 5.0) * uS), 1.0); }' }));
      back.position.set(-0.75, -0.35, -3.2); back.renderOrder = -5; grp.add(back); }      /* a little light behind him: black fur on black is nobody */
    { const hd = new T.Mesh(TXT.flat('pop', 'STARRING', { size: 0.115, track: 0.16 }), small); hd.position.x = CX; grp.add(hd); rows.push({ y0: Y0 + 0.42, whole: hd }); }
    ['Manny', 'Pip', 'Nana Bo', 'Brak', 'Grimhorn', 'Onyx'].forEach((text, i) => { const L = TXT.lay('titan', text), y0 = Y0 - i * GAP, row = { y0, list: [] }; rows.push(row);
      L.list.forEach((c) => { if (c.ch === ' ') return; const ms = mesh(TXT.glyph('titan', c.ch, { sc: SZ, x: -c.w * SZ / 2, depth: 0.2 * SZ, bevel: 0.022, bz: 0.03 * SZ, steps: 2, front: St.goldF, side: St.goldS, y0: -0.19, y1: 0.72 }), St.gold, false);
        const x = CX + (c.x + c.w / 2 - L.w / 2) * SZ, b = { ms, x, v: [1.4 + 3.6 * rnd(), 0.4 + 3.2 * rnd(), (rnd() - 0.5) * 2.4], w: [(rnd() - 0.5) * 16, (rnd() - 0.5) * 16, (rnd() - 0.5) * 12], late: 0.02 + 0.07 * sat((x - 0.2) / 1.4) };
        grp.add(ms); row.list.push(b); bits.push(b); }); });
    for (const row of rows) row.hit = !!row.list && row.y0 + V * tC > -1.0 && row.y0 + V * tC < 0.9;      /* (whatever is in the picture when it happens) */
    { const sp = dots([{ t: tC + 0.02, dt: 0.07, at: [0.0, -0.3, 0.25], n: 90, dir: [1, 0.2, 0], cone: 0.75, v: [1.5, 6.5], life: [0.5, 1.3], size: [0.045, 0.006], g: 6, drag: 1.5, col: [9, 6, 2], a: 1, jit: 0.4, jy: 0.9 }], true, uT);
      sp.material.side = T.DoubleSide; sp.material.uniforms.uFloor.value = -99; grp.add(sp); }
    const yRow = (i, t) => rows[i].y0 + V * t, at = (i, t) => [CX - 0.45, yRow(i, t), 0.05], lm = (to, nod, tilt) => lookHd(pM, yM, 1, to, nod, tilt), CAMP = [0.2, -0.2, 2.8];
    const M0 = { e: 'hold', show: 1, form: 1, sash: 1, band: 1, pack: 0, cL: 0, cR: 0, cg: 0.25, tlw: 0, wraps: 1, free: 0, kn: 1, tw0: 0, tw1: 0 }, HIPM = { hL: Sp('p', 0.01, 0.07, -0.315), hR: Sp('p', 0.01, 0.07, 0.315), eL: [-0.5, 0, -1], eR: [-0.5, 0, 1], gL: 1, gR: 1 };
    const K = [stand(0, 1, MP, yM, { set: Object.assign({}, M0, HIPM, { look: [0, 0], tl: [0.9, 0.12, 0.2], hd: lm(at(1, 0)), brow: 0.2, lid: [0.15, 0.15] }) })], m = (t0, dur, o, e) => mv(K, t0, dur, o, e), ARM = { eL: [-0.2, -0.6, -1], eR: [-0.2, -0.6, 1], gL: 0.05, gR: 0.05, sL: 1, sR: 1 };
    /* his own name goes up past his nose, and he goes up with it; then the next one */
    for (const tt of [0.6, 1.2, 1.8]) K.push({ t: tt, e: 'lin', hd: lm(at(1, tt)) }); m(0.5, 0.4, { jaw: 0.28, brow: 0.05, lid: [0.1, 0.1] }); m(1.2, 0.25, { sp: [-0.06, 0, 0] }); m(1.85, 0.4, { hd: lm(at(2, 2.25)), jaw: 0.1, sp: [0, 0, 0] });
    m(2.25, 0.2, { hd: lm(at(2, 2.45), 0, 0.1), brow: 0.6, lid: [0.4, 0.45], jaw: 0 });
    m(tS - 0.05, 0.3, { hd: [-0.25, 0.25, 0], brow: 0.7, lid: [0.5, 0.5], jaw: 0.35 }); m(tS + 0.38, 0.24, { hd: [-0.14, 0.25, 0.05], jaw: 0.1, lid: [0.4, 0.5] });
    m(tS + 0.66, 0.28, { lean: -0.12, sp: [-0.05, 0, 0], hd: [-0.4, 0.25, 0], jaw: 0.5, lid: [0.8, 0.8], brow: 0.9, hL: [0.2, -0.2, -0.36], hR: [0.2, -0.2, 0.36], eL: REST.eL, eR: REST.eR, gL: 0.1, gR: 0.1, sL: 0.8, sR: 0.8 });
    m(tC - 0.38, 0.28, { lean: -0.22, sp: [-0.2, 0, 0], hd: [-0.55, 0.25, 0], jaw: 0.7, lid: [1, 1], hL: [0.1, -0.05, -0.4], hR: [0.1, -0.05, 0.4] });
    K.push(Object.assign({ t: tC + 0.07, e: 'lin', lean: 0.3, sp: [0.45, 0.3, 0], hd: [0.5, 0.2, 0], jaw: 0.9, lid: [1, 1], brow: -0.3, hL: [0.6, 0.12, -0.16], hR: [0.6, 0.1, 0.16] }, ARM));
    K.push({ t: tC - 0.02, e: 'lin', cL: 0, cR: 0, cg: 0.25 }, { t: tC + 0.06, e: 'out', cL: 1, cR: 1, cg: 2.4 }, { t: tC + 1.6, e: 'io', cg: 0.3 }, { t: tC - 0.05, e: 'io', tl: [0.9, 0.12, 0.2] }, { t: tC + 0.1, e: 'out', tl: [1.3, 0, 0] }, { t: tC + 1.2, e: 'io', tl: [0.5, 0.14, 0.5] });
    m(tC + 0.2, 0.3, { lean: 0.26, sp: [0.4, 0.3, 0], hd: [0.45, 0.2, 0], jaw: 0.3 });
    /* his eyes open on where the names were. Then, slowly, round to the camera, his hands still up */
    m(tO, 0.25, { lid: [0.05, 0.1], brow: -0.5, jaw: 0.25, hd: [0.3, 0.3, 0] }); m(tO + 0.35, 0.45, Object.assign({ lean: 0.04, sp: [0.1, 0, 0], hd: lm(CAMP, 0.05), brow: -0.75, lid: [0.1, 0.15], jaw: 0.3 }, { hL: [0.4, -0.14, -0.36], hR: [0.4, -0.14, 0.36], eL: [-0.1, -1, -0.5], eR: [-0.1, -1, 0.5], gL: 0, gR: 0, sL: 1, sR: 1 }));
    m(tK + 0.05, 0.22, { hd: lm(CAMP, -0.1), brow: -0.9, lid: [0, 0], jaw: 0.1, sp: [-0.05, 0, 0], hL: [-0.14, -0.55, -0.16], hR: [-0.14, -0.55, 0.16], eL: [-1, -0.2, -0.6], eR: [-1, -0.2, 0.6] }, 'out'); K.push({ t: D + 0.5, e: 'io', jaw: 0.1 });      /* "Cut.": and his hands are behind him */
    const cue = (t, fn) => [t, hall(fn)];
    OUT.push({ id: 'out5', dur: D, place: 'studio', look: 'outtake', hard: true, dry: true, fxG: grp, uT, cast: { manny: K },
      cam(shot) { shot([{ t: 0, tg: [0.2, -0.3, 0], az: 0, el: 0, d: 2.85, fov: 34, floor: -1e3, fr: 1, sh: [MP[0], -0.6, 0.3, 4] }, { t: tC, tg: [0.2, -0.3, 0], az: 0, el: 0, d: 2.72, e: 'lin' }, { t: D, tg: [0.12, -0.3, 0], az: 0, el: 0, d: 2.6, e: 'out' }]); },
      lines: [[tS, 'x.snz1', { mute: 1, rate: 1.06 }], [tK, 'C.07', { fx: 'spirit', gain: 1.25 }]],
      cues: [cue(0.3, (k, at) => { ['Bb4', 'D5', 'F5', 'Bb5'].forEach((n, i) => k.bell(at + 0.1 + i * 0.42, N[n], 2.6, 0.045)); k.bell(at + 1.9, N.D6, 2, 0.03); }), [0.3, (k, at) => k.bass(at, N.Bb2, 3.2, 0.11)],
        [2.2, (k, at) => k.sniff(at)], sneezeAt(tC, 0.8), [tC + 0.04, (k, at) => { k.rip(at); k.shing(at + 0.12, 1.3, 0.6); k.shing(at + 0.2, 0.75, 0.5); }], [tC + 0.5, (k, at) => { k.ting(at); k.knock(at + 0.12, 0.5); k.knock(at + 0.3, 0.4); }]],
      bed: (tl) => { const on = sstep(0, 0.4, tl) * (1 - sstep(tK + 0.6, tK + 0.74, tl)); return { air: 0.6 * on, wind: 0.1 * on }; },      /* the air of an empty stage: without it the track is digitally silent between the sneeze and "Cut." */
      shake: (tl) => 0.12 * pulse(tl, tC, 0.4),
      update(tl, amb, fx) { St.logo.visible = false; const gd = Mn.mats.gold; gd.emissive.setHex(0xff9a2a); gd.emissiveIntensity = 0.3;
        for (const row of rows) { const y = row.y0 + V * tl; if (row.whole) { row.whole.position.y = y; continue; }
          for (const b of row.list) { const tt = row.hit ? tl - tC - b.late : -1, ms = b.ms;
            if (tt <= 0) { ms.position.set(b.x, y, 0); ms.rotation.set(0, 0, 0); ms.visible = true; continue; }
            ms.position.set(b.x + b.v[0] * tt, row.y0 + V * (tC + b.late) + b.v[1] * tt - 4.4 * tt * tt, b.v[2] * tt); ms.rotation.set(b.w[0] * tt, b.w[1] * tt, b.w[2] * tt); ms.visible = ms.position.y > -3; } }
        fx.flash = 0.14 * pulse(tl, tC, 0.3); fx.fade = Math.max(1 - sstep(0, 0.35, tl), sstep(tK + 0.62, tK + 0.74, tl)); } });
  }

  /* ============ and the studio's mark, as at the end of the film ============ */
  { const D = 3.6, on = (tl) => sstep(0.2, 0.75, tl) * (1 - sstep(D - 0.7, D - 0.15, tl));
    OUT.push({ id: 'outmark', dur: D, place: 'studio', look: 'credits', hard: true, dry: true,
      cam(shot) { shot([{ t: 0, tg: [0, 0.16, 0], az: 0, el: -4, d: 9.6, fov: 34, floor: -1e3, fr: 1, sh: [0, 0.2, 0, 5] }, { t: D, tg: [0, 0.16, 0], az: 0, el: -4, d: 9.1, e: 'lin' }]); },
      cues: [[0.22, hall((k, at) => { for (const n of ['F4', 'A4', 'C5']) k.horn(at, N[n], 0.1, 0.026); k.timp(at, N.F2, 0.35); for (const n of ['Bb3', 'D4', 'F4', 'Bb4', 'D5']) k.horn(at + 0.26, N[n], 1.5, 0.028); k.timp(at + 0.26, N.Bb2, 0.6);
        k.bell(at + 0.26, N.Bb5, 2.8, 0.04); k.bell(at + 0.3, N.D6, 2.6, 0.035); k.bell(at + 0.34, N.F6, 2.4, 0.03); k.ting(at + 0.9); k.bell(at + 0.9, N.Bb6, 2, 0.03); })], [0.5, (k, at) => k.bass(at, N.Bb1, 2.8, 0.2)]],
      bed: () => ({ wind: 0 }),
      update(tl, amb, fx) { St.logo.visible = true; St.rest(); fx.fade = 1 - on(tl); } });
  }

  FILM.seqs.splice(1, 0, ...OUT);      /* after the studio's card; the film follows */
}
