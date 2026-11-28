/* ------------------------------------------------------------------ moves: lists of keys for a body doing an ordinary thing, so that a scene can be staged by saying where and when.
   Places are floor points in the world, [x, y, z]; k is the body's size. A body faces +X at yaw 0; its right is +Z. */
const dirYaw = (dx, dz) => Math.atan2(-dz, dx);                                      // the yaw that faces along (dx, dz)
const rightOf = (yaw) => [Math.sin(yaw), 0, Math.cos(yaw)], aheadOf = (yaw) => [Math.cos(yaw), 0, -Math.sin(yaw)];
const up3 = (p, dy) => [p[0], p[1] + dy, p[2]], add3 = (p, d, s = 1) => [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s], mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const lineTo = (a, b) => (u) => mix3(a, b, u);
// a way over the ground, fn(u) → [x, y, z] for u in 0..1, measured so that it can be walked at an even pace
function pathOf(fn, n = 48) {
  const P = [], S = [0]; for (let i = 0; i <= n; i++) P.push(fn(i / n)); for (let i = 1; i <= n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]));
  const len = S[n], at = (s) => { s = clamp(s, 0, len); let i = 1; while (i < n && S[i] < s) i++; return mix3(P[i - 1], P[i], (s - S[i - 1]) / Math.max(1e-9, S[i] - S[i - 1])); };
  return { len, at, yaw: (s) => { const a = at(s - 0.1), b = at(s + 0.1); return dirYaw(b[0] - a[0], b[2] - a[2]); } };
}
const GAIT = { walk: { stride: 0.4, lift: 0.07, bob: 0.012, lean: 0.08, swing: 0.14, h: 0.645, hy: -0.67 }, run: { stride: 0.62, lift: 0.2, bob: 0.03, lean: 0.4, swing: 0.3, h: 0.6, hy: -0.3, hx: 0.1, hz: 0.31 },
  creep: { stride: 0.3, lift: 0.11, bob: 0.02, lean: 0.32, swing: 0.05, h: 0.56, hy: -0.5, hx: 0.13, hz: 0.36 }, old: { stride: 0.2, lift: 0.035, bob: 0.008, lean: 0.3, swing: 0.03, h: 0.6, hy: -0.62 } };
/* walk(k, t0, T, way, o): keys for walking (o.gait: walk, run, creep, old) along a way from t0, taking T seconds; both feet together at each end.
   o.from, o.to: how far along the way (metres) · o.hands: false to leave the arms to the caller, or 'L' / 'R' to leave that one · o.first: 1 to step off with the right foot · o.backward · anything else overrides the gait.
   The list has .end = { p, yaw, at } for whatever comes next. */
function walk(k, t0, T_, way, o = {}) {
  const P = way.at ? way : pathOf(way), g = Object.assign({}, GAIT[o.gait || 'walk'], o), s0 = o.from || 0, s1 = o.to === undefined ? P.len : o.to, L = s1 - s0;
  const n = Math.max(2, Math.round(Math.abs(L) / (g.stride * k)) + 1), d = L / (n - 1), dt = T_ / n, w = (g.wide || 0.09) * k, K = [];
  const bw = o.backward ? -1 : 1, side = (s, sd, upY = 0) => { const p = P.at(s), r = rightOf(P.yaw(s)); return [p[0] + r[0] * sd * bw * w, p[1] + upY, p[2] + r[2] * sd * bw * w]; };      // each foot on its own side: walking backward, the body's right is the path's left (without this the legs crossed)
  const rootS = (j) => (j <= 0 ? s0 : j >= n ? s1 : s0 + (j - 0.5) * d), back = o.backward ? PI : 0, hx = g.hx === undefined ? HANG.hL[0] : g.hx, hz = g.hz || HANG.hR[2];      // the hands: beside the thighs; higher and further out for a gait that lifts its knees (a run at the walk's height put a hand 4-5 cm into the rising thigh at every stride)                 // backward: facing the way it came
  for (let j = 0; j <= n; j++) {                                                     // the hips: lowest with both feet down, highest as one passes the other
    const s = rootS(j), p = P.at(s); K.push({ t: t0 + j * dt, e: 'lin', p: [p[0], p[1] + g.h * k - g.bob * k, p[2]], yaw: P.yaw(s) + back, lean: j === 0 || j === n ? g.lean * 0.4 : g.lean });
    if (j < n) { const sm = (s + rootS(j + 1)) / 2, pm = P.at(sm); K.push({ t: t0 + (j + 0.5) * dt, e: 'lin', p: [pm[0], pm[1] + g.h * k + g.bob * k, pm[2]], yaw: P.yaw(sm) + back }); }
  }
  const fs = [s0, s0], first = o.first || 0; K.push({ t: t0, e: 'lin', fL: side(s0, -1), fR: side(s0, 1), fwL: 1, fwR: 1 });
  if (o.hands !== false) { const hk = { t: t0, e: 'io' }; if (o.hands !== 'L') hk.hL = [hx, g.hy, -hz]; if (o.hands !== 'R') hk.hR = [hx, g.hy, hz]; K.push(hk); }
  for (let i = 0; i < n; i++) {
    const f = (i + first) % 2, nm = f ? 'fR' : 'fL', sd = f ? 1 : -1, a = fs[f], b = s0 + Math.min(n - 1, i + 1) * d, ta = t0 + (i + 0.08) * dt, tb = t0 + (i + 0.92) * dt;
    K.push({ t: ta, e: 'lin', [nm]: side(a, sd) }, { t: (ta + tb) / 2, e: 'lin', [nm]: side((a + b) / 2, sd, g.lift * k) }, { t: tb, e: 'lin', [nm]: side(b, sd) }); fs[f] = b;
    if (o.hands !== false) { const fw = f ? -1 : 1, hk = { t: t0 + (i + 1) * dt, e: 'io' }, last = i === n - 1 ? 0 : 1;
      if (o.hands !== 'L') hk.hL = [hx - fw * g.swing * last, g.hy, -hz]; if (o.hands !== 'R') hk.hR = [hx + fw * g.swing * last, g.hy, hz]; K.push(hk); }
  }
  const pe = P.at(s1); K.end = { p: pe, yaw: P.yaw(s1) + back, t: t0 + T_ }; return K;
}
/* onFours(t, k, pt, yaw, o): standing on hands and feet at pt (the ground under the hips), facing yaw: one whole key. */
function onFours(t, k, pt, yaw, o = {}) {
  const fx = Math.cos(yaw), fz = -Math.sin(yaw), r = rightOf(yaw), at = (a, sd, y = 0) => [pt[0] + (fx * a + r[0] * sd) * k, pt[1] + y * k, pt[2] + (fz * a + r[2] * sd) * k];
  return Object.assign({ t, e: 'io', p: at(0, 0, o.h || 0.46), yaw, lean: 1.1, roll: 0, sp: [-0.15, 0, 0], fL: at(-0.1, -0.11), fR: at(-0.1, 0.11), fwL: 1, fwR: 1, hL: Wd(...at(0.6, -0.15)), hR: Wd(...at(0.6, 0.15)) }, REST,
    { eL: [-0.7, 0.2, -0.7], eR: [-0.7, 0.2, 0.7], kL: [1, 0, -0.35], kR: [1, 0, 0.35], gL: 0.1, gR: 0.1, sL: 0.5, sR: 0.5, hd: [-0.75, 0, 0], tl: [0.6, 0.1, 0.5] }, o.set);
}
/* gallop(k, t0, T, way, o): flat out on all fours along a way. A bound: both hands come down, the body goes over them, both feet come down under it and throw it on, and it is stretched out in the air until the hands come down again.
   o.stride (metres at size 1; 1.9) · o.from, o.to (metres along the way) · o.h (hips, 0.46) · o.dl(s): how much less he leans at s metres along (going up a slope: minus its angle). The keys say p, yaw, lean, sp, and where hands and feet are in the world; elbows, knees, head and tail are the caller's (onFours has them).
   The list has .end = { p, yaw, t } and .steps = [[t, 'h' or 'f']] (hands down, feet down: for the sound). */
