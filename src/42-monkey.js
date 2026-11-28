/* ------------------------------------------------------------------ hands: four fingers and a thumb on their own bones; with claws, each one slides out of its fingertip along its own curve */
const FINGERS = [[0.0275, 0.048, 0.040, 0.0108], [0.0092, 0.053, 0.044, 0.0112], [-0.0092, 0.050, 0.041, 0.0108], [-0.0275, 0.041, 0.034, 0.0098]];
function handBones(R, x, k, claws) {
  const s = x === 'R' ? 1 : -1, hb = R.b['hand' + x], H = { s, k, f: [], claws: [] }, Rc = 0.06 * k, C = 0.0045 * k;
  const claw = (par, y, kk) => { const piv = R.bone('cw' + x + H.claws.length, par, 0, y, 0), h = R.bone('ch' + x + H.claws.length, piv, 0, 0, s * (C - Rc) * kk); H.claws.push({ piv, h, kk }); };
  FINGERS.forEach(([fx, l0, l1, r], i) => { const p0 = R.bone('f' + x + i + 'a', hb, fx * k, -0.088 * k, 0), p1 = R.bone('f' + x + i + 'b', p0, 0, -l0 * k, 0); H.f.push({ p0, p1, fx, l0, l1, r }); if (claws) claw(p1, (-l1 - 0.004) * k, 1); });
  H.t0 = R.bone('t' + x + 'a', hb, 0.034 * k, -0.026 * k, -0.008 * k * s); H.t1 = R.bone('t' + x + 'b', H.t0, 0, -0.04 * k, 0); if (claws) claw(H.t1, -0.036 * k, 0.92);
  H.set = (grip, spread, out) => {
    for (const f of H.f) { f.p0.rotation.set(s * (0.06 + grip * 1.38), 0, (f.fx / 0.0275) * 0.2 * spread); f.p1.rotation.x = s * (0.1 + grip * 1.5); }
    const fist = sstep(0.55, 1, grip);                                                // a fist: the thumb folds across the fingers instead of standing off them
    H.t0.rotation.set(s * lerp(0.3 + grip * 0.75, 0.5, fist), -s * lerp(0.35, 1.5, fist), lerp(0.8 + spread * 0.25 - grip * 0.25, 0.3, fist)); H.t1.rotation.set(s * lerp(0.15 + grip * 0.9, 1.4, fist), 0, 0); H.tk = 0;
    H.claws.forEach((c, i) => { const e = sat(out * 1.8 - i * 0.2); c.piv.scale.setScalar(e > 0.02 ? lerp(0.3, 1, e) : 1e-4); c.h.rotation.x = -s * (1 - e) * 0.6; });
  };
  /* A hand closing on something: the fingers and the thumb fold until they touch it, and stop there. c: its middle, in this hand's frame; rx, ry, rz: its half-sizes along the hand's axes (all in the body's own size);
     g: how far the hand would close with nothing in it (1: it is gripping; a keyed grip: it is only near). Each finger folds at its knuckle until either of its joints is on the thing, then at its middle until the tip is;
     the thumb's tip is laid on it from the side. Called after the body has been posed, by whoever knows where the thing is (hold, touch). */
  const PAD = 0.0015 * k, sq = (v) => v * v, hits = (a, b, r, c, rx, ry, rz, dx) => { for (let i = 0; i <= 6; i++) { _gv.lerpVectors(a, b, i / 6); const X = (dx === undefined ? _gv.x - c.x : dx) / (rx + r + PAD), Y = (_gv.y - c.y) / (ry + r + PAD), Z = (_gv.z - c.z) / (rz + r + PAD); if (X * X + Y * Y + Z * Z < 1) return true; } return false; };
  H.close = (c, rx, ry, rz, g = 1) => {
    const STEP = 0.03, A0 = 0.06 + 1.38 * g, A1 = 0.1 + 1.5 * g; if (H.tk > 0) { H.t0.quaternion.copy(_gt0); H.t1.quaternion.copy(_gt1); H.tk = 0; }      /* (a thumb that tuck() laid down goes back to where set() had it: what follows is as it was before there was a tuck) */
    for (const f of H.f) {
      const r0 = f.r * k, r1 = f.r * 0.95 * k, l0 = f.l0 * k, l1 = f.l1 * k, dx = (f.fx * k - c.x) * 0.6;      /* (the outer fingers are given a little of the thing to close on even where it has tapered away) */
      const B = _g0.set(f.fx * k, -0.088 * k, 0), at = (a0, a1) => { _g1.set(B.x, B.y - l0 * Math.cos(a0), -s * l0 * Math.sin(a0)); _g2.set(B.x, _g1.y - l1 * Math.cos(a0 + a1), _g1.z - s * l1 * Math.sin(a0 + a1)); };
      let a0 = -0.3, a1 = 0.02, on = false; for (; a0 < A0; a0 += STEP) { at(a0 + STEP, a1); if (hits(B, _g1, r0, c, rx, ry, rz, dx) || hits(_g1, _g2, r1, c, rx, ry, rz, dx)) { on = true; break; } }
      if (!on) a0 = A0; at(a0, a1); on = false; for (; a1 < A1; a1 += STEP) { at(a0, a1 + STEP); if (hits(_g1, _g2, r1, c, rx, ry, rz, dx)) { on = true; break; } }
      if (!on) a1 = A1; f.p0.rotation.x = s * a0; f.p1.rotation.x = s * a1;
    }
    /* the thumb: its tip is put on the thing, on the side nearer the thumb and away from the palm, with its joint standing off: two bones, solved as a limb is. Only a hand that means to grip does it, and only within reach */
    const rt = 0.0118 * k + PAD, Rx = rx + rt, Ry = ry + rt, Rz = rz + rt, P0 = _g0.copy(H.t0.position), n = _g1.subVectors(P0, c), w = sstep(0.4, 0.75, g);
    if (w > 0 && sq(n.x / Rx) + sq(n.y / Ry) + sq(n.z / Rz) > 1) {
      n.normalize().multiplyScalar(0.75); n.z -= s * 0.65; n.normalize(); const m = 1 / Math.sqrt(sq(n.x / Rx) + sq(n.y / Ry) + sq(n.z / Rz)), Tt = _g2.copy(c).addScaledVector(n, m);
      if (Tt.distanceTo(P0) < 0.085 * k) {
        _gp.addVectors(P0, Tt).multiplyScalar(0.5).sub(c); ik2(P0, Tt, 0.04 * k, 0.032 * k, _gp, _gm, _ge, _gpp);
        _gv.subVectors(_gm, P0).normalize(); planeQ(_gv, _gn.copy(_gpp).addScaledVector(_gv, -_gpp.dot(_gv)).normalize().multiplyScalar(s), _gq0);
        _gv.subVectors(_ge, _gm).normalize(); planeQ(_gv, _gn.copy(_gpp).addScaledVector(_gv, -_gpp.dot(_gv)).normalize().multiplyScalar(s), _gq1);
        _gq1.premultiply(_gq2.copy(_gq0).invert()); H.t0.quaternion.slerp(_gq0, w); H.t1.quaternion.slerp(_gq1, w);
      }
    }
    hb.updateWorldMatrix(false, true);
  };
  /* The thumb of a fist, laid along the side of the forefinger (w: 0..1). H.set stands a fist's thumb straight up off it, which from the side is a thumb held up. Called after H.set, every frame, for a hand whose grip is a fist's (0.85 and over),
     or as the channels tuL / tuR say (0: up, 1: down). A hand that then closes on something (H.close) starts from the thumb as set() had it. */
  H.tuck = (w) => { if (w <= 0) return; _gt0.copy(H.t0.quaternion); _gt1.copy(H.t1.quaternion); H.tk = w; const P0 = _g0.copy(H.t0.position), Tt = _g2.set(0.047 * k, -0.092 * k, -s * 0.036 * k);
    _gp.addVectors(P0, Tt).multiplyScalar(0.5).sub(_g1.set(0, -0.07 * k, -s * 0.03 * k)); ik2(P0, Tt, 0.04 * k, 0.032 * k, _gp, _gm, _ge, _gpp);
    _gv.subVectors(_gm, P0).normalize(); planeQ(_gv, _gn.copy(_gpp).addScaledVector(_gv, -_gpp.dot(_gv)).normalize().multiplyScalar(s), _gq0);
    _gv.subVectors(_ge, _gm).normalize(); planeQ(_gv, _gn.copy(_gpp).addScaledVector(_gv, -_gpp.dot(_gv)).normalize().multiplyScalar(s), _gq1);
    _gq1.premultiply(_gq2.copy(_gq0).invert()); H.t0.quaternion.slerp(_gq0, w); H.t1.quaternion.slerp(_gq1, w); };
  return H;
}
const _gv = new V3(), _g0 = new V3(), _g1 = new V3(), _g2 = new V3(), _gp = new V3(), _gm = new V3(), _ge = new V3(), _gpp = new V3(), _gn = new V3(), _gq0 = new Q4(), _gq1 = new Q4(), _gq2 = new Q4(), _gt0 = new Q4(), _gt1 = new Q4();
function handGeo(R, H, x, mats) {
  const { s, k } = H, m = s < 0, hb = 'hand' + x, Rc = 0.06 * k, C = 0.0045 * k;
  R.rigid(hb, mats.skin, place(new T.RoundedBoxGeometry(0.076 * k, 0.09 * k, 0.028 * k, 3, 0.0125 * k), 0, -0.046 * k, 0), m);
  if (mats.back) R.rigid(hb, mats.back, place(ball(0.036 * k, 0.046 * k, 0.013 * k, 14, 10), 0, -0.04 * k, 0.0085 * k), m);
  for (const f of H.f) {
    R.rigid(f.p0, mats.skin, place(new T.CapsuleGeometry(f.r * k, f.l0 * k, 4, 10), 0, -f.l0 * k / 2, 0), m);
    R.rigid(f.p1, mats.skin, place(new T.CapsuleGeometry(f.r * 0.95 * k, f.l1 * k, 4, 10), 0, -f.l1 * k / 2, 0), m);
  }
  R.rigid(H.t0, mats.skin, place(new T.CapsuleGeometry(0.0125 * k, 0.04 * k, 4, 10), 0, -0.02 * k, 0), m);
  R.rigid(H.t1, mats.skin, place(new T.CapsuleGeometry(0.0115 * k, 0.032 * k, 4, 10), 0, -0.016 * k, 0), m);
  for (const c of H.claws) {                                                          // a hooked blade: thick at the root, a point at the tip, curving towards the palm
    const kk = c.kk, pts = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * 1.15; pts.push(new V3(0, -Rc * kk * Math.sin(a), (Rc - C) * kk + C * kk - Rc * kk * (1 - Math.cos(a)))); }
    R.rigid(c.h, mats.claw, sweep(pts, (u) => { const w = Math.pow(1 - u, 0.7); return [0.0078 * k * kk * w + 0.0002, 0.0052 * k * kk * w + 0.0002]; }, 8, { up: new V3(0, 0, 1) }), m);
  }
}

