"""pose.py [t0 t1 step] [engine] [page.html] [all] — the pose audit: joints asked to do what a body cannot, and limbs that jump.
At every step it reads each shown body's bones and notes:
   elbow / knee folded shut      the two bones of a limb within 30 degrees of lying along each other
   wrist bent                    the hand more than 75 degrees off the line of the forearm
   arm back                      the upper arm reaching further behind the shoulder than a shoulder allows: hanging, more than 62 degrees behind straight down (and well behind: 0.57 of its length);
                                 raised, more than 0.4 of its length behind ("up and back")
   arm through chest             the upper arm pointing across the body without being in front of it
   arm twisted                   the forearm turned about the upper arm past what the shoulder can do (0 = forwards, + = across the belly, - = outwards)
                                 (only for an upper arm that is not raised much above the level of the shoulder: higher than that the measure has no meaning — hands on the head, or hanging
                                 from a branch, read as -95 to -130 — and it used to fill the list with them)
   knee backwards, legs crossed, head turned too far
   jumps                         an elbow or knee swinging round, or a hand or foot moving, faster than a body moves (not counted across a cut)
Prints, per sequence and body, the worst of each kind, when, and for how long. `all` also prints a table of how much of the time each kind lasts."""
import sys, asyncio, pathlib, json, collections
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
a = sys.argv[1:]; page = next((x for x in a if x.endswith('.html')), '/tmp/mn/m.html'); nums = [float(x) for x in a if x.replace('.', '', 1).isdigit()]; eng = next((x for x in a if x in ('webkit', 'chromium', 'firefox')), 'webkit')
JS = r"""([t0, t1, step]) => {
  const V = THREE.Vector3, out = [], prev = {}, DEG = 180 / Math.PI;
  const pos = (R, n) => new V().setFromMatrixPosition(R.b[n].matrixWorld), ax = (R, n, i) => new V().setFromMatrixColumn(R.b[n].matrixWorld, i).normalize();
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.clone().normalize().dot(b.clone().normalize()))));
  const loc = (d, X, Y, Z, s) => new V(d.dot(X), d.dot(Y), d.dot(Z) * s);
  const pole = (S, M, E) => { const id = E.clone().sub(S).normalize(), p = M.clone().sub(S); p.addScaledVector(id, -p.dot(id)); return p.length() > 1e-5 ? p.normalize() : null; };
  for (let t = t0; t <= t1 + 1e-9; t += step) {
    PM.time(t); PM.pose(); const sq = PM.state().seq, tl = t - PM.FILM.seqs.find((s) => s.id === sq).t0;
    for (const n in PM.cast) { const R = PM.cast[n]; if (!R.skin.visible) { delete prev[n]; continue; }
      const f = [], note = (kind, v) => f.push([kind, +v.toFixed(1)]), cur = { sq, tl, j: {} }, P = prev[n] && prev[n].sq === sq ? prev[n] : null;
      const cut = P && (R.cuts || []).some((c) => c > P.tl + 1e-6 && c <= tl + 1e-6);
      const cx = ax(R, 'chest', 0), cy = ax(R, 'chest', 1), cz = ax(R, 'chest', 2), px = ax(R, 'pelvis', 0), py = ax(R, 'pelvis', 1), pz = ax(R, 'pelvis', 2), cp = pos(R, 'chest'), pp = pos(R, 'pelvis');
      for (const s of [-1, 1]) { const x = s > 0 ? 'R' : 'L', S = pos(R, 'arm' + x), E = pos(R, 'fore' + x), W = pos(R, 'hand' + x), hd = ax(R, 'hand' + x, 1).negate();
        const fl = ang(E.clone().sub(S), W.clone().sub(E)), wb = ang(W.clone().sub(E), hd);
        if (fl > 150 / DEG) note('elbow' + x + ' folded shut (deg)', fl * DEG); if (wb > 75 / DEG) note('wrist' + x + ' bent (deg)', wb * DEG);
        const u = loc(E.clone().sub(S).normalize(), cx, cy, cz, s), fo = loc(W.clone().sub(E).normalize(), cx, cy, cz, s);
        if (u.y <= 0) { const ex = Math.atan2(-u.x, -u.y) * DEG; if (ex > 62 && -u.x > 0.57) note('arm' + x + ' back (deg behind straight down)', ex); } else if (u.x < -0.4) note('arm' + x + ' up and back (deg)', Math.asin(-u.x) * DEG);
        if (u.z < -0.5 && u.x < 0.45) note('arm' + x + ' through chest (deg across)', Math.asin(-u.z) * DEG);
        if (fl > 0.4 && u.y < 0.3) { const q = new THREE.Quaternion().setFromUnitVectors(new V(0, -1, 0), u), fw = new V(1, 0, 0).applyQuaternion(q), md = new V(0, 0, -1).applyQuaternion(q), fp = fo.clone().addScaledVector(u, -fo.dot(u)).normalize();
          const tw = Math.atan2(fp.dot(md), fp.dot(fw)) * DEG; if (tw > 125 || tw < -85) note('arm' + x + ' twisted (deg)', tw); }
        const pl = fl > 0.35 ? pole(S, E, W) : null, wl = loc(W.clone().sub(cp), cx, cy, cz, 1).multiplyScalar(R.k); cur.j['e' + x] = pl && loc(pl, cx, cy, cz, 1); cur.j['w' + x] = wl; cur.j['h' + x] = loc(hd, cx, cy, cz, 1);
        if (P && !cut) { const a0 = P.j['e' + x], a1 = cur.j['e' + x]; if (a0 && a1) { const r = ang(a0, a1) / step; if (r > 14) note('elbow' + x + ' swings round (rad/s)', r); }
          const v = wl.distanceTo(P.j['w' + x]) / step / R.k; if (v > 9) note('hand' + x + ' jumps (body lengths/s)', v);
          const hr = ang(P.j['h' + x], cur.j['h' + x]) / step; if (hr > 22) note('hand' + x + ' flips (rad/s)', hr); }
        const H = pos(R, 'thigh' + x), K = pos(R, 'shin' + x), A = pos(R, 'foot' + x), kf = ang(K.clone().sub(H), A.clone().sub(K));
        if (kf > 155 / DEG) note('knee' + x + ' folded shut (deg)', kf * DEG);
        const kp = kf > 0.5 ? pole(H, K, A) : null; if (kp && kp.dot(px) < -0.3) note('knee' + x + ' backwards', -kp.dot(px) * 90);
        cur.j['k' + x] = kp && loc(kp, px, py, pz, 1); cur.j['a' + x] = loc(A.clone().sub(pp), px, py, pz, 1).multiplyScalar(R.k);
        if (P && !cut) { const a0 = P.j['k' + x], a1 = cur.j['k' + x]; if (a0 && a1) { const r = ang(a0, a1) / step; if (r > 12) note('knee' + x + ' swings round (rad/s)', r); } }
      }
      if (cur.j.aL.z - cur.j.aR.z > 0.06 * R.k) note('legs crossed (cm)', (cur.j.aL.z - cur.j.aR.z) * 100);
      const hx = loc(ax(R, 'head', 0), cx, cy, cz, 1), yw = Math.atan2(hx.z, hx.x) * DEG, pt = Math.asin(Math.max(-1, Math.min(1, hx.y))) * DEG;
      if (Math.abs(yw) > 78) note('head turned (deg)', yw); if (Math.abs(pt) > 58) note('head tipped (deg)', pt);
      const rp = new V().copy(R.root.position).multiplyScalar(R.k); cur.rp = rp; if (P && !cut) { const v = rp.distanceTo(P.rp) / step; if (v > 14) note('body jumps (m/s)', v); }
      prev[n] = cur; if (f.length) out.push([+t.toFixed(3), sq, n, f]);
    } }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, eng); pg = await b.new_page(viewport={'width': 320, 'height': 180}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true); PM.quality(4)')
        dur = await pg.evaluate('PM.DUR'); t0 = nums[0] if nums else 0; t1 = nums[1] if len(nums) > 1 else dur; step = nums[2] if len(nums) > 2 else 1 / 30
        res = []; t = t0
        while t < t1 - 1e-9:                                                       # in stretches, so that a long run cannot time the page out
            te = min(t1, t + 20); res += await pg.evaluate(JS, [t, te, step]); t = te
        agg = collections.OrderedDict(); tot = collections.Counter()
        for t, seq, who, fl in res:
            for kind, v in fl:
                k = (seq, who, kind); e = agg.get(k)
                if not e: agg[k] = [v, t, 1, t, t]
                else:
                    e[2] += 1; e[4] = t
                    if abs(v) > abs(e[0]): e[0] = v; e[1] = t
                tot[kind.replace('L ', ' ').replace('R ', ' ')] += 1
        n = int(round((t1 - t0) / step)) + 1
        print('%d steps of %.4f s from %.2f to %.2f: %d kinds of trouble, %d body-steps in all' % (n, step, t0, t1, len(agg), sum(e[2] for e in agg.values())))
        for (seq, who, kind), (v, t, c, ta, tb) in sorted(agg.items(), key=lambda kv: (-kv[1][2])):
            print('  %-6s %-6s %-44s worst %7.1f at %7.2f s   %5.2f s in all (%.2f-%.2f)' % (seq, who, kind, v, t, c * step, ta, tb))
        if 'all' in a:
            print('by kind, seconds:'); [print('  %-44s %7.2f' % (k, c * step)) for k, c in tot.most_common()]
        [print('  log', l[:300]) for l in logs[-6:]]
        await b.close()
asyncio.run(main())
