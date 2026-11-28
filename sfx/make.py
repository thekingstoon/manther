#!/usr/bin/env python3
"""python3 sfx/make.py — build ../sfx-samples.html: one page of buttons for hearing (1) three synthesised replacements for the recorded yelps, beside the recordings,
alone or inside their scenes, and (2) every effect the film already synthesises. The page runs the film's own kit, output chain and hall (lifted from src/) and sfx/cry.js.
It reads the built film (../manther.html) for what plays when: every cue is called once against a recorder, so a scene here is the film's cue list, not a copy of it."""
import sys, os, re, json, asyncio, pathlib, collections, numpy as np
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parent / 'tools')); sys.path.insert(0, str(HERE)); import parts, bench as lab, brow, ana
ROOT = parts.ROOT; FILM = ROOT / 'manther.html'; OUT = ROOT / 'sfx-samples.html'
DUMP = """() => { const log = [], P = new Proxy({}, { get: (_, name) => (at, ...args) => { log.push([String(name), +(+at).toFixed(4), ...args]); } });
  for (const c of PM.FILM.cues) c[1](P, c[0]);
  return JSON.stringify({ log, dur: PM.FILM.dur, lines: PM.FILM.lines.map((l) => ({ id: l.id, t: +l.t0.toFixed(4), d: +l.d.toFixed(4), rate: l.rate, gain: l.gain === undefined ? null : l.gain, fx: l.fx || null })) }); }"""
async def film_log():
    async with async_playwright() as p:
        b = await brow.launch(p, 'webkit'); pg = await b.new_page(viewport={'width': 320, 'height': 200})
        await pg.goto('file://' + str(FILM)); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true)'); r = json.loads(await pg.evaluate(DUMP)); await b.close(); return r

