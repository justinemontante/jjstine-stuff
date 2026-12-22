#!/usr/bin/env python3
"""Build standalone interactive PREVIEW_STUDIO.html (exact v16 layout, embedded audio + studio rig + verified 3D props)."""
import base64, json, pathlib, re

ROOT = pathlib.Path(r"c:\Users\Justin\Downloads\jj-stine-stuff-v16")
SRC  = ROOT / "jj-stine-stuff" / "assets"
OUT  = ROOT / "three_sisters_anim"
WEB  = OUT / "web"

def strip_esm_prop(code, prop_id):
    # Convert ES module `export const ASSET_META = ...; export function buildAsset(THREE) { ... }` to window.__PROPS__[id]
    c = re.sub(r"export\s+const\s+ASSET_META\s*=\s*\{.*?\};", "", code, count=1, flags=re.S)
    c = re.sub(r"export\s+function\s+buildAsset\s*\(", "function buildAsset(", c, count=1)
    return f"window.__PROPS__['{prop_id}'] = (() => {{\n{c}\nreturn buildAsset;\n}})();\n"

# 1. Embed verified studio props (Rule #17!)
prop_ids = [
    "coconut_palm_classic",
    "coconut_palm_tall_lean",
    "coconut_palm_twin",
    "broadleaf_oak_tree",
    "orchard_apple_tree",
    "orchard_fruit_tree",
    "toon_leafy_tree",
    "toon_tree_mayabong",
    "toon_tree_malaki",
    "toon_tree_payat",
    "pinoy_tandang_manok",
    "pinoy_palengke_crate",
]
props_bundle = "window.__PROPS__ = window.__PROPS__ || {};\n"
for pid in prop_ids:
    pfile = SRC / "props" / f"{pid}.js"
    props_bundle += strip_esm_prop(pfile.read_text(encoding="utf-8"), pid)
(WEB / "props_bundle.js").write_text(props_bundle, encoding="utf-8")

# 2. Assemble studio.html character engine (Rule #20 Direct Embed Lock!)
engine = (SRC / "studio_src/characters/engine.js").read_text(encoding="utf-8")
roster = (SRC / "studio_src/characters/roster.js").read_text(encoding="utf-8")
# Remove eyeglasses from Aling Lorna per user request!
roster = re.sub(r'("aling_lorna":\{[^}]*?"glasses":)"[^"]*"', r'\1"none"', roster)
lipsync = (SRC / "studio_src/characters/lipsync.js").read_text(encoding="utf-8")
grips = (SRC / "studio_src/characters/grips.js").read_text(encoding="utf-8")
char_js = engine.replace("{{CHAR_ROSTER_BLOCK}}", roster.strip()).replace("{{CHAR_LIPSYNC_BLOCK}}", lipsync.strip())

