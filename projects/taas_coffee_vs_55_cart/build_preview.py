#!/usr/bin/env python3
"""Build self-contained projects/taas_coffee_vs_55_cart/PREVIEW_STUDIO.html
embedding the real JJ Stine character engine (assets/studio_src/characters/*)
and verified 3D tree modules (coconut_palm_classic.js, broadleaf_oak_tree.js).
"""
from pathlib import Path
import base64
import json
import re

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
CHAR_DIR = REPO / "assets" / "studio_src" / "characters"
PROPS_DIR = REPO / "assets" / "props"
AUDIO_PATH = HERE / "audio" / "narration.mp3"
TIMELINE_PATH = HERE / "audio" / "story_timeline.json"

engine = (CHAR_DIR / "engine.js").read_text(encoding="utf-8")
roster = (CHAR_DIR / "roster.js").read_text(encoding="utf-8")
roster += "\nPINOY_ROSTER.office_blue = Object.assign({}, PINOY_ROSTER.youth_jomar, { name: 'Office', shirt: 'polo_barong', top: ['#7fc0f5', '#55a4ee', '#2f86dc', '#1f6cbd', '#175296'], bot: ['#3a3f4a', '#262a33'] });\n"
import re as _re
engine, _n = _re.subn(r"(function drawCurvedLimb\([^)]*\)\s*\{)", r"\1\n  if (y1 > 820) { cx += (x1 >= 256 ? 20 : -20); width *= 0.85; }", engine)
assert _n == 1
engine, _m = _re.subn(r"(function drawLimb\(([A-Za-z_]+)[^)]*\)\s*\{)", r"\1\n  { const A = \2[0], Z = \2[\2.length - 1]; if (Z[1] >= 260 && A[1] < Z[1] - 40) { const K = window.__GAIT != null && \2.length === 3 ? \2[1] : null; const H = K ? [(Math.abs(Z[0]) < 1 ? A[0] : Z[0]) < 0 ? -22 : 22, A[1]] : A; const lift = Math.max(0, 322 - Z[1]); const cx = K ? (H[0] + Z[0]) / 2 + 40 + 1.2 * lift : (A[0] + Z[0]) / 2 + (A[0] < 0 ? -20 : 20), cy = K ? (A[1] + Z[1]) / 2 : (A[1] + Z[1]) / 2; \2 = Array.from({ length: 17 }, (_, i) => { const u = i / 16, v = 1 - u; return [v * v * H[0] + 2 * v * u * cx + u * u * Z[0], v * v * A[1] + 2 * v * u * cy + u * u * Z[1]]; }); width *= K ? 1.45 : 1.75; } }", engine, count=1)
engine, _k = _re.subn(r"(function drawBoot\(x, y, dir = 1, rotDeg = 0, view = 'side'\)\s*\{)", r"\1\n  ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#141114'; ctx.beginPath(); ctx.ellipse(dir * 10, 4, 27, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return;", engine, count=1)
assert _k == 1
for _a, _b in (("-(state.eyeLookY || 0)", "-(window.__LOOKY || state.eyeLookY || 0)"), ("Math.min(22, state.headPitch || 0)", "Math.min(22, window.__PITCH || state.headPitch || 0)")):
    assert _a in engine
    engine = engine.replace(_a, _b)
# warmer, browner skin for every character
_sk = "function getSkinStops() {"
assert engine.count(_sk) == 1
engine = engine.replace(_sk, "function getSkinStops() { return _baseSkinStops().map((h) => '#' + [1, 3, 5].map((i, c) => Math.round(parseInt(h.slice(i, i + 2), 16) * [0.86, 0.74, 0.63][c]).toString(16).padStart(2, '0')).join('')); }\nfunction _baseSkinStops() {")
_a = "if ((_hg !== 'none' || _hp !== 'none') && _sideOk"
assert _a in engine
engine = engine.replace(_a, _a + " && !(window.__CUPSKIP > 0 && window.__CUPSKIP--)")
# from behind, arms reach as far down as they do from the front
for _a, _b in (('98 + armSway * 0.3, 14', '126 + armSway * 0.3, 14'), ('100 + armSway * 0.3, 96', '128 + armSway * 0.3, 96'),
               ('_rHandX, 102, 15', '_rHandX, 130, 15'), ('(_rHandX, 104,', '(_rHandX, 132,'),
               ('102 - lArmLift, 14', '130 - lArmLift, 14'), ('104 - lArmLift', '132 - lArmLift'),
               ('102 - rArmLift, 14', '130 - rArmLift, 14'), ('104 - rArmLift', '132 - rArmLift')):
    assert _a in engine, _a
    engine = engine.replace(_a, _b)
engine, _sk = _re.subn(r"(function getSkinStops\(\)\s*\{)", r"\1 return ['#ffffff', '#f7f5f8', '#dedae3'];", engine, count=1)
assert _sk == 1
# no star eyes or sparkles on anyone
_a = "} else if (expr === 'excited') {"
assert _a in engine
engine = engine.replace(_a, "} else if (expr === 'excited_star') {")
engine = engine.replace("ctx.beginPath(); ctx.arc(eX + 68, -24, 7, 0, Math.PI * 2); ctx.fill();", "")
# nobody wears glasses
engine, _g1 = _re.subn(r"if \(sp\.glasses && sp\.glasses !== 'none' && !isBack\) \{", "if (false) {", engine)
engine, _g2 = _re.subn(r"if \(!isBack\) \{(\s*// Classic rounded spectacles)", r"if (false) {\1", engine)
engine, _g3 = _re.subn(r"if \(!isBack\) \{(\s*const gx = isSide)", r"if (false) {\1", engine)
assert _g1 and _g2 and _g3
_band = "_drawCurvedBand(-114, 9, curveBow * 0.6, 'rgba(255,255,255,0.75)', null);"
assert _band in engine
engine = engine.replace(_band, "")
assert _m == 1
engine, _h = _re.subn(r"(function drawHead\(hx, hy, tiltDeg, expr, isSide = false\)\s*\{)", r"\1\n  if (window.__HEADYAW && !window.__inHead) { window.__inHead = true; ctx.save(); if (window.__HEADYAW < 0) { ctx.translate(hx * 2, 0); ctx.scale(-1, 1); } drawHeadAngle(hx, hy, tiltDeg, expr, Math.abs(window.__HEADYAW)); ctx.restore(); window.__inHead = false; return; }", engine, count=1)
assert _h == 1
def _sub(a, b):
    global engine
    assert engine.count(a) == 1, a
    engine = engine.replace(a, b)
_sub("const wc = getWalkCfg();\r\n    const cyc = bakeP" if "const wc = getWalkCfg();\r\n    const cyc = bakeP" in engine else "const wc = getWalkCfg();\n    const cyc = bakeP",
     ("const G = window.__GAIT; const wc = G == null ? getWalkCfg() : Object.assign({}, getWalkCfg(), { strideLen: 98, kneeSpread: 36, lift: 42, armSwing: 46, bob: 9, crouchY: 0, lean: 0 });" + ("\r\n" if "\r\n" in engine else "\n") + "    const cyc = bakeP"))
_sub("const goingLeft = cyc >= 4.2;", "const goingLeft = G == null ? cyc >= 4.2 : !!window.__GAITLEFT;")
_sub("const stride = walkU * Math.PI * 4;\r\n    const stepL" if "\r\n" in engine else "const stride = walkU * Math.PI * 4;\n    const stepL", "const stride = G == null ? walkU * Math.PI * 4 : G * Math.PI * 2;\n    const stepL")
_sub("(sideLean + state.extraLean + stepL * (state.walkStyle === 'brisk' ? 5.2 : 3.8))", "(G != null ? 0 : sideLean + state.extraLean + stepL * (state.walkStyle === 'brisk' ? 5.2 : 3.8))")
# served customer: face turned further toward the walking direction, cup held out in front
_sub("const eX = isSide ? 34 : 0;", "const eX = isSide ? (window.__PROFILE ? 64 : 34) : 0;")
_sub("const fx = goingLeft ? -walkX : walkX;", "const fx = G != null ? 0 : (goingLeft ? -walkX : walkX);")
for _a, _b in [("const fEndY = 114 - fSwingY;", "const fEndY = (G != null ? 202 : 114) - fSwingY;"), ("96 * _btw + fSwingX * 0.45, 44,", "96 * _btw + fSwingX * 0.45, G != null ? 90 : 44,"), ("const nEndY = 128 - nSwingY;", "const nEndY = (G != null ? 222 : 128) - nSwingY;"), ("-68 * _btw + nSwingX * 0.35, 62,", "-68 * _btw + nSwingX * 0.35, G != null ? 110 : 62,")]:
    _sub(_a, _b)
_a = engine.index("state.pose === 'walk_side') {"); _b = engine.index("state.pose === 'kneel_front'", _a)
_ws = engine[_a:_b]
for _o, _n in [('const nEndX = ', 'const nEndX = window.__PROFILE ? 122 * _btw : '),
               ('const nEndY = ', 'const nEndY = window.__PROFILE ? 36 : '),
               ('drawWeldingGlove(nEndX,', "if (window.__PROFILE) { ctx.save(); ctx.fillStyle = '#c89b6a'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(nEndX - 30, nEndY - 52); ctx.lineTo(nEndX + 30, nEndY - 52); ctx.lineTo(nEndX + 21, nEndY + 28); ctx.lineTo(nEndX - 21, nEndY + 28); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(nEndX - 34, nEndY - 62, 68, 14); ctx.strokeRect(nEndX - 34, nEndY - 62, 68, 14); ctx.restore(); } " + 'drawWeldingGlove(nEndX,')]:
    assert _ws.count(_o) == 1, _o
    _ws = _ws.replace(_o, _n)
engine = engine[:_a] + _ws + engine[_b:]
engine, _r = _re.subn(r"(function drawCurvedLimb\([^)]*\)\s*\{)", r"\1\n  if (window.__NORARM && x1 > 0 && y1 < 200) return; if (window.__NOLARM && x1 < 0 && y1 < 200) return;", engine, count=1)
engine, _w = _re.subn(r"(function drawWeldingGlove\([^)]*\)\s*\{)", r"\1\n  if (window.__NORARM && x > 0) return; if (window.__NOLARM && x < 0) return;", engine, count=1)
assert _r == 1 and _w == 1
engine, _t = _re.subn(r"(function drawHead\([^)]*\)\s*\{)", r"\1\n  tiltDeg += window.__HEADTILT || 0;", engine, count=1)
assert _t == 1
_hair = "if (!isBack && sp.hat === 'none' && !String(sp.hair).startsWith('bald')) {\n ctx.save(); ctx.lineCap = 'round';\n for (let i = -4; i <= 4; i++) { ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.20)' : 'rgba(150,140,160,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(i * 6, -124); ctx.quadraticCurveTo(i * 19, -108, i * 21, -56 - Math.abs(i) * 2); ctx.stroke(); }\n ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-66, -92); ctx.quadraticCurveTo(-38, -117, 2, -116); ctx.stroke(); ctx.restore(); }\n  "
_i = engine.index("// Glasses (clean subtle lenses!)", engine.index("function drawRosterHeadwear"))
engine = engine[:_i] + _hair + engine[_i:]
for _s in ("-", ""):
    _a = "drawLimb([[%shipSpread, hipY], [%skneeX, kneeY], [%sbootX, bootY - 6]], 16, true, -1);" % (_s, _s, _s)
    assert _a in engine
    engine = engine.replace(_a, _a.replace("[%skneeX, kneeY]" % _s, "[%s(kneeX + 24), kneeY]" % _s))
lipsync = (CHAR_DIR / "lipsync.js").read_text(encoding="utf-8")
grips = (CHAR_DIR / "grips.js").read_text(encoding="utf-8")

# Allow deterministic viseme selection ('M', 'EE', 'OH', 'AH') during offscreen sprite baking
lipsync = lipsync.replace(
    "const v = SEQ[step];",
    "const v = window.__FORCE_VISEME__ || SEQ[step];"
)

drawing_code = (
    engine
    .replace("{{CHAR_ROSTER_BLOCK}}", roster.strip())
    .replace("{{CHAR_LIPSYNC_BLOCK}}", lipsync.strip())
)

audio_data_uri = ""
if AUDIO_PATH.exists():
    b64 = base64.b64encode(AUDIO_PATH.read_bytes()).decode("ascii")
    audio_data_uri = f"data:audio/mpeg;base64,{b64}"

timeline_data = {"subtitles": [], "envelope": [0], "envelopeHz": 10, "duration": 121.97}
if TIMELINE_PATH.exists():
    timeline_data = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
story_subs_json = json.dumps(timeline_data.get("subtitles", []), ensure_ascii=False)
story_env_json = json.dumps(timeline_data.get("envelope", [0]))

# Read pure ES tree modules and expose them as local functions for inline use
def wrap_prop_module(path: Path, fn_name: str) -> str:
    src = path.read_text(encoding="utf-8")
    src = re.sub(r"export\s+const\s+ASSET_META\s*=\s*\{[^}]*\};\s*", "", src)
    src = src.replace("export function buildAsset(THREE)", f"function {fn_name}(THREE)")
    return src.strip()

palm_code = wrap_prop_module(PROPS_DIR / "coconut_palm_classic.js", "buildCoconutPalmClassic")
oak_code = wrap_prop_module(PROPS_DIR / "broadleaf_oak_tree.js", "buildBroadleafOakTree")

HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" href="data:," />
<title>BGC Mayumi Tower — ALTA COFFEE ₱120 vs ₱55 Cart (PREVIEW_STUDIO)</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100vw; height: 100vh; overflow: hidden; background: #0b0f17; color: #e2e8f0; font-family: system-ui, -apple-system, sans-serif; }
  .studio { display: grid; grid-template-columns: 1fr 310px; width: 100vw; height: 100vh; }
  @media (max-width: 820px) { .studio { grid-template-columns: 1fr; grid-template-rows: 1fr 220px; } }
  body.render-mode .studio { display: block; width: 1080px; height: 1920px; }
  body.render-mode .stage-wrap { padding: 0; gap: 0; width: 1080px; height: 1920px; background: #1e293b; }
  body.render-mode .phone-frame { width: 1080px; height: 1920px; border-radius: 0; box-shadow: none; border: none; }
  body.render-mode .sidebar, body.render-mode .transport { display: none; }
  .stage-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 12px; background: radial-gradient(circle at 50% 35%, #162032, #0b0f17 72%); overflow: hidden; }
  .phone-frame { height: calc(100% - 76px); aspect-ratio: 9 / 16; border-radius: 14px; overflow: hidden; border: 2px solid #2a3446; box-shadow: 0 22px 60px rgba(0,0,0,0.65); background: #000; position: relative; }
  canvas#gl-canvas { display: block; width: 100% !important; height: 100% !important; }
  .transport { width: min(640px, 96%); background: #121826; border: 1px solid #243044; border-radius: 12px; padding: 8px 12px; display: flex; flex-direction: column; gap: 6px; }
  .t-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .t-btn { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 7px; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .t-btn:hover { border-color: #facc15; color: #fef08a; }
  .t-btn.active { background: #facc15; color: #0f172a; border-color: #facc15; }
  #scrubber { flex: 1; accent-color: #facc15; cursor: pointer; min-width: 120px; }
  .readout { font-size: 11px; color: #94a3b8; font-variant-numeric: tabular-nums; }
  .sidebar { background: #121826; border-left: 1px solid #243044; padding: 14px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
  .sb-title { font-size: 16px; font-weight: 900; color: #facc15; letter-spacing: -0.01em; }
  .sb-sub { font-size: 11px; color: #94a3b8; line-height: 1.4; }
  #shots { display: flex; flex-direction: column; gap: 5px; }
  .shot-btn { display: flex; align-items: center; gap: 8px; text-align: left; background: #0f1623; color: #cbd5e1; border: 1px solid #1e293b; border-radius: 8px; padding: 7px 9px; font-size: 11.5px; cursor: pointer; }
  .shot-btn:hover { border-color: #38bdf8; color: #f8fafc; }
  .shot-btn.active { background: rgba(250,204,21,0.14); border-color: #facc15; color: #fef08a; font-weight: 700; }
  .shot-btn .st { font-variant-numeric: tabular-nums; color: #38bdf8; font-weight: 800; min-width: 38px; }
  .kit-note { margin-top: auto; background: #0d1320; border: 1px solid #1f2b3f; border-radius: 8px; padding: 9px; font-size: 11px; color: #94a3b8; line-height: 1.45; }
  .kit-note b { color: #38bdf8; }
  #loading-ov { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px; background: rgba(11,15,23,0.92); color: #facc15; font-size: 13px; font-weight: 700; z-index: 20; transition: opacity 0.3s ease; }
  #loading-ov.hidden { opacity: 0; pointer-events: none; }
  .hud-top { display: none !important; position: absolute; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; align-items: center; pointer-events: none; z-index: 7; }
  .scene-pill { background: rgba(15, 23, 42, 0.80); color: #fde047; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.4px; border: 1px solid rgba(253, 224, 71, 0.42); backdrop-filter: blur(4px); }
  .frame-pill { background: rgba(15, 23, 42, 0.72); color: #e2e8f0; font-size: 10px; font-variant-numeric: tabular-nums; padding: 4px 8px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.12); }
  .chip-row { position: absolute; top: 13%; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; z-index: 7; pointer-events: none; opacity: 0; transition: opacity 0.25s ease; width: 92%; justify-content: center; }
  .chip-row.show { opacity: 1; }
  .info-chip { background: rgba(15, 23, 42, 0.88); border: 2px solid #facc15; border-radius: 12px; padding: 7px 11px; text-align: center; min-width: 82px; box-shadow: 0 8px 20px rgba(0,0,0,0.45); }
  .info-chip.blue { border-color: #38bdf8; }
  .info-chip.green { border-color: #a3e635; }
  .info-chip .val { font-size: 16px; font-weight: 900; color: #fef08a; line-height: 1.1; }
  .info-chip.blue .val { color: #7dd3fc; }
  .info-chip.green .val { color: #bef264; }
  .info-chip .lbl { font-size: 9px; font-weight: 800; color: #e2e8f0; letter-spacing: 0.06em; text-transform: uppercase; margin-top: 2px; }
  .overlay-badge { position: absolute; left: 50%; transform: translateX(-50%); bottom: 20%; z-index: 7; text-align: center; pointer-events: none; opacity: 0; transition: opacity 0.3s ease; width: 88%; }
  .overlay-badge.show { opacity: 1; }
  .title-card { background: linear-gradient(135deg, rgba(15, 23, 42, 0.94), rgba(55, 48, 30, 0.94)); border: 2.5px solid #facc15; border-radius: 16px; padding: 12px 16px; box-shadow: 0 12px 32px rgba(0,0,0,0.55); }
  .title-card .main { font-size: 20px; font-weight: 900; color: #fde047; letter-spacing: 0.8px; line-height: 1.15; }
  .title-card .sub { font-size: 12px; font-weight: 700; color: #f1f5f9; margin-top: 4px; }
  .hud-top, .chip-row, .overlay-badge { display: none !important; }
  #sub-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 8; }
</style>
</head>
<body>
<div class="studio">
  <div class="stage-wrap">
    <div class="phone-frame" id="stage">
      <div id="loading-ov">
        <div>Baking JJ Stine cast &amp; BGC Mayumi Tower…</div>
        <div style="font-size:11px;color:#94a3b8;font-weight:500;">Rule #25 Toon Look • Embedded Narration Audio • Real engine.js</div>
      </div>
      <div class="hud-top">
        <span class="scene-pill" id="scene-pill">SCENE 1 · AERIAL DIVE</span>
        <span class="frame-pill" id="frame-pill">F0000 / 0.00s</span>
      </div>
      <div class="chip-row" id="price-row">
        <div class="info-chip blue"><div class="val">₱55</div><div class="lbl">Carlo Cart</div></div>
        <div class="info-chip"><div class="val">₱120</div><div class="lbl">ALTA Bar</div></div>
      </div>
      <div class="chip-row" id="stats-row">
        <div class="info-chip blue"><div class="val">240</div><div class="lbl">Carlo Cups</div></div>
        <div class="info-chip"><div class="val">18</div><div class="lbl">ALTA Cups</div></div>
        <div class="info-chip green"><div class="val">50 / 50</div><div class="lbl">Split</div></div>
      </div>
      <div class="overlay-badge" id="title-badge">
        <div class="title-card">
          <div class="main">PRICE ANCHORING</div>
          <div class="sub">ALTA ₱120 vs Carlo ₱55</div>
        </div>
      </div>
      <canvas id="sub-canvas" width="1080" height="1920"></canvas>
    </div>
    <div class="transport">
      <div class="t-row">
        <button id="btn-play" class="t-btn">▶ Play</button>
        <button id="btn-mute" class="t-btn">🔊 Sound</button>
        <input id="scrubber" type="range" min="0" max="3659" value="0" />
      </div>
      <div class="t-row" style="justify-content:space-between;">
        <div class="t-row" style="gap:4px;">
          <button class="t-btn spd-btn" data-spd="0.5">0.5×</button>
          <button class="t-btn spd-btn active" data-spd="1">1×</button>
          <button class="t-btn spd-btn" data-spd="2">2×</button>
        </div>
        <span id="time-readout" class="readout">0:00.0 / 2:02.0</span>
        <span id="frame-readout" class="readout">f 0 / 3659</span>
      </div>
    </div>
  </div>

  <div class="sidebar">
    <div class="sb-title">☕ Mayumi Tower · ALTA vs ₱55</div>
    <div class="sb-sub">BGC Mayumi Tower · 122.0s · 10 Continuous 3D Shots · JJ Stine Rig · Embedded Narration Audio</div>
    <div id="shots"></div>
    <div class="kit-note">
      <b>AMD Radeon GPU Render:</b> Patakbuhin ang <code>RUN_ME.bat</code> sa <code>taas_coffee_vs_55_cart/</code> para mag-render ng final MP4!<br>
      <b>Controls:</b> I-drag para umikot, mag-wheel/pinch para zoom, at i-tap ang character para mag-focus close-up.
    </div>
  </div>
</div>
<audio id="narration-audio" src="{{AUDIO_DATA_URI}}" preload="auto"></audio>

<!-- Hidden offscreen canvas + minimal DOM stubs for unmodified engine.js -->
<div id="norm-stubs" style="display:none" aria-hidden="true">
  <canvas id="normandy-c" width="800" height="1000"></canvas>
  <select id="sel-character"></select>
  <span id="studio-title"></span>
  <input type="checkbox" id="chk-anim" checked />
  <input type="checkbox" id="chk-rim" />
  <input type="checkbox" id="chk-grit" />
  <input type="checkbox" id="chk-goggles" />
  <input type="range" id="rng-lean" value="0" />
  <span id="val-lean"></span>
  <input type="range" id="rng-zoom" value="0.90" />
  <span id="val-zoom"></span>
  <input type="range" id="rng-turn" value="0" />
  <span id="val-turn"></span>
  <input type="range" id="rng-head-pitch" value="0" />
  <span id="val-pitch"></span>
  <input type="range" id="rng-eye-y" value="0" />
  <span id="val-eyey"></span>
  <span id="val-wstyle"></span>
  <input type="range" id="rng-speed" value="1.75" />
  <span id="val-speed"></span>
  <input type="range" id="rng-bow" value="0" />
  <span id="val-bow"></span>
  <input type="range" id="rng-leglen" value="1.0" />
  <span id="val-leglen"></span>
  <input type="range" id="rng-talk-spd" value="1.0" />
  <span id="val-talk-spd"></span>
  <select id="sel-mood"></select>
  <input type="checkbox" id="chk-flip" />
  <input type="checkbox" id="chk-front-sleeves" />
  <input type="checkbox" id="chk-gloves" />
  <input type="checkbox" id="chk-talk" />
  <button id="btn-talk-toggle"></button>
  <select id="sel-hand-gesture"></select>
  <select id="sel-held-prop"></select>
  <button id="pose-front"></button><button id="pose-pull"></button><button id="pose-wave"></button>
  <button id="pose-side"></button><button id="pose-side-left"></button>
  <button id="pose-back34"></button><button id="pose-back34-look"></button>
  <button id="pose-back34-look-left"></button><button id="pose-back34-left"></button>
  <button id="pose-walk-back34"></button><button id="pose-walk-back34-right"></button>
  <button id="pose-walk-back34-left"></button><button id="pose-hunch"></button>
  <button id="pose-walk-fwd"></button><button id="pose-walk-back"></button><button id="pose-walk-side"></button>
  <button id="pose-kneel-front"></button><button id="pose-kneel-right"></button>
  <button id="pose-kneel-left"></button><button id="pose-kneel-back"></button>
  <button id="pose-kneel-stand-right"></button><button id="pose-kneel-stand-left"></button>
  <button id="pose-kneel-stand-front"></button><button id="pose-kneel-stand-back"></button>
  <button id="pose-video"></button>
</div>

<!-- Real JJ Stine Character Engine (Rule #20 direct embed) -->
<script>
window.__THREE_BG_ACTIVE__ = true;
window.__NORM_EXTERNAL_LOOP__ = true;
window.__TOON_STYLE__ = true;
window.__TOON_RIG__ = { Pen: function() {}, romanFront: function() {} };
</script>
<script id="normandy-drawing-code">
{{DRAWING_CODE}}
</script>
<script id="normandy-grips">
{{GRIPS_CODE}}
</script>

<script>{{THREE_BUNDLE_JS}}</script>
<script>
const THREE = window.THREE;

// Verified repo tree modules (Rule #17)
{{PALM_CODE}}
{{OAK_CODE}}

// --- Renderer & Stage (graceful fallback kung walang WebGL: controls stay alive) ---
const stage = document.getElementById('stage');
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.domElement.id = 'gl-canvas';
  stage.appendChild(renderer.domElement);
} catch (glErr) {
  console.warn('WebGL unavailable; running UI-only fallback.', glErr);
  const note = document.createElement('div');
  note.style.cssText = 'position:absolute;inset:auto 10% 18% 10%;padding:10px 14px;border-radius:10px;background:rgba(15,23,42,0.86);color:#fde047;font:13px system-ui,sans-serif;text-align:center;z-index:9;';
  note.textContent = 'Hindi supported ang WebGL sa browser na ito — playable controls at subtitles pa rin.';
  stage.appendChild(note);
}
const glOK = () => !!renderer;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#cfe4f9', 36, 98);

const camera = new THREE.PerspectiveCamera(58, 9 / 16, 0.15, 190);
const controls = { target: new THREE.Vector3(0, 1.5, 0), enableDamping: true, dampingFactor: 0.08, maxPolarAngle: Math.PI * 0.49, minDistance: 3, maxDistance: 80, update() {} };
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 2.0;
controls.maxDistance = 68;

function resize() {
  const w = Math.max(1, stage.clientWidth);
  const h = Math.max(1, stage.clientHeight);
  if (renderer) renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// --- Sky Dome (matching studio day/golden gradient + cumulus wisps) ---
const skyUniforms = {
  uTop: { value: new THREE.Color('#2d72d9') },
  uMid: { value: new THREE.Color('#7ec0f7') },
  uHor: { value: new THREE.Color('#e4f1fc') },
  uSunDir: { value: new THREE.Vector3(-0.48, 0.68, 0.55).normalize() },
  uSunCol: { value: new THREE.Color('#fff7d6') },
  uTime: { value: 0 }
};
const skyMesh = new THREE.Mesh(
  new THREE.SphereGeometry(120, 32, 20),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uMid, uHor, uSunDir, uSunCol;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      float fbm(vec2 p){
        float v=0.0, a=0.5;
        for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.05; a*=0.5; }
        return v;
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.25, h));
        col = mix(col, uTop, smoothstep(0.25, 0.85, h));
        // Soft sunlit cumulus clouds
        if(d.y > 0.04){
          vec2 uv = d.xz / (d.y + 0.18) * 1.45 + vec2(uTime * 0.008, 0.0);
          float cl = smoothstep(0.54, 0.82, fbm(uv));
          col = mix(col, mix(vec3(0.92,0.96,1.0), uSunCol, 0.25), cl * smoothstep(0.04, 0.2, d.y) * 0.62);
        }
        float sd = max(dot(d, uSunDir), 0.0);
        col += uSunCol * pow(sd, 36.0) * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  })
);
scene.add(skyMesh);

// --- Lighting (Crisp BGC daylight with cool-blue cast shadows!) ---
const hemi = new THREE.HemisphereLight('#9dd0ff', '#c8ccd4', 1.05);
scene.add(hemi);

const sun = new THREE.DirectionalLight('#ffe4b5', 2.8);
sun.position.set(-16, 26, 17);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -22;
sun.shadow.camera.right = 22;
sun.shadow.camera.top = 22;
sun.shadow.camera.bottom = -22;
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 78;
sun.shadow.bias = -0.00045;
sun.shadow.normalBias = 0.025;
scene.add(sun);

const coolFill = new THREE.DirectionalLight('#8ac4ff', 0.48);
coolFill.position.set(16, 9, 10);
scene.add(coolFill);

const stallGlow1 = new THREE.PointLight('#ffd27d', 1.5, 5.2);
stallGlow1.position.set(1.55, 2.3, 0.15);
scene.add(stallGlow1);
const stallGlow2 = new THREE.PointLight('#ffd27d', 1.5, 5.2);
stallGlow2.position.set(2.85, 2.3, 0.15);
scene.add(stallGlow2);

// --- Deterministic RNG & CanvasTexture helper ---
let rngState = 202612;
const srand = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };

function makeTex(w, h, drawFn, rx = 1, ry = 1, wrap = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (wrap) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
  }
  t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
  return t;
}

// --- 1. Wide BGC Tiled Plaza (signature thick dark-grey grout grid!) ---
const plazaTex = makeTex(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#7f8690'; // recessed grout border
  ctx.fillRect(0, 0, w, h);
  const gap = 14;
  const cells = 2;
  const cs = w / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const base = 224 + Math.floor(srand() * 12) - 6;
      ctx.fillStyle = `rgb(${base},${base + 1},${base})`;
      ctx.fillRect(x * cs + gap * 0.5, y * cs + gap * 0.5, cs - gap, cs - gap);
      // Subtle concrete speckle grain
      for (let i = 0; i < 220; i++) {
        const px = x * cs + gap * 0.5 + srand() * (cs - gap);
        const py = y * cs + gap * 0.5 + srand() * (cs - gap);
        ctx.fillStyle = srand() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(110,118,128,0.12)';
        ctx.fillRect(px, py, 2 + srand() * 3, 2 + srand() * 3);
      }
      // Subtle hairline subdivision inside each big tile
      ctx.strokeStyle = 'rgba(130,138,148,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * cs + cs * 0.5, y * cs + gap * 0.5, 0, cs - gap);
      ctx.beginPath();
      ctx.moveTo(x * cs + gap * 0.5, y * cs + cs * 0.5);
      ctx.lineTo((x + 1) * cs - gap * 0.5, y * cs + cs * 0.5);
      ctx.moveTo(x * cs + cs * 0.5, y * cs + gap * 0.5);
      ctx.lineTo(x * cs + cs * 0.5, (y + 1) * cs - gap * 0.5);
      ctx.stroke();
    }
  }
}, 14, 10);

const plaza = new THREE.Mesh(
  new THREE.BoxGeometry(56, 0.24, 23.6),
  new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.78, metalness: 0.03 })
);
plaza.position.set(0, -0.12, -5.55);
plaza.receiveShadow = true;
scene.add(plaza);

// Opposite-side distant sidewalk & corner pavilion (visible in aerial f001!)
const farSidewalk = new THREE.Mesh(
  new THREE.BoxGeometry(56, 0.24, 16),
  new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.82 })
);
farSidewalk.position.set(-2, -0.12, 26.2);
farSidewalk.receiveShadow = true;
scene.add(farSidewalk);

// Left cross-street plaza block (beyond cross-street)
const westBlock = new THREE.Mesh(
  new THREE.BoxGeometry(18, 0.24, 24),
  new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.8 })
);
westBlock.position.set(-27.5, -0.12, -8);
westBlock.receiveShadow = true;
scene.add(westBlock);

// Small glass pavilion storefront on opposite left corner (as seen in aerial f001)
const oppPav = new THREE.Group();
const pavBase = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.6, 3.6), new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.65 }));
pavBase.position.y = 1.8; pavBase.castShadow = true; pavBase.receiveShadow = true;
oppPav.add(pavBase);
const pavGlass = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.5, 0.12), new THREE.MeshStandardMaterial({ color: '#4f7a9c', roughness: 0.18, metalness: 0.45 }));
pavGlass.position.set(0, 1.45, 1.82); oppPav.add(pavGlass);
const pavFascia = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.35, 3.9), new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.5 }));
pavFascia.position.set(0, 3.35, 0.1); oppPav.add(pavFascia);
oppPav.position.set(-24.5, 0, -2.5);
scene.add(oppPav);

// --- 2. 4-Lane Asphalt Boulevard + Cross Street + Crosswalk + Curb ---
const roadTex = makeTex(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#262b32';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4200; i++) {
    const v = 30 + Math.floor(srand() * 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(srand() * w, srand() * h, 2, 2);
  }
}, 12, 2);
const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88, metalness: 0.04 });

const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(76, 12.2), roadMat);
mainRoad.rotation.x = -Math.PI / 2;
mainRoad.position.set(0, -0.13, 12.3);
mainRoad.receiveShadow = true;
scene.add(mainRoad);

const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 36), roadMat);
crossRoad.rotation.x = -Math.PI / 2;
crossRoad.position.set(-15.5, -0.125, -4);
crossRoad.receiveShadow = true;
scene.add(crossRoad);

// Double yellow median edge lines & white dashed lane lines
const lineWhiteMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.72 });
const lineYellowMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.65 });

for (const lz of [11.25, 13.35]) {
  const yl = new THREE.Mesh(new THREE.PlaneGeometry(68, 0.16), lineYellowMat);
  yl.rotation.x = -Math.PI / 2; yl.position.set(2, -0.118, lz); yl.receiveShadow = true;
  scene.add(yl);
}
for (let x = -28; x <= 32; x += 3.8) {
  if (x > -19 && x < -12) continue;
  for (const lz of [8.7, 15.8]) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.16), lineWhiteMat);
    dash.rotation.x = -Math.PI / 2; dash.position.set(x, -0.118, lz); dash.receiveShadow = true;
    scene.add(dash);
  }
}

// Zebra pedestrian crosswalk at cross-street (matches aerial f001!)
for (let i = 0; i < 8; i++) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.5), lineWhiteMat);
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(-18.1 + i * 0.85, -0.114, 7.65);
  stripe.receiveShadow = true;
  scene.add(stripe);
}

// Striped black/white curb along front plaza
const curbTex = makeTex(256, 32, (ctx, w, h) => {
  ctx.fillStyle = '#e5e7eb'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1f2937'; ctx.fillRect(0, 0, w * 0.5, h);
}, 24, 1);
const curb = new THREE.Mesh(new THREE.BoxGeometry(44, 0.18, 0.28), new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.78 }));
curb.position.set(9.8, -0.05, 6.26); curb.receiveShadow = true; curb.castShadow = true;
scene.add(curb);
(window.__frontProps = window.__frontProps || []).push(curb);

// Yellow tactile paving strip along sidewalk (featured in f030–f100!)
const tactileTex = makeTex(256, 128, (ctx, w, h) => {
  ctx.fillStyle = '#f5c528'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#d4a017';
  for (let y = 14; y < h; y += 26) {
    for (let x = 14; x < w; x += 26) {
      ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(130,90,0,0.35)'; ctx.lineWidth = 3;
  ctx.strokeRect(1, 1, w - 2, h - 2);
}, 24, 1);
const tactile = new THREE.Mesh(
  new THREE.BoxGeometry(36, 0.014, 0.58),
  new THREE.MeshStandardMaterial({ map: tactileTex, roughness: 0.72 })
);
tactile.position.set(6, 0.008, 5.25); tactile.receiveShadow = true;
scene.add(tactile);

// Black-and-yellow striped safety bollards along sidewalk edge (foreground hero f065–f100!)
const bollardGeo = new THREE.BoxGeometry(0.19, 0.92, 0.19);
const bollardMat = new THREE.MeshStandardMaterial({ color: '#17191f', roughness: 0.45, metalness: 0.4 });
const bollardBandMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35, metalness: 0.1 });
for (let x = -11.5; x <= 14.5; x += 2.7) {
  const b = new THREE.Group();
  const body = new THREE.Mesh(bollardGeo, bollardMat);
  body.position.y = 0.46; body.castShadow = true; body.receiveShadow = true; b.add(body);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.20), bollardBandMat);
  band.position.y = 0.72; b.add(band);
  b.position.set(x, 0, 5.95);
  (window.__frontProps = window.__frontProps || []).push(b);
  scene.add(b);
}

const frontCover = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.8 }));
frontCover.rotation.x = -Math.PI / 2; frontCover.position.set(0, 0.03, 12.6); frontCover.visible = false; scene.add(frontCover);
window.__frontCover = frontCover;
// --- 3. Planted Center Median + Bougainvillea + Verified Coconut Palms ---
const medianBox = new THREE.Mesh(
  new THREE.BoxGeometry(58, 0.28, 1.5),
  new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 })
);
medianBox.position.set(6, -0.02, 12.3); medianBox.receiveShadow = true; medianBox.castShadow = true;
scene.add(medianBox);

const medianSoil = new THREE.Mesh(
  new THREE.BoxGeometry(57.4, 0.08, 1.12),
  new THREE.MeshStandardMaterial({ color: '#4a3b2c', roughness: 0.95 })
);
medianSoil.position.set(6, 0.11, 12.3); scene.add(medianSoil);

// Lush leafy median bushes + pink/magenta bougainvillea blooms (matching f001 & f030!)
const bushMat = new THREE.MeshStandardMaterial({ color: '#2b6b2b', roughness: 0.86 });
const bloomColors = ['#db2777', '#ec4899', '#f97316', '#f43f5e'];
for (let x = -18; x <= 28; x += 0.95) {
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46 + srand() * 0.16, 1), bushMat);
  bush.scale.set(1.25, 0.72, 0.95);
  bush.position.set(x, 0.34, 12.3 + (srand() - 0.5) * 0.22);
  bush.castShadow = true; bush.receiveShadow = true;
  scene.add(bush);
  if (srand() > 0.38) {
    const fl = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16 + srand() * 0.08, 0),
      new THREE.MeshStandardMaterial({ color: bloomColors[Math.floor(srand() * bloomColors.length)], roughness: 0.75 })
    );
    fl.position.set(x + (srand() - 0.5) * 0.35, 0.55 + srand() * 0.15, 12.3 + (srand() - 0.5) * 0.42);
    scene.add(fl);
  }
}

// Helper for Rule #4 InstancedMesh foliage safety on verified tree modules
const animatedTrees = [];
function prepTree(grp) {
  grp.traverse((c) => {
    if (c.isInstancedMesh) {
      c.userData.ndSkip = true;
      c.frustumCulled = false;
      c.castShadow = true;
    }
  });
  if (grp.userData && typeof grp.userData.update === 'function') {
    animatedTrees.push(grp);
  }
  return grp;
}

// Place verified Coconut Palms along median (casts iconic palm shadows seen in f001/f030!)
for (const [px, rotY, sc] of [[-12.2, 0.4, 1.32], [-4.8, 2.1, 1.26], [6.8, -0.7, 1.36], [15.5, 1.2, 1.25]]) {
  const palm = prepTree(buildCoconutPalmClassic(THREE));
  palm.scale.setScalar(sc);
  palm.rotation.y = rotY;
  palm.position.set(px, 0.08, 12.3);
  scene.add(palm);
}

// --- 4. Animated White Sedan on Boulevard (visible in f001–f035!) ---
const car = new THREE.Group();
const carWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25, metalness: 0.35 });
const carGlass = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.12, metalness: 0.7 });
const carTire = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
const cBase = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.72, 1.78), carWhite);
cBase.position.y = 0.58; cBase.castShadow = true; cBase.receiveShadow = true; car.add(cBase);
const cCabin = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 1.56), carWhite);
cCabin.position.set(-0.2, 1.16, 0); cCabin.castShadow = true; car.add(cCabin);
const cWind = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.38, 1.58), carGlass);
cWind.position.set(-0.2, 1.12, 0); car.add(cWind);
for (const [wx, wz] of [[-1.3, 0.9], [1.3, 0.9], [-1.3, -0.9], [1.3, -0.9]]) {
  const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), carTire);
  wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.32, wz); wh.castShadow = true; car.add(wh);
}
car.position.set(5.5, -0.12, 9.5);
scene.add(car);

