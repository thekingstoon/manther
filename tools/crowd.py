"""crowd.py a,b,c,... t0 t1 [step] [min cm] [page.html] — who is in whom? through.py for every pair of the named bodies, both ways, in one pass: each step is posed once and each body skinned once, and a pair is only
tested while the two are within reach of each other (REACH x the sum of their sizes between their hips; 1.3). ALWAYS=a,b: bodies tested against everybody however far (default grim: the armour's helm lies 2 m from its hips). ONLY=a,b: only pairs with one of those in them. One line for each pair that has anything: how many steps, and its deepest (TOP=n) part-in-part, how deep, when,
in how many steps. The test is through.py's (every corner AS DRAWN of the one against the other AS DRAWN). Runs in pieces of CH steps (2) with a breath between them, and takes a fresh browser every EVERY pieces (30) or when the page's process passes MB megabytes (1400): this machine has 2 GB, and one page is 0.9 of them.
Example: tools/crowd.py manny,nana,brak,pip,t1,t2,t3,t4,t5,t6 1131.4 1177.2 0.25 1.5"""
import sys, os, asyncio, pathlib
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
a = sys.argv[1:]; page = next((x for x in a if x.endswith('.html')), '/tmp/mn/m.html'); a = [x for x in a if not x.endswith('.html')]
names = a[0].split(','); t0, t1 = float(a[1]), float(a[2]); step = float(a[3]) if len(a) > 3 else 0.25; tol = (float(a[4]) if len(a) > 4 else 1.5) / 100
JS = r"""([names, t0, t1, step, tol, H, reach, always, only]) => { const far = names.map((n) => always.includes(n)); const T = THREE, mt = new T.Matrix4(), Rs = names.map((n) => PM.cast[n]), shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const skin = (m) => { const g = m.geometry, P = g.attributes.position.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, n = P.length / 3, bones = m.skeleton.bones, inv = m.skeleton.boneInverses, W = new Float32Array(n * 3), BM = new Float32Array(bones.length * 16);
    for (let j = 0; j < bones.length; j++) { mt.multiplyMatrices(bones[j].matrixWorld, inv[j]); mt.toArray(BM, j * 16); } const e = mt.multiplyMatrices(m.matrixWorld, m.bindMatrixInverse).elements;
    for (let i = 0; i < n; i++) { const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; let X = 0, Y = 0, Z = 0;
      for (let k = 0; k < 4; k++) { const w = SW[4 * i + k]; if (!w) continue; const o = SI[4 * i + k] * 16; X += w * (BM[o] * x + BM[o + 4] * y + BM[o + 8] * z + BM[o + 12]); Y += w * (BM[o + 1] * x + BM[o + 5] * y + BM[o + 9] * z + BM[o + 13]); Z += w * (BM[o + 2] * x + BM[o + 6] * y + BM[o + 10] * z + BM[o + 14]); }
      W[3 * i] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; W[3 * i + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; W[3 * i + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]; } return W; };
  const boneOf = (m, i) => { const SI = m.geometry.attributes.skinIndex.array, SW = m.geometry.attributes.skinWeight.array; let b = 0, w = -1; for (let k = 0; k < 4; k++) if (SW[4 * i + k] > w) { w = SW[4 * i + k]; b = SI[4 * i + k]; } return (m.skeleton.bones[b].name || ('#' + b)).replace(/^(cw|ch)([LR])(\d)$/, 'claw$2$3'); };
  const MS = Rs.map((R) => R.meshes.filter((m) => m.geometry.attributes.skinIndex)), pv = Rs.map(() => new T.Vector3()), res = {}, tested = {};
  /* the corners of `cl` (meshes, world corners CW) that are inside `body` (meshes, world corners BW): [bone of the corner, bone it is in, cm] */
  const pair = (body, BW, cl, CW) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const W of CW) if (W) for (let i = 0; i < W.length; i++) { const a = i % 3; if (W[i] < lo[a]) lo[a] = W[i]; if (W[i] > hi[a]) hi[a] = W[i]; } for (let a = 0; a < 3; a++) { lo[a] -= 0.02; hi[a] += 0.02; }
    const tris = []; body.forEach((m, bi) => { const W = BW[bi]; if (!W) return; const I = m.geometry.index ? m.geometry.index.array : null, nI = I ? I.length : W.length / 3; for (let k = 0; k < nI; k += 3) { const p = (I ? I[k] : k) * 3, q = (I ? I[k + 1] : k + 1) * 3, r = (I ? I[k + 2] : k + 2) * 3; let ok = true;
        for (let a = 0; a < 3 && ok; a++) { const mn = Math.min(W[p + a], W[q + a], W[r + a]), mx = Math.max(W[p + a], W[q + a], W[r + a]); if (mx < lo[a] - 0.6 || mn > hi[a] + 0.6) ok = false; } if (ok) tris.push(bi, p, q, r); } });
    if (!tris.length) return [];
    const grids = [0, 1, 2].map((a) => { const u = (a + 1) % 3, w = (a + 2) % 3, nu = Math.ceil((hi[u] - lo[u]) / H) + 1, nw = Math.ceil((hi[w] - lo[w]) / H) + 1, cells = new Array(nu * nw);
      for (let k = 0; k < tris.length; k += 4) { const W = BW[tris[k]], p = tris[k + 1], q = tris[k + 2], r = tris[k + 3];
        const u0 = Math.max(0, Math.floor((Math.min(W[p + u], W[q + u], W[r + u]) - lo[u]) / H)), u1 = Math.min(nu - 1, Math.floor((Math.max(W[p + u], W[q + u], W[r + u]) - lo[u]) / H));
        const w0 = Math.max(0, Math.floor((Math.min(W[p + w], W[q + w], W[r + w]) - lo[w]) / H)), w1 = Math.min(nw - 1, Math.floor((Math.max(W[p + w], W[q + w], W[r + w]) - lo[w]) / H));
        for (let iu = u0; iu <= u1; iu++) for (let iw = w0; iw <= w1; iw++) { const c = iu * nw + iw; (cells[c] || (cells[c] = [])).push(k); } }
      return { u, w, nu, nw, cells }; });
    const bad = [];
    cl.forEach((m, ci) => { const W = CW[ci]; if (!W) return; const n = W.length / 3; for (let i = 0; i < n; i++) { let nIn = 0, depth = 1e9, where = -1;
      for (let a = 0; a < 3; a++) { const G = grids[a], pu = W[3 * i + G.u], pw = W[3 * i + G.w], pa = W[3 * i + a], cell = G.cells[Math.floor((pu - lo[G.u]) / H) * G.nw + Math.floor((pw - lo[G.w]) / H)]; if (!cell) continue;
        let up = 1e9, upS = 0, upK = 0, dn = 1e9, dnS = 0, dnK = 0;
        for (const k of cell) { const B = BW[tris[k]], p = tris[k + 1], q = tris[k + 2], r = tris[k + 3], ax = B[p + G.u], ay = B[p + G.w], bx = B[q + G.u], by = B[q + G.w], cx = B[r + G.u], cy = B[r + G.w];
          const ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-12) continue; const l1 = ((bx - pu) * (cy - pw) - (by - pw) * (cx - pu)) / ar, l2 = ((cx - pu) * (ay - pw) - (cy - pw) * (ax - pu)) / ar, l3 = 1 - l1 - l2;
          if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue; const c = l1 * B[p + a] + l2 * B[q + a] + l3 * B[r + a], d = c - pa;
          if (d >= 0 && d < up) { up = d; upS = ar; upK = k; } if (d < 0 && -d < dn) { dn = -d; dnS = ar; dnK = k; } }
        if (up < 1e8 && upS > 0) { nIn++; if (up < depth) { depth = up; where = upK; } } if (dn < 1e8 && dnS < 0) { nIn++; if (dn < depth) { depth = dn; where = dnK; } } }
      if (nIn >= 3 && depth > tol) bad.push([boneOf(m, i), boneOf(body[tris[where]], tris[where + 1] / 3), +(depth * 100).toFixed(1)]); } });
    return bad; };
  for (let t = t0; t <= t1 + 1e-6; t += step) { PM.time(t); PM.pose(); const vis = Rs.map((R) => shown(R.skin)); Rs.forEach((R, i) => { if (vis[i]) { R.root.updateMatrixWorld(true); R.wp('pelvis', pv[i]); } });
    const WS = Rs.map(() => null), getW = (i) => WS[i] || (WS[i] = MS[i].map((m) => (shown(m) ? skin(m) : null)));
    for (let a = 0; a < Rs.length; a++) for (let b = 0; b < Rs.length; b++) { if (a === b || !vis[a] || !vis[b]) continue; if (only.length && !only.includes(names[a]) && !only.includes(names[b])) continue; const key = names[b] + ' in ' + names[a]; tested[key] = (tested[key] || 0) + 1;
      if (!far[a] && !far[b] && pv[a].distanceTo(pv[b]) > reach * (Rs[a].k + Rs[b].k)) continue; const bad = pair(MS[a], getW(a), MS[b], getW(b)); if (!bad.length) continue;
      const by = {}; for (const x of bad) { const k = x[0] + ' in ' + x[1]; if (!by[k] || by[k] < x[2]) by[k] = x[2]; } (res[key] || (res[key] = [])).push([+t.toFixed(2), by]); } }
  return { res, tested }; }"""
