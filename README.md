# MANTHER

<p align="center">
  <img src="assets/manther-thumbnail-1920x1080.jpg" alt="MANTHER — Original 3D Animated Film by TheKings Toons" width="100%">
</p>

<p align="center">
  <a href="https://www.youtube.com/@thekingstoons"><strong>📺 Watch on YouTube (@thekingstoons)</strong></a> ·
  <a href="https://thekingstoon.github.io/manther/manther.html"><strong>🎮 Run Interactive 3D Film in Browser</strong></a> ·
  <a href="https://thekingstoon.github.io/manther/sfx-samples.html"><strong>🔊 Procedural SFX Soundboard</strong></a> ·
  <a href="https://x.com/thekingstoons"><strong>X (@thekingstoons)</strong></a> ·
  <a href="https://www.tiktok.com/@thekingstoons"><strong>TikTok</strong></a>
</p>

---

***Manther*** is a **21-minute original 3D animated film** created and directed by **TheKings Toons** — built entirely as **programmatic real-time WebGL2** that compiles into a single self-contained `.html` file (`manther.html`) you can pause, scrub, zoom, and orbit in 3D at any moment, and renders deterministically frame-by-frame to `.mp4`.

> *Manny is the smallest, clumsiest monkey at the last oasis in the desert. On a dare he puts on a gold arm band he should never have touched and turns half panther: black fur, amber eyes, and claws that shoot out every time he sneezes. Then a horned giant falls out of the sky.*

---

## How It Works

Unlike traditional pre-baked 3D pipelines with external `.glb`/`.fbx` meshes and DAW audio stems, every frame and sound cue in *Manther* is evaluated procedurally in code:

- **Deterministic Clock (`PM.time(t); PM.draw()`)** — Every camera cut, skeletal pose, facial expression, cloth/sash simulation, particle burst, and lighting transition across all 7 chapters is a pure function of film time `t`. Headless rendering never drops frames regardless of machine speed.
- **Procedural 3D Rigs & Collision (`src/40-rig.js`, `src/42-monkey.js`, `src/45-collide.js`, `src/66-grimhorn.js`)** — Seamless lathe/subdivision geometry, analytical inverse kinematics, ground/branch contact solvers, and armored giant rigging built in JavaScript on top of Three.js.
- **Filmic Multi-Pass Post-Processing (`src/30-post.js`)** — Half-float HDR bloom pyramid, ACES filmic tone mapping, impact frames, golden claw slashes, atmospheric desert mist, and film grain.
- **Procedural WebAudio Score & Foley (`src/75-sound.js`, `sfx/`)** — Footsteps, branches creaking, panther claw `shing` resonances, desert wind, crickets, marimba/bass/percussion themes, and room convolution synthesized directly in WebAudio, paired with speaker-normalized voice lines (`tools/build.py`).
- **Single-File Compiler & Frame-Accurate MP4 Renderer (`tools/build.py`, `tools/render.py`)** — Packs `src/`, `vendor/`, and normalized MP3 voice envelopes into a standalone offline `manther.html`, or renders resumable H.264 + AAC segments via Playwright + FFmpeg.

---

## Repository Layout

```text
manther/
├── src/                        # Modular real-time 3D film & engine source (loaded in numeric order)
│   ├── 00-head.html            # Player UI, controls, subtitle overlay & CSS
│   ├── 10-util.js              # Seeded RNG, 3D value/fBm noise, easing, keyframe Track & geometry helpers
│   ├── 20-tex.js               # Procedural stone, sand, bark, fur & sky textures
│   ├── 22-type.js              # Embedded 3D extruded vector glyph tables (Titan One / Poppins)
│   ├── 30-post.js              # 6-stage HDR bloom + ACES filmic color grading & impact shader
│   ├── 40-rig.js               # Hero Manther rig, facial rig, retractable claws & IK
│   ├── 42-monkey.js            # Oasis monkey rigs (Manny, Pip, Nana Bo, Brak & background troop)
│   ├── 45-collide.js           # Continuous terrain, tree-branch & pillar contact/collision solver
│   ├── 50-film.js              # Timeline scheduler, camera rig & chapter runner
│   ├── 60-world.js .. 66-*.js  # Desert Ring, Shrine, Oasis fig trees, Village, Scars & Grimhorn mech
│   ├── 68-moves.js             # Reusable locomotion, climbing, fighting & reaction motion library
│   ├── 69-studio.js            # TheKings Toons 3D sunrise fanfare studio opener
│   ├── 70-opening.js .. 79e-*  # Chapters 1–7 choreography, cameras & lighting
│   ├── 75-sound.js             # Real-time WebAudio synthesizer (music, ambiences & foley kit)
│   ├── 79z-outtakes.js         # Bonus blooper reel (--outtakes cut)
│   └── 80-main.js              # WebGL2 bootstrap, interactive orbit/scrub controls & headless PM API
├── sfx/                        # Procedural foley & vocal-cry synth workbench -> builds sfx-samples.html
├── tools/                      # Build, headless Playwright/FFmpeg video render & rig/audio inspection tools
├── voices/                     # Speaker loudness calibration, cue metadata & 230 .flac voice lines (Reserved IP)
├── subtitles/                  # Timed English subtitles (.srt) matching the 20:53 film
├── vendor/                     # Bundled offline Three.js (MIT) + Poppins & Titan One fonts (SIL OFL 1.1)
├── SCRIPT.md                   # Complete screenplay & numbered line table parsed by tools/voicelib.py
├── manther.html                # Pre-built self-contained interactive 3D film (open directly in any browser)
└── sfx-samples.html            # Pre-built interactive procedural soundboard
```