// --- 5. MAYUMI TOWER (Hero Curved Blue-Glass Office Building + Olive-Gold Canopy!) ---
const glassCurtainTex = makeTex(512, 512, (ctx, w, h) => {
  const cols = 4, rows = 8;
  const pw = w / cols, ph = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Varied sky-blue reflective glass panes matching f001 & f095
      const shade = srand();
      const grad = ctx.createLinearGradient(c * pw, r * ph, c * pw + pw, r * ph + ph);
      if (shade > 0.78) {
        grad.addColorStop(0, '#6bb7f5'); grad.addColorStop(1, '#3179c9');
      } else if (shade > 0.3) {
        grad.addColorStop(0, '#4f9ee8'); grad.addColorStop(0.5, '#2b6cb8'); grad.addColorStop(1, '#438fd8');
      } else {
        grad.addColorStop(0, '#2c5f9e'); grad.addColorStop(1, '#1d4575');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(c * pw, r * ph, pw, ph);
      // Soft diagonal sky streak reflection
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(c * pw + pw * 0.15, r * ph);
      ctx.lineTo(c * pw + pw * 0.42, r * ph);
      ctx.lineTo(c * pw + pw * 0.18, r * ph + ph);
      ctx.lineTo(c * pw, r * ph + ph);
      ctx.closePath();
      ctx.fill();
      // Floor slab horizontal spandrel inside pane
      ctx.fillStyle = 'rgba(205,218,232,0.58)';
      ctx.fillRect(c * pw, r * ph, pw, 8);
      ctx.fillStyle = 'rgba(28,45,68,0.45)';
      ctx.fillRect(c * pw, r * ph + 8, pw, 11);
    }
  }
  ctx.strokeStyle = '#d7e2ee'; ctx.lineWidth = 6;
  for (let c = 0; c <= cols; c++) { ctx.beginPath(); ctx.moveTo(c * pw, 0); ctx.lineTo(c * pw, h); ctx.stroke(); }
}, 4, 2);

const towerGlassMat = new THREE.MeshStandardMaterial({ emissive: '#2a5f8f', emissiveIntensity: 0.55,
  map: glassCurtainTex,
  roughness: 0.14,
  metalness: 0.48
});
const whiteFinMat = new THREE.MeshStandardMaterial({ color: '#e9eef4', roughness: 0.42, metalness: 0.12 });
const podiumMat = new THREE.MeshStandardMaterial({ color: '#d8dbe0', roughness: 0.72 });

const towerGroup = new THREE.Group();
// Raised lobby podium + front plaza steps
const podium = new THREE.Mesh(new THREE.BoxGeometry(28, 0.48, 12.5), podiumMat);
podium.position.set(0, 0.24, -13.2); podium.receiveShadow = true; podium.castShadow = true;
towerGroup.add(podium);
for (let s = 0; s < 3; s++) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(27.6 - s * 0.2, 0.14, 0.42), podiumMat);
  step.position.set(0, 0.07 + s * 0.14, -6.95 - s * 0.36);
  step.receiveShadow = true;
  towerGroup.add(step);
}

// Ground-floor glass lobby wall
const lobbyGlass = new THREE.Mesh(
  new THREE.BoxGeometry(24.5, 4.6, 8.2),
  new THREE.MeshStandardMaterial({ color: '#455a6e', roughness: 0.16, metalness: 0.45 })
);
lobbyGlass.position.set(0, 2.75, -12.6);
lobbyGlass.castShadow = true; lobbyGlass.receiveShadow = true;
towerGroup.add(lobbyGlass);
// Lobby vertical silver mullions & entrance doors
for (let x = -11; x <= 11; x += 2.2) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.7, 0.22), whiteFinMat);
  m.position.set(x, 2.8, -8.48);
  towerGroup.add(m);
}
const lobbySpandrel = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.52, 9.6), whiteFinMat);
lobbySpandrel.position.set(0, 5.15, -12.4);
lobbySpandrel.castShadow = true; lobbySpandrel.receiveShadow = true;
towerGroup.add(lobbySpandrel);

// Main upper curved-left curtain wall tower
const towerBody = new THREE.Mesh(new THREE.BoxGeometry(21, 34, 9.8), towerGlassMat);
towerBody.position.set(1.8, 22.2, -13.0);
towerBody.castShadow = true; towerBody.receiveShadow = true;
towerGroup.add(towerBody);

// Curved corner cylinder blending into the left side of Mayumi Tower (exact silhouette from f001 & f095!)
const cornerCyl = new THREE.Mesh(
  new THREE.CylinderGeometry(4.9, 4.9, 34, 24, 1, false, Math.PI, Math.PI),
  towerGlassMat
);
cornerCyl.position.set(-8.6, 22.2, -13.0);
cornerCyl.rotation.y = Math.PI * 0.5;
cornerCyl.castShadow = true; cornerCyl.receiveShadow = true;
towerGroup.add(cornerCyl);

// Real 3D white vertical fins across the entire tower facade for crisp sun shadows!
for (let x = -8.4; x <= 12.2; x += 1.65) {
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 34.4, 0.42), whiteFinMat);
  fin.position.set(x, 22.2, -8.02);
  fin.castShadow = true; fin.receiveShadow = true;
  towerGroup.add(fin);
}
// Horizontal white accent bands every 4 floors
for (const hy of [5.4, 13.8, 22.2, 30.6, 38.9]) {
  const hb = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.34, 10.2), whiteFinMat);
  hb.position.set(1.8, hy, -13.0);
  towerGroup.add(hb);
}

// Secondary warm-brown adjacent BGC tower far right (peek visible in f095 right edge!)
const rightTowerTex = makeTex(256, 512, (ctx, w, h) => {
  ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 36) {
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = srand() > 0.4 ? '#4d6f8a' : '#2d4b63';
      ctx.fillRect(x + 4, y + 6, 24, 24);
    }
  }
}, 2, 4);
const rightTower = new THREE.Mesh(
  new THREE.BoxGeometry(10, 38, 12),
  new THREE.MeshStandardMaterial({ map: rightTowerTex, roughness: 0.48, metalness: 0.2 })
);
rightTower.position.set(18.5, 19, -15);
rightTower.castShadow = true; rightTower.receiveShadow = true;
towerGroup.add(rightTower);

// Deep background BGC skyline towers (kept clear of cross-street pavilion & aerial dive sightline)
for (const [bx, bz, bw, bh, bd, col, ry] of [
  [-24, -22, 11, 36, 10, '#cbd5e1', 0.08],
  [-8, -28, 12, 44, 11, '#7dd3fc', 0.06],
  [8, -30, 12, 42, 11, '#bae6fd', -0.08],
  [22, -26, 11, 36, 11, '#93c5fd', 0.12]
]) {
  const b = new THREE.Mesh(
    new THREE.BoxGeometry(bw, bh, bd),
    new THREE.MeshStandardMaterial({ map: glassCurtainTex, color: col, roughness: 0.25, metalness: 0.35 })
  );
  b.position.set(bx, bh / 2, bz);
  b.rotation.y = ry;
  towerGroup.add(b);
}

// Signature Olive-Gold / Bronze Entrance Canopy + Columns + 3D "MAYUMI TOWER" Sign!
const canopyMat = new THREE.MeshStandardMaterial({ color: '#9a7e2c', roughness: 0.42, metalness: 0.48 });
const canopy = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.38, 4.4), canopyMat);
canopy.position.set(-0.6, 4.35, -6.25);
canopy.castShadow = true; canopy.receiveShadow = true;
towerGroup.add(canopy);

for (const cx of [-7.4, -2.8, 1.8, 6.4]) {
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 4.35, 16), whiteFinMat);
  col.position.set(cx, 2.18, -4.55);
  col.castShadow = true; col.receiveShadow = true;
  towerGroup.add(col);
}

// Crisp raised MAYUMI TOWER lettering panel sitting atop front fascia (visible from f001 to f100!)
const mayumiSignTex = makeTex(1024, 160, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.font = '900 100px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#5f4c12';
  ctx.strokeText('MAYUMI TOWER', w / 2, h / 2 + 2);
  const g = ctx.createLinearGradient(0, 20, 0, h - 20);
  g.addColorStop(0, '#fffdf0');
  g.addColorStop(1, '#f3d882');
  ctx.fillStyle = g;
  ctx.fillText('MAYUMI TOWER', w / 2, h / 2 + 2);
}, 1, 1, false);
const mayumiSign = new THREE.Mesh(
  new THREE.PlaneGeometry(8.8, 1.36),
  new THREE.MeshBasicMaterial({ map: mayumiSignTex, transparent: true, side: THREE.DoubleSide })
);
mayumiSign.position.set(-0.6, 5.05, -4.08);
towerGroup.add(mayumiSign);

scene.add(towerGroup);

// Lobby under the tower sign: glass wall, white columns, canopy with warm lights
const lobby = new THREE.Group();
const box = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; lobby.add(m); return m; };
const glassM = new THREE.MeshStandardMaterial({ color: '#8fb8cc', roughness: 0.12, metalness: 0.45, emissive: '#3a2f1c', emissiveIntensity: 0.5 });
const whiteM = new THREE.MeshStandardMaterial({ color: '#f1f0ea', roughness: 0.45 });
const darkM = new THREE.MeshStandardMaterial({ color: '#2b2f36', roughness: 0.5 });
const lampM = new THREE.MeshBasicMaterial({ color: '#ffedc2' });
box(10.4, 4.2, 0.1, -0.6, 2.1, -4.25, glassM);
for (let x = -5.6; x <= 4.6; x += 0.85) box(0.05, 4.2, 0.05, x, 2.1, -4.17, darkM);
box(10.4, 0.07, 0.06, -0.6, 2.9, -4.16, darkM);
for (const x of [-5.3, -2.9, -0.5, 1.9, 4.2]) box(0.3, 4.25, 0.3, x, 2.12, -3.55, whiteM);
box(10.8, 0.22, 1.5, -0.6, 4.3, -3.6, darkM);
box(10.8, 0.05, 0.05, -0.6, 4.2, -2.84, new THREE.MeshBasicMaterial({ color: '#d4a63c' }));
for (let x = -5.0; x <= 4.0; x += 0.9) box(0.42, 0.03, 0.18, x, 4.18, -3.15, lampM);
scene.add(lobby);

// --- 6. Plaza Landscaping (Hedge Planters, Verified Broadleaf Trees, Green/White Umbrella) ---
function addHedgePlanter(x, z, w, d) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), whiteFinMat);
  box.position.y = 0.21; box.castShadow = true; box.receiveShadow = true; g.add(box);
  const hedge = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.26, 0.44, d - 0.26),
    new THREE.MeshStandardMaterial({ color: '#2e7d32', roughness: 0.88 })
  );
  hedge.position.y = 0.56; hedge.castShadow = true; hedge.receiveShadow = true; g.add(hedge);
  g.position.set(x, 0, z);
  scene.add(g);
}
addHedgePlanter(-7.8, -4.6, 3.8, 0.82);
addHedgePlanter(6.8, -4.6, 4.2, 0.82);
addHedgePlanter(6.2, -1.2, 4.8, 0.82);

// Verified Broadleaf Oak Plaza Trees in square planters (no bare cone/sphere trees!)
for (const [tx, tz, sc] of [[-8.6, 1.4, 0.72], [-10.8, -2.1, 0.65], [8.9, 1.8, 0.76]]) {
  const planter = new THREE.Group();
  const pbox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 1.5), whiteFinMat);
  pbox.position.y = 0.21; pbox.castShadow = true; pbox.receiveShadow = true; planter.add(pbox);
  const psoil = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 1.26), new THREE.MeshStandardMaterial({ color: '#5c4636', roughness: 0.96 }));
  psoil.position.y = 0.41; planter.add(psoil);
  // Colorful accent flowers at base
  for (let i = 0; i < 4; i++) {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: bloomColors[i % bloomColors.length], roughness: 0.8 }));
    fl.position.set((srand() - 0.5) * 0.9, 0.48, (srand() - 0.5) * 0.9);
    planter.add(fl);
  }
  const tree = prepTree(buildBroadleafOakTree(THREE));
  tree.scale.setScalar(sc);
  tree.position.y = 0.38;
  planter.add(tree);
  planter.position.set(tx, 0, tz);
  scene.add(planter);
}

// Green-and-white striped patio umbrella on left plaza corner (iconic spot in aerial f001!)
const umb = new THREE.Group();
const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.55, 10), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.6, roughness: 0.3 }));
umbPole.position.y = 1.28; umbPole.castShadow = true; umb.add(umbPole);
const umbTex = makeTex(256, 256, (ctx, w, h) => {
  const cx = w / 2, cy = h / 2;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#f8fafc';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, w * 0.52, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2);
    ctx.closePath(); ctx.fill();
  }
}, 1, 1, false);
const umbCanopy = new THREE.Mesh(
  new THREE.ConeGeometry(1.55, 0.62, 8),
  new THREE.MeshStandardMaterial({ map: umbTex, roughness: 0.72, side: THREE.DoubleSide })
);
umbCanopy.position.y = 2.65; umbCanopy.castShadow = true; umb.add(umbCanopy);
const umbTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 16), whiteFinMat);
umbTbl.position.y = 0.78; umbTbl.castShadow = true; umb.add(umbTbl);
const umbLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.78, 12), new THREE.MeshStandardMaterial({ color: '#475569' }));
umbLeg.position.y = 0.39; umb.add(umbLeg);
umb.position.set(-10.5, 0, -5.2);
scene.add(umb);

// --- 7. Shared Emerald-Green Tarp Backdrop behind BOTH Stalls (key silhouette across f001–f100!) ---
const tarpTex = makeTex(512, 256, (ctx, w, h) => {
  ctx.fillStyle = '#158f48'; ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(x, 0, 14, h);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#e2e8f0';
  for (let x = 22; x < w; x += 48) {
    ctx.beginPath(); ctx.arc(x, 18, 4, 0, Math.PI * 2); ctx.fill();
  }
}, 2, 1);
const tarpMat = new THREE.MeshStandardMaterial({ map: tarpTex, roughness: 0.68, side: THREE.DoubleSide });

const greenShelter = new THREE.Group();
const tarpBack = new THREE.Mesh(new THREE.BoxGeometry(9.0, 2.7, 0.08), tarpMat);
tarpBack.position.set(-0.15, 1.35, -1.95); tarpBack.castShadow = true; tarpBack.receiveShadow = true;
greenShelter.add(tarpBack);
const tarpRoof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.1, 1.38), tarpMat);
tarpRoof.position.set(-0.15, 2.76, -1.32); tarpRoof.rotation.x = 0.08;
tarpRoof.castShadow = true; tarpRoof.receiveShadow = true;
greenShelter.add(tarpRoof);
const tarpSideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.7, 1.32), tarpMat);
tarpSideL.position.set(-4.61, 1.35, -1.32); tarpSideL.castShadow = true; greenShelter.add(tarpSideL);
const tarpSideR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.7, 1.32), tarpMat);
tarpSideR.position.set(4.31, 1.35, -1.32); tarpSideR.castShadow = true; greenShelter.add(tarpSideR);
scene.add(greenShelter);

// --- 8. LEFT STALL: ₱55 Iced Coffee Cart (Blue/White Stripes + Spoked Wheels + Bunting!) ---
const cart = new THREE.Group();
const stripeMatTex = makeTex(256, 256, (ctx, w, h) => {
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1d4ed8' : '#f8fafc';
    ctx.fillRect(0, i * 32, w, 32);
  }
}, 1, 1);
const awningTex = makeTex(256, 256, (ctx, w, h) => {
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1d4ed8' : '#f8fafc';
    ctx.fillRect(i * 32, 0, 32, h);
  }
}, 1, 1);

const cartWoodMat = new THREE.MeshStandardMaterial({ color: '#c48f5a', roughness: 0.72 });
const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.86, 0.96), new THREE.MeshStandardMaterial({ map: stripeMatTex, roughness: 0.52 }));
cartBody.position.set(0, 0.72, 0); cartBody.castShadow = true; cartBody.receiveShadow = true; cart.add(cartBody);
const cartTop = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 1.12), cartWoodMat);
cartTop.position.set(0, 1.18, 0); cartTop.castShadow = true; cartTop.receiveShadow = true; cart.add(cartTop);

// Two spoked bicycle wheels
const rimMat = new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.78, roughness: 0.28 });
const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.88 });
for (const wx of [-1.08, 1.08]) {
  const wg = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.036, 10, 24), tireMat);
  tire.castShadow = true; wg.add(tire);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 8, 24), rimMat);
  wg.add(rim);
  for (let s = 0; s < 8; s++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.64, 4), rimMat);
    sp.rotation.z = (s / 8) * Math.PI;
    wg.add(sp);
  }
  wg.position.set(wx, 0.38, 0.52);
  cart.add(wg);
}

// Slender wooden uprights + striped sloped awning
const poleMat = new THREE.MeshStandardMaterial({ color: '#9c7444', roughness: 0.72 });
for (const [px, pz, h] of [[-1.32, 0.48, 2.3], [1.32, 0.48, 2.3], [-1.32, -0.48, 2.65], [1.32, -0.48, 2.65]]) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, h, 8), poleMat);
  p.position.set(px, h / 2, pz); p.castShadow = true; cart.add(p);
}
const cartAwning = new THREE.Mesh(
  new THREE.BoxGeometry(2.96, 0.07, 1.56),
  new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.58 })
);
cartAwning.position.set(0, 2.52, 0.16); cartAwning.rotation.x = 0.25;
cartAwning.castShadow = true; cartAwning.receiveShadow = true; cart.add(cartAwning);

// Colorful triangular fiesta bunting pennants under awning (seen in f055 & f095!)
const buntColors = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#f97316'];
const triGeo = new THREE.ConeGeometry(0.085, 0.19, 3);
for (let i = 0; i < 11; i++) {
  const f = new THREE.Mesh(triGeo, new THREE.MeshStandardMaterial({ color: buntColors[i % buntColors.length], roughness: 0.6 }));
  f.rotation.x = Math.PI;
  f.position.set(-1.18 + i * 0.236, 2.24, 0.76);
  cart.add(f);
}

// Red rooftop ₱55 sign
const sign55Tex = makeTex(512, 320, (ctx, w, h) => {
  ctx.fillStyle = '#fef2f2';
  ctx.beginPath(); ctx.roundRect(12, 12, w - 24, h - 24, 28); ctx.fill();
  ctx.lineWidth = 14; ctx.strokeStyle = '#dc2626'; ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 176px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('₱55', w / 2, h * 0.44);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(72, h - 84, w - 144, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('ICED COFFEE · 16 OZ', w / 2, h - 62);
}, 1, 1, false);
const sign55 = new THREE.Mesh(
  new THREE.BoxGeometry(1.48, 0.92, 0.1),
  new THREE.MeshStandardMaterial({ map: sign55Tex, roughness: 0.35 })
);
sign55.position.set(0, 3.04, 0.15); sign55.castShadow = true; cart.add(sign55);

// Cups & syrup bottles on ₱55 counter
for (let i = 0; i < 4; i++) {
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.19, 10), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.25 }));
  cup.position.set(0.7 + i * 0.13, 1.32, 0.18 + (i % 2) * 0.12); cart.add(cup);
}
const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.32), new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4 }));
cooler.position.set(-0.92, 1.38, -0.05); cart.add(cooler);

// Yellow plastic step stool beside ₱55 cart (seen in f055 & f095!)
const stool = new THREE.Group();
const stMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.42 });
const stTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.36), stMat);
stTop.position.y = 0.46; stTop.castShadow = true; stool.add(stTop);
for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.46, 6), stMat);
  leg.position.set(lx, 0.23, lz); stool.add(leg);
}
stool.position.set(-1.68, 0, 0.42);
cart.add(stool);

cart.position.set(-2.35, 0, -0.15);
scene.add(cart);

// --- 9. RIGHT STALL: TAAS ₱120 Premium Coffee Bar (Black Steel + Wood Slats + Gold Signs!) ---
const taas = new THREE.Group();
const steelMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.38, metalness: 0.72 });
const goldMat = new THREE.MeshStandardMaterial({ color: '#e6b84c', roughness: 0.32, metalness: 0.7 });

const slatTex = makeTex(512, 256, (ctx, w, h) => {
  ctx.fillStyle = '#331d10'; ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 22) {
    const shade = 112 + Math.floor(srand() * 28);
    ctx.fillStyle = `rgb(${shade},${Math.floor(shade * 0.56)},${Math.floor(shade * 0.24)})`;
    ctx.fillRect(x + 2, 0, 17, h);
  }
}, 2, 1);
const counterFront = new THREE.Mesh(
  new THREE.BoxGeometry(3.05, 1.02, 1.08),
  new THREE.MeshStandardMaterial({ map: slatTex, roughness: 0.65 })
);
counterFront.position.set(0, 0.51, 0); counterFront.castShadow = true; counterFront.receiveShadow = true; taas.add(counterFront);

const counterTop = new THREE.Mesh(
  new THREE.BoxGeometry(3.18, 0.09, 1.24),
  new THREE.MeshStandardMaterial({ color: '#f3ede1', roughness: 0.35 })
);
counterTop.position.set(0, 1.06, 0); counterTop.castShadow = true; counterTop.receiveShadow = true; taas.add(counterTop);

// TAAS black & gold front plaque
const taasPlaqueTex = makeTex(512, 200, (ctx, w, h) => {
  ctx.fillStyle = '#141519'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e5be58'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.fillStyle = '#f6d371';
  ctx.font = '800 84px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ALTA', w / 2, h * 0.44);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#e5c158';
  ctx.fillText('COFFEE BAR · BGC', w / 2, h * 0.78);
}, 1, 1, false);
const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.04), new THREE.MeshStandardMaterial({ map: taasPlaqueTex, roughness: 0.3 }));
plaque.position.set(0, 0.54, 0.55); taas.add(plaque);

