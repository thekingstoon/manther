/* ------------------------------------------------------------------ keeping bodies out of things.
   Every place hands over what is solid in it: capsules along its branches, boxes, discs, balls, and the height of its ground. As each body is posed, its trunk is moved out of whatever it
   has been put into, its hands and feet are held at the surface instead of inside it, and its tail is laid over things rather than through them. The same goes for other bodies.
   Nothing here remembers the last frame, so the film still scrubs both ways. COL.audit measures what is left: every vertex of every body against everything. */
const COL = (() => {
  const CELL = 1.6, PAD = 0.45, _n = new V3(), _q = new V3(), _d = new V3(), _w = new V3(), _l = new V3(), _v = new V3(), _c1 = new V3(), _o1 = new V3(), _t1 = new V3(), NONE = [];
  let cur = null, rigs = NONE, frame = 0;
  const cellKey = (x, y, z) => (Math.floor(x / CELL) + 600) * 1440000 + (Math.floor(y / CELL) + 600) * 1200 + (Math.floor(z / CELL) + 600);
  const V = (a) => (a.isVector3 ? a.clone() : new V3(a[0], a[1], a[2]));
  // what is solid in one place. ground(x, z) is the height of the land there
  function place(ground) {
    const S = { list: [], grid: new Map(), ground: ground || null, decks: [], props: [] };      // props: capsules a scene moves about (a vine, a stick). Nothing is kept out of them; the audit measures bodies against them
    const add = (c, lo, hi) => {
      S.list.push(c);
      for (let x = Math.floor((lo.x - PAD) / CELL); x <= Math.floor((hi.x + PAD) / CELL); x++) for (let y = Math.floor((lo.y - PAD) / CELL); y <= Math.floor((hi.y + PAD) / CELL); y++) for (let z = Math.floor((lo.z - PAD) / CELL); z <= Math.floor((hi.z + PAD) / CELL); z++) {
        const k = (x + 600) * 1440000 + (y + 600) * 1200 + (z + 600); let a = S.grid.get(k); if (!a) S.grid.set(k, a = []); a.push(c); }
      return c;
    };
    S.cap = (a, b, ra, rb = ra, name = 'thing') => { a = V(a); b = V(b); const r = Math.max(ra, rb); return add({ k: 0, a, b, ra, rb, name }, new V3(Math.min(a.x, b.x) - r, Math.min(a.y, b.y) - r, Math.min(a.z, b.z) - r), new V3(Math.max(a.x, b.x) + r, Math.max(a.y, b.y) + r, Math.max(a.z, b.z) + r)); };
    // a run of capsules along a line of points; rad(u) is the thickness at u along it
    S.chain = (pts, rad, name, every = 2) => { const n = pts.length - 1; for (let i = 0; i < n; i += every) { const j = Math.min(n, i + every); S.cap(pts[i], pts[j], rad(i / n), rad(j / n), name); } };
    // a box turned about the vertical; deck: bodies can stand on its top
    S.box = (c, h, yaw = 0, name = 'box', deck = false) => { c = V(c); h = V(h); const r = Math.hypot(h.x, h.z), o = add({ k: 1, c, h, cs: Math.cos(yaw), sn: Math.sin(yaw), name }, new V3(c.x - r, c.y - h.y, c.z - r), new V3(c.x + r, c.y + h.y, c.z + r));
      if (deck) S.decks.push((x, z) => { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * o.cs - dz * o.sn) < h.x && Math.abs(dx * o.sn + dz * o.cs) < h.z ? c.y + h.y : -1e9; }); return o; };
    // a round slab: c is the middle of its top
    S.disc = (c, r, th, name = 'deck') => { c = V(c); S.decks.push((x, z) => (Math.hypot(x - c.x, z - c.z) < r ? c.y : -1e9)); return add({ k: 2, c, r, th, name }, new V3(c.x - r, c.y - th, c.z - r), new V3(c.x + r, c.y, c.z + r)); };
    S.prop = (name, ra, rb = ra, grip = false) => { const c = { k: 0, a: new V3(), b: new V3(), ra, rb, name, grip }; S.props.push(c); return c; };
    S.ball = (c, r, name = 'ball') => { c = V(c); return add({ k: 3, c, r, name }, new V3(c.x - r, c.y - r, c.z - r), new V3(c.x + r, c.y + r, c.z + r)); };
    return S;
  }
  // how far p is from the surface of c (negative inside); n: the way out
  function sd(c, p, n) {
    if (c.k === 0) {
      _d.subVectors(c.b, c.a); const l2 = _d.lengthSq(), t = l2 > 1e-10 ? clamp(_q.subVectors(p, c.a).dot(_d) / l2, 0, 1) : 0;
      _q.copy(c.a).addScaledVector(_d, t); n.subVectors(p, _q); const len = n.length(); if (len > 1e-7) n.multiplyScalar(1 / len); else n.set(0, 1, 0);
      return len - (c.ra + (c.rb - c.ra) * t);
    }
    if (c.k === 3) { n.subVectors(p, c.c); const len = n.length(); if (len > 1e-7) n.multiplyScalar(1 / len); else n.set(0, 1, 0); return len - c.r; }
    if (c.k === 2) {
      const dx = p.x - c.c.x, dz = p.z - c.c.z, rho = Math.hypot(dx, dz), dr = rho - c.r, my = p.y - (c.c.y - c.th / 2), dy = Math.abs(my) - c.th / 2, sy = my < 0 ? -1 : 1;
      if (dr <= 0 && dy <= 0) { if (dy > dr) n.set(0, sy, 0); else n.set(dx / (rho || 1), 0, dz / (rho || 1)); return Math.max(dr, dy); }
      const a = Math.max(dr, 0), b = Math.max(dy, 0), len = Math.hypot(a, b); n.set(a * dx / (rho || 1), b * sy, a * dz / (rho || 1)).multiplyScalar(1 / len); return len;
    }
    const dx = p.x - c.c.x, dz = p.z - c.c.z, lx = dx * c.cs - dz * c.sn, lz = dx * c.sn + dz * c.cs, ly = p.y - c.c.y;
    const qx = Math.abs(lx) - c.h.x, qy = Math.abs(ly) - c.h.y, qz = Math.abs(lz) - c.h.z, sx = lx < 0 ? -1 : 1, sy = ly < 0 ? -1 : 1, sz = lz < 0 ? -1 : 1; let d, nx = 0, ny = 0, nz = 0;
    if (qx <= 0 && qy <= 0 && qz <= 0) { d = Math.max(qx, qy, qz); if (d === qy) ny = sy; else if (d === qx) nx = sx; else nz = sz; }
    else { const a = Math.max(qx, 0), b = Math.max(qy, 0), e = Math.max(qz, 0); d = Math.hypot(a, b, e); nx = sx * a / d; ny = sy * b / d; nz = sz * e / d; }
    n.set(nx * c.cs + nz * c.sn, ny, -nx * c.sn + nz * c.cs); return d;
  }
  const out = (c, p, r) => { const d = sd(c, p, _n); if (d < r) { p.addScaledVector(_n, r - d); return true; } return false; };
  // world point w, kept r clear of the land and of everything solid here
  function clear(w, r) {
    let hit = false;
    if (cur.ground) { const g = cur.ground(w.x, w.z) + r; if (w.y < g) { w.y = g; hit = true; } }
    const cell = cur.grid.get(cellKey(w.x, w.y, w.z)); if (cell) for (let i = 0; i < cell.length; i++) if (out(cell[i], w, r)) hit = true;
    return hit;
  }
  // p (in its body's own size) held r clear of the place, of every other trunk (own: of its own trunk too), of its own legs (legs), and of whatever limbs of others have been posed this frame
  function push(p, R, r, own, legs) {
    _w.copy(p).multiplyScalar(R.k); r *= R.k; let hit = cur ? clear(_w, r) : false;
    for (let j = 0; j < rigs.length; j++) { const O = rigs[j], me = O === R; if (!me && !O.skin.visible) continue;          // nobody is kept out of a body that is not being shown
      if (!me || own) { const L = O.wcT; for (let i = 0; i < L.length; i++) if ((me || !L[i].own) && out(L[i], _w, r)) hit = true; }          // own: something worn, which only its wearer's limbs are kept out of
      if (me ? legs : O.limbsAt === frame) { const L = O.wcL; for (let i = 0; i < L.length; i++) if ((!me || L[i].leg) && out(L[i], _w, r)) hit = true; } }
    if (hit) p.copy(_w).multiplyScalar(R.ik); return hit;
  }
  // the same, but of its own body only: for what a body wears while it is somewhere the colliders do not describe (free: 2)
  function pushOwn(p, R, r, own, legs) {
    _w.copy(p).multiplyScalar(R.k); r *= R.k; let hit = false;
    if (own) { const L = R.wcT; for (let i = 0; i < L.length; i++) if (out(L[i], _w, r)) hit = true; }
    if (legs) { const L = R.wcL; for (let i = 0; i < L.length; i++) if (L[i].leg && out(L[i], _w, r)) hit = true; }
    if (hit) p.copy(_w).multiplyScalar(R.ik); return hit;
  }
  // The audit: every vertex of every body (every `stride`th), against the land, everything solid, the other bodies, and the rest of its own. Returns the deepest of each kind, in metres.
  const selfPair = (vg, cg) => { const vb = vg.replace(/[LR]$/, ''), cb = cg.replace(/[LR]$/, ''), other = vg.slice(-1) !== cg.slice(-1), trunk = cg === 'pv' || cg === 'sp' || cg === 'ch' || cg === 'head';
    if (cg === 'pack') return vb === 'h' || vb === 'f' || vb === 'a' || vg === 'tail' || vb === 's' || vb === 'ft';
    if (vb === 'h' || vb === 'f') return trunk || cb === 't' || cb === 's' || cb === 'ft' || ((cb === 'a' || cb === 'f' || cb === 'h') && other);
    if (vb === 'a') return cb === 't' || cb === 's';
    if (vb === 's' || vb === 'ft') return cg === 'sp' || cg === 'ch' || cg === 'head' || ((cb === 't' || cb === 's' || cb === 'ft') && other);
    if (vb === 't') return cg === 'ch' || cg === 'head';
    if (vg === 'tail') return cg === 'ch' || cg === 'head' || cb === 't' || cb === 's';
    if (vg === 'cloth') return trunk || cb === 't' || cb === 's';                    // the ends of a sash: against its wearer's trunk and legs
    return false; };
  /* Loose things (a fruit in a hand, a hat, a melon in the air): nothing is kept out of them here — whoever moves one is expected to put it against a body, not in it — but the audit measures every body against each.
     thing(name, obj, r, b): obj is a ball of radius r about its own origin, or, with b, a capsule from there to b in its own frame; it counts while it and everything it hangs from is visible.
     thing(name, fn): fn(emit) is asked each time, and calls emit(x, y, z, r) or emit(x, y, z, r, x2, y2, z2) for each one that is in play. o.claws: something that claws are meant to be in (a fig on a claw). */
  const TC = 0.25, things = [], shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function thing(name, a, r, b, o) { const th = typeof a === 'function' ? { name, fn: a, o: r || {} } : { name, obj: a, r, b: b ? V(b) : null, o: o || {} }; things.push(th); return th; }
  function thingsNow() {
    const L = [];
    for (const th of things) {
      if (th.fn) th.fn((x, y, z, r, x2 = x, y2 = y, z2 = z) => L.push({ k: 0, a: new V3(x, y, z), b: new V3(x2, y2, z2), ra: r, rb: r, name: th.name, o: th.o }));
      else if (shown(th.obj)) { th.obj.updateWorldMatrix(true, false); const a = new V3().setFromMatrixPosition(th.obj.matrixWorld), sc = th.obj.matrixWorld.getMaxScaleOnAxis(); if (sc > 0.01) L.push({ k: 0, a, b: th.b ? th.b.clone().applyMatrix4(th.obj.matrixWorld) : a, ra: th.r * sc, rb: th.r * sc, name: th.name, o: th.o }); }
    }
    return L;
  }
  /* outOf(p, r): a loose ball (radius r, at world point p) is moved out of whatever body it is in: for fruit that lies where somebody is (a heap he is under; one on the sand where he stands).
     Trunk and limbs as their capsules; hands, feet and the tail as a few balls each. Returns true if it had to move. */
  const _ob = new V3(), _oc = new V3(), _od = new V3(), EXTRA = []; for (const x of ['L', 'R']) EXTRA.push(['hand' + x, 0, -0.06, 0, 0.07], ['hand' + x, -0.06, -0.13, 0, 0.065], ['hand' + x, 0.06, -0.13, 0, 0.065], ['hand' + x, 0, -0.165, 0, 0.06], ['foot' + x, 0.05, -0.03, 0, 0.07], ['foot' + x, 0.13, -0.035, -0.045, 0.06], ['foot' + x, 0.13, -0.035, 0.045, 0.06], ['foot' + x, 0.2, -0.035, -0.03, 0.05], ['foot' + x, 0.2, -0.035, 0.03, 0.05]);      /* (big enough for spread fingers and a thumb: with balls the width of the palm, a fruit could sit on a fingertip) */
  function outOf(p, r) {
    let moved = false;
    for (const R of rigs) { if (!R.skin.visible) continue; const rp = R.root.position; if (Math.hypot(p.x - rp.x * R.k, p.y - (rp.y + 0.3) * R.k, p.z - rp.z * R.k) > 2.4 * R.k + r) continue;
      const depth = () => { let deep = 0;                                            /* how far in it is (below 0), and which way is out (_q) */
        for (const L of [R.wcT, R.wcL]) { const mg = (L === R.wcT ? 0.055 : 0.025) * R.k; for (let j = 0; j < L.length; j++) { const d = sd(L[j], p, _n) - r - mg; if (d < deep) { deep = d; _q.copy(_n); } } }      /* (off the capsules: the skin stands outside them, by up to 6 cm on a big body's chest, muzzle and toes) */
        const ball = (b, x, y, z, rb) => { if (!b) return; _ob.set(x, y, z).applyMatrix4(b.matrixWorld).multiplyScalar(R.k); const dd = p.distanceTo(_ob), d = dd - (rb + 0.02) * R.k - r; if (d < deep && dd > 1e-5) { deep = d; _q.subVectors(p, _ob).multiplyScalar(1 / dd); } };
        for (const e of EXTRA) ball(R.b[e[0]], e[1], e[2], e[3], e[4]); for (let j = 1; j < 12; j++) ball(R.b['tail' + j], 0, 0, 0, 0.034 - 0.0016 * j);
        return deep; };
      let i = 0, d = 0; for (; i < 5; i++) { d = depth(); if (d > -1e-4) break; p.addScaledVector(_q, 0.002 - d); moved = true; }
      if (i === 5 && depth() < -0.004) {                                              /* between two parts of him with no room there (a hand near his chest): out from the middle of him and upwards, until it is clear */
        R.wp('chest', _oc); _od.subVectors(p, _oc); _od.y = Math.max(_od.y, 0.3 * _od.length() + 0.01); _od.normalize();
        for (let j = 0; j < 24 && depth() < -1e-4; j++) p.addScaledVector(_od, 0.02); } }
    return moved;
  }
  /* Something wide that is worn (a length of a cape, a loincloth), hung on a chain: the stretch from joint A to joint B is swung about the line the cloth hangs from (S) towards straight out from
     the body (O), just far enough for none of it to be in its wearer: three places along it and five across (hw(s): half its width at s along the chain, below 0 where there is no cloth any more).
     A, B: in the body's own size; S, O: directions in the world, square to each other; s0: how far along the chain A is; len: from A to B; r: how clear. B is moved; true if it had to be.
     It is swung and not pushed: so it keeps its length and stays flat, and every joint after it hangs on from where it has been put. */
  const _s1 = new V3(), _s2 = new V3(), _s3 = new V3(), _sp = new V3(), _sn = new V3(), _near = [];
  function swing(R, A, B, S, O, len, s0, hw, r) {
    const k = R.k; _s1.subVectors(B, A); const ls = _s1.dot(S); _s1.addScaledVector(S, -ls); const L2 = _s1.length(); if (L2 < 1e-5) return false; _s1.multiplyScalar(1 / L2);
    const cA = clamp(_s1.dot(O), -1, 1), top = Math.acos(cA); if (top < 2e-3) return false;
    _s2.copy(O).addScaledVector(_s1, -cA); const l2 = _s2.length(); if (l2 < 1e-4) { _s2.set(0, -1, 0).addScaledVector(_s1, _s1.y).addScaledVector(S, S.y); _s2.normalize(); } else _s2.multiplyScalar(1 / l2);
    let wmax = -1; for (let f = 1; f <= 3; f++) wmax = Math.max(wmax, hw(s0 + len * f / 3)); if (wmax < 0) return false;      /* nothing is drawn on this stretch */
    _near.length = 0; const reach = (len + wmax + r) * k;
    for (const L of [R.wcT, R.wcL]) for (let j = 0; j < L.length; j++) { const c = L[j], mx = (c.a.x + c.b.x) / 2 - A.x * k, my = (c.a.y + c.b.y) / 2 - A.y * k, mz = (c.a.z + c.b.z) / 2 - A.z * k, br = c.a.distanceTo(c.b) / 2 + Math.max(c.ra, c.rb) + reach; if (mx * mx + my * my + mz * mz < br * br) _near.push(c); }
    if (!_near.length) return false;
    let rho = 1; const deep = (phi) => { const cs = Math.cos(phi), sn = Math.sin(phi); let worst = 0;      /* how far in the deepest of its fifteen places is, swung that far (and rho: how far that place is from A) */
      for (let f = 1; f <= 3; f++) { const u = f / 3, h = hw(s0 + len * u); if (h < 0) continue;
        _s3.copy(_s1).multiplyScalar(cs).addScaledVector(_s2, sn).multiplyScalar(L2).addScaledVector(S, ls).multiplyScalar(u).add(A);
        for (let j = -2; j <= 2; j++) { _sp.copy(_s3).addScaledVector(S, h * j / 2).multiplyScalar(k); for (let q = 0; q < _near.length; q++) { const d = r * k - sd(_near[q], _sp, _sn); if (d > worst) { worst = d; rho = L2 * u * k; } } } }
      return worst; };
    let w = deep(0); if (w < 2e-4) return false;
    let lo = 0, hi = -1, phi = 0;
    for (let it = 0; it < 26 && phi < top; it++) { phi = Math.min(top, phi + Math.max(w / rho, 0.012) * (1 + 0.2 * it)); w = deep(phi); if (w < 2e-4) { hi = phi; break; } lo = phi; }      /* (the step: at least what the deepest place needs, were it going straight out; a little more each time, for where it is sliding along something) */
    if (hi < 0) hi = top; else for (let it = 0; it < 6; it++) { const mid = (lo + hi) / 2; if (deep(mid) < 2e-4) hi = mid; else lo = mid; }      /* and then the least that clears, to a fraction of a millimetre: it must not flicker as he breathes */
    B.copy(_s1).multiplyScalar(Math.cos(hi)).addScaledVector(_s2, Math.sin(hi)).multiplyScalar(L2).addScaledVector(S, ls).add(A);
    return true;
  }
  function audit(stride = 2, tol = 0.02, only) {                                      // only: 'things' — against the loose things alone (quick: for whole chapters)
    const res = []; if (!cur) return res; const TH = thingsNow(), thOnly = only === 'things';
    for (const R of rigs) {
      if (!R.skin.visible) continue;
      const rp = R.root.position, near = TH.filter((c) => { const dx = (c.a.x + c.b.x) / 2 - rp.x * R.k, dy = (c.a.y + c.b.y) / 2 - (rp.y + 0.3) * R.k, dz = (c.a.z + c.b.z) / 2 - rp.z * R.k; return Math.hypot(dx, dy, dz) < 2.4 * R.k + c.ra + c.a.distanceTo(c.b) / 2; });
      if (thOnly && !near.length) continue;
      let tg = null; if (near.length > 6) { tg = new Map();      /* many loose things (a heap of fruit): sorted into small cells, so that a vertex is only measured against the few that could hold it */
        for (const c of near) { const r = c.ra, x0 = Math.floor((Math.min(c.a.x, c.b.x) - r) / TC), x1 = Math.floor((Math.max(c.a.x, c.b.x) + r) / TC), y0 = Math.floor((Math.min(c.a.y, c.b.y) - r) / TC), y1 = Math.floor((Math.max(c.a.y, c.b.y) + r) / TC), z0 = Math.floor((Math.min(c.a.z, c.b.z) - r) / TC), z1 = Math.floor((Math.max(c.a.z, c.b.z) + r) / TC);
          for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const k = (x + 4000) * 64000000 + (y + 4000) * 8000 + (z + 4000); let l = tg.get(k); if (!l) tg.set(k, l = []); l.push(c); } } }
      const worst = {}, note = (key, d, p) => { if (d > tol && (!worst[key] || d > worst[key][0])) worst[key] = [+d.toFixed(3), +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]; };
      for (const m of R.meshes) { if (!m.visible || m.material.userData.noAudit) continue;
        const g = m.geometry, n = g.attributes.position.count, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
        for (let i = 0; i < n; i += stride) {
          let b = si.getX(i), w = sw.getX(i); if (sw.getY(i) > w) { b = si.getY(i); w = sw.getY(i); }
          const grp = R.grp[b];
          m.getVertexPosition(i, _v).multiplyScalar(R.k);
          const NL = tg ? tg.get((Math.floor(_v.x / TC) + 4000) * 64000000 + (Math.floor(_v.y / TC) + 4000) * 8000 + (Math.floor(_v.z / TC) + 4000)) || NONE : near;
          for (let j = 0; j < NL.length; j++) { const c = NL[j]; if (c.o.claws && grp[0] === 'h' && grp.length === 2) continue; note(grp + ' > ' + c.name, -sd(c, _v, _n), _v); }
          if (thOnly) continue;
          if (cur.ground) note(grp + ' > ground', cur.ground(_v.x, _v.z) - _v.y, _v);
          const cell = cur.grid.get(cellKey(_v.x, _v.y, _v.z)); if (cell) for (let j = 0; j < cell.length; j++) note(grp + ' > ' + cell[j].name, -sd(cell[j], _v, _n), _v);
          for (const c of cur.props) if (c.ra > 0 && !(c.grip && grp[0] === 'h' && grp.length === 2)) note(grp + ' > ' + c.name, -sd(c, _v, _n), _v);      // (a hand that grips it is meant to be round it)
          for (const O of rigs) if (O.skin.visible) for (const L of [O.wcT, O.wcL]) for (let j = 0; j < L.length; j++) { const c = L[j]; if (O === R ? !selfPair(grp, c.g) : c.own) continue; note(grp + ' > ' + (O === R ? 'own ' : O.name + "'s ") + c.g, -sd(c, _v, _n), _v); }
        } }
      for (const k in worst) res.push([R.name, k].concat(worst[k]));
    }
    return res.sort((a, b) => b[2] - a[2]);
  }
  return {
    place, sd, audit, thing, thingsNow, shown, outOf, swing,
    use(S, list) { cur = S || null; rigs = list || NONE; },                           // the place and the bodies in force
    // the height of whatever a body at (x, y, z) has under it: the land, or a deck
    under(x, y, z) { if (!cur) return 0; let h = cur.ground ? cur.ground(x, z) : -1e9; for (const f of cur.decks) { const t = f(x, z); if (t > h && t <= y + 0.3) h = t; } return h > -1e8 ? h : 0; },
    // a hand, a foot, or a joint of a tail (p, in the body's own size): held r clear of everything
    keep(p, R, r, own, legs) { if (push(p, R, r, own, legs)) push(p, R, r, own, legs); },
    keepOwn(p, R, r, own, legs) { if (pushOwn(p, R, r, own, legs)) pushOwn(p, R, r, own, legs); },      /* out of its own body only (free: 2) */
    /* A limb of two bones, already posed: S (which stays), M, E, and a tip carried `tip` beyond E (the hand beyond the wrist). The joints, the middle of each bone and the tip are each moved out of
       whatever they are in, and then the bones are given their lengths back; a few rounds of that. arm: it is also kept out of its own trunk and legs. Returns true if anything had to move. */
    relax(R, S, M, E, a, b, r0, rm, re, tip, arm) {
      let any = false;
      for (let it = 0; it < 4; it++) { let hit = false;
        if (push(E, R, re, arm, arm)) hit = true;
        if (tip > 0) { _t1.subVectors(E, M).normalize(); _c1.copy(E).addScaledVector(_t1, tip); _o1.copy(_c1); if (push(_c1, R, re * 0.85, arm, arm)) { E.addScaledVector(_c1.sub(_o1), b / (b + tip)); hit = true; } }
        if (push(M, R, rm, false, arm)) hit = true;
        _c1.lerpVectors(M, E, 0.5); _o1.copy(_c1); if (push(_c1, R, (rm + re) * 0.5, arm, arm)) { _c1.sub(_o1); M.add(_c1); E.add(_c1); hit = true; }
        _c1.lerpVectors(S, M, 0.5); _o1.copy(_c1); if (push(_c1, R, (r0 + rm) * 0.5, false, arm)) { M.addScaledVector(_c1.sub(_o1), 2); hit = true; }
        if (!hit) break; any = true;
        _t1.subVectors(M, S).normalize(); M.copy(S).addScaledVector(_t1, a); _t1.subVectors(E, M).normalize(); E.copy(M).addScaledVector(_t1, b);
      }
      return any;
    },
    push, tick() { frame++; }, frame: () => frame,
    // the trunk: if the pose has put it into something, the whole body is moved out by the least that clears it
    settle(R) {
      const D = R.dS.set(0, 0, 0); if (!cur) return; let any = false;
      for (let it = 0; it < 3; it++) { let moved = false;
        for (const pr of R.probes) {
          _l.set(pr[1], pr[2], pr[3]).applyMatrix4(R.b[pr[0]].matrixWorld).add(D).multiplyScalar(R.k); _w.copy(_l);
          if (clear(_w, pr[4] * R.k)) { _w.sub(_l); if (_w.lengthSq() > 1e-10) { D.addScaledVector(_w, R.ik); moved = any = true; } }
        }
        if (!moved) break; }
      if (any) { const m = D.length(), cap = 0.45 * R.ik; if (m > cap) D.multiplyScalar(cap / m); R.root.position.add(D); R.root.updateMatrixWorld(true); }
    },
  };
})();
