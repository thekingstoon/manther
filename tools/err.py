"""err.py [page] — load the page and print what it logs while it gets ready. Run it after every build, before any other tool:
a page that fails to load makes the other tools wait until their timeout, and leaves a browser process behind."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
page = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mn/m.html'
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, 'webkit'); pg = await b.new_page(viewport={'width': 320, 'height': 200}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + page)
        try: await pg.wait_for_function('window.PM && PM.ready', timeout=40000); print('ready', await pg.evaluate('PM.DUR'))
        except Exception as e: print('NOT READY')
        [print('  log', l[:700]) for l in logs[-8:]]
        await b.close()
asyncio.run(main())
