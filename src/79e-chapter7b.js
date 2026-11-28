/* ------------------------------------------------------------------ chapter 7, beat 35: round two.
   Sequences: evening (his pillar, Pip asleep against him, shoots all over the floor; up through the cloud, and on towards the violet star), hangar (what the star is: a row of empty armours, each bigger than the last;
   Grimhorn on smoking boots; the one that is too big for the picture; two eyes; the last card). */
LOOKS.starsUp = Object.assign({}, LOOKS.duskStar, { zen: [0.006, 0.01, 0.04], hor: [0.03, 0.036, 0.1], haze: [0.03, 0.03, 0.08], sunC: [0, 0, 0], stars: 1, starI: 3, li: 0.3, exp: 1.3, env: 'duskRing' });      /* above the cloud: night, and the violet star ahead */
LOOKS.starsBig = Object.assign({}, LOOKS.starsUp, { starI: 30 });
LOOKS.hangar = Object.assign({}, LOOKS.night, { zen: [0, 0, 0], hor: [0, 0, 0], haze: [0, 0, 0], sunC: [0, 0, 0], gnd: [0, 0, 0], disc: 0, li: 0, hs: 0x34285e, hg: 0x0c0a14, hi: 0.55, fc: 0x6a4cff, fi: 0.3, fd: [-0.5, 0.5, 0.6], fog: 0.011, stars: 0, starI: 0, bg: 0, exp: 1.35, tint: [0.95, 0.95, 1.1], vig: 0.5, env: 'night' });      /* inside the star: no sky, no sun; what is seen is seen by its own lights */