function gallop(k, t0, T_, way, o = {}) {
  const P = way.at ? way : pathOf(way), s0 = o.from || 0, s1 = o.to === undefined ? P.len : o.to, n = Math.max(1, Math.round((s1 - s0) / ((o.stride || 1.9) * k))), dt = T_ / n, ds = (s1 - s0) / n, K = [], h = o.h || 0.46;
  const at = (s, a, sd, y = 0) => { const sc = clamp(s, 0, P.len), p = P.at(sc), yw = P.yaw(sc), r = rightOf(yw); return [p[0] + (Math.cos(yw) * a + r[0] * sd) * k, p[1] + y * k, p[2] + (-Math.sin(yw) * a + r[2] * sd) * k]; };
  K.steps = [];
  for (let i = 0; i < n; i++) { const S = (u) => s0 + (i + u) * ds, tt = (u) => t0 + (i + u) * dt, more = i < n - 1;
    for (const [u, y, ln, sx] of [[0, 0.05, 1.0, -0.25], [0.22, -0.04, 1.28, 0.2], [0.5, 0, 1.1, 0.45], [0.78, 0.09, 0.95, -0.3]]) K.push({ t: tt(u), e: 'lin', p: at(S(u), 0, 0, h + y), yaw: P.yaw(clamp(S(u), 0, P.len)), lean: ln + (o.dl ? o.dl(S(u)) : 0), sp: [sx, 0, 0] });
    K.push({ t: tt(0.06), e: 'lin', hL: Wd(...at(S(0.06), 0.6, -0.14)), hR: Wd(...at(S(0.06), 0.72, 0.14)) }, { t: tt(0.4), e: 'lin', hL: Wd(...at(S(0.06), 0.6, -0.14)), hR: Wd(...at(S(0.06), 0.72, 0.14)) }, { t: tt(0.62), e: 'lin', hL: Wd(...at(S(0.62), 0.25, -0.17, 0.3)), hR: Wd(...at(S(0.62), 0.3, 0.17, 0.3)) });
    if (more) K.push({ t: tt(0.9), e: 'lin', hL: Wd(...at(S(0.9), 0.68, -0.15, 0.36)), hR: Wd(...at(S(0.9), 0.74, 0.15, 0.38)) });
    K.push({ t: tt(0.42), e: 'lin', fL: at(S(0.42), 0.16, -0.11), fR: at(S(0.42), 0.26, 0.11), fwL: 1, fwR: 1, fpL: 0, fpR: 0 }, { t: tt(0.72), e: 'lin', fL: at(S(0.42), 0.16, -0.11), fR: at(S(0.42), 0.26, 0.11), fwL: 1, fwR: 1, fpL: 0, fpR: 0 }, { t: tt(0.96), e: 'lin', fL: at(S(0.96), -0.6, -0.1, 0.38), fR: at(S(0.96), -0.66, 0.1, 0.42), fwL: 0, fwR: 0, fpL: 0.9, fpR: 0.9 });
    if (more) K.push({ t: tt(1.22), e: 'lin', fL: at(S(1.22), -0.2, -0.11, 0.2), fR: at(S(1.22), -0.12, 0.11, 0.2), fwL: 0, fwR: 0, fpL: 0.3, fpR: 0.3 });
    K.steps.push([tt(0.06), 'h'], [tt(0.42), 'f']); }
  K.end = { p: P.at(s1), yaw: P.yaw(s1), t: t0 + T_ }; return K;
}
const HANG = { hL: [0.06, -0.67, -0.30], hR: [0.06, -0.67, 0.30] };                  // arms hanging: clear of the thighs
// a fist on each hip, elbows out to the sides (spread it into a key: { ...HIP }); HIPL and HIPR are one side each. A hand that leaves its hip must be given its fingers back (gL: REST.gL)
const HIP = { hL: Sp('p', 0.01, 0.06, -0.295), hR: Sp('p', 0.01, 0.06, 0.295), eL: [-0.5, 0, -1], eR: [-0.5, 0, 1], gL: 1, gR: 1 }, HIPL = { hL: HIP.hL, eL: HIP.eL, gL: 1 }, HIPR = { hR: HIP.hR, eR: HIP.eR, gR: 1 };
// everything else a pose can say, at ease: a first key carries these so that a later key which moves one of them has somewhere to move it from
const REST = { hd: [0, 0, 0], eL: [-0.5, -0.8, -0.25], eR: [-0.5, -0.8, 0.25], kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.25], wL: [0, 0, 0], wR: [0, 0, 0], gL: 0.45, gR: 0.45, sL: 0.08, sR: 0.08, fpL: 0, fpR: 0, tl: [0.45, 0.2, 0.3], brow: 0.25, lid: [0.12, 0.15], jaw: 0, look: [0, 0] };
// standing at a place, facing yaw: one key that says everything a later pose might have left somewhere else
function stand(t, k, pt, yaw, o = {}) {
  const r = rightOf(yaw), w = (o.wide || 0.09) * k;
  return Object.assign({ t, e: 'io', p: [pt[0], pt[1] + (o.h || 0.655) * k, pt[2]], yaw, lean: 0, roll: 0, sp: [0, 0, 0], fL: [pt[0] - r[0] * w, pt[1], pt[2] - r[2] * w], fR: [pt[0] + r[0] * w, pt[1], pt[2] + r[2] * w], fwL: 1, fwR: 1,
    hL: HANG.hL, hR: HANG.hR }, REST, o.set);
}
// sitting on an edge (a branch, the side of a deck): pt is the top of the seat under the hips; the legs hang down in front
function sitEdge(t, k, pt, yaw, o = {}) {
  return Object.assign({ t, e: 'io', p: [pt[0], pt[1] + 0.185 * k, pt[2]], yaw, lean: -0.18, roll: 0, sp: [0.5, 0, 0], fL: Sp('r', 0.34, -0.4, -0.1), fR: Sp('r', 0.34, -0.4, 0.1), fwL: 0, fwR: 0, fpL: 0.2, fpR: 0.2,
    hL: Sp('r', 0.24, 0.07, -0.17), hR: Sp('r', 0.24, 0.07, 0.17) }, REST, o.set);
}
// the head turn that looks from a body (hips at p, facing yaw, size k) at a point: [nod, turn, tilt], kept within what a neck can do
function lookHd(p, yaw, k, to, nod = 0, tilt = 0) {
  const dx = to[0] - p[0], dy = to[1] - (p[1] + 0.5 * k), dz = to[2] - p[2], f = dx * Math.cos(yaw) - dz * Math.sin(yaw), r = dx * Math.sin(yaw) + dz * Math.cos(yaw);
  return [clamp(-Math.atan2(dy, Math.hypot(f, r)) * 0.9 + nod, -0.9, 0.9), clamp(Math.atan2(-r, f), -1.25, 1.25), tilt];
}
// lines one after another, [[the pause before it, id, options], …], from t0 → { lines: [[t, id, options]], t: { id: when it starts }, e: { id: when it ends }, end }
function dialog(t0, list) {
  const out = { lines: [], t: {}, e: {}, end: t0 }; let t = t0;
  for (const [gap, id, opt] of list) { t += gap; out.lines.push(opt ? [t, id, opt] : [t, id]); out.t[id] = t; t += voxDur(id) / ((opt && opt.rate) || 1); out.e[id] = t; }
  out.end = t; return out;
}
// a thing held in a hand: its top at the hand, its other end towards a point
const _hv = new V3(), _hd = new V3(), DOWN = new V3(0, -1, 0);
function holdAt(obj, R, bone, to) { R.wp(bone, _hv); obj.position.copy(_hv); _hd.set(to[0], to[1], to[2]).sub(_hv).normalize(); obj.quaternion.setFromUnitVectors(DOWN, _hd); }
// a key at t that says again what the named channels last said, so that the next key to move them moves them from there and then, not from long before
/* The end of a tail that has something: its last two joints hook round (hookTail), and the thing lies in the crook of the last one, against both lengths of tail (crook). Both after the bodies are posed, every frame.
   hookTail(R, a10, a11): radians more bend at the last two joints, upwards: the hook lies in the upright plane the tail's end is already in, so that what is in it rests in it.
   crook(R, obj, rf): obj, a ball of radius rf (metres), put there, its own +y pointing out of the crook. With no hook yet, it lies against the upper side of the last joint: the side the hook will close towards. */
