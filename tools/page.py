"""page.py out.png [engine] [w] [h] [js] [mobile] — a screenshot of the page itself (controls, poster, subtitles), after running js. The film's loop is halted first."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
a = sys.argv; out = a[1]; eng = a[2] if len(a) > 2 else 'webkit'; w = int(a[3]) if len(a) > 3 else 1280; h = int(a[4]) if len(a) > 4 else 720; js = a[5] if len(a) > 5 else ''; mobile = len(a) > 6 and a[6] == '1'
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, eng); ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=mobile); pg = await ctx.new_page(); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file:///tmp/mn/m.html'); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.wait_for_timeout(1500)
        await pg.evaluate('PM.quality(2); PM.halt(true)')
        if js: print(await pg.evaluate(js))
        await pg.evaluate('PM.draw()'); await pg.wait_for_timeout(700)
        await pg.screenshot(path=out); [print('  log', l[:300]) for l in logs[-6:]]
        await b.close()
asyncio.run(main())