// Black steel frame posts & canopy roof
for (const [px, pz] of [[-1.56, 0.56], [1.56, 0.56], [-1.56, -0.56], [1.56, -0.56]]) {
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.58, 0.065), steelMat);
  post.position.set(px, 1.29, pz); post.castShadow = true; taas.add(post);
}
const taasRoof = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.18, 1.92), steelMat);
taasRoof.position.set(0, 2.66, 0.08); taasRoof.castShadow = true; taasRoof.receiveShadow = true; taas.add(taasRoof);
const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.045, 0.045), goldMat);
goldTrim.position.set(0, 2.57, 1.03); taas.add(goldTrim);

// 3 Hanging warm dome pendant lamps
for (const lx of [-0.95, 0, 0.95]) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), steelMat);
  cord.position.set(lx, 2.4, 0.36); taas.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 14, 1, true), steelMat);
  shade.position.set(lx, 2.2, 0.36); taas.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe59c' }));
  bulb.position.set(lx, 2.15, 0.36); taas.add(bulb);
}

// Black & gold rooftop ₱120 sign
const sign120Tex = makeTex(512, 320, (ctx, w, h) => {
  ctx.fillStyle = '#141519'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e7bf52'; ctx.lineWidth = 16; ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.fillStyle = '#f8d25a';
  ctx.font = '900 172px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('₱120', w / 2, h * 0.45);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('ICED COFFEE · 16 OZ', w / 2, h - 54);
}, 1, 1, false);
const sign120 = new THREE.Mesh(
  new THREE.BoxGeometry(1.52, 0.94, 0.1),
  new THREE.MeshStandardMaterial({ map: sign120Tex, roughness: 0.32 })
);
sign120.position.set(0.08, 3.22, 0.28); sign120.castShadow = true; taas.add(sign120);

// Counter props (syrup bottles, POS box, iced coffee cups)
const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.34), new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.72, roughness: 0.28 }));
espresso.position.set(-0.98, 1.29, -0.05); taas.add(espresso);
for (let i = 0; i < 4; i++) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8), new THREE.MeshStandardMaterial({ color: ['#b45309', '#78350f', '#f5f5f4', '#92400e'][i], roughness: 0.25 }));
  b.position.set(0.55 + i * 0.13, 1.22, -0.1); taas.add(b);
}
const icedCup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.17, 10), new THREE.MeshStandardMaterial({ color: '#5b3a24', roughness: 0.22 }));
icedCup.position.set(-0.18, 1.19, 0.36); taas.add(icedCup);

// Potted plants flanking TAAS stall (visible in f055 & f095!)
function makePotPlant(potColor, x, z) {
  const pg = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.38, 12), new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.5 }));
  pot.position.y = 0.19; pot.castShadow = true; pg.add(pot);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 5), new THREE.MeshStandardMaterial({ color: i % 2 ? '#16a34a' : '#4d7c0f', roughness: 0.75 }));
    const a = (i / 7) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.11, 0.52, Math.sin(a) * 0.11);
    leaf.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    pg.add(leaf);
  }
  pg.position.set(x, 0, z);
  return pg;
}
taas.add(makePotPlant('#1d4ed8', -1.85, 0.52));
taas.add(makePotPlant('#eab308', 1.85, 0.52));

taas.position.set(2.25, 0, -0.15);
scene.add(taas);

// --- 10. Real JJ Stine Skill Characters (baked offscreen from engine.js + roster.js!) ---
const normCanvas = window.__NORM_CANVAS__;
const normRender = window.__NORM_RENDER__;
const normState = window.__NORM_STATE__;

// Measure bottom opaque pixel once for true ground Y-snap (Rule #7 & #23)
function bakeSkillCharacterTexture(cfg) {
  const prevAnim = normState.anim;
  const prevForce = window.__FORCE_VISEME__;
  normState.character = cfg.charId;
  normState.pose = cfg.pose || 'front';
  normState.expr = cfg.expr || 'happy';
  normState.turnDeg = cfg.turnDeg || 0;
  normState.flip = !!cfg.flip;
  normState.handGesture = cfg.handGesture || 'none';
  normState.heldProp = cfg.heldProp || 'none';
  normState.handSide = cfg.handSide || 'right';
  normState.legStyle = 'long';
  window.__NORARM = !!cfg.noRArm; window.__NOLARM = !!cfg.noLArm; window.__HEADTILT = cfg.headTilt || 0; window.__HEADYAW = cfg.headYaw || 0; window.__LOOKY = cfg.lookY || 0; window.__PITCH = cfg.pitch || 0; window.__GAIT = cfg.gait ?? null; window.__GAITLEFT = !!cfg.gaitLeft; normState.legScale = cfg.legScale || 1.75;
  normState.refShoes = true;
  normState.walkStyle = 'brisk';
  normState.bakePhase = (typeof cfg.walkPhase === 'number' && Number.isFinite(cfg.walkPhase)) ? ((cfg.walkPhase % 1) + 1) % 1 : null;
  normState.autoTalk = !!cfg.autoTalk;
  window.__FORCE_VISEME__ = cfg.viseme || null;
  normState.showGloves = false;
  normState.gogglesDown = false;
  normState.zoom = 0.88;
  normState.anim = true;

  // Render at chosen animation phase
  const nowMs = (cfg.phase || 0.25) * 1000;
  normRender(nowMs);

  // Scan tight opaque bounding box (X & Y) so shoes sit EXACTLY on ground plane (y=0) AND character fills true human height!
  const w = normCanvas.width, h = normCanvas.height;
  const img = normCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  let maxY = 0, minY = h - 1, maxX = 0, minX = w - 1;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (img[(y * w + x) * 4 + 3] > 28) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
  if (maxY <= minY) { minY = 0; maxY = h - 1; minX = 0; maxX = w - 1; }
  const pad = 10;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(w - sx, (maxX - minX) + pad * 2);
  const sh = Math.min(h - sy, (maxY - minY) + pad * 1.4);

  const out = document.createElement('canvas');
  out.width = 512;
  out.height = 640;
  const octx = out.getContext('2d');
  // Bottom-aligned tightly so bottom pixel == sole of boots and height == full cfg.h meters!
  const scale = Math.min(486 / sw, 626 / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  octx.drawImage(normCanvas, sx, sy, sw, sh, (512 - dw) * 0.5, 640 - dh, dw, dh);

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 1;
  window.__FORCE_VISEME__ = prevForce;
  normState.anim = prevAnim;
  normState.bakePhase = null;
  return { tex, aspect: 512 / 640 };
}

const CAST_CONFIGS = [
  // Inside ALTA ₱120 stall (standing behind counter so head & shoulders clearly show above cream countertop!)
  { id: 'taas_barista', charId: 'barista', x: 2.25, z: -0.92, h: 1.98, pose: 'front', turnDeg: -18, expr: 'happy', handGesture: 'cup_hold', heldProp: 'cup_coffee', handSide: 'right', rotY: -0.14, isSpeaker: true },
  // Team Lead / ALTA Buyer (walks across plaza in Scene 8 to buy ₱120 coffee, carries cup!)
  { id: 'taas_buyer', charId: 'youth_jomar', x: 0.55, z: 0.85, h: 1.82, pose: 'side', flip: false, expr: 'proud', handGesture: 'cup_hold', heldProp: 'cup_coffee', rotY: 0.14, isTeamLead: true },
  // Carlo vendor behind ₱55 cart (head & shoulders peeking above counter under bunting!)
  { id: 'migs_vendor', charId: 'mang_rey', x: -2.35, z: -0.92, h: 1.96, pose: 'front', expr: 'happy', handGesture: 'wave_open', rotY: 0.08, isSpeaker: true },
  // Construction worker in queue (engineer role w/ yellow hardhat + orange reflective vest!)
  { id: 'worker', charId: 'engineer', x: -4.63, z: 2.54, h: 1.88, pose: 'side', expr: 'happy', turnDeg: 36, rotY: 0.12, isQueue: true },
  // Long ₱55 queue curving from cart toward left foreground (matching f001–f100!)
  { id: 'q1', charId: 'mang_celso', x: -2.55, z: 0.82, h: 1.78, pose: 'back34', expr: 'happy', rotY: -0.1, isQueue: true },
  { id: 'q2', charId: 'mang_nardo', x: -3.07, z: 1.25, h: 1.74, pose: 'back34', expr: 'smirk', rotY: -0.12, isBea: true },
  { id: 'q3', charId: 'youth_lance', x: -3.59, z: 1.68, h: 1.76, pose: 'back34', expr: 'happy', rotY: -0.08, isQueue: true },
  { id: 'q4', charId: 'youth_kevin', x: -4.11, z: 2.11, h: 1.74, pose: 'back34', expr: 'wink', rotY: -0.1, isQueue: true },
  { id: 'q5', charId: 'mang_tomas', x: -5.15, z: 2.97, h: 1.84, pose: 'side', expr: 'deadpan', rotY: 0.16, isQueue: true },
  { id: 'q6', charId: 'youth_nico', x: -5.67, z: 3.40, h: 1.74, pose: 'side', expr: 'happy', rotY: 0.12, isQueue: true },
  { id: 'q7', charId: 'mang_vic', x: -6.19, z: 3.83, h: 1.74, pose: 'side', expr: 'laugh', rotY: 0.1, isQueue: true },
  // Hero foreground walker approaching the ₱55 queue (iconic f048–f100 subject!)
  { id: 'hero_walker', charId: 'youth_ryan', x: -1.4, z: 3.7, h: 1.80, pose: 'walk_back34_left', expr: 'happy', rotY: 0.04, isWalker: true },
  { id: 'blue_out', charId: 'office_blue', x: -1.6, z: 0.9, h: 1.85, pose: 'side', expr: 'happy', handGesture: 'cup_hold', heldProp: 'cup_coffee', rotY: 0, isBlue: true }
];
// taller Bea and customers
for (const c of CAST_CONFIGS) c.h = 2.16; // everyone the same height
// customers: no hats, black hair with strands, each with a different face
CAST_CONFIGS.filter((c) => !c.isSpeaker).forEach((c, n) => {
  if (c.charId === 'engineer') c.charId = 'mang_rudy';
  if (c.charId === 'office_blue') c.charId = 'mang_junior';
  const r = PINOY_ROSTER[c.charId];
  if (!r || c.charId === 'mang_rey') return;
  Object.assign(r, { hat: 'none', hcol: '#17151a', hair: ['spiky', 'short_neat', 'parted', 'curly'][n % 4],
    fh: ['none', 'mustache_black', 'goatee_black', 'stubble', 'full_beard_black'][n % 5], cheek: ['none', 'mole_cheek', 'blush_soft', 'mole_eye', 'age_lines'][(n + 2) % 5] });
});

['#f7c531', '#2fa84f', '#2f86dc', '#e4572e', '#8e5bd1', '#17a8a0', '#e8559a'].forEach((hex, n) => {
  const r = PINOY_ROSTER[CAST_CONFIGS.filter((c) => c.isQueue)[n].charId];
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  r.top = [1.35, 1.15, 1, 0.82, 0.66].map((k) => '#' + c.map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join(''));
});
PINOY_ROSTER.youth_jomar.shirt = 'polo_barong'; // no jersey number: it mirrors when he walks left
const actorMeshes = [];
const actorById = {};
const charGroup = new THREE.Group();
scene.add(charGroup);

// Shared soft contact shadow sprite
const shadowTex = makeTex(128, 128, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.48);
  g.addColorStop(0, 'rgba(20,42,78,0.42)');
  g.addColorStop(0.6, 'rgba(20,42,78,0.18)');
  g.addColorStop(1, 'rgba(20,42,78,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}, 1, 1, false);

function setActorTex(entry, tex) {
  if (entry.mesh.material.emissiveMap !== tex) entry.mesh.material.emissiveMap = tex;
  if (!entry || !tex || entry.curTex === tex) return;
  entry.curTex = tex;
  entry.mesh.material.map = tex;
  entry.mesh.material.needsUpdate = true;
  if (entry.mesh.customDepthMaterial) {
    entry.mesh.customDepthMaterial.map = tex;
    entry.mesh.customDepthMaterial.needsUpdate = true;
  }
}

function setActorPos(entry, x, y, z, rotY) {
  if (!entry) return;
  entry.mesh.position.set(x, y, z);
  if (typeof rotY === 'number') entry.mesh.rotation.y = rotY;
  entry.sh.position.x = x + 0.12;
  entry.sh.position.z = z - 0.08;
}

function setActorVisible(entry, vis) {
  if (!entry) return;
  entry.mesh.visible = vis;
  entry.sh.visible = vis;
}

function rebuildAllCharacters() {
  while (charGroup.children.length) charGroup.remove(charGroup.children[0]);
  actorMeshes.length = 0;
  for (const k of Object.keys(actorById)) delete actorById[k];

  for (let i = 0; i < CAST_CONFIGS.length; i++) {
    const cfg = CAST_CONFIGS[i];
    const baseBake = bakeSkillCharacterTexture({ ...cfg, phase: i * 0.17 });
    const geo = new THREE.PlaneGeometry(cfg.h * baseBake.aspect, cfg.h);
    // Anchor bottom of geometry at y = 0 (TRUE ground Y-snap!)
    geo.translate(0, cfg.h * 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: baseBake.tex,
      transparent: true,
      alphaTest: 0.18,
      side: THREE.DoubleSide,
      roughness: 0.92,
      metalness: 0.0,
      color: 0x999999,
      emissive: 0xffffff,
      emissiveMap: baseBake.tex,
      emissiveIntensity: 0.34
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cfg.x, 0, cfg.z);
    mesh.rotation.y = cfg.rotY || 0;
    mesh.castShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: baseBake.tex,
      alphaTest: 0.45
    });
    charGroup.add(mesh);

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 0.55),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(cfg.x + 0.12, 0.014, cfg.z - 0.08);
    charGroup.add(sh);

    const entry = {
      mesh, sh, cfg, phase: i * 0.9,
      curTex: baseBake.tex,
      baseTex: baseBake.tex,
      talkTex: null,
      walkTex: null
    };

    // Real JJ Stine viseme sprite sets for talking characters (strict active-speaker lip-sync!)
    if (cfg.isSpeaker) {
      entry.talkTex = {
        closed: bakeSkillCharacterTexture({ ...cfg, phase: i * 0.17, autoTalk: true, viseme: 'M' }).tex,
        mid: bakeSkillCharacterTexture({ ...cfg, phase: i * 0.17, autoTalk: true, viseme: 'EE' }).tex,
        open: bakeSkillCharacterTexture({ ...cfg, phase: i * 0.17, autoTalk: true, viseme: 'AH' }).tex
      };
    }
    if (cfg.isSpeaker) {
      const alt = { ...cfg, phase: i * 0.17, autoTalk: true, heldProp: 'none', handGesture: cfg.id === 'migs_vendor' ? 'point' : 'open_palm', expr: 'proud' };
      entry.altTex = {
        closed: bakeSkillCharacterTexture({ ...alt, viseme: 'M' }).tex,
        mid: bakeSkillCharacterTexture({ ...alt, viseme: 'EE' }).tex,
        open: bakeSkillCharacterTexture({ ...alt, viseme: 'AH' }).tex
      };
    }
    if (cfg.isQueue) {
      const v = (o) => bakeSkillCharacterTexture({ ...cfg, flip: false, turnDeg: 0, walkPhase: null, ...o }).tex;
      entry.views = { front: v({ pose: 'front' }), q: v({ pose: 'front', turnDeg: 45 }), qL: v({ pose: 'front', turnDeg: 45, flip: true }),
        side: v({ pose: 'side' }), sideL: v({ pose: 'side_left' }), back: v({ pose: 'back34' }), backL: v({ pose: 'back34_left' }),
        look: [22, 45, 80].map((headYaw) => v({ pose: 'front', headYaw })),
        cup: v({ pose: 'side', heldProp: 'cup_coffee', handGesture: 'cup_hold' }) };
    }
    if (cfg.id === 'taas_barista' || cfg.id === 'migs_vendor') {
      const f = (expr, extra) => [-6, 0, 6].flatMap((headTilt) => ['M', 'AH'].map((viseme) => bakeSkillCharacterTexture({ ...cfg, pose: 'front', turnDeg: 0, expr, ...extra, headTilt, autoTalk: true, viseme }).tex));
      const hide = { heldProp: 'none', handGesture: 'none', noRArm: true }, free = { heldProp: 'none' };
      const sets = { smug: ['smirk', 'proud', { ...free, handGesture: 'point' }], laugh: ['laugh', 'happy', { heldProp: 'cup_coffee', handGesture: 'cup_hold' }],
        wink: ['wink', 'laugh', { ...free, handGesture: 'thumbs_up' }], pour: ['happy', 'laugh', { ...hide, noLArm: true, lookY: -9, pitch: -8 }], raise: ['laugh', 'happy', { ...hide, lookY: 9, pitch: 7 }],
        excited: ['happy', 'laugh', cfg.id === 'migs_vendor' ? { ...hide, noLArm: true, lookY: -9, pitch: -8 } : { ...free, handGesture: 'open_palm' }] };
      entry.faces = {};
      for (const [key, [first, second, extra]] of Object.entries(sets)) { entry.faces[key] = f(first, extra); entry.faces[key + 'B'] = f(second, extra); }
    }
    const MOODS = [[0,'happy','happy'],[9,'proud','happy'],[14,'sad','happy'],[20,'proud','happy'],[25,'deadpan','laugh'],[29,'sad','happy'],[35,'thinking','happy'],[39,'shy','confused','suspicious'],[46,'sad','wink','suspicious'],[48,'thinking','happy','happy'],[54,'suspicious','confused'],[58,'relieved','happy'],[64,'relieved','relieved'],[69,'thinking','happy'],[71,'suspicious','laugh'],[74,'laugh','happy'],[78,'proud','laugh'],[84,'suspicious','suspicious'],[91,'laugh','laugh'],[97,'wink','wink'],[102,'thinking','thinking'],[105,'suspicious','confused'],[111,'proud','proud'],[116,'happy','relieved']];
    const col = cfg.id === 'taas_barista' ? 1 : cfg.id === 'migs_vendor' ? 2 : cfg.isBea ? 3 : 0;
    if (col) {
      entry.mood = {};
      for (const e of new Set(MOODS.map((r) => r[col]).filter(Boolean))) {
        entry.mood[e] = ['M', 'AH'].map((viseme) => bakeSkillCharacterTexture({ ...cfg, pose: 'front', turnDeg: 0, walkPhase: null, expr: e, autoTalk: true, viseme }).tex);
      }
      entry.moodCol = col;
    }
    if (cfg.id === 'migs_vendor') entry.backTex = bakeSkillCharacterTexture({ ...cfg, pose: 'back34', turnDeg: 0, walkPhase: null, heldProp: 'none', handGesture: 'none' }).tex;
    if (cfg.isWalker) entry.lineBackTex = bakeSkillCharacterTexture({ ...cfg, pose: 'back34', turnDeg: 0, walkPhase: null, heldProp: 'none', handGesture: 'none' }).tex;
    if (cfg.id === 'migs_vendor') entry.toLineTex = bakeSkillCharacterTexture({ ...cfg, pose: 'side_left', turnDeg: 0, walkPhase: null, heldProp: 'none', handGesture: 'none' }).tex;
    if (cfg.isBlue) entry.gait = Array.from({ length: 32 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: null, gait: k / 32 }).tex);
    if (cfg.isBea) {
      entry.act = [['point', 'suspicious', -5], ['open_palm', 'confused', 5], ['point', 'shy', 3], ['open_palm', 'suspicious', -3]].map(([handGesture, expr, headTilt]) =>
        ['M', 'EE', 'AH'].map((viseme) => bakeSkillCharacterTexture({ ...cfg, pose: 'front', turnDeg: 14, walkPhase: null, heldProp: 'none', handGesture, handSide: 'right', expr, headTilt, autoTalk: true, viseme }).tex));
      // Front-facing talking sprite set when Bea turns to question Carlo in Scene 7!
      const beaTalkCfg = { ...cfg, pose: 'front', expr: 'smirk', turnDeg: 18, phase: 0.2 };
      entry.talkTex = {
        closed: bakeSkillCharacterTexture({ ...beaTalkCfg, autoTalk: true, viseme: 'M' }).tex,
        mid: bakeSkillCharacterTexture({ ...beaTalkCfg, autoTalk: true, viseme: 'EE' }).tex,
        open: bakeSkillCharacterTexture({ ...beaTalkCfg, autoTalk: true, viseme: 'AH' }).tex
      };
    }
    if (cfg.isWalker) {
      entry.walkTex = [
        bakeSkillCharacterTexture({ ...cfg, pose: 'walk_back34_left', heldProp: 'none', handGesture: 'none', walkPhase: 0.0 }).tex,
        bakeSkillCharacterTexture({ ...cfg, pose: 'walk_back34_left', heldProp: 'none', handGesture: 'none', walkPhase: 0.5 }).tex
      ];
      entry.gait = Array.from({ length: 32 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: null, gait: k / 32, gaitLeft: true }).tex);
      entry.walkStandTex = bakeSkillCharacterTexture({ ...cfg, pose: 'back34_left', heldProp: 'none', handGesture: 'none', walkPhase: null }).tex;
    }
    if (cfg.isTeamLead) {
      entry.gait = Array.from({ length: 32 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: null, gait: k / 32, gaitLeft: false }).tex);
      entry.walkTex = [
        bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: 0.0 }).tex,
        bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: 0.25 }).tex,
        baseBake.tex, // holding the cup: only after the handover
        bakeSkillCharacterTexture({ ...cfg, heldProp: 'none', handGesture: 'none', walkPhase: null }).tex // standing, empty-handed
      ];
    }
    if (cfg.id === 'q1' || cfg.id === 'q3') { window.__PROFILE = 1; entry.sideCupGait = Array.from({ length: 16 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'cup_coffee', handGesture: 'cup_hold', handSide: 'right', walkPhase: null, gait: k / 16 }).tex); window.__PROFILE = 0; }
    if (cfg.id === 'q1' || cfg.id === 'q3') entry.cupGait = Array.from({ length: 16 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_back34_right', flip: false, heldProp: 'cup_coffee', handGesture: 'cup_hold', handSide: 'right', walkPhase: (k % 4) / 4, ...((window.__CUPSKIP = 1) && {}) }).tex);
    if (cfg.isQueue) entry.backGait = ['walk_back34_right', 'walk_back34_left'].map((pose) => [0, 0.25, 0.5, 0.75].map((walkPhase) => bakeSkillCharacterTexture({ ...cfg, pose, flip: false, turnDeg: 0, heldProp: 'none', handGesture: 'none', walkPhase }).tex));
    if (cfg.isBea) entry.gait = Array.from({ length: 16 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: null, gait: k / 16 }).tex);
    if (cfg.isQueue) entry.gait = Array.from({ length: 16 }, (_, k) => bakeSkillCharacterTexture({ ...cfg, pose: 'walk_side', flip: false, heldProp: 'none', handGesture: 'none', walkPhase: null, gait: k / 16 }).tex);
    if (cfg.isQueue) {
      const qWalkPose = cfg.pose === 'side' ? 'walk_side' : 'walk_back34_right';
      entry.walkTex = [
        bakeSkillCharacterTexture({ ...cfg, pose: qWalkPose, heldProp: 'none', handGesture: 'none', walkPhase: 0.0 }).tex,
        bakeSkillCharacterTexture({ ...cfg, pose: qWalkPose, heldProp: 'none', handGesture: 'none', walkPhase: cfg.pose === 'side' ? 0.25 : 0.5 }).tex
      ];
    }

    if (cfg.id === 'taas_barista') entry.freeTex = bakeSkillCharacterTexture({ ...cfg, heldProp: 'none', handGesture: 'none', phase: i * 0.17 }).tex;

    actorMeshes.push(entry);
    actorById[cfg.id] = entry;
  }
}

