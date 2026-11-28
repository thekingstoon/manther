"""look.py out.jpg "who:t[,t…] who:t…" [views] [w h dist engine page] — close looks at one body, wherever it is.
   who: a cast name (manny, pip, nana, brak, t1…)   t: film times in seconds
   views: angles round the body, 0 = from in front of it, 90 = from its left, 180 = from behind (default "0 90 180 270")
   Each row of the sheet is one (who, t); each column one view. Flat light, so that shapes can be judged. dist is in body sizes.
   Environment: EL (camera height angle), BONE (what to look at), UP, PRE (js once), POST (js with R = the body, after it is first posed: for trying a pose, e.g. change R.ch),
   SOLO=1 (the body alone: no set, nobody else; with dist 4 the whole of it, arms out, is in the tile)."""
import sys, asyncio, pathlib, base64, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import brow
a = sys.argv; out = a[1]; items = a[2].split(); views = [float(x) for x in (a[3] if len(a) > 3 else '0 90 180 270').split()]
w = int(a[4]) if len(a) > 4 else 360; h = int(a[5]) if len(a) > 5 else 360; dist = float(a[6]) if len(a) > 6 else 2.3; eng = a[7] if len(a) > 7 else 'webkit'; page = a[8] if len(a) > 8 else '/tmp/mn/m.html'
import os
EL = float(os.environ.get('EL', '8')); BONE = os.environ.get('BONE', 'spine'); UP = float(os.environ.get('UP', '0.05'))
async def main():
    async with async_playwright() as p:
        b = await brow.launch(p, eng); pg = await b.new_page(viewport={'width': w, 'height': h}); logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file://' + page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000)
        await pg.evaluate('PM.halt(true); PM.quality(2); PM.flat(true)')
        if os.environ.get('PRE'): await pg.evaluate(os.environ['PRE'])
        rows = []
        for it in items:
            who, ts = it.split(':')
            for t in ts.split(','):
                q = await pg.evaluate("""([who, t, bone, post, solo]) => { PM.cam(); PM.time(t); PM.pose(); const R = PM.cast[who], v = new THREE.Vector3(); if (post) { (new Function('R', 'PM', post))(R, PM); PM.time(t); PM.pose(); }
                    if (solo) for (const n in PM.PL) PM.PL[n].visible = false; for (const n in PM.cast) PM.cast[n].skin.position.y = !solo || n === who ? 0 : 1e4;
                    R.wp(bone, v); return [v.x, v.y, v.z, R.root.rotation.y, R.k]; }""", [who, float(t), BONE, os.environ.get('POST', ''), os.environ.get('SOLO', '0') == '1'])
                x, y, z, yaw, k = q; ims = []
                for vw in views:
                    # the body faces (cos yaw, 0, -sin yaw); a camera at az looks from (sin az, 0, cos az)
                    az = 90 + yaw * 57.29578 + vw
                    d = await pg.evaluate('PM.cam(%f, %f, %f, %f, %f, %f, 30); PM.time(%s); PM.draw()' % (az, EL, dist * k, x, y + UP * k, z, t))
                    im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), '%s %s  %g' % (who, t, vw), fill=(255, 255, 0)); ims.append(im)
                rows.append(ims)
        sheet = Image.new('RGB', (len(views) * w, len(rows) * h), (20, 20, 20))
        for r, ims in enumerate(rows):
            for c, im in enumerate(ims): sheet.paste(im.resize((w, h)), (c * w, r * h))
        sheet.save(out, quality=88); print(out, sheet.size); [print('  log', l[:300]) for l in logs[-6:]]
        await b.close()
asyncio.run(main())