const _tk0 = new V3(), _tk1 = new V3(), _tk2 = new V3(), _tk3 = new V3(), _tkq = new Q4(), _tkp = new Q4(), _tkr = new Q4();
function tailAxis(R, out) {                                                          /* the axis the hook turns about: level, square to the way the tail runs just before its last two joints (if that is straight up or down: across the body) */
  const b = R.b; _tk0.setFromMatrixPosition(b.tail9.matrixWorld); out.setFromMatrixPosition(b.tail10.matrixWorld).sub(_tk0).normalize(); _tk0.set(0, 0, 1).transformDirection(R.root.matrixWorld);
  out.cross(AY); const l = out.length(); if (out.dot(_tk0) < 0) _tk0.negate(); return out.addScaledVector(_tk0, Math.max(0, 0.3 - l)).normalize();
}
/* coilTail(R, obj, rf, w, side): R's tail has hold of obj, a ball of radius rf (metres): its last four joints go round it at its middle, level, three quarters of the way round, and obj is put upright in the coil.
   The first of the four turns off the way the tail was running (seen from above) by half the turn of the others. w: 0..1, how far the coil is closed: at 0 the tail is as it was posed, and obj is where a closed coil would have it.
   side: 1 or -1, which way round. Ct, wt: where the thing is to be (world) and how much that counts (0..1): the coil is swung about its first joint until it is round Ct, which it can be exactly
   if that joint is held (tln: 8, tlp) at coilR(R, rf) from Ct, level with it. open: 0..1, the coil opened out: its joints straighten until the four lie in a line past the thing (obj stays where the closed coil had it).
   To let go: open it, then take the tail away upwards while w goes to 0. (Going straight from the closed coil to the tail as posed, a joint swept through the thing.) After the bodies are posed, every frame. (hookTail and crook, below, are the quick snatch of chapter 3: a thing sat on a hook of two joints for a minute and a half looked balanced there, not held.) */
