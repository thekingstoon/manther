"""bench.py spec.json [sheet.png] — render sounds off-line in a browser with the film's kit (K), its output chain and the cries (C), then measure each one.
   spec: {"name": {"js": "C.voice.flung(at)", "dur": 1.6}, ...}; add "raw": true to leave out the output chain. WAVs go to /tmp/mn/sfx/.
   env ENGINE=webkit|chromium, TAG=0 to skip the tagger."""
import sys, os, json, asyncio, base64, pathlib, numpy as np, soundfile as sf
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import parts, ana
SR = 48000; OUT = pathlib.Path('/tmp/mn/sfx'); OUT.mkdir(parents=True, exist_ok=True)
PAGE = """<!doctype html><meta charset=utf-8><script>
%s
%s
async function render(js, dur, sr, raw) {
  const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(sr * dur), sr), dst = raw ? ctx.destination : chain(ctx), K = kit(ctx, () => dst), C = cryKit(ctx, () => dst);
  (new Function('K', 'C', 'at', 'ctx', 'dst', js))(K, C, 0.05, ctx, dst);
  const b = await ctx.startRendering(), d = b.getChannelData(0), i16 = new Int16Array(d.length); let clip = 0; for (let i = 0; i < d.length; i++) { if (Math.abs(d[i]) > 1) clip++; i16[i] = Math.max(-1, Math.min(1, d[i])) * 32767; }
  let s = ''; const u = new Uint8Array(i16.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return [btoa(s), clip];
}
</script>"""
async def render(spec, engine='webkit'):
    """{name: samples}"""
    page = OUT / '_lab.html'; page.write_text(PAGE % (parts.film_sound_js(), parts.cry_js())); res = {}
    async with async_playwright() as p:
        b = await (p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']) if engine == 'chromium' else p.webkit.launch()); pg = await b.new_page(); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + str(page))
        for name, o in spec.items():
            try: r, clip = await pg.evaluate('([js, dur, sr, raw]) => render(js, dur, sr, raw)', [o['js'], o.get('dur', 2.0), SR, bool(o.get('raw'))])
            except Exception as e: print('FAILED', name, str(e)[:300]); continue
            x = np.frombuffer(base64.b64decode(r), dtype='<i2').astype(np.float64) / 32767; res[name] = x; sf.write(OUT / (name + '.wav'), x, SR)
            if clip: print('  CLIPPED', name, clip, 'samples')
        for l in logs[-8:]: print('  log', l[:300])
        await b.close()
    return res
def measure(name, x, tag=True):
    t, f, s = ana.f0(x, SR, 120, 2600); v = f[f > 0]; L = ana.levels(x, SR); act = np.abs(x) > 0.02 * max(1e-9, np.abs(x).max()); i = np.nonzero(act)[0]; d = (i[-1] - i[0]) / SR if len(i) else 0
    line = '%-18s peak %.2f rms %.3f len %.2f  f0 %4.0f (%4.0f-%4.0f) v%3d%%  cent %4.0f' % (name, L['peak'], L['rms'], d, np.median(v) if len(v) else 0, v.min() if len(v) else 0, v.max() if len(v) else 0, 100 * len(v) / max(1, len(f)), ana.centroid(x, SR))
    if tag:
        import tag as T
        line += '  | ' + '  '.join('%s %.2f' % q for q in T.top(x, SR, 5))
        w = os.environ.get('WATCH')
        if w: r = np.sqrt((x ** 2).mean()) + 1e-9; m = T.scores(x * (0.1 / r), SR).max(axis=0); line += '\n      ' + '  '.join('%s %.2f' % (n, m[T.NAMES.index(n)]) for n in w.split(';'))
    return line
def sheet(res, path, cols=4, w=330, h=170):
    from PIL import Image, ImageDraw
    names = list(res); rows = (len(names) + cols - 1) // cols; im = Image.new('RGB', (cols * w, rows * (h + 16)), (20, 20, 24)); d = ImageDraw.Draw(im)
    for k, n in enumerate(names):
        x0 = (k % cols) * w; y0 = (k // cols) * (h + 16); im.paste(ana.spec_img(res[n], SR, w - 4, h, fmax=7000), (x0 + 2, y0 + 15)); d.text((x0 + 4, y0 + 2), '%s  (0-7 kHz, %.2fs)' % (n, len(res[n]) / SR), fill=(230, 230, 230))
    im.save(path)
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1])); res = asyncio.run(render(spec, os.environ.get('ENGINE', 'webkit')))
    for n, x in res.items(): print(measure(n, x, os.environ.get('TAG', '1') != '0'))
    if len(sys.argv) > 2: sheet(res, sys.argv[2])
