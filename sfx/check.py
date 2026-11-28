"""check.py [engine] [live|offline|both] — the sample page, without ears.
   offline: every button laid on an off-line context by the page's own code, then measured (level, clipping, whether the stated length covers the sound, what a tagger hears).
   live: every button clicked in a real page: the context must run, sound must reach the output, nothing may be logged. WAVs of the off-line pass go to /tmp/mn/sfx/board/.
   The level switch is measured off-line (each kit button rendered raised and at the film's level) and pressed live."""
import sys, os, json, asyncio, base64, pathlib, numpy as np, soundfile as sf
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE)); import ana
PAGE = HERE.parent / 'sfx-samples.html'; OUT = pathlib.Path('/tmp/mn/sfx/board'); OUT.mkdir(parents=True, exist_ok=True); SR = 48000
eng = sys.argv[1] if len(sys.argv) > 1 else 'webkit'; what = sys.argv[2] if len(sys.argv) > 2 else 'both'
async def offline(p, mode, idx, level='up'):
    """render some buttons in a browser of their own: WebKit keeps every off-line context alive until the process ends, and falls over after a few dozen"""
    b = await (p.chromium.launch() if eng == 'chromium' else p.webkit.launch()); pg = await b.new_page(); await pg.goto('file://' + str(PAGE)); await pg.evaluate('(m) => BOARDAPI.setMode(m)', mode); await pg.evaluate('(l) => BOARDAPI.setLevel(l)', level); out = []
    for i in idx:
        r, over = await pg.evaluate('([i, sr]) => BOARDAPI.offline(i, sr)', [i, SR]); out.append((np.frombuffer(base64.b64decode(r), dtype='<i2').astype(np.float64) / 32767, over))
    await b.close(); return out
