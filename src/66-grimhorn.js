/* ------------------------------------------------------------------ Grimhorn: a horned giant in bone-white plate, lit from inside in violet. (The one-minute film's villain, as he was built there.)
   Channels of his own: glow (the light in him), charge (the light in his left fist). */
function buildGrim() {
  const D = { stand: 1.13, hipY: 0.09, hipW: 0.17, thigh: 0.50, shin: 0.48, ankle: 0.11, sp0: 0.20, sp1: 0.26, sp2: 0.30, neck: 0.08, shY: 0.22, shW: 0.44, upper: 0.50, fore: 0.46, shrug: 0.06, breath: 0.02, phase: 2, tau: 0.032 };
  const R = new Rig(D, 'grim'), b = R.b, HK = 2.6, NC = 9, CL = 0.15, CZ = [-0.31, -0.155, 0, 0.155, 0.31], CLEN = [0.86, 1, 0.93, 1.02, 0.8].map((q) => q * NC * CL), TLEN = 0.6, THW = [0.13, 0.15];
  /* how wide each length of cloth is drawn, s along it (half its width; below 0 past its end): what is drawn below, and what COL.swing keeps out of him */
  const capeW = (k) => (s) => { const u = s / CLEN[k]; return u > 1 ? -1 : (0.105 + 0.05 * u) * (u > 0.82 ? 1 - Math.pow((u - 0.82) / 0.18, 1.5) * 0.9 : 1); }, tabW = (k) => (s) => { const u = s / TLEN; return u > 1 ? -1 : THW[k] * (1 - 0.35 * u) * (u > 0.8 ? 1 - (u - 0.8) * 3.5 : 1); };
  /* (the long film: nine short joints to a length of the cape and five to the loincloth, where the short film had five and three: it has to go round a thigh. lag, and the wave in rest, are scaled to match) */
  /* (the cape is drawn from the back rim of the breastplate, 0.33 above the pelvis: 0.13 under the chest bone. Its chains used to hang from 0.33 ABOVE the chest bone, 46 cm higher than the cloth they carry:
     nothing done to the chains could keep the cloth out of his legs) */
  CZ.forEach((z, k) => R.chain({ name: 'cape' + k, parent: 'chest', at: [-0.215, 0.33 - 0.46, z], n: NC, len: CL, grav: 0.1, rad: 0.02, lag: 0.89, hang: 0.72, wide: capeW(k), out: [-1, 0, 0],
    rest: (i, t, amb, out) => out.set(-0.05 - 0.011 * i + Math.sin(amb * 1.3 + k * 1.7 + i * 0.45) * 0.06, -1, z * 0.35 + Math.sin(amb * 1.1 + k * 2.3 + i * 0.55) * 0.05).normalize() }));
  [[0.215, 1], [-0.2, -1]].forEach(([x, o], k) => R.chain({ name: 'tab' + k, parent: 'pelvis', at: [x, -0.04, 0], n: 5, len: TLEN / 5, grav: 0.04, rad: 0.02, lag: 0.9, hang: 0.7, wide: tabW(k), out: [o, 0, 0],
    rest: (i, t, amb, out) => out.set((k ? -0.1 : 0.1) + Math.sin(amb * 1.6 + k * 3 + i * 0.6) * 0.05, -1, 0).normalize() }));
  const hands = { L: handBones(R, 'L', HK, false), R: handBones(R, 'R', HK, false) }, pauld = {}, tas = {}; R.hands = hands;
  for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L'; pauld[x] = R.bone('pauld' + x, b.chest, 0, D.shY, s * D.shW); tas[x] = R.bone('tas' + x, b.pelvis, 0, -D.hipY, s * D.hipW); }
  /* (the long film) his body as capsules, for what he wears to be kept out of (nothing else minds them: he is keyed free): the trunk three wide (it is half as wide again as it is deep), the head;
     and, placed once his limbs are (the shoulder plates and the hip plates turn with them), the legs, the feet, the arms, the fists and those plates. Sized to the armour as drawn: cloth.py is the check */
  for (const z of [-0.13, 0, 0.13]) R.capT.push(['pelvis', [0, -0.1, z], 'spine', [0, 0, z], 0.19, 0.185, 'pv'], ['spine', [0, 0, z * 1.1], 'chest', [0.01, 0.04, z * 1.4], 0.185, 0.22, 'sp'], ['chest', [0.015, 0.06, z * 1.5], 'chest', [0.005, 0.24, z * 1.5], 0.235, 0.2, 'ch']);
  R.capT.push(['head', [0.01, 0.06, 0], 'head', [0.01, 0.26, 0], 0.2, 0.19, 'head']);
  for (const x of ['L', 'R']) { const sg = x === 'R' ? 1 : -1;
    R.capL.push(['thigh' + x, [0, 0, 0], 'shin' + x, [0, 0, 0], 0.18, 0.15, 't' + x], ['shin' + x, [0, 0, 0], 'foot' + x, [0, 0, 0], 0.15, 0.125, 's' + x], ['shin' + x, [0.09, 0, 0], 'shin' + x, [0.09, 0.14, 0], 0.08, 0.04, 's' + x],      /* (and the point of the knee) */
      ['foot' + x, [-0.06, -0.04, -0.05], 'foot' + x, [0.27, -0.04, -0.05], 0.1, 0.09, 'ft' + x], ['foot' + x, [-0.06, -0.04, 0.05], 'foot' + x, [0.27, -0.04, 0.05], 0.1, 0.09, 'ft' + x],
      ['arm' + x, [0, 0, 0], 'fore' + x, [0, 0, 0], 0.14, 0.14, 'a' + x], ['fore' + x, [0, 0, 0], 'hand' + x, [0, 0, 0], 0.16, 0.15, 'f' + x], ['hand' + x, [0, -0.02, 0], 'hand' + x, [0, -0.2, 0], 0.11, 0.1, 'h' + x],
      ['f' + x + '1a', [-0.012, 0, 0], 'f' + x + '1b', [-0.012, 0, 0], 0.11, 0.1, 'h' + x], ['f' + x + '1b', [-0.012, 0, 0], 'f' + x + '1b', [-0.012, -0.075, 0], 0.1, 0.085, 'h' + x],      /* (the four fingers as one: along the second of them, wherever they are bent to) */
      ['pauld' + x, [0, 0, sg * 0.03], 'pauld' + x, [0, 0.09, sg * 0.05], 0.225, 0.2, 'pd' + x], ['pauld' + x, [0, -0.05, sg * 0.11], 'pauld' + x, [0, -0.11, sg * 0.17], 0.17, 0.15, 'pd' + x],
      ['tas' + x, [0.03, 0, sg * 0.16], 'tas' + x, [0.03, -0.36, sg * 0.16], 0.11, 0.09, 'ts' + x]); }
  R.finish();

  const armM = new T.MeshStandardMaterial({ color: 0xcfc6b4, roughness: 0.42, metalness: 0.25, normalMap: TX.plate, normalScale: new V2(0.28, 0.28) });
  const bodyM = new T.MeshStandardMaterial({ color: 0x1d1a22, roughness: 0.62, metalness: 0.3 }), trimM = new T.MeshStandardMaterial({ color: 0x35313a, roughness: 0.36, metalness: 0.85 });
  const hornM = new T.MeshPhysicalMaterial({ color: 0x18151a, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const glowM = new T.MeshStandardMaterial({ color: 0x1a0624, emissive: 0x9a2cff, emissiveIntensity: 5, roughness: 0.4 }); glowM.userData.noShadow = true;
  const fistM = new T.MeshStandardMaterial({ color: 0x1a0624, emissive: 0x9a2cff, emissiveIntensity: 2.5, roughness: 0.4 }); fistM.userData.noShadow = true;
  const capeM = new T.MeshStandardMaterial({ color: 0x2a0f38, roughness: 0.9, side: T.DoubleSide });
  R.mats = { glowM, fistM, armM, trimM, bodyM, hornM, capeM, eyeM: new T.MeshStandardMaterial() };      /* (eyeM: the film brightens every body's eyes by that name; his are part of glowM) */
  const loft = (rows, seg = 20, o) => yloft(rows.map(([y, rx, rz, x = 0, e = 2.2, z = 0]) => ({ y, rx, rz, x, e, z })), seg, o);

  /* ---- trunk */
  R.rigid('pelvis', bodyM, loft([[-0.21, .10, .15], [-0.11, .165, .245], [0, .175, .255], [0.11, .155, .225]], 24, { capA: true }));
  R.rigid('pelvis', armM, loft([[0.0, .19, .27, 0, 2.5], [0.035, .198, .278, 0, 2.5], [0.09, .188, .262, 0, 2.5], [0.115, .176, .245, 0, 2.5]], 28));
  R.rigid('pelvis', trimM, place(new T.CylinderGeometry(0.062, 0.062, 0.03, 6), 0.2, 0.055, 0, 0, 0, PI / 2)); R.rigid('pelvis', glowM, place(new T.CylinderGeometry(0.034, 0.034, 0.036, 6), 0.203, 0.055, 0, 0, 0, PI / 2));
  R.rigid('spine', bodyM, loft([[-0.04, .15, .215], [0.06, .145, .205], [0.18, .165, .25], [0.30, .19, .30]], 24));
  for (let i = 0; i < 3; i++) R.rigid('spine', trimM, loft([[0.0 + i * 0.085, .15 + i * 0.012, .212 + i * 0.022, 0.012, 2.6], [0.03 + i * 0.085, .162 + i * 0.012, .226 + i * 0.022, 0.012, 2.6], [0.066 + i * 0.085, .156 + i * 0.012, .22 + i * 0.022, 0.012, 2.6]], 24));
  // the breastplate: a barrel, widest at the shoulders, with a keel down the front
  const sq = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  R.rigid('chest', armM, blob(44, 30, (d, p) => { const up = d.y > 0, x = sq(d.x, 0.8), y = sq(d.y, 0.85), z = sq(d.z, 0.8), n = 1 / Math.hypot(x, y, z);
    const keel = 1 + 0.09 * Math.exp(-Math.pow(d.z / 0.2, 2)) * Math.max(0, d.x), pec = 1 + 0.07 * Math.exp(-(Math.pow((Math.abs(d.z) - 0.42) / 0.26, 2) + Math.pow((d.y - 0.1) / 0.4, 2))) * Math.max(0, d.x);
    p.set(0.02 + x * n * (d.x > 0 ? 0.25 : 0.225) * keel * pec, 0.15 + y * n * (up ? 0.215 : 0.245), z * n * (0.42 - (up ? 0 : 0.14 * d.y * d.y))); }));
  R.rigid('chest', trimM, loft([[-0.105, .2, .3, 0.02, 2.7], [-0.07, .215, .325, 0.02, 2.7], [-0.03, .225, .345, 0.02, 2.7]], 28));
  R.rigid('chest', trimM, loft([[0.27, .15, .19, -0.02, 2.4], [0.33, .165, .21, -0.03, 2.4], [0.41, .17, .2, -0.05, 2.4], [0.47, .15, .17, -0.07, 2.4]], 24));              // gorget
  R.rigid('chest', trimM, place(new T.CylinderGeometry(0.085, 0.1, 0.05, 8), 0.262, 0.13, 0, 0, 0, -PI / 2 + 0.12)); R.rigid('chest', glowM, place(new T.CylinderGeometry(0.058, 0.058, 0.06, 8), 0.268, 0.13, 0, 0, 0, -PI / 2 + 0.12));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) R.rigid('chest', glowM, place(new T.BoxGeometry(0.012, 0.014, 0.16 - i * 0.03), 0.243 - i * 0.012, 0.03 - i * 0.055, s * (0.15 - i * 0.01), 0.0, s * 0.35, 0, 1, 1, 1));
  R.rigid('neck', bodyM, loft([[-0.06, .1, .11], [0.12, .09, .1]], 16));

  /* ---- the helm: a skull-plate with a visor slit, a keel, and two horns */
  R.rigid('head', armM, blob(36, 26, (d, p) => { const up = d.y > 0; p.set(0.005 + d.x * (d.x > 0 ? 0.155 : 0.165), 0.155 + d.y * (up ? 0.16 : 0.135), d.z * 0.14 * (1 - 0.18 * Math.max(0, -d.y))); }));
  R.rigid('head', armM, blob(28, 20, (d, p) => { const dn = Math.max(0, -d.y); p.set(0.075 + d.x * 0.105 * (1 - 0.25 * dn), 0.075 + d.y * (d.y > 0 ? 0.075 : 0.135), d.z * 0.112 * (1 - 0.62 * dn * dn)); }));          // the mask, drawn down to a point
  R.rigid('head', trimM, place(new T.BoxGeometry(0.05, 0.05, 0.215), 0.132, 0.168, 0));                                                    // visor recess
  R.rigid('head', armM, place(loft([[-0.135, .03, .028, 0, 3], [-0.06, .036, .04, 0, 3], [0, .04, .046, 0, 3], [0.06, .036, .04, 0, 3], [0.135, .03, .028, 0, 3]], 12, { capA: true, capB: true }), 0.142, 0.212, 0, PI / 2, 0, -0.22));   // the brow, low and heavy
  for (const s of [-1, 1]) {
    R.rigid('head', glowM, place(ball(0.014, 0.0135, 0.043, 12, 8), 0.151, 0.172, s * 0.056, s * 0.33, s * 0.12, 0));
    for (let i = 0; i < 3; i++) R.rigid('head', trimM, place(new T.BoxGeometry(0.02, 0.07, 0.008), 0.166 - i * 0.012, 0.06, s * (0.022 + i * 0.026), 0, s * (0.2 + i * 0.25), 0));
    R.rigid('head', hornM, sweep(curve([[-0.01, 0.2, s * 0.1], [-0.045, 0.265, s * 0.215], [-0.03, 0.39, s * 0.295], [0.045, 0.525, s * 0.285], [0.13, 0.62, s * 0.225]], 22), (u) => lerp(0.058, 0.004, Math.pow(u, 0.85)), 12));
    R.rigid('head', trimM, place(new T.TorusGeometry(0.058, 0.014, 8, 16), -0.014, 0.208, s * 0.112, 0, 0, 0).applyMatrix4(new M4().makeRotationAxis(new V3(1, 0, 0), 0)));
  }
  R.rigid('head', trimM, sweep(curve([[0.148, 0.235, 0], [0.11, 0.315, 0], [0.0, 0.345, 0], [-0.11, 0.3, 0], [-0.165, 0.2, 0]], 20), (u) => [0.03 * Math.sin(u * PI) + 0.006, 0.011], 8, { up: new V3(0, 1, 0) }));   // keel

  /* ---- arms */
  for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L', m = s < 0, glow = s < 0 ? fistM : glowM;
    // pauldron: three lapped shells and a horn
    for (let i = 0; i < 3; i++) R.rigid('pauld' + x, i === 1 ? trimM : armM, blob(28, 16, (d, p) => { const k = 1 - i * 0.14, dn = Math.max(0, -d.y); p.set(d.x * 0.225 * k, 0.035 - i * 0.075 + d.y * (d.y > 0 ? 0.19 : 0.1) * k, 0.045 + i * 0.05 + d.z * 0.25 * k * (1 + 0.15 * dn)); }), m);
    R.rigid('pauld' + x, hornM, sweep(curve([[0, 0.17, 0.12], [0, 0.3, 0.2], [0.02, 0.42, 0.22]], 12), (u) => lerp(0.05, 0.004, u), 10), m);
    R.rigid('pauld' + x, hornM, sweep(curve([[0.1, 0.12, 0.17], [0.13, 0.2, 0.26], [0.15, 0.27, 0.29]], 10), (u) => lerp(0.034, 0.003, u), 8), m);
    R.rigid('arm' + x, bodyM, loft([[0.04, .12, .12], [-0.12, .135, .13], [-0.3, .125, .115], [-0.5, .1, .095]], 18, { capA: true }));
    R.rigid('arm' + x, trimM, loft([[-0.26, .132, .122, 0, 2.6], [-0.3, .14, .13, 0, 2.6], [-0.35, .13, .12, 0, 2.6]], 18));
    R.rigid('fore' + x, trimM, new T.SphereGeometry(0.118, 18, 12));
    R.rigid('fore' + x, armM, loft([[-0.05, .115, .11, 0, 2.6], [-0.12, .15, .14, 0, 2.6], [-0.26, .155, .145, 0, 2.6], [-0.4, .13, .125, 0, 2.6], [-0.47, .135, .13, 0, 2.6]], 20, { capA: true, capB: true }));
    for (let i = 0; i < 3; i++) R.rigid('fore' + x, hornM, place(new T.ConeGeometry(0.03, 0.15 - i * 0.02, 4), 0, 0, 0, 0, 0, 0).applyMatrix4(new M4().compose(new V3(-0.02, -0.14 - i * 0.1, 0.16), new Q4().setFromEuler(new T.Euler(1.15, 0, 0)), new V3(0.6, 1, 1))), m);
    for (const zz of [-0.07, 0, 0.07]) R.rigid('fore' + x, glow, place(new T.BoxGeometry(0.014, 0.24, 0.016), 0.153, -0.25, zz), m);
    R.rigid('fore' + x, glow, loft([[-0.415, .136, .131, 0, 2.6], [-0.43, .138, .133, 0, 2.6], [-0.445, .136, .131, 0, 2.6]], 20));
    handGeo(R, hands[x], x, { skin: trimM, back: armM });
    for (let i = 0; i < 4; i++) R.rigid('hand' + x, hornM, place(new T.ConeGeometry(0.022, 0.06, 5), (0.0275 - i * 0.0183) * HK, -0.088 * HK, 0.045, PI / 2, 0, 0), m);
    R.rigid('hand' + x, glow, place(ball(0.035, 0.045, 0.012, 10, 8), 0, -0.1, 0.036), m);
  }

  /* ---- legs */
  for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L', m = s < 0;
    R.rigid('tas' + x, armM, place(loft([[0.06, .03, .13, 0, 3], [-0.1, .036, .15, 0, 3], [-0.3, .03, .13, 0, 3], [-0.4, .02, .07, 0, 3]], 12, { capA: true, capB: true }), 0.03, 0, 0.165, 0.22, 0.35, 0), m);
    R.rigid('thigh' + x, bodyM, loft([[0.07, .15, .15], [-0.1, .175, .165], [-0.3, .15, .14], [-0.5, .115, .11]], 18, { capA: true }));
    R.rigid('thigh' + x, armM, loft([[-0.2, .168, .156, 0.012, 2.6], [-0.3, .162, .15, 0.012, 2.6], [-0.42, .14, .13, 0.012, 2.6]], 18));
    R.rigid('shin' + x, trimM, new T.SphereGeometry(0.125, 18, 12));
    R.rigid('shin' + x, armM, blob(20, 14, (d, p) => p.set(0.085 + d.x * 0.075, 0.02 + d.y * (d.y > 0 ? 0.17 : 0.1) * (1 - 0.5 * Math.abs(d.z)), d.z * 0.105)));                       // knee, drawn up to a point
    R.rigid('shin' + x, armM, loft([[-0.07, .12, .115, 0.01, 2.6], [-0.18, .145, .13, 0.005, 2.6], [-0.34, .12, .11, 0, 2.6], [-0.46, .105, .1, 0, 2.6], [-0.5, .125, .12, 0, 2.6]], 18, { capA: true }));
    R.rigid('foot' + x, trimM, place(loft([[-0.12, .05, .09, 0, 3], [-0.02, .068, .112, 0, 3], [0.12, .06, .125, 0, 3], [0.25, .046, .13, 0, 3], [0.33, .034, .11, 0, 3]].map(([y, rx, rz, xx, e]) => [y, rx, rz, 0.11 - rx, e]), 16, { capA: true, capB: true }), 0, 0, 0, 0, 0, -PI / 2), m);
    R.rigid('foot' + x, armM, place(loft([[0.13, .064, .132, 0, 3], [0.25, .052, .137, 0, 3], [0.335, .04, .117, 0, 3]].map(([y, rx, rz, xx, e]) => [y, rx, rz, 0.105 - rx, e]), 16, { capB: true }), 0, 0, 0, 0, 0, -PI / 2), m);
    R.rigid('foot' + x, armM, loft([[0.03, .118, .112, 0, 2.6], [-0.03, .128, .122, 0, 2.6], [-0.06, .12, .116, 0, 2.6]], 16));
  }

  /* ---- the cape, in torn lengths, and the cloth between the legs */
  const along = (name, n, len, y0) => (y) => { const sgm = (y0 - y) / len - 0.5, lo = clamp(Math.floor(sgm), 0, n - 2), f = sat(sgm - lo); return [R.I(name + lo), 1 - f, R.I(name + (lo + 1)), f]; };
  CZ.forEach((z, k) => { const w = along('cape' + k, NC, CL, 0.33), rows = [], L = CLEN[k], hw = capeW(k);
    for (let i = 0; i <= 26; i++) { const u = i / 26, y = 0.33 - u * L; rows.push({ y, x: -0.215, z, rx: 0.006, rz: Math.max(hw(u * L), 0.001), e: 4, sk: w(y) }); }
    R.part(capeM, yloft(rows, 8)); });
  [0.215, -0.2].forEach((x, k) => { const w = along('tab' + k, 5, TLEN / 5, -0.04), rows = [], hw = tabW(k);
    for (let i = 0; i <= 12; i++) { const u = i / 12, y = -0.04 - u * TLEN; rows.push({ y, x, rx: 0.007, rz: Math.max(hw(u * TLEN), 0.001), e: 4, sk: w(y) }); }
    R.part(capeM, yloft(rows, 8)); });
  /* ---- (the long film) what Manther's claws leave: four furrows across the right forearm (channel sc1), four across the mask (sc2), and the breastplate cracked from collar to belt (sc3).
     Each is there once its channel is above 0, and as bright as the channel says. The furrows are CUT, not switched on: each lies where the point of one claw was measured to go over the armour (SCARS: 65a-scars.js,
     written by tools/scar.py from the film itself), and is there only as far as its claw has got (channels sc1c, sc2c: 0..1 along the cut; a sequence that does not key them shows the whole of it).
     R.scar says where each cut runs and how a hand lies to make it, for the sequence that has to bring his hand there (79c: 31a, 31b). ---- */
  const scarOf = (hex, cut) => { const m = new T.MeshStandardMaterial({ color: 0x1a1206, emissive: hex, emissiveIntensity: 0, roughness: 0.5 }); m.userData.noShadow = true; m.visible = false;
    if (cut) { const U = m.userData.U = { uCut: { value: 1 } }; m.side = T.DoubleSide;      /* uv.x: how far along the cut this bit of furrow is; uv.y: across it (bright down the middle, burnt at the edges) */
      m.onBeforeCompile = (sh) => { sh.uniforms.uCut = U.uCut;
        sh.vertexShader = 'varying vec2 vCut;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCut = uv;');
        sh.fragmentShader = 'uniform float uCut;\nvarying vec2 vCut;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (vCut.x > uCut) discard;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= mix(0.02, 1.0, smoothstep(0.5, 0.18, abs(vCut.y - 0.5))) * (1.0 + 1.2 * smoothstep(0.12, 0.0, uCut - vCut.x) * step(uCut, 0.999));'); }; }
    return m; };
  const sc1M = scarOf(0xffc46a, true), sc2M = scarOf(0xffc46a, true), sc3M = scarOf(0xe9d2ff); Object.assign(R.mats, { sc1M, sc2M, sc3M });
  const furrows = (bone, mat, lines, wide, proud) => { for (const L of lines) { const n = L.length; if (n < 2) continue; const P = L.map((q) => new V3(q[0], q[1], q[2])), N = L.map((q) => new V3(q[3], q[4], q[5]).normalize()), len = [0], pos = [], nor = [], uv = [];
      for (let i = 1; i < n; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]));
      const E = P.map((c, i) => { const tg = new V3().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(), sd = new V3().crossVectors(N[i], tg).normalize(), k = Math.min(1, len[i] / 0.025 + 0.12, (len[n - 1] - len[i]) / 0.025 + 0.12) * wide / 2, o = c.clone().addScaledVector(N[i], proud);
        return [o.clone().addScaledVector(sd, k), o.clone().addScaledVector(sd, -k)]; });      /* (a point at each end, as a claw leaves) */
      for (let i = 0; i + 1 < n; i++) { const quad = [[E[i][0], i, 0], [E[i][1], i, 1], [E[i + 1][1], i + 1, 1], [E[i + 1][0], i + 1, 0]]; for (const j of [0, 1, 2, 0, 2, 3]) { const [v, k, side] = quad[j]; pos.push(v.x, v.y, v.z); nor.push(N[k].x, N[k].y, N[k].z); uv.push(L[k][6], side); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); R.rigid(bone, mat, g); } };
  furrows('foreR', sc1M, SCARS.fore || [], 0.011, 0.003); furrows('head', sc2M, SCARS.helm || [], 0.011, 0.003);
  /* Where the cuts run. Each: the bone; at(u, out): the place on the armour's surface (in that bone's frame) where the middle of the four claws is, u = 0..1 along the cut; fw: the way the fingers point (back along the cut:
     a hooked claw cuts when it is pulled); nrm: what the palm is turned against (the armour's outward normal at the middle of the cut). The hand keeps that turn, in the bone's frame, the whole way.
     fore: the line is the one that a point standing still in the world draws on the underside of the forearm as the backhand goes over it (measured: lab/fore5.js in the notes of request 23): the arm cuts itself on his claws.
     helm: from low on the mask's left cheek up across the visor to the brow on the right: he reaches down over the helm from behind, sets his claws, and pulls. */
  { const FORE_ROLL = 0.6, FORE_TIP = 0.12, FR = [[-0.05, .115, .11], [-0.12, .15, .14], [-0.26, .155, .145], [-0.4, .13, .125], [-0.47, .135, .13]];      /* the forearm's rings, as lofted above (e 2.6) */
    const foreX = (y, z) => { let i = 0; while (i + 2 < FR.length && y < FR[i + 1][0]) i++; const u = sat((y - FR[i][0]) / (FR[i + 1][0] - FR[i][0])), rx = lerp(FR[i][1], FR[i + 1][1], u), rz = lerp(FR[i][2], FR[i + 1][2], u); return -rx * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / rz, 2.6)), 1 / 2.6); };
    const HP = [[0.02, 0.143], [0.05, 0.166], [0.08, 0.177], [0.11, 0.167], [0.13, 0.158], [0.165, 0.158], [0.2, 0.187], [0.24, 0.187]];      /* the face along the cut: [y, how far forward the armour is]: the mask, the visor's recess, the brow, which stands 3 cm proud of it (tools/skin.py; tools/scar.py says how deep each claw then is) */
    const helmX = (y) => { let i = 0; while (i + 2 < HP.length && y > HP[i + 1][0]) i++; return lerp(HP[i][1], HP[i + 1][1], sat((y - HP[i][0]) / (HP[i + 1][0] - HP[i][0]))); };
    R.scar = {
      fore: { bone: 'foreR', at: (u, out) => { const y = lerp(-0.150, -0.338, u), z = lerp(0.080, -0.082, u); return out.set(foreX(y, z), y, z); }, fw: new V3(0, 0.757, 0.653), nrm: new V3(-1, 0, 0), into: new V3(1, 0, 0), tol: [0.012, 0.03],
        /* the forearm is round and the cut goes across it: the hand rolls with the roundness (ROLL of the way: fingers give the rest), and is tipped a little (TIP) so that the little finger's claw, which is the shortest, cuts too */
        nrmAt(u, out) { const y = lerp(-0.150, -0.338, u), z = lerp(0.080, -0.082, u), d = 0.004, nz = (foreX(y, z + d) - foreX(y, z - d)) / (2 * d); out.set(-1, 0, nz * FORE_ROLL).normalize(); return out.applyAxisAngle(this.fw, FORE_TIP); } },
      helm: { bone: 'head', at: (u, out) => { const y = lerp(0.02, 0.24, u), z = lerp(-0.045, 0.05, u); return out.set(helmX(y), y, z); }, fw: new V3(0, -0.918, -0.396), nrm: new V3(1, 0, 0), into: new V3(-1, 0, 0), nrmAt(u, out) { return out.copy(this.nrm); }, tol: [0.022, 0.035] },      /* (tol: a face has a brow and a visor, and a hand is flat: a claw's point may be this far short of the armour, or this far in it, and still be cutting it. It is seen from in front) */
    }; }
  { const pts = [[0.37, 0.0], [0.3, 0.04], [0.22, -0.03], [0.14, 0.035], [0.06, -0.04], [-0.01, 0.025], [-0.08, -0.01]], xs = (y) => 0.02 + 0.265 * Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(y - 0.15) / 0.245, 2.4)), 0.42);
    for (let i = 0; i + 1 < pts.length; i++) { const [y0, z0] = pts[i], [y1, z1] = pts[i + 1], len = Math.hypot(y1 - y0, z1 - z0), ym = (y0 + y1) / 2;
      R.rigid('chest', sc3M, place(new T.BoxGeometry(0.07, len + 0.012, 0.016 + 0.006 * (i % 2)), xs(ym) - 0.012, ym, (z0 + z1) / 2, Math.atan2(z1 - z0, y1 - y0), 0, 0)); } }
  R.build();

  const qI = new Q4();
  R.hooks.push((t) => {
    for (const x of ['L', 'R']) { hands[x].set(R.num('g' + x, t, 0, 0.85), R.num('s' + x, t, 0, 0.1), 0);
      pauld[x].position.copy(b['arm' + x].position); pauld[x].quaternion.copy(qI).slerp(b['arm' + x].quaternion, 0.4); tas[x].quaternion.copy(qI).slerp(b['thigh' + x].quaternion, 0.55); }
    glowM.emissiveIntensity = R.num('glow', t, 0, 5); fistM.emissiveIntensity = R.num('charge', t, 0, 2.5);
    b.head.position.set(0, D.neck, 0);      /* (the long film: chapter 6 takes his head off and rolls it away, by hand, after he is posed: every frame it starts from its neck again) */
    for (const [n, mt] of [['sc1', sc1M], ['sc2', sc2M], ['sc3', sc3M]]) { const v = R.num(n, t, 0, 0); mt.visible = v > 0.01; mt.emissiveIntensity = v; if (mt.userData.U) mt.userData.U.uCut.value = R.ch[n + 'c'] ? R.num(n + 'c', t, 0, 1) : 1; }
  });
  return R;
}
