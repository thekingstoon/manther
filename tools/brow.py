"""Launch any of the three engines with a working WebGL 2 in this sandbox (Firefox needs an X display: run under xvfb-run with LIBGL_ALWAYS_SOFTWARE=1)."""
import os
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl", "--autoplay-policy=no-user-gesture-required"]
FF = {"webgl.force-enabled": True, "webgl.enable-webgl2": True, "webgl.disabled": False, "gfx.webrender.software": True, "layers.acceleration.force-enabled": True}
async def launch(p, name):
    if name == "chromium": return await p.chromium.launch(args=ARGS)
    if name == "firefox": return await p.firefox.launch(headless=not os.environ.get("DISPLAY"), firefox_user_prefs=FF)
    return await p.webkit.launch()
