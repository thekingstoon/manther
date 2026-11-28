"""snd.py [engine] [page] [t0 t1] — render the sound track off-line (cues + recorded lines, through the output chain) and print levels.
Whole film: saves /tmp/mn/mix.wav (with voices) and /tmp/mn/cues.wav (without), levels per second. Each pass gets its own browser: two whole-film renders in one page ran out of memory once the film passed ten minutes.
With t0 t1: only what starts in that stretch of the film (about a second of work), saved as /tmp/mn/win.wav and /tmp/mn/wincues.wav, levels per tenth of a second.
Beds (wind, drone, air) are set from the clock while the film runs and are not in this render."""
import sys, asyncio, pathlib, json, base64, struct, numpy as np, soundfile as sf
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
eng = sys.argv[1] if len(sys.argv) > 1 else 'webkit'; page = sys.argv[2] if len(sys.argv) > 2 else '/tmp/mn/m.html'
win = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else None
JS = """async ([v, t0, t1]) => { const b = await (t1 > t0 ? PM.SND.offline(24000, true, v, t0, t1) : PM.SND.offline(24000, true, v)), d = b.getChannelData(0), i16 = new Int16Array(d.length); for (let i = 0; i < d.length; i++) i16[i] = Math.max(-1, Math.min(1, d[i])) * 32767;
    let s = ''; const u = new Uint8Array(i16.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }"""
async def one(p, voices, last):
    b = await brow.launch(p, eng); pg = await b.new_page(viewport={'width': 320, 'height': 200}); logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
    await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true)')
    r = await pg.evaluate(JS, [voices, win[0] if win else 0, win[1] if win else 0])
    x = np.frombuffer(base64.b64decode(r), dtype='<i2').astype(np.float32) / 32767
    name = '/tmp/mn/' + (('win' if voices else 'wincues') if win else ('mix' if voices else 'cues')) + '.wav'; sf.write(name, x, 24000)
    st = 2400 if win else 24000; n = len(x) // st; pk = [float(np.abs(x[i * st:(i + 1) * st]).max()) for i in range(n)]; rms = [float(np.sqrt((x[i * st:(i + 1) * st] ** 2).mean())) for i in range(n)]
    print(name, 'peak %.3f' % float(np.abs(x).max()), 'at %.2f' % ((win[0] if win else 0) + float(np.abs(x).argmax()) / 24000), 'len %.1fs' % (len(x) / 24000))
    print('  peak/%s:' % ('0.1s' if win else 's'), ' '.join('%2d' % round(v * 99) for v in pk))
    print('  rms/%s :' % ('0.1s' if win else 's'), ' '.join('%2d' % round(v * 99) for v in rms))
    if last and not win:
        print('lines', await pg.evaluate("JSON.stringify(PM.FILM.lines.map(l => [l.id, +l.t0.toFixed(2), +l.d.toFixed(2)]))"))
        print('seqs', await pg.evaluate("JSON.stringify(PM.FILM.seqs.map(s => [s.id, +s.t0.toFixed(2), +s.t1.toFixed(2)]))"))
    [print('  log', l[:300]) for l in logs[-6:]]
    await b.close()
async def main():
    async with async_playwright() as p:
        await one(p, True, False); await one(p, False, True)
asyncio.run(main())
