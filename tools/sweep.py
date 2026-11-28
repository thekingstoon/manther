"""sweep.py t0 t1 [step] [page.html] — every step of a stretch of the film: time, pose, draw. Reports any exception, any body whose place is not a number, and anything the console said.
(err.py only says that the page loads: a sequence's update can still throw once the film reaches it.)"""
import asyncio, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
from playwright.async_api import async_playwright
a = sys.argv[1:]; page = next((x for x in a if x.endswith('.html')), '/tmp/mn/m.html'); nums = [float(x) for x in a if not x.endswith('.html')]; t0, t1 = nums[0], nums[1]; step = nums[2] if len(nums) > 2 else 0.1
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, 'webkit'); pg = await b.new_page(viewport={'width': 320, 'height': 180}); logs = []
        pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
        await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true); PM.quality(0)')
        r = await pg.evaluate('''([t0, t1, step]) => { const bad = []; let n = 0; for (let t = t0; t < Math.min(t1, PM.DUR - 0.02); t += step) { try { PM.time(t); PM.pose(); PM.draw(); n++;
              for (const k in PM.cast) { const q = PM.cast[k].root.position; if (!isFinite(q.x + q.y + q.z)) bad.push([k + ' not finite', t.toFixed(2)]); } } catch (e) { bad.push([String(e).slice(0, 140), t.toFixed(2)]); if (bad.length > 12) break; } } return { n, bad }; }''', [t0, t1, step])
        print(r); print('console:', logs[:10]); await b.close()
asyncio.run(main())