const passCup = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.24, 20), new THREE.MeshStandardMaterial({ color: '#8a5a36', roughness: 0.4 }));
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.035, 20), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
  lid.position.y = 0.135;
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), new THREE.MeshStandardMaterial({ color: '#111827' }));
  straw.position.y = 0.22;
  passCup.add(body, lid, straw);
}
const passBill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.008), new THREE.MeshStandardMaterial({ color: '#a78bfa' }));
passCup.visible = passBill.visible = false;
scene.add(passCup, passBill);

// --- 11. Continuous One-Take Aerial Dive Curve (exact match to frames 001 → 100!) ---
const CAM_POS_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(13.8, 28.5, 16.5),  // f001: Reference-style high diagonal aerial over road + plaza
  new THREE.Vector3(8.8, 21.0, 15.0),   // f020: Keeping the tall Mayumi Tower facade on frame
  new THREE.Vector3(4.2, 14.5, 13.8),   // f035: Aligning the two stalls and queue below
  new THREE.Vector3(1.0, 6.4, 11.8),    // f055: Beginning the walk-in dive toward the plaza
  new THREE.Vector3(-0.4, 3.0, 11.4),   // f075: Dropping toward yellow tactile bollards
  new THREE.Vector3(-0.25, 2.35, 11.05) // f100: Street-level hero shot framing both stalls, queue, bollards & tower
]);
const CAM_LOOK_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.0, -0.35, -1.6),
  new THREE.Vector3(-2.4, 0.12, -1.3),
  new THREE.Vector3(-1.6, 1.0, -0.8),
  new THREE.Vector3(-0.8, 1.55, -0.35),
  new THREE.Vector3(-0.35, 2.35, -0.9),
  new THREE.Vector3(-0.2, 2.85, -1.2)
]);

const PRESETS = {
  ref: { pos: new THREE.Vector3(-0.25, 2.35, 11.05), look: new THREE.Vector3(-0.2, 2.45, -1.2) },
  taas: { pos: new THREE.Vector3(1.2, 1.78, 4.35), look: new THREE.Vector3(2.2, 1.62, -0.15) },
  cart55: { pos: new THREE.Vector3(-2.35, 1.68, 4.25), look: new THREE.Vector3(-2.35, 1.45, -0.2) },
  golden: { pos: new THREE.Vector3(-0.25, 2.35, 11.05), look: new THREE.Vector3(-0.2, 2.45, -1.2) },
  side: { pos: new THREE.Vector3(7.4, 2.7, 7.2), look: new THREE.Vector3(-0.4, 1.6, -0.3) }
};

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function smoothstep(v) { v = clamp01(v); return v * v * (3 - 2 * v); }

function getDiveCamera(u) {
  u = clamp01(u);
  const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const cu = u * 0.65 + eased * 0.35;
  return {
    pos: CAM_POS_CURVE.getPointAt(cu),
    look: CAM_LOOK_CURVE.getPointAt(cu)
  };
}

// Continuous one-take camera keys (Three Sisters-style: every keyframe leads into the next, zero hard cuts)
const CAM_KEYS = [
  { t: 0.00, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 5.60, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 5.60, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 6.60, pos: new THREE.Vector3(-0.55, 2.35, 2.5), look: new THREE.Vector3(-2.3, 1.45, -0.8) },
  { t: 9.10, pos: new THREE.Vector3(-0.55, 2.35, 2.5), look: new THREE.Vector3(-2.3, 1.45, -0.8) },
  { t: 10.10, pos: new THREE.Vector3(1.5, 1.7, 3.7), look: new THREE.Vector3(2.2, 1.55, -0.5) },
  { t: 25.30, pos: new THREE.Vector3(1.5, 1.7, 3.7), look: new THREE.Vector3(2.2, 1.55, -0.5) },
  { t: 26.30, pos: new THREE.Vector3(-0.55, 2.35, 2.5), look: new THREE.Vector3(-2.3, 1.45, -0.8) },
  { t: 29.70, pos: new THREE.Vector3(-0.55, 2.35, 2.5), look: new THREE.Vector3(-2.3, 1.45, -0.8) },
  { t: 30.70, pos: new THREE.Vector3(0.3, 3.1, 2.9), look: new THREE.Vector3(-3.0, 0.95, 1.25) },
  { t: 48.90, pos: new THREE.Vector3(0.3, 3.1, 2.9), look: new THREE.Vector3(-3.0, 0.95, 1.25) },
  { t: 49.90, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 52.00, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 53.00, pos: new THREE.Vector3(0.3, 3.1, 2.9), look: new THREE.Vector3(-3.0, 0.95, 1.25) },
  { t: 54.20, pos: new THREE.Vector3(0.3, 3.1, 2.9), look: new THREE.Vector3(-3.0, 0.95, 1.25) },
  { t: 55.20, pos: new THREE.Vector3(1.5, 1.7, 3.7), look: new THREE.Vector3(2.2, 1.55, -0.5) },
  { t: 58.80, pos: new THREE.Vector3(1.5, 1.7, 3.7), look: new THREE.Vector3(2.2, 1.55, -0.5) },
  { t: 59.80, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 64.90, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 65.90, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 69.20, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 70.20, pos: new THREE.Vector3(1.3, 1.7, 4.7), look: new THREE.Vector3(0.6, 1.4, 1.4) },
  { t: 71.20, pos: new THREE.Vector3(1.3, 1.7, 4.7), look: new THREE.Vector3(0.6, 1.4, 1.4) },
  { t: 72.20, pos: new THREE.Vector3(-1.3, 1.7, 4.7), look: new THREE.Vector3(-0.6, 1.4, 1.4) },
  { t: 74.70, pos: new THREE.Vector3(-1.3, 1.7, 4.7), look: new THREE.Vector3(-0.6, 1.4, 1.4) },
  { t: 75.70, pos: new THREE.Vector3(1.3, 1.7, 4.7), look: new THREE.Vector3(0.6, 1.4, 1.4) },
  { t: 84.60, pos: new THREE.Vector3(1.3, 1.7, 4.7), look: new THREE.Vector3(0.6, 1.4, 1.4) },
  { t: 85.60, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 91.20, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 92.20, pos: new THREE.Vector3(1.3, 1.7, 4.7), look: new THREE.Vector3(0.6, 1.4, 1.4) },
  { t: 97.80, pos: new THREE.Vector3(1.3, 1.7, 4.7), look: new THREE.Vector3(0.6, 1.4, 1.4) },
  { t: 98.80, pos: new THREE.Vector3(-1.3, 1.7, 4.7), look: new THREE.Vector3(-0.6, 1.4, 1.4) },
  { t: 102.80, pos: new THREE.Vector3(-1.3, 1.7, 4.7), look: new THREE.Vector3(-0.6, 1.4, 1.4) },
  { t: 103.80, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 105.30, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 106.30, pos: new THREE.Vector3(-0.55, 2.35, 2.5), look: new THREE.Vector3(-2.3, 1.45, -0.8) },
  { t: 111.00, pos: new THREE.Vector3(-0.55, 2.35, 2.5), look: new THREE.Vector3(-2.3, 1.45, -0.8) },
  { t: 112.00, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 116.10, pos: new THREE.Vector3(-2.1, 1.45, 9.4), look: new THREE.Vector3(-0.4, 2.55, -1.0) },
  { t: 117.10, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) },
  { t: 122.00, pos: new THREE.Vector3(0, 1.7, 6.3), look: new THREE.Vector3(0, 1.35, 1.3) }
];
const _camTmpA = new THREE.Vector3();
const _camTmpB = new THREE.Vector3();
function sampleContinuousCamera(t) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1].t) i++;
  const a = CAM_KEYS[i], b = CAM_KEYS[i + 1];
  const u = smoothstep(clamp01((t - a.t) / Math.max(0.001, b.t - a.t)));
  return {
    pos: a.pos.clone().lerp(b.pos, u),
    look: a.look.clone().lerp(b.look, u)
  };
}

// Mood switcher
let curMoodGolden = false;
function applyMood(golden) {
  curMoodGolden = !!golden;
  if (golden) {
    skyUniforms.uTop.value.set('#314478');
    skyUniforms.uMid.value.set('#d97b52');
    skyUniforms.uHor.value.set('#ffd28e');
    skyUniforms.uSunCol.value.set('#ffbc70');
    scene.fog.color.set('#e5b48c');
    sun.color.set('#ffb36b'); sun.intensity = 2.35;
    hemi.color.set('#ffd5a5'); hemi.groundColor.set('#6e5544'); hemi.intensity = 0.82;
    stallGlow1.intensity = 3.2; stallGlow2.intensity = 3.2;
  } else {
    skyUniforms.uTop.value.set('#2d72d9');
    skyUniforms.uMid.value.set('#7ec0f7');
    skyUniforms.uHor.value.set('#e4f1fc');
    skyUniforms.uSunCol.value.set('#fff7d6');
    scene.fog.color.set('#cfe4f9');
    sun.color.set('#ffdf9e'); sun.intensity = 3.0;
    hemi.color.set('#9dd0ff'); hemi.groundColor.set('#f2d7a8'); hemi.intensity = 1.45;
    stallGlow1.intensity = 1.5; stallGlow2.intensity = 1.5;
  }
}

// --- Rising Coffee Steam Wisps on both stalls ---
const steamTex = makeTex(64, 64, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, 28);
  g.addColorStop(0, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}, 1, 1, false);
const steamPuffs = [];
for (const [sx, sy, sz] of [[1.9, 1.38, 0.15], [-2.25, 1.24, 0.0]]) {
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.4, depthWrite: false }));
    sp.position.set(sx, sy, sz); sp.scale.setScalar(0.18); scene.add(sp);
    steamPuffs.push({ sp, bx: sx, by: sy, bz: sz, phase: i / 4, speed: 0.42 + i * 0.06 });
  }
}

// --- Story Narration Timeline (synced to audio/narration.mp3 — embedded base64!) ---
const STORY_SUBS = __STORY_SUBS_JSON__;
const STORY_ENV = __STORY_ENV_JSON__;
const STORY_ENV_HZ = 10;
const STORY_DUR = 121.97;
const RENDER_FPS = 60;

const SCENES = [
  { id: 1,  s: 0.0,  e: 5.6,   label: 'SCENE 1 · AERIAL DIVE', short: '1 Dive',    mood: 'day' },
  { id: 2,  s: 5.6,  e: 9.1,   label: 'SCENE 2 · ₱55 CART',    short: '2 ₱55',     mood: 'day' },
  { id: 3,  s: 9.1,  e: 20.1,  label: 'SCENE 3 · ALTA ₱120',   short: '3 ALTA',    mood: 'day' },
  { id: 4,  s: 20.1, e: 25.3,  label: 'SCENE 4 · MARCO',       short: '4 Marco',   mood: 'day' },
  { id: 5,  s: 25.3, e: 29.7,  label: 'SCENE 5 · CARLO',       short: '5 Carlo',   mood: 'day' },
  { id: 6,  s: 29.7, e: 35.7,  label: 'SCENE 6 · QUEUE GAP',   short: '6 Queue',   mood: 'day' },
  { id: 7,  s: 35.7, e: 48.9,  label: 'SCENE 7 · BEA ASKS',    short: '7 Bea',     mood: 'day' },
  { id: 8,  s: 48.9, e: 64.9,  label: 'SCENE 8 · TEAM LEAD',   short: '8 Lead',    mood: 'day' },
  { id: 9,  s: 64.9, e: 91.2,  label: 'SCENE 9 · CLOSING',     short: '9 Stats',   mood: 'golden' },
  { id: 10, s: 91.2, e: 122.0, label: 'SCENE 10 · REVEAL',     short: '10 Reveal', mood: 'golden' }
];

function getSceneForTime(t) {
  for (let i = 0; i < SCENES.length; i++) {
    if (t >= SCENES[i].s && t < SCENES[i].e) return SCENES[i];
  }
  return SCENES[SCENES.length - 1];
}

// --- UI refs ---
const narAudio = document.getElementById('narration-audio');
narAudio.addEventListener('seeked', () => { storyTime = narAudio.currentTime; });
const btnPlay = document.getElementById('btn-play');
const btnMute = document.getElementById('btn-mute');
const btnStory = null;
const btnStoryRestart = null;
const scrub = document.getElementById('scrubber');
const timeReadout = document.getElementById('time-readout');
const readout = document.getElementById('frame-readout');
const selSpeed = null;
const storyTimeEl = null;
const storySeekEl = null;
const chkSubs = { checked: true };
const chkSfx = { checked: true };
const chkGolden = { checked: true };
const chkCar = { checked: true };
const audioStatus = { textContent: '', style: {} };
const scenePill = document.getElementById('scene-pill');
const framePill = document.getElementById('frame-pill');
const priceRow = document.getElementById('price-row');
const statsRow = document.getElementById('stats-row');
const titleBadge = document.getElementById('title-badge');
const subCanvas = document.getElementById('sub-canvas');
const subCtx = subCanvas.getContext('2d');
const subEaseBack = (t) => { const c = Math.max(0, Math.min(1, t)); const s = 1.70158; return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };
function parseSubSegments(html) {
  const out = []; const re = /<span class="hi">(.*?)<\/span>/g; let last = 0, m;
  while ((m = re.exec(html)) !== null) {
    if (m.index > last) out.push({ text: html.slice(last, m.index), hi: false });
    out.push({ text: m[1], hi: true });
    last = re.lastIndex;
  }
  if (last < html.length) out.push({ text: html.slice(last), hi: false });
  return out;
}
const SUB_PHRASES = [[0.0, 2.52, "Dalawang magkatabing <span class=\"hi\">iced coffee stall</span>"], [2.52, 5.3, "sa tapat ng isang busy na office building."], [5.6, 8.9, "Sa blue cart ni <span class=\"hi\">Carlo</span>, <span class=\"hi\">₱55 lang</span> ang isang cup."], [9.1, 12.5, "Pero sa katabing stall na <span class=\"hi\">Alta Coffee</span>, <span class=\"hi\">₱120</span>"], [12.5, 14.0, "ang benta ni Marco."], [14.3, 17.92, "Ang nakakapagtaka, kahit halos <span class=\"hi\">walang bumibili</span> kay Marco,"], [17.92, 19.9, "hindi niya binababaan ang presyo."], [20.1, 22.2, "“<span class=\"hi\">₱120</span> isang cup!”"], [22.5, 23.5, "“<span class=\"hi\">Premium beans</span>,"], [23.5, 25.1, "walang pila, kuha agad!”"], [25.3, 27.12, "“<span class=\"hi\">₱55 lang</span> dito,"], [27.12, 29.4, "parehong malamig, parehong matapang!”"], [29.7, 32.62, "Araw-araw, <span class=\"hi\">abot-kanto ang pila</span> kay Carlo,"], [32.62, 35.5, "habang <span class=\"hi\">nilalangaw</span> naman ang katabi niya."], [35.7, 37.26, "Kaya pagdating ng tanghali,"], [37.26, 39.5, "hindi na nakatiis ang suking si <span class=\"hi\">Bea</span>."], [39.7, 40.38, "“Carlo,"], [40.38, 42.7, "tingnan mo 'yung katabi mo oh, <span class=\"hi\">nilalangaw na</span>.”"], [42.8, 45.04, "“<span class=\"hi\">₱120 sa bangketa?</span>"], [45.04, 46.1, "Sinong bibili diyan?”"], [46.3, 47.48, "“<span class=\"hi\">May bibili diyan</span>,"], [47.48, 48.6, "Bea, abangan mo.”"], [48.9, 50.43, "Saktong may dumaang <span class=\"hi\">team lead</span>"], [50.43, 51.8, "na nagmamadali sa meeting."], [52.0, 54.1, "Nakita niya ang <span class=\"hi\">haba ng pila</span> kay Carlo,"], [54.2, 56.56, "kaya dumiretso siya kay Marco"], [56.56, 58.6, "at <span class=\"hi\">nagbayad agad ng ₱120</span>."], [58.8, 61.33, "Pero kahit may iilang bumibili kay Marco,"], [61.33, 64.6, "<span class=\"hi\">malayong-malayo pa rin</span> ang benta niya."], [64.9, 66.81, "Pagdating ng <span class=\"hi\">alas-syete ng gabi</span>,"], [66.81, 69.0, "sabay nang nagsara ang dalawang pwesto."], [69.2, 71.0, "“Pre, magkano <span class=\"hi\">total natin today</span>?”"], [71.2, 72.64, "“<span class=\"hi\">240 cups</span> sa'kin!"], [72.64, 74.6, "<span class=\"hi\">Record high</span> natin 'to!”"], [74.7, 76.82, "“Nice! <span class=\"hi\">18 cups</span> naman sa'kin—"], [76.82, 78.1, "mga ayaw pumila.”"], [78.3, 80.31, "“<span class=\"hi\">Parehong timpla lang naman</span>,"], [80.31, 83.11, "nilagyan ko lang ng brown paper sleeve,"], [83.11, 84.4, "benta na ng <span class=\"hi\">₱120</span>!”"], [84.6, 88.38, "Doon malalaman kung bakit <span class=\"hi\">hindi nag-aalala</span> si Marco"], [88.38, 90.9, "kahit kakaunti ang customers niya."], [91.2, 93.64, "Akala ng lahat magkalaban sila—"], [93.64, 96.22, "pero <span class=\"hi\">magkaibigan at business partners</span> pala"], [96.22, 97.6, "sina Carlo at Marco."], [97.8, 100.77, "<span class=\"hi\">Iisa lang ang espresso machine</span> nila sa likod ng trapal,"], [100.77, 102.6, "at <span class=\"hi\">50-50</span> sila sa kita."], [102.8, 105.1, "Ang diskarte nila? <span class=\"hi\">PRICE ANCHORING</span>."], [105.3, 107.88, "Kung nag-solo si Carlo sa ₱55,"], [107.88, 109.27, "iisipin ng tao na <span class=\"hi\">mahal ito</span>"], [109.27, 110.8, "para sa street coffee."], [111.0, 113.13, "Pero dahil may <span class=\"hi\">₱120 sa tabi niya</span>,"], [113.13, 115.9, "biglang naging <span class=\"hi\">sulit tingnan</span> ang kape niya—"], [116.1, 118.16, "habang sinasalo naman ni Marco"], [118.16, 122.0, "ang mga handang magbayad ng <span class=\"hi\">mas mahal para hindi pumila</span>."]];
function drawThreeSistersSub(cue, tSec) {
  subCtx.clearRect(0, 0, 1080, 1920);
  const active = SUB_PHRASES.find((p) => tSec >= p[0] && tSec < p[1]);
  if (!active) return;
  const age = tSec - active[0], pop = age < 0.14 ? 0.86 + subEaseBack(age / 0.14) * 0.14 : 1;
  const words = [];
  for (const sg of parseSubSegments(active[2])) for (const w of sg.text.split(/(\s+)/)) if (w) words.push({ text: w, hi: sg.hi });
  subCtx.save();
  subCtx.font = '800 37px "Arial Black", Impact, sans-serif';
  subCtx.textBaseline = 'middle'; subCtx.textAlign = 'left'; subCtx.lineJoin = 'round'; subCtx.miterLimit = 2;
  const lines = [[]]; let lineW = 0;
  for (const w of words) {
    const ww = subCtx.measureText(w.text).width;
    if (lineW + ww > 880 && w.text.trim() !== '' && lines[lines.length - 1].length) { lines.push([w]); lineW = ww; }
    else { lines[lines.length - 1].push(w); lineW += ww; }
  }
  const cy0 = 1585 + lines.length * 24;
  subCtx.translate(540, cy0); subCtx.scale(pop, pop); subCtx.translate(-540, -cy0);
  lines.forEach((ln, li) => {
    const lw = ln.reduce((n, w) => n + subCtx.measureText(w.text).width, 0), y = 1585 + li * 48 + 24;
    let x = 540 - lw / 2;
    subCtx.strokeStyle = '#12101a'; subCtx.lineWidth = 10; subCtx.shadowColor = 'rgba(0,0,0,0.72)'; subCtx.shadowBlur = 12; subCtx.shadowOffsetY = 4;
    for (const w of ln) { subCtx.strokeText(w.text, x, y); x += subCtx.measureText(w.text).width; }
    subCtx.shadowColor = 'transparent'; x = 540 - lw / 2;
    for (const w of ln) { subCtx.fillStyle = w.hi ? '#ffe03b' : '#ffffff'; subCtx.fillText(w.text, x, y); x += subCtx.measureText(w.text).width; }
  });
  subCtx.restore();
}
const shotBtns = [];
const shotsEl = document.getElementById('shots');
const sceneBtns = SCENES.map((sc) => {
  const b = document.createElement('button');
  b.className = 'shot-btn';
  b.innerHTML = `<span class="st">${sc.s.toFixed(1)}s</span><span>${sc.label}</span>`;
  b.addEventListener('click', () => seekStoryTo(sc.s + 0.02));
  shotsEl.appendChild(b);
  return b;
});

