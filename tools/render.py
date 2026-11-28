"""render.py — the film as a video file (H.264 + AAC in an .mp4), made from the page itself, frame by frame.

  render.py video [--from T] [--to T] [--redo] [--budget S]   picture: one small .mp4 for every SEG seconds of film, in OUT/seg (resumable: a piece that exists is skipped)
  render.py audio                                             sound: PM.SND.film() in windows, to BUILD/mix.wav
  render.py join  [--dst FILE] [--sound FILM.mp4]             pieces + sound -> one .mp4 (written in BUILD, then moved to FILE). --sound: take the sound track of an earlier film as it is (when only the picture changed) instead of BUILD/mix.wav
  render.py split [--src FILM.mp4] [--head FRAMES] [--drophead] [--droptail]
                                                              the pieces back out of a finished film (stream copy: the same frames, nothing encoded again), so that after a small change only the pieces it touches are rendered again.
                                                              Where the pieces begin is written into the film by `join` (its comment tag) and read from there. --head: the page now has that many frames more at its beginning
                                                              (the studio's card): the film's pieces are kept, each that much later, and a new first piece is left to be rendered; whatever the page has after the film's last frame
                                                              becomes one more piece at the end. --drophead / --droptail: leave out the film's own first / last piece (when the card or the credits have changed length).
  render.py clip --from A --to B --dst FILE [--w --h --crf --abr --title]
                                                              one stretch of the film as a file of its own, picture and sound (the studio's card by itself; a trailer), at any size: its frames go to BUILD/clipf first and are
                                                              encoded when the browser is closed, so 1280x720 and 1920x1080 fit here too. Nothing is kept of it but the file.
  render.py pilot [--mb 54]                                   two half-second samples of every piece, encoded: what the whole film will weigh at --crf, and the CRF that lands on --mb megabytes of picture
  render.py frames T N DIR                                    N frames from T as JPEG files in DIR, with timings (for trying encoder settings)
  render.py status                                            what exists

Common options: --page P (default /tmp/mn/m.html) --out DIR (default manther/video) --w 854 --h 480 --fps 24 --seg 30 --crf 27 --maxrate 0 --quality 0 --fresh 6 --grain 0.026

How it works, and why it is careful:
  * The film is a pure function of its clock (PM.time(t); PM.draw()), so every frame is drawn at exactly t = k / fps however long it takes: nothing is dropped and nothing depends on the speed of this machine.
  * WebKit only (Chromium draws this film four to six times slower here), one browser at a time, a fresh one every FRESH pieces, and a new one at once if free memory runs low.
  * Pieces are written under the workspace (they survive a new sandbox); the sound and the joined file are made in BUILD (manther/build: on disk, not in RAM, and not part of the saved workspace) and only the finished film is moved in.
  * The page lays a fine grain over the picture (PM.grain: 0.026). Measured, it costs nothing at these sizes (the same shots with and without it: the same bitrate from CRF 26 up), so it is left as the film has it.
  * Size: the film's textures are fine and its camera is seldom still, so it is dear to encode (854x480: 250 to 800 kbit/s at CRF 30 depending on the shot). One quality for the whole film, chosen by `pilot` to land on a size.
  * Subtitles are not in the canvas (the page shows them in a <div>): they are drawn on each frame here, in the same place and manner.
  * --budget S: stop cleanly after the piece in hand once S seconds have gone, so that one call never outlives its time limit. Run it again to carry on.
"""
import sys, os, asyncio, time, base64, io, json, math, pathlib, subprocess, hashlib, argparse, shutil
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(HERE))