---

## Quickstart

### 1. Watch Instantly (Zero Install)
Open **`manther.html`** directly in any modern desktop or mobile browser with WebGL2 enabled (or launch the [hosted GitHub Pages build](https://thekingstoon.github.io/manther/manther.html)).
- **Play / Pause / Scrub** along the 21-minute timeline and jump between chapters.
- **Drag anywhere on the canvas** (even while paused!) to orbit the 3D camera around the Oasis, the Ring, or mid-fight frames.

### 2. Rebuild From Source
```bash
pip install -r requirements.txt

# Build the full 20:53 interactive film (manther.html)
python3 tools/build.py

# Build the extended cut with the bonus Outtakes reel
python3 tools/build.py manther-outtakes.html --outtakes

# Engine-only build without voice recordings (for clean-room engine forks)
python3 tools/build.py engine-demo.html --no-voices
```

### 3. Headless Frame / MP4 Rendering
`tools/render.py` drives the built page deterministically via Playwright and encodes H.264 + AAC `.mp4` segments with `imageio-ffmpeg`:
```bash
playwright install webkit chromium

# Export sample stills starting at t = 32.0s
python3 tools/render.py frames 32.0 5 /tmp/sample_frames --w 1280 --h 720

# Render a standalone HD video clip (picture + synced stereo audio + subtitles)
python3 tools/render.py clip --from 0 --to 45 --w 1280 --h 720 --crf 18 --dst /tmp/opening.mp4
```

---

## Licensing (Open Engine Code · Reserved Creative IP)

This repository uses a split license model (the same model used by open-source game studios such as *id Software* and *Funkin' Crew*):

| Part of Repository | License | Summary |
|---|---|---|
| **Engine, Shaders, Rigs, Procedural Synth & Build/Render Tools** (`src/` engine systems, `sfx/`, `tools/`) | **[MIT License](LICENSE)** | Free to study, modify, fork, and use in your own original projects (including commercial ones). |
| **Story, Characters, Screenplay, Voice Lines, Artwork & Studio Branding** (`SCRIPT.md`, `voices/`, `subtitles/`, `assets/`, *Manny/Manther*, *Pip*, *Nana Bo*, *Brak*, *Onyx*, *Grimhorn*, **TheKings Toons™**) | **[All Rights Reserved](LICENSE-ASSETS.md)** | © 2026 **TheKings Toons**. Personal local compilation & browser viewing permitted; re-uploading the film, derivative *Manther* works, or using studio trademarks requires written permission. |
| **Third-Party Libraries & Fonts** (`vendor/`) | **MIT** & **SIL OFL 1.1** | Three.js ([`LICENSE-THREE.txt`](vendor/LICENSE-THREE.txt)); *Poppins* & *Titan One* ([`OFL-Poppins.txt`](vendor/fonts/OFL-Poppins.txt), [`OFL-TitanOne.txt`](vendor/fonts/OFL-TitanOne.txt)). |

---

## Credits

- **Created & Directed by**: **TheKings Toons** ([YouTube](https://www.youtube.com/@thekingstoons) · [X](https://x.com/thekingstoons) · [TikTok](https://www.tiktok.com/@thekingstoons))
- **3D Animation, Procedural Sound & Engineering**: Built with AI tools (Arena.ai Agent)
