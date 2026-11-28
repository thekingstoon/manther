/* ------------------------------------------------------------------ the rig: bones, two-bone IK, keyframed channels, chains that trail behind
   A body faces +X, with +Y up and +Z to its right. Every limb bone lies along its own -Y. */
const AX = new V3(1, 0, 0), AY = new V3(0, 1, 0), AZ = new V3(0, 0, 1);
const _bx = new V3(), _by = new V3(), _bz = new V3(), _bm = new M4();
function basisQ(dir, front, out) {                                                    // local -Y lies along dir; local +X leans towards front
  _by.copy(dir).multiplyScalar(-1); _bx.copy(front).addScaledVector(_by, -front.dot(_by));
  if (_bx.lengthSq() < 1e-8) { _bx.set(1, 0, 0).addScaledVector(_by, -_by.x); if (_bx.lengthSq() < 1e-8) _bx.set(0, 0, 1); }
  _bx.normalize(); _bz.crossVectors(_bx, _by);
  return out.setFromRotationMatrix(_bm.makeBasis(_bx, _by, _bz));
}
function planeQ(dir, nz, out) {                                                       // local -Y lies along dir; local +Z is nz, which must be square to dir
  _by.copy(dir).multiplyScalar(-1); _bx.crossVectors(_by, nz).normalize(); _bz.crossVectors(_bx, _by);
  return out.setFromRotationMatrix(_bm.makeBasis(_bx, _by, _bz));
}
const _id = new V3(), _nz = new V3(), _n0 = new V3(), _d = new V3(), _e = new V3(), _tp = new V3(), _tq = new V3(), _bk = new V3();
// A hand asked to pass through its own shoulder (or a foot through its hip) is shown the way round instead: the nearer the middle, the further it is pushed along n0.
function wayRound(S, Tg, n0, rmin) { const d = Tg.distanceTo(S); if (d < rmin) { const x = d / rmin, f = 1 - x * x; Tg.addScaledVector(n0, rmin * f * f); } }
const GRIP0 = 0.45, SPREAD0 = 0.08;                                                    // a hand at ease: fingers half curled, close together
const HAND0 = [0.15, 0.1, 0.05, 0.04];                                               // a hand, if its builder gives no measurements: palm, knuckles, the two joints of a finger
// after a limb's joints have been moved: which way it now runs (_id) and bulges (pp)
function reAim(S, M, E, pp) { _id.copy(E).sub(S).normalize(); _e.copy(M).sub(S); _e.addScaledVector(_id, -_e.dot(_id)); if (_e.lengthSq() > 1e-8) pp.copy(_e).normalize(); }
function ik2(S, Tg, a, b, pole, mid, end, pp, soft = 0) {                             // two bones from S towards Tg; the middle joint bulges towards pole
  _id.copy(Tg).sub(S); let d = _id.length(); if (d < 1e-5) { _id.set(0, -1, 0); d = 1e-5; } _id.multiplyScalar(1 / d);
  if (soft > 0) { const da = a + b - soft; if (d > da) d = da + soft * (1 - Math.exp(-(d - da) / soft)); }                // the last stretch is given up gradually: no snap as the limb runs out of length
  const dd = clamp(d, Math.abs(a - b) + 0.004, a + b - 0.0006), ca = clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1), sa = Math.sqrt(1 - ca * ca);
  pp.copy(pole).addScaledVector(_id, -pole.dot(_id));
  if (pp.lengthSq() < 1e-8) { pp.set(0, 0, 1).addScaledVector(_id, -_id.z); if (pp.lengthSq() < 1e-8) pp.set(1, 0, 0); }
  pp.normalize(); mid.copy(S).addScaledVector(_id, a * ca).addScaledVector(pp, a * sa); end.copy(S).addScaledVector(_id, dd);
}

/* A track is a set of channels, each a list of keys with its own easing. A key gives each channel as a number, a list, or { s: space, v: [x, y, z] }. */
class Track {
  constructor() { this.ch = {}; this.ka = null; this.kb = null; this.t1 = 0; }
  keys(list) {
    const ch = this.ch = {};
    for (const k of list) for (const n in k) {
      if (n === 't' || n === 'e' || n === 'ee') continue;
      let v = k[n], s = null; if (typeof v === 'number') v = [v]; else if (!Array.isArray(v)) { s = v.s; v = v.v; }
      (ch[n] || (ch[n] = [])).push({ t: k.t, v, s, e: EASE[(k.ee && k.ee[n]) || k.e || 'io'] });
    }
    for (const n in ch) ch[n].sort((a, b) => a.t - b.t);
    if (ch.yaw) for (let i = 1; i < ch.yaw.length; i++) { const b = ch.yaw[i].v; b[0] += TAU * Math.round((ch.yaw[i - 1].v[0] - b[0]) / TAU); }      // a heading is the same heading a whole turn on: each key takes the nearer way round from the one before
    this.t1 = Math.max(...list.map((k) => k.t));
  }
  br(K, t) {
    const hi0 = K.length - 1; if (t <= K[0].t) { this.ka = this.kb = K[0]; return 0; } if (t >= K[hi0].t) { this.ka = this.kb = K[hi0]; return 0; }
    let lo = 0, hi = hi0; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (K[m].t <= t) lo = m; else hi = m; }
    this.ka = K[lo]; this.kb = K[hi]; return this.kb.e((t - this.ka.t) / (this.kb.t - this.ka.t));
  }
  num(n, t, i = 0, def = 0) { const K = this.ch[n]; if (!K) return def; const u = this.br(K, t); return lerp(this.ka.v[i], this.kb.v[i], u); }
  vec(n, t, out, x = 0, y = 0, z = 0) { const K = this.ch[n]; if (!K) return out.set(x, y, z); const u = this.br(K, t), a = this.ka.v, b = this.kb.v; return out.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)); }
}

