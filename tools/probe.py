"""probe.py 'JS' [engine] [page] — evaluate an expression in the built page (PM is the hook) and print the result."""
import sys, asyncio, pathlib, json
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, sys.argv[2] if len(sys.argv) > 2 else 'webkit'); pg = await b.new_page(viewport={'width': 320, 'height': 200}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + (sys.argv[3] if len(sys.argv) > 3 else '/tmp/mn/m.html')); await pg.wait_for_function('window.PM && PM.ready', timeout=300000); await pg.evaluate('PM.halt(true)')
        r = await pg.evaluate(sys.argv[1]); print(r if isinstance(r, str) else json.dumps(r)); [print('  log', l[:300]) for l in logs[-6:]]
        await b.close()
asyncio.run(main())