# Clean 2-arm animated acting hook ONLY in bundled preview (keeps studio_src/ untouched, ZERO 3rd arm!)
_arm_helper = """
function __drawCustomArms__(poseName, t, _btw, sidePass) {
  const s = (v) => v * _btw;
  const wv = Math.sin(t * 7.5);
  const fast = Math.sin(t * 14.0);
  const slow = Math.sin(t * 3.2);
  // sidePass: 'back' (far right arm behind turning torso) | 'front' (near left arm) | 'both' (front view)
  const doL = (sidePass === 'both' || sidePass === 'front');
  const doR = (sidePass === 'both' || sidePass === 'back');
  const arm = (x0,y0,cx,cy,x1,y1,ang,grip='fist') => {
    drawCurvedLimb(x0, y0, cx, cy, x1, y1, 15, -1);
    drawWeldingGlove(x1, y1 + 2, ang, 0.96, false, grip);
  };
  switch (poseName) {
    case 'dig': {
      // Locked 2-hand grip + EXACT canvas-space hand anchors exported for 3D shovel lock!
      const ph = (t * 0.78) % 1.0;
      let uHx, uHy, lHx, lHy;
      if (ph < 0.30) {
        const p = ph / 0.30;
        const sm = p * p * (3 - 2 * p);
        uHx = s(-14) + sm * 12; uHy = 42 + sm * 24;
        lHx = s(76)  + sm * 16; lHy = 78 + sm * 30;
      } else if (ph < 0.62) {
        // Phase 2: Lift shaft nearly horizontal/slightly upward so 3D steel blade + soil heap rise CLEARLY above mound!
        const p = (ph - 0.30) / 0.32;
        const sm = p * p * (3 - 2 * p);
        uHx = s(-2) - sm * 10; uHy =  66 - sm * 28;
        lHx = s(92) + sm * 12; lHy = 108 - sm * 78;
      } else {
        // Phase 3: Raise blade cleanly for throw arc!
        const p = (ph - 0.62) / 0.38;
        const sm = 1 - Math.pow(1 - p, 2);
        uHx = s(-12) + sm * 18; uHy = 38 - sm * 14;
        lHx = s(104) + sm * 18; lHy = 30 - sm * 22;
      }
      window.__HAND_ANCHORS__ = window.__HAND_ANCHORS__ || {};
      const _mat = ctx.getTransform ? ctx.getTransform() : null;
      const _tp = (hx, hy) => _mat ? { x: _mat.a*hx + _mat.c*hy + _mat.e, y: _mat.b*hx + _mat.d*hy + _mat.f } : null;
      if (doR) {
        arm(s(82), -56, s(114), 24, lHx, lHy, 28, 'pole_hold');
        const pL = _tp(lHx, lHy + 2);
        if (pL) window.__HAND_ANCHORS__.lower = pL;
      }
      if (doL) {
        arm(s(-84), -58, s(-62), 34, uHx, uHy, 24, 'pole_hold');
        const pU = _tp(uHx, uHy + 2);
        if (pU) window.__HAND_ANCHORS__.upper = pU;
      }
      return true;
    }
    case 'yell_point':
      if (doL) arm(s(-88), -62, s(-148), 18, s(-96), 88, 125, 'fist'); // hand firmly on hip!
      if (doR) arm(s(86), -58, s(156), -84 + fast*8, s(226), -112 + fast*10, -34, 'point');
      return true;
    case 'hands_hip':
      if (doL) arm(s(-88), -62, s(-154), 16, s(-92), 86, 120, 'fist');
      if (doR) arm(s(88), -62, s(154), 16, s(92), 86, 60, 'fist');
      return true;
    case 'smirk_thumbs':
      if (doL) arm(s(-88), -62, s(-152), 18, s(-94), 86, 122, 'fist');
      if (doR) arm(s(86), -58, s(158), 12 + slow*6, s(166), -66 + slow*8, -68, 'thumbs_up');
      return true;
    case 'explain':
      if (doL) arm(s(-88), -60, s(-152), 24 + wv*12, s(-158), -12 + wv*16, -42, 'open_palm');
      if (doR) arm(s(88), -60, s(152), 24 - wv*12, s(158), -12 - wv*16, -138, 'open_palm');
      return true;
    case 'shrug':
      if (doL) arm(s(-88), -58, s(-166), 34, s(-172), -24 + slow*8, -50, 'shrug_palm');
      if (doR) arm(s(88), -58, s(166), 34, s(172), -24 - slow*8, -130, 'shrug_palm');
      return true;
    case 'point_plot':
      if (doL) arm(s(-88), -62, s(-148), 18, s(-92), 86, 120, 'fist');
      if (doR) arm(s(86), -56, s(162), -10 + slow*6, s(212), 22 + slow*10, 26, 'point');
      return true;
    case 'cheer':
      if (doL) arm(s(-86), -60, s(-156), -110 + fast*12, s(-136), -192 + fast*16, -78, 'open_palm');
      if (doR) arm(s(86), -60, s(156), -110 - fast*12, s(136), -192 - fast*16, -102, 'open_palm');
      return true;
    case 'carry_harvest':
      if (doL) arm(s(-88), -58, s(-132), 28, s(-56), 54 + slow*5, 18, 'cup_hold');
      if (doR) arm(s(88), -58, s(132), 28, s(56), 54 - slow*5, 162, 'cup_hold');
      return true;
    case 'scratch_head':
      // EXACTLY 2 ARMS: left on hip, right bent UP scratching behind hat/salakot!
      if (doL) arm(s(-88), -62, s(-150), 18, s(-92), 86, 120, 'fist');
      if (doR) arm(s(84), -62, s(176), -96, s(76), -196 + fast*12, -148, 'open_palm');
      return true;
    case 'panic':
      if (doL) arm(s(-86), -58, s(-168), -68 + fast*14, s(-132), -148 + fast*18, -62, 'open_palm');
      if (doR) arm(s(86), -58, s(168), -68 - fast*14, s(132), -148 - fast*18, -118, 'open_palm');
      return true;
    default:
      return false;
  }
}
"""
_front_old = """      // Left matching smooth J-curved arm (hugging torso down toward lower hem)
      drawCurvedLimb(-88 * _btw, -66, -118 * _btw, 32, -114 * _btw, 122, 15, -1);
      drawWeldingGlove(-114 * _btw, 124, 96, 0.96, false, 'fist');
      // Right matching arm (balanced idle stand; raises only for wave pose)
      if (state.pose === 'wave') {
        const wv = animOn ? Math.sin(t * 6.5) * 14 : 0;
        drawSleeveArm(102, -40, -18, 1.0, true, [180, -96], [225 + wv, -162], 15, -1, () => drawWeldingGlove(226 + wv, -166, -62 + wv * 0.6, 0.96, false, 'open'));
      } else {
        drawCurvedLimb(88 * _btw, -66, 118 * _btw, 32, 114 * _btw, 122, 15, -1);
        drawWeldingGlove(114 * _btw, 124, 84, 0.96, false, 'fist');
      }"""