const _tcd = new V3(), _tce = new V3(), _tcv = new V3(), _tcc = new V3(), _tcq = new Q4(), _tcp = new Q4();
const coilR = (R, rf) => { const s = 0.098, inr = rf * R.ik + 0.021; return s / 2 / Math.sin(Math.atan(s / 2 / inr)) * R.k; };      /* how far the middle of the coil is from its first joint (metres; 0.098: a joint of a tail, 42-monkey.js TL) */
function coilTail(R, obj, rf, w = 1, side = 1, Ct, wt = 1, open = 0) {
  const b = R.b, s = -b.tail11.position.y, inr = rf * R.ik + 0.021, th = 2 * Math.atan(s / 2 / inr);      /* (0.021: the tail's own half-thickness there, and a hair) */
  _tcv.setFromMatrixPosition(b.tail8.matrixWorld); _tcd.copy(_tcv).sub(_tk0.setFromMatrixPosition(b.tail7.matrixWorld)); _tcd.y = 0;
  if (_tcd.lengthSq() < 1e-6) _tcd.set(-1, 0, 0).transformDirection(R.root.matrixWorld); _tcd.normalize();
  _tce.copy(_tcd).applyAxisAngle(AY, side * th / 2);
  if (Ct && wt > 0) { _tcc.copy(Ct).multiplyScalar(R.ik).sub(_tcv); _tcc.y = 0; if (_tcc.lengthSq() > 1e-8) { _tcc.normalize().applyAxisAngle(AY, -side * (PI / 2 - th / 2)); const a = Math.atan2(_tce.x * _tcc.z - _tce.z * _tcc.x, _tce.dot(_tcc)); _tce.applyAxisAngle(AY, -a * wt); } }
  _tcc.copy(_tce).applyAxisAngle(AY, side * PI / 2).multiplyScalar(inr).addScaledVector(_tce, s / 2).add(_tcv);      /* _tce: the way the first of them runs · _tcc: the middle of the coil */
  if (obj) { obj.position.copy(_tcc).multiplyScalar(R.k); obj.quaternion.identity(); }
  if (w <= 0) return;
  for (let i = 8; i < 12; i++) { const bn = b['tail' + i]; planeQ(_tce, AY, _tcq); bn.parent.getWorldQuaternion(_tcp); _tcq.premultiply(_tcp.invert()); if (w >= 1) bn.quaternion.copy(_tcq); else bn.quaternion.slerp(_tcq, w); bn.updateWorldMatrix(false, true); _tce.applyAxisAngle(AY, side * th * (1 - open)); }
}
function hookTail(R, a10, a11) {
  const b = R.b; tailAxis(R, _tk3);
  for (const [bn, a] of [[b.tail10, a10], [b.tail11, a11]]) { bn.parent.getWorldQuaternion(_tkp); _tkr.setFromAxisAngle(_tk3, a); _tkq.copy(_tkp).invert().multiply(_tkr).multiply(_tkp); bn.quaternion.premultiply(_tkq); bn.updateWorldMatrix(false, true); }
}
function crook(R, obj, rf) {
  const b = R.b, TLk = -b.tail11.position.y; tailAxis(R, _tk3); _tk1.setFromMatrixPosition(b.tail10.matrixWorld); _tk2.setFromMatrixPosition(b.tail11.matrixWorld);
  _tk0.subVectors(_tk1, _tk2).normalize(); _tk3.cross(_tk0).negate();      /* _tk0: back along the joint before the last; _tk3: the side of it the hook closes towards */
  _tk1.set(0, -TLk, 0).applyMatrix4(b.tail11.matrixWorld).sub(_tk2).normalize(); const ph = Math.acos(clamp(_tk0.dot(_tk1), -1, 1)), d = rf * R.ik + 0.017;
  _tk0.add(_tk1).addScaledVector(_tk3, 0.2).normalize(); obj.position.copy(_tk2).addScaledVector(_tk0, d / Math.max(0.35, Math.sin(ph / 2))).multiplyScalar(R.k); obj.quaternion.setFromUnitVectors(AY, _tk0);
}
/* A sun-fig. FIG_R, FIG_HOLD: held across the palm, its pointed end out past the thumb (so that it can go between his teeth that end first). FIG_RU, FIG_AS_PICKED: held the way it comes off the twig, its point along the fingers;
   FIG_ON_TWIG: not held yet, but the fingers stop on it. FIG_CAP: as a capsule (radius, length along its own +y). FIG_MOUTH: where it sits between Manny's teeth. */
const FIG_R = [0.045, 0.036, 0.036], FIG_HOLD = { at: [0.036, -0.1], q: new Q4().setFromAxisAngle(AZ, -PI / 2) }, FIG_RU = [0.036, 0.045, 0.036], FIG_AS_PICKED = { q: new Q4(-0.9055, 0.1232, 0.4, 0.0699).normalize() }, FIG_ON_TWIG = { u: 0 }, FIG_CAP = [0.035, 0.014], FIG_MOUTH = [0.182, 0.024];
/* In a small hand (Pip's: the fig is as big as the hand): standing on the upturned palm, its point upwards, the fingers curled up round it. PALM_UP: an arm and wrist that has the palm upwards in front of her (mirror it for the right). */
const FIG_RP = [0.036, 0.036, 0.04], FIG_ON_PALM = { L: { at: [0, -0.075], q: new Q4().setFromAxisAngle(AX, PI / 2) }, R: { at: [0, -0.075], q: new Q4().setFromAxisAngle(AX, -PI / 2) } };
/* Things in hands and mouths. Each is called every frame after the bodies have been posed, by the scene that knows where the thing is.
   hold(obj, R, x, r, o): obj lies against the palm of R's hand x ('L' / 'R'), never in it, and the fingers close round it until they touch. r: its half-sizes in the world, [across the hand, along the fingers, off the palm]
     · o.at: [x, y] where on the hand its middle is (the body's own size; the knuckles are at y -0.114) · o.off: further off the palm, in metres · o.q: how it is turned in the hand (a quaternion; by default its own axes lie along the hand's)
     · o.u: how far into the hand it has come, 0..1. At 0 it stays where the caller has just put it and the fingers only stop on it (a hand reaching for it, or letting it go); at 1 it is in the hand. In between it is on its way: use that only while the hand is still, or it trails behind.
     · o.g: 'key' — the fingers close only as far as the hand's grip is keyed (so that it can be opened under the thing). · o.peek: 1 — only say where it would be: the fingers are left alone.
   inMouth(obj, R, at, tilt): a fruit between the teeth, its pointed end in the mouth. at: [x, y] of its middle in the skull's frame; tilt: how far its outer end droops.
   bite(R, obj, r, len): the lower jaw closes on obj (a capsule of radius r from its origin along its own +y for len) and stops there.
   fistOrTeeth(obj, R, x, r, ho, at, tilt, uH): see below. */
