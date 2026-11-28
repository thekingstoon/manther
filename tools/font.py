#!/usr/bin/env python3
"""font.py — the two typefaces the studio card and the credits are set in, as outlines the page can build letters from.

  python3 tools/font.py            writes src/22-type.js from vendor/fonts/*.ttf

The page loads no font files: it is one self-contained file, and its letters are meshes. So this reads each glyph's outline out of the font, flattens the curves to
short straight pieces (0.0012 em off the curve at most), sorts the contours into solids and the holes in them (solids from the bottom up, so an i's stem comes before its dot), and writes them as numbers, with the advance widths and the
pair kerning (asked of HarfBuzz, pair by pair, so that it is what a browser would set). Needs: pip3 install fonttools uharfbuzz.

Both fonts are under the SIL Open Font License 1.1 (vendor/fonts/OFL-*.txt); the notices are written into the generated file, as the licence asks.
"""
import json, math, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
import uharfbuzz as hb

ROOT = pathlib.Path(__file__).resolve().parent.parent; FD = ROOT / 'vendor' / 'fonts'
FONTS = [('titan', 'TitanOne-Regular.ttf', 'OFL-TitanOne.txt'), ('pop', 'Poppins-SemiBold.ttf', 'OFL-Poppins.txt')]
CHARS = [chr(c) for c in range(32, 127)] + ['\u00a9', '\u00b7', '\u2013', '\u2019', '\u00e9']
TOL = 0.0012

def flatten(pen_value, upm):
    """contours as lists of (x, y) in em, closed (the first point is not repeated)"""
    out = []; cur = []; p0 = None
    def quad(a, b, c):
        dev = math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]) / 4 / upm; n = max(1, min(24, math.ceil(math.sqrt(dev / TOL))))
        for i in range(1, n + 1):
            t = i / n; cur.append(((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]))
    def cubic(a, b, c, d):
        dev = max(math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]), math.hypot(b[0] - 2 * c[0] + d[0], b[1] - 2 * c[1] + d[1])) * 0.75 / upm; n = max(1, min(32, math.ceil(math.sqrt(dev / TOL))))
        for i in range(1, n + 1):
            t = i / n; u = 1 - t; cur.append((u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]))
    for op, args in pen_value:
        if op == 'moveTo': cur = [args[0]]
        elif op == 'lineTo': cur.append(args[0])
        elif op == 'qCurveTo':
            if args[-1] is None:      # a contour with no on-curve point: begin half way between the last and the first off-curve points
                pts = list(args[:-1]); start = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2); cur = [start]; args = tuple(pts) + (start,)
            for b, c in decomposeQuadraticSegment(args): quad(cur[-1], b, c)
        elif op == 'curveTo': cubic(cur[-1], *args)
        elif op in ('closePath', 'endPath'):
            if len(cur) > 1 and math.hypot(cur[0][0] - cur[-1][0], cur[0][1] - cur[-1][1]) < 1e-6: cur.pop()
            # drop points that repeat or lie on the straight line between their neighbours
            c2 = []
            for p in cur:
                if not c2 or math.hypot(p[0] - c2[-1][0], p[1] - c2[-1][1]) > 0.4: c2.append(p)
            if len(c2) >= 3: out.append([(x / upm, y / upm) for x, y in c2])
            cur = []
    return out

def area(c): return 0.5 * sum(c[i][0] * c[(i + 1) % len(c)][1] - c[(i + 1) % len(c)][0] * c[i][1] for i in range(len(c)))
def inside(p, c):
    x, y = p; r = False
    for i in range(len(c)):
        a, b = c[i], c[(i + 1) % len(c)]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: r = not r
    return r

def solids(conts):
    """[[outer, hole, …], …]: a contour inside an even number of others is a solid; inside an odd number, a hole in the smallest solid round it. Solids run anticlockwise, holes clockwise."""
    depth = [sum(1 for j, d in enumerate(conts) if j != i and inside(c[0], d)) for i, c in enumerate(conts)]
    res = []; idx = {}
    for i, c in enumerate(conts):
        if depth[i] % 2 == 0: idx[i] = len(res); res.append([c if area(c) > 0 else c[::-1]])
    for i, c in enumerate(conts):
        if depth[i] % 2 == 1:
            best = min((j for j in idx if depth[j] == depth[i] - 1 and inside(c[0], conts[j])), key=lambda j: abs(area(conts[j])))
            res[idx[best]].append(c if area(c) < 0 else c[::-1])
    res.sort(key=lambda sd: min(p[1] for p in sd[0]))      # from the bottom up: [0] of an i or a j is its stem, in any font
    return res

def one(name, file, lic):
    path = FD / file; f = TTFont(str(path)); upm = f['head'].unitsPerEm; gs = f.getGlyphSet(); cmap = f.getBestCmap(); G = {}
    for ch in CHARS:
        if ord(ch) not in cmap: continue
        g = cmap[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen)
        G[ch] = [round(gs[g].width / upm, 4), [[[round(v, 4) for p in c for v in p] for c in s] for s in solids(flatten(pen.value, upm))]]
    # kerning, as HarfBuzz sets each pair
    face = hb.Face(path.read_bytes()); font = hb.Font(face); K = {}
    def adv(text):
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf, {'kern': True, 'liga': False}); return [p.x_advance for p in buf.glyph_positions]
    solo = {ch: adv(ch)[0] for ch in G}
    for a in G:
        for b in G:
            r = adv(a + b)
            if len(r) == 2 and r[0] != solo[a]: K[a + b] = round((r[0] - solo[a]) / upm, 4)
    os2 = f['OS/2']; nm = f['name']
    meta = {'name': nm.getDebugName(1), 'cap': round(os2.sCapHeight / upm, 4), 'xh': round(os2.sxHeight / upm, 4), 'asc': round(f['hhea'].ascent / upm, 4), 'desc': round(f['hhea'].descent / upm, 4)}
    pts = sum(len(c) // 2 for g in G.values() for s in g[1] for c in s)
    print('%s: %s, %d glyphs, %d points, %d kerning pairs' % (name, meta['name'], len(G), pts, len(K)), file=sys.stderr)
    return dict(meta, g=G, k=K), (FD / lic).read_text().strip(), nm.getDebugName(0)

def main():
    data = {}; notes = []
    for name, file, lic in FONTS:
        d, text, copy = one(name, file, lic); data[name] = d; notes.append((d['name'], copy, text))
    head = ['/* ------------------------------------------------------------------ type: the outlines of two typefaces, for letters built as meshes (69-studio.js). GENERATED by tools/font.py from vendor/fonts: do not edit.',
            '   Per font: cap, xh, asc, desc (in em); g: { character: [advance, [[solid, hole, …], …]] }, every contour a flat list x0, y0, x1, y1, … in em, solids anticlockwise and holes clockwise; k: { pair: kerning }.', '']
    for nm, copy, text in notes: head += ['   ' + nm + '. ' + copy, '']
    head += ['   Both are licensed under the SIL Open Font License, Version 1.1, which follows (the same text for both; each font\'s own copy is in vendor/fonts).', '']
    lic = notes[0][2]; body = lic[lic.index('-----------------------------------------------------------'):] if '-----' in lic else lic
    head += ['   ' + l for l in body.replace('*/', '* /').split('\n')] + ['*/']
    js = '\n'.join(head) + '\nconst TYPE = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=True) + ';\n'
    out = ROOT / 'src' / '22-type.js'; out.write_text(js); print('%s %d bytes' % (out, len(js)), file=sys.stderr)

if __name__ == '__main__': main()
