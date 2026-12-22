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
- **Lip-Sync / Mouth & Character Animations**:
  - Dynamic **mouth lip-sync at natural blinking eyes** sa `index.html` na naka-sync sa real-time speech envelope ng `narration.mp3` (walang nose, Rule #25 Toon Look).
  - Speaking bounce/sway para sa active speaker (**Marco**, **Carlo**, **Bea**) sa parehong HTML files.
  - Rising coffee steam wisps sa parehong stalls, walking pink passerby (`index.html`), at moving boulevard car + hero walker (`PREVIEW_STUDIO.html`).
  - Synchronized camera choreography at automatic Day → Golden Hour transition pagdating ng alas-syete ng gabi.
- **Background SFX & BGM Mixing (Web Audio API)**:
  - May built-in procedural **lo-fi café chords (BGM)**, soft **city plaza ambience**, at timed **SFX cues** (`bell`, `ice`, `cash`, `coin`, `chime`, `reveal`) na may ON/OFF toggle (`BGM + City & Café SFX`).
  - Gumagana kahit offline / `file://` nang walang extra audio files.
- **Subtitles / Captions Overlay**:
  - Bottom-anchored **Taglish subtitles** sa loob ng 9:16 phone frame na may speaker pill (**MARCO**, **CARLO**, **BEA**) at ON/OFF toggle (`Subtitles (Taglish)`).

## ⏳ Natitirang Optional Next Steps
- [ ] **Final Offline MP4 Video Export**: Interactive 3D web preview pa lang ito (`index.html` & `PREVIEW_STUDIO.html`). Kung kailangan mo ng actual `.mp4` file para i-upload diretso sa TikTok/Reels/Shorts, pwede itong i-screen-record habang naka-**Play Story**, o i-render offline gamit ang machine na may `ffmpeg` + Playwright.
- [ ] **Pre-mixed Standalone Audio Track (Optional)**: Pwede ring gumawa ng isang pre-mixed `.mp3`/`.wav` file gamit ang `audio/sound.py` at `audio/sfxlib.py` kung gusto mo ng custom recorded café SFX/music imbes na procedural Web Audio BGM.
- [ ] **Rename Folder (Optional)**: Naka-`projects/taas_coffee_vs_55_cart/` pa rin ang folder path para hindi masira ang existing links/bookmarks; pwede itong i-rename later kung gusto mo.