ap = argparse.ArgumentParser(); ap.add_argument('cmd'); ap.add_argument('rest', nargs='*')
ap.add_argument('--page', default=str(ROOT / 'manther.html')); ap.add_argument('--out', default=str(ROOT / 'video')); ap.add_argument('--build', default=str(ROOT / 'build'))
ap.add_argument('--w', type=int, default=854); ap.add_argument('--h', type=int, default=480); ap.add_argument('--fps', type=int, default=24); ap.add_argument('--seg', type=int, default=30)
ap.add_argument('--crf', type=float, default=27); ap.add_argument('--maxrate', type=int, default=0); ap.add_argument('--preset', default='slow'); ap.add_argument('--quality', type=int, default=0)
ap.add_argument('--fresh', type=int, default=6); ap.add_argument('--budget', type=float, default=1500); ap.add_argument('--from', dest='t0', type=float, default=0); ap.add_argument('--to', dest='t1', type=float, default=1e9)
ap.add_argument('--redo', action='store_true'); ap.add_argument('--dst', default=str(ROOT / 'manther.mp4')); ap.add_argument('--sr', type=int, default=48000); ap.add_argument('--win', type=int, default=30)
ap.add_argument('--src', default=''); ap.add_argument('--sound', default=''); ap.add_argument('--head', type=int, default=0); ap.add_argument('--drophead', action='store_true'); ap.add_argument('--droptail', action='store_true'); ap.add_argument('--title', default='Manther'); ap.add_argument('--abr', default='72k'); ap.add_argument('--nosub', action='store_true'); ap.add_argument('--grain', default='0.026'); ap.add_argument('--mb', type=float, default=54); ap.add_argument('--lowmem', type=int, default=220)
A = ap.parse_args()
OUT = pathlib.Path(A.out).resolve(); SEGD = OUT / 'seg'; BUILD = pathlib.Path(A.build).resolve(); MAN = OUT / 'segs.json'      # (whole paths: the list `join` hands to ffmpeg is read relative to where the list is, not to here)

def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
def mem_free():
    for l in open('/proc/meminfo'):
        if l.startswith('MemAvailable'): return int(l.split()[1]) // 1024
    return 0
def page_sha():
    return hashlib.sha1(pathlib.Path(A.page).read_bytes()).hexdigest()[:12]
def manifest():
    return json.loads(MAN.read_text()) if MAN.exists() else {'segs': {}}
def pieces(N, man):
    """Where the pieces begin, in frames. A film rendered in one go is cut every SEG seconds. One that has had something put before it (the studio's card) keeps its old pieces, each that much later:
    then the manifest says where they begin (cuts), and so does the finished film (join writes them into its comment tag, split reads them there)."""
    return [c for c in (man.get('cuts') or range(0, N, A.seg * A.fps)) if c < N]

# ---------------------------------------------------------------- subtitles, drawn as the page shows them
_subs = {}
def sub_layer(text):
    """(RGBA image, x, y) for this text: white, bold, a dark edge and a soft shadow, centred near the bottom. One per distinct text."""
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    if text in _subs: return _subs[text]
    size = max(13, round(A.w * 0.0235)); font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', size); maxw = A.w * 0.88; lines = []
    for para in text.split('\n'):
        cur = ''
        for word in para.split():
            trial = (cur + ' ' + word).strip()
            if font.getlength(trial) <= maxw or not cur: cur = trial
            else: lines.append(cur); cur = word
        if cur: lines.append(cur)
    lh = round(size * 1.28); pad = size; w = int(max(font.getlength(l) for l in lines)) + 2 * pad; h = lh * len(lines) + 2 * pad
    sh = Image.new('L', (w, h), 0); d = ImageDraw.Draw(sh); st = max(2, round(size / 8))
    for i, l in enumerate(lines): d.text((w / 2, pad + i * lh), l, font=font, fill=255, anchor='ma', stroke_width=st, stroke_fill=255)
    soft = sh.filter(ImageFilter.GaussianBlur(size / 5)).point(lambda v: min(255, int(v * 1.5)))
    lay = Image.new('RGBA', (w, h), (0, 0, 0, 0)); lay.putalpha(soft)                      # the shadow
    edge = Image.new('RGBA', (w, h), (0, 0, 0, 0)); edge.putalpha(sh.point(lambda v: int(v * 0.86))); lay = Image.alpha_composite(lay, edge)   # the dark edge
    d = ImageDraw.Draw(lay)
    for i, l in enumerate(lines): d.text((w / 2, pad + i * lh), l, font=font, fill=(255, 255, 255, 255), anchor='ma')
    x = round((A.w - w) / 2); y = round(A.h * 0.94) - (h - pad)
    _subs[text] = (lay, x, y)
    if len(_subs) > 400: _subs.pop(next(iter(_subs)))
    return _subs[text]
