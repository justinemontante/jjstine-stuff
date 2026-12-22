# JJ Stine Studio · Modular Source (`assets/studio_src/`)

Place this folder inside `jj-stine-stuff/assets/studio_src/`.
Run `python3 build_studio.py` anytime to rebuild the standalone `assets/studio.html` (no server/CORS issues in Canvas or double-click).

## Quick Edit Map
- `index.html`: Sidebar HTML layout, mode tabs, 135-character dropdown, `Dynamic 3D Camera Turn` checkbox, `Drone Camera` selector.
- `styles/normandy_panel.css`: Dark theme styling for the merged character controls panel.
- `characters/bootstrap.js`: Global transparent-background flags (`__THREE_BG_ACTIVE__`, `__NORM_EXTERNAL_LOOP__`) and rAF shim.
- `characters/roster.js`: All 135 character options (12 core roles + 112 `PINOY_ROSTER` + 11 body overrides), body builds (`BODY_PRESETS`), leg presets (`LEG_PRESETS`), and Pinoy overrides.
- `characters/lipsync.js`: Crisp fast discrete viseme lip-sync (`drawTalkMouth()`).
- `characters/engine.js`: Main 2D Canvas pose/rig/turn renderer (includes full-length side/3/4/back arms and dynamic `window.__NORM_FOOT_Y__`).
- `characters/code_editor.js`: Live Code editor tab bindings.
- `characters/tabs.js`: Sub-tab navigation (`Pose`, `Head`, `Style`, `Tune`, `Code`) and quick-pose buttons.
- `scene3d/pinoy_bahay.js`: Pinoy bahay environment pack (untouched).
- `scene3d/giant_oak.js`: Giant oak tree environment pack (untouched).
- `scene3d/app_module.js`: Three.js 160 scene, `footAnchor` shoe-pivoted billboard tilt, Dynamic 3D Camera Turn, and Drone Camera presets.
- `scene3d/head_pose_qa.js`: Head-pose QA helper.
