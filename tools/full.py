"""full.py [engine] — press play and let the whole film run in real time. Reports how long it took, what the sound engine did, any console output, and NaN / black frames sampled along the way."""
import sys, asyncio, pathlib, json, time
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
eng = sys.argv[1] if len(sys.argv) > 1 else 'webkit'; page = sys.argv[2] if len(sys.argv) > 2 else '/tmp/mn/m.html'
LIMIT = float(sys.argv[3]) if len(sys.argv) > 3 else 900      # seconds of wall clock before giving up: longer than the film
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, eng); pg = await b.new_page(viewport={'width': 640, 'height': 360}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.quality(4)')
        print('timing', await pg.evaluate('JSON.stringify(PM.timing)'))
        await pg.click('#big'); t0 = time.time(); seen = []; subs = []; lives = set()
        while True:
            await pg.wait_for_timeout(400)
            s = await pg.evaluate('(() => { const s = PM.state(); s.live = PM.SND.live(); return s; })()')
            if s['seq'] not in seen: seen.append(s['seq'])
            if s['sub'] and s['sub'] not in subs: subs.append(s['sub'])
            for l in s['live']: lives.add(l)
            if s['ended'] or time.time() - t0 > LIMIT: break
        print('wall %.1fs' % (time.time() - t0), 'film', round(s['t'], 2), 'ended', s['ended'], 'frames', s['frames'], 'sound', s['sound'], 'rung', s['rung'])
        print('sequences', seen); print('subtitles', subs); print('voices heard playing', sorted(lives))
        print('info', await pg.evaluate('JSON.stringify(PM.info())'))
        print('logs', len(logs)); [print('  log', l[:300]) for l in logs[-8:]]
        await b.close()
asyncio.run(main())