async def main():
    async with async_playwright() as p:
        b = await (p.chromium.launch() if eng == 'chromium' else p.webkit.launch()); pg = await b.new_page(viewport={'width': 1000, 'height': 900}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + str(PAGE)); btns = await pg.evaluate('BOARDAPI.buttons()'); print(eng, len(btns), 'buttons'); bad = 0
        if what in ('offline', 'both'):
            import tag as T
            raised = {}
            for mode in ('alone', 'scene'):
                await pg.evaluate('(m) => BOARDAPI.setMode(m)', mode); btns = await pg.evaluate('BOARDAPI.buttons()'); todo = [q for q in btns if mode == 'alone' or q['kind'] == 'cry']
                for k in range(0, len(todo), 5):
                    part = todo[k:k + 5]; got = await offline(p, mode, [q['i'] for q in part])
                    for q, (x, over) in zip(part, got):
                        name = ('%02d-%s-%s' % (q['i'], mode, q['say'])).replace(' ', '_').replace('/', '-')[:60]; sf.write(OUT / (name + '.wav'), x, SR)
                        i = np.nonzero(np.abs(x) > max(0.003, 0.02 * np.abs(x).max()))[0]; end = (i[-1] / SR - 0.05) if len(i) else -1; pk = np.abs(x).max(); flag = ''
                        if pk < 0.02: flag += ' SILENT'
                        if over: flag += ' CLIPS(%d)' % over
                        if end > q['dur'] + 0.05: flag += ' CUT(sound runs to %.2f)' % end
                        if not q['bed'] and end < q['dur'] - 2.2: flag += ' LONG(sound ends %.2f)' % end
                        if mode == 'alone': raised[q['i']] = x
                        bad += bool(flag); tags = '  '.join('%s %.2f' % t for t in T.top(x, SR, 4)) if (mode == 'alone' and q['kind'] == 'cry') else ''
                        print('  %-5s %-46s len %5.2f ends %5.2f peak %.2f %6.1f LK%s  %s' % (mode, q['say'][:46], q['dur'], end, pk, ana.loud(x, SR), flag, tags))
            # the level switch, measured: the same buttons rendered at the film's own level. No lift: the same samples. A lift: lower, by about that much (the output chain squeezes, so not exactly)
            await pg.evaluate("BOARDAPI.setMode('alone')"); btns = await pg.evaluate('BOARDAPI.buttons()'); kitb = [q for q in btns if q['kind'] != 'cry']; wrong = []; faint = []; rms = lambda v: float(np.sqrt(np.mean(v * v)))
            for k in range(0, len(kitb), 5):
                part = kitb[k:k + 5]; got = await offline(p, 'alone', [q['i'] for q in part], 'film')
                for q, (x, over) in zip(part, got):
                    u = raised[q['i']]; n_ = min(len(x), len(u)); r = rms(u[:n_]) / max(rms(x[:n_]), 1e-9); up = q['up']
                    if np.abs(x).max() < 0.02: faint.append(q['say'])
                    if over: wrong.append((q['say'], 'clips at film level', over))
                    if up <= 1.001 and abs(r - 1) > 0.01: wrong.append((q['say'], 'no lift, yet raised/film = %.3f' % r))
                    if up > 1.001 and not (min(up, 1.15) * 0.9 < r <= up * 1.05): wrong.append((q['say'], 'lift x%.1f, yet raised/film = %.2f' % (up, r)))
            print('  level switch, measured: %d kit buttons at both levels; %d wrong %s' % (len(kitb), len(wrong), wrong[:6])); print('    next to silent alone at the film\'s level (why the switch exists): %d — %s' % (len(faint), ', '.join(faint))); bad += len(wrong)
        if what in ('live', 'both'):
            await pg.evaluate("BOARDAPI.setMode('alone')"); n = len(btns); quiet = []
            for mode in ('alone', 'scene'):
                await pg.evaluate('(m) => BOARDAPI.setMode(m)', mode)
                for k in range(n):
                    if mode == 'scene' and btns[k]['kind'] != 'cry': continue
                    await pg.locator('.pb').nth(k).click(); pk = 0.0; on = 0; said = False; st = ''
                    for _ in range(12):
                        await pg.wait_for_timeout(40); r = await pg.evaluate("[BOARDAPI.peak(), BOARDAPI.state(), document.querySelectorAll('.pb.on').length, document.querySelector('#what').textContent]")
                        pk = max(pk, r[0]); st = r[1]; on = max(on, r[2]); said = said or r[3].startswith('Playing')
                    if pk < 0.01 or st != 'running' or on != 1 or not said: quiet.append((mode, k, btns[k]['say'], round(pk, 3), st, on, said))
                    await pg.evaluate("document.querySelector('#stop').click()")                                        # not a locator click: the sound may end, and the button go dead, on the way to it
                    await pg.wait_for_timeout(30)
            # the level switch, by its own button: it must show what is chosen, and every kit button must still start at the film's level (levels are measured in the off-line pass, not from glances at the output)
            for level in ('film', 'up'):
                await pg.locator('.seg button[data-level="%s"]' % level).click(); pressed = await pg.evaluate("[...document.querySelectorAll('.seg button[data-level]')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.level).join()")
                if pressed != level: quiet.append(('level switch shows', pressed, 'wanted', level))
                if level == 'up': break
                for k in range(n):
                    if btns[k]['kind'] == 'cry': continue
                    await pg.locator('.pb').nth(k).click(); on = 0; st = ''
                    for _ in range(4):
                        await pg.wait_for_timeout(40); r = await pg.evaluate("[document.querySelectorAll('.pb.on').length, BOARDAPI.state()]"); on = max(on, r[0]); st = r[1]
                    if on != 1 or st != 'running': quiet.append((level, k, btns[k]['say'], 'did not start'))
                    await pg.evaluate("document.querySelector('#stop').click()"); await pg.wait_for_timeout(30)
            idle = await pg.evaluate("[document.querySelectorAll('.pb.on').length, document.querySelector('#what').textContent, document.querySelector('#stop').disabled]")
            print('  live: clicked every button in both modes;', len(quiet), 'gave no sound', quiet[:8], '; after stop:', idle); bad += len(quiet)
        print('  console:', len(logs), logs[:6]); print('  problems:', bad + len(logs))
        await b.close()
asyncio.run(main())