_front_new = """      if (!window.__ARM_POSE__ || !__drawCustomArms__(window.__ARM_POSE__, t, _btw, 'both')) {
        drawCurvedLimb(-88 * _btw, -66, -118 * _btw, 32, -114 * _btw, 122, 15, -1);
        drawWeldingGlove(-114 * _btw, 124, 96, 0.96, false, 'fist');
        if (state.pose === 'wave') {
          const wv = animOn ? Math.sin(t * 6.5) * 14 : 0;
          drawSleeveArm(102, -40, -18, 1.0, true, [180, -96], [225 + wv, -162], 15, -1, () => drawWeldingGlove(226 + wv, -166, -62 + wv * 0.6, 0.96, false, 'open'));
        } else {
          drawCurvedLimb(88 * _btw, -66, 118 * _btw, 32, 114 * _btw, 122, 15, -1);
          drawWeldingGlove(114 * _btw, 124, 84, 0.96, false, 'fist');
        }
      }"""
_turn_back_old = """      drawCurvedLimb(fX0, fY0, fCX, fCY, fX1, fY1, 15, -1);
      drawWeldingGlove(fX1, fY1 + 2, lerp(84, 62), lerp(0.96, 0.94), false, 'fist');"""
_turn_back_new = """      if (!window.__ARM_POSE__ || !__drawCustomArms__(window.__ARM_POSE__, t, _btw, 'back')) {
        drawCurvedLimb(fX0, fY0, fCX, fCY, fX1, fY1, 15, -1);
        drawWeldingGlove(fX1, fY1 + 2, lerp(84, 62), lerp(0.96, 0.94), false, 'fist');
      }"""
_turn_front_old = """      drawCurvedLimb(nX0, nY0, nCX, nCY, nX1, nY1, 15, -1);
      drawWeldingGlove(nX1, nY1 + 2, lerp(96, 68), 0.96, false, 'fist');"""
