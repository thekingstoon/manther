/* ------------------------------------------------------------------ the cast */
function buildCast() {
  const leafM = new T.MeshStandardMaterial({ color: 0x4f9a3a, roughness: 0.7, side: T.DoubleSide });
  const manny = buildMonkey({ name: 'manny', k: 1, panther: {}, tail: 0.68, sash: true, wraps: true, band: true, pack: {}, wear: [0, 0, 0], eye: TX.eyeB, glow: 0.1,
    col: { fur: 0x7c4b27, sheen: 0xd9b189, skin: 0x4a3328, face: 0xd9b28c, muzzle: 0xe9cfb0, ear: 0xc89a82, lid: 0xb38d6c } });
  const pip = buildMonkey({ name: 'pip', k: 0.5, head: 1.6, tail: 0.8, eye: TX.eyeB, phase: 1, tuft: 1,
    col: { fur: 0xd6c096, sheen: 0xf6e8c8, skin: 0x6c4c3c, face: 0xf3d8bc, muzzle: 0xf9e8d2, ear: 0xe8b6a6, lid: 0xdab69c },
    extra: (R, mats, { skull }) => R.rigid(skull, leafM, place(ball(0.003, 0.058, 0.03, 10, 8), -0.022, 0.176, 0.104, 0.5, 0.2, 0.35)) });   // the leaf behind her ear
  // the troop. Grown-ups have made their Leap and wear the arm wraps
  const nana = buildMonkey({ name: 'nana', k: 0.9, head: 1.28, tail: 0.75, wraps: true, eye: TX.eyeB, phase: 2, lid: 0.34,
    col: { fur: 0x625d5e, sheen: 0xb5b0ae, skin: 0x4c3b35, face: 0xc4a48e, muzzle: 0xdccab8, ear: 0xa98a7c, lid: 0xa08474 } });
  const brak = buildMonkey({ name: 'brak', k: 1.2, head: 1.02, tail: 0.9, wraps: true, eye: TX.eyeB, phase: 3,
    col: { fur: 0x64422e, sheen: 0xc0916c, skin: 0x2e211c, face: 0xa98263, muzzle: 0xc7a384, ear: 0x8d6654, lid: 0x86654d } });
  const troop = {}; [[1.0, 0x6a4a30, 0xc9a37c, 1], [0.94, 0x9a7a52, 0xe8cfa6, 1], [1.06, 0x54382a, 0xb48a68, 1], [0.72, 0xb39468, 0xf0dcb4, 0], [0.98, 0x7b5b40, 0xd4b088, 1], [0.6, 0x8d6c48, 0xe2c8a0, 0]].forEach(([k, fur, sheen, wraps], i) => {
    troop['t' + (i + 1)] = buildMonkey({ name: 't' + (i + 1), k, head: wraps ? 1.15 : 1.45, tail: 0.75, wraps: !!wraps, eye: TX.eyeB, phase: 4 + i, col: { fur, sheen, skin: 0x4a3328, face: 0xd2ac88, muzzle: 0xe6cdb0, ear: 0xc09680, lid: 0xae8a6c } }); });
  const grim = buildGrim(); manny.ext.Vp = { rig: grim, bone: grim.b.pelvis }; manny.ext.Vc = { rig: grim, bone: grim.b.chest }; manny.ext.Vh = { rig: grim, bone: grim.b.head }; grim.ext.Hr = { rig: manny, bone: manny.root }; manny.ext.Vf = { rig: grim, bone: grim.b.foreR }; manny.ext.Vk = { rig: grim, bone: grim.b.handL };      /* chapter 6: a fist on the giant's helm is a point in the frame of his head (Sp('Vh', ...)); the giant's blow, a point in Manny's own frame (Sp('Hr', ...)) */
  manny.carry = { rig: grim, bone: 'chest' }; manny.carrySeq = true;      /* chapter 6: on the giant's shoulders he is carried by the giant's chest (ride: 1, rp); only where a sequence keys `ride` is he posed after the giant */
  const hornI = new T.MeshStandardMaterial({ color: 0x1c1420, roughness: 0.4 }), capeI = new T.MeshStandardMaterial({ color: 0x3a1650, roughness: 0.9, side: T.DoubleSide });
  const imp = buildMonkey({ name: 'imp', k: 0.15, head: 1.75, tail: 0.3, eye: TX.eyeB, phase: 5, col: { fur: 0x7446b0, sheen: 0xd2b4ff, skin: 0x3c2458, face: 0xc39cec, muzzle: 0xe2d0f8, ear: 0xa07ad0, lid: 0x9068c0 },      /* Grimhorn himself: what was inside the armour. The size of a mango; horns; a very small torn cape */
    extra: (R, mats, { skull }) => { for (const s of [-1, 1]) R.rigid(skull, hornI, sweep(curve([[-0.01, 0.2, s * 0.06], [-0.03, 0.26, s * 0.12], [0.0, 0.33, s * 0.15], [0.05, 0.38, s * 0.13]], 12), (u) => lerp(0.024, 0.003, u), 8));
      const g = new T.PlaneGeometry(0.26, 0.28, 4, 2).rotateY(PI / 2), p = g.attributes.position;      /* the cape: from his shoulders to above his hips, standing off his back at the bottom (it hung to his tail, through his hips) */
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, -0.118 - 0.38 * (0.14 - y)); if (y < -0.13) p.setY(i, y + (i % 2 ? 0.07 : 0)); } g.computeVertexNormals(); R.rigid('chest', capeI, g); } });
  /* His cape can be taken hold of. imp.cape(w, b): w 0: as it hangs (its own shape) .. 1: gathered to a point CAPE_R from the collar, the cloth between drawn tight; b: which way that point is from the collar, in his chest:
     0 straight up his back, PI/2 straight out behind him, 2.78 down his back where the hem hangs. imp.capeAt(b, out): that point, in his chest's frame. Whoever holds it calls cape() every frame; a frame that does not is given the cape as it hangs. */
  { const cm = imp.meshes.find((m) => m.material === capeI), pa = cm.geometry.attributes.position, inv = imp.skel.boneInverses[imp.I('chest')], bind = inv.clone().invert(), base = [], v = new V3(), CAPE_R = 0.27, CAPE_L = 0.2995;
    for (let i = 0; i < pa.count; i++) base.push(new V3().fromBufferAttribute(pa, i).applyMatrix4(inv)); let on = false;
    imp.capeAt = (b, out) => out.set(-0.118 - CAPE_R * Math.sin(b), 0.14 + CAPE_R * Math.cos(b), 0);
    imp.cape = (w, b = 2.78) => { if (w <= 0 && !on) return; on = w > 0; const sb = Math.sin(b), cb = Math.cos(b);
      for (let i = 0; i < pa.count; i++) { const B = base[i]; if (w <= 0) v.copy(B); else { const u = sat((0.14 - B.y) / 0.28), d = u * CAPE_L, g = sat(d / CAPE_R), nz = d > CAPE_R ? 0.3 : 1 - 0.92 * g * g * (3 - 2 * g);      /* (past the point: the torn end of it, standing on beyond the claws) */
          v.set(-0.118 - d * sb, 0.14 + d * cb, B.z * nz).lerp(B, 1 - w); } v.applyMatrix4(bind); pa.setXYZ(i, v.x, v.y, v.z); }
      pa.needsUpdate = true; cm.geometry.computeVertexNormals(); };
    const trunk0 = imp.trunk; imp.trunk = function (...a) { imp.cape(0); return trunk0.apply(this, a); }; }
  pip.carry = { rig: manny, bone: 'pack' }; pip.ext.mc = { rig: manny, bone: manny.b.chest };
  manny.ext.kn = nana.ext.mk = { rig: manny, bone: manny.b.sashA }; manny.ext.nL = { rig: nana, bone: nana.b.handL }; manny.ext.nR = { rig: nana, bone: nana.b.handR }; manny.ext.aL = { rig: manny, bone: manny.b.armL }; manny.ext.pL = { rig: pip, bone: pip.b.handL };      // the ends of his sash can be in her hands: tp0: Sp('nL', x, y, z) is a point in the frame of her left hand       // she can ride in his bag (ride: 1, rp), and put her hands on him: Sp('mc', x, y, z) is a point in the frame of his chest
  return Object.assign({ manny, pip, nana, brak }, troop, { grim, imp });
}

