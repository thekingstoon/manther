"""cloth.py who t0 t1 [step] [min cm] [page.html] — is a body inside what it wears? For every step, every corner of the cloth AS DRAWN (the skinned mesh, not the chain down its middle)
is tested against the body AS DRAWN (every other skinned mesh of that body): straight lines along x, y and z from the corner; if the first surface met is one seen from its inside, the corner is in the body.
Prints, a step, the deepest corners: which length of cloth (the chain joint it hangs from), inside which part of the body, how deep (cm). CLOTH=... picks the cloth meshes (default: R.mats.capeM).
who: grim (the giant) or imp (small Grimhorn). Only steps where the body is shown are counted. SUB=n: for a cloth of few triangles, points all over each (n to a side) and not only its corners. H=metres: the grid (0.04; smaller for a small body). SUM=1: only the summary (each pair: the deepest and when).
(A step lists its six deepest pairs, so the summary's step counts are of those.)"""
import sys, asyncio, pathlib, json, os
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
a = sys.argv[1:]; page = next((x for x in a if x.endswith('.html')), '/tmp/mn/m.html'); a = [x for x in a if not x.endswith('.html')]
who = a[0]; t0, t1 = float(a[1]), float(a[2]); step = float(a[3]) if len(a) > 3 else 0.2; tol = (float(a[4]) if len(a) > 4 else 0.5) / 100
CL = os.environ.get('CLOTH', 'm.material === R.mats.capeM')
JS = r"""([who, t0, t1, step, tol, clothTest, dump, sub, cellH]) => { const dumped = []; const T = THREE, R = PM.cast[who], isCloth = new Function('m', 'R', 'return ' + clothTest), cl = R.meshes.filter((m) => isCloth(m, R)), body = R.meshes.filter((m) => !isCloth(m, R));
  const mt = new T.Matrix4(), v = new T.Vector3(), BM = new Float32Array(R.skel.bones.length * 16), out = [], shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const skin = (m) => { const g = m.geometry, P = g.attributes.position.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, n = P.length / 3, bones = m.skeleton.bones, inv = m.skeleton.boneInverses, W = new Float32Array(n * 3);
    for (let j = 0; j < bones.length; j++) { mt.multiplyMatrices(bones[j].matrixWorld, inv[j]); mt.toArray(BM, j * 16); } const e = mt.multiplyMatrices(m.matrixWorld, m.bindMatrixInverse).elements;
    for (let i = 0; i < n; i++) { const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; let X = 0, Y = 0, Z = 0;
      for (let k = 0; k < 4; k++) { const w = SW[4 * i + k]; if (!w) continue; const o = SI[4 * i + k] * 16; X += w * (BM[o] * x + BM[o + 4] * y + BM[o + 8] * z + BM[o + 12]); Y += w * (BM[o + 1] * x + BM[o + 5] * y + BM[o + 9] * z + BM[o + 13]); Z += w * (BM[o + 2] * x + BM[o + 6] * y + BM[o + 10] * z + BM[o + 14]); }
      W[3 * i] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; W[3 * i + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; W[3 * i + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]; } return W; };
  const boneOf = (m, i) => { const SI = m.geometry.attributes.skinIndex.array, SW = m.geometry.attributes.skinWeight.array; let b = 0, w = -1; for (let k = 0; k < 4; k++) if (SW[4 * i + k] > w) { w = SW[4 * i + k]; b = SI[4 * i + k]; } return m.skeleton.bones[b].name || ('#' + b); };
  let nSteps = 0, check = null; const H = cellH;
  for (let t = t0; t <= t1 + 1e-6; t += step) { PM.time(t); PM.pose(); if (!shown(R.skin) || !cl.every(shown)) continue; R.root.updateMatrixWorld(true); nSteps++;
    let CW = cl.map(skin); const BW = body.map((m) => shown(m) ? skin(m) : null);
    if (sub > 1) CW = CW.map((W, ci) => { const I = cl[ci].geometry.index ? cl[ci].geometry.index.array : null, nI = I ? I.length : W.length / 3, out = [];      /* a coarse cloth: points all over each triangle, not only its corners */
      for (let k = 0; k < nI; k += 3) { const a = (I ? I[k] : k) * 3, b = (I ? I[k + 1] : k + 1) * 3, c = (I ? I[k + 2] : k + 2) * 3; for (let i = 0; i <= sub; i++) for (let j = 0; j <= sub - i; j++) { const u = i / sub, v = j / sub, w = 1 - u - v; out.push(W[a] * w + W[b] * u + W[c] * v, W[a + 1] * w + W[b + 1] * u + W[c + 1] * v, W[a + 2] * w + W[b + 2] * u + W[c + 2] * v); } }
      return new Float32Array(out); });
    if (!check && sub <= 1) { cl[0].getVertexPosition(7, v); v.applyMatrix4(cl[0].matrixWorld); check = Math.hypot(v.x - CW[0][21], v.y - CW[0][22], v.z - CW[0][23]); }      // (the tool's skinning against three's own)
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const W of CW) for (let i = 0; i < W.length; i++) { const a = i % 3; if (W[i] < lo[a]) lo[a] = W[i]; if (W[i] > hi[a]) hi[a] = W[i]; } for (let a = 0; a < 3; a++) { lo[a] -= 0.02; hi[a] += 0.02; }
    const tris = [];      /* the body's triangles near the cloth: [mesh, i0, i1, i2] */
    body.forEach((m, bi) => { const W = BW[bi]; if (!W) return; const I = m.geometry.index ? m.geometry.index.array : null, nI = I ? I.length : W.length / 3; for (let k = 0; k < nI; k += 3) { const p = (I ? I[k] : k) * 3, q = (I ? I[k + 1] : k + 1) * 3, r = (I ? I[k + 2] : k + 2) * 3; let ok = true;
      for (let a = 0; a < 3 && ok; a++) { const mn = Math.min(W[p + a], W[q + a], W[r + a]), mx = Math.max(W[p + a], W[q + a], W[r + a]); if (mx < lo[a] - 0.6 || mn > hi[a] + 0.6) ok = false; } if (ok) tris.push(bi, p, q, r); } });
    const grids = [0, 1, 2].map((a) => { const u = (a + 1) % 3, w = (a + 2) % 3, nu = Math.ceil((hi[u] - lo[u]) / H) + 1, nw = Math.ceil((hi[w] - lo[w]) / H) + 1, cells = new Array(nu * nw);
      for (let k = 0; k < tris.length; k += 4) { const W = BW[tris[k]], p = tris[k + 1], q = tris[k + 2], r = tris[k + 3];
        const u0 = Math.max(0, Math.floor((Math.min(W[p + u], W[q + u], W[r + u]) - lo[u]) / H)), u1 = Math.min(nu - 1, Math.floor((Math.max(W[p + u], W[q + u], W[r + u]) - lo[u]) / H));
        const w0 = Math.max(0, Math.floor((Math.min(W[p + w], W[q + w], W[r + w]) - lo[w]) / H)), w1 = Math.min(nw - 1, Math.floor((Math.max(W[p + w], W[q + w], W[r + w]) - lo[w]) / H));
        for (let iu = u0; iu <= u1; iu++) for (let iw = w0; iw <= w1; iw++) { const c = iu * nw + iw; (cells[c] || (cells[c] = [])).push(k); } }
      return { u, w, nu, nw, cells }; });
    const bad = [];
    cl.forEach((m, ci) => { const W = CW[ci], n = W.length / 3; for (let i = 0; i < n; i++) { let nIn = 0, depth = 1e9, where = -1, wm = 0;
      for (let a = 0; a < 3; a++) { const G = grids[a], pu = W[3 * i + G.u], pw = W[3 * i + G.w], pa = W[3 * i + a], cell = G.cells[Math.floor((pu - lo[G.u]) / H) * G.nw + Math.floor((pw - lo[G.w]) / H)]; if (!cell) continue;
        let up = 1e9, upS = 0, upK = 0, dn = 1e9, dnS = 0, dnK = 0;
        for (const k of cell) { const B = BW[tris[k]], p = tris[k + 1], q = tris[k + 2], r = tris[k + 3], ax = B[p + G.u], ay = B[p + G.w], bx = B[q + G.u], by = B[q + G.w], cx = B[r + G.u], cy = B[r + G.w];
          const ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-12) continue; const l1 = ((bx - pu) * (cy - pw) - (by - pw) * (cx - pu)) / ar, l2 = ((cx - pu) * (ay - pw) - (cy - pw) * (ax - pu)) / ar, l3 = 1 - l1 - l2;
          if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue; const c = l1 * B[p + a] + l2 * B[q + a] + l3 * B[r + a], d = c - pa;
          if (d >= 0 && d < up) { up = d; upS = ar; upK = k; } if (d < 0 && -d < dn) { dn = -d; dnS = ar; dnK = k; } }
        if (up < 1e8 && upS > 0) { nIn++; if (up < depth) { depth = up; where = upK; } } if (dn < 1e8 && dnS < 0) { nIn++; if (dn < depth) { depth = dn; where = dnK; } } }
      if (nIn >= 3 && depth > tol) { bad.push([sub > 1 ? 'cloth' : boneOf(m, i), boneOf(body[tris[where]], tris[where + 1] / 3), +(depth * 100).toFixed(1), nIn]); if (dump && dumped.length < 400) dumped.push([+t.toFixed(2), sub > 1 ? 'cloth' : boneOf(m, i), boneOf(body[tris[where]], tris[where + 1] / 3), +(depth * 100).toFixed(1), nIn, +W[3 * i].toFixed(3), +W[3 * i + 1].toFixed(3), +W[3 * i + 2].toFixed(3)]); } } });
    if (bad.length) { const by = {}; for (const b of bad) { const key = b[0] + ' in ' + b[1]; if (!by[key] || by[key][0] < b[2]) by[key] = [b[2], (by[key] ? by[key][1] : 0) + 1]; else by[key][1]++; }
      out.push([+t.toFixed(2), bad.length, Object.entries(by).sort((p, q) => q[1][0] - p[1][0]).slice(0, 6).map(([k, x]) => k + ' ' + x[0] + ' (' + x[1] + ')')]); } }
  return { out, nSteps, check, dumped, cloth: cl.map((m) => m.geometry.attributes.position.count), body: body.map((m) => m.geometry.attributes.position.count) }; }"""
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, 'webkit'); pg = await b.new_page(viewport={'width': 320, 'height': 180})
        await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true); PM.quality(0)')
        r = await pg.evaluate(JS, [who, t0, t1, step, tol, CL, bool(os.environ.get('DUMP')), int(os.environ.get('SUB', '1')), float(os.environ.get('H', '0.04'))])
        for d in r['dumped']: print('   ', d)
        worst = {}
        for t, n, bad in r['out']:
            if not os.environ.get('SUM'): print('%8.2f  %3d corners  ' % (t, n) + ';  '.join(bad))
            for x in bad:
                k, d = x.rsplit(' ', 2)[0], float(x.rsplit(' ', 2)[1]); w = worst.setdefault(k, [0, 0, 0]); w[2] += 1
                if d > w[0]: w[0], w[1] = d, t
        for k, (d, t, n) in sorted(worst.items(), key=lambda q: -q[1][0]): print('   %-26s deepest %5.1f cm at %8.2f   in %d steps' % (k, d, t, n))
        print(len(r['out']), 'steps with cloth in the body, of', r['nSteps'], 'with', who, 'shown; cloth corners', r['cloth'], 'body corners', r['body'], 'skinning check %.1e' % (r['check'] or 0)); await b.close()
asyncio.run(main())