function fmtSec(s) {
  if (!isFinite(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

// --- Web Audio API Café BGM + City Ambience + Timed SFX ---
let audioCtx = null, bgmGain = null, bgmTimer = null, ambSource = null;
let lastStepSfx = 0;
function stepSfx(active) {
  if (!active || !chkSfx.checked) return;
  const now = performance.now() / 1000;
  if (now - lastStepSfx < 0.34) return;
  lastStepSfx = now;
  playSfx('step');
}
function ensureAudioCtx() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      bgmGain = audioCtx.createGain();
      bgmGain.gain.value = 0.09;
      bgmGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (_) {}
}
function startBgm() {
  if (!chkSfx.checked) return;
  ensureAudioCtx();
  if (!audioCtx) return;
  try {
    if (!ambSource) {
      const len = audioCtx.sampleRate * 2;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
      ambSource = audioCtx.createBufferSource();
      ambSource.buffer = buf; ambSource.loop = true;
      const lp = audioCtx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340;
      const g = audioCtx.createGain(); g.gain.value = 0.045;
      ambSource.connect(lp); lp.connect(g); g.connect(bgmGain); ambSource.start();
    }
    if (!bgmTimer) {
      const chords = [[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,349.23]];
      let step = 0;
      const hit = () => {
        if (!audioCtx || !chkSfx.checked || !isPlayingStory) return;
        const now = audioCtx.currentTime;
        chords[step % chords.length].forEach((f, i) => {
          const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
          o.type = i % 2 === 0 ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.045, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
          o.connect(g); g.connect(bgmGain); o.start(now); o.stop(now + 2.5);
        });
        step++;
      };
      hit(); bgmTimer = setInterval(hit, 2600);
    }
    bgmGain.gain.setTargetAtTime(0.09, audioCtx.currentTime, 0.15);
  } catch (_) {}
}
function pauseBgm() {
  if (audioCtx && bgmGain) { try { bgmGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.12); } catch (_) {} }
}
function playSfx(kind) {
  if (!chkSfx.checked) return;
  ensureAudioCtx();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const tone = (f, st, d, v = 0.08, ty = 'sine') => {
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.type = ty; o.frequency.setValueAtTime(f, now + st);
      g.gain.setValueAtTime(0.0001, now + st); g.gain.linearRampToValueAtTime(v, now + st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + st + d);
      o.connect(g); g.connect(audioCtx.destination); o.start(now + st); o.stop(now + st + d + 0.02);
    };
    if (kind === 'bell' || kind === 'chime') { tone(1046.5, 0, 0.45); tone(1318.5, 0.08, 0.55, 0.07); }
    else if (kind === 'ice') { tone(2200, 0, 0.08, 0.04, 'triangle'); tone(2750, 0.09, 0.07, 0.035, 'triangle'); }
    else if (kind === 'cash' || kind === 'coin') { tone(1568, 0, 0.18, 0.07); tone(2093, 0.09, 0.35, 0.08); }
    else if (kind === 'reveal') { tone(261.63, 0, 0.9, 0.06, 'triangle'); tone(329.63, 0.05, 0.9, 0.05); tone(392, 0.1, 1.0, 0.05); }
    else if (kind === 'step') { tone(108, 0, 0.075, 0.032, 'sine'); tone(74, 0.018, 0.055, 0.018, 'triangle'); }
    else if (kind === 'whoosh') { tone(180, 0, 0.22, 0.02, 'triangle'); tone(320, 0.07, 0.2, 0.016, 'triangle'); }
    else if (kind === 'pop') { tone(520, 0, 0.05, 0.022, 'square'); tone(760, 0.035, 0.04, 0.015, 'square'); }
  } catch (_) {}
}

// --- State ---
const RENDER_MODE = new URLSearchParams(window.location.search).get('render') === '1';
if (RENDER_MODE) {
  document.body.classList.add('render-mode');
  resize();
}

let isPlayingStory = false;
let storyTime = 0; // master timeline in seconds (0..121.97)
let speedMul = 1.0;
let freeOrbit = false;
let presetAnim = null;
let lastSubIdx = -1;
let curSceneId = -1;
let audioOk = true;
let goldenOverride = null;

function setActiveShotBtn(el) {
  shotBtns.forEach((b) => b.classList.toggle('active', b === el));
}

function updatePlayButtons() {
  btnPlay.textContent = isPlayingStory ? '⏸ Pause' : '▶ Play';
  btnPlay.classList.toggle('active', isPlayingStory);
}

// run the arm fix right before every draw
if (renderer) { const draw = renderer.render.bind(renderer); renderer.render = (sc, cam) => { glueArms(); draw(sc, cam); }; }
function glueArms() {
  // and in that shot the cart seller turns toward his line
  if (storyTime >= 9.1 && storyTime < 14.3) {
    const v = actorMeshes.find((a) => a.cfg.id === 'migs_vendor');
    if (v && v.toLineTex) { v.mesh.scale.x = Math.abs(v.mesh.scale.x); setActorTex(v, v.toLineTex); }
  }
  // everyone waiting in line looks at the cart seller, so a camera in front sees their backs
  for (const a of actorMeshes) {
    const waiting = (a.cfg.isQueue && !a.step && !a.gone) || (a.cfg.isWalker && storyTime > 5.6);
    if (!waiting || !a.mesh.visible) continue;
    const x = a.mesh.position.x, z = a.mesh.position.z, face = Math.atan2(-2.35 - x, -0.92 - z);
    let rel = Math.atan2(camera.position.x - x, camera.position.z - z) - face; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    if (Math.abs(rel) < Math.PI / 3) continue;
    const across = Math.sin(face) * camera.matrixWorld.elements[0] + Math.cos(face) * camera.matrixWorld.elements[2];
    // Alta wide shot: the line stands in profile, looking toward the cart
    const profile = storyTime >= 9.1 && storyTime < 14.3 && a.views;
    const tex = profile ? (across < 0 ? a.views.sideL : a.views.side) : a.views ? (across < 0 ? a.views.backL : a.views.back) : a.lineBackTex;
    if (!tex) continue;
    a.mesh.scale.x = Math.abs(a.mesh.scale.x);
    setActorTex(a, tex);
  }
  // glue the 3D arms to the seller's real shoulders every frame
  if (window.__props) {
    const P2 = window.__props;
    for (const [g, id] of [[P2.marco, 'taas_barista'], [P2.big, 'taas_barista'], [P2.pour, 'migs_vendor']]) {
      const m = actorMeshes.find((x) => x.cfg.id === id);
      if (!g || !g.visible || !m) continue;
      m.mesh.updateMatrixWorld(true); g.updateMatrixWorld(true);
      const W = m.mesh.geometry.parameters.width, H = m.mesh.geometry.parameters.height;
      for (const o of g.children.slice()) {
        if (!o.geometry || o.geometry.type !== 'TubeGeometry') continue;
        if (!o.userData.pts) { const c = o.geometry.parameters.path; o.userData.pts = [c.getPoint(0), c.getPoint(0.5), c.getPoint(1)]; o.userData.r = 0.021; o.userData.joint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), o.material); g.add(o.userData.joint); }
        const [start, mid, end] = o.userData.pts;
        const side = start.x + g.position.x > m.mesh.position.x ? 1 : -1;
        const sh = g.worldToLocal(m.mesh.localToWorld(new THREE.Vector3(side * (id === 'taas_barista' ? 0.108 : 0.09) * W, 0.585 * H, 0.012)));
        const elbow = sh.clone().lerp(end, 0.5); elbow.x += side * 0.13; elbow.y = Math.min(sh.y, end.y) - 0.09;
        o.userData.joint.position.copy(sh); o.geometry.dispose(); o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([sh, elbow, end]), 32, o.userData.r, 10);
      }
    }
  }
}

