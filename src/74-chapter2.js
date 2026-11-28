/* ------------------------------------------------------------------ chapter 2: The Ring. Beats 9 to 13: the dunes by moonlight, the fig on top of the pillar, and the shrine under the floor. */
LOOKS.night2 = Object.assign({}, LOOKS.night, { li: 2.3, hi: 1.25, fi: 1.0, exp: 1.45 });                 // the Ring by night, with enough moon to climb by
LOOKS.crypt = { zen: [0.006, 0.012, 0.04], hor: [0.02, 0.035, 0.08], haze: [0.006, 0.008, 0.016], sunC: [0, 0, 0], disc: 0, dir: [0.318, 0.924, 0.214], lc: 0xc8d8ff, li: 4.4, hs: 0x4a5a94, hg: 0x1c1612, hi: 1.6, fc: 0x7888c8, fi: 1.3,
  fog: 0.022, stars: 1, starI: 0, exp: 1.3, tint: [0.95, 0.98, 1.06], sat: 1.05, bg: 1, vig: 0.34, gnd: [0.01, 0.01, 0.02] };      // under the floor: the moon through the hole, and very little else
LOOKS.cryptGlow = Object.assign({}, LOOKS.crypt, { hs: 0xa07c54, hg: 0x382210, hi: 1.7, fc: 0xffb468, fi: 1.2, tint: [1.04, 1.0, 0.94] });      // the same, by the light of the band
LOOKS.cryptRun = Object.assign({}, LOOKS.cryptGlow, { hi: 3.0, fc: 0xffc890, fi: 2.6, exp: 1.5, vig: 0.24 });      // the band blazing as he panics: enough of the room to follow him round it
LOOKS.cryptPull = Object.assign({}, LOOKS.cryptGlow, { hi: 3.0, fc: 0xffc080, fi: 2.4, exp: 1.42, vig: 0.28 });      // the band answering him as he fights it: a black monkey in a dark room has to be seen
LOOKS.cryptUp = Object.assign({}, LOOKS.crypt, { hs: 0x5a6aa4, hg: 0x70789c, hi: 2.2, fc: 0x9aa8e0, fi: 2.6 });      // looking up at the hole from below: a face up there is lit by what the room throws back
const azOf = (vx, vz) => Math.atan2(vx, vz) / DEG;                                    // the camera angle that looks from that side