class Rig extends Track {
  constructor(D, name) {
    super(); this.D = D; this.name = name; this.root = new T.Group(); this.skin = new T.Group(); this.b = {}; this.bones = []; this.chains = []; this.ext = {}; this.tau = D.tau || 0.03;
    this.floor = 0; this.hooks = []; this.thooks = []; this.carry = null; this.cuts = []; this.guard = true; this.gd = true; this.loose = false; this.dS = new V3(); this.probes = []; this.capT = []; this.capL = []; this.wcT = []; this.wcL = []; this.grp = []; this.k = D.k || 1; this.ik = 1 / this.k;      // k: how big it stands in the world. Everything is solved at its own size and drawn k times larger
    const B = (n, par, x, y, z) => this.bone(n, par, x, y, z);
    const pv = B('pelvis', this.root, 0, 0, 0), s1 = B('spine', pv, 0, D.sp0, 0), ch = B('chest', s1, 0, D.sp1, 0), nk = B('neck', ch, 0, D.sp2, 0); B('head', nk, 0, D.neck, 0);
    for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L';
      const arm = B('arm' + x, ch, D.shX || 0, D.shY, s * D.shW), fore = B('fore' + x, arm, 0, -D.upper, 0); B('hand' + x, fore, 0, -D.fore, 0);
      const th = B('thigh' + x, pv, 0, -D.hipY, s * D.hipW), sh = B('shin' + x, th, 0, -D.thigh, 0); B('foot' + x, sh, 0, -D.shin, 0); }
    this.sc = new T.Object3D(); ch.add(this.sc); this.sc.position.set(D.shX || 0, D.shY, 0);         // the frame hand targets are given in: between the shoulders
    // a bare copy of the trunk, for asking where it was a moment ago
    const S = this.s = { root: new T.Object3D(), pelvis: new T.Object3D(), spine: new T.Object3D(), chest: new T.Object3D() };
    S.root.add(S.pelvis); S.pelvis.add(S.spine); S.spine.add(S.chest); S.spine.position.copy(s1.position); S.chest.position.copy(ch.position);
    this.qC = new Q4(); this.qP = new Q4(); this._fc = {};
  }
  // capsules round the body, in the world: def is [boneA, [x, y, z], boneB, [x, y, z], radiusA, radiusB, name]
  caps(def, out) { const k = this.k; for (let i = 0; i < def.length; i++) { const d = def[i], c = out[i] || (out[i] = { k: 0, a: new V3(), b: new V3(), ra: 0, rb: 0, g: d[6], leg: /^(t|s|ft)[LR]$/.test(d[6]), own: !!d[7] });
    c.a.set(d[1][0], d[1][1], d[1][2]).applyMatrix4(this.b[d[0]].matrixWorld).multiplyScalar(k); c.b.set(d[3][0], d[3][1], d[3][2]).applyMatrix4(this.b[d[2]].matrixWorld).multiplyScalar(k); c.ra = d[4] * k; c.rb = d[5] * k; if (d[7] && !this[d[7]]) c.ra = c.rb = -1e3; } }
  wp(n, out) { return out.setFromMatrixPosition(this.b[n].matrixWorld).multiplyScalar(this.k); }                      // where a bone is, in the world
  meshOf(mat) { return this.meshes.find((m) => m.material === mat); }
  bone(n, par, x, y, z) { const o = new T.Bone(); o.name = n; o.position.set(x, y, z); par.add(o); this.b[n] = o; o.userData.i = this.bones.length; this.bones.push(o); return o; }
  I(n) { return this.b[n].userData.i; }
  // a chain hangs from `parent` at `at` and trails behind it: o = { name, parent, at, n, len, grav, rest(i, t, amb, out), front, rad }
  chain(o) {
    o.bones = []; let par = this.b[o.parent];
    for (let i = 0; i < o.n; i++) { const bn = this.bone(o.name + i, par, i ? 0 : o.at[0], i ? -o.len : o.at[1], i ? 0 : o.at[2]); o.bones.push(bn); par = bn; }
    o.X = []; o.Y = []; for (let i = 0; i <= o.n; i++) { o.X.push(new V3()); o.Y.push(new V3()); } o.atV = new V3(o.at[0], o.at[1], o.at[2]); o.frontV = new V3().fromArray(o.front || [1, 0, 0]); if (o.wide) { o.sideV = new V3().fromArray(o.side || [0, 0, 1]); o.outV = new V3().fromArray(o.out || [-1, 0, 0]); }      /* wide: see COL.swing */
    this.chains.push(o); return o;
  }
  // Once every bone exists: fix the bind pose. After that, geometry is handed over per material and comes out as one skinned mesh each.
  finish() { this.root.position.set(0, 0, 0); this.root.updateMatrixWorld(true); this.skel = new T.Skeleton(this.bones); this.bag = new Map();
    this.grp = this.bones.map(({ name: n }) => (/^tail/.test(n) ? 'tail' : /^(sash|cape|tab)/.test(n) ? 'cloth' : /^thigh/.test(n) ? 't' + n.slice(-1) : /^shin/.test(n) ? 's' + n.slice(-1) : /^foot/.test(n) ? 'ft' + n.slice(-1) : /^arm/.test(n) ? 'a' + n.slice(-1)
      : /^fore/.test(n) ? 'f' + n.slice(-1) : /^hand/.test(n) ? 'h' + n.slice(-1) : /^(f|t|cw|ch)[LR]/.test(n) ? 'h' + n.match(/[LR]/)[0] : n === 'pelvis' ? 'pv' : n === 'spine' ? 'sp' : n === 'chest' ? 'ch' : 'head'));   // which part of the body each bone carries
    return this; }
  part(mat, geo) { let l = this.bag.get(mat); if (!l) this.bag.set(mat, l = []); l.push(geo); return this; }                 // already weighted, in bind space
  rigid(bone, mat, geo, mirror) {                                                     // given in the bone's own frame; rides that bone alone
    const bn = typeof bone === 'string' ? this.b[bone] : bone, n = geo.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = bn.userData.i; sw[i * 4] = 1; }
    if (mirror) { geo.applyMatrix4(_m1.makeScale(1, 1, -1)); flipWinding(geo); }
    geo.applyMatrix4(bn.matrixWorld); geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
    return this.part(mat, geo);
  }
  build() {
    this.meshes = [];
    for (const [mat, list] of this.bag) { const m = new T.SkinnedMesh(merge(list), mat); m.frustumCulled = false; m.castShadow = !mat.userData.noShadow; m.receiveShadow = true; m.bindMode = 'detached'; this.skin.add(m); m.bind(this.skel, new M4()); this.meshes.push(m); }
    this.skin.scale.setScalar(this.k);
    this.bag = null; return this;
  }

  toWorld(s, v, out) {                                                                // spaces: w world, c between the shoulders, r root (heading only), p pelvis, or a named frame from elsewhere
    out.set(v[0], v[1], v[2]); if (s === 'w') return out.multiplyScalar(this.ik);
    if (s === 'c' || s === 'r' || s === 'p') return out.applyMatrix4((s === 'c' ? this.sc : s === 'r' ? this.root : this.b.pelvis).matrixWorld);
    const e = this.ext[s]; return e.rig ? out.applyMatrix4(e.bone.matrixWorld).multiplyScalar(e.rig.k * this.ik) : out.applyMatrix4(e.matrixWorld).multiplyScalar(this.ik);
  }
  pos(n, t, out, ds, x, y, z, dk = ds) {                                              // a placed target, blended in world space whatever space each key was given in. ds: space of the fallback, dk: space of a bare key
    const K = this.ch[n]; if (!K) return this.toWorld(ds, [x, y, z], out);
    const u = this.br(K, t), a = this.ka, b = this.kb; this.toWorld(a.s || dk, a.v, out); if (a === b || u === 0) return out;
    return out.lerp(this.toWorld(b.s || dk, b.v, _p2), u);
  }

  _trunk(t, amb, r, pv, s1, ch) {
    const D = this.D; this.vec('p', t, r.position, 0, D.stand * this.k, 0).multiplyScalar(this.ik); r.rotation.set(0, this.num('yaw', t), 0);
    const cy = this.carry, rd = cy ? this.num('ride', t) : 0;
    if (rd > 0) {                                                                     // carried (ride: 1) by a bone of another body, this.carry = { rig, bone }: rp is where its hips are in that bone's frame, in metres; ryaw turns it from the way the bone faces
      cy.rig.b[this.rideBone || cy.bone].matrixWorld.decompose(_cp, _cq, _cs);      /* (rideBone: a sequence's `rides` names another bone of the carrier: 80-main.js) */ _cp.multiplyScalar(cy.rig.k);
      this.vec('rp', t, _cv).applyQuaternion(_cq).add(_cp).multiplyScalar(this.ik); _cq.multiply(_q1.setFromAxisAngle(AY, this.num('ryaw', t)));
      if (rd >= 1) { r.position.copy(_cv); r.quaternion.copy(_cq); } else { r.position.lerp(_cv, rd); r.quaternion.slerp(_cq, rd); }
    }
    pv.quaternion.setFromAxisAngle(AZ, -this.num('lean', t)).multiply(_q1.setFromAxisAngle(AX, this.num('roll', t)));
    const br = (D.breath || 0) * Math.sin(amb * 1.9 + (D.phase || 0)) * this.num('br', t, 0, 1);      // br: how much of its breathing shows in its back (lying on it: little)
    _eu.set(this.num('sp', t, 2) * 0.5, this.num('sp', t, 1) * 0.5, -(this.num('sp', t, 0) + br) * 0.5, 'YZX'); s1.quaternion.setFromEuler(_eu); ch.quaternion.setFromEuler(_eu);
  }
  trunk(t, amb) {                                                                     // root, spine, head: everything the limbs hang from
    const b = this.b; this._trunk(t, amb, this.root, b.pelvis, b.spine, b.chest);
    _eu.set(this.num('hd', t, 2) * 0.5, this.num('hd', t, 1) * 0.5, -this.num('hd', t, 0) * 0.5, 'YZX'); b.neck.quaternion.setFromEuler(_eu); b.head.quaternion.setFromEuler(_eu);
    this.loose = !!this.ch.free && this.num('free', t) >= 0.5; this.gd = this.guard && !this.loose; this.gdo = this.guard && this.loose && this.num('free', t) >= 1.5;      /* free: 2 — the same, but what it wears (sash ends, tail) still keeps out of its own body · free: 1 — for as long as that key holds, this body is exactly where its keys put it, whatever is there (it is being driven through a floor that is giving way) */
    this.root.updateMatrixWorld(true); if (this.gd && !(this.carry && this.num('ride', t) >= 1)) COL.settle(this); else this.dS.set(0, 0, 0);      /* (a body being carried is where its carrier has it) */
    this._fc = {}; this.t = t; this.amb = amb; this.t0 = 0; for (const c of this.cuts) if (c <= t) this.t0 = c;
    if (this.thooks.length) { for (const h of this.thooks) h(t, amb); this.root.updateMatrixWorld(true); }             // what rides the trunk, and others may ride in turn (a bag on its back)
    this.caps(this.capT, this.wcT); const rp = this.root.position; this.floor = COL.under(rp.x * this.k, rp.y * this.k, rp.z * this.k);
  }
  frameAt(par, i) {                                                                   // where the pelvis or the chest was i ticks ago
    const k = par + i; if (this._fc[k]) return this._fc[k];
    const S = this.s; this._trunk(Math.max(this.t0, this.t - i * this.tau), this.amb, S.root, S.pelvis, S.spine, S.chest); S.root.position.add(this.dS); S.root.updateMatrixWorld(true);
    this._fc['pelvis' + i] = S.pelvis.matrixWorld.clone(); this._fc['chest' + i] = S.chest.matrixWorld.clone(); return this._fc[k];
  }
  _arm(s, t, G, pole, pw = 1) {                                                                     // one arm, from the shoulder to the wrist at _tg (world, the body's own size); the hand after it
    const D = this.D, b = this.b, x = s > 0 ? 'R' : 'L', A = b['arm' + x], F = b['fore' + x], Hd = b['hand' + x];
      _a.set(D.shX || 0, D.shY, s * D.shW); _b.copy(_tg).applyMatrix4(_m1.copy(b.chest.matrixWorld).invert()).sub(_a);
      const reach = Math.max(_b.length(), 1e-5); A.position.copy(_a).addScaledVector(_b, Math.min(1, reach / (D.upper + D.fore)) * (D.shrug || 0) / reach);
      _s.copy(A.position).applyMatrix4(b.chest.matrixWorld);
      wayRound(_s, _tg, _n0.set(0.55, -0.6, 0.58 * s).normalize().applyQuaternion(this.qC), 0.3 * (D.upper + D.fore));     // forwards, down and out
      this.vec('e' + x, t, _pl, -0.5, -0.8, s * 0.25).applyQuaternion(this.qC); if (pole && pw > 0) { if (pw >= 1) _pl.copy(pole); else _pl.normalize().lerp(pole, pw); }      /* (armTo: the elbow towards `pole` for this call) */
      ik2(_s, _tg, D.upper, D.fore, _pl, _mid, _end, _pp, 0.065 * (D.upper + D.fore));
      if (G && COL.relax(this, _s, _mid, _end, D.upper, D.fore, 0.062, 0.045, 0.034, 0, true)) reAim(_s, _mid, _end, _pp);
      _nz.crossVectors(_pp, _id);                                                     // the elbow's hinge axis
      planeQ(_a.copy(_mid).sub(_s).normalize(), _nz, _qU); planeQ(_b.copy(_end).sub(_mid).normalize(), _nz, _qF);
      A.quaternion.copy(_q1.copy(this.qC).invert()).multiply(_qU); F.quaternion.copy(_q1.copy(_qU).invert()).multiply(_qF);
      Hd.quaternion.setFromAxisAngle(AY, -s * this.num('w' + x, t, 2)).multiply(_q1.setFromAxisAngle(AX, s * this.num('w' + x, t, 0))).multiply(_q1.setFromAxisAngle(AZ, this.num('w' + x, t, 1)));
      if (G) {                                                                        // a hand that would be in something bends at the wrist until it lies on it, palm to it, fingertips resting on it
        const Hn = D.hand || HAND0, g = this.num('g' + x, t, 0, GRIP0); let hit = false; _q1.copy(_qF).multiply(Hd.quaternion);
        _a.set(0, -lerp(Hn[0], Hn[1] + 0.012, sstep(0.45, 0.95, g)), 0).applyQuaternion(_q1); _b.copy(_end).add(_a); _c.copy(_b);            // the end of the palm; of a fist, its knuckles
        if (COL.push(_b, this, 0.028, true, true)) { hit = true;
          _c.sub(_b).negate(); const dep = _c.length(); _c.multiplyScalar(1 / dep);     // _c: the way out
          _b.sub(_end).normalize(); _a.normalize(); _q1.premultiply(_q2.setFromUnitVectors(_a, _b));
          _a.set(0, 0, -s).applyQuaternion(_q1); _e.copy(_c).negate().addScaledVector(_b, _c.dot(_b)); const el = _e.length();      // the way the palm faces, and the way into the thing, both square to the hand
          if (el > 0.3) { _e.multiplyScalar(1 / el); const an = Math.atan2(_d.crossVectors(_a, _e).dot(_b), _a.dot(_e)); _q1.premultiply(_q2.setFromAxisAngle(_b, an * sat(dep / 0.03) * sstep(0.3, 0.6, el))); }
        }
        const a0 = 0.06 + 1.38 * g, a1 = a0 + 0.1 + 1.5 * g;                              // the fingertips, curled as they are; then the knuckles
        for (let i = 0; i < 4; i++) {
          if (i & 1) _a.set(0, -Hn[1], 0); else _a.set(0, -Hn[1] - Hn[2] * Math.cos(a0) - Hn[3] * Math.cos(a1), -s * (Hn[2] * Math.sin(a0) + Hn[3] * Math.sin(a1)));
          _a.applyQuaternion(_q1); _b.copy(_end).add(_a);
          if (COL.push(_b, this, i & 1 ? 0.024 : 0.014, true, true)) { hit = true; _b.sub(_end).normalize(); _a.normalize(); _q1.premultiply(_q2.setFromUnitVectors(_a, _b)); }
        }
        if (hit) Hd.quaternion.copy(_q3.copy(_qF).invert()).multiply(_q1);
      }
  }
  /* armTo(x, w): the arm again, later in the frame, with its wrist at w (world, the body's own size) instead of where its keys had it: for a hand that has to be exactly on something that was only placed after the bodies were posed
     (a melon between two palms: 68-moves.js, hold2). Elbow, wrist and fingers are as keyed; or, with pole (a world direction; pw: 0..1 how far from the keyed one), the elbow is sent that way:
     an arm that has to go round something (winding cloth on to an arm that is held out: the elbow goes round with the hand, or the forearm would pass through it). */
  armTo(x, w, pole, pw) { _tg.copy(w); this._arm(x === 'R' ? 1 : -1, this.t, this.gd, pole, pw); this.b['arm' + x].updateWorldMatrix(false, true); this.caps(this.capL, this.wcL); }
  limbs(t, amb) {
    const D = this.D, b = this.b, G = this.gd, tuck = this.num('tuck', t), GL = G && tuck < 0.5; b.chest.getWorldQuaternion(this.qC); b.pelvis.getWorldQuaternion(this.qP);
    for (const s of [-1, 1]) {                                                        // the legs first: the arms are kept out of them. The target is the sole under the ankle
      const x = s > 0 ? 'R' : 'L', Th = b['thigh' + x], Sh = b['shin' + x], Ft = b['foot' + x]; Th.scale.setScalar(1 - 0.8 * tuck);       /* tuck: legs folded away out of sight (down in a bag) are drawn small, so that nothing of them comes out through it */
      this.pos('f' + x, t, _tg, 'r', 0, -D.stand, s * D.hipW, 'w'); if (GL) COL.keep(_tg, this, 0.008, false, false); _tg.y += D.ankle;
      _s.copy(Th.position).applyMatrix4(b.pelvis.matrixWorld);
      wayRound(_s, _tg, _n0.set(0.75, -0.66, 0.05 * s).normalize().applyQuaternion(this.qP), 0.27 * (D.thigh + D.shin));    // forwards and down
      this.vec('k' + x, t, _pl, 1, 0.1, s * 0.25).applyQuaternion(this.qP);
      ik2(_s, _tg, D.thigh, D.shin, _pl, _mid, _end, _pp);
      if (GL && COL.relax(this, _s, _mid, _end, D.thigh, D.shin, 0.08, 0.054, 0.035, 0, false)) reAim(_s, _mid, _end, _pp);
      _nz.crossVectors(_id, _pp);                                                     // the knee's hinge axis
      planeQ(_a.copy(_mid).sub(_s).normalize(), _nz, _qU); planeQ(_b.copy(_end).sub(_mid).normalize(), _nz, _qF);
      Th.quaternion.copy(_q1.copy(this.qP).invert()).multiply(_qU); Sh.quaternion.copy(_q1.copy(_qU).invert()).multiply(_qF);
      const fp = this.num('fp' + x, t), fw = this.num('fw' + x, t, 0, 1), fy = this.ch['fy' + x] ? this.num('fy' + x, t) : this.root.rotation.y;
      _q2.setFromAxisAngle(AZ, -fp);                                                  // free: square to the shin
      _q3.copy(_qF).invert().multiply(_q1.setFromAxisAngle(AY, fy)).multiply(_q2);     // flat: level with the world, pointing along fy
      Ft.quaternion.copy(_q2).slerp(_q3, fw);
      if (GL) {                                                                       // toes that would be inside something: the foot is turned at the ankle until they are on it
        _q1.copy(_qF).multiply(Ft.quaternion); _a.set(0.16, -0.045, 0).applyQuaternion(_q1); _b.copy(_end).add(_a);
        if (COL.push(_b, this, 0.024, false, false)) { _b.sub(_end).normalize(); _a.normalize(); Ft.quaternion.copy(_q3.copy(_qF).invert()).multiply(_q2.setFromUnitVectors(_a, _b)).multiply(_q1); }
      }
    }
    if (G) { this.root.updateMatrixWorld(true); this.caps(this.capL, this.wcL); }
    for (const s of [-1, 1]) {                                                        // the arms: the shoulder gives a little towards the reach
      const x = s > 0 ? 'R' : 'L';
      this.pos('h' + x, t, _tg, 'c', 0.03, -(D.upper + D.fore) * 0.96, s * (D.shW + 0.03)); if (G) COL.keep(_tg, this, D.wristR || 0.04, true, true);
      this._arm(s, t, G);
      if (s < 0) b.armL.updateWorldMatrix(false, true);      /* the left arm is where it will be: the right hand may be given a place on it (a frame in this.ext, e.g. Sp('aL', …): gripping the band on his own arm) */
    }
    for (const h of this.hooks) h(t, amb);
    this.root.updateMatrixWorld(true); this.caps(this.capL, this.wcL);
    this.runChains(t, amb); this.root.updateMatrixWorld(true); this.limbsAt = COL.frame();
  }
  runChains(t, amb, only) {                                                          // only: again, for the chains that somebody else is holding the end of (they are posed after us)
    for (const c of this.chains) {
      if (only && !c.pinned) continue;
      const X = c.X, par = this.b[c.parent], mb = c.bend || 1.0;
      X[0].copy(c.atV).applyMatrix4(par.matrixWorld);
      if (c.root) { c.root(X[0]); c.bones[0].position.copy(X[0]).applyMatrix4(_m1.copy(par.matrixWorld).invert()); }      // tied to something that bends between two bones (a sash round the waist): its root goes where that has gone
      _a.copy(c.atV); _tp.copy(X[0]); _bk.set(-1, 0, 0).transformDirection(par.matrixWorld); if (c.wide) { _ws.copy(c.sideV).transformDirection(par.matrixWorld); _wo.copy(c.outV).transformDirection(par.matrixWorld); }
      for (let i = 1; i <= c.n; i++) {
        // Each joint's resting place is taken from where the body was a little longer ago than the joint before it. The step from one such place to the next is the way this
        // segment points: at rest that is the posed shape, in motion it trails. Nothing here depends on where the chain has got to so far, so it cannot chatter.
        const ri = c.radAt ? c.radAt(i) : (c.rad || 0.02), fl = this.loose ? -1e9 : this.floor * this.ik + ri; c.rest(i - 1, t, amb, _b); _a.addScaledVector(_b, c.len);
        if (i === 1) _d.copy(_b).transformDirection(par.matrixWorld);                 // _d: the way the chain is running so far
        const k = Math.round(i * (c.lag || 1));                                        // averaged over a tick either side, so a sudden start reaches each joint as a push and not as a blow
        _c.copy(_a).applyMatrix4(this.frameAt(c.parent, k)).multiplyScalar(0.5).addScaledVector(_e.copy(_a).applyMatrix4(this.frameAt(c.parent, k + 1)), 0.25).addScaledVector(_e.copy(_a).applyMatrix4(this.frameAt(c.parent, Math.max(0, k - 1))), 0.25);
        _c.y -= (c.grav || 0) * (i / c.n) * (i / c.n);
        _tq.copy(_c); _c.sub(_tp); _tp.copy(_tq);
        if (c.hang) { _c.multiplyScalar(1 - c.hang); _c.y -= c.len * c.hang; }         // cloth mostly hangs; what is left is the body's lean and its wake
        const pull = _c.length() / c.len, m = sstep(0.2, 0.95, pull); _c.multiplyScalar(m).addScaledVector(_d, c.len * (1 - m));   // moving along its own length at just the speed that leaves no step at all: carry straight on
        if (i > 1 || !c.hang) {                                                        // a joint bends only so far against the one before; what would fold it flat back leaves it running straight on
          const l2 = _c.length(), cs = l2 > 1e-7 ? clamp(_c.dot(_d) / l2, -1, 1) : 1, th = Math.acos(cs);
          const be = Math.min(th, mb) * (1 - sstep(PI - 0.7, PI - 0.05, th)) * sstep(0.02, 0.25, l2 / c.len);
          _e.copy(_c).addScaledVector(_d, -_c.dot(_d)); const el = _e.length();
          if (el > 1e-9) _c.copy(_d).multiplyScalar(Math.cos(be)).addScaledVector(_e, Math.sin(be) / el); else _c.copy(_d);
        } else { if (_c.lengthSq() < 1e-10) _c.copy(_d); _c.normalize(); }
        X[i].copy(X[i - 1]).addScaledVector(_c, c.len);
        if (X[i].y < fl) {                                                             // under the ground: lay it on the ground, the same distance from the joint before
          const dy = X[i - 1].y - fl, rh = Math.sqrt(Math.max(0, c.len * c.len - dy * dy)), hl = Math.hypot(_c.x, _c.z), fn = Math.hypot(_d.x, _d.z), kb = 1 - sstep(0.1, 0.4, fn);
          const fx = _d.x + _bk.x * kb, fz = _d.z + _bk.z * kb, fl2 = Math.hypot(fx, fz) || 1;       // the heading the chain has had; if it has had none (it came straight down), away behind the body
          const w = 0.6 * sat((fl - X[i].y) / (0.25 * c.len)) * (1 - sstep(0.15, 0.6, hl));           // coming straight down it has no heading of its own, so it takes the chain's
          let hx = _c.x + w * fx / fl2, hz = _c.z + w * fz / fl2, hn = Math.hypot(hx, hz); if (hn < 1e-5) { hx = fx / fl2; hz = fz / fl2; hn = 1; }
          X[i].set(X[i - 1].x + (hx / hn) * rh, fl, X[i - 1].z + (hz / hn) * rh);
        }
        if (c.wide) { if (COL.swing(this, X[i - 1], X[i], _ws, _wo, c.len, (i - 1) * c.len, c.wide, ri) && X[i].y < fl) X[i].y = fl; }      /* cloth with a width, on its wearer: always, whatever else the body is free of */
        else if ((this.gd || this.gdo) && c.keep) { const own = i >= (c.ownFrom === undefined ? 3 : c.ownFrom), KP = this.gd ? COL.keep : COL.keepOwn; KP(X[i], this, ri, own, true);              // and over things, not through them
          // c.fit: the joint is drawn its own length from the one before, whatever that push did: so it is put back at that length and pushed again, or what is drawn stays inside what the joint was pushed out of
          if (c.fit) for (let it = 0; it < 4; it++) { _c.subVectors(X[i], X[i - 1]); const l = _c.length(); if (l < 1e-9 || Math.abs(l - c.len) < 2e-4) break; X[i].copy(X[i - 1]).addScaledVector(_c, c.len / l); if (it < 3) KP(X[i], this, ri, own, true); } }
        _d.copy(X[i]).sub(X[i - 1]).normalize();
      }
      /* An end that is held (channels c.pinW: how firmly, 0..1; c.pinP: where): the chain hangs in a curve between its root and that point, both ends fixed and every joint its own length from the next.
         Let go (the weight falling to 0), it swings back to hanging free. */
      const pw = c.pinW ? this.num(c.pinW, t) : 0; c.pinned = pw > 0;
      if (pw > 0) { const Y = c.Y, n = c.n, nf = c.pinN ? clamp(this.num(c.pinN, t, 0, n), 2, n) : n, np = c.pinF ? Math.min(n, Math.floor(nf + 1e-6)) : Math.round(nf), fr = c.pinF && np < n ? Math.max(0, nf - np) : 0, nq = np + fr, L = c.len * nq; this.pos(c.pinP, t, _pin, 'w', 0, 0, 0, 'w');
        /* (c.pinN: which joint is the held one, if not the last: what is beyond it goes on the way it was going. c.pinF: it may be held between two joints (3.4: four tenths of the way from the third to the fourth), so a hand can run along it) */
        const d = X[0].distanceTo(_pin), sag = (d < L ? 0.4 * Math.sqrt(L * L - d * d) : 0) * (c.pinS ? this.num(c.pinS, t, 0, 1) : 1); Y[0].copy(X[0]);
        if (c.pinB) this.vec(c.pinB, t, _bow, 0, 0, 0); else _bow.set(0, 0, 0);      /* c.pinB: a way for it to bow out on its way there (world, metres at the middle): round the outside of a leg, say */
        const nv = c.pinV ? Math.round(this.num(c.pinV, t, 0, 0)) : 0;      /* c.pinV (how many, 0..2; the corners themselves are c.pinV + '1', + '2', world): it goes over an edge on its way there. The chain is laid root, corner(s), the held point: taut over them if the caller has made that as long as the chain */
        if (nv > 0) { this.pos(c.pinV + '1', t, _via1, 'w', 0, 0, 0, 'w'); if (nv > 1) this.pos(c.pinV + '2', t, _via2, 'w', 0, 0, 0, 'w'); const vb = nv > 1 ? _via2 : _via1;
          const d1 = Math.max(1e-6, X[0].distanceTo(_via1)), d2 = nv > 1 ? Math.max(1e-6, _via1.distanceTo(_via2)) : 0, d3 = Math.max(1e-6, vb.distanceTo(_pin)), tot = d1 + d2 + d3;
          for (let i = 1; i <= n; i++) { const sa = (i / nq) * tot; if (sa <= d1) Y[i].lerpVectors(X[0], _via1, sa / d1); else if (sa <= d1 + d2) Y[i].lerpVectors(_via1, _via2, (sa - d1) / d2); else Y[i].lerpVectors(vb, _pin, (sa - d1 - d2) / d3); } }
        else for (let i = 1; i <= n; i++) { const u = i / nq, q = Math.max(0, 4 * u * (1 - u)); Y[i].lerpVectors(X[0], _pin, u); Y[i].y -= sag * q; Y[i].addScaledVector(_bow, q * this.ik); }
        for (let it = 0; it < 8; it++) {
          if (fr > 1e-4) { _c.subVectors(Y[np + 1], Y[np]); if (_c.lengthSq() < 1e-12) _c.set(0, -1, 0); _c.normalize(); Y[np].copy(_pin).addScaledVector(_c, -fr * c.len); Y[np + 1].copy(_pin).addScaledVector(_c, (1 - fr) * c.len); } else Y[np].copy(_pin);
          for (let i = np - 1; i >= 1; i--) { _c.subVectors(Y[i], Y[i + 1]); if (_c.lengthSq() < 1e-12) _c.set(0, -1, 0); Y[i].copy(Y[i + 1]).addScaledVector(_c.normalize(), c.len); }
          for (let i = 1; i <= n; i++) { _c.subVectors(Y[i], Y[i - 1]); if (_c.lengthSq() < 1e-12) _c.set(0, -1, 0); Y[i].copy(Y[i - 1]).addScaledVector(_c.normalize(), c.len);
            if ((this.gd || this.gdo) && c.keep && i < n && it < 7) (this.gd ? COL.keep : COL.keepOwn)(Y[i], this, c.radAt ? c.radAt(i) : (c.rad || 0.02), i >= (c.ownFrom === undefined ? 3 : c.ownFrom), true); } }      // round its wearer on the way, not through him
        for (let i = 1; i <= n; i++) { X[i].lerp(Y[i], pw); _c.subVectors(X[i], X[i - 1]); if (_c.lengthSq() < 1e-12) _c.set(0, -1, 0); X[i].copy(X[i - 1]).addScaledVector(_c.normalize(), c.len); }
      }
      par.getWorldQuaternion(_qU); _fr.copy(c.frontV).applyQuaternion(_qU);
      for (let i = 0; i < c.n; i++) {                                                  // the first joint faces front; each one after is carried on by the smallest turn, so no joint twists against its neighbour
        _c.copy(X[i + 1]).sub(X[i]).normalize();
        if (i === 0) basisQ(_c, _fr, _qF); else _qF.copy(_q2.setFromUnitVectors(_d, _c)).multiply(_qU);
        c.bones[i].quaternion.copy(_q1.copy(_qU).invert()).multiply(_qF); _qU.copy(_qF); _d.copy(_c);
      }
    }
  }
}
const _cp = new V3(), _cq = new Q4(), _cs = new V3(), _cv = new V3();
const _pin = new V3(), _bow = new V3(), _via1 = new V3(), _via2 = new V3();
const _p2 = new V3(), _q1 = new Q4(), _q2 = new Q4(), _q3 = new Q4(), _qU = new Q4(), _qF = new Q4(), _eu = new T.Euler(), _m1 = new M4();
const _ws = new V3(), _wo = new V3();
const _a = new V3(), _b = new V3(), _c = new V3(), _s = new V3(), _tg = new V3(), _pl = new V3(), _mid = new V3(), _end = new V3(), _pp = new V3(), _fr = new V3();