# ---- the moments where the film plays a yelp. cry: (phrase in cry.js, the recorded yelp whose place it takes, arguments)
MOMENTS = [
    dict(id='fall', title='The fall', note='He drops through the branches, hits three of them, then the ground. Then Pip: “Six out of ten. You screamed again.”', t0=18.5, t1=28.45, squeeze=None,
         cry=[('fall', 'x.whoa', []), ('bump', 'x.ow1', [0]), ('bump', 'x.ow2', [1]), ('bump', 'x.ow3', [2]), ('bump', 'x.ow4', [3])]),
    dict(id='slip', title='The slip', note='Halfway up the pillar, a foot goes.', t0=285.0, t1=288.1, squeeze=None, cry=[('slip', 'x.whoa2', [])]),
    dict(id='pillar', title='Off the pillar', note='“I’m not going to fa—”. Thrown off; then the top of the pillar comes down on him; then a groan from the pit.', t0=291.2, t1=302.05, squeeze=0.45,
         cry=[('flung', 'x.aah1', []), ('under', 'x.aah2', []), ('oof', 'x.oof', [])]),
    dict(id='change', title='The change', note='The band flares and his hands stop being hands.', t0=347.96, t1=358.74, squeeze=None, cry=[('changed', 'x.aah2', [])]),
]
WAYS = ('voice', 'monkey', 'toy')
# ---- what the film already synthesises: (label, what to play). W(names, t0, t1): those effects as the film calls them between t0 and t1 · C(...): calls written out, with the film's own arguments
W = lambda names, t0, t1: ('win', (names,) if isinstance(names, str) else tuple(names), t0, t1)
C = lambda *calls: ('calls', calls)
KIT = [
    ('Moving', [('Footsteps on sand', W('step', 245.7, 248.4), 'step'), ('A hand set down', C(('pat', 0)), 'pat'), ('Scrabbling up the pillar', W('skid', 285.2, 286.9), 'skid'), ('A swing through the air', C(('whoosh', 0, 0.8)), 'whoosh'),
                ('Leaves', C(('rustle', 0, 1)), 'rustle'), ('A branch taking weight', C(('creak', 0, 1)), 'creak'), ('A vine sliding', C(('squeak', 0, 1.35, 1)), 'squeak')]),
    ('Hitting', [('Wood struck', C(('knock', 0, 1)), 'knock'), ('A body landing', C(('thud', 0, 1)), 'thud'), ('Flat against a trunk', C(('splat', 0, 1), ('rustle', 0, 1)), 'splat'), ('Something tearing', C(('rip', 0)), 'rip'),
                 ('The pillar top through the floor', W(('knock', 'creak', 'whoosh', 'slam', 'impact', 'thud'), 297.2, 298.45), 'slam'),
                 ('Soft fruit landing', C(('squish', 0, 1)), 'squish'), ('Fruit coming down a bridge', C(('tumble', 0, 2.6, 1)), 'tumble'), ('A rope parting', C(('twang', 0, 1)), 'twang')]),
    ('The band', [('Its light', C(('shimmer', 0)), 'shimmer'), ('Touched', C(('ting', 0)), 'ting'), ('Claws out', C(('shing', 0, 1.2)), 'shing'), ('The change building', W(('charge', 'shing'), 349.86, 351.66), 'charge'), ('The title hit', W(('sting', 'shing'), 31.6, 31.7), 'sting')]),
    ('Creatures', [('Birds', W('chirp', 24.0, 28.3), None), ('Crickets', W('chirp', 214.0, 218.0), None), ('Monkeys calling', W('ook', 57.0, 61.6), 'ook'), ('The troop hooting', C(('hoots', 0, 16, 1, 1.5)), 'hoots'),
                   ('The troop laughing', W('laugh', 129.0, 130.3), 'laugh'), ('The troop asleep', C(('snore', 0, 0.7)), 'snore'),
                   ('A sniff', C(('sniff', 0, 1.2)), 'sniff'), ('The burst in a sneeze', C(('sneeze', 0, 0.7)), 'sneeze'), ('A moth', C(('flutter', 0, 1.6, 0.8)), 'flutter')]),
    ('Music', [('Title music', W(('mar', 'bass', 'drum', 'shaker', 'slap', 'bell'), 32.1, 46.6), '@'), ('Oasis tune', W(('mar', 'bass'), 47.6, 56.0), '@'), ('A bell', C(('bell', 0, 587.33, 3.2, 0.07)), 'bell')]),
]
BEDS = [('Wind', 'wind', 0.5, 'under most scenes'), ('Morning air', 'air', 1.0, 'by day'), ('Night drone', 'drone', 1.0, 'by night, and for Onyx'), ('Underground', 'sub', 1.0, 'very low: small speakers will not play it')]
mmss = lambda t: '%d:%02d' % (t // 60, int(t % 60))

def main():
    film = asyncio.run(film_log()); log = film['log']; lines = film['lines']; html = FILM.read_text()
    vox = json.loads(re.search(r'window\.MANTHER_VOX = (\{.*?\});</script>', html, re.S).group(1)); count = collections.Counter(c[0] for c in log)
    # how long each cry and each kit sample sounds: rendered once, off-line, and measured
    spec = {}
    for way in WAYS:
        for m in MOMENTS:
            for ph, _, args in m['cry']: spec['%s.%s%s' % (way, ph, args[0] if args else '')] = dict(js='C.%s.%s(at%s)' % (way, ph, ''.join(', %r' % a for a in args)), dur=2.4, raw=True)
    kit = []
    for title, items in KIT:
        row = []
        for label, what, key in items:
            if what[0] == 'win': ev = [c for c in log if c[0] in what[1] and what[2] <= c[1] < what[3]]; assert ev, label; t0 = ev[0][1]; ev = [['c', round(c[1] - t0, 4), c[0], *c[2:]] for c in ev]; first = t0
            else: ev = [['c', c[1], c[0], *c[2:]] for c in what[1]]; first = next(c[1] for c in log if c[0] == ev[0][2])
            sub = 'at ' + mmss(first) if key in (None, '@') else ('×%d · first at %s' % (count[key], mmss(first)))
            row.append(dict(label=label, sub=sub, ev=ev)); spec['kit.' + label] = dict(js=''.join('K.%s(at + %r%s);' % (e[2], e[1], ''.join(', ' + json.dumps(a) for a in e[3:])) for e in ev), dur=ev[-1][1] + 6.5, raw=True)
        kit.append(dict(title=title, items=row))
    bed_code, bed_gain = parts.beds_js(); gains = {name: round(bed_gain[name] * k, 5) for _, name, k, _ in BEDS}
    for _, name, _, _ in BEDS: spec['bed.' + name] = dict(js="const b = (new Function('ac', 'master', 'noiseBuf', %s + '\\nreturn { wind, air, drone, sub };'))(ctx, dst, noiseBuf); b.%s.g.gain.value = %r;" % (json.dumps(bed_code), name, gains[name]), dur=3.0, raw=True)
    res = asyncio.run(lab.render(spec)); assert len(res) == len(spec), 'some sample failed to render'
    # on its own, a sound the film keeps far under the voices cannot be heard: how much to bring each one up (never down), without letting its peak pass 0.6
    def lift(x): lk = ana.loud(x, lab.SR); pk = float(np.abs(x).max()); return round(max(1.0, min(10 ** ((-22.0 - lk) / 20), 0.6 / max(pk, 1e-6))), 2), round(lk, 1)
    def length(x):
        i = np.nonzero(np.abs(x) > 0.012 * np.abs(x).max())[0]; assert len(i) and np.abs(x).max() > 1e-4, 'a silent sample'; return (i[-1] / lab.SR) - 0.05
    for g in kit:
        for it in g['items']: it['dur'] = round(length(res['kit.' + it['label']]) + 0.45, 2); it['up'], it['lk'] = lift(res['kit.' + it['label']])
    kit.append(dict(title='Air, under everything', items=[dict(label=label, sub=sub, bed=name, dur=4.5, up=lift(res['bed.' + name][lab.SR // 2:])[0], lk=lift(res['bed.' + name][lab.SR // 2:])[1]) for label, name, k, sub in BEDS]))
    # the moments
    moments = []; used = set()
    for m in MOMENTS:
        t0, t1 = m['t0'], m['t1']; inside = [l for l in lines if t0 <= l['t'] and l['t'] + l['d'] <= t1 + 0.05]; yelps = [l for l in inside if l['id'].startswith('x.')]; talk = [l for l in inside if not l['id'].startswith('x.')]
        assert yelps and all(any(y['id'] == a for y in yelps) for _, a, _ in m['cry']), m['id']; L = lambda l, t: ['l', round(t, 4), l['id'], l['rate'], l['gain'], l['fx']]
        anchor = {y['id']: y for y in yelps}; cry = [(ph, anchor[a], args) for ph, a, args in m['cry']]; Y = lambda ph, y, args, t: ['y', round(t, 4), ph, args, y['gain'], y['fx']]
        scene = dict(rest=[['c', round(c[1] - t0, 4), c[0], *c[2:]] for c in log if t0 <= c[1] < t1] + [L(l, l['t'] - t0) for l in talk], rec=[L(y, y['t'] - t0) for y in yelps], cry=[Y(ph, y, args, y['t'] - t0) for ph, y, args in cry], dur=round(t1 - t0 + 0.5, 2))
        # alone: the same order and spacing, with long silences between cries closed up to `squeeze`
        at = {}; t = 0.0; prev = None
        for y in yelps:
            if prev is not None: gap = y['t'] - prev['t']; t += gap if m['squeeze'] is None else min(gap, prev['d'] + m['squeeze'])
            at[id(y)] = t; prev = y
        tail = lambda y: 0.35 + (1.0 if y['fx'] == 'spirit' else 0)
        alone = dict(rec=[L(y, at[id(y)]) for y in yelps], cry=[Y(ph, y, args, at[id(y)]) for ph, y, args in cry], recDur=round(max(at[id(y)] + y['d'] + tail(y) for y in yelps), 2),
                     cryDur={w: round(max(at[id(y)] + length(res['%s.%s%s' % (w, ph, args[0] if args else '')]) + tail(y) for ph, y, args in cry), 2) for w in WAYS})
        moments.append(dict(id=m['id'], title=m['title'], note=m['note'], t0=min(y['t'] for y in yelps), alone=alone, scene=scene)); used |= {l['id'] for l in inside}
    # (times above are film times: when the film's timing changes they move with it. Six of the same recordings are played again later and are not sampled a second time here: x.aah2, x.aah1, x.oof in the run round the shrine (request 12),
    #  x.ow2 when he bites the band (request 13), x.whoa2 when he trips over his tail and x.oof when the orange finds him (request 14). Chapter 3's other recordings are not yelps and are not counted: his sneezes and laughs (x.snz*, x.hee, x.haha), the troop's "Panther!" (x.pan*))
    YELPS = {'x.whoa', 'x.no', 'x.ow1', 'x.ow2', 'x.ow3', 'x.ow4', 'x.whoa2', 'x.aah1', 'x.aah2', 'x.oof'}
    assert sum(len(m['scene']['rec']) for m in moments) == 11 and sum(1 for l in lines if l['id'] in YELPS) == 17, 'board.html says the film has seventeen yelps, eleven of them in these moments'
    data = dict(vox={i: vox[i]['a'] for i in sorted(used)}, moments=moments, kit=kit, bedCode=bed_code, bedGain=gains, kinds=len(count), calls=len(log), filmDur=film['dur'])
    page = (HERE / 'board.html').read_text(); js = parts.film_sound_js(); cry = parts.cry_js(); blob = json.dumps(data, separators=(',', ':'), ensure_ascii=False).replace('</', '<\\/')
    for mark, text in (('/*FILM*/', js), ('/*CRY*/', cry), ('/*DATA*/', blob)): assert page.count(mark) == 1 and '</script' not in text.lower(); page = page.replace(mark, text)
    OUT.write_text(page); print(OUT, len(page.encode()), 'bytes;', len(data['vox']), 'recorded lines;', len(moments), 'moments;', sum(len(g['items']) for g in kit), 'kit buttons;', len(count), 'kinds,', len(log), 'calls')
    for m in moments: print('  %-7s scene %.1fs  alone: rec %.2fs  %s' % (m['id'], m['scene']['dur'], m['alone']['recDur'], m['alone']['cryDur']), ' events', len(m['scene']['rest']), '+', len(m['scene']['rec']), '/', len(m['scene']['cry']))
    for g in kit: print('  %-22s' % g['title'], ', '.join('%s %.1fs %.0fLK x%.1f' % (it['label'], it['dur'], it['lk'], it['up']) for it in g['items']))
if __name__ == '__main__': main()