function renderStoryAtTime(t, wallElapsed, allowSfx) {
  t = Math.max(0, Math.min(STORY_DUR, t));
  const frameIdx = Math.floor(t * RENDER_FPS);
  const sc = getSceneForTime(t);
  const localT = t - sc.s;
  const scDur = Math.max(0.01, sc.e - sc.s);
  const p = clamp01(localT / scDur);

  // Transport & HUD readouts
  const fIdx = Math.min(3659, Math.max(0, Math.round(t * 30)));
  scrub.value = String(fIdx);
  if (timeReadout) timeReadout.textContent = `${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')} / 2:02.0`;
  readout.textContent = `f ${fIdx} / 3659`;
  framePill.textContent = `F${String(frameIdx).padStart(4, '0')} / ${t.toFixed(2)}s`;

  if (sc.id !== curSceneId) {
    curSceneId = sc.id;
    scenePill.textContent = sc.label;
    sceneBtns.forEach((b, i) => b.classList.toggle('active', i === sc.id - 1));
  }

  // Lighting mood (follows scene automatically unless user manually toggled golden checkbox)
  const wantGold = goldenOverride !== null ? goldenOverride : (sc.mood === 'golden');
  if (wantGold !== curMoodGolden) {
    applyMood(wantGold);
    chkGolden.checked = wantGold;
  }

  // Timed overlay chips & title card (Three Sisters-style graphic beats)
  priceRow.classList.toggle('show', (t >= 5.6 && t < 19.9) || (t >= 20.1 && t < 29.5));
  statsRow.classList.toggle('show', t >= 71.2 && t < 86.0);
  titleBadge.classList.toggle('show', t >= 102.5 && t < 116.5);

  // Envelope amplitude for strict active-speaker lip-sync
  const envIdx = Math.min(STORY_ENV.length - 1, Math.max(0, Math.floor(t * STORY_ENV_HZ)));
  const activeAnim = isPlayingStory || RENDER_MODE;
  const envAmp = activeAnim ? (STORY_ENV[envIdx] / 100) : 0;

  // Subtitle lookup (visible from frame 0 like Three Sisters!)
  let sIdx = -1;
  for (let i = 0; i < STORY_SUBS.length; i++) {
    if (t >= STORY_SUBS[i].t0 && t <= STORY_SUBS[i].t1) { sIdx = i; break; }
  }
  const cue = sIdx >= 0 ? STORY_SUBS[sIdx] : (t < 0.6 ? STORY_SUBS[0] : null);
  let activeSpeaker = 'narrator';
  if (chkSubs.checked && cue) {
    activeSpeaker = cue.speaker || 'narrator';
    drawThreeSistersSub(cue, t);
    if (allowSfx && sIdx >= 0 && sIdx !== lastSubIdx) {
      lastSubIdx = sIdx;
      if (cue.sfx) playSfx(cue.sfx);
      else if (sIdx === 0 || cue.cam !== STORY_SUBS[sIdx - 1].cam) playSfx('whoosh');
    }
  } else {
    drawThreeSistersSub(null, t);
  }

  // Wall-clock time drives idle life even before Play (trees, steam, car loop, breathing)
  const st = activeAnim ? t : wallElapsed;

  // Animated boulevard car (drives across boulevard in intro dive AND loops gently during daytime!)
  const carDrive = sc.id === 1 ? p : ((st * 0.14) % 1);
  car.position.x = -14 + carDrive * 36;
  car.visible = chkCar.checked;

  // Trees sway + coffee steam wisps
  for (const tr of animatedTrees) tr.userData.update(st);
  for (const pf of steamPuffs) {
    const u = (st * pf.speed + pf.phase) % 1;
    pf.sp.position.set(pf.bx + Math.sin(st * 2 + pf.phase * 6) * 0.07, pf.by + u * 0.72, pf.bz);
    pf.sp.scale.setScalar(0.14 + u * 0.28);
    pf.sp.material.opacity = (1 - u) * 0.4;
  }

  // Character Choreography
  const marco = actorById.taas_barista;
  const carlo = actorById.migs_vendor;
  const bea = actorById.q2;
  const buyer = actorById.taas_buyer;
  const walker = actorById.hero_walker;
  const isClosing = t >= 64.9;

  // Queue characters visible during day, disperse at closing time (64.9s+)
  for (const a of actorMeshes) {
    if (a.cfg.isQueue) setActorVisible(a, !isClosing);
  }

  // Hero walker (orange shirt) strides from foreground right toward ₱55 queue during intro dive (0..6.5s)
  if (walker) {
    const wt = clamp01((t - 0.8) / 4.8);
    const wx = -0.35 + wt * -6.01;
    const wz = 4.65 + wt * -0.63;
    const moving = wt < 1;
    const bob = 0;
    setActorPos(walker, wx, bob, wz, 0.04);
    if (walker.walkTex) {
      setActorTex(walker, moving ? walker.gait[Math.floor(wt * 6.05 / 1.05 * 32) % 32] : (walker.walkStandTex || walker.baseTex));
    }
    stepSfx(moving);
    setActorVisible(walker, !isClosing);
  }

  // Team Lead / ALTA Buyer (youth_jomar) choreography:
  // During Scene 1–7: walks casually away from ALTA carrying iced coffee (matching f095!)
  // During Scene 8 (48.9–64.9s): full story beat — walks in left → pauses at Carlo's long queue → strides to ALTA → buys ₱120 → walks right!
  if (buyer) {
    if (isClosing) {
      setActorVisible(buyer, false);
    } else if (t < 48.9) {
      setActorVisible(buyer, t < 5.6);
      const u = clamp01(t / 5.6);
      const bx = 0.95 - u * 0.82;
      setActorPos(buyer, bx, 0, 1.45, 0);
      setActorTex(buyer, buyer.walkTex[3]);
      buyer.mesh.rotation.z = 0;
    } else {
      setActorVisible(buyer, true);
      let bx = 6.2, bz = 2.6, walking = true, rot = 0.25, hasCup = false;
      if (t < 52.0) {
        const u = smoothstep((t - 48.9) / 3.1);
        bx = 6.2 - u * 3.6;
        bz = 2.6 - u * 0.9;
      } else if (t < 54.2) {
        bx = 2.6; bz = 1.7; walking = false; rot = 0.08;
      } else if (t < 57.2) {
        const u = smoothstep((t - 54.2) / 3.0);
        bx = 2.6 - u * 1.3;
        bz = 1.7 - u * 0.35;
      } else if (t < 60.2) {
        bx = 1.3; bz = 1.35; walking = false; rot = 0.1; hasCup = t >= 59.6;
      } else {
        const u = smoothstep((t - 60.2) / 4.6);
        bx = 1.3 + u * 4.9;
        bz = 1.35 + u * 0.95;
        hasCup = true;
      }
      const stride = 0;
      setActorPos(buyer, bx, stride, bz, rot);
      buyer.mesh.rotation.z = 0;
      if (buyer.walkTex) {
        const dist = t < 52.0 ? Math.hypot(bx - 6.2, bz - 2.6) : t < 57.2 ? 3.79 + Math.hypot(bx - 2.6, bz - 1.4) : 5.40 + Math.hypot(bx - 1.3, bz - 0.45);
        setActorTex(buyer, walking ? buyer.gait[Math.floor(dist / 1.05 * 32) % 32] : buyer.walkTex[hasCup ? 2 : 3]);
        window.__walkCup = walking && hasCup;
      }
      stepSfx(walking && !hasCup);
    }
  }

  // Handover: bill to Marco (57.4-58.4), then cup to the buyer (58.6-59.6)
  if (marco) setActorTex(marco, (t >= 57.2 && t < 64.9) ? marco.freeTex : marco.baseTex);
  const pay = clamp01((t - 57.4) / 1.0);
  passBill.visible = t >= 57.4 && t < 58.5;
  passBill.position.set(1.52, 1.08, 0.52).lerp(new THREE.Vector3(2.02, 1.22, -0.28), smoothstep(pay));
  const give = smoothstep(clamp01((t - 58.6) / 1.0));
  passCup.visible = t >= 58.3 && t < 59.6;
  passCup.position.set(2.05, 1.22, -0.28).lerp(new THREE.Vector3(1.55, 1.08, 0.52), give);
  passCup.position.y += Math.sin(give * Math.PI) * 0.12;

  // Queue inches forward one person at a time

  // Marco & Carlo positions (behind stalls during day; walk out to meet side-by-side at closing time!)
  if (marco && carlo) {
    if (isClosing) {
      const join = smoothstep((t - 64.9) / 3.8);
      const mx = marco.cfg.x + (0.72 - marco.cfg.x) * join;
      const mz = marco.cfg.z + (1.45 - marco.cfg.z) * join;
      const cx = carlo.cfg.x + (-0.72 - carlo.cfg.x) * join;
      const cz = carlo.cfg.z + (1.45 - carlo.cfg.z) * join;
      const wm = 0;
      const wc = 0;
      setActorPos(marco, mx, wm, mz, -0.22);
      setActorPos(carlo, cx, wc, cz, 0.22);
    } else {
      setActorPos(marco, marco.cfg.x, 0, marco.cfg.z, marco.cfg.rotY);
      setActorPos(carlo, carlo.cfg.x, 0, carlo.cfg.z, carlo.cfg.rotY);
    }
  }

  // Strict active-speaker REAL JJ Stine lip-sync (closed / EE / AH visemes) + breathing + gentle sway
  const spMap = { taas_barista: 'marco', migs_vendor: 'carlo', q2: 'bea' };
  for (const a of actorMeshes) {
    if (!a.mesh.visible) continue;
    const role = spMap[a.cfg.id];
    const talking = activeAnim && role && role === activeSpeaker && envAmp > 0.08;
    const isBeaScene = a.cfg.isBea && t >= 35.7 && t < 48.9;

    if (a.talkTex && (a.cfg.isSpeaker || isBeaScene)) {
      if (talking) {
        const beat = Math.sin(t * 17.5 + a.phase);
        const key = (envAmp > 0.45 && beat > -0.1) ? 'open' : (beat > -0.45 ? 'mid' : 'closed');
        const g = Math.floor(t / 2); if (a.lastG !== g) { a.lastG = g; if (a.altTex) playSfx('pop'); }
        setActorTex(a, (a.altTex && Math.floor(t / 2) % 2 ? a.altTex : a.talkTex)[key]);
      } else if (isBeaScene) {
        setActorTex(a, a.talkTex.closed);
      } else {
        setActorTex(a, a.talkTex.closed);
      }
    } else if (a.cfg.isBea && !isBeaScene) {
      setActorTex(a, a.baseTex);
    }

    const idleSway = Math.sin(st * 1.7 + a.phase) * 0.012;
    const breath = 1.0 + Math.sin(st * (talking ? 12.0 : 2.1) + a.phase) * (talking ? 0.018 + envAmp * 0.04 : 0.022);
    a.mesh.scale.set(talking ? 1.0 + envAmp * 0.018 : 1.0, breath, 1.0);
    if (!a.cfg.isTeamLead) {
      a.mesh.rotation.z = talking ? Math.sin(st * 7.5 + a.phase) * 0.042 * envAmp : idleSway;
    }
    // small nod so listeners are not frozen
    if (!a.cfg.isTeamLead && !a.cfg.isQueue && !talking) a.mesh.rotation.z += Math.pow(Math.max(0, Math.sin(st * 2.9 + a.phase * 7)), 8) * 0.03;
    const dx = camera.position.x - a.mesh.position.x;
    const dz = camera.position.z - a.mesh.position.z;
    a.mesh.rotation.y = Math.atan2(dx, dz) * 0.36 + (a.cfg.rotY || 0) * 0.64;
    a.mesh.rotation.order = 'YXZ';
    a.mesh.rotation.x = a.cfg.isSpeaker ? 0 : -Math.min(0.55, Math.max(0, Math.atan2(camera.position.y - 1.3, Math.hypot(dx, dz))));
    if (a.cfg.id === 'taas_barista') a.mesh.scale.x *= 1.12;
  }

  // Deterministic continuous camera choreography (yields immediately when user drags to orbit!)
  const openFov = smoothstep(t / 1.15) * (1 - smoothstep((t - 4.35) / 1.25));
  const wantedFov = 58 + 8 * openFov;
  if (Math.abs(camera.fov - wantedFov) > 0.01) {
    camera.fov = wantedFov;
    camera.updateProjectionMatrix();
  }
  if (!freeOrbit || RENDER_MODE) {
    let camPos, camLook;
    if (sc.id === 1) {
      // One-take aerial dive; its final keyframe matches the continuous street-level path.
      const dive = getDiveCamera(clamp01(t / 5.55));
      camPos = dive.pos;
      camLook = dive.look;
    } else {
      const flow = sampleContinuousCamera(t);
      camPos = flow.pos;
      camLook = flow.look;
      // Smoothly follow the team lead through the payment/walk-away beat.
      const followK = sc.id === 8 ? smoothstep(p * 0.78) : 0;
      if (followK > 0 && buyer) {
        const bp = buyer.mesh.position;
        camPos.x = camPos.x * (1 - followK) + bp.x * 0.72 * followK;
        camPos.y = camPos.y * (1 - followK) + 1.55 * followK;
        camPos.z = camPos.z * (1 - followK) + 3.18 * followK;
        camLook.x = camLook.x * (1 - followK) + bp.x * followK;
        camLook.y = camLook.y * (1 - followK) + 1.22 * followK;
        camLook.z = camLook.z * (1 - followK) + bp.z * followK;
      }
      // Bill/cup handover close-up eases in and out instead of popping to a new shot.
      const payK = smoothstep(clamp01((t - 57.0) / 0.35)) * (1 - smoothstep(clamp01((t - 59.85) / 0.55)));
      if (payK > 0) {
        _camTmpA.set(1.72, 1.45, 2.55);
        _camTmpB.set(1.78, 1.24, -0.08);
        camPos.lerp(_camTmpA, payK);
        camLook.lerp(_camTmpB, payK);
      }
    }
    // Handheld-style gentle drift, matching the continuous Three Sisters camera feel.
    // never-still camera: slow arc + push in/out, plus a small punch on each gesture beat
    const arm = camPos.clone().sub(camLook);
    arm.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(t * 0.55) * 0.09);
    arm.multiplyScalar(1 + Math.sin(t * 0.8) * 0.07 - Math.pow(Math.max(0, Math.cos(t * Math.PI)), 6) * 0.025);
    camPos.copy(camLook).add(arm);
    camPos.x += Math.sin(t * 1.45) * 0.035;
    camPos.y += Math.cos(t * 1.15) * 0.022;
    const mk = smoothstep(clamp01((t - 97.3) / 0.8)) * (1 - smoothstep(clamp01((t - 102.6) / 0.8)));
    camPos.lerp(new THREE.Vector3(Math.sin(t * 0.55) * 0.5, 1.9, 6.6), mk);
    camLook.lerp(new THREE.Vector3(0, 1.3, 1.4), mk);
    const SHOTS = [
      [0.0, 5.3, null, null, [0.9, 0.75, 9.6], [0.2, 0.85, 8.6], [-0.2, 2.0, 0], false, 1],
      [9.1, 14.0, null, null, [4.7, 1.75, 1.9], [4.2, 1.7, 1.7], [-1.2, 1.15, 0.5], false, 1],
      [14.3, 17.2, 'taas_barista', 'smug', [2.6, 1.75, 1.75], [2.4, 1.72, 1.35], [2.25, 1.5, -0.8], false, 1.75],
      [17.2, 20.0, 'taas_barista', 'raise', [1.9, 1.28, 2.0], [2.05, 1.32, 1.75], [2.4, 1.72, -0.8], false, 1.6],
      [20.1, 25.3, 'taas_barista', 'pour', [2.75, 1.72, 2.05], [2.6, 1.65, 1.75], [2.4, 1.47, -0.3], true, 1.8],
      [25.3, 29.6, 'migs_vendor', 'excited', [-1.7, 1.95, 1.55], [-2.05, 1.8, 1.2], [-2.14, 1.56, -0.6], true, 1.45],
      [31.0, 35.7, null, null, [-0.35, 5.6, 10.0], [-0.4, 5.4, 9.65], [-0.55, 1.9, 0.9], false, 0.74],
      [51.5, 55.5, null, null, [-0.35, 5.6, 10.0], [-0.4, 5.4, 9.65], [-0.55, 1.9, 0.9], false, 0.74],
      [35.7, 39.5, null, null, [-0.35, 5.6, 10.0], [-0.4, 5.4, 9.65], [-0.55, 1.9, 0.9], false, 0.74],
      [46.3, 48.8, 'migs_vendor', 'wink', [-3.05, 1.4, 1.2], [-2.8, 1.5, 0.95], [-2.35, 1.6, -0.9], true, 1.9],
      [74.7, 78.2, 'taas_barista', 'laugh', null, null, null, true, 1.85],
      [78.3, 84.5, 'taas_barista', 'wink', null, null, null, true, 1.85]
    ];
    const shot = window.__shot = SHOTS.find((q) => t >= q[0] && t < q[1]);
    if (shot && shot[4]) {
      const k = smoothstep((t - shot[0]) / (shot[1] - shot[0]));
      camPos.set(...shot[4]).lerp(new THREE.Vector3(...shot[5]), k);
      camLook.set(...shot[6]);
    }
    const zoom = ((shot && shot[8]) || 1) * (shot && shot[2] ? 0.86 : 1);
    if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
    if (t < 5.6) {
      // steep aerial over the road, then a fast swoop to eye level (matches the reference)
      const k = smoothstep(clamp01((t - 0.15) / 2.1));
      camPos.set(11.0, 27.0, 19.0).lerp(new THREE.Vector3(-1.55, 1.65, 8.7), k);
      camLook.set(0.5, 0.0, 3.0).lerp(new THREE.Vector3(-0.35, 2.3, -1.0), smoothstep(clamp01((t - 0.5) / 1.9)));
      const push = smoothstep(clamp01((t - 2.25) / 3.3));
      camPos.z -= push * 0.9;
    }
    if (t >= 39.5 && t < 46.3) {
      const k = smoothstep((t - 39.5) / 6.8);
      camPos.set(-0.15, 2.05, 3.55).lerp(new THREE.Vector3(-0.35, 1.98, 3.05), k);
      camLook.set(-1.45, 1.6, 0.6);
    }
    camera.position.copy(camPos);
    controls.target.copy(camLook);
    camera.lookAt(camLook);
  }

  // faces react to what is being narrated (close-up shots keep their own)
  {
    const MOODS = [[0,'happy','happy'],[9,'proud','happy'],[14,'sad','happy'],[20,'proud','happy'],[25,'deadpan','laugh'],[29,'sad','happy'],[35,'thinking','happy'],[39,'shy','confused','suspicious'],[46,'sad','wink','suspicious'],[48,'thinking','happy','happy'],[54,'suspicious','confused'],[58,'relieved','happy'],[64,'relieved','relieved'],[69,'thinking','happy'],[71,'suspicious','laugh'],[74,'laugh','happy'],[78,'proud','laugh'],[84,'suspicious','suspicious'],[91,'laugh','laugh'],[97,'wink','wink'],[102,'thinking','thinking'],[105,'suspicious','confused'],[111,'proud','proud'],[116,'happy','relieved']];
    const row = MOODS.filter((r) => t >= r[0]).pop();
    const cue = STORY_SUBS.filter((c) => t >= c.t0).pop();
    const who = { 1: 'marco', 2: 'carlo', 3: 'bea' };
    for (const a of actorMeshes) {
      const e = a.mood && row && row[a.moodCol];
      if (!e) continue;
      const speaking = cue && cue.speaker === who[a.moodCol] && (cue.t1 === undefined || t < cue.t1);
      setActorTex(a, a.mood[e][speaking && Math.sin(t * 17) > 0 ? 1 : 0]);
    }
  }
  
  const shot = window.__shot;
  if (shot) {
    const a = actorMeshes.find((x) => x.cfg.id === shot[2]);
    for (const q of actorMeshes) if (q.cfg.isQueue) q.mesh.visible = q.mesh.visible && shot[0] !== 46.3;
    if (a && a.faces) {
      const set = a.faces[shot[3] + (((t - shot[0]) % 2.4) > 1.4 ? 'B' : '')];
      setActorTex(a, set[[0, 1, 2, 1][Math.floor(t * 3.5) % 4] * 2 + (shot[7] && Math.sin(t * 17) > 0 ? 1 : 0)]);
      a.mesh.rotation.z = Math.sin(t * 4.2) * 0.035;
      a.mesh.scale.y *= 1 + Math.abs(Math.sin(t * 6.5)) * 0.02;
    }
  }
  if (!window.__props) {
    const P = window.__props = {};
    const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, ...extra });
    const add = (g, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const c = cv.getContext('2d');
    c.fillStyle = '#14110d'; c.fillRect(0, 0, 256, 160); c.strokeStyle = c.fillStyle = '#f0c24b'; c.lineWidth = 10; c.strokeRect(10, 10, 236, 140); c.font = '900 84px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₱120', 128, 84);
    P.sign = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.31), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); scene.add(P.sign);
    const g = P.pour = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.11, 0.085, 0.3, 20, 1, true), mat('#dff3ff', { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 0.15, 0);
    P.milk = add(g, new THREE.CylinderGeometry(0.095, 0.082, 0.2, 20), mat('#c89b6a'), 0, 0.1, 0);
    for (let i = 0; i < 4; i++) add(g, new THREE.BoxGeometry(0.065, 0.065, 0.065), mat('#eefaff', { transparent: true, opacity: 0.7 }), Math.cos(i * 1.7) * 0.04, 0.2 + i * 0.018, Math.sin(i * 1.7) * 0.04).rotation.set(i, i * 0.7, 0);
    const jug = add(g, new THREE.CylinderGeometry(0.1, 0.085, 0.2, 20), mat('#e8e6e0', { metalness: 0.4 }), 0.17, 0.56, 0); jug.rotation.z = 0.95;
    add(g, new THREE.TorusGeometry(0.065, 0.018, 8, 20), jug.material, 0.28, 0.63, 0);
    P.stream = add(g, new THREE.CylinderGeometry(0.012, 0.016, 0.34, 8), mat('#4a2a14'), 0.04, 0.37, 0);
    const ink = new THREE.MeshBasicMaterial({ color: '#241a18' });
    const arm = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.07, 0.18, -0.68), new THREE.Vector3(0.46, 0.27, -0.35), new THREE.Vector3(0.3, 0.64, 0));
    add(g, new THREE.TubeGeometry(arm, 32, 0.031, 12), ink, 0, 0, 0);
    add(g, new THREE.SphereGeometry(0.052, 20, 16), ink, 0.3, 0.64, 0);
    scene.add(g);
  }
  const P = window.__props;
  if (!P.marco) {
    const g = P.marco = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: '#241a18' });
    const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, ...extra });
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    add(new THREE.CylinderGeometry(0.085, 0.066, 0.22, 24, 1, true), mat('#dff3ff', { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0.2, 1.22, 0.74);
    P.fill = add(new THREE.CylinderGeometry(0.072, 0.064, 0.16, 24), mat('#7a4a24'), 0.2, 1.19, 0.74);
    const jug = add(new THREE.CylinderGeometry(0.095, 0.08, 0.2, 24), mat('#e8e6e0', { metalness: 0.4 }), 0.34, 1.52, 0.74); jug.rotation.z = 0.95;
    add(new THREE.TorusGeometry(0.065, 0.017, 8, 24), jug.material, 0.45, 1.6, 0.74);
    P.flow = add(new THREE.CylinderGeometry(0.01, 0.014, 0.24, 8), mat('#4a2a14'), 0.23, 1.39, 0.74);
    const arm = new THREE.QuadraticBezierCurve3(V(0.17, 1.4, 0.02), V(0.62, 1.34, 0.35), V(0.52, 1.6, 0.74));
    add(new THREE.TubeGeometry(arm, 32, 0.031, 12), ink, 0, 0, 0);
    add(new THREE.SphereGeometry(0.052, 20, 16), ink, 0.52, 1.6, 0.74);
    scene.add(g);
  }
  { const m = actorMeshes.find((a) => a.cfg.id === 'taas_barista');
    P.marco.visible = !!m && t >= 20.1 && t < 25.3;
    if (m) { P.marco.position.set(m.mesh.position.x, 0, m.mesh.position.z); P.marco.rotation.y = m.mesh.rotation.y; }
    const k = clamp01((t - 20.1) / 4.6); P.fill.scale.y = 0.2 + 0.8 * k; P.fill.position.y = 1.11 + 0.08 * P.fill.scale.y; }
  if (!P.big) {
    const g = P.big = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: '#241a18' });
    const add = (geo, col, x, y, z, extra) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, ...extra })); o.position.set(x, y, z); g.add(o); return o; };
    const cx = 0.46, cy = 1.82, cz = 0.4;
    add(new THREE.CylinderGeometry(0.17, 0.125, 0.42, 32, 1, true), '#e8f6ff', cx, cy, cz, { transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    add(new THREE.CylinderGeometry(0.155, 0.122, 0.34, 32), '#6e3f22', cx, cy - 0.035, cz);
    add(new THREE.CylinderGeometry(0.168, 0.145, 0.17, 32), '#b98552', cx, cy - 0.03, cz, { roughness: 0.9 });
    add(new THREE.TorusGeometry(0.17, 0.012, 8, 32), '#ffffff', cx, cy + 0.21, cz).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 10), '#1c1716', cx + 0.04, cy + 0.34, cz).rotation.z = -0.15;
    for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.085, 0.085, 0.085), '#eefaff', cx + Math.cos(i * 1.7) * 0.07, cy + 0.15, cz + Math.sin(i * 1.7) * 0.07, { transparent: true, opacity: 0.75 }).rotation.set(i, i, 0);
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(0.14, 1.32, 0.02), new THREE.Vector3(0.52, 1.36, 0.3), new THREE.Vector3(cx, cy - 0.08, cz + 0.17)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 32, 0.028, 10), ink));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.066, 20, 16), ink); hand.position.set(cx, cy - 0.06, cz + 0.18); g.add(hand);
    scene.add(g);
  }
  { const m = actorMeshes.find((a) => a.cfg.id === 'taas_barista');
    P.big.visible = !!m && t >= 17.2 && t < 20.0;
    if (m) P.big.position.set(m.mesh.position.x, Math.sin(t * 3) * 0.025, m.mesh.position.z); }
  P.marco.children.slice(0, 2).forEach((c) => { c.scale.x = c.scale.z = 1.05; }); P.marco.children[0].scale.y = 1.05;
  P.pour.children.slice(0, 6).forEach((c) => { c.scale.x = c.scale.z = 1.1; });
  P.big.children.forEach((c) => { if (!c.userData.base) c.userData.base = c.position.clone(); });
  for (const a of actorMeshes) {
    if (a.cfg.id !== 'taas_barista' && a.cfg.id !== 'migs_vendor') continue;
    if (a.homeY === undefined) a.homeY = a.mesh.position.y;
    a.mesh.position.y = a.homeY;
    const close = shot && shot[2] === a.cfg.id;
    if (close) { const k = 1.25; a.mesh.scale.x *= k; a.mesh.scale.y *= k; a.mesh.position.y = a.homeY - (k - 1) * 1.2; }
  }
  P.big.children.slice(0, 10).forEach((c) => { const b = c.userData.base; c.scale.setScalar(0.75); c.position.set(0.46 + (b.x - 0.46) * 0.75, 1.82 + (b.y - 1.82) * 0.75, 0.4 + (b.z - 0.4) * 0.75); });
  if (!P.hold) {
    P.hold = true; const ink = new THREE.MeshBasicMaterial({ color: '#241a18' }); const V = (a) => new THREE.Vector3(...a);
    for (const [g, pts] of [[P.marco, [[-0.17, 1.38, 0.02], [-0.36, 1.08, 0.45], [0.11, 1.2, 0.77]]], [P.pour, [[-0.43, 0.2, -0.66], [-0.5, 0.06, -0.2], [-0.12, 0.14, 0.03]]]]) {
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(...pts.map(V)), 32, 0.031, 12), ink));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 16), ink); hand.position.set(...pts[2]); g.add(hand);
    }
    for (const [g, i] of [[P.marco, 2], [P.marco, 3], [P.pour, 6], [P.pour, 7]]) g.children[i].scale.setScalar(0.82);
  }
  P.sign.visible = t >= 14.3 && t < 17.2; P.sign.position.set(2.0, 1.22, 0.05);
  P.pour.visible = t >= 25.3 && t < 29.6; P.pour.position.set(-2.1, 1.22, -0.2);
  const fill = clamp01((t - 25.3) / 3.8); P.milk.scale.y = 0.3 + fill * 0.9; P.milk.position.y = 0.1 * P.milk.scale.y; P.stream.scale.x = P.stream.scale.z = 1 + Math.sin(t * 30) * 0.15;
  for (const a of actorMeshes) if (a.gait && !a.cfg.isQueue) a.mesh.rotation.z = 0;
  { const b = actorMeshes.find((a) => a.cfg.isBlue);
    if (!window.__cup2) { window.__cup2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.22, 16), new THREE.MeshStandardMaterial({ color: '#c89b6a', roughness: 0.4 })); scene.add(window.__cup2); }
    const on = t < 6.2, k = clamp01((t - 0.4) / 5.4), x = 1.0 + 4.6 * k, z = 0.9 + 1.2 * k;
    setActorVisible(b, on); window.__cup2.visible = on; if (actorById.taas_buyer && t < 6.2) setActorVisible(actorById.taas_buyer, false);
    if (on) { setActorPos(b, x, 0, z); setActorTex(b, b.gait[Math.floor(k * Math.hypot(4.6, 1.2) / 1.05 * b.gait.length) % b.gait.length]); b.mesh.rotation.z = 0; window.__cup2.position.set(x + 0.28, 0.98, z + 0.06); } }
  if (!window.__backdrop) {
    const g = window.__backdrop = new THREE.Group();
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 3 ? '#4f86b8' : '#77a9d1'; c.fillRect(x * 64 + 8, y * 62 + 8, 48, 46); }
    c.fillStyle = '#6b5846'; c.fillRect(0, 440, 512, 72); c.fillStyle = '#f3d999'; for (let x = 0; x < 8; x++) c.fillRect(x * 64 + 12, 456, 40, 56);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    for (const [x, w, h] of [[-9.5, 7, 7.5], [-2.3, 7, 10], [4.9, 7, 8.5]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), new THREE.MeshBasicMaterial({ map: tex })); b.position.set(x, h / 2, 8.2); g.add(b); }
    for (const x of [-4.6, -2.3, 0.0]) { const tr = prepTree(buildBroadleafOakTree(THREE)); tr.scale.setScalar(0.42); tr.position.set(x, 0, 6.6); g.add(tr); }
    scene.add(g);
  }
  window.__backdrop.visible = false;
  if (!window.__cup) { window.__cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.2, 16), new THREE.MeshStandardMaterial({ color: '#7a4a24', roughness: 0.4 })); scene.add(window.__cup); }
  { const b = actorMeshes.find((a) => a.cfg.walkCupOwner || (a.gait && !a.cfg.isQueue && a.cfg.id === 'taas_buyer'));
    window.__cup.visible = !!(window.__walkCup && b && t >= 49 && t < 65);
    if (window.__cup.visible) window.__cup.position.set(b.mesh.position.x - 0.3, 0.92, b.mesh.position.z + 0.08); }
  if (!window.__beats) {
    const B = window.__beats = { flies: [], coins: [] };
    for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), new THREE.MeshBasicMaterial({ color: '#111111' })); scene.add(f); B.flies.push(f); }
    for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.018, 14), new THREE.MeshStandardMaterial({ color: '#f4c430', metalness: 0.6, roughness: 0.3, emissive: '#6b5208' })); c.rotation.x = Math.PI / 2; scene.add(c); B.coins.push(c); }
    const card = (text, w, h) => { const c = document.createElement('canvas'); c.width = 768; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#12101a'; g.fillRect(0, 0, 768, 192); g.fillStyle = '#ffe03b'; g.font = '900 78px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 384, 100); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); sp.scale.set(w, h, 1); scene.add(sp); return sp; };
    B.anchor = card('₱55  vs  ₱120', 1.3, 0.33);
    const m = B.machine = new THREE.Group();
    const part = (w, h, d, x, y, col) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.3 })); q.position.set(x, y, 0); m.add(q); };
    part(0.95, 0.75, 0.55, 0, 0.38, '#c9ced6'); part(1.05, 0.12, 0.6, 0, 0.8, '#8a1f1f'); part(0.12, 0.22, 0.2, -0.22, 0.28, '#222222'); part(0.12, 0.22, 0.2, 0.22, 0.28, '#222222'); part(1.3, 0.8, 0.7, 0, -0.4, '#6b4226');
    scene.add(m);
  }
  const B = window.__beats;
  const lonely = (t > 14.3 && t < 25) || (t > 33 && t < 35.7);
  B.flies.forEach((f, i) => { f.visible = lonely; f.position.set(2.2 + Math.sin(t * 3.1 + i * 2) * 0.6, 1.75 + Math.sin(t * 4.3 + i) * 0.28, 0.25 + Math.cos(t * 3.7 + i * 1.3) * 0.25); });
  B.coins.forEach((c, i) => { const k = (t * 0.8 + i * 0.1) % 1, side = i % 2 ? 0.72 : -0.72; c.visible = false; c.position.set(side + Math.sin(i * 5) * 0.3, 2.0 + k * 0.8, 1.5); c.rotation.z = t * 5 + i; });
  const rise = smoothstep(clamp01((t - 97.8) / 0.8)) * (1 - smoothstep(clamp01((t - 102.4) / 0.4)));
  B.machine.visible = rise > 0.01; B.machine.position.set(0, -0.2 + rise * 1.0, 1.7); B.machine.scale.setScalar(0.75 * rise + 0.01);
  B.anchor.visible = t > 102.8 && t < 111; B.anchor.position.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(3)); B.anchor.position.y += 0.75 + Math.sin(t * 2) * 0.03;

  // Queue holds still; it advances only when the front customer leaves with a coffee
  const EVENTS = [31.0, 51.5];
  const queue = actorMeshes.filter((a) => a.cfg.isQueue);
  const order = ['q1','q3','q4','worker','q5','q6','q7'];
  const slot = (n) => [[-2.35, 1.05], [-2.35, 1.8], [-2.35, 2.55], [-2.4, 3.3], [-2.6, 3.95], [-3.0, 4.45], [-3.55, 4.65], [-4.1, 4.5]][n]; // J-shaped line
  // The front customer gets the coffee, steps aside to the right, walks off and stays gone. Nobody fades.
  const done = EVENTS.filter((e) => t >= e + 5).length;
  const ev = EVENTS.find((e) => t >= e && t < e + 5);
  for (const a of queue) {
    const idx = order.indexOf(a.cfg.id), n = Math.max(0, idx - done);
    a.step = null; a.gone = idx < done;
    let [x, z] = slot(n), leaver = false;
    const ahead = n === 0 ? [-2.35, -0.92] : slot(n - 1);
    let face = Math.atan2(ahead[0] - x, ahead[1] - z);
    if (ev !== undefined && !a.gone) {
      const u = t - ev;
      if (n === 0) {
        leaver = true;
        const side = smoothstep(clamp01((u - 1) / 0.8)), away = clamp01((u - 1.8) / 3.2);
        x += 1.4 * side + 5.55 * away; z += 0.05 * side + 1.3 * away;
        const moving = u > 1 && u < 5;
        if (moving) face = u < 1.8 ? Math.PI / 2 : Math.atan2(5.55, 1.3);
        a.step = { dist: 1.4 * side + 5.7 * away, dx: Math.sin(face), dz: Math.cos(face), cup: true };
        stepSfx(moving);
      } else {
        const k = smoothstep(clamp01((u - 1.8) / 1.2)), to = slot(n - 1);
        if (k > 0 && k < 1) { a.step = { dist: 0.75 * k, dx: to[0] - x, dz: to[1] - z }; face = Math.atan2(to[0] - x, to[1] - z); }
        x += (to[0] - x) * k; z += (to[1] - z) * k;
      }
    }
    setActorPos(a, x, 0, z);
    a.mesh.material.opacity = 1;
    // bodies keep facing along the line; the camera only changes which side of them we see
    let rel = Math.atan2(camera.position.x - x, camera.position.z - z) - face; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const across = Math.sin(face) * camera.matrixWorld.elements[0] + Math.cos(face) * camera.matrixWorld.elements[2];
    a.fromFront = Math.abs(rel) < Math.PI / 3; a.faceLeft = across < -0.25;
    a.side = leaver && !!a.step && Math.abs(rel) >= Math.PI / 3 && Math.abs(rel) < Math.PI * 0.72; a.faceRight = across > 0;
    setActorTex(a, a.fromFront ? (a.faceLeft ? a.views.qL : a.views.q) : (a.faceLeft ? a.views.sideL : a.views.side));
  }
  // Heads turn toward Marco's stall while bodies stay put (staggered down the line)
  for (const [from, to] of [[33.0, 35.6], [39.8, 44.0]]) {
    queue.forEach((a) => {
      if (a.cfg.isBea) return;
      const u = t - from - order.indexOf(a.cfg.id) * 0.12, back = to - t;
      if (u > 0 && back > 0) if (false) setActorTex(a, a.views.look[Math.min(2, Math.floor(Math.min(u, back) / 0.18))]);
    });
  }
  for (const a of actorMeshes) if (a.cfg.isQueue) a.mesh.rotation.z = 0;
  if (t < 6.2) {
    for (const a of actorMeshes) {
      if (!(a.cfg.isQueue || a.cfg.isWalker || a.cfg.isBlue)) continue;
      a.mesh.scale.x = a.mesh.scale.y = 1;
      
    }
  } else {
    for (const a of actorMeshes) if (a.cfg.isQueue || a.cfg.isWalker) { a.mesh.scale.x = 1; if (window.__shot && window.__shot[2]) setActorVisible(a, false); else if (t < 64.9) setActorVisible(a, true); }
    if (!window.__cup3) { window.__cup3 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.22, 16), new THREE.MeshStandardMaterial({ color: '#c89b6a', roughness: 0.4 })); scene.add(window.__cup3); }
    window.__cup3.visible = false;
    for (const a of actorMeshes) {
      if (!a.cfg.isQueue || !a.step || !a.mesh.visible) continue;
      const f8 = Math.floor(a.step.dist / 0.7 * 8) % 4, f16 = Math.floor(a.step.dist / 0.7 * 16) % 16;
      const g16 = Math.floor(a.step.dist / 1.05 * 16) % 16; // longer stride for the side walk so the legs do not flutter
      // seen from the side: show a true side walk, facing the way they travel
      if (a.side) { setActorTex(a, a.step.cup && a.sideCupGait ? a.sideCupGait[g16] : a.gait[g16]); a.mesh.scale.x = a.faceRight ? 1 : -1; }
      else if (a.step.cup && a.cupGait) setActorTex(a, a.cupGait[f16]);
      else if (!a.fromFront) setActorTex(a, a.backGait[a.faceLeft ? 1 : 0][f8]);
      else { setActorTex(a, a.gait[f16]); a.mesh.scale.x = a.faceLeft ? -1 : 1; }
    }
    // the coffee sits in the leaving customer's right hand
    { const hero = queue.find((q) => q.mesh.visible && !q.gone && ev !== undefined && order.indexOf(q.cfg.id) === done);
      if (hero && t - ev > 0.5 && !(hero.side && hero.step && t - ev > 1)) { const m = camera.matrixWorld.elements, c = window.__cup3; c.visible = true;
        c.position.set(hero.mesh.position.x - 0.29 * m[0] + 0.07 * m[8], 1.0, hero.mesh.position.z - 0.29 * m[2] + 0.07 * m[10]); } }
    for (const a of actorMeshes) if (a.cfg.isQueue && a.gone) setActorVisible(a, false);
  }
  { const b = actorById.taas_buyer; if (b) b.mesh.scale.x = t >= 48.9 && t < 57.2 && !(t >= 52.0 && t < 54.2) ? -1 : 1; }
  { const bea = actorById.q2;
    if (bea) {
      const on = t >= 35.7 && t < 48.9, k = clamp01((t - 35.7) / 3.4);
      setActorVisible(bea, on); bea.mesh.scale.x = 1; bea.mesh.material.opacity = 1;
      if (on) {
        const x = 2.6 - 3.75 * k, z = 1.8 - 0.7 * k;
        setActorPos(bea, x, 0, z);
        if (k < 1) {
          const rx = camera.matrixWorld.elements[0], rz = camera.matrixWorld.elements[2];
          setActorTex(bea, bea.gait[Math.floor(k * Math.hypot(4.1, 1.35) / 0.7 * 16) % 16]);
          bea.mesh.scale.x = -4.1 * rx - 1.35 * rz < 0 ? -1 : 1; bea.mesh.rotation.z = 0;
        }
      }
    } }
  { const clean = (t >= 31.0 && t < 39.5) || (t >= 51.5 && t < 55.5);
    window.__frontCover.visible = clean; for (const b of window.__frontProps) b.visible = !clean; }
  if (t >= 39.5 && t < 46.3) { const bea = actorById.q2; if (bea && bea.act) {
    const u = t - 39.5, set = bea.act[Math.floor(u / 1.3) % 4];
    setActorTex(bea, set[[0, 2, 1, 2, 0, 1, 2, 1][Math.floor(u * 9) % 8]]);
    const pop = Math.max(0, 1 - (u % 1.3) / 0.22);
    bea.mesh.scale.set(1 + 0.02 * pop, 1 + 0.035 * pop + 0.008 * Math.sin(t * 11), 1);
    bea.mesh.rotation.z = 0.035 * Math.sin(t * 3.1);
  } }
  for (const a of actorMeshes) a.mesh.rotation.y = Math.atan2(camera.position.x - a.mesh.position.x, camera.position.z - a.mesh.position.z);
}