function flipWinding(g) {
  if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.index.needsUpdate = true; }
  else for (const k in g.attributes) { const at = g.attributes[k], a = at.array, sz = at.itemSize; for (let i = 0; i < at.count; i += 3) for (let c = 0; c < sz; c++) { const u = (i + 1) * sz + c, v = (i + 2) * sz + c, t = a[u]; a[u] = a[v]; a[v] = t; } }
  return g;
}
// a lock of fur: rises along +Y from the origin and leans over towards +X; flat is its thickness across Z
function tuft(len, r, bend, flat = 0.7, seg = 7, n = 8) {
  const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, a = bend * u; pts.push(Math.abs(bend) < 1e-3 ? new V3(0, len * u, 0) : new V3((len / bend) * (1 - Math.cos(a)), (len / bend) * Math.sin(a), 0)); }
  return sweep(pts, (u) => { const w = Math.pow(1 - u, 0.8) * (0.75 + 0.25 * Math.min(1, u * 6)); return [r * w + 0.0003, r * flat * w + 0.0003]; }, seg, { up: new V3(1, 0, 0) });
}
// stand a shape built along +Y at pos, pointing along dir, with its +X side turned towards lean
function aimed(g, pos, dir, lean) {
  const y = dir.clone().normalize(), x = lean.clone().addScaledVector(y, -lean.dot(y)).normalize(), z = new V3().crossVectors(x, y);
  return g.applyMatrix4(new M4().makeBasis(x, y, z).setPosition(pos));
}