function buildChapter7b(ctx) {
  const { ring, PL, cast } = ctx, Mn = cast.manny, Pp = cast.pip, Gr = cast.grim, Im = cast.imp, E6 = ctx.c6end, C7 = ctx.c7, P5 = ctx.c5sit, SP = { fx: 'spirit' }, vd = voxDur, mv = C7.mv, band = C7.band;
  const dotsOn = (list, glow, uT) => { const d = dots(list, glow, uT); d.material.side = T.DoubleSide; return d; };

  /* ============ evening: the pillar ============ */
  { const at = P5.at, top = P5.top, FS = P5.FS, ySit = P5.ySit, AZF = azOf(FS[0], FS[2]), SD = STAR.clone().normalize(), rnd = rng(77);
    /* shoots, all over the floor (not where the armour lies, nor in the hole) */
    const N = 260, CAM0 = [-4.6, 0.3, 1.3], shoots = new T.InstancedMesh(C7.shootGeo, C7.leafM, N), mt = new M4(), q4 = new Q4(), e3 = new T.Euler(), s3 = new V3(), p3 = new V3(); shoots.castShadow = true;
    for (let i = 0; i < N; i++) { let x, z; if (i < 22) { const a = 1.3 + 5.5 * rnd(), l = (rnd() - 0.5) * (0.5 + 0.34 * a); x = CAM0[0] - 0.968 * a + 0.249 * l; z = CAM0[2] + 0.249 * a + 0.968 * l; }      /* (the first of them: in front of where the first picture is taken from) */
      else do { const r = 0.9 + 10.6 * Math.sqrt(rnd()), a = rnd() * TAU; x = r * Math.cos(a); z = r * Math.sin(a); } while ((x > 0.2 && x < 2.7 && Math.abs(z) < 1.4) || Math.hypot(x + 1.22, z - 0.12) < 0.3);
      const s = 1.4 + 1.9 * rnd() * rnd(); mt.compose(p3.set(x, 0, z), q4.setFromEuler(e3.set(0, rnd() * TAU, 0)), s3.set(s, s * (0.9 + 0.5 * rnd()), s)); shoots.setMatrixAt(i, mt); }
    const leaf = mesh(merge([blob(18, 6, (d, p) => { const rib = 1 + 0.3 * Math.cos(5 * Math.atan2(d.z, d.x)), rr = d.x * d.x + d.z * d.z; p.set(d.x * 0.085 * rib, d.y * 0.003 + 0.02 * rr * rr, d.z * 0.085 * rib); }), place(new T.TorusGeometry(0.017, 0.004, 5, 12), 0.05, 0.006, 0.03, PI / 2, 0, 0)]), new T.MeshStandardMaterial({ color: 0x4e9a3a, roughness: 0.72, side: T.DoubleSide }), true);
    { const q = top(-0.2, 0.2, 0.004); leaf.position.set(q[0], q[1], q[2]); leaf.rotation.set(0.12, 0.8, -0.1); }      /* the leaf the fig was in: empty, behind him */
    const fxG = C7.dress(shoots, leaf), cues = [], cue = (t, fn) => cues.push([t, fn]);
    const t14 = 5.2, t15 = t14 + vd('7.14') + 0.7, tLook = t15 + vd('7.15') + 0.5, tLift = tLook + 2.4, tCloud = tLift + 4.6, tStar = tCloud + 2.6, TT = tCloud + 6.4;
    /* Manny as he sat here in chapter 5, his left arm round Pip; and Pip, asleep against that side of him */
    const PIPS = top(-0.03, -0.36, 0.093), KM = [Object.assign({ t: 0 }, C7.H, REST, P5.M0, P5.SITK, P5.SASHP, { e: 'hold', tw0: 1, tw1: 1, tl: [-0.05, -0.14, 0.2], tlw: 0, cL: 0, cR: 0,
      hL: Wd(PIPS[0] - FS[0] * 0.02 - Math.sin(ySit) * 0.13, PIPS[1] + 0.2, PIPS[2] - FS[2] * 0.02 - Math.cos(ySit) * 0.13), eL: [-0.4, -0.2, -1], gL: 0.3, sL: 0.3, wL: [0, 0, 0], hd: [-0.32, 0.1, 0], brow: 0, lid: [0.3, 0.35], look: [0, 0] })], h = (tt, dur, o) => mv(KM, tt, dur, o);
    const HEAPHD = lookHd(P5.SITK.p, ySit, 1, [1.3, 0.4, 0], 0.1);
    h(t14 - 0.2, 0.5, { hd: [0.3, 0.7, 0.1], brow: -0.1 }); h(t15 - 0.25, 0.4, { hd: [0.22, 0.55, -0.1], brow: 0.6, lid: [0.2, 0.3] }); h(t15 + 0.75, 0.45, { hd: HEAPHD, brow: 0.35, hR: Sp('r', 0.2, 0.36, 0.42), eR: [-0.4, -0.6, 0.8], gR: 0.9 });      /* the band; "With what?"; and a thumb at what is left of it */
    h(tLook - 0.3, 0.6, { hd: [0.3, 0.7, 0.05], brow: 0.1, hR: P5.SITK.hR, eR: P5.SITK.eR, gR: 0.3 }); h(tLook + 0.6, 0.7, { hd: [0.5, 0.75, 0.25], brow: 0.5, lid: [0.5, 0.55] }); h(tLift - 0.5, 1.2, { hd: [-0.45, 0, 0], brow: -0.1, lid: [0.25, 0.3] });      /* Pip; and the star */
    KM.push({ t: TT + 0.5, e: 'io', brow: -0.1 });
    const KP = [Object.assign(sitEdge(0, 0.5, [PIPS[0], PIPS[1] - 0.093, PIPS[2]], ySit), { e: 'hold', show: 1, free: 2, p: PIPS, lean: -0.1, roll: 0.12, sp: [0.45, 0, 0], fL: Sp('r', 0.3, -0.22, -0.1), fR: Sp('r', 0.33, -0.2, 0.1), hL: Sp('r', 0.2, 0.04, -0.07), hR: Sp('r', 0.2, 0.04, 0.07),
      hd: [0.3, -0.2, 0.1], lid: [1, 0.6], brow: 0.3, jaw: 0.12, tl: [0.9, 0.5, 0.6], br: 1 })];      /* (she sits a hand's breadth from him and leans: her head, which is a quarter of a metre across, against his ribs and not in them) */
    for (let i = 0; i < 6; i++) KP.push({ t: 0.6 + i * 2.6, e: 'io', jaw: 0.1, sp: [0.45, 0, 0] }, { t: 1.9 + i * 2.6, e: 'io', jaw: 0.3, sp: [0.38, 0, 0] });
    KP.push({ t: tLook + 0.9, e: 'io', hd: [0.3, -0.2, 0.1] }, { t: tLook + 1.5, e: 'io', hd: [0.36, -0.3, 0.13], brow: 0.5 });
    const KG = [Object.assign({ t: 0, e: 'hold' }, E6.G, { glow: 0.1, charge: 0 })];
    for (let i = 0; i < 6; i++) cue(1.9 + i * 2.6, (k, a) => k.snore(a, 0.3));
    cue(0.6, (k, a) => { k.bell(a, 293.66, 6, 0.045); k.bell(a + 1.3, 369.99, 6, 0.04); k.bell(a + 2.6, 440, 6, 0.04); k.bass(a, 73.42, 9, 0.08); }); cue(t14 - 0.4, (k, a) => { k.shimmer(a); k.bell(a, 587.33, 4, 0.045); });
    for (const [d, f] of [[0, 293.66], [0.9, 369.99], [1.8, 440], [2.8, 587.33], [3.7, 739.99]]) cue(tLift + d, (k, a) => k.bell(a, f, 5, 0.055)); cue(tLift, (k, a) => k.bass(a, 146.83, 8, 0.1)); cue(tCloud - 0.6, (k, a) => k.whoosh(a, 1.2, true));
    cue(tCloud + 0.9, (k, a) => { k.shimmer(a); k.bell(a, 880, 6, 0.04); k.bell(a + 0.7, 1174.66, 6, 0.035); }); cue(tStar, (k, a) => { k.omen(a, 3.4); k.charge(a + 0.6, 3.0, 0.8); k.bass(a + 0.4, 55, 5, 0.16); }); cue(TT - 0.35, (k, a) => { k.sting(a); k.whoosh(a, 1.4); });
    const AZS = azOf(-SD.x, -SD.z), ELS = -Math.asin(SD.y) / DEG, CX = PILX * 0.6, CZ = PILZ * 0.6, UPT = (y) => [CX + SD.x * 100, y + SD.y * 100, CZ + SD.z * 100];      /* (the camera, y up over the Ring, looking at the star: its target is 100 m off along the way to it) */
    sequence({ id: 'evening', dur: TT, place: 'ring', look: 'duskRing', hard: true, cast: { manny: KM, pip: KP, grim: KG }, fxG,
      lookAt: (tl) => (tl < tCloud ? ['duskRing', 'duskStar', sstep(2, tLift + 2, tl)] : ['starsUp', 'starsBig', sstep(tStar, TT - 0.2, tl)]),
      cloudA: (tl) => (tl < tCloud ? 1 - 0.8 * sstep(1, t15, tl) * (1 - sstep(tLift + 0.4, tLift + 2.6, tl)) : 1),
      cam(shot) { const sh = [PILX, 1, PILZ, 9];
        shot([{ t: 0, tg: [PILX, 2.3, PILZ], az: 104.4, el: -13.4, d: 8.65, fov: 44, floor: 0.1, sh: [-7, 0.5, 2, 6] }, { t: t14 - 0.5, tg: [PILX, 2.4, PILZ], az: 103.4, el: -12.4, d: 7.9, fov: 44, floor: 0.1, e: 'io' }]);      /* across the floor, through what has come up in it: the two of them on his pillar, against the last of the sun */
        shot([{ t: t14 - 0.5, tg: at(0.2, -0.14, 2.6), az: AZF + 44, el: 1, d: 2.3, fr: 1, sh }, { t: tLift, tg: at(0.2, -0.14, 2.6), az: AZF + 38, el: 1, d: 2.05, e: 'lin' }]);      /* him, Pip under his arm, and the Ring behind them */
        shot([{ t: tLift, tg: [PILX, 2.7, PILZ], az: 48, el: 6, d: 6.5, fov: 40, fr: 1, sh }, { t: tLift + 1.3, tg: [PILX, 2.7, PILZ], az: 51, el: 16, d: 8, e: 'in' }, { t: tCloud, tg: [CX, 2.2, CZ], az: 72, el: 78, d: (CLOUD_Y - 2.2) / Math.sin(78 * DEG), e: 'io' }]);      /* up, into the cloud */
        shot([{ t: tCloud, tg: UPT(CLOUD_Y + 0.15), az: AZS, el: ELS, d: 100, fov: 40, fr: 1, floor: 1, sh }, { t: tStar, tg: UPT(CLOUD_Y + 22), az: AZS, el: ELS, d: 100, fov: 38, e: 'io' }, { t: TT, tg: UPT(CLOUD_Y + 60), az: AZS, el: ELS, d: 100, fov: 2.6, e: 'in' }]);      /* out of the top of it: the stars; and that one */
      },
      lines: [[t14, '7.14', SP], [t15, '7.15']],
      cues,
      bed: (tl) => ({ wind: 0.35 + 0.4 * sstep(tLift + 1.5, tCloud, tl) * (1 - sstep(tCloud + 0.5, tCloud + 2.5, tl)), drone: 0.6, air: 0.3 * sstep(tCloud, tStar, tl), sub: 0.5 * sstep(tStar, TT, tl) }),
      update(tl, amb, fx) { C7.setRing(1.5 * (1 - sstep(tLift, tCloud, tl)), amb); E6.heap(); band(1.3 * sstep(t14 - 0.5, t14, tl) * (1 - sstep(t14 + 1.2, t14 + 2.4, tl)));
        fx.fade = 1 - sstep(0.1, 1.8, tl); fx.flash = 1.15 * sstep(TT - 0.5, TT - 0.02, tl);
        C7.layOn(Mn, 'L', Pp, 'chest', [0, 0.03, -0.295], [0, -1, 0], [0, 0, -1], 1); },      /* (his left hand flat on the outside of her far arm, wherever her breathing has it: keyed, its fingers were in her chest) */
    });
  }

  /* ============ the hangar ============ */
  { const grp = PL.hangar, S = 28, GX = 128, ROW = [[1, 0], [1.6, 6], [2.5, 14], [4, 25], [6.3, 41]], FEET = 1.18, EYE = [0.151, 1.02 + FEET, 0.056], HELM = (FEET + 1.0) * S;      /* S: how many times life size the last one is · GX: where it stands · ROW: [size, where along the aisle] · EYE: an eye, in an armour's own measure */
    const floorM = new T.MeshStandardMaterial({ color: 0x17151f, roughness: 0.42, metalness: 0.55 }), lineM = new T.MeshStandardMaterial({ color: 0x0a0812, emissive: 0x7a48ff, emissiveIntensity: 1.6, roughness: 0.6 }), lampM = new T.MeshStandardMaterial({ color: 0x101018, emissive: 0xbfa8ff, emissiveIntensity: 5, roughness: 0.6 });
    const stbyM = new T.MeshStandardMaterial({ color: 0x1a0624, emissive: 0x9a2cff, emissiveIntensity: 0.7, roughness: 0.4 }), eyeM2 = new T.MeshStandardMaterial({ color: 0x1a0624, emissive: 0xa838ff, emissiveIntensity: 0, roughness: 0.4 });
    const floor = mesh(place(new T.PlaneGeometry(520, 220), 110, 0, 0, -PI / 2, 0, 0), floorM, false); floor.receiveShadow = false; grp.add(floor);
    const lines = [place(new T.BoxGeometry(520, 0.012, 0.09), 110, 0.006, 3.1), place(new T.BoxGeometry(520, 0.012, 0.09), 110, 0.006, -2.2)], lamps = [];
    for (let i = -3; i < 24; i++) { lines.push(place(new T.BoxGeometry(0.06, 0.012, 5.3), i * 8, 0.006, 0.45)); for (const z of [-16, 18]) lamps.push(place(new T.BoxGeometry(1.6, 0.12, 0.3), i * 12 - 6, 34, z)); }
    grp.add(mesh(merge(lines), lineM, false), mesh(merge(lamps), lampM, false));
    /* an armour with nobody in it: the giant's own plate, standing as it was made (the same shapes; nothing of it moves) */
    const parts = Gr.meshes.filter((m) => [Gr.mats.armM, Gr.mats.trimM, Gr.mats.hornM, Gr.mats.bodyM, Gr.mats.glowM, Gr.mats.fistM].includes(m.material));
    const armour = (s, x, z, ry, glow) => { const g = new T.Group(); for (const m of parts) { const lit = m.material === Gr.mats.glowM || m.material === Gr.mats.fistM, o = new T.Mesh(m.geometry, lit ? glow : m.material); o.castShadow = false; o.receiveShadow = false; g.add(o); }
      g.scale.setScalar(s); g.position.set(x, FEET * s, z); g.rotation.y = ry; grp.add(g); return g; };
    const pads = []; for (const [s, x] of ROW) { armour(s, x, -2.6 - 0.55 * s, -PI / 2, stbyM); pads.push(place(new T.TorusGeometry(0.95 * s, 0.03 + 0.012 * s, 6, 40), x, 0.02, -2.6 - 0.55 * s, PI / 2, 0, 0)); }
    grp.add(mesh(merge(pads), lineM, false)); armour(S, GX, 0, PI, eyeM2);
    /* the last card: the film's own letters, and five more */
    const LET = Object.assign({}, ctx.title.LET, { I: [[[0, 0], [0, 1], [0.21, 1], [0.21, 0]]], L: [[[0, 0], [0, 1], [0.21, 1], [0.21, 0.21], [0.6, 0.21], [0.6, 0]]], '.': [[[0, 0], [0, 0.21], [0.21, 0.21], [0.21, 0]]],
      U: [[[0, 1], [0.21, 1], [0.21, 0.3], [0.29, 0.21], [0.47, 0.21], [0.55, 0.3], [0.55, 1], [0.76, 1], [0.76, 0.22], [0.56, 0], [0.2, 0], [0, 0.22]]], W: [ctx.title.LET.M[0].map(([a, b]) => [a, 1 - b]).reverse()] });
    const LW = Object.assign({}, ctx.title.LW, { I: 0.21, L: 0.6, U: 0.76, W: 0.84, '.': 0.21, ' ': 0.42 }), CARD = [0, 900, 0], cardM = new T.MeshBasicMaterial({ color: new T.Color(2.1, 1.5, 0.72), fog: false }), card = new T.Group(); card.position.set(CARD[0], CARD[1], CARD[2]); grp.add(card);
    const word = (txt, sc, y) => { let w = -0.085; for (const ch of txt) w += LW[ch] + 0.085; let x = -w / 2; const gs = [];
      for (const ch of txt) { if (ch !== ' ') { const [outer, hole] = LET[ch], sh = new T.Shape(outer.map(([a, b]) => new V2(a, b))); if (hole) sh.holes.push(new T.Path(hole.map(([a, b]) => new V2(a, b)))); const g = new T.ShapeGeometry(sh), pa = g.attributes.position;
          for (let i = 0; i < pa.count; i++) pa.setX(i, pa.getX(i) + x + 0.17 * pa.getY(i)); gs.push(g); } x += LW[ch] + 0.085; }
      const o = new T.Mesh(merge(gs), cardM); o.scale.setScalar(sc); o.position.y = y; card.add(o); };
    word('MANTHER', 1.25, 0.2); word('WILL RETURN.', 0.62, -0.72);

    /* ---- Grimhorn: in over our heads, along the row, the boots giving out and catching again; to the last one, and up into it ---- */
    const uT = { value: 0 }, SPK = [], DST = [], cues = [], cue = (t, fn) => cues.push([t, fn]), fxG = new T.Group(); grp.add(fxG); fxG.visible = false;
    const impL = new T.PointLight(0xffa860, 0, 22, 2), rowL = new T.PointLight(0x9a70ff, 0, 160, 2), eyeL = new T.PointLight(0xb060ff, 0, 90, 2); fxG.add(impL, rowL, eyeL); (FILM.lit || (FILM.lit = [])).push({ g: fxG, things: [grp, Im.skin] });
    const tIn = 0.5, tRow = 3.2, tSput = 5.0, tBoots = 8.4, tUpI = 11.0, tTilt = 11.6, tTop = 16.2, tEyes = 17.0, t16 = tEyes + 0.7, tBlack = t16 + 3.2, tCard = tBlack + 1.3, TT = tCard + 6.2;
    /* where he is at t: along the aisle (x), how high, and to which side */
    const X0 = -22, XB = GX - 16, xAt = (t) => (t < tBoots ? lerp(X0, 62, sat((t - tIn) / (tBoots - tIn))) : lerp(62, XB, EASE.out(sat((t - tBoots) / (tUpI - tBoots)))));
    const dip = (t) => 0.5 * sstep(tSput, tSput + 0.28, t) * (1 - sstep(tSput + 0.42, tSput + 0.8, t)) + 0.3 * sstep(tSput + 1.5, tSput + 1.7, t) * (1 - sstep(tSput + 1.8, tSput + 2.1, t));
    const yAt = (t) => 2.3 + 0.12 * Math.sin(t * 2.3) + 0.05 * Math.sin(t * 7.1) - dip(t) + (t > tUpI ? 60 * Math.pow((t - tUpI) / 2.2, 2) : 0) + 1.6 * sstep(tBoots, tUpI, t), zAt = (t) => 0.45 + 0.1 * Math.sin(t * 1.7 + 1);
    const out = (t) => (t > tSput + 0.02 && t < tSput + 0.4) || (t > tSput + 1.5 && t < tSput + 1.76);      /* (his boots are out) */
    const FLY = { yaw: 0, lean: 0.5, roll: 0, sp: [0.2, 0, 0], fL: Sp('p', -0.1, -0.62, -0.07), fR: Sp('p', -0.1, -0.62, 0.07), fwL: 0, fwR: 0, fpL: 0.9, fpR: 0.9, hL: Sp('p', 0.02, 0.06, -0.3), hR: Sp('p', 0.02, 0.06, 0.3), eL: [-0.5, 0, -1], eR: [-0.5, 0, 1], gL: 1, gR: 1, hd: [-0.4, 0, 0], brow: -0.9, lid: [0.2, 0.35], tl: [0.2, 0.1, 0.2] };
    const KI = [Object.assign(stand(0, 0.15, [X0, 0, 0.45], 0), FLY, { e: 'hold', show: 1, free: 1, p: [X0, yAt(0), zAt(0)] })], ki = (tt, o) => KI.push(Object.assign({ e: 'io' }, o, { t: tt }));
    for (let t = 0.1; t < tUpI + 2.3; t += 0.1) ki(t, { e: 'lin', p: [xAt(t), yAt(t), zAt(t)], lean: t > tUpI - 0.4 ? lerp(0.5, 0, sat((t - tUpI + 0.4) / 0.5)) : 0.5 - 0.5 * dip(t) * 2, roll: 0.08 * Math.sin(t * 3.1) });
    ki(tUpI + 2.32, { show: 1 }); ki(tUpI + 2.34, { e: 'hold', show: 0 });
    mv(KI, tSput + 0.05, 0.14, { hL: [0.1, 0.5, -0.5], hR: [0.1, 0.5, 0.5], gL: 0.1, gR: 0.1, sL: 1, sR: 1, hd: [0.5, 0, 0], brow: 0.95, lid: [0, 0.05], jaw: 0.7 }); mv(KI, tSput + 0.5, 0.3, { hL: FLY.hL, hR: FLY.hR, gL: 1, gR: 1, sL: 0.1, sR: 0.1, hd: [0.3, 0.2, 0], brow: -0.6, jaw: 0 });      /* out they go: and he looks at them */
    mv(KI, tSput + 1.1, 0.3, { hd: [-0.4, 0, 0], brow: -0.9, lid: [0.2, 0.35] }); mv(KI, tBoots - 0.3, 0.5, { hd: [-0.7, 0, 0], brow: 0.3, lid: [0.1, 0.2] }); mv(KI, tUpI - 0.5, 0.4, { hd: [-0.9, 0, 0], hL: [0.05, 0.6, -0.2], hR: [0.05, 0.6, 0.2], brow: -0.8 });      /* there it is; and up */
    { const FIRE = [9, 4.2, 1.4], VIO = [5.5, 2.2, 11], SMK = [0.42, 0.4, 0.5];
      for (let t = 0.05; t < tUpI + 2.2; t += 0.05) { const P = [xAt(t), yAt(t) - 0.11, zAt(t)]; if (!out(t)) SPK.push({ t, dt: 0.05, at: P, n: 4, dir: [-0.5, -1, 0], cone: 0.45, v: [0.6, 2.4], life: [0.15, 0.45], size: [0.03, 0.006], g: 2, drag: 1.4, col: (Math.round(t * 20) % 4) ? FIRE : VIO, a: 1, jit: 0.02 });
        if (Math.round(t * 20) % 2 === 0) DST.push({ t, dt: 0.1, at: P, n: out(t) ? 6 : 2, dir: [-0.3, 0.4, 0], cone: 0.8, v: [0.1, 0.6], life: [1.3, 2.8], size: [0.05, out(t) ? 0.75 : 0.5], g: -0.12, drag: 1.6, col: out(t) ? [0.16, 0.15, 0.2] : SMK, a: out(t) ? 0.5 : 0.24, jit: 0.04, jy: 1 }); } }
    fxG.add(dotsOn(SPK, true, uT), dotsOn(DST, false, uT));
    cue(0.05, (k, a) => { k.whoosh(a, 1.2, true); k.bass(a, 41.2, 9, 0.2); }); cue(tIn, (k, a) => k.fire(a, tSput - tIn, 0.9)); cue(tSput, (k, a) => { k.squeak(a, 0.5, 0.9); k.knock(a + 0.02, 0.5); }); cue(tSput + 0.42, (k, a) => { k.burst(a); k.fire(a, 1.05, 0.9); });
    cue(tSput + 1.5, (k, a) => k.knock(a, 0.5)); cue(tSput + 1.78, (k, a) => { k.burst(a); k.fire(a, tUpI - tSput - 1.3, 0.9); }); ROW.forEach(([s, x], i) => cue(tIn + (x - X0) / (62 - X0) * (tBoots - tIn) - 0.15, (k, a) => k.whoosh(a, 0.35 + 0.12 * i, true)));
    cue(tBoots - 0.2, (k, a) => { k.omen(a, 3.2); k.bass(a + 0.3, 55, 6, 0.2); }); cue(tUpI, (k, a) => { k.fire(a, 1.6, 1.2); k.whoosh(a + 0.1, 0.9); }); cue(tTilt, (k, a) => { k.charge(a, tEyes - tTilt, 0.8); k.bass(a, 36.71, 8, 0.22); });
    cue(tEyes, (k, a) => { k.slam(a); k.sting(a + 0.03); k.bass(a, 27.5, 7, 0.34); k.bell(a + 0.1, 146.83, 5, 0.06); }); cue(tBlack, (k, a) => k.drum(a, 1)); cue(tCard, (k, a) => { for (const [d, f] of [[0, 293.66], [0.12, 440], [0.24, 587.33], [0.36, 739.99], [0.6, 880]]) k.mar(a + d, f, 0.12); k.bass(a, 73.42, 5, 0.22); k.bell(a + 0.4, 1174.66, 5, 0.05); });
    const _p = new V3(), HY = (FEET + 1.0) * S;
    sequence({ id: 'hangar', dur: TT, place: 'hangar', look: 'hangar', hard: true, cast: { imp: KI }, fxG, uT,
      cam(shot) {
        shot([{ t: 0, tg: [15, 6.4, -5], az: -8, el: 1, d: 47, fov: 42 }, { t: tRow, tg: [19, 6.4, -5], az: -3, el: 1, d: 44, fov: 42, e: 'lin' }]);      /* a floor with no walls to it, and a row of them: each bigger than the last. Something small, on fire, comes in over our heads */
        shot([{ t: tRow, on: 'imp', bone: 'chest', oy: 0, fw: 1, tg: [0, 2.3, 0.45], az: 28, el: 2, d: 1.05 }, { t: tSput + 1.3, tg: [0, 2.3, 0.45], az: 16, el: 0, d: 0.85, e: 'lin' }, { t: tBoots, tg: [0, 2.3, 0.45], az: 30, el: -4, d: 1.25, e: 'lin' }]);      /* with him, the row going by behind him */
        shot([{ t: tBoots, on: 'imp', bone: 'chest', oy: 1.3, fw: 1, tg: [62, 5, 0.45], az: -90, el: 3, d: 3.4, fov: 46 }, { t: tUpI, tg: [XB, 6, 0.45], az: -90, el: -5, d: 6.5, fov: 46, e: 'lin' }, { t: tTilt, tg: [XB, 9, 0.45], az: -90, el: -9, d: 7.5, fov: 46, e: 'lin' }]);      /* from behind him: two boots, and nothing else fits */
        shot([{ t: tTilt, tg: [GX - 5, 8, 0], az: -90, el: -12, d: 34, fov: 46 }, { t: tTop, tg: [GX - 2, HY + 1, 0], az: -90, el: -9, d: 30, fov: 40, e: 'io' }, { t: tBlack + 0.1, tg: [GX - 2, HY + 1, 0], az: -90, el: -9, d: 27, fov: 40, e: 'lin' }]);      /* up; and up */
        shot([{ t: tBlack + 0.1, tg: [CARD[0], CARD[1] + 0.36, CARD[2]], az: 0, el: 0, d: 9.6, fov: 34 }, { t: TT, tg: [CARD[0], CARD[1] + 0.36, CARD[2]], az: 0, el: 0, d: 8.7, fov: 34, e: 'lin' }]);
      },
      lines: [[t16, '7.16']],
      cues,
      bed: (tl) => ({ wind: 0, air: 0.5 * (1 - sstep(tBlack - 0.1, tBlack, tl)), drone: 0.5 * (1 - sstep(tBlack - 0.1, tBlack, tl)), sub: (0.4 + 0.5 * sstep(tTilt, tEyes, tl)) * (1 - sstep(tBlack - 0.1, tBlack, tl)) }),
      update(tl, amb, fx, camera) { uT.value = tl; Im.cape(0.75, 1.75 + 0.12 * Math.sin(tl * 9));      /* (his cape, out behind him) */
        Im.b.pelvis.getWorldPosition(impL.position).multiplyScalar(Im.k); impL.position.y -= 0.5; impL.intensity = tl < tUpI + 2.3 ? (out(tl) ? 1 : 15 + 4 * Math.sin(tl * 31)) * (0.6 + 0.4 * sstep(0, 1, tl)) : 0;
        if (tl < tRow) { rowL.position.set(18, 20, 16); rowL.intensity = 14000; } else if (tl < tTilt) { rowL.position.set(xAt(tl) + 4, 14, 8); rowL.intensity = lerp(2600, 800, sstep(tBoots, tUpI, tl)); } else { rowL.position.set(GX - 24, lerp(14, HY + 4, sstep(tTilt, tTop, tl)), 5); rowL.intensity = lerp(1700, 5200, sstep(tTilt, tTop, tl)); }
        const ey = sstep(tEyes, tEyes + 0.12, tl) * (1 - 0.25 * sstep(tEyes + 0.15, tEyes + 0.6, tl)) * (0.94 + 0.06 * Math.sin(tl * 23)); eyeM2.emissiveIntensity = 0.02 + 13 * ey; eyeL.position.set(GX - 16, HY + 0.6, 0); eyeL.intensity = 1100 * ey;
        fx.flash = Math.max(1.15 * (1 - sstep(0.02, 0.9, tl)), 0.2 * pulse(tl, tEyes, 0.4)); fx.fade = tl < tBlack ? 0 : tl < tCard ? 1 : Math.max(1 - sstep(tCard, tCard + 0.9, tl), sstep(TT - 1.6, TT - 0.1, tl)); },
    });
  }
}
