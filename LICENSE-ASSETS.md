# Creative Assets, Characters, Story & Trademark License

**Copyright © 2026 TheKings Toons. All Rights Reserved.**

While the underlying 3D WebGL engine, shaders, rigging/physics math, procedural sound synthesis, and build/render tools in this repository are released as open-source software under the [MIT License](LICENSE), the **creative intellectual property and studio branding** of ***Manther*** remain proprietary to **TheKings Toons**.

---

## 1. Reserved Creative Works & Trademarks

All rights, title, and interest in and to the following materials are **expressly reserved** by **TheKings Toons**:

1. **Characters & Likenesses**: The names, designs, visual likenesses, transformations, and characterizations of **Manny / Manther**, **Pip**, **Nana Bo**, **Brak**, **Onyx**, **Grimhorn**, and the Oasis troop (`src/40-rig.js`, `src/42-monkey.js`, `src/66-grimhorn.js`).
2. **Story, Screenplay & Choreography**: The *Manther* plot, worldbuilding (The Last Oasis, The Ring, The Sunstone), dialogue, chapter choreography, and subtitles (`SCRIPT.md`, `subtitles/manther-subtitles-en.srt`, `src/70-opening.js` through `src/79z-outtakes.js`).
3. **Voice Recordings**: All vocal recordings, processed character voice tracks, and embedded voice data (`voices/` and `window.MANTHER_VOX` inside built HTML files).
4. **Artwork, Logos & Studio Identity**: The names, marks, and logos **TheKings Toons™**, **@thekingstoons**, and **MANTHER™**, the animated studio intro (`src/69-studio.js`), and promotional artwork (`assets/`).

---

## 2. Limited Personal Viewing & Compilation Permission

You are granted a non-exclusive, revocable, non-commercial personal license to:
- Clone this repository and run `python3 tools/build.py` on your own machine to inspect, study, and watch *Manther* interactively in your browser.
- Share direct links to the official **TheKings Toons** channels and this official GitHub repository.

## 3. What Requires Written Permission

Without prior written permission from **TheKings Toons**, you may **not**:
- Re-upload, mirror, broadcast, or monetize rendered video/HTML copies of *Manther* (or *Manther: Outtakes*) on YouTube, TikTok, X, streaming platforms, app stores, or commercial websites.
- Create or sell sequels, spin-offs, merchandise, games, NFTs, or AI voice clones using the *Manther* characters, story, or voice recordings.
- Use the **TheKings Toons** or **Manther** names or logos to endorse or brand third-party projects or forks.

---

## 4. Building Your Own Original Film With the Engine

If you fork this repository to create your own original 3D animated short or interactive WebGL project under the [MIT License](LICENSE):
1. Remove `SCRIPT.md`, `subtitles/`, `voices/`, `assets/`, `manther.html`, `src/69-studio.js`, and the *Manther* chapter/character definitions.
2. Build with `python3 tools/build.py --no-voices` (or supply your own original script, characters, and audio).
3. Credit the engine if required by the MIT copyright notice, without implying endorsement by **TheKings Toons**.

---

## Third-Party Open-Source Components

- **Three.js** (`vendor/three.vendor.js`) — Copyright © 2010–2026 Three.js authors, licensed under the [MIT License](vendor/LICENSE-THREE.txt).
- **Poppins** (`vendor/fonts/Poppins-SemiBold.ttf`) & **Titan One** (`vendor/fonts/TitanOne-Regular.ttf`) — Licensed under the [SIL Open Font License 1.1](vendor/fonts/OFL-Poppins.txt).