_turn_front_new = """      if (!window.__ARM_POSE__ || !__drawCustomArms__(window.__ARM_POSE__, t, _btw, 'front')) {
        drawCurvedLimb(nX0, nY0, nCX, nCY, nX1, nY1, 15, -1);
        drawWeldingGlove(nX1, nY1 + 2, lerp(96, 68), 0.96, false, 'fist');
      }"""
assert _front_old in char_js and _turn_back_old in char_js and _turn_front_old in char_js, "arm hook anchor missing!"
char_js = _arm_helper + char_js.replace(_front_old, _front_new, 1).replace(_turn_back_old, _turn_back_new, 1).replace(_turn_front_old, _turn_front_new, 1)
# Never force Sergeant's green welding goggles onto Pinoy/farmer cast during hunch/digging!
char_js = char_js.replace("state.gogglesDown = true;\n    state.headPitch = state.headPitch || -16;", "state.gogglesDown = false;\n    state.headPitch = state.headPitch || -16;")

# 3. Audio envelope & base64 audio_mixed.mp3 (narration + SFX + ambience!)
env_json = (OUT / "audio_env.json").read_text(encoding="utf-8")
aud_path = (OUT / "audio_mixed.mp3") if (OUT / "audio_mixed.mp3").exists() else (OUT / "audio.mp3")
aud_b64 = base64.b64encode(aud_path.read_bytes()).decode("ascii")
print(f"Embedding audio: {aud_path.name} ({aud_path.stat().st_size:,} bytes)")
three_js = (WEB / "three_bundle.js").read_text(encoding="utf-8")
scene_js = (WEB / "scene_main.js").read_text(encoding="utf-8")

