# Project Status — ALTA COFFEE ₱120 vs Carlo ₱55 Cart

Heto ang updated checklist ng mga **nagawa na** at **natitirang optional next steps** para sa `projects/taas_coffee_vs_55_cart/`.

## ✅ Nagawa Na (Completed)
- **3D Scene & Characters (`index.html`, `PREVIEW_STUDIO.html`, `build_preview.py`, `scene_config.json`)**:
  - Updated ang stall branding mula `TAAS` → **ALTA COFFEE** (`COFFEE BAR · BGC`), at pangalan ng characters: **Marco** (ALTA barista), **Carlo** (₱55 vendor), at **Bea** (suki).
  - Parehong updated at naka-sync ang **`index.html`** (7 Toon Look characters) at **`PREVIEW_STUDIO.html`** (full BGC Mayumi Tower 12-character studio built via `build_preview.py`).
  - 9:16 Three.js preview na may camera presets (`ref`, `taas` / `ALTA ₱120`, `cart55` / `₱55 Cart`, `golden` / `Golden Hour`) + one-take dive sa `PREVIEW_STUDIO.html`.
- **Surroundings & City Skyline**:
  - Pinalawak ang plaza ground (`120×120`) sa `index.html` para hindi putol kapag nag-o-orbit + city street & curb.
  - Dinagdagan ng karagdagang BGC city skyline buildings sa kaliwa, kanan, at likuran sa parehong `index.html` at `PREVIEW_STUDIO.html`.
- **Audio Narration Integration (`audio/narration.mp3` & `audio/story_timeline.json`)**:
  - In-extract at nilapat ang ElevenLabs narration (`121.97s` / `2:02`).
  - Nilagyan ng **Story Narration (Audio)** player sa sidebar (Play/Pause, Restart, Seek bar) sa parehong HTML files.
  - Gumawa ng `audio/story_timeline.json` na naka-align sa totoong speech pauses ng MP3 (28 subtitle cues + 10Hz speech amplitude envelope).
- **Full 10-Scene Choreography & Character Animations (`index.html`, guided by `three_sisters_render_kit`)**:
  - **10-scene deterministic engine** (`updateSceneAtTime(t)`) naka-align sa `audio/story_timeline.json` (`0.0s`–`121.97s`) na may **Scene Strip** buttons (`1 Intro`–`10 Reveal`) sa sidebar.
  - **Strict active-speaker lip-sync** + natural blinking eyes (walang nose, Rule #25 Toon Look; hindi na bumubuka ang bibig ng iba kapag narrator ang nagsasalita).
  - **Team Lead walk-in beat** (48.9s–64.9s): naglalakad mula kaliwa, humihinto sa mahabang pila ni Carlo, dumidiretso sa ALTA para bumili ng ₱120, at umaalis dala ang cup.
  - **Closing-time meetup & Golden Hour** (64.9s+): nawawala ang queue, nag-go-Golden Hour ang sky/lights, at lumalapit sina Marco at Carlo sa gitna para mag-usap.
  - **Rising coffee steam wisps**, walking pink passerby, speaking bounce/sway, at smooth camera choreography.
- **HUD, Overlays & Subtitles (Three Sisters Preview Style)**:
  - Top HUD pills sa loob ng 9:16 frame: `scene-pill` (`SCENE 1 · INTRO`–`SCENE 10 · REVEAL`) at `frame-pill` (`F0000 / 0.00s`).
  - Timed graphic chips at title card: `₱55 / ₱120` price chips, `240 / 18 / 50-50` closing stats chips, at `PRICE ANCHORING` title badge.
  - Bottom-anchored **Taglish subtitles** na kita agad mula frame 0 (`0.00s`) na may speaker pill (**MARCO**, **CARLO**, **BEA**) at ON/OFF toggle (`Subtitles (Taglish)`).
- **Background SFX & BGM Mixing (Web Audio API)**:
  - May built-in procedural **lo-fi café chords (BGM)**, soft **city plaza ambience**, at timed **SFX cues** (`bell`, `ice`, `cash`, `coin`, `chime`, `reveal`) na may ON/OFF toggle (`BGM + City & Café SFX`).
- **MP4 Render Kit (`render.py`, `RUN_ME.bat`, `?render=1`)**:
  - May deterministic render hook (`window.__COFFEE_RENDER_FRAME__` / `window.__TOTAL_FRAMES__`) at `?render=1` full-frame 1080×1920 mode tulad ng `projects/three_sisters_render_kit/`.

## ⏳ Natitirang Optional Next Steps
- [ ] **Run Final 1080×1920 60fps MP4 Export**: Patakbuhin ang `RUN_ME.bat` sa Windows machine na may Playwright + FFmpeg para makabuo ng `ALTA_Coffee_vs_55_Cart_1080x1920_60fps.mp4`.
- [ ] **Pre-mixed Standalone Audio Track (Optional)**: Pwede ring gumawa ng isang pre-mixed `.mp3`/`.wav` file gamit ang `audio/sound.py` at `audio/sfxlib.py`.
- [ ] **Rename Folder (Optional)**: Naka-`projects/taas_coffee_vs_55_cart/` pa rin ang folder path para hindi masira ang existing links/bookmarks; pwede itong i-rename later kung gusto mo.