function startStoryPlayback(restart = false) {
  freeOrbit = false;
  presetAnim = null;
  goldenOverride = null;
  if (restart) {
    storyTime = 0;
    lastSubIdx = -1;
    try { narAudio.currentTime = 0; } catch (_) {}
  } else if (storyTime >= STORY_DUR - 0.1) {
    storyTime = 0;
    lastSubIdx = -1;
    try { narAudio.currentTime = 0; } catch (_) {}
  }
  isPlayingStory = true;
  updatePlayButtons();
  setActiveShotBtn(shotBtns[0]);
  startBgm();
  if (narAudio && narAudio.src) {
    try {
      const pr = narAudio.play();
      if (pr && typeof pr.catch === 'function') {
        pr.then(() => {
          audioOk = true;
          audioStatus.textContent = '● Playing embedded narration audio';
          audioStatus.style.color = '#86efac';
        }).catch(() => {
          audioOk = false;
          audioStatus.textContent = '● Visual playback running (click again if browser muted audio)';
          audioStatus.style.color = '#fde047';
        });
      }
    } catch (_) {
      audioOk = false;
    }
  }
}

function pauseStoryPlayback() {
  isPlayingStory = false;
  updatePlayButtons();
  pauseBgm();
  try { narAudio.pause(); } catch (_) {}
}

function seekStoryTo(sec) {
  storyTime = Math.max(0, Math.min(STORY_DUR, sec));
  freeOrbit = false;
  presetAnim = null;
  lastSubIdx = -1;
  goldenOverride = null;
  try { narAudio.currentTime = storyTime; } catch (_) {}
  renderStoryAtTime(storyTime, storyTime, false);
  if (renderer) renderer.render(scene, camera);
}

// --- Wire controls ---
btnPlay.addEventListener('click', () => isPlayingStory ? pauseStoryPlayback() : startStoryPlayback(false));
if (btnMute) {
  btnMute.addEventListener('click', () => {
    const muted = !narAudio.muted;
    narAudio.muted = muted;
    chkSfx.checked = !muted;
    if (muted) pauseBgm(); else if (isPlayingStory) startBgm();
    btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    btnMute.classList.toggle('active', muted);
  });
}

scrub.addEventListener('input', () => seekStoryTo((parseFloat(scrub.value) || 0) / 30));
document.querySelectorAll('.spd-btn').forEach((b) => {
  b.addEventListener('click', () => {
    speedMul = parseFloat(b.dataset.spd) || 1;
    try { narAudio.playbackRate = speedMul; } catch (_) {}
    document.querySelectorAll('.spd-btn').forEach((x) => x.classList.toggle('active', x === b));
  });
});

const orbit = { yaw: 0, pitch: 0.24, dist: 6.2, down: false, sx: 0, sy: 0, moved: 0 };
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
function syncOrbitFromCamera() {
  if (!camera) return;
  const off = camera.position.clone().sub(controls.target);
  orbit.dist = THREE.MathUtils.clamp(off.length(), 2.2, 18);
  orbit.yaw = Math.atan2(off.x, off.z);
  orbit.pitch = Math.asin(THREE.MathUtils.clamp(off.y / Math.max(0.001, orbit.dist), -1, 1));
}
function applyOrbitCamera() {
  if (!camera) return;
  const cp = Math.cos(orbit.pitch);
  camera.position.set(
    controls.target.x + Math.sin(orbit.yaw) * cp * orbit.dist,
    controls.target.y + Math.sin(orbit.pitch) * orbit.dist,
    controls.target.z + Math.cos(orbit.yaw) * cp * orbit.dist
  );
  camera.lookAt(controls.target);
}
function focusTappedActor(evt) {
  if (!renderer || !camera) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.set(((evt.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -((evt.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(actorMeshes.map((a) => a.mesh), false);
  if (!hits.length) return;
  const entry = actorMeshes.find((a) => a.mesh === hits[0].object);
  if (!entry) return;
  const p = entry.mesh.position;
  freeOrbit = false;
  presetAnim = {
    t: 0,
    sp: camera.position.clone(),
    ep: new THREE.Vector3(p.x, 1.55, p.z + 2.25),
    sl: controls.target.clone(),
    el: new THREE.Vector3(p.x, 1.25, p.z)
  };
}
if (renderer) {
  const stageEl = renderer.domElement;
  const activePointers = new Map();
  let pinchDist = 0;
  const currentPinchDist = () => {
    const v = [...activePointers.values()];
    return v.length < 2 ? 0 : Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y);
  };
  stageEl.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    freeOrbit = true;
    presetAnim = null;
    syncOrbitFromCamera();
    orbit.down = true;
    orbit.moved = 0;
    if (activePointers.size === 1) {
      orbit.sx = e.clientX;
      orbit.sy = e.clientY;
    } else {
      pinchDist = currentPinchDist();
      orbit.moved = 24;
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    if (isPlayingStory) startBgm();
  });
  stageEl.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    if (e.pointerType === 'touch') e.preventDefault();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size >= 2) {
      const d = currentPinchDist();
      if (pinchDist > 0 && d > 0) {
        orbit.dist = THREE.MathUtils.clamp(orbit.dist * (pinchDist / d), 2.2, 18);
        applyOrbitCamera();
      }
      pinchDist = d;
      orbit.moved = 24;
      return;
    }
    const dx = e.clientX - orbit.sx;
    const dy = e.clientY - orbit.sy;
    orbit.moved += Math.abs(dx) + Math.abs(dy);
    orbit.sx = e.clientX;
    orbit.sy = e.clientY;
    orbit.yaw -= dx * 0.0062;
    orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + dy * 0.0042, -0.08, 1.18);
    applyOrbitCamera();
  });
  const endPointer = (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    pinchDist = activePointers.size === 2 ? currentPinchDist() : 0;
    if (activePointers.size === 0) {
      orbit.down = false;
      if (orbit.moved < 7) focusTappedActor(e);
    }
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  stageEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    freeOrbit = true;
    presetAnim = null;
    syncOrbitFromCamera();
    orbit.dist = THREE.MathUtils.clamp(orbit.dist * (e.deltaY > 0 ? 1.09 : 0.92), 2.2, 18);
    applyOrbitCamera();
  }, { passive: false });
}
narAudio.addEventListener('ended', () => {
  pauseStoryPlayback();
  storyTime = STORY_DUR;
  renderStoryAtTime(storyTime, storyTime, false);
});

// Deterministic frame hooks for headless Chromium QA & MP4 export
window.__COFFEE_RENDER_FRAME__ = (frameIdx) => {
  freeOrbit = false; presetAnim = null; isPlayingStory = false;
  storyTime = Math.max(0, Math.min(STORY_DUR, frameIdx / RENDER_FPS));
  renderStoryAtTime(storyTime, storyTime, false);
  if (renderer) renderer.render(scene, camera);
  return true;
};
window.__TOTAL_FRAMES__ = Math.ceil(STORY_DUR * RENDER_FPS);
window.__SET_FRAME__ = (frameIdx) => {
  // Maps 0..99 directly across the 5.55s aerial dive opening (matching frames_100-moa4o3.zip!)
  freeOrbit = false; presetAnim = null;
  storyTime = (Math.max(0, Math.min(99, frameIdx)) / 99) * 5.55;
  renderStoryAtTime(storyTime, storyTime, false);
  if (renderer) renderer.render(scene, camera);
};

// Initial bake & boot at EXACT frame 001 (high diagonal BGC Mayumi Tower aerial view!)
rebuildAllCharacters();
renderStoryAtTime(0, 0, false);
if (renderer) renderer.render(scene, camera);
document.getElementById('loading-ov').classList.add('hidden');
window.__READY__ = true;

const clock = new THREE.Clock();
function animate() {
  if (RENDER_MODE) return;
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  skyUniforms.uTime.value = t;

  if (isPlayingStory) {
    if (audioOk && narAudio && !narAudio.paused && isFinite(narAudio.currentTime)) {
      storyTime = narAudio.currentTime;
    } else {
      storyTime = Math.min(STORY_DUR, storyTime + dt * speedMul);
      if (storyTime >= STORY_DUR) pauseStoryPlayback();
    }
    renderStoryAtTime(storyTime, t, true);
  } else {
    if (presetAnim) {
      presetAnim.t = Math.min(1, presetAnim.t + dt * 1.45);
      const e = presetAnim.t < 0.5 ? 4 * presetAnim.t ** 3 : 1 - Math.pow(-2 * presetAnim.t + 2, 3) / 2;
      camera.position.lerpVectors(presetAnim.sp, presetAnim.ep, e);
      controls.target.lerpVectors(presetAnim.sl, presetAnim.el, e);
      if (presetAnim.t >= 1) presetAnim = null;
    }
    renderStoryAtTime(storyTime, t, false);
  }

  controls.update();
  if (renderer) renderer.render(scene, camera);
}
if (!RENDER_MODE) animate();
</script>
</body>
</html>
"""

out_html = (
    HTML_TEMPLATE
    .replace("{{DRAWING_CODE}}", drawing_code.strip())
    .replace("{{GRIPS_CODE}}", grips.strip())
    .replace("{{PALM_CODE}}", palm_code)
    .replace("{{OAK_CODE}}", oak_code)
    .replace("{{AUDIO_DATA_URI}}", audio_data_uri)
    .replace("{{THREE_BUNDLE_JS}}", (Path(__file__).resolve().parents[1] / "three_sisters_anim" / "web" / "three_bundle.js").read_text(encoding="utf-8"))
    .replace("__STORY_SUBS_JSON__", story_subs_json)
    .replace("__STORY_ENV_JSON__", story_env_json)
)

out_path = HERE / "PREVIEW_STUDIO.html"
out_path.write_text(out_html, encoding="utf-8")
print(f"Built {out_path} ({len(out_html):,} bytes, {out_html.count(chr(10))+1:,} lines)")