const _hoq = new Q4(), _hoc = new V3(), _hom = new M4(), PALM = 0.0182, HOLD_AT = [0, -0.118];
function hold(obj, R, x, r, o = {}) {
  const H = R.hands[x], hb = R.b['hand' + x], ik = R.ik, at = o.at || HOLD_AT, rx = r[0] * ik, ry = r[1] * ik, rz = r[2] * ik, u = o.u === undefined ? 1 : o.u;
  _hoc.set(at[0], at[1], -H.s * (PALM + rz + (o.off || 0) * ik + 0.001)); hb.getWorldQuaternion(_hoq); if (o.q) _hoq.multiply(o.q);
  if (u >= 1) { obj.quaternion.copy(_hoq); obj.position.copy(_hoc).applyMatrix4(hb.matrixWorld).multiplyScalar(R.k); }
  else { obj.quaternion.slerp(_hoq, u); obj.position.lerp(_hoc.applyMatrix4(hb.matrixWorld).multiplyScalar(R.k), u); _hoc.copy(obj.position).multiplyScalar(ik).applyMatrix4(_hom.copy(hb.matrixWorld).invert()); }
  if (o.peek) return; const gk = R.num('g' + x, R.t, 0, GRIP0); H.close(_hoc, rx, ry, rz, o.g === 'key' ? gk : u >= 1 ? 1 : Math.max(gk, u));
}
/* hold2(obj, R, rad, o): a ball (radius rad, metres: a melon; near enough, a fig in small hands) between the palms of both hands. It is put midway between where each hand alone would have it,
   and then each arm is moved until its palm is on it: the keys need only have the two hands about there, palms towards each other. The fingers of both close on it.
     · o.at: [x, y] where on each hand (default: the middle of the palm) · o.u: 0..1, how far it has come into the hands, as for hold (at 0 it stays where the caller put it, and nothing is moved)
     · o.ease: 0..1 — the ball has gone (thrown, dropped): obj is left alone, and the hands are let back to where their keys have them as this goes to 0 · o.peek: 1 — only say where it would be. */
const _h2c = new V3(), _h2p = { L: new V3(), R: new V3() }, _h2w = new V3(), HOLD2_AT = [0, -0.07];
function hold2(obj, R, rad, o = {}) {
  const r = rad * R.ik, at = o.at || HOLD2_AT, gone = o.ease !== undefined, u = gone ? o.ease : o.u === undefined ? 1 : o.u;
  const pt = (x) => _h2p[x].set(at[0], at[1], -R.hands[x].s * (PALM + r + 0.001)).applyMatrix4(R.b['hand' + x].matrixWorld);
  _h2c.addVectors(pt('L'), pt('R')).multiplyScalar(0.5); if (o.peek) { obj.position.copy(_h2c).multiplyScalar(R.k); return; }
  if (u > 0) for (let i = 0; i < 4; i++) for (const x of ['L', 'R']) { pt(x); R.armTo(x, _h2w.setFromMatrixPosition(R.b['hand' + x].matrixWorld).addScaledVector(_h2p[x].sub(_h2c), -u)); }
  if (gone) return;
  if (u >= 1) obj.position.copy(_h2c).multiplyScalar(R.k); else obj.position.lerp(_h2c.multiplyScalar(R.k), u);
  for (const x of ['L', 'R']) { _hoc.copy(obj.position).multiplyScalar(R.ik).applyMatrix4(_hom.copy(R.b['hand' + x].matrixWorld).invert()); R.hands[x].close(_hoc, r, r, r, u >= 1 ? 1 : Math.max(R.num('g' + x, R.t, 0, GRIP0), u)); }
}
/* Hands on things that the keys can only put them near. Both are called every frame after the bodies have been posed.
   flatHand(R, x, fw, nrm, w): R's hand x lies flat on a surface: palm to it (nrm: the surface's outward normal, world), fingers along fw (world, in the surface). w: 0..1, how far from where the pose had it.
     The wrist stays where the arm put it: key it half a palm's thickness (0.015 x size) off the surface. With claws out, their points are then 2 cm in the surface, 0.24 ahead of the wrist.
   fistAt(R, x, P, o): R's arm x is moved until the middle of its fist is at P (world): a hand on a rope, a vine, a tail. o.w: 0..1 how far from where the keys had it · o.r: [across the palm, along the fingers, off the palm]:
     the fingers then close on a thing of those half-sizes there (a rope across the palm: [0.06, r, r]) · o.at: where in the hand ([x, y, off the palm], the body's own size). */
