# Project Status — TAAS ₱120 vs ₱55 Coffee Cart

Heto ang checklist ng mga **nagawa na** at **hindi pa nagagawa** para sa `projects/taas_coffee_vs_55_cart/`.

## ✅ Nagawa Na (Completed)
- **3D Scene & Characters (`index.html`, `scene_config.json`)**:
  - 9:16 Three.js preview na may 4 camera presets (`ref`, `taas`, `cart55`, `golden`).
  - Lahat ng 7 Toon Look characters (TAAS customer, TAAS barista, Migs/Carlo vendor, worker with hardhat, green cardigan customer, yellow customer, pink passerby).
  - Dalawang coffee stalls (TAAS ₱120 stall & ₱55 mobile cart) na may props at lighting moods (Day & Golden Hour).
- **Surroundings & City Skyline**:
  - Pinalawak ang plaza ground (`120x120`) para hindi putol kapag nag-o-orbit.
  - Dinagdagan ng city street/curb sa harap at 7 karagdagang city buildings sa kaliwa, kanan, at likuran.
- **Audio Narration Integration (`audio/narration.mp3`)**:
  - In-extract at nilapat ang ElevenLabs narration (`audio/narration.mp3`).
  - Nilagyan ng **Story Narration (Audio)** player sa sidebar (Play/Pause, Restart, Seek bar).
- **Animations**:
  - Synchronized camera choreography habang nagpe-play ang narration.
  - Character breathing, talking sway, at gentle walking animation para sa pink passerby.

## ⏳ Hindi Pa Nagagawa (Remaining / Next Steps)
- [ ] **Lip-sync / Mouth Animation**: Wala pang actual mouth/jaw movement sync sa boses ng narration.
- [ ] **Background SFX & BGM Mixing**: Hindi pa nakalapat ang ambient city sounds, ice clink, at background music gamit ang `audio/sfxlib.py` / `audio/sound.py`.
- [ ] **Stall Name Texture Update**: Kung gusto mong gawing **ALTA COFFEE** ang nakasulat sa 3D sign ng stall (imbes na `TAAS`), kailangan pang i-update ang canvas texture sa `index.html` at `build_preview.py`.
- [ ] **Final MP4 Video Render**: Hindi pa na-render sa final `.mp4` video file (sa ngayon ay interactive 3D web preview pa lang).
- [ ] **Subtitles / Captions Overlay**: Wala pang on-screen Taglish subtitles habang tumutugtog ang narration.