/* ------------------------------------------------------------------ a monkey. Every one of the troop is built here; o says how they differ.
   o.k size · o.head · o.col colours · o.eye texture · o.sash / o.wraps / o.band what they can wear · o.panther: can turn into the hero (claws, fangs, whiskers, ruff, crest, a longer tail) · o.extra(R, mats) */
const MONKEY_COL = { fur: 0x202128, sheen: 0x70768c, skin: 0x3a2d2a, face: 0x8f6f5a, muzzle: 0xa98a72, ear: 0x7a554c, lid: 0x6f5546, sash: 0xa3131a };
function buildMonkey(o = {}) {
  const C = Object.assign({}, MONKEY_COL, o.col), D = { k: o.k || 1, stand: 0.68, hipY: 0.06, hipW: 0.105, thigh: 0.30, shin: 0.29, ankle: 0.07, sp0: 0.15, sp1: 0.17, sp2: 0.20, neck: 0.07, shY: 0.13, shW: 0.236, upper: 0.36, fore: 0.35, shrug: 0.05, breath: 0.035, tau: 0.028, hand: [0.19, 0.115, 0.069, 0.057] };
  const R = new Rig(D, o.name || 'M'), b = R.b, NT = 12, TL = 0.098, HK = 1.3;
  const tailC = R.chain({ name: 'tail', parent: 'pelvis', at: [-0.10, 0.01, 0], n: NT, len: TL, grav: 0.12, rad: 0.03, keep: true, radAt: (i) => lerp(0.04, 0.017, Math.pow(i / NT, 0.8)), pinW: 'tlw', pinP: 'tlp', pinS: 'tls', pinB: 'tlb', pinV: 'tlv', pinN: 'tln',      /* (tlw, tlp: its end caught on something, as a sash end can be held; tls: which way it bows on the way there: 1 hangs like a rope, -1 arches up like a tail that is holding something; tln: the joint that is held, when it is not the end: 8 for a tail whose last four joints are coiled round a thing, coilTail) */
    rest: (i, t, amb, out) => { let a = R.num('tl', t, 0, 0.45) + R.num('tl', t, 1, 0.2) * i; if (R.packOn) a = Math.min(a, -0.4 + 0.2 * i);      /* under a bag, not up through it */ out.set(-Math.cos(a), Math.sin(a), Math.sin(amb * 1.5 - i * 0.5) * R.num('tl', t, 2, 0.3) * (0.2 + i / NT)).normalize(); } });
  /* the sash: a band round the waist (above the hips: lower, it read as a pair of shorts), knotted on the right side, with two ends hanging from the knot. The ends are kept out of his own trunk and legs
     and of whatever else is solid, so they lie over the thigh rather than through it; each can be held by somebody (tw0, tw1: how firmly; tp0, tp1: where), and the knot can be absent (kn: 0) until it is tied. */
  const SASH = { y: [0.047, 0.07, 0.1, 0.123], K: [0.04, 0.085, 0.131], n: 5, len: 0.066, w: 0.605 }, sashAt = (k) => [SASH.K[0] + 0.014 - k * 0.03, SASH.K[1] - 0.006, SASH.K[2] + 0.004];
  const tied = (at) => { const a = new V3(at[0], at[1], at[2]), c = new V3(at[0], at[1] - D.sp0, at[2]), q = new V3(); return (out) => out.copy(a).applyMatrix4(b.pelvis.matrixWorld).lerp(q.copy(c).applyMatrix4(b.spine.matrixWorld), SASH.w); };      // a point on the band: it bends with the waist, between the hips and the spine
  if (o.sash) for (const k of [0, 1]) R.chain({ name: 'sash' + k, parent: 'pelvis', at: sashAt(k), n: SASH.n, len: SASH.len, grav: 0.03, rad: 0.03, lag: 2, hang: 0.7, keep: true, fit: true, ownFrom: 1, root: tied(sashAt(k)), pinW: 'tw' + k, pinP: 'tp' + k, pinN: 'tn' + k, pinF: true, pinV: 'tq' + k,      /* (tn: held by that joint, not by its tip; tq: by way of so many corners, tq01 / tq11 the first: two ends twisted round each other go by way of the twist) */
    rest: (i, t, amb, out) => out.set(-0.1 - k * 0.25 + Math.sin(amb * 2.3 + k * 2 + i) * 0.12, -1, 0.12 + Math.sin(amb * 1.7 + k) * 0.06).normalize() });
  const knotB = o.sash ? R.bone('sashK', b.pelvis, SASH.K[0], SASH.K[1], SASH.K[2]) : null, knotAt = tied(SASH.K), knotA = o.sash ? R.bone('sashA', b.pelvis, SASH.K[0], SASH.K[1], SASH.K[2]) : null;      /* (sashA: where the knot is, in a frame that is not made small with it: x ahead of him, y up, z to his right) */
  const hands = { L: handBones(R, 'L', HK, !!o.panther), R: handBones(R, 'R', HK, !!o.panther) }; R.hands = hands;
  // the face: everything that moves has a bone
  const skull = R.bone('skull', b.head, 0, 0, 0); skull.scale.setScalar(o.head || 1.2);
  const jaw = R.bone('jaw', skull, 0.045, 0.058, 0), EYE = [0.099, 0.126, 0.046], face = { eye: [], lidU: [], lidL: [], brow: [] };
  for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L', e = R.bone('eye' + x, skull, EYE[0], EYE[1], s * EYE[2]); e.rotation.y = -s * 0.14; face.eye.push(e);
    face.lidU.push(R.bone('lidU' + x, skull, EYE[0], EYE[1], s * EYE[2])); face.lidL.push(R.bone('lidL' + x, skull, EYE[0], EYE[1], s * EYE[2])); face.brow.push(R.bone('brow' + x, skull, 0.109, 0.158, s * 0.045)); }
  const mane = R.bone('mane', skull, 0, 0, 0), maneJ = R.bone('maneJ', jaw, 0, 0, 0);          // what only a panther has rides these two, and is shrunk to nothing until it is wanted
  // a bag for the back (o.pack): the sack rides one bone down the back, its flap another; the straps are part of the skin of the trunk
  const PK = { x: -0.092, y: 0.145, low: new V3(-0.075, -0.015, 0), len: 0.33 }, packB = o.pack ? R.bone('pack', b.chest, PK.x, PK.y, 0) : null, lidB = o.pack ? R.bone('packLid', packB, -0.15, 0.004, 0) : null;
  R.finish();
  { const hs = o.head || 1.2, Z = [0, 0, 0];                                          // the trunk as four balls (what rests on things), and the whole body as capsules (what others are kept out of)
    R.probes = [['pelvis', 0, 0, 0, 0.092], ['spine', 0.01, 0.06, 0, 0.097], ['chest', 0.022, 0.06, 0, 0.126], ['skull', 0.002, 0.106, 0, 0.107 * hs], ['pelvis', -0.10, 0.01, 0, 0.037]];   // the last is the root of the tail
    R.capT = [['pelvis', [0, -0.04, 0], 'spine', [0.005, 0, 0], 0.09, 0.094, 'pv'], ['spine', [0.008, 0, 0], 'chest', [0.016, 0.02, 0], 0.094, 0.112, 'sp'], ['chest', [0.02, 0.03, 0], 'neck', [0.005, -0.02, 0], 0.122, 0.085, 'ch'],
      ['skull', [0.004, 0.106, 0], 'skull', [0.02, 0.1, 0], 0.104 * hs, 0.104 * hs, 'head'], ['skull', [0.06, 0.085, 0], 'skull', [0.125, 0.066, 0], 0.06 * hs, 0.045 * hs, 'head']];
    if (o.pack) R.capT.push(['pack', [-0.1, -0.09, 0], 'pack', [-0.115, -0.25, 0], 0.125, 0.14, 'pack', 'packOn']);        // only while it is worn, and only its wearer's limbs and tail are kept out of it
    for (const x of ['L', 'R']) R.capL.push(['arm' + x, Z, 'fore' + x, Z, 0.07, 0.047, 'a' + x], ['fore' + x, Z, 'hand' + x, Z, 0.05, 0.034, 'f' + x], ['hand' + x, [0, -0.03, 0], 'hand' + x, [0, -0.15, 0], 0.04, 0.034, 'h' + x],
      ['thigh' + x, Z, 'shin' + x, Z, 0.088, 0.058, 't' + x], ['shin' + x, Z, 'foot' + x, Z, 0.056, 0.036, 's' + x], ['foot' + x, [0, -0.04, 0], 'foot' + x, [0.15, -0.045, 0], 0.034, 0.03, 'ft' + x]); }

  const fur = new T.MeshPhysicalMaterial({ color: C.fur, roughness: 0.78, sheen: 1, sheenRoughness: 0.42, sheenColor: new T.Color(C.sheen), normalMap: TX.fur, normalScale: new V2(0.35, 0.35) });
  const skinM = new T.MeshStandardMaterial({ color: C.skin, roughness: 0.6 }), faceM = new T.MeshStandardMaterial({ color: C.face, roughness: 0.62 }), muzM = new T.MeshStandardMaterial({ color: C.muzzle, roughness: 0.6 });
  const dark = new T.MeshPhysicalMaterial({ color: 0x110c0b, roughness: 0.3, clearcoat: 0.6 }), earM = new T.MeshStandardMaterial({ color: C.ear, roughness: 0.7 }), lidK = new T.MeshStandardMaterial({ color: C.lid, roughness: 0.6, side: T.DoubleSide });
  const clawM = new T.MeshPhysicalMaterial({ color: 0xece6d6, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, emissive: 0xfff0c8, emissiveIntensity: 0 });
  const toothM = new T.MeshStandardMaterial({ color: 0xece4d2, roughness: 0.35 }), gumM = new T.MeshStandardMaterial({ color: 0x3a0e12, roughness: 0.5 });
  const cloth = new T.MeshStandardMaterial({ color: C.sash, roughness: 0.88, side: T.DoubleSide }), wrapM = new T.MeshStandardMaterial({ color: 0xcfc3a8, roughness: 0.9 });
  const gold = new T.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.32, metalness: 0.9 }), whiskM = new T.MeshStandardMaterial({ color: 0xd8d2c8, roughness: 0.5 }); whiskM.userData.noShadow = true;
  const eyeT = o.eye || TX.eye, eyeM = new T.MeshPhysicalMaterial({ map: eyeT, emissiveMap: eyeT, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }); eyeM.userData.noShadow = true;
  R.mats = { fur, clawM, eyeM, skinM, faceM, muzM, earM, cloth, wrapM, gold, lidK };

  /* ---- body */
  const TORSO = [[-0.125, 0, .070, .095], [-0.06, 0, .098, .140], [0.02, 0, .096, .130], [0.10, .004, .086, .108], [0.18, .008, .092, .120], [0.27, .014, .114, .166], [0.36, .022, .134, .205], [0.44, .016, .126, .216], [0.495, .004, .100, .168], [0.535, 0, .072, .092], [0.57, 0, .060, .068], [0.615, .004, .056, .060]];
  const CEN = [[-0.03, 'pelvis'], [0.16, 'spine'], [0.36, 'chest'], [0.545, 'neck'], [0.62, 'head']];
  const wt = (y) => { if (y <= CEN[0][0]) return [R.I('pelvis'), 1, 0, 0]; for (let i = 0; i < CEN.length - 1; i++) if (y <= CEN[i + 1][0]) { const f = (y - CEN[i][0]) / (CEN[i + 1][0] - CEN[i][0]); return [R.I(CEN[i][1]), 1 - f, R.I(CEN[i + 1][1]), f]; } return [R.I('head'), 1, 0, 0]; };
  const tr = (y) => { for (let i = 0; i < TORSO.length - 1; i++) if (y <= TORSO[i + 1][0]) { const a = TORSO[i], c = TORSO[i + 1], f = sat((y - a[0]) / (c[0] - a[0])); return [lerp(a[1], c[1], f), lerp(a[2], c[2], f), lerp(a[3], c[3], f)]; } return TORSO[TORSO.length - 1].slice(1); };
  R.part(fur, yloft(TORSO.map(([y, x, rx, rz]) => ({ y, x, rx, rz, e: 2.25, sk: wt(y) })), 32, { capA: true, capB: true }));
  const two = (a, c, y0, y1) => (y) => { const f = sat((y0 - y) / (y0 - y1)); return [R.I(a), 1 - f, R.I(c), f]; };
  const SHY = D.sp0 + D.sp1 + D.shY, U = D.upper, F = D.fore, ARM = [[0.03, .064, .064], [0, .079, .074], [-0.2 * U, .075, .067], [-0.46 * U, .065, .058], [-0.76 * U, .052, .049], [-U, .047, .045], [-U - 0.17 * F, .055, .050], [-U - 0.41 * F, .052, .046], [-U - 0.71 * F, .040, .037], [-U - F, .033, .032]];
  const armR = (y) => { for (let i = 0; i < ARM.length - 1; i++) if (y >= ARM[i + 1][0]) { const f = (ARM[i][0] - y) / (ARM[i][0] - ARM[i + 1][0]); return lerp(ARM[i][1], ARM[i + 1][1], f); } return ARM[ARM.length - 1][1]; };
  const TH = D.thigh, SH = D.shin, LEG = [[0.05, 0, .082, .080], [0, 0, .096, .092], [-0.3 * TH, .006, .094, .088], [-0.62 * TH, .006, .080, .074], [-0.91 * TH, 0, .062, .059], [-TH, 0, .058, .056], [-TH - 0.21 * SH, -.008, .062, .057], [-TH - 0.55 * SH, -.006, .049, .045], [-TH - 0.85 * SH, 0, .037, .035], [-TH - SH - 0.02, 0, .034, .033]];
  for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L';
    const aw = two('arm' + x, 'fore' + x, -U + 0.05, -U - 0.05); R.part(fur, yloft(ARM.map(([y, rx, rz]) => ({ y: SHY + y, z: s * D.shW, rx, rz, sk: aw(y) })), 18, { capA: true, capB: true }));
    const lw = two('thigh' + x, 'shin' + x, -TH + 0.05, -TH - 0.05); R.part(fur, yloft(LEG.map(([y, xo, rx, rz]) => ({ y: -D.hipY + y, x: xo, z: s * D.hipW, rx, rz, sk: lw(y) })), 18, { capA: true, capB: true }));
    // wraps on the forearms
    if (o.wraps) R.rigid('fore' + x, wrapM, yloft([0.30, 0.46, 0.64, 0.82].map((u) => { const r = armR(-U - u * F) + 0.0035; return { y: -u * F, rx: r, rz: r * 0.93 }; }), 16));
  }
  if (o.band) R.rigid('armL', gold, yloft([0.30, 0.34, 0.40, 0.44].map((u, i) => { const r = armR(-u * U) + (i === 1 || i === 2 ? 0.006 : 0.003); return { y: -u * U, rx: r, rz: r * 0.91 }; }), 18));
  const tw = (y) => { const sgm = (0.01 - y) / TL - 0.5, lo = clamp(Math.floor(sgm), 0, NT - 2), f = sat(sgm - lo); return [R.I('tail' + lo), 1 - f, R.I('tail' + (lo + 1)), f]; };
  const tailR = []; for (let i = 0; i <= NT * 2; i++) { const u = i / (NT * 2), y = 0.01 - u * NT * TL, r = lerp(0.038, 0.014, Math.pow(u, 0.8)) * (1 + 0.3 * Math.exp(-Math.pow((u - 0.97) / 0.06, 2))); tailR.push({ y, x: -0.10, rx: r, rz: r, sk: tw(y) }); }
  R.part(fur, yloft(tailR, 12, { capB: true }));
  // the red sash and its two loose ends
  if (o.sash) {
  R.part(cloth, yloft(SASH.y.map((y, i) => { const [x, rx, rz] = tr(y), k = i === 0 || i === 3 ? 1.03 : 1.085; return { y, x, rx: rx * k + 0.003, rz: rz * k + 0.003, e: 2.25, sk: wt(y) }; }), 32));
  for (const k of [0, 1]) { const at = sashAt(k), L = SASH.n * SASH.len, sw = (y) => { const sgm = (at[1] - y) / SASH.len - 0.5, lo = clamp(Math.floor(sgm), 0, SASH.n - 2), f = sat(sgm - lo); return [R.I('sash' + k + lo), 1 - f, R.I('sash' + k + (lo + 1)), f]; };
    const rr = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = at[1] - u * L; rr.push({ y, x: at[0], z: at[2], rx: 0.02 + 0.014 * u, rz: 0.004, e: 4, sk: sw(y) }); }
    R.part(cloth, yloft(rr, 10, { capB: true })); }
  R.rigid(knotB, cloth, place(ball(0.034, 0.03, 0.026, 12, 8), 0, 0, 0));
  }

  /* ---- the bag: a sack with an open top and a flap, hung from two straps that run over the shoulders, down the chest and back under the arms */
  if (o.pack) {
    const PC = o.pack, packM = R.mats.packM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, side: T.DoubleSide }), E = 2.25, DG = PI / 180;
    const cSack = PC.sack ?? 0x3f8f86, cStrap = PC.strap ?? 0xe2d3ae, cFlap = PC.flap ?? 0x2c6660, cPatch = PC.patch ?? 0xd9a441;
    const SK = [[0, 0.15, 0.125], [-0.03, 0.166, 0.137], [-0.10, 0.2, 0.152], [-0.2, 0.226, 0.16], [-0.28, 0.23, 0.16], [-0.33, 0.205, 0.15], [-0.36, 0.15, 0.125]];      // down the sack: [height below its rim, how deep, half its width]
    R.rigid(packB, packM, tint(yloft(SK.map(([y, d, w]) => ({ y, x: -d / 2, rx: d / 2, rz: w, e: 3 })).reverse(), 28, { capA: true, capK: 0.5 }), cSack));
    R.rigid(packB, packM, tint(yloft([[-0.034, 0.004], [-0.024, 0.0105], [-0.012, 0.004]].map(([y, m]) => { const d = lerp(0.15, 0.166, -y / 0.03); return { y, x: -d / 2, rx: d / 2 + m, rz: lerp(0.125, 0.137, -y / 0.03) + m, e: 3 }; }), 28), cStrap));   // the cord round its neck
    R.rigid(packB, packM, tint(place(ball(0.011, 0.052, 0.056, 14, 10), -0.229, -0.205, 0.022, 0.25, 0, 0), cPatch));                                        // a patch
    R.rigid(lidB, packM, tint(sheet(12, 14, (u, v, p) => { const a = 2 * u - 1, c = 2 * v - 1, a1 = a * Math.sqrt(1 - 0.3 * c * c), c1 = c * Math.sqrt(1 - 0.3 * a * a);
      p.set(0.083 * (1 + a1) - 0.006, 0.05 * Math.pow(1 - a * a, 0.8) * Math.pow(1 - c * c, 0.6) - 0.012 * (a * a + c * c) + 0.004, 0.146 * c1); }), cFlap));
    // the skin of the trunk at height y towards (dx, dz) from its middle; which way it faces; and a strap lying on it along a path of [height, degrees round from the front]
    const skinAt = (y, dx, dz, out) => { const [cx, rx, rz] = tr(y), sc = Math.pow(Math.pow(Math.abs(dx) / rx, E) + Math.pow(Math.abs(dz) / rz, E), -1 / E); return out.set(cx + dx * sc, y, dz * sc); };
    const inOut = (x, y, z) => { const [cx, rx, rz] = tr(y); return Math.pow(Math.abs(x - cx) / rx, E) + Math.pow(Math.abs(z) / rz, E); };
    const faceAt = (p, out) => { const h = 0.004; return out.set(inOut(p.x + h, p.y, p.z) - inOut(p.x - h, p.y, p.z), inOut(p.x, p.y + h, p.z) - inOut(p.x, p.y - h, p.z), inOut(p.x, p.y, p.z + h) - inOut(p.x, p.y, p.z - h)).normalize(); };
    const onSkin = (q, out) => skinAt(q.y, q.x - tr(q.y)[0], q.z, out);
    const strap = (path, wd, th, n) => {
      const P = curve(path.map(([y, a]) => skinAt(y, Math.cos(a * DG), Math.sin(a * DG), new V3())), n).map((q) => onSkin(q, new V3())), tn = new V3(), nm = new V3(), sd = new V3(), q = new V3();
      const OFF = [-1, -1, -0.42, 0.42, 1, 1], HT = [-0.005, th * 0.7, th, th, th * 0.7, -0.005];
      const g = sheet(n, 5, (u, v, p) => { const i = Math.round(u * n), k = Math.round(v * 5); tn.copy(P[Math.min(n, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); faceAt(P[i], nm); sd.crossVectors(nm, tn).normalize();
        onSkin(q.copy(P[i]).addScaledVector(sd, OFF[k] * wd / 2), p); faceAt(p, nm); p.addScaledVector(nm, HT[k]); });
      const ps = g.attributes.position, si = new Uint16Array(ps.count * 4), sw = new Float32Array(ps.count * 4);
      for (let i = 0; i < ps.count; i++) { const w = wt(ps.getY(i)); si[i * 4] = w[0]; sw[i * 4] = w[1]; si[i * 4 + 1] = w[2] || 0; sw[i * 4 + 1] = w[3] || 0; }
      g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return tint(g, cStrap);
    };
    const OVER = [[0.452, 152], [0.496, 128], [0.5185, 90], [0.497, 54], [0.45, 42], [0.385, 44], [0.325, 58], [0.285, 88], [0.262, 122], [0.243, 152]];
    for (const sgn of [-1, 1]) R.part(packM, strap(OVER.map(([y, a]) => [y, a * sgn]), 0.034, 0.0075, 56));
    R.part(packM, strap([[0.403, -44], [0.4, -22], [0.398, 0], [0.4, 22], [0.403, 44]], 0.017, 0.0085, 20));                                               // and one across the chest, to keep them on
  }

  for (const x of ['L', 'R']) handGeo(R, hands[x], x, { skin: skinM, back: fur, claw: clawM });

  /* ---- feet: long and hand-like, the big toe standing off */
  for (const s of [-1, 1]) { const ft = 'foot' + (s > 0 ? 'R' : 'L'), m = s < 0, K = 1.25;
    R.rigid(ft, skinM, place(yloft([[-0.045, .024, .027, 2.4], [0, .034, .035, 2.4], [0.06, .027, .041, 2.6], [0.115, .019, .046, 2.8], [0.148, .014, .043, 2.8]].map(([y, rx, rz, e]) => ({ y: y * K, x: 0.07 - rx, rx, rz: rz * K, e })), 18, { capA: true, capB: true }), 0, 0, 0, 0, 0, -PI / 2), m);
    for (let i = 0; i < 4; i++) R.rigid(ft, skinM, place(new T.CapsuleGeometry(0.0115, 0.034, 4, 8), 0.168 * K, -0.0575, (-0.012 + i * 0.0165) * K, 0, 0, -PI / 2 + 0.12), m);
    R.rigid(ft, skinM, place(new T.CapsuleGeometry(0.0135, 0.044, 4, 8), 0.125 * K, -0.055, -0.05 * K, -0.55, 0, -PI / 2 + 0.1), m);
    R.rigid(ft, fur, place(ball(0.055, 0.024, 0.037, 12, 8), 0.03, -0.012, 0), m);
  }

  /* ---- head. A bare monkey face framed by fur, with a cat's nose and whisker pads */
  const HC = new V3(0.012, 0.108, 0), q = new V3();
  const mask = (v) => {                                                               // > 0 where the face is bare: two lobes round the eyes, one round the muzzle and chin
    const psi = Math.atan2(Math.abs(v.z), v.x), th = Math.asin(clamp(v.y, -1, 1)), a = 1 - Math.hypot((psi - 0.44) / 0.52, (th - 0.20) / 0.43), c = 1 - Math.hypot(psi / 0.70, (th + 0.42) / 0.56);
    return Math.log(Math.exp(a * 9) + Math.exp(c * 9)) / 9;
  };
  const skullAt = (d, p) => { const rx = d.x > 0 ? 0.112 : 0.120, ry = d.y > 0 ? 0.108 : 0.098, rz = 0.106 * (1 - 0.2 * Math.max(0, -d.y)); return p.set(d.x * rx, d.y * ry, d.z * rz); };
  R.rigid(skull, fur, blob(56, 40, (d, p) => { skullAt(d, p); q.copy(p).normalize(); p.multiplyScalar(1 - 0.04 * clamp(mask(q) * 7, -1, 1)).add(HC); }));
  R.rigid(skull, faceM, blob(56, 40, (d, p) => { skullAt(d, p); q.copy(p).normalize(); const psi = Math.atan2(Math.abs(q.z), q.x), th = Math.asin(clamp(q.y, -1, 1));
    const ridge = 0.008 * Math.exp(-Math.pow((th - 0.40) / 0.085, 2)) * sstep(1.0, 0.45, psi), socket = -0.004 * Math.exp(-(Math.pow((psi - 0.46) / 0.2, 2) + Math.pow((th - 0.17) / 0.16, 2)));
    p.multiplyScalar(1 + (ridge + socket) / p.length()).add(HC); }));
  R.rigid(skull, muzM, blob(28, 18, (d, p) => { const n = 1 - 0.3 * Math.max(0, d.x) * Math.abs(d.z); p.set(0.116 + d.x * 0.05, 0.067 + d.y * (d.y > 0 ? 0.034 : 0.023), d.z * 0.056 * n); }));
  for (const s of [-1, 1]) R.rigid(skull, muzM, place(ball(0.021, 0.0185, 0.0235, 14, 10), 0.149, 0.0595, s * 0.0205));
  R.rigid(skull, dark, blob(16, 12, (d, p) => p.set(0.1715 + d.x * 0.0115, 0.0845 + d.y * 0.0105, d.z * 0.0215 * (0.5 + 0.5 * sat(d.y * 0.7 + 0.6)))));
  R.rigid(skull, dark, place(new T.CapsuleGeometry(0.0022, 0.014, 3, 6), 0.1695, 0.068, 0));
  R.rigid(jaw, muzM, blob(24, 14, (d, p) => { p.set(0.062 + d.x * 0.049, -0.019 + d.y * (d.y > 0 ? 0.012 : 0.024), d.z * 0.043 * (1 - 0.3 * Math.max(0, d.x))); }));
  R.rigid(skull, gumM, place(ball(0.036, 0.011, 0.032, 14, 8), 0.105, 0.05, 0));
  for (const s of [-1, 1]) {
    if (o.panther) { R.rigid(mane, toothM, place(new T.ConeGeometry(0.0048, 0.019, 8), 0.154, 0.042, s * 0.0245, PI, 0, 0)); R.rigid(maneJ, toothM, place(new T.ConeGeometry(0.0036, 0.012, 8), 0.094, -0.004, s * 0.0185)); }
    // ears at the sides, like a monkey's
    R.rigid(skull, fur, place(ball(0.012, 0.047, 0.042, 16, 12), 0.006, 0.122, s * 0.107, s * 0.22, -s * 0.55, 0));
    R.rigid(skull, earM, place(place(ball(0.006, 0.035, 0.03, 14, 10), 0.0085, 0, 0), 0.006, 0.122, s * 0.107, s * 0.22, -s * 0.55, 0));
    // a ruff framing the face, swept back
    for (let i = 0; i < 5; i++) { const th = 0.05 - i * 0.2, psi = 1.02 + i * 0.03; q.set(Math.cos(th) * Math.cos(psi), Math.sin(th), s * Math.cos(th) * Math.sin(psi)); skullAt(q, _hp).multiplyScalar(0.97).add(HC);
      if (o.panther) R.rigid(mane, fur, aimed(tuft(0.07 - i * 0.004, 0.027 - i * 0.002, 0.7, 0.75), _hp, new V3(-0.55, -0.25 - i * 0.14, s * 0.62), new V3(-1, 0, 0))); }
    if (o.panther) for (let i = 0; i < 3; i++) R.rigid(mane, whiskM, place(new T.CylinderGeometry(0.0003, 0.0013, 0.085, 5), 0, 0.0425, 0).applyMatrix4(new M4().compose(new V3(0.152, 0.056 + i * 0.006, s * 0.04), new Q4().setFromEuler(new T.Euler(s * (1.75 - i * 0.22), s * 0.35, 0)), new V3(1, 1, 1))));
    // the eye: a dark rim, the ball, two lids
    const x = s > 0 ? 'R' : 'L';
    R.rigid(skull, dark, place(new T.SphereGeometry(0.0268, 16, 12), EYE[0] - 0.009, EYE[1], s * EYE[2]));
    R.rigid('eye' + x, eyeM, new T.SphereGeometry(0.0222, 24, 16));
    const lid = (a0, len) => { const g = new T.SphereGeometry(0.0241, 16, 10, a0 + PI, len, 0.16, PI - 0.32); g.rotateX(PI / 2); return g; };
    R.rigid('lidU' + x, lidK, lid(1.0, 1.75)); R.rigid('lidL' + x, lidK, lid(-2.75, 1.5));
    R.rigid('brow' + x, fur, sweep(curve([[0, -0.004, -0.031], [0.004, 0.002, -0.012], [0.003, 0.004, 0.01], [-0.006, 0, 0.034]], 10), (u) => lerp(0.0125, 0.006, u * u), 8), s < 0);
  }
  // a crest swept back over the crown; a plain monkey has a tuft there instead
  if (o.tuft !== 0) for (let i = 0; i < 3; i++) R.rigid(skull, fur, place(tuft(0.05 - i * 0.008, 0.02, -1.0 + i * 0.5, 1.2), HC.x + Math.cos(1.25 + i * 0.22) * 0.104, HC.y + Math.sin(1.25 + i * 0.22) * 0.1, (i - 1) * 0.02, 0, 0, 1.25 + i * 0.22 - 0.2 - PI / 2 + i * 0.25));
  if (o.extra) o.extra(R, R.mats, { skull, jaw, HC });
  if (o.panther) for (let i = 0; i < 6; i++) for (const side of (i % 2 ? [-1, 1] : [0])) { const al = 0.9 + i * 0.3, be = al + 0.95;
    R.rigid(mane, fur, place(tuft(0.085 - i * 0.004, 0.022, -1.0, 1.35), HC.x + Math.cos(al) * 0.106, HC.y + Math.sin(al) * 0.102, side * 0.024, 0, 0, be - PI / 2)); }
  R.build();

  /* Something between the teeth: the lower jaw closes on it and stops. a, b: the ends of the thing, a capsule of radius r, in the skull's frame. The jaw is left no more shut than touches it; if its keys have it wider, it stays wider. */
  const JAWP = []; for (const al of [0, 0.35, 0.7, 1.05, 1.4]) for (const zf of [-0.55, 0, 0.55]) { const c = Math.sqrt(1 - zf * zf), dx = Math.cos(al) * c, dy = Math.sin(al) * c; JAWP.push(new V3(0.062 + dx * 0.049, -0.019 + dy * 0.012, zf * 0.043 * (1 - 0.3 * dx))); }
  R.bite = (a, b, r) => {
    const d = _bd.subVectors(b, a), l2 = d.lengthSq(), hit = (th) => { const cs = Math.cos(th), sn = Math.sin(th); for (const p of JAWP) { _bp.set(jaw.position.x + p.x * cs + p.y * sn, jaw.position.y - p.x * sn + p.y * cs, p.z);
      const u = l2 > 1e-12 ? clamp(_bq.subVectors(_bp, a).dot(d) / l2, 0, 1) : 0; if (_bq.copy(a).addScaledVector(d, u).distanceTo(_bp) < r + 0.001) return true; } return false; };
    let th = -jaw.rotation.z; if (!hit(th)) return; for (; th < 0.7; th += 0.01) if (!hit(th + 0.01)) { th += 0.01; break; }
    jaw.rotation.z = -th; jaw.updateWorldMatrix(false, true);
  };
  R.face = (brow, lid, squint, jawOpen, glow, lookY = 0, lookP = 0, cross = 0) => {
    [-1, 1].forEach((s, i) => { face.brow[i].rotation.x = -s * brow * 0.5; face.brow[i].position.set(0.109 + brow * 0.004, 0.158 - brow * 0.009, s * (0.045 - brow * 0.003));
      face.lidU[i].rotation.z = -lid * 1.25; face.lidL[i].rotation.z = squint * 0.5; face.eye[i].rotation.set(0, -s * 0.14 + lookY + s * cross * 0.5, lookP); });      /* cross: both eyes turned in, at something on the end of his nose */
    jaw.rotation.z = -jawOpen * 0.55; eyeM.emissiveIntensity = glow;
  };
  const cA = new T.Color(C.fur), sA = new T.Color(C.sheen), fA = new T.Color(C.face), mA = new T.Color(C.muzzle), P = o.panther || {}, cB = new T.Color(P.fur ?? 0x202128), sB = new T.Color(P.sheen ?? 0x70768c), fB = new T.Color(P.face ?? 0x8f6f5a), mB = new T.Color(P.muzzle ?? 0xa98a72);
  const tail0 = o.tail || 1, wear = { sash: R.meshOf(cloth), wraps: R.meshOf(wrapM), band: R.meshOf(gold) };
  if (o.pack) {                                                                       // key `pack: 1` to wear it; pk: [how far open the flap is, how hard something inside is wriggling]
    const mesh = R.meshOf(R.mats.packM), DOWNV = new V3(0, -1, 0), P0 = new V3(PK.x, PK.y, 0), q = new Q4(), q2 = new Q4(), inv = new M4(), d = new V3(), c0 = new V3(), c1 = new V3(), c2 = new V3(), N = 5;
    mesh.visible = false; mesh.material.userData.noAudit = true;
    R.thooks.push((t, amb) => {
      const on = R.packOn = R.num('pack', t, 0, 0) > 0.5; mesh.visible = on; if (!on) return;
      // It hangs from the shoulders and lies along the back: its length runs from its top to the small of the back, wherever the spine has put that.
      inv.copy(b.chest.matrixWorld).invert(); d.copy(PK.low).applyMatrix4(b.spine.matrixWorld).applyMatrix4(inv).sub(P0).normalize();
      // It has weight: when the back under it starts, stops or turns, the bottom of the bag is late. How late comes from how the back has moved over the last third of a second.
      const h = N * R.tau; c0.copy(P0).applyMatrix4(b.chest.matrixWorld); c1.copy(P0).applyMatrix4(R.frameAt('chest', N)); c2.copy(P0).applyMatrix4(R.frameAt('chest', 2 * N));
      c0.addScaledVector(c1, -2).add(c2).multiplyScalar(R.k / (h * h));                 // metres a second, a second
      const up = clamp(-c0.y * 0.0035, -0.016, 0.016); c0.y = 0; const m = c0.length();
      if (m > 1e-5) { c0.transformDirection(inv).multiplyScalar(-0.5 * Math.min(m, 6) / 9.8); if (c0.x > 0) c0.x *= 0.15; d.add(c0).normalize(); }       // (it cannot swing into the back)
      packB.quaternion.setFromUnitVectors(DOWNV, d); packB.position.set(PK.x, PK.y + up, 0);
      const open = R.num('pk', t, 0, 0), wr = R.num('pk', t, 1, 0);
      if (wr > 0) packB.quaternion.multiply(q.setFromAxisAngle(AY, Math.sin(amb * 23) * 0.11 * wr)).multiply(q2.setFromAxisAngle(AX, Math.sin(amb * 17 + 1) * 0.06 * wr));
      lidB.rotation.z = open * 4.0 + wr * 0.28 * Math.abs(Math.sin(amb * 19)) + (1 - open) * clamp(up * 6, 0, 0.12);
    });
  }
  R.form = (f) => {                                                                    // 0: the monkey he was born; 1: the panther's coat, eyes, teeth and tail
    if (R._f === f) return; R._f = f;
    if (!o.panther) return;
    fur.color.lerpColors(cA, cB, f); fur.sheenColor.lerpColors(sA, sB, f); faceM.color.lerpColors(fA, fB, f); muzM.color.lerpColors(mA, mB, f); lidK.color.copy(faceM.color).multiplyScalar(0.8);
    const m = Math.max(1e-4, sat(f * 1.6 - 0.6)); mane.scale.setScalar(m); maneJ.scale.setScalar(m);
    const tx = f > 0.5 ? TX.eye : eyeT; if (eyeM.map !== tx) { eyeM.map = eyeM.emissiveMap = tx; }
  };
  R.form(o.form || 0);
  const ph = (o.phase || 0) * 7.3, glow0 = o.glow ?? 0.1;
  R.talk = 0;                                                                         // how wide the line being spoken has the mouth, 0..1: set from outside every frame
  R.hooks.push((t, amb) => {
    const f = R.num('form', t, 0, o.form || 0); R.form(f); R.skin.visible = R.num('show', t, 0, 1) > 0.5;
    const tk = (o.panther ? lerp(tail0, 1, f) : tail0) * (1 - 0.92 * R.num('tuck', t)); if (tk !== R._tk) { R._tk = tk; tailC.len = TL * tk; for (let i = 1; i < NT; i++) tailC.bones[i].position.y = -TL * tk; }       // tuck: a tail folded away (down in a bag) is drawn short, as the legs are
                       // show: 0 keeps someone who is in the scene out of sight until wanted
    for (const x of ['L', 'R']) { const g = R.num('g' + x, t, 0, GRIP0); hands[x].set(g, R.num('s' + x, t, 0, SPREAD0), o.panther ? R.num('c' + x, t, 0, 0) : 0); hands[x].tuck(R.ch['tu' + x] ? R.num('tu' + x, t, 0, 0) : sstep(0.85, 0.98, g)); }      /* (a fist's thumb lies along it) */
    const u = (amb * 0.31 + ph) % 1, bl = u > 0.955 ? Math.sin((u - 0.955) / 0.045 * PI) : 0;        // a blink every three seconds or so
    R.face(R.num('brow', t, 0, 0.25), Math.max(R.num('lid', t, 0, o.lid || 0.12), bl), R.num('lid', t, 1, 0.15), Math.min(1, R.num('jaw', t, 0, 0) + R.talk * 0.75), R.num('glow', t, 0, lerp(glow0, 0.45, f)), R.num('look', t, 0, 0), R.num('look', t, 1, 0), R.num('cross', t, 0, 0));
    clawM.emissiveIntensity = R.num('cg', t, 0, 0);
    if (knotB) { knotAt(_hp).applyMatrix4(_km.copy(b.pelvis.matrixWorld).invert()); knotB.position.copy(_hp); knotA.position.copy(_hp); knotB.scale.setScalar(Math.max(1e-3, R.num('kn', t, 0, 1))); }
    if (wear.sash) wear.sash.visible = R.num('sash', t, 0, o.wear ? o.wear[0] : 1) > 0.5; if (wear.wraps) wear.wraps.visible = R.num('wraps', t, 0, o.wear ? o.wear[1] : 1) > 0.5; if (wear.band) wear.band.visible = R.num('band', t, 0, o.wear ? o.wear[2] : 1) > 0.5;
  });
  return R;
}
const _hp = new V3(), _km = new M4(); const _bd = new V3(), _bp = new V3(), _bq = new V3();