def put_sub(img, text):
    lay, x, y = sub_layer(text); img.paste(lay, (x, y), lay); return img

# ---------------------------------------------------------------- the page
SETUP = "PM.halt(true); PM.quality(%d); PM.cam(); PM.turn(0, 0, 0); PM.flat(false); PM.grain(%s); document.getElementById('c').width + 'x' + document.getElementById('c').height + ' ' + PM.DUR"
async def open_page(p):
    import brow
    b = await brow.launch(p, 'webkit'); pg = await b.new_page(viewport={'width': A.w, 'height': A.h}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('file://' + A.page); await pg.wait_for_function('window.PM && PM.ready', timeout=300000)
    r = await pg.evaluate(SETUP % (A.quality, A.grain)); size, dur = r.split(' ')
    if size != '%dx%d' % (A.w, A.h): raise SystemExit('canvas is %s, wanted %dx%d' % (size, A.w, A.h))
    return b, pg, float(dur), errs
FRAME = "(t) => { PM.time(t); const u = PM.draw(); return [u, PM.state().sub || '']; }"
async def frame(pg, t):
    from PIL import Image
    u, sub = await pg.evaluate(FRAME, t)
    img = Image.open(io.BytesIO(base64.b64decode(u[u.index(',') + 1:]))).convert('RGB')
    if sub and not A.nosub: put_sub(img, sub)
    return img, sub

def vopts():
    v = ['-c:v', 'libx264', '-preset', A.preset, '-tune', 'animation', '-crf', str(A.crf), '-pix_fmt', 'yuv420p', '-g', str(A.fps * 2), '-keyint_min', str(A.fps // 2),
         '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-x264-params', 'aq-mode=3:colorprim=bt709:transfer=bt709:colormatrix=bt709', '-video_track_timescale', str(A.fps * 1000)]      # (aq-mode 3: the dark scenes, which cost little, are where a small file shows its blocks first)
    if A.maxrate: v += ['-maxrate', '%dk' % A.maxrate, '-bufsize', '%dk' % (A.maxrate * 4)]
    return v
def encoder(dst):
    return subprocess.Popen([ffmpeg(), '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (A.w, A.h), '-framerate', str(A.fps), '-i', '-'] + vopts() + ['-f', 'mp4', str(dst)], stdin=subprocess.PIPE)

async def video():
    from playwright.async_api import async_playwright
    SEGD.mkdir(parents=True, exist_ok=True); began = time.time(); man = manifest(); sha = page_sha()
    async with async_playwright() as p:
        b, pg, dur, errs = await open_page(p); inb = 0
        N = math.ceil(dur * A.fps - 1e-6); cuts = pieces(N, man); nseg = len(cuts); bounds = cuts + [N]
        man.update({'fps': A.fps, 'w': A.w, 'h': A.h, 'seg': A.seg, 'frames': N, 'nseg': nseg, 'dur': dur, 'cuts': cuts}); made = 0; left = 0
        for i in range(nseg):
            f0, f1 = bounds[i], bounds[i + 1]; dst = SEGD / ('s%04d.mp4' % i)
            if f1 / A.fps <= A.t0 or f0 / A.fps >= A.t1: continue
            if dst.exists() and not A.redo: continue
            if time.time() - began > A.budget: left += 1; continue
            if inb >= A.fresh or mem_free() < 330:
                await b.close(); await asyncio.sleep(2); b, pg, dur, errs = await open_page(p); inb = 0
            t = time.time(); tmp = SEGD / ('s%04d.part' % i); enc = encoder(tmp); subs = 0
            for f in range(f0, f1):
                img, sub = await frame(pg, f / A.fps); subs += 1 if sub else 0; enc.stdin.write(img.tobytes())
            enc.stdin.close()
            if enc.wait() != 0: raise SystemExit('the encoder failed on piece %d' % i)
            os.replace(tmp, dst); inb += 1; made += 1
            man['segs'][str(i)] = {'page': sha, 'bytes': dst.stat().st_size, 'frames': f1 - f0, 'crf': A.crf, 's': round(time.time() - t, 1)}; MAN.write_text(json.dumps(man))
            print('piece %3d/%d  %7.2f-%7.2f  %5.1f s  %.3f s a frame  %4d kB (%3.0f kbit/s)  subs on %3d  free %4d MB%s' % (i, nseg, f0 / A.fps, f1 / A.fps, time.time() - t, (time.time() - t) / (f1 - f0), dst.stat().st_size // 1024,
                  dst.stat().st_size * 8 / 1000 / ((f1 - f0) / A.fps), subs, mem_free(), ('  PAGE ERRORS ' + '; '.join(errs[-2:])[:200]) if errs else ''), flush=True)
        await b.close()
    have = [i for i in range(nseg) if (SEGD / ('s%04d.mp4' % i)).exists()]; tot = sum((SEGD / ('s%04d.mp4' % i)).stat().st_size for i in have)
    print('made %d in %.0f s; %d of %d pieces exist, %.1f MB; %s' % (made, time.time() - began, len(have), nseg, tot / 2 ** 20, ('%d still to do in this range: run again' % left) if left else 'nothing left in this range'))

async def frames():
    from playwright.async_api import async_playwright
    t0, n, d = float(A.rest[0]), int(A.rest[1]), pathlib.Path(A.rest[2]); d.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        t = time.time(); b, pg, dur, errs = await open_page(p); load = time.time() - t; t = time.time(); m0 = mem_free()
        for k in range(n):
            img, sub = await frame(pg, t0 + k / A.fps); img.save(d / ('%05d.jpg' % k), quality=96, subsampling=0)
        print('%dx%d q%d from %.2f: load %.1f s, %.3f s a frame, free memory %d -> %d MB%s' % (A.w, A.h, A.quality, t0, load, (time.time() - t) / n, m0, mem_free(), ('  PAGE ERRORS ' + errs[-1][:200]) if errs else ''), flush=True)
        await b.close()

async def pilot():
    """What will the film weigh? Two bursts of 12 frames from every piece, encoded at --crf; a burst gives the size of a key frame and of the frames between, from which the bitrate with a key frame every two seconds follows."""
    from playwright.async_api import async_playwright
    BUILD.mkdir(parents=True, exist_ok=True); tmp = BUILD / 'pilot.mp4'; est = {}; began = time.time()
    def size(frames, n):
        enc = encoder(tmp)
        for im in frames[:n]: enc.stdin.write(im.tobytes())
        enc.stdin.close(); enc.wait(); return tmp.stat().st_size
    async with async_playwright() as p:
        b, pg, dur, errs = await open_page(p); N = math.ceil(dur * A.fps - 1e-6); nseg = math.ceil(N / (A.seg * A.fps))
        for i in range(nseg):
            if i and i % 14 == 0 or mem_free() < 330: await b.close(); await asyncio.sleep(2); b, pg, dur, errs = await open_page(p)
            kb = []
            for off in (0.23, 0.73):
                t = min(dur - 0.6, (i + off) * A.seg); fr = [(await frame(pg, t + k / A.fps))[0] for k in range(12)]; one = size(fr, 1); allb = size(fr, 12); pb = max(0, allb - one) / 11
                kb.append((one + (A.fps * 2 - 1) * pb) * 8 / 1000 / 2)
            est[i] = sum(kb) / 2; print('piece %3d  %7.1f  %s kbit/s' % (i, i * A.seg, ' '.join('%5.0f' % v for v in kb)), flush=True)
        await b.close()
    secs = [min(A.seg, dur - i * A.seg) for i in range(nseg)]; mb = sum(est[i] * secs[i] for i in range(nseg)) * 1000 / 8 / 2 ** 20; step = 0.87; c = A.crf + math.log(A.mb / mb) / math.log(step)
    (OUT).mkdir(parents=True, exist_ok=True); (OUT / 'pilot.json').write_text(json.dumps({'crf': A.crf, 'kbit': est, 'mb': mb, 'for_mb': A.mb, 'crf_for_mb': c}))
    print('at CRF %g the picture would be about %.1f MB (%.0f kbit/s); for %.0f MB: CRF %.1f (taking 13%% a step). %.0f s' % (A.crf, mb, mb * 2 ** 20 * 8 / 1000 / dur, A.mb, c, time.time() - began))

AUD = """async ([sr, a, b]) => { const r = await PM.SND.film(sr, a, b), L = r.buf.getChannelData(0), R = r.buf.getChannelData(1), n = L.length - r.skip, v = new Int16Array(n * 2);
  for (let i = 0; i < n; i++) { v[2 * i] = Math.max(-32767, Math.min(32767, Math.round(L[i + r.skip] * 32767))); v[2 * i + 1] = Math.max(-32767, Math.min(32767, Math.round(R[i + r.skip] * 32767))); }
  let s = ''; const u = new Uint8Array(v.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }"""
async def audio():
    """The whole sound track in windows of WIN seconds, appended to BUILD/mix.wav as they come (never the whole film in memory)."""
    import numpy as np, soundfile as sf
    from playwright.async_api import async_playwright
    BUILD.mkdir(parents=True, exist_ok=True); began = time.time(); A.w, A.h = 320, 180
    async with async_playwright() as p:
        b, pg, dur, errs = await open_page(p); N = math.ceil(dur * A.fps - 1e-6); end = N / A.fps; t0 = max(0.0, A.t0); t1 = min(end, A.t1); name = BUILD / ('mix.wav' if t0 == 0 and t1 == end else 'part.wav')
        with sf.SoundFile(str(name), 'w', A.sr, 2, 'PCM_16') as f:
            a = t0; n = 0; pk = 0.0
            while a < t1 - 1e-9:
                bb = min(t1, a + A.win)
                if n and n % 8 == 0 or mem_free() < 330: await b.close(); await asyncio.sleep(2); b, pg, dur, errs = await open_page(p)
                x = np.frombuffer(base64.b64decode(await pg.evaluate(AUD, [A.sr, a, bb])), dtype='<i2').reshape(-1, 2); want = round((bb - a) * A.sr)
                if abs(len(x) - want) > 2: raise SystemExit('window %.1f-%.1f came back %d frames long, not %d' % (a, bb, len(x), want))
                x = x[:want] if len(x) >= want else np.vstack([x, np.zeros((want - len(x), 2), '<i2')]); f.write(x); pk = max(pk, float(np.abs(x).max()) / 32767); a = bb; n += 1
        await b.close()
    print('%s: %.2f s, peak %.3f, %d windows, %.0f s%s' % (name, t1 - t0, pk, n, time.time() - began, ('  PAGE ERRORS ' + errs[-1][:200]) if errs else ''))

def join():
    man = manifest(); nseg = man['nseg']; miss = [i for i in range(nseg) if not (SEGD / ('s%04d.mp4' % i)).exists()]
    if miss: raise SystemExit('pieces missing: %s' % miss[:20])
    BUILD.mkdir(parents=True, exist_ok=True); lst = BUILD / 'list.txt'; lst.write_text(''.join("file '%s'\n" % (SEGD / ('s%04d.mp4' % i)) for i in range(nseg))); tmp = BUILD / 'film.mp4'; wav = pathlib.Path(A.sound) if A.sound else BUILD / 'mix.wav'
    if not wav.exists(): raise SystemExit('no sound yet: render.py audio (or --sound an-earlier-film.mp4, if the sound has not changed)')
    dur = man['frames'] / man['fps']; snd = ['-c:a', 'copy'] if wav.suffix == '.mp4' else ['-c:a', 'aac', '-b:a', A.abr]      # (an earlier film's sound is copied as it is: encoding it a second time would cost quality for nothing)
    cuts = pieces(man['frames'], man); got = [nframes(SEGD / ('s%04d.mp4' % i)) for i in range(nseg)]; want = [b - a for a, b in zip(cuts, cuts[1:] + [man['frames']])]
    if got != want: raise SystemExit('pieces of the wrong length (piece, frames, wanted): %s' % [(i, g, w) for i, (g, w) in enumerate(zip(got, want)) if g != w][:10])
    r = subprocess.run([ffmpeg(), '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(wav), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy'] + snd + ['-t', '%.4f' % dur,
                        '-metadata', 'title=' + A.title, '-metadata', 'comment=pieces ' + ','.join(str(c) for c in cuts), '-movflags', '+faststart', str(tmp)], capture_output=True, text=True)
    if r.returncode: raise SystemExit('join failed: ' + r.stderr[-600:])
    shutil.move(str(tmp), A.dst); print(A.dst, '%.1f MB' % (os.path.getsize(A.dst) / 2 ** 20)); probe(A.dst)

def nframes(f):
    r = subprocess.run([ffmpeg(), '-hide_banner', '-i', str(f), '-map', '0:v:0', '-c', 'copy', '-f', 'null', '-'], capture_output=True, text=True).stderr; k = r.rfind('frame='); return int(r[k + 6:].split()[0]) if k >= 0 else 0
def film_cuts(src):
    """where a finished film says its pieces begin (join wrote it into the comment tag), or None"""
    r = subprocess.run([ffmpeg(), '-hide_banner', '-i', str(src)], capture_output=True, text=True).stderr
    for l in r.splitlines():
        if 'comment' in l and 'pieces ' in l: return [int(v) for v in l.split('pieces ')[1].strip().split(',')]
    return None
def split():
    """The pieces back out of a finished film. Every piece was encoded by itself and begins on a key frame, so the film can be cut there again without encoding anything: the pieces are not kept in the workspace (film and pieces together
    would pass its size), and this is how a later repair still costs minutes (render again the pieces it touches, `join`) and not the six and a half hours of a whole render."""
    src = pathlib.Path(A.src or A.dst); N = nframes(src)
    if not N: raise SystemExit('no video in %s' % src)
    if SEGD.exists() and any(SEGD.glob('s*.mp4')): raise SystemExit('%s is not empty: move it away first' % SEGD)
    SEGD.mkdir(parents=True, exist_ok=True); own = film_cuts(src); cuts = [c for c in (own or range(0, N, A.seg * A.fps)) if c < N]; nseg = len(cuts); bounds = cuts + [N]
    tms = ','.join('%.3f' % (c / A.fps - 0.02) for c in cuts[1:])      # (the first key frame at or after each: the one a piece begins on)
    r = subprocess.run([ffmpeg(), '-loglevel', 'error', '-y', '-i', str(src), '-map', '0:v:0', '-c', 'copy', '-f', 'segment'] + (['-segment_times', tms] if tms else ['-segment_time', '1e9']) + ['-reset_timestamps', '1', '-segment_format', 'mp4',
                        '-segment_format_options', 'video_track_timescale=%d' % (A.fps * 1000), str(SEGD / 's%04d.mp4')], capture_output=True, text=True)
    if r.returncode: raise SystemExit('split failed: ' + r.stderr[-600:])
    wrong = []; segs = {}
    for i in range(nseg):
        f = SEGD / ('s%04d.mp4' % i); want = bounds[i + 1] - bounds[i]; got = nframes(f) if f.exists() else 0
        if got != want: wrong.append((i, got, want))
        segs[i] = {'page': 'from ' + src.name, 'bytes': f.stat().st_size if f.exists() else 0, 'frames': got, 'crf': None, 's': 0}
    if wrong: raise SystemExit('WRONG LENGTHS (piece, frames, wanted): %s' % wrong[:10])
    # what is kept of them, and where each now begins
    keep = list(range(nseg)); note = []
    if A.droptail: (SEGD / ('s%04d.mp4' % keep[-1])).unlink(); note.append('its last piece left out (%d frames)' % (bounds[-1] - bounds[-2])); keep = keep[:-1]
    if A.drophead: (SEGD / ('s%04d.mp4' % keep[0])).unlink(); note.append('its first piece left out (%d frames)' % (bounds[1] - bounds[0])); keep = keep[1:]
    base = bounds[keep[0]]; starts = [bounds[i] - base + A.head for i in keep]; end = bounds[keep[-1] + 1] - base + A.head      # (end: the frame after the last one kept: where a new tail would begin)
    new = ([0] if A.head or A.drophead else []) + starts
    if (A.head or A.drophead) and starts[0] == 0: raise SystemExit('--drophead needs --head: how many frames the new first piece has')
    off = len(new) - len(starts); tmpn = []
    for k, i in enumerate(keep): t = SEGD / ('t%04d.mp4' % (k + off)); (SEGD / ('s%04d.mp4' % i)).rename(t); tmpn.append(t)
    for t in tmpn: t.rename(SEGD / ('s' + t.name[1:]))
    cutsN = new + [end]      # (the last entry: a piece for whatever the page has after these; `pieces` leaves it out if the page ends there)
    man = {'segs': {str(k + off): segs[i] for k, i in enumerate(keep)}, 'fps': A.fps, 'w': A.w, 'h': A.h, 'seg': A.seg, 'frames': end, 'nseg': len(new), 'dur': end / A.fps, 'cuts': cutsN}
    MAN.write_text(json.dumps(man)); print('%d pieces out of %s (%d frames), every one with its frames%s%s. To render: %s' % (nseg, src.name, N, '; ' if note else '', '; '.join(note),
        ', '.join((['piece 0 (frames 0 to %d)' % (A.head - 1)] if off else []) + ['whatever the page has from frame %d on' % end]) ))

async def clip():
    """One stretch of the film as a file of its own: its frames, and its sound laid under them.
    Three steps, never two at once: the frames, as PNG files in BUILD/clipf; the sound, from a new small page; the encoder, when no browser is alive. (The page takes 850 MB whatever the size of its picture, and at 1280x720 and
    over the bigger picture and a bigger encoder beside it do not fit in 2 GB: the web process was killed, twice.) A browser that dies, or that leaves less than LOWMEM free, is replaced, and the work goes on from the frames on disk;
    so does a second run of the same command after a failure."""
    import numpy as np, soundfile as sf
    from playwright.async_api import async_playwright
    BUILD.mkdir(parents=True, exist_ok=True); began = time.time(); fdir = BUILD / 'clipf'; wav = BUILD / 'clip.wav'; tmp = BUILD / 'clip.mp4'
    tag = '%s %dx%d q%d g%s %s' % (page_sha(), A.w, A.h, A.quality, A.grain, 'nosub' if A.nosub else 'sub')
    if not (fdir / 'tag').exists() or (fdir / 'tag').read_text() != tag: shutil.rmtree(fdir, ignore_errors=True); fdir.mkdir(parents=True); (fdir / 'tag').write_text(tag)      # (frames of another page or another size are not these)
    async def shut(b):
        try: await b.close()
        except Exception: pass
    async with async_playwright() as p:
        b, pg, dur, errs = await open_page(p); opened = 1; since = 0; fails = 0; made = 0; had = 0
        f0 = round(max(0.0, A.t0) * A.fps); f1 = min(math.ceil(dur * A.fps - 1e-6), round(A.t1 * A.fps)); f = f0
        while f < f1:
            dst = fdir / ('f%06d.png' % f)
            if dst.exists(): f += 1; had += 1; continue
            if b is not None and since >= 8 and mem_free() < A.lowmem: await shut(b); b = None      # room is running out: a new browser (after at least eight frames, or a size that never has the room would open browsers for ever)
            if b is None:
                if opened > 4 + made / 6: raise SystemExit('fewer than six frames to a browser at %dx%d: this size does not fit here. (%d frames are in %s; a smaller --w --h starts again.)' % (A.w, A.h, made + had, fdir))
                await asyncio.sleep(2); b, pg, dur, errs = await open_page(p); opened += 1; since = 0
            try: img, sub = await frame(pg, f / A.fps)
            except Exception as e:      # the web process was killed for want of memory, or the page went away
                fails += 1; print('  the browser went away at frame %d (%s)' % (f - f0, str(e).split(chr(10))[0][:90]), flush=True); await shut(b); b = None
                if fails >= 3: raise SystemExit('three browsers in a row could not draw frame %d at %dx%d' % (f - f0, A.w, A.h))
                continue
            part = fdir / 'part.png'; img.save(part, compress_level=1); os.replace(part, dst); f += 1; since += 1; made += 1; fails = 0
            if made % 24 == 0: print('  frame %d of %d, %.2f s a frame, %d MB free, browser %d' % (f - f0, f1 - f0, (time.time() - began) / made, mem_free(), opened), flush=True)
        if b is not None: await shut(b)
        await asyncio.sleep(2); W, H = A.w, A.h; A.w, A.h = 320, 180; b, pg, dur, errs2 = await open_page(p); A.w, A.h = W, H; errs += errs2      # the sound: a page with a small picture
        with sf.SoundFile(str(wav), 'w', A.sr, 2, 'PCM_16') as fh:
            a = f0 / A.fps; pk = 0.0
            while a < f1 / A.fps - 1e-9:
                bb = min(f1 / A.fps, a + A.win); x = np.frombuffer(base64.b64decode(await pg.evaluate(AUD, [A.sr, a, bb])), dtype='<i2').reshape(-1, 2); want = round((bb - a) * A.sr)
                x = x[:want] if len(x) >= want else np.vstack([x, np.zeros((want - len(x), 2), '<i2')]); fh.write(x); pk = max(pk, float(np.abs(x).max()) / 32767); a = bb
        await shut(b)
    r = subprocess.run([ffmpeg(), '-loglevel', 'error', '-y', '-framerate', str(A.fps), '-start_number', str(f0), '-i', str(fdir / 'f%06d.png'), '-i', str(wav), '-map', '0:v:0', '-map', '1:a:0', '-frames:v', str(f1 - f0)] + vopts() +
                       ['-c:a', 'aac', '-b:a', A.abr, '-t', '%.4f' % ((f1 - f0) / A.fps), '-metadata', 'title=' + A.title, '-movflags', '+faststart', '-f', 'mp4', str(tmp)], capture_output=True, text=True)
    if r.returncode: raise SystemExit('the encoder failed: ' + r.stderr[-600:])
    shutil.move(str(tmp), A.dst); shutil.rmtree(fdir, ignore_errors=True); wav.unlink()
    print('%s %.2f MB, %d frames (%.2f to %.2f s of the film), sound peak %.3f, %d browser%s, %.0f s%s' % (A.dst, os.path.getsize(A.dst) / 2 ** 20, f1 - f0, f0 / A.fps, f1 / A.fps, pk, opened, '' if opened == 1 else 's', time.time() - began,
          ('  PAGE ERRORS ' + errs[-1][:200]) if errs else '')); probe(A.dst)

def probe(f):
    r = subprocess.run([ffmpeg(), '-hide_banner', '-i', str(f)], capture_output=True, text=True).stderr
    for l in r.splitlines():
        if 'Duration' in l or 'Stream' in l: print('  ' + l.strip()[:200])

def status():
    man = manifest(); nseg = man.get('nseg', 0); have = [i for i in range(nseg) if (SEGD / ('s%04d.mp4' % i)).exists()]; tot = sum((SEGD / ('s%04d.mp4' % i)).stat().st_size for i in have); sha = page_sha() if os.path.exists(A.page) else '?'
    old = [i for i in have if man['segs'].get(str(i), {}).get('page') != sha]; miss = [i for i in range(nseg) if i not in have]
    print('%d of %d pieces, %.1f MB, %.0f s of rendering so far; page now %s' % (len(have), nseg, tot / 2 ** 20, sum(man['segs'][str(i)].get('s', 0) for i in have if str(i) in man['segs']), sha))
    print('missing:', miss[:60]); print('made from another build of the page (fine if that stretch has not changed):', old[:80])

if A.cmd == 'video': asyncio.run(video())
elif A.cmd == 'frames': asyncio.run(frames())
elif A.cmd == 'pilot': asyncio.run(pilot())
elif A.cmd == 'audio': asyncio.run(audio())
elif A.cmd == 'join': join()
elif A.cmd == 'split': split()
elif A.cmd == 'clip': asyncio.run(clip())
elif A.cmd == 'status': status()
elif A.cmd == 'probe': probe(A.rest[0])
else: raise SystemExit(__doc__)