def web_mb():
    tot = 0
    for d in pathlib.Path('/proc').iterdir():
        if not d.name.isdigit(): continue
        try:
            if b'WPEWebProcess' in (d / 'cmdline').read_bytes(): tot += int((d / 'statm').read_text().split()[1]) * 4096
        except Exception: pass
    return tot / 1e6
async def main():
    async with async_playwright() as p:
        async def fresh():      # a browser of its own, a page, the film loaded and halted
            b = await brow.launch(p, 'webkit'); pg = await b.new_page(viewport={'width': 320, 'height': 180})
            await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true); PM.quality(0)'); return b, pg
        b, pg = await fresh()
        if os.environ.get('LOG'): print('  .. loaded, page %d MB' % web_mb(), flush=True)
        res, tested = {}, {}; n_all = int(round((t1 - t0) / step)) + 1; CH = int(os.environ.get('CH', '2')); every = int(os.environ.get('EVERY', '30')); done = 0
        for i0 in range(0, n_all, CH):
            q = await pg.evaluate(JS, [names, t0 + i0 * step, t0 + (min(i0 + CH, n_all) - 1) * step, step, tol, float(os.environ.get('H', '0.01')), float(os.environ.get('REACH', '1.3')), [x for x in os.environ.get('ALWAYS', 'grim').split(',') if x], [x for x in os.environ.get('ONLY', '').split(',') if x]])
            for k, v in q['res'].items(): res.setdefault(k, []).extend(v)
            for k, v in q['tested'].items(): tested[k] = tested.get(k, 0) + v
            done += 1
            if os.environ.get('LOG'): print('  .. to %.2f, page %d MB' % (t0 + (min(i0 + CH, n_all) - 1) * step, web_mb()), flush=True)
            if (done % every == 0 or web_mb() > int(os.environ.get('MB', '1400'))) and i0 + CH < n_all:      # the old browser goes before the new one comes: two pages at once do not fit in 2 GB
                await b.close(); await asyncio.sleep(0.5); b, pg = await fresh()
            await asyncio.sleep(float(os.environ.get('NAP', '0.15')))      # (a breath between pieces: the page collects its garbage then; without it the process grows 25 MB a step until the machine thrashes)
        top = int(os.environ.get('TOP', '2'))
        for k in sorted(res, key=lambda k: -max(max(by.values()) for _, by in res[k])):
            worst = {}
            for t, by in res[k]:
                for kk, d in by.items():
                    w = worst.setdefault(kk, [0, 0, 0]); w[2] += 1
                    if d > w[0]: w[0], w[1] = d, t
            ts = [t for t, _ in res[k]]
            print('%-14s %3d of %3d steps (%.2f to %.2f)  ' % (k, len(res[k]), tested.get(k, 0), min(ts), max(ts)) + ';  '.join('%s %.1f cm at %.2f (%d)' % (kk, d, t, n) for kk, (d, t, n) in sorted(worst.items(), key=lambda q: -q[1][0])[:top]), flush=True)
        print(len(res), 'pairs with anything, of', len(tested)); await b.close()
asyncio.run(main())