html = f"""<!doctype html>
<html lang="tl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>The Three Sisters — Aling Lorna &amp; Mang Karyo (JJ Stine v16 Studio)</title>
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{ width: 100vw; height: 100vh; overflow: hidden; background: #0b0f17; color: #e2e8f0; font-family: system-ui, -apple-system, sans-serif; }}
  .studio {{ display: grid; grid-template-columns: 1fr 310px; width: 100vw; height: 100vh; }}
  @media (max-width: 820px) {{ .studio {{ grid-template-columns: 1fr; grid-template-rows: 1fr 220px; }} }}
  .stage-wrap {{ display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 12px; background: radial-gradient(circle at 50% 35%, #162032, #0b0f17 72%); overflow: hidden; }}
  .phone-frame {{ height: calc(100% - 76px); aspect-ratio: 9 / 16; border-radius: 14px; overflow: hidden; border: 2px solid #2a3446; box-shadow: 0 22px 60px rgba(0,0,0,0.65); background: #000; position: relative; }}
  #out {{ width: 100%; height: 100%; display: block; }}
  #gl, #normandy-c {{ display: none; }}
  .transport {{ width: min(640px, 96%); background: #121826; border: 1px solid #243044; border-radius: 12px; padding: 8px 12px; display: flex; flex-direction: column; gap: 6px; }}
  .t-row {{ display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }}
  .t-btn {{ background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 7px; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }}
  .t-btn:hover {{ border-color: #facc15; color: #fef08a; }}
  .t-btn.active {{ background: #facc15; color: #0f172a; border-color: #facc15; }}
  #scrubber {{ flex: 1; accent-color: #facc15; cursor: pointer; min-width: 120px; }}
  .readout {{ font-size: 11px; color: #94a3b8; font-variant-numeric: tabular-nums; }}
  .sidebar {{ background: #121826; border-left: 1px solid #243044; padding: 14px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }}
  .sb-title {{ font-size: 16px; font-weight: 900; color: #facc15; letter-spacing: -0.01em; }}
  .sb-sub {{ font-size: 11px; color: #94a3b8; line-height: 1.4; }}
  #shots {{ display: flex; flex-direction: column; gap: 5px; }}
  .shot-btn {{ display: flex; align-items: center; gap: 8px; text-align: left; background: #0f1623; color: #cbd5e1; border: 1px solid #1e293b; border-radius: 8px; padding: 7px 9px; font-size: 11.5px; cursor: pointer; }}
  .shot-btn:hover {{ border-color: #38bdf8; color: #f8fafc; }}
  .shot-btn.active {{ background: rgba(250,204,21,0.14); border-color: #facc15; color: #fef08a; font-weight: 700; }}
  .shot-btn .st {{ font-variant-numeric: tabular-nums; color: #38bdf8; font-weight: 800; min-width: 38px; }}
  .kit-note {{ margin-top: auto; background: #0d1320; border: 1px solid #1f2b3f; border-radius: 8px; padding: 9px; font-size: 11px; color: #94a3b8; line-height: 1.45; }}
  .kit-note b {{ color: #38bdf8; }}
</style>
</head>
<body>
<div class="studio">
  <div class="stage-wrap">
    <div class="phone-frame">
      <canvas id="out" width="720" height="1280"></canvas>
      <canvas id="gl" width="720" height="1280"></canvas>
      <canvas id="normandy-c" width="1000" height="1000"></canvas>
    </div>
    <div class="transport">
      <div class="t-row">
        <button id="btn-play" class="t-btn active">▶ Play</button>
        <button id="btn-mute" class="t-btn">🔊 Sound</button>
        <input id="scrubber" type="range" min="0" max="3183" value="0" />
      </div>
      <div class="t-row" style="justify-content:space-between;">
        <div class="t-row" style="gap:4px;">
          <button class="t-btn spd-btn" data-spd="0.5">0.5×</button>
          <button class="t-btn spd-btn active" data-spd="1">1×</button>
          <button class="t-btn spd-btn" data-spd="2">2×</button>
        </div>
        <span id="time-readout" class="readout">0:00.0 / 1:46.1</span>
        <span id="frame-readout" class="readout">f 0 / 3183</span>
      </div>
    </div>
  </div>
  <div class="sidebar">
    <div class="sb-title">🌽 The Three Sisters</div>
    <div class="sb-sub">Aling Lorna &amp; Mang Karyo · 106.1s · 17 Continuous 3D Shots · JJ Stine v16 Rig · Glass Soil Nitrogen (N₂) Cutaway</div>
    <div id="shots"></div>
    <div class="kit-note">
      <b>AMD Radeon GPU Render:</b> Patakbuhin ang <code>RUN_ME.bat</code> sa <code>three_sisters_anim/</code> para mag-render ng final MP4 gamit ang hardware D3D11 + <code>h264_amf</code> GPU encoding!
    </div>
  </div>
</div>
<audio id="aud" preload="auto" src="data:audio/mpeg;base64,{aud_b64}"></audio>
<script>
window.__THREE_BG_ACTIVE__ = true;
window.__NORM_EXTERNAL_LOOP__ = true;
window.__TOON_STYLE__ = true;
window.__AUDIO_ENV__ = {env_json};
// Safe DOM shim for unused studio sidebar listeners inside engine.js
const _origGet = document.getElementById.bind(document);
const _noopEl = () => ({{
  addEventListener() {{}}, classList: {{ add(){{}}, remove(){{}}, toggle(){{}} }},
  dataset: {{}}, style: {{}}, value: '', textContent: '', innerHTML: '', checked: false,
  options: [], selectedIndex: 0, appendChild() {{}}, setAttribute() {{}},
  querySelectorAll() {{ return []; }}, querySelector() {{ return null; }},
}});
document.getElementById = (id) => _origGet(id) || _noopEl();
</script>
<script>{three_js}</script>
<script>{props_bundle}</script>
<script>{char_js}</script>
<script>{grips}</script>
<script>{scene_js}</script>
</body>
</html>
"""

out_html = OUT / "PREVIEW_STUDIO.html"
out_html.write_text(html, encoding="utf-8")
print(f"Built {out_html} ({len(html):,} bytes)")