const _fhX = new V3(), _fhY = new V3(), _fhZ = new V3(), _fhM = new M4(), _fhQ = new Q4(), _fhP = new Q4(), _faC = new V3(), _faW = new V3(), _faP = new V3(), _faM = new M4(), FIST_AT = [0, -0.085, 0.03];
function flatHand(R, x, fw, nrm, w = 1) {
  if (w <= 0) return; const s = x === 'R' ? 1 : -1, hb = R.b['hand' + x];
  _fhY.copy(fw).negate().normalize(); _fhZ.copy(nrm).multiplyScalar(s).normalize(); _fhX.crossVectors(_fhY, _fhZ).normalize(); _fhZ.crossVectors(_fhX, _fhY);
  _fhQ.setFromRotationMatrix(_fhM.makeBasis(_fhX, _fhY, _fhZ)); hb.parent.getWorldQuaternion(_fhP); _fhQ.premultiply(_fhP.invert());
  if (w >= 1) hb.quaternion.copy(_fhQ); else hb.quaternion.slerp(_fhQ, w); hb.updateWorldMatrix(false, true); R.caps(R.capL, R.wcL);      /* (where the hand is now, for whoever asks what it is in) */
}
function fistAt(R, x, P, o = {}) {
  const hb = R.b['hand' + x], H = R.hands[x], at = o.at || FIST_AT, w = o.w === undefined ? 1 : o.w; if (w <= 0) return; _faP.copy(P).multiplyScalar(R.ik);
  for (let i = 0; i < 4; i++) { _faC.set(at[0], at[1], -H.s * at[2]).applyMatrix4(hb.matrixWorld); _faW.setFromMatrixPosition(hb.matrixWorld); R.armTo(x, _faW.addScaledVector(_faC.sub(_faP), -w)); }
  if (o.r) { _faC.copy(_faP).applyMatrix4(_faM.copy(hb.matrixWorld).invert()); H.close(_faC, o.r[0] * R.ik, o.r[1] * R.ik, o.r[2] * R.ik, 1); }
}
/* palmAt(R, x, P, fw, nrm, w, at): R's hand x is turned as flatHand turns it (fingers along fw, palm facing against nrm; both world) and its arm is moved until the point `at` of the hand ([x, y, off the palm], the body's own size)
   is at P (world): a hand that has to hold a thing which is somewhere of its own (a ball of cloth on its strip), turned the way the work needs. w: 0..1, how far from where the keys had the hand. Called after the bodies have been posed.
   pole: the elbow is sent that way (world), as armTo does it. */
const _pmX = new V3(), _pmY = new V3(), _pmZ = new V3(), _pmW = new V3();
function palmAt(R, x, P, fw, nrm, w = 1, at = FIST_AT, pole) {
  if (w <= 0) return; const s = x === 'R' ? 1 : -1, hb = R.b['hand' + x];
  _pmY.copy(fw).negate().normalize(); _pmZ.copy(nrm).multiplyScalar(s).normalize(); _pmX.crossVectors(_pmY, _pmZ).normalize(); _pmZ.crossVectors(_pmX, _pmY);
  _pmW.copy(P).multiplyScalar(R.ik).addScaledVector(_pmX, -at[0]).addScaledVector(_pmY, -at[1]).addScaledVector(_pmZ, s * at[2]);      /* where the wrist has to be */
  if (w < 1) _pmW.lerp(_faW.setFromMatrixPosition(hb.matrixWorld), 1 - w);
  R.armTo(x, _pmW, pole, w); flatHand(R, x, fw, nrm, w);
}
/* gripBar(R, x, A, d, fw, n, r, w): R's hand x HOLDS a bar (a horn): the bar's axis goes through A along d; the palm lies against the side of it that faces n, the fingers go round it the way fw points (r: the bar's radius
   there; all world), and close until they are ON it (H.close) — not a fist with the bar through it, which is what a keyed grip on a keyed point gives. w: 0..1, how far from where the keys had the hand. After the bodies are posed. */
const _gbF = new V3(), _gbN = new V3(), _gbD = new V3(), _gbC = new V3(), _gbM = new M4(), GRIP_AT = [0, -0.085, 0];
function gripBar(R, x, A, d, fw, n, r, w = 1) {
  if (w <= 0) return; _gbD.copy(d).normalize(); _gbN.copy(n).addScaledVector(_gbD, -n.dot(_gbD)).normalize(); _gbF.copy(fw).addScaledVector(_gbD, -fw.dot(_gbD)); _gbF.addScaledVector(_gbN, -_gbF.dot(_gbN)).normalize();
  GRIP_AT[2] = r * R.ik + 0.007; palmAt(R, x, A, _gbF, _gbN, w, GRIP_AT);
  _gbC.copy(A).multiplyScalar(R.ik).applyMatrix4(_gbM.copy(R.b['hand' + x].matrixWorld).invert()); R.hands[x].close(_gbC, 0.3, r * R.ik, r * R.ik, w);
}
/* hornGrip(R, G, x, w): R, astride the giant G's shoulders, has hand x on the horn of that side: where 66-grimhorn.js sweeps the horn (its axis at the height he holds it, the way it runs there, 3.1 cm thick),
   the palm against its outer side, the fingers round the front. */
const _hgA = new V3(), _hgD = new V3(), _hgF = new V3(), _hgN = new V3();
function hornGrip(R, G, x, w) { if (w <= 0) return; const s = x === 'R' ? 1 : -1, mw = G.b.head.matrixWorld;
  gripBar(R, x, _hgA.set(-0.033, 0.37, s * 0.282).applyMatrix4(mw).multiplyScalar(G.k), _hgD.set(0.0998, 0.838, 0.539 * s).transformDirection(mw), _hgF.set(1, 0, 0).transformDirection(mw), _hgN.set(0, 0, s).transformDirection(mw), 0.031 * G.k, w); }
/* pinchPose(R, x, w): R's hand x has a thing between the points of two claws: the forefinger curls down under the palm and its claw comes back towards the wrist; the thumb's claw comes down to meet it, point to point,
   a hand's breadth under the palm (w: 0..1, how far from what the keys gave those two; the other fingers stay as keyed). PINCH_AT: where the two points meet, in the hand, as palmAt and fistAt take it
   ([across, along the fingers, off the palm]; tools: the angles were searched for, so that the points are 0.1 mm apart and meet nearly head on). Called every frame after the bodies have been posed. */
