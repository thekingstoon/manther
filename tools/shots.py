"""shots.py out.png "specs" [cols w h engine quality] — stills on one sheet. Each spec is a film time in seconds, optionally with a fixed camera:
   12.5            the film's own camera at 12.5 s
   12.5@az,el,d,x,y,z[,fov]   a fixed camera looking at (x, y, z)
   12.5~az,el,zoom           the film's camera with the viewer's turn added
   prefix a spec with F for flat light. Console errors are printed."""
import sys, asyncio, pathlib, json, base64, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
a = sys.argv; out = a[1]; specs = a[2].split(); cols = int(a[3]) if len(a) > 3 else 4; w = int(a[4]) if len(a) > 4 else 480; h = int(a[5]) if len(a) > 5 else 270; eng = a[6] if len(a) > 6 else 'webkit'; q = a[7] if len(a) > 7 else '2'
page = a[8] if len(a) > 8 else '/tmp/mn/m.html'
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, eng); pg = await b.new_page(viewport={'width': w, 'height': h}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + page)
        try: await pg.wait_for_function('window.PM && PM.ready', timeout=300000)
        except Exception as e:
            print('NOT READY', str(e)[:200]); [print('  log', l[:600]) for l in logs[-12:]]; print(await pg.evaluate("document.getElementById('load').textContent")); await b.close(); return
        await pg.evaluate('PM.halt(true); PM.quality(%s)' % q)
        import os
        if os.environ.get('PRE'): await pg.evaluate(os.environ['PRE'])
        print('timing', await pg.evaluate('JSON.stringify(PM.timing)'))
        ims = []
        for s in specs:
            flat = s.startswith('F'); s2 = s[1:] if flat else s; cam = None; turn = None
            if '@' in s2: s2, cam = s2.split('@')
            if '~' in s2: s2, turn = s2.split('~')
            js = 'PM.flat(%s); PM.cam(%s); PM.turn(%s); PM.time(%s); PM.draw()' % ('true' if flat else 'false', cam or '', turn or '0,0,0', s2)
            d = await pg.evaluate(js); im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
            ImageDraw.Draw(im).text((6, 4), s, fill=(255, 255, 0)); ims.append(im)
        rows = (len(ims) + cols - 1) // cols; sheet = Image.new('RGB', (cols * w, rows * h), (20, 20, 20))
        for i, im in enumerate(ims): sheet.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
        sheet.save(out, quality=88); print(out, sheet.size, 'info', await pg.evaluate('JSON.stringify(PM.info())'), 'state', await pg.evaluate('JSON.stringify(PM.state())'))
        [print('  log', l[:500]) for l in logs[-10:]]
        await b.close()
asyncio.run(main())