/* ------------------------------------------------------------------ the film so far: the opening. ctx: { cast, ring, oasis, shrine, title, PL: place groups, W: world } */
function buildFilm(ctx) {
  const { ring, oasis, shrine, title, PL } = ctx, HP = PI / 2;

  studioIdent(ctx);      /* before anything: the studio's card (69-studio.js) */

  /* ============ beat 1: night over the desert; down to the Ring; into the crack ============ */
  sequence({ id: 'night', chapter: 'Opening', chapterN: 0, dur: 11.6, place: 'ring', look: 'night',
    cam(shot) {
      shot([{ t: 0, tg: [0, 64, 0], az: 20, el: -38, d: 70, fr: 1, sh: [0, 1, 0, 16] }, { t: 2.4, tg: [0, 61, 0], az: 19.4, el: -36.8, d: 69, e: 'in' }, { t: 9.4, tg: [0, 3.2, 0], az: 9, el: 8.5, d: 35, e: 'out' }]);
      shot([{ t: 9.4, tg: [HOLE[0] + 0.3, 0.3, HOLE[1]], az: 58, el: 16, d: 7.5, fr: 1, sh: [HOLE[0], 1, HOLE[1], 9] }, { t: 11.6, tg: [HOLE[0], 0.02, HOLE[1]], az: 50, el: 62, d: 1.5, e: 'in' }]);
    },
    lines: [[4.25, '0.01', { fx: 'spirit' }]],
    bed: () => ({ wind: 0.5, drone: 1 }),
    cues: [[0.5, (k, at) => k.bell(at, 440, 3.2, 0.07)], [1.7, (k, at) => k.bell(at, 587.33, 3.2, 0.07)], [2.9, (k, at) => k.bell(at, 698.46, 4.2, 0.075)], [8.3, (k, at) => k.bell(at, 659.26, 3.0, 0.06)], [9.5, (k, at) => k.bell(at, 587.33, 3.5, 0.06)], [9.6, (k, at) => k.whoosh(at, 1.6, true)]],
    update(tl, amb, fx) { fx.fade = sstep(10.6, 11.5, tl); ring.crack.visible = true; },
  });

  /* ============ beat 1, in the dark: the band, and her eyes ============ */
  sequence({ id: 'dark', dur: 6.95, place: 'shrine', look: 'shrine',
    cam(shot) { shot([{ t: 0, tg: [-0.75, 1.2, 0.26], az: 66, el: 2, d: 4.9, floor: 0.6, sh: [-1.5, 1, 0, 5] }, { t: 2.0, tg: [-0.8, 1.22, 0.25], az: 67.5, el: 1.8, d: 4.7, e: 'lin' }, { t: 6.95, tg: [-1.45, 1.6, 0.14], az: 74, el: 0, d: 3.5, e: 'io' }]); },
    lines: [[2.5, '0.02', { fx: 'spirit' }]],
    bed: () => ({ wind: 0.08, drone: 0.6, sub: 1 }),
    cues: [[1.5, (k, at) => k.shimmer(at)]],
    update(tl, amb, fx) { shrine.home(); fx.fade = 1 - sstep(0.1, 1.3, tl); const open = EASE.out(sat((tl - 1.6) / 0.6)); shrine.set(open, 0.2 + 0.2 * sstep(0, 2, tl) + 0.9 * G.onyx, 0.9, amb, open * (0.55 + 0.75 * G.onyx)); },
  });

  /* ============ beat 2: graceful ============ */
  { const X = FALLX, GX = 3.05, GZ = 0.3, GY = 0.138, K = [];                                                    // GX, GZ: where he ends up
    const BB = BR.map((b, i) => ({ y: b.y, z: [0.25, 0.15, 0.3][i], r: b.r + 0.012 })), B = BB.map((b) => b.y + b.r);   // each branch where he meets it; B: its top
    const T1 = 1.5, T2 = 2.3, T3 = 3.1, TG = 4.0, TT = [T1, T2, T3, TG], Y0 = 13.4, HOLD = 0.06, RC = 0.3;       // the three branches, and the ground; how long he lies on a branch, and how long he takes to slide off it
    const TLF = TG + 2.1, TP = TG + 2.4, TM = TG + 6.2, TR = TG + 8.45, DUR2 = TG + 9.1;   // the leaf lands; her shot; his line; the claws; the end of the sequence
    const LIE = 3.5 * PI - 0.085;                                                      // the lean of a body flat on its back, after turning over forwards three and a half times
    /* He turns over forwards all the way down, lying across each branch as he meets it (he faces the camera's side; the branch runs away to his left and right).
       At each one he flops onto the top, slides off round the near side with it against his belly (or his back) for a quarter of a turn, and drops from there, turning the next quarter in the air.
       So nothing of him ever has to pass through the wood. The path of his hips and the turn of his body are written out fifty times a second so that the slide follows the branch exactly. */
    const rho = (i) => BB[i].r + (i === 1 ? 0.142 : 0.106), top = (i) => [X + 0.03 * i, BB[i].y + rho(i), BB[i].z];
    const root = (t) => {
      if (t <= T1) { const u = t / T1, a = top(0); return { p: [lerp(X - 0.12, a[0], u), lerp(Y0, a[1], 0.35 * u + 0.65 * u * u), a[2]], lean: lerp(-0.5, HP, u * u * (3 - 2 * u)), yaw: -HP }; }
      for (let i = 0; i < 3; i++) { if (t > TT[i + 1]) continue;
        const a = top(i), L0 = HP + i * PI, r = rho(i), tc = TT[i] + HOLD;
        if (t <= tc + RC) { const ph = HP * Math.pow(sat((t - tc) / RC), 1.7); return { p: [a[0], BB[i].y + r * Math.cos(ph), a[2] + r * Math.sin(ph)], lean: L0 + ph, yaw: -HP }; }
        const u = (t - tc - RC) / (TT[i + 1] - tc - RC), e = i < 2 ? top(i + 1) : [GX, GY, GZ], sm = u * u * (3 - 2 * u);
        return { p: [lerp(a[0], e[0], u), lerp(BB[i].y, e[1], 0.5 * u + 0.5 * u * u), lerp(a[2] + r, e[2], u * u)], lean: L0 + HP + (i < 2 ? HP : LIE - 3 * PI) * sm, yaw: i < 2 ? -HP : -HP * (1 - sm) };
      }
      return { p: [GX, GY, GZ], lean: LIE, yaw: 0 };
    };
    for (let i = 0, n = Math.round(TG * 50); i <= n; i++) { const t = TG * i / n; K.push(Object.assign({ t, e: 'lin' }, root(t))); }
    K.push({ t: TG + 0.13, e: 'out', p: [GX, GY + 0.13, GZ] }, { t: TG + 0.3, e: 'in', p: [GX, GY, GZ] });        // he bounces, once
    // everything else is written in his own frame (hands from the chest, feet from the hips), because he is turning over all the way down
    const P = (t, e, o) => K.push(Object.assign({ t, e }, o)), ft = (x, y, z) => ({ fL: Sp('p', x, y, -z), fR: Sp('p', x, y, z) });
    const air = (j) => ({ hL: [0.22 + 0.2 * (j % 2), 0.2 - 0.34 * (j % 2), -0.5], hR: [0.42 - 0.2 * (j % 2), -0.14 + 0.34 * (j % 2), 0.5], fL: Sp('p', 0.12 + 0.28 * (j % 2), -0.5, -0.17), fR: Sp('p', 0.4 - 0.28 * (j % 2), -0.5, 0.17), jaw: 0.4, brow: -0.7, lid: [0, 0], hd: [-0.2, 0, 0], sp: [0.1, 0, 0] });
    const EB = { eL: [0.2, 0.3, -1], eR: [0.2, 0.3, 1] }, EK = { eL: [-0.3, -0.2, -1], eR: [-0.3, -0.2, 1] };            // elbows out to the sides (along the branch), not into it
    const POSE = [                                                                    // on a branch, then sliding off it: belly first, back first, belly first
      [{ sp: [0.8, 0, 0], hd: [0.35, 0, 0], hL: [0.3, 0.42, -0.26], hR: [0.3, 0.42, 0.26], ...EB, ...ft(-0.14, -0.58, 0.14), jaw: 0.75, brow: -0.2, lid: [1, 0.6] }, { sp: [0.45, 0, 0], hd: [0.1, 0, 0], hL: [0.25, 0.5, -0.3], hR: [0.25, 0.5, 0.3], ...EB, ...ft(0, -0.6, 0.16), jaw: 0.5, brow: -0.6, lid: [0.1, 0.1] }],
      [{ sp: [-0.6, 0, 0], hd: [-0.45, 0, 0], hL: [-0.02, 0.42, -0.45], hR: [-0.02, 0.42, 0.45], ...EK, ...ft(0.12, -0.52, 0.26), jaw: 0.8, brow: -0.2, lid: [1, 0.6] }, { sp: [-0.3, 0, 0], hd: [0.1, 0, 0], hL: [0.3, 0.3, -0.5], hR: [0.3, 0.3, 0.5], ...EK, ...ft(0.25, -0.5, 0.2), jaw: 0.5, brow: -0.6, lid: [0.1, 0.1] }]];
    P(0, 'lin', { br: 1, roll: 0, fwL: 0, fwR: 0, fpL: 0.5, fpR: 0.5, kL: [1, 0.1, -0.3], kR: [1, 0.1, 0.3], look: [0, 0], tl: [0.2, 0.12, 0.6], gL: 0, gR: 0, sL: 1, sR: 1, eL: [-0.7, -0.45, -0.55], eR: [-0.7, -0.45, 0.55] });
    for (let j = 0; j <= 10; j++) { const u = j / 10; P(u * (T1 - 0.26), 'io', Object.assign(air(j), { sp: [-0.3 + 0.4 * u, 0, 0.2 * Math.sin(u * 7)], hd: [-0.5 + 0.3 * u, 0, 0], jaw: 0.75 })); }
    // leaving a branch (the side of him that was on it is still turned to it, so arms and legs stay away from that side), and just before the next thing he lands on
    const LEAVE = [{ sp: [0.25, 0, 0], hd: [-0.3, 0, 0], hL: [0.16, 0.5, -0.42], hR: [0.16, 0.5, 0.42], ...EB, ...ft(-0.06, -0.6, 0.2), fpL: 1.1, fpR: 1.1, jaw: 0.45, brow: -0.7, lid: [0, 0] },
      { sp: [-0.1, 0, 0], hd: [0.1, 0, 0], hL: [0.36, 0.26, -0.46], hR: [0.36, 0.26, 0.46], ...EK, ...ft(0.24, -0.5, 0.2), fpL: 0.5, fpR: 0.5, jaw: 0.45, brow: -0.7, lid: [0, 0] }];
    const ARRIVE = [{ sp: [0.3, 0, 0], hd: [0.2, 0, 0], hL: [0.3, 0.42, -0.32], hR: [0.3, 0.42, 0.32], ...EB, ...ft(-0.12, -0.57, 0.15), fpL: 0.5, fpR: 0.5, jaw: 0.5, brow: -0.6, lid: [0.3, 0.2] },
      { sp: [-0.3, 0, 0], hd: [-0.2, 0, 0], hL: [0.1, 0.42, -0.5], hR: [0.1, 0.42, 0.5], ...EK, ...ft(0.14, -0.53, 0.25), fpL: 0.5, fpR: 0.5, jaw: 0.5, brow: -0.6, lid: [0.3, 0.2] }];
    for (let i = 0; i < 3; i++) { const t = TT[i], q = POSE[i % 2], tn = TT[i + 1];
      P(t - 0.1, 'io', ARRIVE[i % 2]); P(t + 0.015, 'out', q[0]); P(t + HOLD + RC * 0.55, 'io', q[1]); P(t + HOLD + RC + 0.12, 'io', LEAVE[i % 2]); }
    const flat = (t, o) => Object.assign({ t, sp: [0, 0, 0], hd: [0.3, 0, 0], hL: [-0.06, 0.16, -0.88], hR: [-0.06, 0.16, 0.88], eL: [0.5, -0.5, -0.3], eR: [0.5, -0.5, 0.3], ...ft(-0.03, -0.6, 0.27), fpL: -0.5, fpR: -0.5, gL: 0.2, gR: 0.2, sL: 0.6, sR: 0.6, tl: [-1.45, 0.02, 0.05], br: 0.2 }, o);
    K.push(flat(TG - 0.12, { e: 'io', jaw: 0.6, brow: -0.7, lid: [0, 0], hd: [0.5, 0, 0], sp: [0.2, 0, 0] }), flat(TG, { e: 'lin', jaw: 0.8, brow: -0.3, lid: [1, 0.6], sp: [0.06, 0, 0], hd: [0.5, 0, 0] }), flat(TG + 0.13, { e: 'out', hL: [0.1, 0.16, -0.8], hR: [0.1, 0.16, 0.8], ...ft(0.12, -0.58, 0.26), jaw: 0.5, lid: [1, 0.6] }),
      flat(TG + 0.3, { e: 'in', jaw: 0.25, lid: [1, 0.4], brow: 0 }), flat(TG + 1.5, { e: 'io', jaw: 0.1, lid: [1, 0.2], brow: 0 }),
      // he comes round; the leaf lands; he hears her; he answers
      flat(TG + 1.8, { e: 'io', jaw: 0.05, lid: [0.55, 0.1], brow: -0.15, look: [0, 0] }), flat(TLF + 0.1, { e: 'out', lid: [1, 0.3], jaw: 0.05, brow: 0.1 }), flat(TP + 0.6, { e: 'io', lid: [0.5, 0.1], brow: -0.1, look: [0, -0.25] }),
      flat(TM - 0.4, { e: 'io', lid: [0.35, 0.1], brow: 0.15, look: [0, -0.25] }), flat(TM - 0.1, { e: 'io', lid: [0.3, 0.05], brow: -0.2, look: [0, -0.2] }),
      flat(TM + 0.25, { e: 'out', hR: [0.5, 0.06, 0.2], eR: [0.3, -0.6, 0.6], gR: 0.75, lid: [0.2, 0], brow: -0.35, look: [0, -0.2] }), flat(TM + 1.2, { e: 'io', hR: [0.48, 0.08, 0.22], eR: [0.3, -0.6, 0.6], gR: 0.75, lid: [0.2, 0], brow: -0.3, look: [0, -0.2] }),
      flat(TM + 1.7, { e: 'in', gR: 0.2, lid: [0.6, 0.1], brow: 0 }), flat(DUR2 + 0.2, { e: 'io', lid: [0.6, 0.1], brow: 0 }));
    // Pip, on the lowest branch, watching him go by
    const PX = 1.32, PY = 3.556 + 0.244 + 0.125, sit = (t, o) => Object.assign({ t, e: 'io', p: [PX, PY, 0.25], yaw: -HP, lean: 0.45, sp: [0.3, 0, 0], fL: Sp('r', 0.1, -0.25, -0.12), fR: Sp('r', 0.1, -0.25, 0.12), hL: Sp('r', 0.3, -0.33, -0.1), hR: Sp('r', 0.3, -0.33, 0.1), gL: 0.4, gR: 0.4, tl: [-1.25, 0.05, 0.3], brow: 0.05, lid: [0.2, 0.1], jaw: 0 }, o);
    const KP = [sit(0, { e: 'hold', hd: [-0.75, 0.55, 0], look: [0.2, 0.3] }), sit(T1 - 0.2, { hd: [-0.7, 0.6, 0], look: [0.2, 0.3] }), sit(T2, { e: 'lin', hd: [-0.35, 0.8, 0], look: [0.25, 0.1] }), sit(T3, { e: 'lin', hd: [0.1, 0.95, 0], look: [0.3, 0] }),
      sit(TG + 0.1, { e: 'out', hd: [0.7, 0.95, 0.12], look: [0.3, -0.3] }), sit(TP - 0.1, { hd: [0.72, 0.95, 0.14], look: [0.3, -0.3] }), sit(TP + 0.3, { hd: [0.42, 0.85, 0.2], sp: [0.36, 0, 0], brow: 0.08, lid: [0.5, 0.2], look: [0.2, -0.2] }),
      sit(TP + 1.7, { hd: [0.46, 0.88, 0.1], sp: [0.38, 0, 0], brow: 0.08, lid: [0.5, 0.2], look: [0.2, -0.2] }), sit(TP + 2.1, { hd: [0.4, 0.85, -0.16], sp: [0.38, 0, 0], brow: 0.14, lid: [0.55, 0.2], look: [0.2, -0.2] }), sit(DUR2 + 0.2, { hd: [0.44, 0.88, 0.05], sp: [0.36, 0, 0], brow: 0.08, lid: [0.42, 0.2], look: [0.2, -0.2] })];
    // the leaf that comes down after him and lands on his face; when he speaks it goes
    const face = [GX - 0.68, 0.258, GZ], leafG = (() => { const sh = new T.Shape(); sh.moveTo(0, -0.1); sh.quadraticCurveTo(0.075, -0.02, 0, 0.11); sh.quadraticCurveTo(-0.075, -0.02, 0, -0.1); return new T.ShapeGeometry(sh, 8); })();
    const leaf = new T.Mesh(leafG, new T.MeshStandardMaterial({ color: 0x5aa23c, roughness: 0.7, side: T.DoubleSide })); leaf.castShadow = true; leaf.rotation.order = 'YXZ';      // laid flat, then turned about the upright
    const uT = { value: 0 }, fxG = new T.Group(), LC = [0.2, 0.42, 0.11], bursts = [];
    for (let i = 0; i < 5; i++) bursts.push({ n: 24, at: [X - 0.1, Y0 + 0.4 - i * 0.85, 0.3], jit: 0.7, t: 0.0 + i * 0.27, dt: 0.1, v: [0.6, 2.4], up: 0.3, life: [4.5, 8], size: 0.08, col: LC });
    [[T1, B[0]], [T2, B[1]], [T3, B[2]]].forEach(([t, y]) => bursts.push({ n: 30, at: [X + 0.1, y + 0.1, 0.25], jit: 0.5, t, dt: 0.05, v: [0.8, 3.0], up: 0.9, life: [3.5, 7], size: 0.075, col: LC }));
    bursts.push({ n: 30, at: [GX - 0.2, 0.2, 0.3], jit: 0.5, t: TG, dt: 0.05, v: [0.6, 2.0], up: 1.2, life: [3, 6], size: 0.075, col: LC });
    const dust = dots([{ n: 90, at: [GX - 0.25, 0.06, 0.3], jit: 0.5, jy: 0.1, t: TG, dt: 0.04, dir: [0, 0.35, 0], cone: 0.9, flat: 0.5, v: [0.6, 3.2], life: [0.9, 2.4], size: [0.1, 0.55], g: -0.12, drag: 2.6, col: [0.86, 0.72, 0.52], a: 0.5 },
      ...[[T1, B[0]], [T2, B[1]], [T3, B[2]]].map(([t, y]) => ({ n: 26, at: [X + 0.1, y, 0.25], jit: 0.2, t, dt: 0.03, dir: [0, -0.2, 0], cone: 0.95, v: [0.5, 2.0], life: [0.5, 1.2], size: [0.05, 0.3], g: 0.6, drag: 3, col: [0.6, 0.5, 0.38], a: 0.4 }))], false, uT);
    fxG.add(leaves(bursts, uT), dust, leaf); PL.oasis.add(fxG);
    const birds = []; for (let i = 0; i < 26; i++) { const t = 0.1 + i * 0.47 + (i * 37 % 10) * 0.03; if (t > TG - 0.3 && t < TG + 2.0 && Math.abs(t - TG - 1.35) > 0.3) continue; birds.push([t, (k, at) => k.chirp(at, 2300 + (i * 733 % 1900), 2 + (i % 3), 0.5 + (i % 4) * 0.2)]); }
    sequence({ id: 'fall', dur: DUR2, place: 'oasis', look: 'morning', hard: true, dry: true, cast: { manny: K, pip: KP }, fxG, uT, posterAt: TM - 0.5,
      cam(shot) {
        shot([{ t: 0, tg: [X - 0.3, 11.9, 0.3], az: 15, el: -22, d: 8.6, on: 'manny', fw: 0.6, sh: [X, 6, 0, 13] }, { t: T1, tg: [X - 0.2, 10.2, 0.3], az: 18, el: -17, d: 8.0, fw: 0.6, e: 'lin' }]);
        shot([{ t: T1, tg: [X, B[0] + 0.2, 0.3], az: 24, el: -9, d: 8.2, on: 'manny', fw: 0.7, sh: [X, 6, 0, 13] }, { t: T3, tg: [X + 0.1, B[2] + 0.2, 0.3], az: 21, el: -3, d: 7.4, fw: 0.7, e: 'lin' }, { t: TG, tg: [X + 0.2, 1.0, 0.3], az: 20, el: 1, d: 7.0, fw: 0.6, e: 'lin' }]);
        shot([{ t: TG, tg: [GX - 0.35, 0.34, 0.3], az: 27, el: 8, d: 4.4, sh: [GX, 0.5, 0.3, 6] }, { t: TP, tg: [GX - 0.38, 0.32, 0.3], az: 31, el: 9.5, d: 3.5, e: 'out' }]);
        shot([{ t: TP, tg: [PX + 0.05, PY + 0.2, 0.3], az: 48, el: -6, d: 2.15, sh: [PX, 3.6, 0.3, 5] }, { t: TM - 0.55, tg: [PX + 0.05, PY + 0.2, 0.3], az: 43, el: -4, d: 1.9, e: 'lin' }]);
        shot([{ t: TM - 0.55, tg: [GX - 0.45, 0.24, 0.3], az: -24, el: 43, d: 3.2, sh: [GX, 0.5, 0.3, 6] }, { t: DUR2, tg: [GX - 0.47, 0.24, 0.3], az: -18, el: 46, d: 2.85, e: 'lin' }]);
      },
      lines: [[0.04, 'x.whoa', { mute: 1 }], [0.6, 'x.no', { mute: 1 }], [T1 + 0.03, 'x.ow1', { mute: 1 }], [T2 + 0.03, 'x.ow2', { mute: 1 }], [T3 + 0.03, 'x.ow3', { mute: 1 }], [TG + 0.06, 'x.ow4', { mute: 1 }], [TP + 0.35, '0.03'], [TM, '0.04']],
      bed: (tl) => ({ wind: 0.12, air: tl < TG ? 1 : 0.25 + 0.75 * sstep(TG + 1.5, TG + 3.4, tl) }),
      cues: [...birds, ...[0.05, 0.3, 0.55, 0.8, 1.05, 1.28].map((t, i) => [t, (k, at) => k.rustle(at, 0.8 + (i % 2) * 0.3)]), [T1, (k, at) => { k.knock(at, 1); k.rustle(at, 1); }], [T2, (k, at) => { k.knock(at, 1.1); k.rustle(at, 1); }], [T3, (k, at) => { k.knock(at, 1.2); k.rustle(at, 1); }],
        [TG, (k, at) => k.thud(at, 1)], [TLF + 0.02, (k, at) => k.pat(at)], [TM + 0.04, (k, at) => k.whoosh(at, 0.35)], [TR + 0.01, (k, at) => k.rip(at)]],
      shake: (tl) => 0.05 * pulse(tl, T1, 0.3) + 0.06 * pulse(tl, T2, 0.3) + 0.07 * pulse(tl, T3, 0.3) + 0.14 * pulse(tl, TG, 0.5),
      update(tl, amb, fx) {
        fx.rip = tl > TR ? (tl - TR) / 0.5 : 0; fx.flash = sstep(DUR2 - 0.18, DUR2, tl);
        // the leaf: rocking down, lying on his face, and blown off
        const a = sat((tl - (TLF - 1.5)) / 1.5), b = sat((tl - TM - 0.03) / 0.9);
        leaf.visible = tl > TLF - 1.5;
        if (b > 0) { const u = EASE.out(b); leaf.position.set(face[0] - 0.5 * u, face[1] + 0.9 * u * (1 - u) * 1.6 + 0.02 - 0.27 * u, face[2] + 0.75 * u); leaf.rotation.set(-HP + 2.5 * u, 5 + 4 * u, 3 * u); }
        else { const sw = Math.sin(a * 13) * (1 - a); leaf.position.set(face[0] + 0.45 * sw, face[1] + 0.03 + 2.2 * (1 - a) * (1 - 0.25 * a), face[2] + 0.25 * Math.cos(a * 9) * (1 - a)); leaf.rotation.set(-HP + 0.9 * sw, a * 5, 0.7 * sw); }
      },
    });
  }

  /* ============ beat 3: the title ============ */
  { const BT = 0.45, T0 = 0.55, mel = [[0, 587.33], [0.5, 739.99], [1, 880], [2, 987.77], [2.5, 880], [3, 739.99], [4, 659.26], [4.5, 587.33], [5, 659.26], [5.5, 739.99], [6.5, 587.33], [7, 440], [8, 587.33], [8.5, 739.99], [9, 880], [10, 1174.66], [10.5, 987.77], [11, 880], [12, 739.99], [12.5, 659.26], [13, 587.33],
      [16, 880], [16.5, 739.99], [17, 880], [18, 987.77], [19, 1174.66], [20, 987.77], [20.5, 880], [21, 739.99], [22, 659.26], [22.5, 587.33]];
    const bass = [146.83, 146.83, 110, 110, 146.83, 146.83, 98, 110, 146.83, 146.83, 98, 110], cues = [[0, (k, at) => { k.sting(at); k.shing(at + 0.02, 0.9); }]];
    for (const [b, f] of mel) cues.push([T0 + b * BT, (k, at) => k.mar(at, f, 0.16)]);
    bass.forEach((f, i) => { cues.push([T0 + i * 2 * BT, (k, at) => k.bass(at, f, BT * 1.7, 0.2)]); });
    for (let b = 0; b < 24; b++) { cues.push([T0 + b * BT, (k, at) => (b % 2 ? k.slap(at, 0.5) : k.drum(at, 0.8))]); cues.push([T0 + (b + 0.5) * BT, (k, at) => k.shaker(at, 0.4)]); }
    cues.push([T0 + 24 * BT, (k, at) => { k.drum(at, 1); for (const f of [293.66, 440, 587.33, 739.99, 880]) k.mar(at, f, 0.12); k.bass(at, 73.42, 2.2, 0.26); k.bell(at, 1174.66, 3.2, 0.05); }]);
    sequence({ id: 'title', dur: 15, place: 'title', look: 'title', hard: true, dry: true,
      cam(shot) { shot([{ t: 0, tg: [0, 0.02, 0], az: -15, el: -7, d: 10.2, floor: -9 }, { t: 15, tg: [0, 0.02, 0], az: 11, el: -2.5, d: 8.4, e: 'out' }]); },
      cues, bed: () => ({ wind: 0 }),
      update(tl, amb, fx) { fx.flash = 0.9 * (1 - sstep(0, 0.55, tl)); fx.fade = sstep(12.4, 14.2, tl); title.set(tl / 0.32, 1, 0.12 + 0.88 * Math.exp(-tl * 1.1), amb); },
    });
  }
  buildChapter1(ctx); buildChapter2(ctx); buildChapter3(ctx); buildChapter4(ctx); buildChapter5(ctx); buildChapter6(ctx); buildChapter7(ctx);
  studioCredits(ctx);      /* and after everything: who made it */
  if (window.MANTHER_CUT === 'outtakes') buildOuttakes(ctx);      /* a page built with `build.py --outtakes`: 79z-outtakes.js (the film itself never asks for them) */
}