const PINCH = { f: [0.843, 0.877, 0.149], t0: [1.511, -2.183, 0.237], t1: 0.002 }, PINCH_AT = [0.0526, -0.0962, 0.1666], _pnE = new T.Euler(), _pnQ = new Q4();
function pinchPose(R, x, w = 1) {
  if (w <= 0) return; const H = R.hands[x], s = H.s, f = H.f[0], P = PINCH;
  f.p0.rotation.set(lerp(f.p0.rotation.x, s * P.f[0], w), 0, lerp(f.p0.rotation.z, P.f[2], w)); f.p1.rotation.x = lerp(f.p1.rotation.x, s * P.f[1], w);
  H.t0.quaternion.slerp(_pnQ.setFromEuler(_pnE.set(s * P.t0[0], s * P.t0[1], P.t0[2])), w); H.t1.quaternion.slerp(_pnQ.setFromEuler(_pnE.set(s * P.t1, 0, 0)), w); H.tk = 0;
  R.b['hand' + x].updateWorldMatrix(false, true);
}
const _moq = new Q4(), _mo2 = new Q4(), _moa = new V3(), _mob = new V3();
/* A fruit that is now in a fist and now between the teeth. uH: 1 while the hand has it, 0 while the mouth has; in between it changes hands. Near the mouth it goes in and comes out along its own length,
   as on a rail, so that it never cuts across the lips; the hand has to be keyed to bring it there (tools/reach.py finds where). */
const _fhp = new V3(), _fax = new V3(), _fdv = new V3();
function fistOrTeeth(obj, R, x, r, ho, at, tilt, uH) {
  inMouth(obj, R, at, tilt);
  if (uH > 0) { const H = R.hands[x], hb = R.b['hand' + x], ha = ho.at || HOLD_AT; _fhp.set(ha[0], ha[1], -H.s * (PALM + r[2] * R.ik + 0.001)).applyMatrix4(hb.matrixWorld).multiplyScalar(R.k);
    _fax.set(0, 1, 0).applyQuaternion(obj.quaternion); _fdv.subVectors(obj.position, _fhp); const ax = _fdv.dot(_fax), lat = Math.sqrt(Math.max(0, _fdv.lengthSq() - ax * ax)), rail = (1 - sstep(0.02, 0.045, lat)) * (1 - sstep(0.085, 0.125, ax)) * sstep(-0.05, -0.02, ax);
    obj.position.addScaledVector(_fax, -Math.max(0, ax) * uH); hold(obj, R, x, r, Object.assign({}, ho, { u: uH * (1 - rail) })); }      /* (on the rail only while the fist is in line with the mouth and within a hand's breadth of it) */
  else hold(obj, R, x, r, Object.assign({}, ho, { u: 0 }));
}
function inMouth(obj, R, at, tilt = 0) {
  const sk = R.b.skull; sk.getWorldQuaternion(_moq); obj.quaternion.copy(_moq).multiply(_mo2.setFromAxisAngle(AZ, PI / 2 + tilt)); obj.position.set(at[0], at[1], 0).applyMatrix4(sk.matrixWorld).multiplyScalar(R.k);
}
function bite(R, obj, r, len) {
  const sk = R.b.skull, sc = R.k * sk.scale.x; _hom.copy(sk.matrixWorld).invert(); _moa.copy(obj.position).multiplyScalar(R.ik).applyMatrix4(_hom);
  _mob.set(0, len, 0).applyQuaternion(obj.quaternion).add(obj.position).multiplyScalar(R.ik).applyMatrix4(_hom); R.bite(_moa, _mob, r / sc);
}
/* Tying a sash. Two ends come from the knot's place on his hip towards whoever ties, one in each of her fists; the near hand (L, on the camera's side) holds its end still and taut, and the far one (R) takes its own
   end once round that: up its far side, over it, down the near side, under. Both then pull, one up and one down, and the twist goes down to the hip: half a knot. The same again, and the last pull is the tug.
   (The far hand goes round because its arm comes from across the ends: its forearm crosses the held end near its own fist. The near arm comes straight along them, and lay through the other fist.)
   (Before, two fists went round each other without stopping for seven seconds, the ends hanging in loops, and the knot appeared.)
   tying(T) → { at(t, A, B, X), keys, rel }: T: { w1: [from, to] the first wrap, p1: [from, to] the first pull, r1: [from, to] the hands come back, w2: [from, to] the second wrap, tug: the last pull, rel: let go }.
     at(t, A, B, X): where the fist that goes round (A: her right, his end 1), the fist that holds (B: her left, his end 0) and the twist (X) are, in the frame of the knot (sashA: x towards her, y up, z towards the camera), metres.
     keys: for the wearer: end 1 held by its third joint (tn1), both ends by way of the twist once there is one (tq1, tq11, tq0, tq01), and the knot growing as it is pulled (kn).
   The caller puts her fists there every frame (fistAt), with the ends in them (tp0, tp1 at the middle of each fist), and has his chains laid again (runChains). */