function buildChapter2(ctx) {
  const { ring, oasis, shrine, PL } = ctx, HP = PI / 2, O = oasis;
  const HANGM = { hL: [0.06, -0.67, -0.335], hR: [0.06, -0.67, 0.335] }, HIPM = { hL: Sp('p', 0.01, 0.07, -0.315), hR: Sp('p', 0.01, 0.07, 0.315), eL: [-0.5, 0, -1], eR: [-0.5, 0, 1], gL: 1, gR: 1 };      // Manny's arms at his sides, and his fists on his hips: a finger's width further out than the others' (his hands grazed his thighs)
  const UPB = { rp: [-0.1, -0.13, 0.07], roll: 0.38, lean: 0.12, sp: [0.1, 0, 0] }, onSh = { hL: Sp('mc', -0.01, 0.2, -0.14), hR: Sp('mc', 0.02, 0.19, 0.2) };
  const riding = (o) => Object.assign({}, REST, { t: 0, e: 'hold', show: 1, ride: 1, ryaw: 0, tuck: 1, eL: [-0.3, -1, -0.5], eR: [-0.3, -1, 0.5], gL: 0.7, gR: 0.7, brow: 0.4 }, UPB, onSh, o);      // Pip, up in the bag, a hand on each of his shoulders
  const _v = new V3(), _q = new Q4(), _m = new M4();
  const glowT = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, { clamp: true });
  const halo = (size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.scale.setScalar(size); s.renderOrder = 8; return s; };
  // the fig: one, gold, and lit from inside. It is on its twig, or in his hand, or in his mouth: wherever it is, it is put there every frame
  const figM = new T.MeshStandardMaterial({ color: 0xffc64a, roughness: 0.45, emissive: 0xffa21e, emissiveIntensity: 2.4 });
  const mkFig = () => { const g = new T.Group(), h = halo(0.36); g.add(mesh(place(blob(14, 10, (d, p) => p.set(d.x * 0.036, d.y * (d.y > 0 ? 0.05 : 0.04), d.z * 0.036)), 0, 0, 0), figM, true), h); g.halo = h; return g; };
  const figGlow = (f, k) => { f.halo.material.color.setRGB(1, 0.66, 0.22).multiplyScalar(k * G.uS.value); };
  const inHand = (obj, R, bone, x, y, z) => { obj.position.set(x, y, z).applyMatrix4(R.b[bone].matrixWorld).multiplyScalar(R.k); };      // at a point in the frame of a bone

  /* ============ beat 9: the dunes. Pip rides; Pip has questions ============ */
  { const DX = -0.25, DZ = -0.97, at = (s) => { const x = -13 + DX * s, z = -50 + DZ * s; return [x, O.h(x, z), z]; }, way = pathOf((u) => at(lerp(224, 248.4, u)), 60);      /* far out: the last rise before the Ring */
    const D = dialog(2.6, [[0, '2.01'], [0.55, '2.02'], [0.6, '2.03'], [0.5, '2.04'], [0.55, '2.05'], [0.75, '2.06'], [0.5, '2.07']]), t = D.t, e = D.e, tStop = D.end + 1.2, T9 = tStop + 2.4;
    const KM = walk(1, 0, tStop, way, {}), KP = [riding({ hd: [-0.1, 0.3, 0] })], m = (tt, o) => KM.push(Object.assign({ t: tt, e: 'io' }, o)), p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    Object.assign(KM[0], REST, { sash: 1, pack: 1, pk: [1, 0], hd: [0.1, 0, 0], brow: 0.2, lid: [0.4, 0.3], tl: [0.5, 0.2, 0.4] });
    m(t['2.02'] - 0.2, { hd: [0.05, -0.35, 0], lid: [0.5, 0.4], brow: -0.1 }); m(e['2.02'] + 0.25, { hd: [0.1, 0, 0] });
    m(t['2.04'] - 0.15, { hd: [0, -0.8, 0], brow: -0.5, lid: [0.3, 0.3] }); m(e['2.04'] + 0.45, { hd: [0, -0.8, 0] }); m(t['2.05'] + 0.6, { hd: [0.1, 0, 0], brow: 0, lid: [0.4, 0.3] });
    m(t['2.06'], { hd: [-0.05, -0.2, 0], brow: 0.15, lid: [0.2, 0.2] }); m(e['2.06'], { hd: [0, -0.1, 0] }); m(e['2.07'] + 0.35, { hd: [0.2, 0, 0], lid: [0.75, 0.6], brow: -0.3 });
    m(tStop - 0.3, { hd: [0.1, 0, 0], lid: [0.5, 0.4], brow: -0.1, jaw: 0 }); m(tStop + 0.35, { e: 'out', hd: [-0.22, 0, 0], brow: 0.9, lid: [0, 0], jaw: 0.3 });
    // she leans round to say each thing into his ear, and looks ahead while she thinks of the next
    p(t['2.01'] - 0.3, { hd: [-0.1, 0.5, -0.1], brow: 0.7, lid: [0.1, 0.1] }); p(e['2.01'] + 0.3, { hd: [-0.05, 0.2, 0], brow: 0.4 });
    p(t['2.03'] - 0.2, { hd: [-0.1, 0.55, 0.12], brow: 0.8 }); p(e['2.03'] + 0.3, { hd: [0, 0.2, 0], brow: 0.3 });
    p(t['2.05'] - 0.2, { rp: [-0.1, -0.11, 0.09], hd: [-0.05, 0.42, -0.12], brow: 0.9, lid: [0, 0.05] }); p(e['2.05'] + 0.3, { rp: UPB.rp, hd: [0, 0.3, 0], brow: 0.5, lid: [0.12, 0.15] });
    p(t['2.07'] - 0.15, { hd: [0.05, 0.45, 0.15], brow: 0.1, lid: [0.45, 0.3] }); p(e['2.07'] + 0.4, { hd: [0, 0.1, 0], brow: 0.3 });
    p(tStop - 0.2, { hd: [0, 0.1, 0], brow: 0.3, lid: [0.12, 0.15], jaw: 0 }); p(tStop + 0.5, { e: 'out', rp: [-0.1, -0.1, 0.07], hd: [-0.2, 0.05, 0], brow: 0.95, lid: [0, 0], jaw: 0.35 });
    const yD = dirYaw(DX, DZ), rt = rightOf(yD), azV = azOf(rt[0], rt[2]), azD = azOf(DX, DZ), mid = at(235), top = at(248.4);
    const steps = []; for (let i = 0, n = Math.round(22 / 0.4); i < n; i++) { const tt = (i + 0.9) * tStop / (n + 1); steps.push([tt, (k, a) => k.step(a, 0.22)]); }
    sequence({ id: 'trek', chapter: 'The Ring', chapterN: 2, dur: T9, place: 'oasis', look: 'moon', cast: { manny: KM, pip: KP },
      cam(shot) {
        shot([{ t: 0, tg: up3(at(228), 1.1), az: azD + 34, el: 5, d: 6.4, fov: 40, on: 'manny', fw: 0.55, sh: [mid[0], mid[1] + 1, mid[2], 10] }, { t: t['2.02'] - 0.25, tg: up3(at(230), 1.1), az: azD + 30, el: 4, d: 5.2, fw: 0.55, e: 'lin' }]);
        // with them, from in front and to his right: the side she looks round
        shot([{ t: t['2.02'] - 0.25, tg: up3(at(230), 1.2), az: azV + 52, el: 3, d: 2.0, on: 'manny', bone: 'chest', oy: 0.2, fw: 1, sh: [mid[0], mid[1] + 1, mid[2], 10] }, { t: t['2.05'] - 0.2, tg: up3(at(238), 1.2), az: azV + 48, el: 3, d: 1.85, fw: 1, e: 'lin' }]);
        shot([{ t: t['2.05'] - 0.2, tg: up3(at(238), 1.2), az: azV + 66, el: 2, d: 1.55, on: 'manny', bone: 'chest', oy: 0.24, fw: 1, sh: [mid[0], mid[1] + 1, mid[2], 10] }, { t: t['2.06'] - 0.2, tg: up3(at(240), 1.2), az: azV + 64, el: 2, d: 1.5, fw: 1, e: 'lin' }]);
        shot([{ t: t['2.06'] - 0.2, tg: up3(at(240), 1.2), az: azV + 50, el: 3, d: 1.9, on: 'manny', bone: 'chest', oy: 0.2, fw: 1, sh: [top[0], top[1] + 1, top[2], 10] }, { t: tStop - 1.5, tg: up3(at(247), 1.2), az: azV + 46, el: 3, d: 1.8, fw: 1, e: 'lin' }]);
        // over the top of the last dune, from behind: they stop
        shot([{ t: tStop - 1.5, tg: up3(top, 1.25), az: azD + 172, el: 5, d: 4.6, fov: 38, sh: [top[0], top[1] + 1, top[2], 6] }, { t: T9, tg: up3(top, 1.3), az: azD + 176, el: 3, d: 3.4, fov: 38, e: 'out' }]);
      },
      lines: D.lines,
      bed: () => ({ wind: 0.42, drone: 0.35 }),
      cues: [...steps, [tStop + 0.3, (k, a) => { k.bell(a, 440, 3.5, 0.06); k.shimmer(a + 0.2); }]],
      update(tl, amb, fx) { M.lamp.emissiveIntensity = 2.6; O.vineTo(); fx.fade = 1 - sstep(0, 1.3, tl); },
    });
  }

  /* ============ beat 10: the fig. Up; fig; down, faster than planned; and further ============ */
  { const NX = -Math.cos(165 * DEG), NZ = -Math.sin(165 * DEG), SX = -NZ, SZ = NX, Pw = (r, y = 0, s = 0) => [PILX + NX * r + SX * s, y, PILZ + NZ * r + SZ * s];      // by the pillar: r in towards the middle of the Ring, s along the rim (his left, as he faces the stone)
    const yawOut = dirYaw(-NX, -NZ), az0 = azOf(NX, NZ), HR = 1.9, TH = 15 * DEG, P5 = PILLARS[5]; P5.cap.ra = 0.525; P5.cap.rb = 0.46;      // (that pillar is kept as close as it looks: he climbs it)
    const grp = new T.Group(); grp.visible = false; PL.ring.add(grp);
    /* the top of the pillar: what breaks off. It stands on the stump with its foot down inside the broken rim. Its frame: the edge it tips over (the inner side of the break) is the origin, x in towards the Ring. */
    const Y0 = 1.8, Y1 = 3.72, PV = [0.42, 2.02], rad = (y) => (y < 2.34 ? lerp(0.36, 0.432, sstep(1.8, 2.05, y)) : lerp(0.445, 0.42, (y - 2.34) / 1.38));
    const shell = new T.CylinderGeometry(1, 1, Y1 - Y0, 64, 12, true); { const q = shell.attributes.position, uv = shell.attributes.uv; for (let i = 0; i < q.count; i++) { const y = q.getY(i) + (Y0 + Y1) / 2, a = Math.atan2(q.getZ(i), q.getX(i)), r = rad(y) * (1 - 0.05 * Math.pow(0.5 + 0.5 * Math.cos(a * 16), 0.6)); q.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); uv.setY(i, uv.getY(i) * 0.64); } shell.computeVertexNormals(); }
    const topG = new T.Group(), tip = new T.Group(); topG.position.set(...Pw(PV[0], PV[1])); topG.rotation.y = TH; topG.add(tip); grp.add(topG);
    tip.add(mesh(place(merge([shell, place(ball(0.42, 0.05, 0.42, 20, 6), 0, Y1, 0), place(ball(0.36, 0.1, 0.36, 14, 6), 0, Y0, 0)]), -PV[0], -PV[1], 0, 0, P5.ry - TH, 0), M.stone, true));
    const L = (r, y, s = 0) => [r - PV[0], y - PV[1], s], F0 = L(0.33, 4.05, 0.12);        // in that frame: out from the pillar's middle, up from the ground
    { const wood = new T.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.9 }), green = new T.MeshStandardMaterial({ color: 0x4f8a3a, roughness: 0.8, side: T.DoubleSide });
      tip.add(mesh(sweep(curve([L(0.16, 3.7, 0), L(0.2, 3.86, 0.03), L(0.27, 4.02, 0.08), L(0.33, 4.13, 0.12)], 10), (u) => 0.018 - 0.009 * u, 6), wood, true), mesh(sweep(curve([L(0.33, 4.13, 0.12), L(0.335, 4.1, 0.122)], 2), () => 0.004, 4), wood, false));
      tip.add(mesh(merge([[0.2, 3.9, 0.0, 0.5], [0.3, 4.1, 0.06, 2.2], [0.25, 4.0, 0.12, 4.0]].map(([r, y, s, a]) => place(ball(0.006, 0.05, 0.028, 6, 5), ...L(r + 0.04 * Math.cos(a), y + 0.02, s + 0.04 * Math.sin(a)), 0.5, a, 0.9))), green, true)); }
    const fig = mkFig(); grp.add(fig); COL.thing('the fig', fig, 0.035, [0, 0.014, 0]);
    const topCap = ring.col.prop('the top of the pillar', 0, 0), topSolid = ring.col.cap(Pw(0, 2.0), Pw(0, Y1 - 0.44), 0.455, 0.435, 'pillar'); topSolid.ra = topSolid.rb = 0;      // (solid only while it stands there, in this scene)
    // the hole, once the floor has gone: black, with what broke lying round its edge
    const holeG = new T.CircleGeometry(1, 40).rotateX(-HP); { const q = holeG.attributes.position; for (let i = 1; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), r = 0.8 * (0.88 + 0.24 * vnp((a + PI) / TAU * 9, 5, 9)); q.setXYZ(i, Math.cos(a) * r, 0, Math.sin(a) * r); } }
    const hole = new T.Mesh(holeG, new T.MeshBasicMaterial({ color: 0x000000, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false })); hole.position.set(...Pw(HR, 0.008)); hole.renderOrder = 2; grp.add(hole);
    const bits = []; { const r = rng(77); for (let i = 0; i < 14; i++) { const a = 0.9 + r() * 4.2, d = 0.86 + r() * 0.75, s = 0.03 + r() * 0.06, k = i * 5;      /* (none where Pip will kneel: they stood as high as her elbows) */ bits.push(place(blob(7, 5, (dd, q) => q.copy(dd).multiplyScalar(s * (0.7 + 0.6 * vn3(dd.x * 2 + k, dd.y * 2, dd.z * 2)))), ...Pw(HR + Math.cos(a) * d, s * 0.45, Math.sin(a) * d), r() * 3, r() * 3, 0, 1, 0.7, 1.2)); } }
    const rubble = mesh(merge(bits), M.stone, true); grp.add(rubble); ctx.pit2 = { hole, rubble };      /* (later chapters show copies of them: the hole is still there) */

    /* How the top of the pillar comes down. It is a drum of stone, 1.9 long, standing on a broken rim two metres up, and it does what such a thing does: once the rim gives it turns over the rim's inner edge,
       slowly and then fast (its own weight is the only thing turning it); when it lies level it slides off, and falls free, still turning, head first onto where he sits, and on through the floor.
       Worked out once from its size, in steps of 1/480 s, and read back by time. Nothing lifts it, and nothing carries it sideways but the turn it already had. (It used to hop off the stump and land upright.)
       at(a) → [how far tipped, x, y of the turning edge from where it started] · over(a): how high its underside is above the spot where he sits · on: seconds until that is down to the top of his head · w0: how fast it is tipping as it starts. */
    const FALL = (() => { const g = 9.81, PH0 = 0.30, W0 = 0.45, BAL = 0.20, PH1 = 88 * DEG, DRAG = 0.75, HEAD = 1.0, dt = 1 / 480, cm = [-PV[0], (Y0 + Y1) / 2 - PV[1]], d = Math.hypot(cm[0], cm[1]), a0 = Math.atan2(-cm[0], cm[1]), rr = 0.43, top = Y1 - PV[1];
      const k = g * d / ((3 * rr * rr + (Y1 - Y0) * (Y1 - Y0)) / 12 + d * d), tab = [];      // BAL: the lean past which it will not come back, now that the rim has gone from under it · DRAG: what the rim keeps of its forward speed as it slides off
      let ph = PH0, w = W0; while (ph < PH1) { tab.push([ph, 0, 0]); w += k * Math.sin(ph - BAL) * dt; ph += w * dt; }
      const c = Math.cos(ph), s = Math.sin(ph), cx = cm[0] * c + cm[1] * s, cy = -cm[0] * s + cm[1] * c, vx = DRAG * w * d * Math.cos(ph - a0), vy = -w * d * Math.sin(ph - a0);
      for (let T = 0; T < 0.8; T += dt) { const p2 = ph + w * T, c2 = Math.cos(p2), s2 = Math.sin(p2); tab.push([p2, cx + vx * T - (cm[0] * c2 + cm[1] * s2), cy + vy * T - 0.5 * g * T * T - (-cm[0] * s2 + cm[1] * c2)]); }
      const at = (a) => { const x = clamp(a / dt, 0, tab.length - 1.001), i = Math.floor(x), f = x - i, A = tab[i], B = tab[i + 1]; return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), lerp(A[2], B[2], f)]; };
      // its underside over r = HR: the side that faced the Ring, or (once its head has passed that spot) the face of the head itself
      const over = (a) => { const q = at(a), c2 = Math.cos(q[0]), s2 = Math.sin(q[0]), X = HR - PV[0] - q[1]; if (s2 < 0.05) return 9; const ly = X / s2; if (ly <= top) return ly < Y0 - PV[1] ? 9 : PV[1] + q[2] + ly * c2;
        const lx = (X - top * s2) / c2; return lx < -2 * rr ? 9 : PV[1] + q[2] - lx * s2 + top * c2; };
      let on = 0; while (on < 3 && over(on) > HEAD) on += dt;
      return { on, w0: W0, at, over }; })();
    const tIn = 4.9, D1 = dialog(tIn + 0.8, [[0, '2.08'], [1.6, '2.09']]), tFig = D1.t['2.08'] + 1.15, tWalk = D1.e['2.09'] + 0.25, tHop = tWalk + 1.65, tC1 = tHop + 0.4, tSlip = tC1 + 1.5, tC2 = tSlip + 1.35, tTop = tC2 + 2.3;
    const D2 = dialog(tTop + 0.95, [[0, '2.10'], [0.4, '2.11']]), tGrab = D2.e['2.11'] - 0.1, tSnap = tGrab + 0.1, tLand = tSnap + 0.9, tCreak = tLand + 1.55, tTip = tCreak + 1.15, tHit = tTip + FALL.on, tCrawl = tHit + 3.0;
    const D3 = dialog(tCrawl + 2.3, [[0, '2.12'], [0.9, '2.13', { fx: 'spirit', gain: 0.8 }], [0.8, '2.14']]), T10 = D3.end + 1.7, t = Object.assign({}, D1.t, D2.t, D3.t), e = Object.assign({}, D1.e, D2.e, D3.e);
    const uT = { value: 0 }, sand = [0.8, 0.7, 0.54], dust = dots([
      { n: 36, at: Pw(HR, 0.06), jit: 0.3, jy: 0.1, t: tLand, dt: 0.04, dir: [0, 0.4, 0], cone: 0.9, flat: 0.5, v: [0.5, 2.2], life: [0.7, 1.6], size: [0.08, 0.4], g: -0.1, drag: 2.6, col: sand, a: 0.45 },
      { n: 20, at: Pw(0.3, 2.1), jit: 0.25, t: tSnap, dt: 0.1, dir: [0, -0.3, 0], cone: 0.9, v: [0.3, 1.2], life: [0.6, 1.4], size: [0.05, 0.25], g: 0.8, drag: 2, col: sand, a: 0.4 },
      { n: 6, at: Pw(0.42, 2.0), jit: 0.2, t: tCreak, dt: 0.1, dir: [0, -0.3, 0], cone: 0.9, v: [0.3, 1.0], life: [0.6, 1.2], size: [0.05, 0.2], g: 0.8, drag: 2, col: sand, a: 0.4 },
      { n: 6, at: Pw(0.42, 2.0), jit: 0.2, t: tCreak + 0.45, dt: 0.1, dir: [0, -0.3, 0], cone: 0.9, v: [0.3, 1.0], life: [0.6, 1.2], size: [0.05, 0.2], g: 0.8, drag: 2, col: sand, a: 0.4 },
      { n: 18, at: Pw(0.42, 2.0), jit: 0.22, t: tTip, dt: 0.7, dir: [0, -0.3, 0], cone: 0.9, v: [0.3, 1.2], life: [0.6, 1.4], size: [0.05, 0.25], g: 0.8, drag: 2, col: sand, a: 0.4 },
      { n: 190, at: Pw(HR, 0.1), jit: 0.6, jy: 0.15, t: tHit, dt: 0.08, dir: [0, 0.6, 0], cone: 0.85, flat: 0.6, v: [0.8, 4.6], life: [1.6, 4.4], size: [0.14, 1.0], g: -0.15, drag: 2.2, col: sand, a: 0.55 },
      { n: 50, at: Pw(HR, 0.05), jit: 0.5, jy: 0.1, t: tHit + 0.5, dt: 2.6, dir: [0, 1, 0], cone: 0.4, v: [0.2, 0.6], life: [1.5, 3], size: [0.1, 0.5], g: -0.05, drag: 1.5, col: sand, a: 0.3 }], false, uT);
    dust.material.uniforms.uLit.value.set(0.36, 0.42, 0.6); grp.add(dust);

    /* ---- Manny ---- */
    const UX = 0.376, UZ = 0.927, MO = [UX * 36, 0, UZ * 36], yIn = dirYaw(-UX, -UZ);          // where they stop, out on the sand: on the line from the Ring to the violet star
    const M1 = Pw(3.0, 0, 0.35), M2 = Pw(1.22, 0, 0), yM1 = dirYaw(Pw(0)[0] - M1[0], Pw(0)[2] - M1[2]), SIT = Pw(HR, 0.185);
    const K = [stand(0, 1, MO, yIn, { set: { e: 'hold', show: 1, ...HANGM, sash: 1, pack: 1, pk: [1, 0], hd: [-0.2, 0, 0], brow: 0.9, lid: [0, 0], jaw: 0.3, tl: [0.5, 0.2, 0.4] } })], m = (tt, o) => K.push(Object.assign({ t: tt, e: 'io' }, o));
    m(2.2, { jaw: 0.1, brow: 0.6 });
    K.push(stand(tIn, 1, M1, yM1, { set: { e: 'hold', ...HANGM, pk: [0, 0], hd: [-0.5, 0, 0], brow: 0.6, lid: [0.05, 0.1], jaw: 0, tl: [0.5, 0.2, 0.4] } }));
    m(t['2.09'] - 0.3, { hd: [-0.5, 0, 0], brow: 0.6 }); held(K, t['2.09'] - 0.25, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'lid'); m(t['2.09'] + 0.1, { ...HIPM, hd: [-0.35, 0, 0], brow: -0.2, lid: [0.25, 0.25] });      // "Right." Fists on hips: a plan
    for (const [dt, nod] of [[0.75, -0.6], [1.15, -0.5], [1.55, 0.2], [1.95, 0.0]]) m(t['2.09'] + dt, { hd: [nod, nod < -0.4 ? 0 : -0.5, 0] });      // up; fig; down; home (that last with a look at her)
    held(K, tWalk - 0.3, 'p', 'yaw', 'lean', 'fL', 'fR', 'sp', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'brow'); m(tWalk, { hL: HANGM.hL, hR: HANGM.hR, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR, hd: [-0.3, 0, 0], brow: 0.1 });
    for (const q of walk(1, tWalk + 0.1, 1.2, lineTo(M1, M2), { hz: 0.345 })) K.push(q);
    // on the stone: a hand and the foot of the other side move up together
    const RS = (y) => lerp(0.5, 0.425, sat((y - 0.5) / 3.2)) + 0.02, hand = (y, sd, o = 0) => Wd(...Pw(Math.sqrt(RS(y) * RS(y) - 0.0484) + o, y, sd * 0.22)), foot = (y, sd) => Pw(Math.sqrt(RS(y) * RS(y) - 0.04) + 0.06, y, sd * 0.2);
    const cl = (tt, h, a, o) => m(tt, Object.assign({ e: 'io', p: Pw(RS(h) + 0.29, h), yaw: yawOut, lean: 0.12, roll: 0, sp: [0.05, 0, a ? 0.08 : -0.08], hL: hand(h + (a ? 0.84 : 0.62), 1), hR: hand(h + (a ? 0.62 : 0.84), -1), fL: foot(h - (a ? 0.44 : 0.22), 1), fR: foot(h - (a ? 0.22 : 0.44), -1),
      fwL: 0, fwR: 0, fpL: -1.0, fpR: -1.0, kL: [0.5, 0.2, -1], kR: [0.5, 0.2, 1], eL: [0.2, -0.6, -1], eR: [0.2, -0.6, 1], gL: 0.3, gR: 0.3, sL: 0.5, sR: 0.5, hd: [-0.45, 0, 0], brow: 0.5, lid: [0.1, 0.1], jaw: 0.1, tl: [0.5, 0.1, 0.5] }, o));
    held(K, tHop - 0.3, 'p', 'lean', 'hL', 'hR', 'fL', 'fR', 'eL', 'eR', 'kL', 'kR', 'fpL', 'fpR', 'gL', 'gR', 'sL', 'sR', 'tl'); m(tHop - 0.08, { e: 'in', p: up3(M2, 0.5), lean: 0.3, hL: [0.3, 0.3, -0.3], hR: [0.3, 0.3, 0.3], hd: [-0.5, 0, 0] }); m(tHop + 0.08, { e: 'lin', p: Pw(1.02, 1.12), lean: 0.2, fL: Sp('p', 0.08, -0.36, -0.15), fR: Sp('p', 0.08, -0.36, 0.15), fwL: 0, fwR: 0 });      /* off the ground with his feet under him, and then onto the stone: straight there, their toes went through the ground */
    cl(tHop + 0.22, 1.4, 0, { e: 'out', fwL: 0, fwR: 0 }); cl(tC1, 1.4, 0); cl(tC1 + 0.42, 1.6, 1); cl(tC1 + 0.84, 1.8, 0); cl(tC1 + 1.26, 2.0, 1); cl(tSlip, 2.0, 1, { brow: 0.9, lid: [0, 0], jaw: 0.6, hd: [0.1, 0, 0] });
    cl(tSlip + 0.32, 1.42, 0, { e: 'in', brow: 0.9, lid: [0, 0], jaw: 0.8, hd: [-0.25, 0, 0] }); cl(tSlip + 0.5, 1.46, 0, { e: 'out', jaw: 0.3 }); cl(tSlip + 0.8, 1.42, 0, { hd: [0.0, 0, 0], lid: [0.9, 0.7], jaw: 0, brow: -0.2 });
    cl(tC2 - 0.25, 1.42, 0, { hd: [-0.5, 0, 0], lid: [0.2, 0.3], brow: -0.5, jaw: 0 });                                                          // and again, crossly
    for (let i = 1; i <= 8; i++) cl(tC2 + i * 0.28, 1.42 + i * 0.2, i % 2, { brow: -0.4, lid: [0.2, 0.3], jaw: 0 });
    // at the top: both hands over the rim; then one of them out for the fig, which hangs just further than he can reach
    const rimL = Wd(...Pw(0.41, 3.76, 0.2)), rimR = Wd(...Pw(0.41, 3.76, -0.2));
    const hang = (tt, h, o) => m(tt, Object.assign({ p: Pw(0.735, h), lean: 0.1, sp: [0.05, 0, 0], hL: rimL, hR: rimR, wL: [-1.2, 0, 0], wR: [-1.2, 0, 0], gL: 0.55, gR: 0.55, sL: 0.2, sR: 0.2, fL: foot(h - 0.4, 1), fR: foot(h - 0.26, -1), eL: [0.2, -0.6, -1], eR: [0.2, -0.6, 1] }, o));
    held(K, tTop - 0.25, 'wL', 'wR'); hang(tTop, 3.02, { hd: [-0.55, 0.1, 0], brow: 0.7, lid: [0.05, 0.1], jaw: 0.25 }); hang(tTop + 0.5, 3.02, { hd: [-0.6, 0.15, 0] });
    hang(tTop + 0.95, 3.0, { hL: Wd(...Pw(0.4, 3.9, 0.15)), wL: [0, 0, 0], gL: 0.05, sL: 0.9, hd: [-0.65, 0.2, 0], brow: 0.3, lid: [0.2, 0.3], jaw: 0.15, sp: [0.05, 0, -0.15] });
    hang(t['2.11'] - 0.15, 3.0, { hL: Wd(...Pw(0.4, 3.92, 0.15)), wL: [0, 0, 0], gL: 0.05, sL: 0.9, hd: [-0.4, 0.5, 0], brow: -0.3, lid: [0.3, 0.3], sp: [0.05, 0, -0.15] });      // (over his shoulder, to her)
    /* (his palm comes up beside the fig and then onto it, fingers upwards, and shuts: the wrist is where tools/reach.py finds the fig lying in that hand) */
    hang(tGrab - 0.12, 3.06, { hL: Wd(-12.337, 3.936, 3.547), wL: [-0.6, 0, 0], gL: 0.1, sL: 0.9, hd: [-0.6, 0.2, 0], sp: [0.05, 0, -0.2] });
    hang(tGrab, 3.08, { e: 'out', hL: Wd(-12.379, 3.939, 3.51), wL: [-0.6, 0, 0], gL: 1, sL: 0.1, hd: [-0.6, 0.2, 0], brow: 0.8, lid: [0, 0.1], sp: [0.05, 0, -0.2] });
    // it goes: he is thrown off backwards, comes down sitting, and still has the fig
    const air = { lean: -0.55, sp: [0.25, 0, 0], hR: [0.2, 0.55, 0.45], hL: [0.25, 0.42, -0.42], wL: [0, 0, 0], wR: [0, 0, 0], gR: 0, sR: 1, eL: REST.eL, eR: REST.eR, fL: Sp('p', 0.32, -0.4, -0.16), fR: Sp('p', 0.38, -0.34, 0.16), kL: REST.kL, kR: REST.kR, fpL: 0.3, fpR: 0.3, hd: [-0.2, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.9, tl: [0.3, 0.1, 0.8] };
    held(K, tSnap, 'kL', 'kR', 'fpL', 'fpR', 'tl', 'jaw', 'eL', 'eR'); m(tSnap + 0.15, Object.assign({ e: 'out', p: Pw(1.22, 3.04) }, air));
    for (const q of drop(tSnap + 0.15, tLand - tSnap - 0.15, Pw(1.22, 3.04), SIT, 6, 0.3)) K.push(q);
    const sit = (tt, o) => m(tt, Object.assign({ p: SIT, yaw: yawOut, lean: -0.24, roll: 0, sp: [0.4, 0, 0], hR: Sp('r', -0.16, 0.0, 0.36), hL: [0.3, 0.2, -0.3], gR: 0.1, sR: 0.6, fL: Sp('r', 0.5, -0.18, -0.17), fR: Sp('r', 0.5, -0.18, 0.17), kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4], fwL: 0, fwR: 0, fpL: -0.5, fpR: -0.5, tl: [0.9, 0.12, 0.05] }, o));
    sit(tLand, { e: 'in', hd: [0.3, 0, 0], lid: [1, 0.6], jaw: 0.5, brow: -0.2 }); m(tLand + 0.12, { e: 'out', p: up3(SIT, 0.04) }); m(tLand + 0.3, { p: SIT });
    sit(tLand + 0.6, { hd: [0.25, 0, 0], lid: [0.8, 0.5], jaw: 0.1, brow: -0.1 }); sit(tLand + 1.05, { hL: [0.34, 0.3, -0.16], hd: [0.05, 0.25, 0], lid: [0.1, 0.1], brow: 0.8, jaw: 0.35 }); sit(tCreak - 0.1, { hL: [0.34, 0.3, -0.16], hd: [0.05, 0.25, 0], lid: [0.1, 0.1], brow: 0.8, jaw: 0.35 });
    sit(tCreak + 0.3, { e: 'out', hL: [0.34, 0.3, -0.16], hd: [-0.75, 0, 0], lid: [0, 0], brow: 0.95, jaw: 0.15, lean: -0.3 }); sit(tTip + 0.1, { hL: [0.34, 0.3, -0.16], hd: [-0.75, 0, 0], lid: [0, 0], brow: 0.95, jaw: 0.2, lean: -0.3 });
    sit(tTip + 0.5, { e: 'out', hL: [0.28, 0.12, -0.12], hR: [0.3, 0.5, 0.22], gR: 0, sR: 1, hd: [-0.75, 0, 0], lid: [0, 0], brow: 0.95, jaw: 1, lean: -0.42 });
    sit(tHit - 0.4, { hL: [0.28, 0.12, -0.12], hR: [0.3, 0.5, 0.22], gR: 0, sR: 1, hd: [-0.75, 0, 0], lid: [0, 0], brow: 0.95, jaw: 1, lean: -0.42 }); held(K, tHit - 0.4, 'eL', 'eR', 'sp', 'gL', 'sL'); m(tHit - 0.25, { e: 'lin', hL: [0.38, 0.26, -0.3] });      /* (the fist with the fig goes up round his head, not through it) */
    sit(tHit - 0.1, { e: 'out', hL: [0.2, 0.34, -0.2], hR: [0.2, 0.36, 0.2], eL: [0.3, 0.2, -1], eR: [0.3, 0.2, 1], gR: 0.2, sR: 0.6, hd: [0.5, 0, 0], lid: [1, 1], brow: -0.6, jaw: 0.5, lean: -0.1, sp: [0.7, 0, 0] });      // and at the last, small: head down, arms over it
    // it is on him, and the floor goes: from here he is under it, and goes down as fast as it does (free: nothing holds him up out of the ground now)
    K.push({ t: tHit - 0.004, e: 'hold', free: 0 }, { t: tHit, e: 'hold', free: 1 }); for (let i = 0; i <= 16; i++) { const a = i / 60; K.push({ t: tHit + a, e: 'lin', p: up3(SIT, Math.min(0, FALL.over(FALL.on + a) - FALL.over(FALL.on)) * 1.08) }); }
    K.push({ t: tHit + 16 / 60, e: 'hold', show: 0 });

    /* ---- Pip ---- */
    const P1 = Pw(3.3, 0, -0.55), yP1 = dirYaw(Pw(0)[0] - P1[0], Pw(0)[2] - P1[2]), P2 = Pw(4.0, 0, -0.8), pP1 = up3(P1, 0.33), lk = (to, nod) => lookHd(pP1, yP1, 0.5, to, nod);
    const dr = (HR - 4.0), ds = 0.8, dl = Math.hypot(dr, ds), EDGE = Pw(HR - dr / dl * 1.2, 0, -ds / dl * 1.2), yE = dirYaw(Pw(HR)[0] - EDGE[0], Pw(HR)[2] - EDGE[2]), fE = aheadOf(yE);
    const KP = [riding({ hd: [-0.2, 0.05, 0], brow: 0.95, lid: [0, 0], jaw: 0.35 })], p = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    p(2.4, { jaw: 0.1 });
    KP.push(stand(tIn, 0.5, P1, yP1, { set: { e: 'hold', ride: 0, tuck: 0, hd: lk(Pw(0.3, 4.05)), hR: [0.26, 0.52, 0.2], eR: [-0.3, -0.8, 0.6], gR: 0.85, brow: 0.8, lid: [0.05, 0.1], tl: [0.6, 0.15, 0.4] } }));      // on her own feet, and pointing
    p(e['2.08'] + 0.5, { hR: [0.26, 0.52, 0.2], eR: [-0.3, -0.8, 0.6], gR: 0.85, hd: lk(Pw(0.3, 4.05)), brow: 0.8 }); p(e['2.08'] + 1.0, { hR: HANG.hR, eR: REST.eR, gR: REST.gR, hd: lookHd(pP1, yP1, 0.5, up3(M1, 1.3)), brow: 0.4 });
    watch(KP, pP1, yP1, 0.5, [[tWalk, up3(M1, 1.2)], [tHop, up3(M2, 1.2)], [tC1, Pw(0.7, 1.9)], [tSlip, Pw(0.7, 2.5), { brow: 0.5 }], [tSlip + 0.35, Pw(0.7, 1.9), { brow: 0.95, lid: [0, 0], jaw: 0.5, hL: [0.14, 0.44, -0.3], hR: [0.14, 0.44, 0.3], eL: [0, -1, -0.6], eR: [0, -1, 0.6] }],
      [tC2, Pw(0.7, 1.9), { jaw: 0, hL: [0.14, 0.44, -0.3], hR: [0.14, 0.44, 0.3] }], [tC2 + 0.6, Pw(0.7, 2.3), { hL: HANG.hL, hR: HANG.hR, eL: REST.eL, eR: REST.eR, brow: 0.6, lid: [0.12, 0.15] }], [tTop, Pw(0.7, 3.5)], [tSnap, Pw(0.7, 3.5), { brow: 0.6 }],
      [tSnap + 0.3, Pw(1.2, 3.0), { brow: 0.95, lid: [0, 0], jaw: 0.6 }], [tLand, up3(SIT, 0.5), { jaw: 0.3 }], [tLand + 0.7, up3(SIT, 0.5), { lid: [0.5, 0.4], brow: 0.3, jaw: 0 }], [tCreak, up3(SIT, 0.5)], [tCreak + 0.35, Pw(0.4, 3.2), { brow: 0.95, lid: [0, 0], jaw: 0.4 }], [tTip + 0.1, Pw(0.5, 3.2)], [tTip + 0.75, Pw(1.4, 2.8), { jaw: 0.8, lid: [0, 0], brow: 0.95 }], [tHit - 0.05, Pw(1.9, 1.0), { jaw: 0.8, lid: [0, 0], brow: 0.95 }]]);
    KP.sort((a, b) => a.t - b.t); held(KP, tSlip + 0.05, 'hL', 'hR', 'eL', 'eR', 'jaw', 'lid', 'brow'); held(KP, tSnap, 'jaw', 'lid', 'brow');
    // the blast sits her down a little further off
    held(KP, tHit - 0.02, 'p', 'fL', 'fR', 'lean', 'hL', 'hR', 'eL', 'eR', 'sp', 'kL', 'kR', 'fwL', 'fwR', 'fpL', 'fpR', 'tl');
    const sitP = { lean: -0.3, sp: [0.4, 0, 0], hL: Sp('r', -0.14, 0.0, -0.34), hR: Sp('r', -0.14, 0.0, 0.34), fL: Sp('r', 0.5, -0.18, -0.17), fR: Sp('r', 0.5, -0.18, 0.17), kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4], fwL: 0, fwR: 0, fpL: -0.5, fpR: -0.5, tl: [0.9, 0.12, 0.05], gL: 0.1, gR: 0.1 };
    for (const q of arc(tHit + 0.03, 0.42, up3(P1, 0.33), up3(P2, 0.0925), 0.22, 5)) KP.push(q); p(tHit + 0.2, Object.assign({ hd: [0.2, 0, 0], lid: [1, 0.8], jaw: 0.4, brow: -0.2 }, sitP, { lean: -0.5 })); p(tHit + 0.45, Object.assign({ e: 'in' }, sitP));
    p(tHit + 1.4, { hd: [0.1, 0, 0], lid: [0.9, 0.6], jaw: 0 }); p(tHit + 2.1, { hd: lookHd(up3(P2, 0.1), yP1, 0.5, Pw(HR, 0.0)), lid: [0, 0.05], brow: 0.9 }); p(tCrawl - 0.1, { hd: lookHd(up3(P2, 0.1), yP1, 0.5, Pw(HR, 0.0)) });
    // up, over to the edge on quiet feet, and down on all fours to look in
    held(KP, tCrawl, 'p', 'lean', 'sp', 'hL', 'hR', 'fL', 'fR', 'kL', 'kR', 'fwL', 'fwR', 'fpL', 'fpR', 'tl', 'yaw', 'gL', 'gR');
    const yP2 = dirYaw(EDGE[0] - P2[0], EDGE[2] - P2[2]), wk = walk(0.5, tCrawl + 0.55, 1.1, lineTo(P2, EDGE), { gait: 'creep', to: Math.hypot(EDGE[0] - P2[0], EDGE[2] - P2[2]) - 0.02 });
    KP.push(stand(tCrawl + 0.5, 0.5, P2, yP2, { set: { hd: [0.2, 0, 0], brow: 0.9, lid: [0, 0.05], tl: [0.6, 0.15, 0.4] } })); for (const q of wk) KP.push(q);
    const g4 = (a, b) => [EDGE[0] + fE[0] * a + rightOf(yE)[0] * b, 0, EDGE[2] + fE[2] * a + rightOf(yE)[2] * b];
    const four = (tt, o) => p(tt, Object.assign({ p: up3(EDGE, 0.2), yaw: yE, lean: 1.05, roll: 0, sp: [0.15, 0, 0], hL: Wd(...up3(g4(0.25, -0.1), 0.02)), hR: Wd(...up3(g4(0.25, 0.1), 0.02)), fL: g4(-0.1, -0.06), fR: g4(-0.1, 0.06), fwL: 1, fwR: 1, kL: [1, -0.6, -0.4], kR: [1, -0.6, 0.4], eL: [-0.6, 0.2, -1], eR: [-0.6, 0.2, 1], gL: 0.1, gR: 0.1, sL: 0.5, sR: 0.5, tl: [0.6, 0.2, 0.3] }, o));
    four(tCrawl + 2.1, { hd: [-0.2, 0, 0], brow: 0.9, lid: [0, 0.05] }); four(t['2.12'] - 0.1, { hd: [-0.15, 0, 0] }); four(e['2.12'] + 0.3, { hd: [-0.2, 0, 0.15], brow: 0.8 });
    four(t['2.13'] + 0.2, { hd: [-0.2, 0, 0.15], brow: 0.8 }); four(e['2.13'] + 0.3, { hd: [-0.75, 0, 0], brow: 0.2, lid: [0.4, 0.3] }); four(t['2.14'] + 0.2, { hd: [-0.8, 0, 0], brow: 0.0, lid: [0.5, 0.35] }); four(e['2.14'] + 0.5, { hd: [-0.7, 0, 0.1], brow: 0.1, lid: [0.5, 0.35] });

    // where the top of the pillar is at tl: how far tipped about the edge it turns on, and how far it has come away from that edge
    const piece = (tl) => { let ph = 0, px = 0, py = 0;
      if (tl >= tTip) { const q = FALL.at(tl - tTip); ph = q[0]; px = q[1]; py = q[2]; }
      else if (tl >= tSnap) { const a = tl - tSnap, c = tl - tCreak;      // the break: it lurches, and sticks there; then the rim under it gives, a little at each creak
        ph = 0.14 * EASE.out(sat(a / 0.2)) + 0.03 * Math.sin(a * 9) * Math.exp(-a * 1.6) + 0.03 * EASE.out(sat(c / 0.1)) + 0.03 * EASE.out(sat((c - 0.45) / 0.1)) + 0.1 * Math.pow(sat(c / (tTip - tCreak)), FALL.w0 * (tTip - tCreak) / 0.1); }
      tip.rotation.z = -ph; tip.position.set(px, py, 0); };
    const hdP = up3(P1, 0.42), hdM = up3(M1, 1.2), azP = azOf(Pw(0)[0] - P1[0], Pw(0)[2] - P1[2]), azE = azOf(fE[0], fE[2]), hdE = add3(up3(EDGE, 0.22), fE, 0.16);
    sequence({ id: 'fig', dur: T10, place: 'ring', look: 'night2', cast: { manny: K, pip: KP }, fxG: grp, uT,
      cam(shot) {
        // the Ring, from out on the sand: pillars against the stars, the violet star straight above
        shot([{ t: 0, tg: [UX * 20, 6.6, UZ * 20], az: azOf(UX, UZ), el: -14, d: 22.4, fov: 52, fr: 1, sh: [MO[0], 1, MO[2], 6] }, { t: tIn, tg: [UX * 20, 6.8, UZ * 20], az: azOf(UX, UZ), el: -14, d: 21.6, fov: 50, e: 'lin' }]);
        // inside: the two of them from behind, and what she is pointing at
        shot([{ t: tIn, tg: Pw(1.6, 2.0, -0.1), az: az0 - 10, el: -6, d: 6.3, fov: 44, fr: 1, floor: 0.3, sh: [...Pw(2.4, 1.2), 6] }, { t: tFig, tg: Pw(1.5, 2.05, -0.1), az: az0 - 8, el: -6, d: 5.9, fov: 44, e: 'lin' }]);
        shot([{ t: tFig, tg: Pw(0.3, 3.98, 0.1), az: az0 + 28, el: -6, d: 1.5, fr: 1, sh: [...Pw(0.3, 3.5), 3] }, { t: t['2.09'] - 0.15, tg: Pw(0.3, 3.98, 0.1), az: az0 + 22, el: -6, d: 1.3, e: 'lin' }]);
        shot([{ t: t['2.09'] - 0.15, tg: up3(mix3(hdM, hdP, 0.3), 0.05), az: az0 + 198, el: 2, d: 3.3, fr: 1, sh: [...M1, 5] }, { t: tWalk + 0.35, tg: up3(mix3(hdM, hdP, 0.3), 0.05), az: az0 + 194, el: 2, d: 3.1, e: 'lin' }]);
        // the climb, from the side: the whole pillar, and him on it
        shot([{ t: tWalk + 0.35, tg: Pw(0.9, 1.5), az: az0 + 76, el: 1, d: 5.6, fr: 1, on: 'manny', fw: 0.45, sh: [...Pw(0.6, 2), 5] }, { t: tC2, tg: Pw(0.7, 1.9), az: az0 + 72, el: 0, d: 5.4, fw: 0.45, e: 'lin' }, { t: tTop + 0.4, tg: Pw(0.6, 3.0), az: az0 + 66, el: -4, d: 4.6, fw: 0.45, e: 'lin' }]);
        shot([{ t: tTop + 0.4, tg: Pw(0.5, 3.62, 0.05), az: az0 + 56, el: -7, d: 2.5, fr: 1, sh: [...Pw(0.5, 3.4), 3] }, { t: t['2.10'] - 0.1, tg: Pw(0.5, 3.66, 0.05), az: az0 + 52, el: -7, d: 2.3, e: 'lin' }]);
        shot([{ t: t['2.10'] - 0.1, tg: up3(hdP, 0.02), az: azP + 24, el: -6, d: 1.5, fr: 1, sh: [...P1, 4] }, { t: t['2.11'] - 0.12, tg: up3(hdP, 0.02), az: azP + 20, el: -6, d: 1.4, e: 'lin' }]);
        shot([{ t: t['2.11'] - 0.12, tg: Pw(0.5, 3.7, 0.08), az: az0 + 50, el: -7, d: 2.1, fr: 1, sh: [...Pw(0.5, 3.4), 3] }, { t: tSnap + 0.12, tg: Pw(0.5, 3.72, 0.08), az: az0 + 48, el: -7, d: 2.0, e: 'lin' }]);
        // off it, and down: all of it, from the side
        shot([{ t: tSnap + 0.12, tg: Pw(1.3, 1.9), az: az0 + 62, el: 2, d: 6.9, fov: 40, fr: 1, sh: [...Pw(1.6, 1.2), 6] }, { t: tLand + 0.5, tg: Pw(1.5, 1.6), az: az0 + 60, el: 2, d: 6.6, fov: 40, e: 'lin' }]);      // (no further round: the next pillar stands there)
        shot([{ t: tLand + 0.5, tg: Pw(HR - 0.1, 0.62, 0), az: az0 + 142, el: 5, d: 2.6, fr: 1, sh: [...Pw(HR, 0.5), 4] }, { t: tCreak + 0.25, tg: Pw(HR - 0.1, 0.64, 0), az: az0 + 138, el: 5, d: 2.4, e: 'lin' }]);
        // what he sees: from behind him, looking up at it
        shot([{ t: tCreak + 0.25, tg: Pw(0.75, 2.5), az: az0 - 6, el: -24, d: 4.3, fov: 42, fr: 1, floor: 0.25, sh: [...Pw(1, 1.5), 5] }, { t: tTip - 0.15, tg: Pw(0.85, 2.3), az: az0 - 4, el: -24, d: 4.1, fov: 42, e: 'lin' }]);
        shot([{ t: tTip - 0.15, tg: Pw(1.5, 1.5), az: az0 + 62, el: 3, d: 6.9, fov: 40, fr: 1, sh: [...Pw(1.8, 1), 6] }, { t: tHit + 1.2, tg: Pw(1.8, 1.0), az: az0 + 62, el: 4, d: 6.4, fov: 40, e: 'out' }, { t: tCrawl + 0.4, tg: Pw(2.1, 0.5), az: az0 + 64, el: 7, d: 5.4, fov: 40, e: 'io' }]);
        // Pip, at the edge
        shot([{ t: tCrawl + 0.4, tg: mix3(Pw(HR, 0.1), EDGE, 0.75), az: azE + 148, el: 13, d: 3.6, fr: 1, sh: [...Pw(HR + 0.6, 0.3), 4] }, { t: t['2.12'] - 0.3, tg: mix3(Pw(HR, 0.15), EDGE, 0.8), az: azE + 142, el: 12, d: 3.0, e: 'io' }]);
        shot([{ t: t['2.12'] - 0.3, tg: hdE, az: azE + 26, el: 3, d: 1.25, fr: 1, floor: 0.1, sh: [...EDGE, 3] }, { t: t['2.13'] - 0.25, tg: hdE, az: azE + 22, el: 3, d: 1.18, e: 'lin' }]);
        shot([{ t: t['2.13'] - 0.25, tg: Pw(HR + 0.25, 0, -0.1), az: azE + 180, el: 58, d: 3.4, fr: 1, sh: [...Pw(HR + 0.6, 0.3), 4] }, { t: t['2.14'] - 0.25, tg: Pw(HR + 0.2, 0, -0.1), az: azE + 180, el: 62, d: 3.0, e: 'lin' }]);
        shot([{ t: t['2.14'] - 0.25, tg: hdE, az: azE + 30, el: 3, d: 1.15, fr: 1, floor: 0.1, sh: [...EDGE, 3] }, { t: T10, tg: hdE, az: azE + 26, el: 3, d: 1.05, e: 'lin' }]);
      },
      lines: [...D1.lines, ...D2.lines, ...D3.lines, [tSlip, 'x.whoa2', { mute: 1 }], [tSnap, 'x.aah1', { mute: 1 }], [tTip + 0.09, 'x.aah2', { mute: 1 }], [tHit + 1.9, 'x.oof', { mute: 1, fx: 'spirit', gain: 0.6 }]],
      bed: () => ({ wind: 0.45, drone: 0.7 }),
      cues: [[0.4, (k, a) => k.bell(a, 587.33, 4, 0.06)], [1.6, (k, a) => k.bell(a, 698.46, 4, 0.06)], [2.8, (k, a) => { k.bell(a, 880, 4.5, 0.06); k.bass(a, 73.42, 5, 0.16); }], [tFig, (k, a) => k.shimmer(a)],
        [tHop + 0.2, (k, a) => k.pat(a)], ...[0, 0.42, 0.84, 1.26].map((d) => [tC1 + d, (k, a) => k.skid(a, 0.12)]), [tSlip, (k, a) => { k.skid(a, 0.6); k.rustle(a, 0.5); }], ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => [tC2 + i * 0.28, (k, a) => k.skid(a, 0.12)]),
        [tGrab, (k, a) => k.pat(a)], [tSnap, (k, a) => { k.knock(a, 1.3); k.rip(a); }], [tLand, (k, a) => k.thud(a, 0.9)], [tCreak, (k, a) => k.creak(a, 1.2)], [tCreak + 0.45, (k, a) => k.creak(a, 1)], [tTip, (k, a) => { k.knock(a, 1.2); k.creak(a + 0.05, 1.4); k.creak(a + 0.4, 1.6); k.whoosh(a + 0.7, 1.1, true); }],
        [tHit, (k, a) => { k.slam(a); k.impact(a + 0.035); k.thud(a + 0.12, 1.0); }],      /* (one after the other, a few hundredths apart, and his yell over by now: all on the same instant, the mix touched full scale) */ [tHit + 1.85, (k, a) => k.thud(a, 0.5)], [tCrawl + 2.1, (k, a) => k.pat(a)]],
      shake: (tl) => 0.05 * pulse(tl, tSnap, 0.3) + 0.06 * pulse(tl, tLand, 0.3) + 0.03 * pulse(tl, tTip, 0.25) + 0.24 * pulse(tl, tHit, 0.8),
      update(tl, amb, fx) {
        fx.fade = Math.max(1 - sstep(0, 1.2, tl), sstep(T10 - 1.3, T10 - 0.1, tl)); fx.flash = 0.25 * pulse(tl, tHit, 0.25); ring.crack.visible = true;
        const gone = tl >= tHit + 0.45, up = tl < tSnap; topSolid.ra = up ? 0.455 : 0; topSolid.rb = up ? 0.435 : 0; piece(tl); topG.visible = !gone; topG.updateMatrixWorld(true); hole.visible = rubble.visible = tl >= tHit;
        if (gone || up) topCap.ra = topCap.rb = 0; else { topCap.ra = topCap.rb = 0.43; tip.localToWorld(topCap.a.set(-PV[0], Y0 - PV[1] + 0.43, 0)); tip.localToWorld(topCap.b.set(-PV[0], Y1 - PV[1] - 0.43, 0)); }
        // the fig: on its twig until his hand closes on it; then in that hand
        fig.visible = tl < tHit; tip.localToWorld(fig.position.set(F0[0], F0[1], F0[2])); fig.quaternion.identity(); hold(fig, FILM.cast.manny, 'L', FIG_RU, tl < tGrab ? FIG_ON_TWIG : FIG_AS_PICKED);      /* (before he has it, his fingers still stop on it) */
        figGlow(fig, 0.5 + 0.08 * Math.sin(amb * 2.3));
      },
    });
  }

  /* ============ the shrine as he finds it: a round room under the Ring. Walls, a roof with the hole he came through, six paintings, and what came down with him ============ */
  const CXS = -1.0, RW = 7.4, CH = 5.2, HOL = [2.07, 1.79], HRAD = 0.8, LDIR = new V3(0.318, 0.924, 0.214).normalize(), wallPt = (a, y, inset = 0) => [CXS + (RW - inset) * Math.cos(a), y, (RW - inset) * Math.sin(a)];
  const room = new T.Group(); room.visible = false; PL.shrine.add(room);
  const grey = (g, v) => { g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(v), 3)); return g; };
  const PA = [-95, -81, -67, -53, -39, -25].map((d) => d * DEG), PY = 1.85, pics = [], SP = { fx: 'spirit' };
  { const wg = new T.CylinderGeometry(RW, RW, CH, 80, 1, true); wg.scale(-1, 1, 1); wg.computeVertexNormals(); { const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 16, uv.getY(i) * 1.8); }
    room.add(mesh(grey(place(wg, CXS, CH / 2, 0), 0.4), shrine.stone, false));
    const fg = new T.CircleGeometry(RW + 0.3, 72).rotateX(-HP); place(fg, CXS, 0, 0); { const uv = fg.attributes.uv, q = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) * 0.4, q.getZ(i) * 0.4); }
    room.add(mesh(grey(fg, 0.55), shrine.stone, false));
    // the roof, and the hole in it: ragged, with the thickness of the floor above showing round its edge
    const cg = new T.RingGeometry(HRAD, 16, 48, 1), cp = cg.attributes.position, rimR = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = HRAD * (0.86 + 0.28 * vnp(i / 48 * 9, 3, 9)); rimR.push(r); cp.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, 0); }
    const roof = mesh(cg.rotateX(HP), new T.MeshStandardMaterial({ color: 0x3a342e, roughness: 1, side: T.DoubleSide }), true); roof.position.set(HOL[0], CH, HOL[1]); room.add(roof);
    const rp = [], ri = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = rimR[i]; rp.push(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(a) * r * 0.95, 0.55, Math.sin(a) * r * 0.95); if (i < 48) ri.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setIndex(ri); rg.computeVertexNormals();
    const rim = mesh(rg, new T.MeshStandardMaterial({ color: 0x8a7c68, roughness: 1, side: T.DoubleSide }), true); rim.position.copy(roof.position); room.add(rim);
    const bmM = shrine.beam.material.clone(); bmM.uniforms.uS.value = G.uS.value; bmM.uniforms.uA.value = 0.22; const bm = new T.Mesh(new T.CylinderGeometry(0.7, 0.78, 5.8, 32, 1, true), bmM);      /* (its own shaft of light: wider than the opening's, and fainter for it) */ bm.position.set(HOL[0], CH + 0.4, HOL[1]).addScaledVector(LDIR, -2.9); bm.quaternion.setFromUnitVectors(new V3(0, 1, 0), LDIR); bm.renderOrder = 6; room.add(bm);
    // the paintings: ochre, red earth, soot and chalk on the stone
    const C = { bg: '#5e5347', ink: '#17110d', red: '#a9472b', och: '#dba443', cream: '#eadcbe', green: '#5f8c3c', vio: '#a472ff', blue: '#4f7fae' };
    const tri = (c, x, y, w, h, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); c.fill(); };
    const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    const oval = (c, x, y, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
    const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    const tree = (c, x, y, s, col = C.green) => { line(c, [[x, y], [x, y - 46 * s]], 7 * s, C.ink); dot(c, x, y - 60 * s, 26 * s, col); dot(c, x - 20 * s, y - 46 * s, 18 * s, col); dot(c, x + 20 * s, y - 46 * s, 18 * s, col); };
    const rays = (c, x, y, r0, r1, n, col, w = 4) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; line(c, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], w, col); } };
    const cat = (c, x, y, s, d, col = C.ink) => { oval(c, x, y - 52 * s, 34 * s, 54 * s, col); dot(c, x + d * 22 * s, y - 118 * s, 26 * s, col); tri(c, x + d * 8 * s, y - 136 * s, 18 * s, 24 * s, col); tri(c, x + d * 34 * s, y - 136 * s, 18 * s, 24 * s, col);
      line(c, [[x + d * 20 * s, y - 40 * s], [x + d * 26 * s, y]], 14 * s, col); line(c, [[x - d * 28 * s, y - 14 * s], [x - d * 70 * s, y - 6 * s], [x - d * 86 * s, y - 40 * s]], 9 * s, col); dot(c, x + d * 32 * s, y - 122 * s, 4 * s, C.och); };
    const monk = (c, x, y, s, d, col = C.red) => { oval(c, x, y - 34 * s, 22 * s, 34 * s, col); dot(c, x + d * 8 * s, y - 80 * s, 20 * s, col); dot(c, x - d * 12 * s, y - 84 * s, 8 * s, col); dot(c, x + d * 16 * s, y - 78 * s, 10 * s, C.cream); dot(c, x + d * 19 * s, y - 82 * s, 2.5 * s, C.ink);
      line(c, [[x + d * 10 * s, y - 30 * s], [x + d * 24 * s, y]], 9 * s, col); line(c, [[x - d * 18 * s, y - 8 * s], [x - d * 50 * s, y - 4 * s], [x - d * 62 * s, y - 30 * s], [x - d * 48 * s, y - 44 * s]], 6 * s, col); };
    const giant = (c, x, y, s) => { c.fillStyle = C.ink; c.beginPath(); c.moveTo(x - 30 * s, y); c.lineTo(x - 40 * s, y - 70 * s); c.lineTo(x + 40 * s, y - 70 * s); c.lineTo(x + 30 * s, y); c.fill(); c.fillRect(x - 20 * s, y - 100 * s, 40 * s, 34 * s);
      for (const d of [-1, 1]) { line(c, [[x + d * 18 * s, y - 96 * s], [x + d * 40 * s, y - 112 * s], [x + d * 36 * s, y - 136 * s]], 8 * s, C.cream); dot(c, x + d * 8 * s, y - 84 * s, 4 * s, C.red); line(c, [[x + d * 40 * s, y - 62 * s], [x + d * 62 * s, y - 30 * s]], 12 * s, C.ink); } };
    const PAINT = [
      (c) => { tri(c, 78, 335, 150, 150, C.cream); tri(c, 150, 335, 120, 105, C.cream); for (const [x, y, s] of [[215, 332, 1.25], [275, 338, 0.95], [332, 330, 1.4], [150, 346, 0.8], [392, 340, 1.0]]) tree(c, x, y, s); dot(c, 300, 82, 28, C.och); rays(c, 300, 82, 38, 56, 12, C.och);
        for (let i = 0; i < 3; i++) line(c, [...Array(8)].map((_, k) => [412 + k * 11, 296 + i * 22 + (k % 2 ? -6 : 6)]), 5, C.blue); },
      (c) => { tree(c, 96, 345, 0.9); tree(c, 420, 345, 0.9); line(c, [[256, 300], [256, 150]], 34, C.ink); for (const d of [-1, 1]) { line(c, [[256 + d * 8, 250], [256 + d * 60, 290], [256 + d * 84, 352]], 15, C.ink); line(c, [[256 + d * 10, 262], [256 + d * 36, 300], [256 + d * 44, 352]], 9, C.ink); }
        for (const [x, y, r] of [[256, 118, 62], [196, 150, 46], [316, 150, 46], [226, 96, 40], [290, 92, 40]]) dot(c, x, y, r, C.green); dot(c, 256, 330, 24, C.och); rays(c, 256, 330, 32, 50, 14, C.och, 3); dot(c, 256, 330, 11, C.cream); },
      (c) => { dot(c, 256, 96, 18, C.och); rays(c, 256, 96, 26, 42, 12, C.och, 3); cat(c, 196, 348, 1.25, -1); monk(c, 316, 348, 1.0, 1); line(c, [[70, 350], [442, 350]], 4, C.cream); },
      (c) => { dot(c, 256, 74, 15, C.vio); rays(c, 256, 74, 22, 46, 8, C.vio, 4); for (const [x, y, s] of [[128, 262, 0.9], [256, 306, 1.15], [386, 250, 0.85]]) { line(c, [[256 + (x - 256) * 0.12, 100], [x, y - 150 * s]], 3, C.vio); giant(c, x, y, s); } for (let i = 0; i < 9; i++) dot(c, 60 + i * 49, 362, 17, C.green); },
      (c) => { for (const [x, s] of [[86, 1.1], [158, 0.9], [226, 1.2]]) { line(c, [[x, 348], [x, 348 - 46 * s]], 7 * s, C.ink); tri(c, x, 348 - 30 * s, 56 * s, 96 * s, C.red); tri(c, x - 8 * s, 348 - 34 * s, 30 * s, 60 * s, C.och); } c.globalAlpha = 0.5; monk(c, 150, 196, 0.6, 1, C.cream); c.globalAlpha = 1;
        for (let i = 0; i < 4; i++) line(c, [...Array(11)].map((_, k) => [286 + k * 20, 262 + i * 28 + 12 * Math.sin(k * 0.9 + i)]), 5, C.och); line(c, [[400, 250], [400, 212], [388, 196]], 7, C.ink); line(c, [[400, 224], [414, 208]], 5, C.ink); },
      (c) => { dot(c, 104, 84, 8, C.vio); rays(c, 104, 84, 13, 24, 8, C.vio, 2); oval(c, 236, 292, 150, 48, C.ink); dot(c, 384, 256, 36, C.ink); tri(c, 366, 232, 22, 28, C.ink); tri(c, 400, 230, 22, 28, C.ink); line(c, [[392, 258], [410, 262]], 4, C.och);
        line(c, [[350, 318], [470, 326]], 26, C.ink); line(c, [[438, 312], [440, 340]], 11, C.och); line(c, [[92, 300], [56, 318], [48, 286]], 12, C.ink); line(c, [[60, 350], [470, 350]], 4, C.cream); }];
    PAINT.forEach((fn, i) => { const tx = canvasTex(512, 400, (c, w, h) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); const r = rng(100 + i); for (let k = 0; k < 900; k++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,240,210,0.05)'; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4); }
        c.lineJoin = c.lineCap = 'round'; fn(c); c.strokeStyle = C.och; c.lineWidth = 5; c.strokeRect(10, 10, w - 20, h - 20); c.strokeStyle = C.red; c.lineWidth = 2; c.strokeRect(19, 19, w - 38, h - 38); }, { clamp: true });
      const g = new T.PlaneGeometry(1.6, 1.25, 12, 1), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const a = PA[i] + q.getX(k) / (RW - 0.04), y = q.getY(k); q.setXYZ(k, CXS + (RW - 0.04) * Math.cos(a), PY + y, (RW - 0.04) * Math.sin(a)); }
      const pm = new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }); room.add(new T.Mesh(g, pm)); pics.push(pm); });
    // what came down with him: two lengths of the pillar's top, and the small stuff. All of it to one side, clear of where anybody walks
    const bits = [], r = rng(91); for (let i = 0; i < 16; i++) { const s = 0.04 + r() * 0.08, k = i * 3; bits.push(place(blob(7, 5, (dd, q) => q.copy(dd).multiplyScalar(s * (0.7 + 0.6 * vn3(dd.x * 2 + k, dd.y * 2, dd.z * 2)))), 1.45 + r() * 1.6, s * 0.45, 2.4 + r() * 0.8, r() * 3, r() * 3, 0, 1, 0.7, 1.2)); }
    bits.push(place(new T.CylinderGeometry(0.42, 0.44, 0.72, 20), 2.55, 0.42, 3.05, HP, 0, 0.5), place(new T.CylinderGeometry(0.4, 0.42, 0.44, 20), 1.62, 0.22, 3.25, 0.1, 0, 0.06));
    room.add(mesh(grey(merge(bits), 0.55), shrine.stone, true));
    for (let d = -24; d <= 42; d += 3) { const a = d * DEG; shrine.col.cap([CXS + (RW + 0.6) * Math.cos(a), 0, (RW + 0.6) * Math.sin(a)], [CXS + (RW + 0.6) * Math.cos(a), CH, (RW + 0.6) * Math.sin(a)], 0.6, 0.6, 'wall'); } }
  shrine.crypt = (on) => { room.visible = on; shrine.floor.visible = !on; shrine.beam.visible = !on; };
  const figS = mkFig(), sparkT = { value: 0 }; room.add(figS); COL.thing('the fig', figS, 0.035, [0, 0.014, 0]);
  const mg = () => FILM.cast.manny.mats.gold, armBand = (out) => { const R = FILM.cast.manny; return out.set(0, -0.133, 0).applyMatrix4(R.b.armL.matrixWorld); };
  // the state of the room for one frame: her eyes, the light of the band (on the paw, in his hand or on his arm: at `at`), how far each painting is lit, and where the fig is
  const crypt = (amb, o) => { shrine.crypt(true); shrine.set(o.open || 0, o.prop || 0, 0.9, amb, (o.open || 0) * (0.5 + 0.7 * G.onyx)); const lv = o.pics || [0, 0, 0, 0, 0, 0]; pics.forEach((pm, i) => pm.color.setScalar((0.15 + 0.85 * lv[i]) * G.uS.value));
    const g = mg(); g.emissive.setHex(0xff9a2a); g.emissiveIntensity = o.band || 0; shrine.glowU.uBand.value.copy(o.at); shrine.glowU.uBandG.value = (o.stone || 0) * G.uS.value; figGlow(figS, (o.fig === undefined ? 0.22 : o.fig) * (1 + 0.15 * Math.sin(amb * 2.3))); };
  const L0 = [2.07, 0, 1.79], A1 = [0.95, 0, 1.75], F1 = [0.72, 0, 2.05], F2 = [1.7, 0, 1.95], F3 = [1.2, 0, 1.9], S0 = [0.7, 0.5, 0.95], EYES = [-1.9, 2.05, 0], yS = dirYaw(-3.05, -0.95), fS = aheadOf(yS);
  const FIGM = [S0[0] + fS[0] * 0.2, 1.72, S0[2] + fS[2] * 0.2], FIGL = [S0[0] + fS[0] * 0.42, 0.54, S0[2] + fS[2] * 0.42], FIGR = [0.12, 0.54, 0.8];      // the fig: where it leaves his mouth, where it lands, where it stops
  const aW = 11.5 * DEG, yW = -aW, WH = 1.72, stuckP = wallPt(aW, WH, 0.31), dA = 0.034;
  const stuck = (tt, o, ln = 0) => Object.assign({ t: tt, e: 'io', p: stuckP, yaw: yW, lean: 0.08 + ln, roll: 0, sp: [0.05, 0, 0], hL: Wd(...wallPt(aW - 0.062, WH + 0.76, 0.035)), hR: Wd(...wallPt(aW + 0.04, WH + 0.74, 0.035)), wL: [0, 0, 0], wR: [0, 0, 0], gL: 0.35, gR: 0.35, sL: 0.9, sR: 0.9, cL: 1, cR: 1, eL: [0.2, -0.6, -1], eR: [0.2, -0.6, 1],
    fL: wallPt(aW - 0.03, WH - 0.46, 0.12), fR: wallPt(aW + 0.03, WH - 0.3, 0.12), fwL: 0, fwR: 0, fpL: -1.0, fpR: -1.0, kL: [0.5, 0.2, -1], kR: [0.5, 0.2, 1], tl: [0.15, 0.1, 0.2], hd: [0, 0, 0], brow: 0.8, lid: [0, 0.05], jaw: 0.2 }, o);
  const squat = (pt, yaw, o) => { const r = rightOf(yaw); return Object.assign({ p: [pt[0], pt[1] + 0.36, pt[2]], yaw, lean: 0.3, roll: 0, sp: [0.2, 0, 0], fL: [pt[0] - r[0] * 0.13, pt[1], pt[2] - r[2] * 0.13], fR: [pt[0] + r[0] * 0.13, pt[1], pt[2] + r[2] * 0.13], fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.3, -0.6], kR: [1, 0.3, 0.6] }, o); };
  const tuckF = { fL: Sp('p', 0.16, -0.24, -0.15), fR: Sp('p', 0.16, -0.24, 0.15), fwL: 0, fwR: 0 }, wLk = wallPt(aW - 0.035, WH + 0.6, 0.3), wTan = [Math.sin(aW), 0, -Math.cos(aW)], wIn = [-Math.cos(aW), 0, -Math.sin(aW)], azWall = azOf(wTan[0] * 1.5 + wIn[0] * 1.1, wTan[2] * 1.5 + wIn[2] * 1.1);
  const _b = new V3(), _a = new V3(), _e = new V3(), _h = new V3(), ZAX = new V3(0, 0, 1);

  /* ============ beat 11: the band. Finders keepers ============ */
  { const D15 = dialog(7.6, [[0, '2.15']]), tUp = D15.end + 0.45, tFig = tUp + 1.05, tReach = tFig + 0.75, tGrip = tReach + 0.45, tPull = tGrip + 0.75, HV = 0.52, tOff = tPull + 2 * HV + 0.3, tHold = tOff + 0.6, tLook = tHold + 0.95, tSlip = tLook + 1.5,
      tHang = tSlip + 0.65, tDangle = tSlip + 0.95, tOn = tDangle + 0.7, tWorn = tOn + 0.28, tFigOut = tOn + 1.08;
    const D16 = dialog(tOn + 1.3, [[0, '2.16']]), tDown = D16.end + 0.35, tBite = tDown + 1.75, tFlare = tBite + 0.9, D17 = dialog(tFlare + 1.1, [[0, '2.17', SP]]), tTurn = D17.t['2.17'] + 1.5, tLit = D17.end - 0.15;
    const D18 = dialog(D17.end + 0.45, [[0, '2.18', SP], [0.5, '2.19']]), tSpit = D18.t['2.19'] + 0.12, tX = D18.end + 0.45, D20 = dialog(tX + 3.3, [[0, '2.20']]), tRun = D20.end + 0.25, TR = 3.35, tTrip = tRun + 0.6 + TR, tLeap = tTrip + 1.6, tStick = tLeap + 0.34;
    const D21 = dialog(tStick + 1.0, [[0, '2.21', SP], [0.7, '2.22'], [0.5, '2.23', SP]]), T11 = D21.end + 1.0, t = Object.assign({}, D15.t, D16.t, D17.t, D18.t, D20.t, D21.t), e = Object.assign({}, D15.e, D16.e, D17.e, D18.e, D20.e, D21.e);
    const SQ = [2.38, 0, 1.79], LN = 0, BANK = 0.32, LOOKB = 0.95;
    const _hp = new V3(), _hq = new T.Quaternion(), _hs = new V3(), _pa = new V3(), _pb = new V3(), _u = new V3(), _n0 = new V3(), _e1 = new V3(), _r = new V3(), _c1 = new V3(), _c2 = new V3(), _n1 = new V3(), _n2 = new V3(), _pq = new T.Quaternion();
    const palm = (R, bone, out) => { R.b[bone].getWorldQuaternion(_pq); R.wp(bone, out); return out.add(_r.set(0, -0.08, 0).applyQuaternion(_pq)); };
    /* The band held: it goes where his hands have it. Channels on him: bw, how much the left hand has of it (1: both hands; 0: it hangs from the right alone) · bu, the way from its middle to his hands (his chest's frame) ·
       bn, which way it faces when one hand holds it. With both hands it passes through both palms. */
    const inHands = (R, tl, P, Q, S) => { palm(R, 'handR', _pa); palm(R, 'handL', _pb); const w = R.num('bw', tl, 0, 1); R.vec('bu', tl, _u, 0, 1, 0).transformDirection(R.sc.matrixWorld); R.vec('bn', tl, _n0, 1, 0, 0).transformDirection(R.sc.matrixWorld);
      _c1.copy(_pa).addScaledVector(_u, -RG); _n1.copy(_n0).addScaledVector(_u, -_n0.dot(_u)).normalize();
      _e1.subVectors(_pb, _pa); const half = _e1.length() / 2; _e1.normalize(); _r.copy(_u).addScaledVector(_e1, -_u.dot(_e1)).normalize(); _c2.addVectors(_pa, _pb).multiplyScalar(0.5).addScaledVector(_r, -Math.sqrt(Math.max(0, RG * RG - half * half))); _n2.crossVectors(_e1, _r); if (_n2.dot(_n1) < 0) _n2.negate();
      P.lerpVectors(_c1, _c2, w); _n1.lerp(_n2, w).normalize(); Q.setFromUnitVectors(ZAX, _n1); S.set(HS, HS, 1.9); };
    // on his upper arm: hanging from it (k: 0: its inner edge on top of the arm, the rest of it below), to shut round it where the one he wears will be (k: 1)
    const onArm = (R, k, P, Q, S) => { R.wp('armL', _a); R.wp('foreL', _e); _n2.subVectors(_e, _a).normalize(); armBand(_c2); _n1.set(_n2.x, 0, _n2.z).normalize(); _c1.set(_c2.x, _c2.y - ((0.186 - 0.034) * HS - 0.066), _c2.z);
      P.lerpVectors(_c1, _c2, k); _n1.lerp(_n2, k).normalize(); Q.setFromUnitVectors(ZAX, _n1); const sc = lerp(HS, 0.355, k); S.set(sc, sc, lerp(1.9, 0.735, k)); };
    // face down where he fell, the fig still in his fist
    const K = [Object.assign({}, REST, { t: 0, e: 'hold', show: 1, sash: 1, pack: 1, pk: [0, 0], band: 0, form: 0, cL: 0, cR: 0, cg: 0, p: [L0[0], 0.14, L0[2]], yaw: PI, lean: HP - 0.04, roll: 0, sp: [0, 0, 0], hL: [0.06, 0.42, -0.36], hR: [0.06, 0.4, 0.38], eL: [0, -0.3, -1], eR: [0, -0.3, 1], gL: 1, gR: 0.1, sL: 0.1, sR: 0.6,
      fL: Sp('p', -0.3, -0.34, -0.14), fR: Sp('p', -0.2, -0.42, 0.16), kL: [-1, 0, -0.2], kR: [-1, 0, 0.2], fwL: 0, fwR: 0, fpL: 0.6, fpR: 0.6, hd: [-0.35, 0.6, 0], lid: [1, 0.6], jaw: 0.1, brow: -0.1, tl: [0.2, 0.05, 0.1] })], m = (tt, o) => K.push(Object.assign({ t: tt, e: 'io' }, o));
    m(1.3, { lid: [1, 0.6] }); m(1.8, { lid: [0.5, 0.3], brow: -0.3, hd: [-0.4, 0.5, 0], hL: Wd(1.42, 0.04, 2.14), hR: Wd(1.42, 0.03, 1.43) });
    m(2.45, { p: [2.02, 0.36, 1.79], lean: 0.95, sp: [0.1, 0, 0], fL: [2.38, 0, 1.92], fR: [2.38, 0, 1.66], fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.3, -0.6], kR: [1, 0.3, 0.6], hd: [-0.5, 0, 0], eL: REST.eL, eR: REST.eR });
    m(3.1, squat(SQ, PI, { hL: [0.3, -0.18, -0.24], hR: [0.3, -0.25, 0.24], gR: 0.4, sR: 0.2, hd: [-0.1, 0, 0], lid: [0.3, 0.3], brow: -0.2, jaw: 0, tl: [0.5, 0.2, 0.3] }));
    m(3.9, { hL: [0.36, 0.26, -0.12], gL: 0.72, hd: [0.12, 0.25, 0], brow: 0.85, lid: [0.05, 0.1], jaw: 0.3 }); m(4.9, { hL: [0.36, 0.26, -0.12], gL: 0.72, hd: [0.12, 0.25, 0] });      // still got it
    const lkB = lookHd(up3(SQ, 0.36), PI, 1, [-0.05, 0.75, 0.42]); m(5.5, { hL: [0.26, -0.05, -0.22], gL: 1, hd: lkB, brow: 0.5, jaw: 0.1, lid: [0.1, 0.1] }); m(6.3, { hd: lkB });      // and then: something gold, in the light
    held(K, 6.4, 'p', 'lean', 'sp', 'fL', 'fR', 'hR', 'kL', 'kR', 'sR', 'gR', 'eR', 'tl'); K.push(stand(6.9, 1, SQ, PI, { set: { hL: [0.26, -0.05, -0.22], gL: 1, hR: HANGM.hR, hd: lookHd(up3(SQ, 0.66), PI, 1, EYES), brow: 0.6, lid: [0.1, 0.1], tl: [0.5, 0.2, 0.3] } }));
    for (const q of walk(1, 7.1, 1.25, lineTo(SQ, A1), { hands: 'L', hz: 0.345 })) K.push(q);
    m(t['2.15'] + 0.1, { hd: lookHd(up3(A1, 0.66), PI, 1, EYES), brow: 0.8 }); m(e['2.15'] - 1.0, { hR: [0.32, 0.26, 0.3], gR: 0.1, sR: 0.7, eR: [-0.3, -0.8, 0.6] }); m(e['2.15'] - 0.1, { hR: [0.32, 0.26, 0.3] });      // "Nice kitty": a small wave, to be on the safe side
    /* Up onto the plinth beside the banded paw; and the band. Told so that it can be followed:
         the fig goes between his teeth (he wants both hands);
         both hands on the band, and three heaves along the stone leg and off over the toes, shuffling sideways with it (it is a hoop to him: it was made for her);
         up with it in both hands, in front of his face; down against his chest, and a look each way;
         one hand holds it up by its top, the other arm goes through it to the shoulder; let go, and it hangs from his arm like a hoop on a peg;
         and it shuts on his arm (it fits itself to whoever wears it). Then the fig out of his mouth, to say whose it is. */
    const KA = [-0.15, 0.5, 1.0], KB = [0.92, 0.5, 1.02], yB = 0.17, yB2 = -0.44, XS = [-0.05, 0.27, 0.6, 0.99], HS = 1.4, RG = 0.186 * HS + 0.02, _qy = new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), HP);
    // the band on the stone leg: how far along it has been dragged, how far it tips the way it is pulled, how much it has opened to pass the paw
    const ringX = (tl) => { let x = XS[0]; for (let i = 0; i < 3; i++) x += (XS[i + 1] - XS[i]) * EASE.out(sat((tl - tPull - i * HV) / 0.3)); return x; };
    const onPaw = (tl, P, Q, S) => { const x = ringX(tl), u = sstep(-0.02, 0.3, x), v = sstep(0.74, 0.99, x); let tip = 0; for (let i = 0; i < 3; i++) { const w = sat((tl - tPull - i * HV) / 0.42); tip += 0.2 * Math.sin(PI * w) * (1 - 0.5 * w); }
      S.set(lerp(1.32, 1.5, u), lerp(1.1, 1.25, u), 1.9); P.set(x, lerp(0.655, 0.6, u) - 0.06 * v, 0.42); Q.setFromAxisAngle(ZAX, -tip).multiply(_qy); };
    const _rp = new V3(), _rq = new T.Quaternion(), _rs = new V3(), rim = (tl, deg, out) => { onPaw(tl, _rp, _rq, _rs); const a = (90 + deg) * DEG; return out.set(0.22 * Math.cos(a), 0.22 * Math.sin(a), 0).multiply(_rs).applyQuaternion(_rq).add(_rp); };      // a point on its outer edge, deg round from its top towards him
    const gripAt = (tl, lift = 0) => { rim(tl, -14, _a); rim(tl, 16, _e); return { hR: Wd(_a.x + 0.06, _a.y + 0.05 + lift, _a.z + 0.06), hL: Wd(_e.x - 0.06, _e.y + 0.05 + lift, _e.z + 0.06) }; };      // his wrists, for hands laid over it there
    held(K, tUp - 0.02, 'p', 'yaw', 'lean', 'fL', 'fR', 'hR', 'eR', 'gR', 'sR', 'sp', 'kL', 'kR', 'fwL', 'fwR'); m(tUp + 0.2, { e: 'in', p: up3(A1, 0.47), lean: 0.35, hR: [0.36, 0.12, 0.36], gR: 0.4, eR: REST.eR, hd: [0.2, 0, 0] });
    for (const q of arc(tUp + 0.2, 0.42, up3(A1, 0.47), [KA[0], KA[1] + 0.3, KA[2]], 0.5, 5)) K.push(q); m(tUp + 0.3, Object.assign({ e: 'out', yaw: PI * 0.85 }, tuckF)); m(tUp + 0.5, Object.assign({ e: 'lin', yaw: PI * 0.6 }, tuckF));
    m(tUp + 0.62, squat(KA, HP, { e: 'lin', p: [KA[0], KA[1] + 0.3, KA[2]], lean: 0.4 })); m(tUp + 0.85, squat(KA, HP, { e: 'out', hR: [0.3, -0.22, 0.24], hL: [0.24, -0.1, -0.24], hd: [0.35, -0.1, 0], brow: 0.6, lid: [0.1, 0.1], tl: [0.5, 0.2, 0.3] }));
    // the fig: a look at it, a look at the gold, and between his teeth it goes
    const MTH = [[0.236, 0.079, -0.103], [0.231, 0.085, -0.127], [0.232, 0.08, -0.098]], MTA = [[0.287, 0.06, -0.104], [0.282, 0.065, -0.133], [0.284, 0.069, -0.105]], WM = [-0.5, -0.5, 0];      /* where his left wrist is, each of the three times, for the fig in that fist to be where his teeth have it (MTH), and a hand's breadth out in front of that (MTA): it goes in and comes out along its own length. WM: the wrist bent so that the fig points into his mouth. Found with tools/reach.py */
    m(0, { e: 'hold', wL: [0, 0, 0] });
    m(tFig - 0.25, { hd: [0.35, -0.1, 0], hL: [0.24, -0.1, -0.24] }); held(K, tFig, 'eL', 'jaw', 'gL', 'sL'); m(tFig, { hL: [0.38, 0.13, -0.15], hd: [0.25, 0.3, 0], brow: 0.4, wL: [0, 0, 0], gL: 1 }); m(tFig + 0.17, { hL: MTA[0], wL: WM, eL: [-0.2, -0.6, -1], jaw: 0.75, hd: [0.1, 0, 0] }); m(tFig + 0.24, { hL: MTH[0] }); m(tFig + 0.38, { hL: MTH[0], jaw: 0.1, gL: 1 }); m(tFig + 0.43, { gL: 0.25 }); m(tFig + 0.52, { hL: [0.3, 0.08, -0.17], wL: WM }); held(K, tFig + 0.45, 'gR', 'sR', 'eR', 'sL', 'eL'); m(tFig + 0.65, { hL: [0.4, 0.05, -0.34], hR: [0.4, -0.05, 0.34], wL: [0, 0, 0] });      /* (out round his own chest, not through it) */
    // both hands out to it; on it (it is warm: it lights); a look up at her face, in case
    m(tReach, Object.assign({ lean: 0.5, sp: [0.3, -0.1, 0], gR: 0.15, gL: 0.15, sR: 0.6, sL: 0.6, eL: [-0.3, 0.3, -1], eR: [-0.3, 0.3, 1], hd: [0.35, -0.1, 0], brow: 0.8, lid: [0.05, 0.1] }, gripAt(0, 0.08)));
    m(tGrip, Object.assign({ gR: 0.55, gL: 0.55, sR: 0.2, sL: 0.2 }, gripAt(0)));
    const lkS = lookHd(up3(KA, 0.36), HP, 1, EYES); m(tGrip + 0.12, { hd: [0.35, -0.1, 0], brow: 0.95, lid: [0, 0] }); m(tGrip + 0.36, { hd: lkS }); m(tGrip + 0.56, { hd: lkS }); m(tPull - 0.08, { hd: [0.35, -0.2, 0], brow: -0.4, lid: [0.3, 0.3] });
    // three heaves: he goes sideways with it, a foot at a time
    held(K, tPull - 0.14, 'p', 'roll', 'sp', 'fL', 'fR', 'lean');
    for (let i = 0; i < 3; i++) { const t0 = tPull + i * HV, xa = XS[i] - 0.1, xb = Math.min(XS[i + 1] - 0.1, 0.84), z = KA[2];
      m(t0 - 0.1, { p: [xa - 0.05, 0.86, z], roll: -0.1, sp: [0.3, 0.14, 0] });      // gathering himself
      K.push({ t: t0 + 0.02, e: 'lin', fR: [xa + 0.13, 0.5, z] }, { t: t0 + 0.09, e: 'lin', fR: [(xa + xb) / 2 + 0.13, 0.535, z] }, { t: t0 + 0.16, e: 'lin', fR: [xb + 0.13, 0.5, z] });
      K.push({ t: t0 + 0.17, e: 'lin', fL: [xa - 0.13, 0.5, z] }, { t: t0 + 0.24, e: 'lin', fL: [(xa + xb) / 2 - 0.13, 0.535, z] }, { t: t0 + 0.31, e: 'lin', fL: [xb - 0.13, 0.5, z] });
      m(t0 + 0.28, { e: 'out', p: [xb + 0.04, 0.88, z], roll: 0.2, sp: [0.3, -0.3, 0.1], brow: -0.7, lid: [0.6, 0.6], hd: [0.3, -0.3, 0] });
      if (i < 2) m(t0 + 0.42, { p: [xb, 0.86, z], roll: 0, sp: [0.3, -0.05, 0], brow: -0.4, lid: [0.3, 0.3], hd: [0.35, -0.2, 0] }); }
    for (let tt = tGrip + 0.05; tt < tOff - 0.02; tt += 0.05) K.push(Object.assign({ t: tt, e: 'lin' }, gripAt(tt))); K.push(Object.assign({ t: tOff, e: 'lin' }, gripAt(tOff)));      // his hands stay on it all the way
    // it comes off the toes, and takes him with it: a hop round, and there he stands with it in both hands
    K.push({ t: tOff, e: 'hold', bu: [0, 1, 0], bn: [1, 0, 0], bw: 1 }); held(K, tOff, 'yaw', 'lean', 'fwL', 'fwR', 'fpL', 'fpR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'kL', 'kR', 'jaw', 'tl');
    m(tOff + 0.06, { e: 'lin', hL: [0.36, -0.1, -0.3], hR: [0.36, -0.1, 0.3] });      /* (his hands come away low: straight from the paw to where they are going, the right one went through the fig in his teeth) */
    m(tOff + 0.13, { e: 'out', p: [0.9, 1.22, 1.01], yaw: lerp(HP, yB, 0.55), lean: 0.1, roll: 0, sp: [0, 0, 0], fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0, hL: [0.3, 0.1, -0.28], hR: [0.3, 0.1, 0.28], eL: REST.eL, eR: REST.eR, gL: 0.6, gR: 0.6, brow: 0.95, lid: [0, 0], hd: [0.2, 0, 0] });
    K.push(stand(tOff + 0.32, 1, KB, yB, { h: 0.58, set: { e: 'lin', lean: 0.15, hL: [0.3, 0.1, -0.28], hR: [0.3, 0.1, 0.28], gL: 0.6, gR: 0.6, sL: 0.2, sR: 0.2, hd: [0.2, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.3, tl: [0.5, 0.2, 0.3] } }));
    m(tHold, { p: up3(KB, 0.655), lean: 0, hL: [0.34, 0.3, -0.28], hR: [0.34, 0.3, 0.28], hd: [-0.05, 0, 0] }); m(tHold + 0.6, { hL: [0.34, 0.3, -0.28], hR: [0.34, 0.3, 0.28], hd: [-0.05, 0, 0], bu: [0, 1, 0] });      // up, in front of his face: gold
    // down against his chest: his, now. A look each way
    m(tLook - 0.2, { hL: [0.2, -0.03, -0.28], hR: [0.2, -0.03, 0.28], bu: [-0.25, 1, 0], sp: [0.15, 0, 0], hd: [0.1, 0, 0], brow: 0.3, lid: [0.3, 0.3] });
    m(tLook, { hd: [0.1, 0, 0] }); m(tLook + 0.3, { hd: [0.05, 0.95, 0], lid: [0.35, 0.3], brow: 0.3 }); m(tLook + 0.55, { hd: [0.05, 0.95, 0] }); m(tLook + 0.9, { hd: [0.05, -0.95, 0] }); m(tLook + 1.15, { hd: [0.05, -0.95, 0] }); m(tLook + 1.4, { hd: [0.2, 0.2, 0], brow: 0.6, lid: [0.1, 0.1] });
    // he turns his back on her with it (a foot at a time);
    { const r2 = rightOf(yB2), t0 = tSlip - 0.62, fR2 = [KB[0] + r2[0] * 0.09, 0.5, KB[2] + r2[2] * 0.09], fL2 = [KB[0] - r2[0] * 0.09, 0.5, KB[2] - r2[2] * 0.09];
      held(K, t0, 'yaw', 'fL', 'fR'); K.push({ t: t0 + 0.3, e: 'io', yaw: yB2 }, { t: t0 + 0.07, e: 'lin', fR: up3(fR2, 0.035) }, { t: t0 + 0.14, e: 'lin', fR: fR2 });
      held(K, t0 + 0.16, 'fL'); K.push({ t: t0 + 0.23, e: 'lin', fL: up3(fL2, 0.035) }, { t: t0 + 0.3, e: 'lin', fL: fL2 }); }
    // held up by its top in one hand; the other arm through it to the shoulder; and let go
    held(K, tSlip - 0.45, 'hL', 'hR', 'bu', 'bn', 'sp', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR'); K.push({ t: tSlip - 0.42, e: 'io', bw: 1 }, { t: tSlip - 0.22, e: 'io', bw: 0 });
    m(tSlip - 0.1, { hR: [0.36, 0.1, -0.16], eR: [0.5, -0.4, 1], bu: [0, 1, 0], bn: [1, 0, 0], hL: [0.08, -0.3, -0.3], gL: 0.12, sL: 0.1, eL: [0, -1, -0.3], sp: [0.12, 0.1, 0], hd: [0.3, 0.3, 0] });
    m(tSlip + 0.3, { e: 'out', hL: [0.6, -0.2, -0.2], hd: [0.3, 0.3, 0] }); m(tHang, { hR: [0.24, 0.12, -0.18], eR: [0.5, -0.4, 1], hL: [0.6, -0.08, -0.2], hd: [0.25, 0.3, 0] }); m(tHang + 0.12, { hR: [0.38, 0.02, 0.02], hd: [0.3, 0.4, 0] });      /* (the hand that lets go comes away forwards, and his head turns after it has gone: turning at once, he swept the fig in his teeth through that hand) */
    m(tDangle, { hR: [0.2, -0.3, 0.28], gR: 0.4, eR: REST.eR, hL: [0.2, 0.05, -0.88], sp: [0.05, 0.3, -0.08], hd: [0.45, 1.25, 0.15], brow: 0.4, lid: [0.15, 0.15] });      // it hangs from his arm like a hoop on a peg
    m(tDangle + 0.25, { hL: [0.2, 0.13, -0.87] }); m(tDangle + 0.42, { hL: [0.2, 0.04, -0.88] }); m(tOn - 0.05, { hL: [0.2, 0.05, -0.88], hd: [0.45, 1.25, 0.15] });      // (a shake of the arm: far too big)
    // it shuts on his arm: a start; a long look; he tries it: a fist, the arm bent. It fits
    K.push({ t: tWorn, e: 'hold', band: 1 });
    held(K, tOn, 'p', 'sp'); m(tOn + 0.12, { e: 'out', p: up3(KB, 0.68), sp: [-0.08, 0.3, -0.05], hd: [0.35, 1.2, 0], brow: 0.95, lid: [0, 0] }); m(tOn + 0.3, { p: up3(KB, 0.655) });
    m(tOn + 0.55, { hd: [0.35, 1.2, 0], hL: [0.2, 0.05, -0.88], eL: [0, -1, -0.3], gL: 0.12 }); m(tOn + 0.82, { hL: [0.12, 0.2, -0.45], eL: [-0.3, -0.5, -1], gL: 1, sp: [0, 0.1, 0], hd: [0.1, 0.6, 0], brow: 0.7, lid: [0.1, 0.1] });
    // the fig out of his mouth, to say so
    held(K, tFigOut - 0.3, 'jaw'); m(tFigOut - 0.26, { wL: [0, 0, 0] }); m(tFigOut - 0.1, { hL: MTH[1], wL: WM, eL: [-0.2, -0.6, -1], gL: 0.25, hd: [0.1, 0.1, 0], jaw: 0.1 }); m(tFigOut - 0.02, { jaw: 0.1 }); m(tFigOut + 0.02, { gL: 1, hL: MTH[1] }); m(tFigOut + 0.07, { jaw: 0.7 }); m(tFigOut + 0.13, { hL: MTA[1], wL: WM, eL: [-0.2, -0.6, -1], hd: [0.1, 0.1, 0] }); m(tOn + 1.3, { wL: [0, 0, 0] });
    m(tOn + 1.3, { hR: [0.3, -0.18, 0.26], gR: 0.4, sR: 0.2, hL: [0.3, -0.12, -0.34], eL: REST.eL, sp: [0, 0.15, 0], hd: [0.3, 0.95, 0.1], brow: 0.85, lid: [0.05, 0.1], jaw: 0.2 });      // (the fig low, clear of his face; a look at his arm, then at nobody in particular: his)
    m(t['2.16'] + 0.45, { hd: [0.3, 0.95, 0.1] }); m(t['2.16'] + 0.8, { hd: [0.05, 0.55, 0], brow: 0.6, lid: [0.3, 0.3] }); m(e['2.16'] + 0.1, { hL: [0.3, -0.12, -0.34], hd: [0.05, 0.55, 0] });
    // down off the plinth and away with it, and a bite of fig on the way
    held(K, tDown, 'p', 'yaw', 'lean', 'sp', 'fL', 'fR', 'hL', 'hR', 'hd', 'kL', 'kR', 'gR', 'sR', 'fwL', 'fwR', 'fpL', 'fpR'); m(tDown + 0.2, { e: 'lin', p: [KB[0] - 0.06, KB[1] + 0.7, KB[2] + 0.06], lean: 0.1, fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 }); K.push(stand(tDown + 0.4, 1, [KB[0] - 0.12, KB[1], KB[2] + 0.12], -HP, { set: { hL: [0.26, -0.05, -0.22], gL: 1, hR: HANGM.hR, hd: [0.1, 0, 0], brow: 0.6, tl: [0.5, 0.2, 0.3] } }));
    m(tDown + 0.55, { e: 'in', p: [KB[0] - 0.12, KB[1] + 0.5, KB[2] + 0.2], lean: 0.25 }); for (const q of arc(tDown + 0.55, 0.4, [KB[0] - 0.12, KB[1] + 0.5, KB[2] + 0.2], up3(F1, 0.56), 0.18, 5)) K.push(q); m(tDown + 0.75, Object.assign({ e: 'lin' }, tuckF));
    K.push(stand(tDown + 0.95, 1, F1, -HP, { set: { e: 'lin', p: up3(F1, 0.56), lean: 0.25, hL: [0.26, -0.05, -0.22], gL: 1, hR: HANGM.hR, tl: [0.5, 0.2, 0.3] } })); m(tDown + 1.1, { e: 'out', p: up3(F1, 0.655), lean: 0.05 });
    for (const q of walk(1, tDown + 1.15, 1.25, lineTo(F1, F2), { hands: 'L', hz: 0.345 })) K.push(q);
    m(tBite - 0.45, { hL: [0.38, 0.13, -0.15], hd: [0.1, 0, 0], wL: [0, 0, 0] }); m(tBite - 0.2, { hL: MTA[2], wL: WM, eL: [-0.2, -0.6, -1], jaw: 0.75, hd: [0.1, 0, 0] }); m(tBite - 0.1, { hL: MTH[2] }); m(tBite + 0.1, { hL: MTH[2], jaw: 0.1, gL: 1 }); m(tBite + 0.16, { gL: 0.25 }); m(tBite + 0.3, { hL: [0.3, 0.08, -0.17], wL: WM }); m(tBite + 0.6, { hL: HANGM.hL, eL: REST.eL, gL: REST.gL, wL: [0, 0, 0], brow: 0.5, lid: [0.4, 0.3], hd: [-0.15, 0.2, 0] });
    // the band lights; he stops; a voice; he turns round, and goes back into the light to see who
    held(K, tFlare, 'look'); m(tFlare - 0.1, { hd: [-0.15, 0.2, 0], brow: 0.5, lid: [0.4, 0.3] }); m(tFlare + 0.18, { e: 'out', hd: [0, 0, 0], brow: 0.95, lid: [0, 0], sp: [-0.06, 0, 0] }); m(t['2.17'] + 0.5, { hd: [0, 0.25, 0], look: [0, 0.4] }); m(tTurn - 0.1, { hd: [0, 0.6, 0], look: [0, 0.5] });
    held(K, tTurn, 'p', 'yaw', 'fL', 'fR', 'lean', 'hL', 'hR', 'sp', 'fwL', 'fwR'); m(tTurn + 0.3, { e: 'lin', p: up3(F2, 0.77), fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 }); K.push(stand(tTurn + 0.6, 1, F2, PI, { set: { ...HANGM, hd: lookHd(up3(F2, 0.66), PI, 1, EYES), brow: 0.9, lid: [0, 0], jaw: 0.3, look: [0, 0], tl: [0.5, 0.2, 0.3] } }));
    for (const q of walk(1, tLit - 1.55, 0.7, lineTo(F2, F3), { hz: 0.345 })) K.push(q);
    m(tLit - 0.78, { e: 'in', p: up3(F3, 0.5), lean: 0.3, hL: [0.3, -0.1, -0.3], hR: [0.3, -0.1, 0.3] }); for (const q of arc(tLit - 0.78, 0.45, up3(F3, 0.5), [S0[0], S0[1] + 0.56, S0[2]], 0.45, 5)) K.push(q); m(tLit - 0.67, Object.assign({ e: 'out' }, tuckF)); m(tLit - 0.45, Object.assign({ e: 'lin' }, tuckF));
    const hS = [S0[0], S0[1] + 0.66, S0[2]], lkE = lookHd(hS, yS, 1, EYES);
    K.push(stand(tLit - 0.33, 1, S0, yS, { set: { e: 'lin', p: [S0[0], S0[1] + 0.56, S0[2]], lean: 0.25, ...HANGM, jaw: 0.3, hd: [-0.3, 0, 0], brow: 0.9, lid: [0, 0], tl: [0.5, 0.2, 0.3] } })); m(tLit - 0.12, { e: 'out', p: hS, lean: 0.0, hd: lkE });
    m(t['2.18'] + 0.4, { hd: [lkE[0], lkE[1], 0.2], brow: 0.6 }); m(e['2.18'] - 0.3, { hd: [lkE[0], lkE[1], 0.2] });
    m(t['2.19'] - 0.05, { hd: lkE, jaw: 0.3, brow: 0.95 }); m(tSpit, { e: 'out', jaw: 0.8 }); m(tSpit + 0.4, { jaw: 0.1, hd: [0, 0.8, 0] }); m(tSpit + 0.85, { hd: [0, -0.8, 0] }); m(e['2.19'] + 0.2, { hd: [lkE[0] * 0.5, 0, 0], jaw: 0 });
    // the band's light goes through him: fur, eyes, tail, claws
    held(K, tX + 0.1, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'sp', 'tl', 'hd', 'brow', 'lid', 'jaw'); K.push({ t: tX + 0.25, e: 'lin', form: 0 }, { t: tX + 2.7, e: 'lin', form: 1 });
    m(tX + 0.35, { hL: [0.36, 0.18, -0.24], hd: [0.1, 0.55, 0], brow: 0.95, lid: [0, 0], jaw: 0.3 });
    for (let i = 0; i < 16; i++) m(tX + 0.55 + i * 0.12, { e: 'lin', sp: [0.06 * (i % 2 ? 1 : -1), 0, 0.07 * (i % 2 ? -1 : 1)] });
    m(tX + 1.2, { hL: [0.42, 0.28, -0.2], hR: [0.42, 0.28, 0.2], eL: [-0.2, -0.8, -0.6], eR: [-0.2, -0.8, 0.6], gL: 0.08, gR: 0.08, sL: 1, sR: 1, hd: [0.15, 0, 0], jaw: 0.9 });
    K.push({ t: tX + 1.38, e: 'lin', cL: 0, cg: 0 }, { t: tX + 1.46, e: 'out', cL: 1, cg: 2.2 }, { t: tX + 1.78, e: 'lin', cR: 0 }, { t: tX + 1.86, e: 'out', cR: 1, cg: 2.2 }, { t: tX + 3.0, e: 'io', cg: 0.25 });
    m(tX + 1.5, { hd: [0.15, 0.3, 0] }); m(tX + 1.9, { hd: [0.15, -0.3, 0] });
    m(tX + 2.5, { sp: [0, 0, 0], hd: [0.2, -0.95, 0], tl: [0.95, 0.3, 0.9], hL: [0.3, 0.1, -0.4], hR: [0.1, -0.1, 0.45], jaw: 1 }); m(tX + 3.1, { hd: [0.2, -0.95, 0], jaw: 0.4 });
    m(t['2.20'], { hL: [0.42, 0.3, -0.2], hR: [0.42, 0.3, 0.2], hd: [0.15, 0, 0], brow: 0.95, lid: [0, 0], jaw: 0.2, tl: [0.6, 0.2, 0.5] }); m(t['2.20'] + 1.0, { hL: [0.42, 0.3, -0.2], hR: [0.42, 0.3, 0.2] });
    m(t['2.20'] + 1.35, { hd: [0.25, -0.95, 0], hL: [0.3, 0.1, -0.42], hR: [0.05, -0.2, 0.45], tl: [0.95, 0.35, 0.9] }); m(t['2.20'] + 2.2, { hd: [0.25, -0.95, 0] }); m(t['2.20'] + 2.6, { hd: [0.25, 0.95, 0], hL: [0.05, -0.2, -0.45], hR: [0.3, 0.1, 0.42], tl: [0.95, -0.35, 0.9] }); m(e['2.20'], { hd: [0.25, 0.95, 0] });
    /* Off the plinth, and round and round. One line across the floor, from the plinth to the wall he ends on: out along it, twice round to his left (the side he keeps looking back over, at the tail that keeps coming),
       and on along the same line. Coming out of the second lap the tail swings forward between his legs and his foot comes down on the end of it: he goes on without his feet, flat on his front, and slides.
       Up on his hands; one more look back (it is still there); and up the nearest thing, which is the wall. */
    const RC = 0.95, CC = [3.0, 0, 0.25], G0 = [1.95, 0, CC[2] + RC], WT = [stuckP[0], 0, stuckP[2]], dCT = Math.hypot(WT[0] - CC[0], WT[2] - CC[2]), dlt = Math.atan2(WT[2] - CC[2], WT[0] - CC[0]) + Math.acos(RC / dCT) - HP;      // dlt: how far short of two full laps he leaves the circle, to be heading for that spot on the wall
    const L1 = CC[0] - G0[0], L2 = RC * (2 * TAU - dlt), L3 = 0.8, aE = HP + dlt, uW = [Math.sin(aE), 0, -Math.cos(aE)], PE = [CC[0] + RC * Math.cos(aE), 0, CC[2] + RC * Math.sin(aE)], STR = 0.68;
    const way = pathOf((u) => { const d = u * (L1 + L2 + L3); if (d < L1) return [G0[0] + d, 0, G0[2]]; if (d < L1 + L2) { const a = HP - (d - L1) / RC; return [CC[0] + RC * Math.cos(a), 0, CC[2] + RC * Math.sin(a)]; } return add3(PE, uW, d - L1 - L2); }, 400);
    const E0 = way.at(way.len), yH = dirYaw(uW[0], uW[2]), rH = rightOf(yH), al = (d, y, sd = 0) => [E0[0] + uW[0] * d + rH[0] * sd, y, E0[2] + uW[2] * d + rH[2] * sd], G2 = al(1.05, 0), tR0 = tRun + 0.6, vR = way.len / TR, tAt = (d) => tR0 + d / vR, nSt = Math.max(2, Math.round(way.len / STR) + 1);
    const tIn = tAt(L1), tOut = tAt(L1 + L2), tLap = (tOut - tIn) / 2, yG = dirYaw(G0[0] - S0[0], G0[2] - S0[2]);
    // it is behind him; he spins round to get away from it, and goes
    held(K, tRun, 'p', 'yaw', 'lean', 'fL', 'fR', 'hL', 'hR', 'hd', 'sp', 'tl', 'fwL', 'fwR', 'jaw', 'eL', 'eR', 'roll'); m(tRun + 0.24, { e: 'in', p: [S0[0], S0[1] + 0.46, S0[2]], lean: 0.35, yaw: yG, hd: [0, 0, 0], hL: [0.3, 0.1, -0.36], hR: [0.3, 0.1, 0.36] });
    for (const q of arc(tRun + 0.24, 0.36, [S0[0], S0[1] + 0.46, S0[2]], up3(G0, 0.57), 0.3, 5)) K.push(q); m(tRun + 0.34, Object.assign({ e: 'out' }, tuckF)); m(tRun + 0.5, Object.assign({ e: 'lin' }, tuckF));
    for (const q of walk(1, tR0, TR, way, { gait: 'run', hands: false, stride: STR })) K.push(q);
    // his arms in the air, one and then the other, all the way round
    for (let i = 0; tRun + 0.4 + i * 0.15 < tTrip - 0.05; i++) m(tRun + 0.4 + i * 0.15, { hL: [0.15 + (i % 2) * 0.15, 0.62 - (i % 2) * 0.14, -0.46], hR: [0.3 - (i % 2) * 0.15, 0.48 + (i % 2) * 0.14, 0.46], eL: [-0.2, -0.8, -0.6], eR: [-0.2, -0.8, 0.6], jaw: (i * 0.15 < 0.75 || tRun + 0.4 + i * 0.15 > tTrip - 1.25) ? 0.85 : 0.4, brow: 0.95, lid: [0, 0] });      /* (mouth wide while he yells; panting between) */
    // leaning into the turn; and looking back over that shoulder, each time round: ahead, back at it, ahead, back at it
    K.push({ t: tIn - 0.12, e: 'io', roll: 0 }, { t: tIn + 0.2, e: 'io', roll: -BANK }, { t: tOut - 0.2, e: 'io', roll: -BANK }, { t: tOut + 0.1, e: 'io', roll: 0 });
    const AH = [0.05, 0, 0], BK = [0.1, LOOKB, 0]; for (const [tt, h] of [[tR0, AH], [tIn + 0.1, AH], [tIn + 0.3, BK], [tIn + tLap * 0.55, BK], [tIn + tLap * 0.7, AH], [tIn + tLap, AH], [tIn + tLap + 0.2, BK], [tIn + tLap * 1.6, BK], [tIn + tLap * 1.75, AH], [tOut - 0.1, AH], [tOut + 0.08, BK], [tTrip - 0.02, BK]]) m(tt, { hd: h });
    K.push({ t: tRun + 0.3, e: 'io', tl: [0.6, 0.1, 0.9] }, { t: tTrip - 0.3, e: 'io', tl: [0.6, 0.1, 0.9] });
    // the tail: round and forward past his right leg (the side we see) and along the floor ahead of him, and his right foot comes down on it
    K.push({ t: tTrip - 0.5, e: 'hold', tlp: Wd(...al(0.42, 0.02, 0.09)) }, { t: tTrip - 0.36, e: 'lin', tlw: 0 }, { t: tTrip - 0.08, e: 'out', tlw: 1 }, { t: tTrip + 0.2, e: 'lin', tlw: 1 }, { t: tTrip + 0.45, e: 'io', tlw: 0 });
    // and over he goes: the feet stay where they are for as long as they can, and the rest of him carries on; down flat, and along the floor
    held(K, tTrip, 'fwL', 'fwR', 'sp', 'kL', 'kR', 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'fpL', 'fpR'); K.push({ t: tTrip + 0.1, e: 'lin', fL: al(0, 0, -0.09), fR: al(0, 0, 0.09), fwL: 1, fwR: 1 });
    m(tTrip + 0.04, { hd: [-0.25, 0, 0], jaw: 1, brow: 0.95, lid: [0, 0] });
    m(tTrip + 0.15, { e: 'lin', p: al(0.42, 0.5), yaw: yH, lean: 0.85, sp: [0.1, 0, 0], hL: [0.34, 0.34, -0.3], hR: [0.34, 0.34, 0.3], eL: REST.eL, eR: REST.eR, gL: 0.1, gR: 0.1, sL: 1, sR: 1, tl: [0.3, 0.05, 0.3] });
    m(tTrip + 0.3, { e: 'lin', p: al(0.8, 0.15), lean: HP - 0.06, sp: [0, 0, 0], hL: [0.06, 0.42, -0.36], hR: [0.06, 0.4, 0.38], eL: [0, -0.3, -1], eR: [0, -0.3, 1], fL: Sp('p', -0.3, -0.34, -0.14), fR: Sp('p', -0.2, -0.42, 0.16), kL: [-1, 0, -0.2], kR: [-1, 0, 0.2], fwL: 0, fwR: 0, fpL: 0.6, fpR: 0.6, hd: [-0.5, 0, 0], jaw: 0.9 });
    m(tTrip + 0.38, { e: 'out', p: al(0.9, 0.2) }); m(tTrip + 0.48, { e: 'in', p: al(0.97, 0.15) }); m(tTrip + 0.75, { e: 'out', p: al(1.02, 0.15), hd: [-0.1, 0, 0], lid: [1, 0.8], jaw: 0.2, brow: -0.2, tl: [0.3, 0.14, 0.5] });
    m(tTrip + 0.9, { hd: [-0.1, 0, 0], lid: [1, 0.8] }); m(tTrip + 1.08, { e: 'out', hd: [-0.45, LOOKB, 0], lid: [0, 0], brow: 0.95, jaw: 0.6, sp: [-0.25, 0, 0] }); m(tTrip + 1.2, { hd: [-0.45, LOOKB, 0], jaw: 0.9 });
    held(K, tTrip + 1.2, 'p', 'lean', 'fL', 'fR', 'hL', 'hR', 'kL', 'kR', 'fwL', 'fwR', 'fpL', 'fpR', 'eL', 'eR', 'sp', 'gL', 'gR', 'sL', 'sR');
    m(tTrip + 1.29, { e: 'lin', fL: al(0.7, 0.14, -0.13), fR: al(0.7, 0.14, 0.13), fwL: 1, fwR: 1, fpL: 0, fpR: 0 });      /* (the feet level before they are put down: toes first went into the floor) */
    m(tTrip + 1.36, { e: 'lin', p: al(1.0, 0.36), lean: 0.95, sp: [0.1, 0, 0], fL: al(0.72, 0, -0.13), fR: al(0.72, 0, 0.13), fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.3, -0.6], kR: [1, 0.3, 0.6], hd: [-0.5, 0, 0], eL: REST.eL, eR: REST.eR, hL: [0.36, -0.2, -0.26], hR: [0.36, -0.2, 0.26] });
    m(tLeap - 0.1, squat(G2, yH, { e: 'out', lean: 0.45, hL: [0.4, -0.25, -0.24], hR: [0.4, -0.25, 0.24], sp: [0.2, 0, 0], hd: [-0.4, 0, 0], jaw: 0.6, tl: [0.6, 0.2, 0.5] })); m(tLeap, squat(G2, yH, { lean: 0.5, p: up3(G2, 0.3), hL: [0.4, -0.25, -0.24], hR: [0.4, -0.25, 0.24], hd: [-0.4, 0, 0] }));
    m(tLeap + 0.17, Object.assign({ e: 'lin', p: mix3(up3(G2, 0.9), stuckP, 0.5), lean: LN + 0.2, hL: [0.3, 0.6, -0.25], hR: [0.3, 0.6, 0.25], sL: 1, sR: 1, gL: 0.2, gR: 0.2 }, tuckF)); K.push(stuck(tStick, { e: 'out', jaw: 0.8, hd: [-0.2, 0, 0] }, LN));
    K.push(stuck(tStick + 0.5, { hd: [0.1, 0, 0], jaw: 0.3, brow: 0.9, lid: [0, 0] }, LN), stuck(t['2.21'] + 0.3, { hd: [0, 0.5, 0], jaw: 0.1, brow: 0.5, lid: [0.2, 0.2] }, LN), stuck(t['2.22'] - 0.2, { hd: [0.05, 1.1, 0], jaw: 0, brow: 0.3, lid: [0.3, 0.3] }, LN),
      stuck(e['2.22'] + 0.2, { hd: [0.05, 1.1, 0], brow: 0.2, lid: [0.3, 0.3] }, LN), stuck(t['2.23'] + 1.2, { hd: [0.25, 0.95, 0.1], brow: -0.1, lid: [0.4, 0.4] }, LN), stuck(T11 + 0.2, { hd: [0.25, 0.95, 0.1], brow: -0.1, lid: [0.4, 0.4] }, LN));
    const uT = { value: 0 }, fxG = new T.Group(); fxG.visible = false; PL.shrine.add(fxG);
    { const d1 = dots([{ n: 70, at: [HOL[0], 4.6, HOL[1]], jit: 0.5, jy: 0.6, t: -1.2, dt: 3.6, dir: [0, -1, 0], cone: 0.25, v: [0.6, 1.6], life: [2.5, 4.5], size: [0.05, 0.25], g: 0.5, drag: 0.8, col: [0.8, 0.7, 0.54], a: 0.3 }], false, uT); d1.material.uniforms.uLit.value.set(0.5, 0.56, 0.78);
      fxG.add(d1, dots([{ n: 40, at: [F2[0], 1.05, F2[2] - 0.3], jit: 0.18, t: tFlare, dt: 0.3, dir: [0, 1, 0], cone: 0.9, v: [0.4, 1.5], life: [0.4, 0.9], size: [0.03, 0.01], g: 0, drag: 1.5, col: [1, 0.72, 0.25], a: 0.9 },
        { n: 150, at: [S0[0], 1.35, S0[2]], jit: 0.32, jy: 1.6, t: tX + 0.3, dt: 2.5, dir: [0, 1, 0], cone: 0.6, v: [0.3, 1.3], life: [0.5, 1.2], size: [0.035, 0.012], g: -0.5, drag: 1.2, col: [1.0, 0.72, 0.25], a: 0.9 }], true, uT)); }
    const azS = azOf(fS[0], fS[2]), steps = []; for (let i = 0; i < nSt; i++) steps.push([tR0 + (i + 0.92) * TR / nSt, (k, a) => k.step(a, 0.4)]);
    const runG = (tl) => sstep(tRun - 0.5, tRun + 0.1, tl) * (1 - sstep(tLeap + 0.1, tStick + 0.25, tl));      // how hard the band burns while he panics
    sequence({ id: 'band', dur: T11, place: 'shrine', look: 'crypt', lookAt: (tl) => { const base = clamp(0.3 * sstep(tFlare, tFlare + 0.3, tl) + 0.25 * pulse(tl, tFlare, 1.2) + 0.7 * sstep(tX + 0.3, tX + 1.5, tl) - 0.45 * sstep(tX + 3.0, tX + 4.5, tl)      // (by the time he runs: 0.55)
          + (0.45 * sstep(tUp + 0.3, tUp + 1.2, tl) + 0.25 * sstep(tGrip - 0.1, tGrip + 0.5, tl)) * (1 - sstep(tWorn + 0.9, tDown + 0.8, tl)) + 0.35 * pulse(tl, tOn + 0.1, 0.7), 0, 1);      // and from his hands closing on it until it has settled on his arm
        if (tl < tRun - 0.5) return ['crypt', 'cryptGlow', base]; if (tl < tRun) return ['crypt', 'cryptGlow', lerp(base, 1, sstep(tRun - 0.5, tRun - 0.1, tl))];      // the band comes up as he panics; the room with it, for as long as he is running round it; and back down once he is on the wall
        if (tl < tStick + 1) return ['cryptGlow', 'cryptRun', sstep(tRun, tRun + 0.3, tl) * (1 - sstep(tStick + 0.1, tStick + 0.95, tl))]; return ['crypt', 'cryptGlow', lerp(1, base, sstep(tStick + 1, tStick + 2.4, tl))]; }, cast: { manny: K }, fxG, uT,
      cam(shot) { const sh = [0.8, 1, 1.2, 8];
        shot([{ t: 0, tg: [0.9, 0.9, 1.1], az: 56, el: 8, d: 4.4, fov: 46, sh }, { t: 3.4, tg: [1.0, 0.85, 1.2], az: 53, el: 7, d: 4.0, fov: 46, e: 'io' }]);
        shot([{ t: 3.4, tg: [2.3, 0.86, 1.79], az: -66, el: 5, d: 2.5, sh }, { t: 5.5, tg: [2.3, 0.86, 1.79], az: -62, el: 5, d: 2.3, e: 'lin' }]);
        shot([{ t: 5.5, tg: [-0.2, 1.05, 0.5], az: 62, el: 6, d: 4.6, sh }, { t: tUp + 0.2, tg: [-0.2, 1.05, 0.5], az: 60, el: 6, d: 4.3, e: 'lin' }]);
        shot([{ t: tUp + 0.2, tg: [-0.08, 0.92, 0.7], az: 196, el: 12, d: 2.45, sh }, { t: tGrip - 0.12, tg: [-0.06, 0.92, 0.7], az: 193, el: 11, d: 2.3, e: 'lin' }]);
        // from the end of the paw, so that the band is seen as a ring coming along it; then round and in on him as he stands up with it, the stone head behind his shoulder. One shot from his hands closing on it to his saying whose it is
        shot([{ t: tGrip - 0.12, tg: [0.3, 0.95, 0.66], az: 138, el: 14, d: 2.7, sh }, { t: tOff + 0.02, tg: [0.66, 0.9, 0.74], az: 134, el: 13, d: 2.6, e: 'lin' }]);
        // (cut as it comes off the toes.) From in front of where he lands with it, the stone head over his shoulder; he turns away from it to put the thing on, and that shows us the arm it goes on
        shot([{ t: tOff + 0.02, tg: [0.95, 1.36, 1.0], az: 102, el: 6, d: 3.0, sh }, { t: tHold, tg: [0.95, 1.55, 1.0], az: 102, el: 6, d: 2.85, e: 'io' }, { t: tDown, tg: [0.95, 1.55, 1.0], az: 102, el: 6, d: 2.6, e: 'lin' }]);
        shot([{ t: tDown, tg: [0.9, 1.15, 1.6], az: 84, el: 3, d: 3.9, sh }, { t: tTurn + 0.3, tg: [0.9, 1.15, 1.6], az: 82, el: 3, d: 3.6, e: 'lin' }]);
        shot([{ t: tTurn + 0.3, tg: [0.2, 1.3, 1.0], az: 70, el: 6, d: 4.6, sh }, { t: tLit - 0.2, tg: [0.1, 1.3, 0.9], az: 68, el: 6, d: 4.3, e: 'lin' }]);
        shot([{ t: tLit - 0.2, tg: up3(S0, 0.9), az: azS + 14, el: 16, d: 2.35, sh }, { t: t['2.18'] + 1.7, tg: up3(S0, 0.92), az: azS + 11, el: 16, d: 2.1, e: 'lin' }]);
        shot([{ t: t['2.18'] + 1.7, tg: [-1.9, 1.85, 0.1], az: 97, el: -4, d: 3.2, sh }, { t: t['2.19'] - 0.1, tg: [-1.9, 1.9, 0.1], az: 95, el: -4, d: 2.9, e: 'lin' }]);
        shot([{ t: t['2.19'] - 0.1, tg: up3(S0, 0.95), az: azS + 10, el: 14, d: 1.9, sh }, { t: tX + 0.2, tg: up3(S0, 0.95), az: azS + 8, el: 14, d: 1.8, e: 'lin' }]);
        shot([{ t: tX + 0.2, tg: up3(S0, 0.85), az: -53, el: 6, d: 3.0, sh }, { t: t['2.20'] - 0.1, tg: up3(S0, 0.85), az: -48, el: 6, d: 2.7, e: 'lin' }, { t: tRun, tg: up3(S0, 0.88), az: -44, el: 5, d: 2.6, e: 'lin' }]);
        // the whole of it from one side, high enough to see the floor he runs on: the plinth he leaves on the right, the wall he ends on to the left. It stays put while he goes round, and goes with him, lower and nearer, when he leaves
        shot([{ t: tRun, tg: [1.45, 0.8, 0.9], az: 180, el: 26, d: 3.9, fov: 46, sh: [3.2, 1, 0.6, 8] }, { t: tRun + 0.3, tg: [1.45, 0.8, 0.9], az: 180, el: 26, d: 3.9, fov: 46, e: 'lin' }, { t: tIn + 0.2, tg: [3.0, 0.45, 0.45], az: 180, el: 30, d: 3.6, fov: 46, e: 'io' }, { t: tOut - 0.55, tg: [3.0, 0.45, 0.45], az: 180, el: 30, d: 3.6, fov: 46, e: 'lin' },
          { t: tTrip + 0.05, tg: [4.1, 0.62, 1.25], az: 178, el: 20, d: 2.9, fov: 46, e: 'io' }, { t: tTrip + 0.5, tg: [4.3, 0.32, 1.25], az: 178, el: 20, d: 2.6, fov: 46, e: 'io' }, { t: tTrip + 0.85, tg: [4.32, 0.32, 1.25], az: 178, el: 20, d: 2.6, fov: 46, e: 'lin' }]);
        // (cut while he lies still.) Up on his hands, a look back at it, and onto the wall: the camera goes up with him
        shot([{ t: tTrip + 0.85, tg: wallPt(aW, 0.55, 1.15), az: azOf(wIn[0], wIn[2]) - 24, el: 8, d: 3.7, fov: 40, sh: [5, 1.5, 1, 6] }, { t: tLeap - 0.2, tg: wallPt(aW, 0.6, 1.1), az: azOf(wIn[0], wIn[2]) - 24, el: 8, d: 3.7, fov: 40, e: 'lin' },
          { t: tStick + 0.08, tg: wallPt(aW, 1.5, 0.6), az: azOf(wIn[0], wIn[2]) - 20, el: 3, d: 4.0, fov: 40, e: 'io' }, { t: t['2.22'] - 0.25, tg: wallPt(aW, 1.7, 0.5), az: azOf(wIn[0], wIn[2]) - 14, el: 2, d: 3.3, fov: 40, e: 'io' }]);
        shot([{ t: t['2.22'] - 0.25, tg: wLk, az: azWall, el: 4, d: 1.6, sh: [5, 1.5, 1, 6] }, { t: T11, tg: wLk, az: azWall + 4, el: 4, d: 1.5, e: 'lin' }]);
      },
      lines: [...D15.lines, ...D16.lines, ...D17.lines, ...D18.lines, ...D20.lines, ...D21.lines, [tX + 1.15, 'x.aah2', { mute: 1, rate: 1.06 }], [tRun + 0.25, 'x.aah2', { mute: 1, rate: 1.12 }], [tTrip - 1.2, 'x.aah1', { mute: 1, rate: 1.08 }], [tTrip + 0.3, 'x.oof', { mute: 1, rate: 1.04 }]],      /* (off the plinth with a yell; the last lap, yelling; and the floor) */
      bed: () => ({ wind: 0.1, drone: 0.6, sub: 0.8 }),
      cues: [[1.8, (k, a) => k.rustle(a, 0.5)], [2.4, (k, a) => k.rustle(a, 0.6)], ...[7.3, 7.7, 8.1].map((tt) => [tt, (k, a) => k.step(a, 0.3)]), [tUp + 0.62, (k, a) => k.pat(a)], [tFig + 0.3, (k, a) => k.pat(a)], [tGrip, (k, a) => k.ting(a)], ...[0, 1, 2].map((i) => [tPull + i * HV, (k, a) => { k.skid(a, 0.95); k.knock(a + 0.3, 0.4); }]), [tOff + 0.02, (k, a) => k.ting(a)], [tOff + 0.32, (k, a) => k.pat(a)],
        [tHold - 0.1, (k, a) => k.shimmer(a)], [tSlip + 0.05, (k, a) => k.whoosh(a, 0.3)], [tDangle - 0.2, (k, a) => k.ting(a)], [tOn, (k, a) => { k.shing(a, 0.5); k.bell(a, 880, 3, 0.05); }], [tWorn, (k, a) => k.ting(a)], [tFigOut, (k, a) => k.pat(a)],
        [tDown + 0.95, (k, a) => k.pat(a)], [tBite, (k, a) => k.pat(a)], [tFlare, (k, a) => { k.shing(a, 0.8); k.bell(a, 587.33, 4, 0.07); k.bass(a, 73.42, 4, 0.2); }], [tFlare + 0.4, (k, a) => k.shimmer(a)], [tLit - 0.33, (k, a) => k.pat(a)], [tSpit + 0.38, (k, a) => k.pat(a)],
        [tX + 0.2, (k, a) => k.charge(a, 2.4, 0.7)], [tX + 1.46, (k, a) => k.shing(a, 1.2)], [tX + 1.86, (k, a) => k.shing(a, 1.35)], [tRun + 0.24, (k, a) => k.whoosh(a, 0.6)], [tR0, (k, a) => k.pat(a)], ...steps, [tTrip - 0.2, (k, a) => k.whoosh(a, 0.5)], [tTrip + 0.02, (k, a) => k.rustle(a, 0.8)], [tTrip + 0.3, (k, a) => { k.thud(a, 0.8); k.skid(a + 0.03, 0.45); }],
        [tTrip + 1.25, (k, a) => k.pat(a)], [tTrip + 1.4, (k, a) => k.pat(a)], [tLeap, (k, a) => k.whoosh(a, 0.7)], [tStick, (k, a) => { k.knock(a, 1); k.rip(a); }]],
      shake: (tl) => 0.05 * pulse(tl, tStick, 0.3) + 0.03 * pulse(tl, tX + 1.46, 0.25) + 0.03 * pulse(tl, tX + 1.86, 0.25),
      update(tl, amb, fx) { const mn = FILM.cast.manny, B = shrine.band; fx.fade = 1 - sstep(0.2, 1.6, tl); fx.flash = 0.3 * pulse(tl, tFlare, 0.3) + 0.22 * pulse(tl, tX + 1.46, 0.25) + 0.22 * pulse(tl, tX + 1.86, 0.25);
        // the band: on the stone leg; dragged along it under his hands; in his hands (it goes where they hold it); hanging from his upper arm; shut on it; and after that it is the one he wears
        B.visible = tl < tWorn;
        if (tl < tGrip) { B.position.set(-0.05, 0.655, 0.42); B.quaternion.copy(_qy); B.scale.set(1.32, 1.1, 1.9); }
        else if (tl < tOff) onPaw(tl, B.position, B.quaternion, B.scale);
        else if (tl < tOff + 0.08) { onPaw(tOff, B.position, B.quaternion, B.scale); inHands(mn, tl, _hp, _hq, _hs); const u = sstep(tOff, tOff + 0.08, tl); B.position.lerp(_hp, u); B.quaternion.slerp(_hq, u); B.scale.lerp(_hs, u); }
        else if (tl < tHang) inHands(mn, tl, B.position, B.quaternion, B.scale);
        else if (tl < tHang + 0.2) { inHands(mn, tl, B.position, B.quaternion, B.scale); onArm(mn, 0, _hp, _hq, _hs); const u = sstep(tHang, tHang + 0.2, tl); B.position.lerp(_hp, u); B.quaternion.slerp(_hq, u); }
        else onArm(mn, Math.pow(sat((tl - tOn) / (tWorn - tOn)), 2.2), B.position, B.quaternion, B.scale);
        // the fig: in his fist; between his teeth while he has his hands full; in his fist to say his line; in his mouth again; and spat out
        const bitten = (tl >= tFig + 0.3 && tl < tFigOut) || (tl >= tBite && tl < tSpit), HO = 0.07, uH = tl < tSpit ? Math.min(1, 1 - sstep(tFig + 0.3 - HO, tFig + 0.3 + HO, tl) + sstep(tFigOut - HO, tFigOut + HO, tl)) * (1 - sstep(tBite - HO, tBite + HO, tl)) : 0;      /* uH: 1 in his hand, 0 between his teeth */
        if (tl < tSpit) fistOrTeeth(figS, mn, 'L', FIG_R, FIG_HOLD, FIG_MOUTH, -0.15, uH);
        else { const u = (tl - tSpit) / 0.38; figS.rotation.set(0, 0.6, 1.4 + 7 * EASE.out(sat(u / 2.6))); if (u < 1) figS.position.set(lerp(FIGM[0], FIGL[0], u), lerp(FIGM[1], FIGL[1], u * u), lerp(FIGM[2], FIGL[2], u)); else { const v = sat((u - 1) / 1.6); figS.position.set(lerp(FIGL[0], FIGR[0], EASE.out(v)), FIGL[1] + 0.07 * Math.abs(Math.sin(v * PI * 2)) * (1 - v), lerp(FIGL[2], FIGR[2], EASE.out(v))); } }
        bite(mn, figS, FIG_CAP[0], FIG_CAP[1]);
        const open = EASE.out(sat((tl - tFlare - 0.35) / 0.6)), fl = sstep(tFlare, tFlare + 0.15, tl), on = tl >= tWorn; if (on) armBand(_v); else _v.copy(B.position);
        crypt(amb, { open, fig: bitten ? 0.07 : 0.2, prop: 0.25 + 0.15 * Math.sin(amb * 1.7) * (1 - sstep(tGrip - 0.2, tGrip + 0.3, tl)) + 0.75 * sstep(tGrip - 0.2, tGrip + 0.3, tl) + 2.6 * sstep(tOn, tWorn, tl), band: on ? 0.25 + 2.6 * (1 - sstep(tWorn, tWorn + 0.7, tl)) + 3.2 * pulse(tl, tFlare, 1.4) + 0.9 * fl + 2.2 * G.onyx + 2.5 * sstep(tX + 0.2, tX + 0.8, tl) * (1 - sstep(tX + 2.6, tX + 3.4, tl)) + 1.6 * runG(tl) : 0, at: _v, stone: 0.25 + 0.5 * fl + 0.8 * G.onyx + 3.2 * runG(tl) + 0.9 * sstep(tGrip - 0.1, tGrip + 0.5, tl) * (1 - sstep(tWorn + 0.9, tDown + 0.8, tl)) });
      },
    });
  }

  /* ============ beat 12: the legend. The paintings light one by one as she tells it ============ */
  { const D = dialog(2.2, [[0, '2.24', SP], [0.7, '2.25', SP], [0.8, '2.26', SP], [0.5, '2.27', SP], [0.9, '2.28', SP], [0.8, '2.29', SP], [0.9, '2.30', SP]]), tBack = D.end + 0.6, D2 = dialog(tBack + 2.3, [[0, '2.31'], [0.6, '2.32', SP]]), T12 = D2.end + 1.1, t = Object.assign({}, D.t, D2.t), e = Object.assign({}, D.e, D2.e);
    const LT = [t['2.24'], t['2.25'], t['2.26'], t['2.28'], t['2.29'], t['2.30']], pc = (i) => wallPt(PA[i], PY, 0.05), azP = (i) => azOf(-Math.cos(PA[i]), -Math.sin(PA[i]));
    const K = [Object.assign({}, REST, stuck(0, { e: 'hold', show: 1, sash: 1, pack: 1, pk: [0, 0], band: 1, form: 1, cg: 0.25, hd: [0.25, 0.95, 0.1], brow: -0.1, lid: [0.4, 0.4], jaw: 0 }))], s = (tt, o) => K.push(stuck(tt, o));
    s(1.0, { hd: [0.25, 0.95, 0.1], brow: 0.3, lid: [0.2, 0.2], jaw: 0 }); s(LT[0] + 0.7, { hd: [0, 1.15, 0], brow: 0.85, lid: [0, 0.05], jaw: 0.2 }); s(t['2.27'] - 0.2, { hd: [0, 1.15, 0], brow: 0.85, lid: [0, 0.05], jaw: 0.2 });
    s(t['2.27'] + 1.6, { hd: [0.2, 0.95, 0.1], brow: -0.3, lid: [0.3, 0.3], jaw: 0 }); s(LT[3] - 0.2, { hd: [0.2, 0.95, 0.1], brow: -0.3, lid: [0.3, 0.3], jaw: 0 }); s(LT[3] + 0.5, { hd: [0, 1.15, 0], brow: 0.9, lid: [0, 0], jaw: 0.3 }); s(tBack, { hd: [0, 1.15, 0], brow: 0.9, lid: [0, 0], jaw: 0.3 });
    s(tBack + 1.5, { hd: [0.25, 0.95, 0.1], brow: 0.6, lid: [0.1, 0.1], jaw: 0 }); s(t['2.31'] - 0.1, { hd: [0.25, 0.95, 0.1], brow: 0.85, lid: [0.05, 0.1], jaw: 0 }); s(e['2.31'] + 0.3, { hd: [0.25, 0.95, 0.1], brow: 0.85, lid: [0.05, 0.1], jaw: 0 });
    s(t['2.32'] + 1.3, { hd: [0.3, 0.9, 0.15], brow: -0.2, lid: [0.45, 0.4], jaw: 0 }); s(T12 + 0.2, { hd: [0.3, 0.9, 0.15], brow: -0.2, lid: [0.45, 0.4], jaw: 0 });
    // where the band's light is: on his arm; out along the wall to each painting in turn; and back
    const AK = [[0, aW], [LT[0] - 0.5, aW], [LT[0] + 0.5, PA[0]]]; for (let i = 1; i < 6; i++) AK.push([LT[i] - 0.3, PA[i - 1]], [LT[i] + 0.5, PA[i]]); AK.push([tBack, PA[5]], [tBack + 1.7, aW], [1e9, aW]);
    const angAt = (tl) => { let i = 0; while (AK[i + 1][0] < tl) i++; return lerp(AK[i][1], AK[i + 1][1], sstep(AK[i][0], AK[i + 1][0], tl)); };
    const notes = [587.33, 659.26, 739.99, 554.37, 493.88, 880];
    sequence({ id: 'legend', dur: T12, place: 'shrine', look: 'cryptGlow', lookAt: (tl) => ['crypt', 'cryptGlow', 0.55 + 0.3 * sstep(LT[0], LT[0] + 1, tl) - 0.3 * sstep(tBack, tBack + 2, tl)], cast: { manny: K },
      cam(shot) { const sh = [2, 1.5, -2, 9];
        shot([{ t: 0, tg: wLk, az: azWall + 4, el: 4, d: 1.5, sh: [5, 1.5, 1, 6] }, { t: LT[0] + 0.5, tg: wLk, az: azWall + 8, el: 4, d: 1.45, e: 'lin' }]);
        const P = [{ t: LT[0] + 0.5, tg: pc(0), az: azP(0), el: 0, d: 2.5, sh }];
        for (let i = 0; i < 6; i++) { P.push({ t: i < 5 ? LT[i + 1] - 0.55 : tBack + 0.3, tg: pc(i), az: azP(i), el: 0, d: 2.25, e: 'lin' }); if (i < 5) P.push({ t: LT[i + 1] + 0.45, tg: pc(i + 1), az: azP(i + 1), el: 0, d: 2.5, e: 'io' }); }
        shot(P);
        shot([{ t: tBack + 0.3, tg: wallPt(-8 * DEG, 1.9, 0.4), az: azOf(-Math.cos(-8 * DEG), -Math.sin(-8 * DEG)), el: 2, d: 5.0, fov: 46, sh: [5, 1.5, 0, 7] }, { t: t['2.31'] - 0.25, tg: wallPt(-4 * DEG, 1.9, 0.4), az: azOf(-Math.cos(-6 * DEG), -Math.sin(-6 * DEG)), el: 2, d: 4.6, fov: 46, e: 'lin' }]);
        shot([{ t: t['2.31'] - 0.25, tg: wLk, az: azWall, el: 4, d: 1.6, sh: [5, 1.5, 1, 6] }, { t: T12, tg: wLk, az: azWall + 4, el: 4, d: 1.5, e: 'lin' }]);
      },
      lines: [...D.lines, ...D2.lines],
      bed: () => ({ wind: 0.06, drone: 0.85, sub: 0.6 }),
      cues: [[0.9, (k, a) => k.shimmer(a)], ...LT.map((tt, i) => [tt - 0.1, (k, a) => { k.bell(a, notes[i], 4.5, 0.05); if (i === 3) k.bass(a, 55, 5, 0.2); }]), [tBack + 0.2, (k, a) => k.shimmer(a)], [tBack + 1.7, (k, a) => k.ting(a)]],
      update(tl, amb, fx) { const lv = LT.map((tt, i) => sstep(tt - 0.15, tt + 0.9, tl) * (1 - 0.93 * sstep(tBack + 0.22 * i, tBack + 0.22 * i + 0.9, tl))), ang = angAt(tl), out = Math.abs(ang - aW) > 0.02;
        shrine.band.visible = false; figS.position.set(FIGR[0], FIGR[1], FIGR[2]); if (out) _v.set(...wallPt(ang, 1.9, 0.3)); else armBand(_v);
        crypt(amb, { open: 0.5, band: 0.7 + 2.2 * G.onyx, at: _v, stone: (out ? 0.55 : 0.45) + 0.5 * G.onyx, pics: lv }); },
    });
  }

  /* ============ beat 13: it's a thing now ============ */
  { const tDrop = 0.8, W0 = wallPt(aW, 0, 0.62), S1 = [0.95, 0.5, 1.15], G1 = [1.6, 0, 1.4], yC = dirYaw(0.77, 0.64), fC = aheadOf(yC), S2 = [S1[0] + fC[0] * 0.1, 0.5, S1[2] + fC[2] * 0.1], TW = 2.7;
    const D33 = dialog(tDrop + 1.5, [[0, '2.33']]), tGo = D33.t['2.33'] + 0.1, tHopP = tGo + TW, tOnP = tHopP + 0.6, tT1 = tOnP + 0.35, tBt = tT1 + 1.85, tHv = tBt + 1.9, tFlop = tHv + 1.0;
    const D34 = dialog(tFlop + 1.3, [[0, '2.34', SP]]), tPip = D34.end + 0.7, D35 = dialog(tPip + 1.0, [[0, '2.35'], [0.6, '2.36'], [0.5, '2.37'], [0.5, '2.38'], [0.45, '2.39']]), T13 = D35.end + 3.8, t = Object.assign({}, D33.t, D34.t, D35.t), e = Object.assign({}, D33.e, D34.e, D35.e);
    const K = [Object.assign({}, REST, stuck(0, { e: 'hold', show: 1, sash: 1, pack: 1, pk: [0, 0], band: 1, form: 1, cg: 0.25, hd: [0.2, 0.9, 0.15], brow: -0.2, lid: [0.45, 0.4], jaw: 0 }))], m = (tt, o) => K.push(Object.assign({ t: tt, e: 'io' }, o));
    // he lets go (the claws let go of him, rather), and drops
    K.push(stuck(tDrop - 0.25, { hd: [0.2, 0.5, 0], brow: -0.5, lid: [0.3, 0.3], jaw: 0 })); K.push({ t: tDrop - 0.05, e: 'lin', cL: 1, cR: 1 }, { t: tDrop + 0.05, e: 'lin', cL: 0, cR: 0 });
    m(tDrop + 0.14, Object.assign({ e: 'in', p: wallPt(aW, 1.45, 0.52), lean: 0.15, hL: [0.3, 0.45, -0.32], hR: [0.3, 0.45, 0.32], gL: 0.1, gR: 0.1, brow: 0.9, lid: [0, 0], jaw: 0.5 }, tuckF));
    K.push(stand(tDrop + 0.42, 1, W0, yW, { set: { e: 'lin', p: up3(W0, 0.5), lean: 0.3, ...HANGM, brow: 0.5, lid: [0.5, 0.4], jaw: 0.2, tl: [0.6, 0.2, 0.4] } })); m(tDrop + 0.65, { e: 'out', p: up3(W0, 0.655), lean: 0, jaw: 0 });
    held(K, tDrop + 0.8, 'p', 'yaw', 'fL', 'fR', 'fwL', 'fwR'); m(tDrop + 1.05, { e: 'lin', p: up3(W0, 0.71), fL: Sp('p', 0.02, -0.5, -0.17), fR: Sp('p', 0.02, -0.5, 0.17), fwL: 0, fwR: 0 }); K.push(stand(tDrop + 1.3, 1, W0, yW + PI, { set: { ...HANGM, hd: [0.1, 0, 0], brow: -0.45, lid: [0.3, 0.35], tl: [0.6, 0.2, 0.4] } }));
    // across to the light, saying it; up onto the plinth; and a good pull
    for (const q of walk(1, tGo, TW, lineTo(W0, G1), { stride: 0.44, hz: 0.345 })) K.push(q); m(tGo + 1.0, { hd: [0.15, 0.45, 0] }); m(tHopP - 0.3, { hd: [0.1, 0, 0] });
    held(K, tHopP, 'p', 'yaw', 'lean', 'fL', 'fR', 'hL', 'hR', 'sp', 'fwL', 'fwR'); m(tHopP + 0.14, { e: 'in', p: up3(G1, 0.5), lean: 0.3, hL: [0.3, -0.1, -0.32], hR: [0.3, -0.1, 0.32] });
    for (const q of arc(tHopP + 0.14, 0.4, up3(G1, 0.5), [S1[0], S1[1] + 0.56, S1[2]], 0.45, 5)) K.push(q); m(tHopP + 0.24, Object.assign({ e: 'out' }, tuckF)); m(tHopP + 0.42, Object.assign({ e: 'lin' }, tuckF));
    K.push(stand(tHopP + 0.54, 1, S1, yC, { set: { e: 'lin', p: [S1[0], S1[1] + 0.56, S1[2]], lean: 0.25, ...HANGM, hd: [0.2, 0.5, 0], brow: -0.45, lid: [0.3, 0.35], tl: [0.6, 0.2, 0.4] } })); m(tOnP + 0.15, { e: 'out', p: [S1[0], S1[1] + 0.655, S1[2]], lean: 0 });
    /* The band will not come off. Three tries, each one thing that can be seen:
         he takes hold of it and pulls, three times: all that moves is his own arm, hauled out in front of him;
         he bites it (gold does not give; teeth do);
         and he pulls with everything he has, leaning back on it, until his hand comes off and he sits down hard.
       (He used to sit and brace a foot against his arm: a knot of black limbs, and no telling which was which.) */
    const GB = Sp('aL', 0.075, -0.133, 0.03), aT = { hL: [0.5, -0.15, -0.3], eL: [0, -1, -0.5], gL: 1 }, tugs = [0, 1, 2].map((i) => tT1 + 0.36 + i * 0.44), sitP = [S1[0], S1[1] + 0.185, S1[2]], rC = rightOf(yC);      // GB: his right hand's place on the band, in the frame of the arm that wears it
    m(tT1 - 0.22, Object.assign({ hR: [0.42, 0.0, 0.08], eR: [0.2, -0.8, 0.5], gR: 0.3, sR: 0.5, hd: [0.3, 0.6, 0], brow: -0.4, lid: [0.3, 0.4] }, aT)); m(tT1, { hR: GB, gR: 0.75, sR: 0.1 });
    tugs.forEach((tt, i) => { const a = 0.7 + 0.15 * i;
      m(tt - 0.1, { hL: [0.46, -0.16, -0.32], sp: [0.08, 0.08, 0], lean: 0.05 });
      m(tt + 0.1, { e: 'out', hL: [0.5 + 0.12 * a, -0.15 + 0.05 * a, -0.3 + 0.1 * a], sp: [-0.15 * a, -0.25 * a, 0], lean: -0.15 * a, hd: [0.2, 0.45, 0.12 * a], jaw: 0.35, brow: -0.8, lid: [0.7, 0.7] });
      m(tt + 0.3, Object.assign({ sp: [0, 0, 0], lean: 0, hd: [0.3, 0.6, 0], jaw: 0.1, brow: -0.45, lid: [0.3, 0.4] }, aT)); });
    // teeth
    m(tBt + 0.05, Object.assign({ hd: [0.3, 0.6, 0], brow: -0.2, lid: [0.2, 0.2] }, aT)); held(K, tBt + 0.05, 'hR', 'gR', 'eR', 'sp', 'jaw');
    m(tBt + 0.38, { hL: [0.12, -0.1, -0.26], eL: [0.5, 1, 0.5], hR: [0.22, -0.16, -0.1], gR: 0.7, hd: [0.35, 0.9, 0.15], jaw: 0.8, brow: 0.2, sp: [0.12, 0.1, 0] });      // the arm up to his mouth, the other hand to hold it there
    m(tBt + 0.5, { e: 'in', hd: [0.5, 1.0, 0.2], jaw: 0.3, brow: -0.7, lid: [0.5, 0.5] });
    for (let i = 0; i < 4; i++) m(tBt + 0.62 + i * 0.11, { e: 'lin', hd: [0.5, 1.0, 0.2 + (i % 2 ? -0.14 : 0.14)], jaw: i % 2 ? 0.4 : 0.26 });      // worrying at it
    m(tBt + 1.06, { hd: [0.5, 1.0, 0.2], jaw: 0.3 });
    m(tBt + 1.2, { e: 'out', hd: [-0.2, 0.3, 0], jaw: 0.6, brow: 0.9, lid: [0, 0], sp: [-0.1, 0, 0], hR: [0.26, 0.03, 0.1], gR: 0.3 });
    m(tBt + 1.42, Object.assign({ hd: [0, 0.2, 0], jaw: 0.2, brow: -0.5, lid: [0.7, 0.7], hR: [0.25, 0.04, 0.09] }, aT)); m(tBt + 1.7, { hR: [0.25, 0.04, 0.09], hd: [0.1, 0.3, 0], lid: [0.4, 0.4], sp: [0, 0, 0] });      // a hand to his jaw
    // everything he has: a foot back to brace, and he leans on it
    held(K, tHv, 'fR', 'p', 'lean'); K.push({ t: tHv + 0.1, e: 'lin', fR: [S1[0] + rC[0] * 0.17 - fC[0] * 0.07, S1[1] + 0.035, S1[2] + rC[2] * 0.17 - fC[2] * 0.07] }, { t: tHv + 0.2, e: 'lin', fR: [S1[0] + rC[0] * 0.2 - fC[0] * 0.12, S1[1], S1[2] + rC[2] * 0.2 - fC[2] * 0.12] });
    m(tHv + 0.24, Object.assign({ hR: GB, gR: 0.8, hd: [0.3, 0.6, 0], brow: -0.7, lid: [0.4, 0.5], jaw: 0.3, p: [S1[0], S1[1] + 0.6, S1[2]], lean: 0.1, sp: [0.1, 0.05, 0] }, aT));
    m(tHv + 0.5, { e: 'out', hL: Sp('r', 0.52, 0.4, -0.22), sp: [-0.2, -0.28, 0], lean: -0.3, hd: [0.15, 0.4, 0.15], jaw: 0.5, brow: -0.9, lid: [0.8, 0.8] });      /* (the arm level, in the frame of his feet: he leans back from it) */
    for (let i = 0; i < 5; i++) m(tHv + 0.58 + i * 0.085, { e: 'lin', lean: -0.33 - 0.03 * i + (i % 2 ? 0.025 : -0.025), hL: Sp('r', 0.52 + (i % 2 ? 0.012 : -0.012), 0.4, -0.22) });      // shaking with it
    // it does not move; he does: his hand comes off it, and down he sits
    held(K, tFlop - 0.03, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR', 'lean', 'sp', 'p', 'fL', 'fR', 'kL', 'kR', 'fwL', 'fwR', 'fpL', 'fpR', 'hd', 'jaw', 'lid', 'brow', 'tl');
    m(tFlop + 0.12, { e: 'lin', hL: Sp('r', 0.2, 0.3, -0.48), hR: Sp('r', 0.2, 0.3, 0.48), eL: REST.eL, eR: REST.eR, gL: 0.1, gR: 0.1, sL: 1, sR: 1, lean: -0.55, sp: [0, 0, 0], p: [S1[0], S1[1] + 0.5, S1[2]], fL: Sp('r', 0.3, -0.42, -0.17), fR: Sp('r', 0.3, -0.42, 0.17), fwL: 0, fwR: 0, brow: 0.95, lid: [0, 0], jaw: 0.6, hd: [0.2, 0, 0] });
    m(tFlop + 0.34, { e: 'out', p: sitP, lean: -0.62, sp: [0.3, 0, 0], hL: Sp('r', -0.22, 0.03, -0.36), hR: Sp('r', -0.22, 0.03, 0.36), gL: 0.1, gR: 0.1, sL: 0.5, sR: 0.5, fL: Sp('r', 0.5, -0.18, -0.17), fR: Sp('r', 0.5, -0.18, 0.17), kL: [0.3, 1, -0.4], kR: [0.3, 1, 0.4], fpL: -0.5, fpR: -0.5, hd: [0.4, 0, 0], jaw: 0.5, lid: [0.8, 0.7], brow: 0, tl: [0.6, 0.25, 0.5] });
    m(tFlop + 1.1, { lean: -0.5, hd: [0.3, 0, 0], jaw: 0.3 }); m(t['2.34'] + 0.2, { lean: -0.3, hL: Sp('r', 0.3, 0.12, -0.22), hR: Sp('r', 0.3, 0.12, 0.22), hd: [0.3, 0.6, 0], jaw: 0, lid: [0.3, 0.3], brow: 0.1 });
    const hC = [S1[0], S1[1] + 0.3, S1[2]], lkUp = lookHd(hC, yC, 1, [HOL[0], 5.5, HOL[1]]); m(t['2.34'] + 3.0, { hd: [0.3, 0.6, 0] }); m(t['2.34'] + 3.6, { hd: [lkUp[0], lkUp[1] * 0.5, 0], brow: 0.3 }); m(e['2.34'], { hd: [0.3, 0.6, 0], brow: -0.2 });
    m(tPip - 0.1, { hd: [0.3, 0.6, 0] }); m(tPip + 0.5, { hd: lkUp, brow: 0.8, lid: [0, 0.05] }); m(t['2.36'] - 0.7, { hd: lkUp, lean: -0.3 });
    // on his feet to explain himself; the claws choose their moment
    held(K, t['2.36'] - 0.6, 'p', 'fL', 'fR', 'kL', 'kR', 'hL', 'hR', 'sp', 'tl', 'fwL', 'fwR', 'fpL', 'fpR'); const hU = lookHd([S2[0], S2[1] + 0.66, S2[2]], yC, 1, [HOL[0], 5.5, HOL[1]]);
    m(t['2.36'] - 0.4, { hL: Sp('r', 0.2, 0.32, -0.44), hR: Sp('r', 0.2, 0.32, 0.44) }); K.push(stand(t['2.36'] - 0.1, 1, S2, yC, { set: { ...HANGM, hd: hU, brow: 0.2, lid: [0.2, 0.2], tl: [0.6, 0.2, 0.4] } })); m(t['2.36'] + 0.5, { hd: [hU[0], hU[1] + 0.3, 0] }); m(t['2.36'] + 0.8, { hd: [hU[0], hU[1] - 0.3, 0] }); m(t['2.36'] + 1.1, { hd: hU });
    m(t['2.36'] + 1.5, { hL: [0.3, 0.3, -0.28], hR: [0.3, 0.3, 0.28], eL: [-0.2, -0.8, -0.6], eR: [-0.2, -0.8, 0.6], gL: 0.1, gR: 0.1, sL: 1, sR: 1, brow: 0.6 }); K.push({ t: t['2.36'] + 1.55, e: 'lin', cL: 0, cR: 0 }, { t: t['2.36'] + 1.63, e: 'out', cL: 1, cR: 1 });
    m(t['2.36'] + 1.75, { hd: [0.1, 0, 0], brow: 0.95, lid: [0, 0] }); m(t['2.36'] + 2.3, { hd: [0.1, 0, 0] }); m(t['2.36'] + 2.7, { hL: [0.26, 0.0, -0.3], hR: [0.26, 0.0, 0.3], hd: hU, brow: 0.3, lid: [0.2, 0.2] }); K.push({ t: t['2.36'] + 2.6, e: 'lin', cL: 1, cR: 1 }, { t: t['2.36'] + 2.9, e: 'io', cL: 0, cR: 0 });
    held(K, e['2.36'] - 0.8, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sL', 'sR'); m(e['2.36'] - 0.3, { hL: HANGM.hL, hR: HANGM.hR, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR, sL: REST.sL, sR: REST.sR, hd: [hU[0], hU[1], 0.15] }); m(t['2.38'] - 0.3, { hd: hU, brow: 0.2 });
    held(K, t['2.38'] - 0.25, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR'); m(t['2.38'] + 0.1, { ...HIPM, hd: [hU[0], hU[1], -0.12], brow: -0.4, lid: [0.5, 0.45] }); m(e['2.39'] + 0.3, { hd: [hU[0], hU[1], -0.12], brow: -0.4, lid: [0.5, 0.45] });
    held(K, e['2.39'] + 0.5, 'hL', 'hR', 'eL', 'eR', 'gL', 'gR', 'sp'); m(e['2.39'] + 1.1, { hL: HANGM.hL, hR: HANGM.hR, eL: REST.eL, eR: REST.eR, gL: REST.gL, gR: REST.gR, hd: [0.45, 0, 0], sp: [0.15, 0, 0], lid: [0.85, 0.7], brow: -0.1 }); m(e['2.39'] + 2.2, { hL: [0.3, 0.05, -0.3], hd: [0.3, 0.6, 0], sp: [0.05, 0, 0], lid: [0.3, 0.3], brow: 0.2 }); m(T13 + 0.2, { hd: [0.3, 0.6, 0] });
    /* ---- Pip, flat on the ground above, looking in over the edge ---- */
    const dH = [0.853, 0, 0.523], TOPY = CH + 0.55, yPp = dirYaw(-dH[0], -dH[2]), rP = rightOf(yPp), pp = (d, sd = 0, y = 0) => [HOL[0] + dH[0] * d + rP[0] * sd, TOPY + y, HOL[1] + dH[2] * d + rP[2] * sd];
    const lie = (tt, d, o) => Object.assign({ t: tt, e: 'io', p: pp(d, 0, 0.1), yaw: yPp, lean: 1.3, roll: 0, sp: [0.1, 0, 0], hL: Wd(...pp(0.8, -0.12, 0.02)), hR: Wd(...pp(0.8, 0.12, 0.02)), eL: [-0.4, 0.3, -1], eR: [-0.4, 0.3, 1], gL: 0.3, gR: 0.3, fL: pp(d + 0.34, -0.05, 0.03), fR: pp(d + 0.34, 0.05, 0.03), fwL: 0, fwR: 0, fpL: 1.1, fpR: 1.1, kL: [1, -0.5, -0.3], kR: [1, -0.5, 0.3], tl: [0.8, 0.1, 0.2] }, o);
    const KP = [Object.assign({}, REST, lie(0, 1.6, { e: 'hold', show: 0, ride: 0, tuck: 0, hd: [0.3, 0, 0], brow: 0.8, lid: [0, 0.05] }))], pk = (tt, o) => KP.push(Object.assign({ t: tt, e: 'io' }, o));
    KP.push({ t: tPip - 0.45, e: 'hold', show: 1 }); KP.push(lie(tPip - 0.45, 1.6, { hd: [0.3, 0, 0], brow: 0.8, lid: [0, 0.05] }), lie(tPip + 0.3, 0.98, { e: 'out', hd: [0.35, 0, 0], brow: 0.9, lid: [0, 0.05] }));
    pk(t['2.35'] + 0.9, { hd: [0.35, 0, 0.2], brow: 0.6 }); pk(e['2.35'] + 0.3, { hd: [0.35, 0, 0.2] }); pk(t['2.37'] - 0.2, { hd: [0.35, 0, 0], brow: 0.4, lid: [0.2, 0.2] }); pk(t['2.37'] + 0.7, { hd: [0.45, 0, -0.12] }); pk(t['2.37'] + 1.5, { hd: [0.3, 0, 0.12] });
    pk(e['2.37'] - 0.5, { hd: [0.25, 0, 0], brow: 0.95, lid: [0, 0], p: pp(0.98, 0, 0.13) }); pk(e['2.37'] + 0.3, { p: pp(0.98, 0, 0.1) }); pk(t['2.39'] - 0.1, { hd: [0.35, 0, 0.15], brow: 0.3, lid: [0.5, 0.4] }); pk(T13 + 0.2, { hd: [0.35, 0, 0.15], brow: 0.3, lid: [0.5, 0.4] });
    const uT = { value: 0 }, fxG = new T.Group(); fxG.visible = false; PL.shrine.add(fxG);
    { const d1 = dots([{ n: 30, at: [HOL[0] + dH[0] * 0.6, 5.3, HOL[1] + dH[2] * 0.6], jit: 0.12, t: tPip - 0.5, dt: 1.0, dir: [0, -1, 0], cone: 0.15, v: [0.5, 1.2], life: [2, 3], size: [0.03, 0.1], g: 1.5, drag: 0.5, col: [0.8, 0.7, 0.54], a: 0.5 }], false, uT); d1.material.uniforms.uLit.value.set(0.6, 0.66, 0.85); fxG.add(d1); }
    const upT = [HOL[0] + dH[0] * 0.62, TOPY + 0.12, HOL[1] + dH[2] * 0.62], azU = azOf(-dH[0], -dH[2]), azD = azOf(dH[0], dH[2]), dnT = [S2[0], 1.4, S2[2]], sh = [0.8, 1, 1.2, 8];
    const resist = (tl) => tugs.reduce((v, tt, i) => v + (0.6 + 0.2 * i) * pulse(tl, tt + 0.04, 0.4), 0) + 1.2 * pulse(tl, tBt + 1.08, 0.5) + 0.9 * sstep(tHv + 0.3, tFlop, tl) * (1 - sstep(tFlop, tFlop + 0.4, tl));      // the band, each time it is pulled at: a pulse of its light
    const ups = [], UP = (t0, t1, d0 = 2.0, d1 = 1.9) => { ups.push([t0, t1]); return [{ t: t0, tg: upT, az: azU, el: -72, d: d0, fov: 30, floor: 0.2, sh }, { t: t1, tg: upT, az: azU, el: -72, d: d1, fov: 30, e: 'lin' }]; }, DN = (t0, t1, d0 = 2.6, d1 = 2.45) => [{ t: t0, tg: dnT, az: azD, el: 58, d: d0, fov: 36, sh }, { t: t1, tg: dnT, az: azD, el: 58, d: d1, fov: 36, e: 'lin' }];
    sequence({ id: 'thing', dur: T13, place: 'shrine', look: 'crypt', lookAt: (tl) => { if (ups.some(([a, b]) => tl >= a && tl < b)) return ['cryptUp']; const tA = tT1 - 0.6, tB = tFlop + 0.9;      // by the band's light, and more of it while he fights it (up through cryptGlow and on, and back the same way)
        if (tl < tA || tl >= tB + 0.8) return ['crypt', 'cryptGlow', 0.5]; if (tl < tA + 0.4) return ['crypt', 'cryptGlow', lerp(0.5, 1, sstep(tA, tA + 0.4, tl))]; if (tl >= tB) return ['crypt', 'cryptGlow', lerp(1, 0.5, sstep(tB, tB + 0.8, tl))];
        return ['cryptGlow', 'cryptPull', clamp((0.5 * sstep(tA + 0.4, tA + 0.8, tl) + 0.45 * resist(tl)) * (1 - sstep(tB - 0.5, tB, tl)), 0, 1)]; }, cast: { manny: K, pip: KP }, fxG, uT,
      cam(shot) {
        shot([{ t: 0, tg: wallPt(aW, 1.3, 0.7), az: azOf(wIn[0], wIn[2]) - 22, el: 4, d: 3.8, sh: [5, 1.5, 1, 6] }, { t: tGo, tg: wallPt(aW, 1.15, 0.7), az: azOf(wIn[0], wIn[2]) - 18, el: 4, d: 3.5, e: 'lin' }]);
        shot([{ t: tGo, tg: [4.5, 1.0, 1.3], az: -61, el: 4, d: 3.1, on: 'manny', bone: 'chest', oy: 0.1, fw: 0.9, sh: [3, 1, 1.3, 8] }, { t: tHopP - 0.2, tg: [2.0, 1.0, 1.3], az: -56, el: 4, d: 2.9, fw: 0.9, e: 'lin' }]);
        shot([{ t: tHopP - 0.2, tg: up3(S1, 0.75), az: 50, el: 5, d: 3.1, sh }, { t: tT1 - 0.3, tg: up3(S1, 0.75), az: 49, el: 5, d: 3.0, e: 'lin' }]);
        // from his left and in front, near: the arm with the band on it is the one towards us, held out clear of him, and she looks on over his shoulder
        shot([{ t: tT1 - 0.3, tg: [S1[0] + 0.12, S1[1] + 1.1, S1[2] + 0.1], az: 105, el: 6, d: 2.15, sh }, { t: tHv, tg: [S1[0] + 0.12, S1[1] + 1.1, S1[2] + 0.1], az: 102, el: 6, d: 2.0, e: 'lin' }, { t: tFlop - 0.1, tg: [S1[0] + 0.1, S1[1] + 1.05, S1[2] + 0.08], az: 101, el: 6, d: 2.15, e: 'io' }, { t: tFlop + 0.4, tg: up3(S1, 0.72), az: 100, el: 8, d: 2.4, e: 'io' }]);
        shot([{ t: tFlop + 0.4, tg: [S1[0] + 0.1, 1.12, S1[2] + 0.05], az: 30, el: 6, d: 2.1, sh }, { t: tPip + 0.25, tg: [S1[0] + 0.1, 1.12, S1[2] + 0.05], az: 26, el: 6, d: 1.9, e: 'lin' }]);
        shot(UP(tPip + 0.25, t['2.36'] - 0.2)); shot(DN(t['2.36'] - 0.2, t['2.37'] - 0.2)); shot(UP(t['2.37'] - 0.2, t['2.38'] - 0.2, 1.9, 1.8)); shot(DN(t['2.38'] - 0.2, t['2.39'] - 0.2, 2.4, 2.3)); shot(UP(t['2.39'] - 0.2, e['2.39'] + 0.5, 1.8, 1.72)); shot(DN(e['2.39'] + 0.5, T13, 2.4, 2.0));
      },
      lines: [...D33.lines, ...D34.lines, ...D35.lines, [tBt + 1.14, 'x.ow2', { mute: 1, rate: 1.05 }]],
      bed: () => ({ wind: 0.1, drone: 0.6, sub: 0.5 }),
      cues: [[tDrop + 0.42, (k, a) => k.thud(a, 0.5)], ...[0.3, 0.75, 1.2, 1.65, 2.1, 2.5].map((d) => [tGo + d, (k, a) => k.step(a, 0.35)]), [tHopP + 0.54, (k, a) => k.pat(a)], ...[0, 1, 2].map((i) => [tT1 + 0.36 + i * 0.44, (k, a) => { k.creak(a, 0.4); k.ting(a + 0.08); }]), [tBt + 0.5, (k, a) => k.knock(a, 0.3)], [tBt + 1.08, (k, a) => { k.ting(a); k.bell(a, 1568, 1.2, 0.04); }], [tHv + 0.45, (k, a) => k.creak(a, 0.8)], [tFlop, (k, a) => k.whoosh(a, 0.5)],
        [tFlop + 0.25, (k, a) => k.thud(a, 0.5)], [tPip - 0.4, (k, a) => k.rustle(a, 0.5)], [t['2.36'] + 1.63, (k, a) => k.shing(a, 1.25)], [e['2.39'] + 2.0, (k, a) => { k.shimmer(a); k.bell(a, 880, 4, 0.05); }], [e['2.39'] + 2.6, (k, a) => k.bell(a, 1174.66, 4.5, 0.05)]],
      update(tl, amb, fx) { fx.fade = sstep(T13 - 1.8, T13 - 0.2, tl); shrine.band.visible = false; figS.position.set(FIGR[0], FIGR[1], FIGR[2]); armBand(_v);
        crypt(amb, { open: 0.3, band: 0.6 + 2.2 * G.onyx + 1.5 * pulse(tl, e['2.39'] + 2.0, 1.5) + 2.4 * resist(tl), at: _v, stone: 0.4 + 0.6 * G.onyx + 1.2 * resist(tl), pics: [0.07, 0.07, 0.07, 0.07, 0.07, 0.07] }); },
    });
  }
}