function tying(T) {
  const LA = 0.188, LB = 0.32, SX = 0.06, S1 = 0.02, S2 = 0.005, RHO = 0.075, bh = new V3(1, -0.25, 0.3).normalize(), e1 = new V3(0, 1, 0).addScaledVector(bh, -bh.y).normalize(), e2 = new V3().crossVectors(e1, bh);
  if (e2.z > 0) e2.negate();      /* bh: the way the held end runs · e1, e2: up from it, and to its far side · LA, LB: how much of each end is between hip and fist · SX: how far out the twist is made */
  const sc = SX + Math.sqrt((LA - SX) * (LA - SX) - RHO * RHO), dAr = new V3(1, -0.4, -0.2).normalize(), dA = new V3(0.78, -0.6, -0.1).normalize(), dB = new V3(0.94, 0.26, 0.24).normalize(), dA2 = new V3(0.75, -0.64, -0.12).normalize(), dB2 = new V3(0.92, 0.3, 0.26).normalize();      /* (the one that went round pulls down, the one that held pulls up) */
  const rv = dAr.clone().multiplyScalar(LA); rv.addScaledVector(bh, -rv.dot(bh)); const PH0 = Math.atan2(rv.dot(e2), rv.dot(e1)), A2 = new V3(), B2 = new V3();
  const circ = (ph, A, B) => { A.copy(bh).multiplyScalar(sc).addScaledVector(e1, RHO * Math.cos(ph)).addScaledVector(e2, RHO * Math.sin(ph)); B.copy(bh).multiplyScalar(LB); };
  const rest = (sx, A, B) => { A.copy(bh).multiplyScalar(sx).addScaledVector(dAr, LA - sx); B.copy(bh).multiplyScalar(LB); }, pull = (sx, a, b, A, B) => { A.copy(bh).multiplyScalar(sx).addScaledVector(a, LA - sx); B.copy(bh).multiplyScalar(sx).addScaledVector(b, LB - sx); };
  const sm = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, { w1, p1, r1, w2, tug, rel } = T;
  const sxAt = (t) => (t < p1[0] ? SX : t < p1[1] ? lerp(SX, S1, (t - p1[0]) / (p1[1] - p1[0])) : t < w2[0] ? S1 : t < w2[0] + 0.3 ? lerp(S1, SX, (t - w2[0]) / 0.3) : t < tug ? SX : t < tug + 0.12 ? lerp(SX, S2, (t - tug) / 0.12) : S2);
  const at = (t, A, B, X) => { const sx = sxAt(t); if (X) X.copy(bh).multiplyScalar(sx);
    if (t < w1[0]) { rest(0, A, B); const u = sm(w1[0] - 0.3, w1[0], t); if (u > 0) { circ(PH0, A2, B2); A.lerp(A2, u); } }
    else if (t < w1[1]) circ(PH0 - 2 * PI * sm(w1[0], w1[1], t), A, B);
    else if (t < p1[0]) circ(PH0, A, B);
    else if (t < r1[0]) { circ(PH0, A, B); pull(sx, dA, dB, A2, B2); const u = sm(p1[0], p1[1], t); A.lerp(A2, u); B.lerp(B2, u); }
    else if (t < w2[0] - 0.3) { pull(S1, dA, dB, A, B); rest(S1, A2, B2); const u = sm(r1[0], r1[1], t); A.lerp(A2, u); B.lerp(B2, u); }
    else if (t < w2[0]) { rest(S1, A, B); circ(PH0, A2, B2); const u = sm(w2[0] - 0.3, w2[0], t); A.lerp(A2, u); B.lerp(B2, u); }
    else if (t < w2[1]) circ(PH0 - 2 * PI * sm(w2[0], w2[1], t), A, B);
    else if (t < tug) circ(PH0, A, B);
    else { circ(PH0, A, B); pull(sx, dA2, dB2, A2, B2); const u = 1 - Math.pow(1 - clamp((t - tug) / 0.12, 0, 1), 2); A.lerp(A2, u); B.lerp(B2, u); } };
  const kp = (s) => Sp('kn', bh.x * s, bh.y * s, bh.z * s), xa = (() => { circ(PH0, A2, B2); A2.normalize().multiplyScalar(SX); return Sp('kn', A2.x, A2.y, A2.z); })(), keys = [];
  keys.push(T.noN ? { t: 0, e: 'hold', tq0: 0, tq1: 0 } : { t: 0, e: 'hold', tn1: 3, tq0: 0, tq1: 0 }, { t: w1[0], e: 'hold', tq1: 1 }, { t: p1[0], e: 'hold', tq0: 1 });      /* (T.noN: the caller keys tn1 itself: it has to be 3 by w1[0] - 0.3) */
  for (const [t, s] of [[p1[0], SX], [p1[1], S1], [w2[0], S1], [w2[0] + 0.3, SX], [tug, SX], [tug + 0.12, S2]]) keys.push({ t, e: 'lin', tq01: kp(s), tq11: kp(s) });
  keys.push({ t: w1[0], e: 'lin', tq11: xa }, { t: w1[0] + 0.25, e: 'lin', tq11: kp(SX) }, { t: 0, e: 'lin', tq01: kp(SX), tq11: xa });      /* (the corner of the end that goes round starts on its own line, and goes on to the held end's in a quarter of a second: no kink when it comes on) */
  keys.push({ t: p1[0], e: 'io', kn: 0 }, { t: p1[1], e: 'io', kn: 0.5 }, { t: tug, e: 'io', kn: 0.5 }, { t: tug + 0.1, e: 'out', kn: 1 });
  return { at, keys, rel, w1, p1, w2, tug, LA, LB, bh, dAr };
}
function held(K, t, ...names) { const k = { t, e: 'io' }; for (const n of names) { let best = null; for (const q of K) if (q[n] !== undefined && q.t <= t && (!best || q.t >= best.t)) best = q; if (best) k[n] = best[n]; } K.push(k); return k; }
// someone watching: head keys that follow [[t, point, more], …] from where they are
function watch(K, p, yaw, k, pts) { for (const [t, to, more] of pts) K.push(Object.assign({ t, e: 'io', hd: lookHd(p, yaw, k, to) }, more)); return K; }
// arms up and bouncing (a cheer), or shaking with laughter, from t for T seconds, on a body whose hips rest at p0. Leaves the arms where rest says afterwards
function cheer(K, t, T_, p0, rest = HANG) {
  K.push(Object.assign({ t: t - 0.05, e: 'io', p: p0 }, rest)); const n = Math.round(T_ / 0.16);
  for (let i = 0; i <= n; i++) K.push({ t: t + 0.12 + i * 0.16, e: 'io', p: up3(p0, i % 2 ? 0.05 : 0), hL: [0.12, 0.62 + (i % 2 ? 0.06 : 0), -0.42 - (i % 2 ? 0.1 : 0)], hR: [0.12, 0.62 + (i % 2 ? 0 : 0.06), 0.42 + (i % 2 ? 0 : 0.1)], jaw: 0.6, brow: 0.7 });
  K.push(Object.assign({ t: t + T_ + 0.5, e: 'io', p: p0, jaw: 0, brow: 0.3 }, rest)); return K;
}
function laughing(K, t, T_, sp0 = [0, 0, 0]) {
  K.push({ t: t - 0.05, e: 'io', sp: sp0, jaw: 0, brow: 0.3 }); const n = Math.round(T_ / 0.14);
  for (let i = 0; i <= n; i++) K.push({ t: t + 0.1 + i * 0.14, e: 'io', sp: [sp0[0] + (i % 2 ? 0.22 : -0.12), sp0[1], sp0[2]], jaw: i % 2 ? 0.8 : 0.45, brow: 0.6, lid: [0.6, 0.5] });
  K.push({ t: t + T_ + 0.4, e: 'io', sp: sp0, jaw: 0, brow: 0.3, lid: [0.12, 0.15] }); return K;
}
