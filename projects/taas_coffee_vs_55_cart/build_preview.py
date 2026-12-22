#!/usr/bin/env python3
"""Build self-contained projects/taas_coffee_vs_55_cart/PREVIEW_STUDIO.html
embedding the real JJ Stine character engine (assets/studio_src/characters/*)
and verified 3D tree modules (coconut_palm_classic.js, broadleaf_oak_tree.js).
"""
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
CHAR_DIR = REPO / "assets" / "studio_src" / "characters"
PROPS_DIR = REPO / "assets" / "props"

engine = (CHAR_DIR / "engine.js").read_text(encoding="utf-8")
roster = (CHAR_DIR / "roster.js").read_text(encoding="utf-8")
lipsync = (CHAR_DIR / "lipsync.js").read_text(encoding="utf-8")
grips = (CHAR_DIR / "grips.js").read_text(encoding="utf-8")

drawing_code = (
    engine
    .replace("{{CHAR_ROSTER_BLOCK}}", roster.strip())
    .replace("{{CHAR_LIPSYNC_BLOCK}}", lipsync.strip())
)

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
<title>BGC Mayumi Tower — ALTA COFFEE ₱120 vs ₱55 Cart (PREVIEW_STUDIO)</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; width: 100%; background: #0b0f17; color: #e2e8f0; font-family: system-ui, -apple-system, Segoe UI, sans-serif; overflow: hidden; }
  .studio { display: grid; grid-template-columns: 1fr 310px; height: 100vh; width: 100vw; }
  .stage-col { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 12px; background: radial-gradient(circle at 50% 30%, #162033, #0b0f17 72%); min-width: 0; min-height: 0; }
  .phone-frame { height: calc(100vh - 82px); aspect-ratio: 9 / 16; max-width: 100%; border-radius: 14px; overflow: hidden; box-shadow: 0 24px 64px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08); background: #1e293b; position: relative; }
  canvas#gl-canvas { display: block; width: 100% !important; height: 100% !important; }
  .transport { display: flex; align-items: center; gap: 8px; width: min(100%, 480px); background: #121826; border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; padding: 7px 10px; font-size: 12px; }
  .t-btn { background: #1e293b; color: #f8fafc; border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; }
  .t-btn:hover { border-color: #38bdf8; }
  .t-btn.primary { background: #facc15; color: #0f172a; border-color: #facc15; }
  #scrub { flex: 1; accent-color: #facc15; cursor: pointer; min-width: 80px; }
  .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-variant-numeric: tabular-nums; font-size: 11px; color: #cbd5e1; white-space: nowrap; }
  select.spd { background: #1e293b; color: #e2e8f0; border: 1px solid rgba(255,255,255,0.14); border-radius: 7px; padding: 4px 6px; font-size: 11px; }

  .sidebar { background: #121826; border-left: 1px solid rgba(255,255,255,0.08); padding: 16px; display: flex; flex-direction: column; gap: 14px; overflow-y: auto; }
  .sb-title { font-size: 16px; font-weight: 800; color: #facc15; letter-spacing: 0.01em; }
  .sb-sub { font-size: 12px; color: #94a3b8; line-height: 1.45; margin-top: 3px; }
  .sec-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #38bdf8; margin-bottom: 7px; }
  .shot-list { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
  button.shot { background: #1e293b; color: #e2e8f0; border: 1px solid rgba(255,255,255,0.11); border-radius: 9px; padding: 8px 9px; font-size: 12px; font-weight: 600; cursor: pointer; text-align: left; transition: 0.14s ease; }
  button.shot:hover { border-color: #38bdf8; background: #263449; }
  button.shot.active { background: #facc15; color: #0f172a; border-color: #facc15; }
  button.shot span { display: block; font-size: 10px; font-weight: 500; opacity: 0.72; margin-top: 1px; }
  .toggle-row { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: #cbd5e1; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
  .toggle-row input { accent-color: #facc15; width: 15px; height: 15px; cursor: pointer; }
  .card { background: rgba(15,23,42,0.75); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 10px 11px; font-size: 11.5px; line-height: 1.48; color: #cbd5e1; }
  .card ul { padding-left: 15px; margin-top: 5px; }
  .card li { margin-bottom: 3px; }
  .badge { display: inline-block; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 999px; background: rgba(56,189,248,0.15); color: #38bdf8; margin-right: 4px; margin-bottom: 3px; }
  .badge.gold { background: rgba(250,204,21,0.15); color: #facc15; }
  #loading-ov { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px; background: rgba(11,15,23,0.92); color: #facc15; font-size: 13px; font-weight: 700; z-index: 10; transition: opacity 0.3s ease; }
  #loading-ov.hidden { opacity: 0; pointer-events: none; }
  .sub-overlay { position: absolute; left: 14px; right: 14px; bottom: 20px; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 4px; z-index: 6; transition: opacity 0.18s ease; }
  .sub-overlay.hidden { opacity: 0; }
  .sub-speaker { font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 2px 8px; border-radius: 999px; background: #facc15; color: #0f172a; box-shadow: 0 2px 8px rgba(0,0,0,0.45); }
  .sub-speaker.carlo { background: #38bdf8; color: #082f49; }
  .sub-speaker.bea { background: #a3e635; color: #1a2e05; }
  .sub-text { background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(4px); color: #f8fafc; font-size: 13.5px; font-weight: 700; line-height: 1.35; text-align: center; padding: 7px 11px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14); text-shadow: 0 1px 2px rgba(0,0,0,0.7); max-width: 100%; }
  @media (max-width: 820px) {
    .studio { grid-template-columns: 1fr; grid-template-rows: 1fr auto; }
    .phone-frame { height: 56vh; }
    .sidebar { border-left: none; border-top: 1px solid rgba(255,255,255,0.08); max-height: 36vh; }
  }
</style>
</head>
<body>
<div class="studio">
  <div class="stage-col">
    <div class="phone-frame" id="stage">
      <div id="loading-ov">
        <div>Baking JJ Stine cast &amp; BGC plaza…</div>
        <div style="font-size:11px;color:#94a3b8;font-weight:500;">Rule #25 Toon Look • Real engine.js + roster.js</div>
      </div>
      <div class="sub-overlay hidden" id="sub-overlay">
        <div class="sub-speaker" id="sub-speaker" style="display:none"></div>
        <div class="sub-text" id="sub-text"></div>
      </div>
    </div>
    <div class="transport">
      <button id="btn-play" class="t-btn primary">Pause</button>
      <input id="scrub" type="range" min="0" max="100" step="0.2" value="0" />
      <span id="frame-readout" class="mono">F001 / 100</span>
      <select id="sel-speed" class="spd" title="Playback speed">
        <option value="0.5">0.5×</option>
        <option value="1" selected>1×</option>
        <option value="2">2×</option>
      </select>
    </div>
  </div>

  <aside class="sidebar">
    <div>
      <div class="sb-title">Mayumi Tower · BGC 3D</div>
      <div class="sb-sub">One-take aerial dive → street hero preview matching your 100-frame reference. Real JJ Stine characters (`engine.js` + `roster.js` + `grips.js`) &amp; verified tree props.</div>
    </div>

    <div>
      <div class="sec-lbl">Story Narration (Audio)</div>
      <div class="card" style="display:flex;flex-direction:column;gap:7px;">
        <audio id="narration-audio" src="audio/narration.mp3" preload="metadata"></audio>
        <div style="display:flex;gap:6px;">
          <button id="btn-story" class="t-btn" style="flex:1;background:#22c55e;color:#052e16;border-color:#22c55e;">▶ Play Story</button>
          <button id="btn-story-restart" class="t-btn" title="Restart story">↺</button>
        </div>
        <div style="display:flex;align-items:center;gap:7px;font-size:10.5px;color:#94a3b8;">
          <span id="story-time" class="mono">0:00 / 2:02</span>
          <input id="story-seek" type="range" min="0" max="100" value="0" style="flex:1;accent-color:#facc15;cursor:pointer;" />
        </div>
        <label class="toggle-row" style="padding:3px 0;border-bottom:none;">
          <span>Subtitles (Taglish)</span>
          <input type="checkbox" id="chk-subs" checked />
        </label>
        <label class="toggle-row" style="padding:3px 0;border-bottom:none;">
          <span>BGM + City &amp; Café SFX</span>
          <input type="checkbox" id="chk-sfx" checked />
        </label>
      </div>
    </div>

    <div>
      <div class="sec-lbl">Reference Camera Stops</div>
      <div class="shot-list">
        <button class="shot active" data-mode="dive">▶ One-Take Dive<span>Frames 001 → 100</span></button>
        <button class="shot" data-frame="0">Aerial f001<span>Isometric Plaza</span></button>
        <button class="shot" data-frame="29">Mid-Dive f030<span>Canopy Align</span></button>
        <button class="shot" data-frame="54">Approach f055<span>Queue &amp; Walker</span></button>
        <button class="shot" data-frame="94">Street f095<span>Hero Bollards</span></button>
        <button class="shot" data-preset="taas">ALTA ₱120<span>Right Kiosk</span></button>
        <button class="shot" data-preset="cart55">₱55 Cart<span>Left Queue</span></button>
        <button class="shot" data-preset="side">Orbit Free<span>Drag / Zoom</span></button>
      </div>
    </div>

    <div>
      <div class="sec-lbl">Lighting &amp; Style</div>
      <label class="toggle-row">
        <span>Golden Hour mood</span>
        <input type="checkbox" id="chk-golden" />
      </label>
      <label class="toggle-row">
        <span>Toon Look (Rule #25, no nose)</span>
        <input type="checkbox" id="chk-toon" checked />
      </label>
      <label class="toggle-row">
        <span>Moving boulevard car</span>
        <input type="checkbox" id="chk-car" checked />
      </label>
    </div>

    <div class="card">
      <div><span class="badge gold">12 Skill Cast</span><span class="badge">Rule #20 Embed</span><span class="badge">No Top Pill</span></div>
      <ul>
        <li><b>Marco (ALTA Barista)</b> → <code>barista</code> (holding coffee)</li>
        <li><b>ALTA Buyer</b> → <code>youth_jomar</code> (team lead / rush)</li>
        <li><b>Carlo (₱55 Vendor)</b> → <code>mang_danny</code> (bandana)</li>
        <li><b>Worker in queue</b> → <code>engineer</code> (hardhat)</li>
        <li><b>₱55 Queue (7)</b> → Pinoy Roster mix (<code>aling_marites</code>, <code>youth_claire</code>, <code>youth_paolo</code>, <code>youth_tricia</code>, <code>mang_tomas</code>, <code>aling_susan</code>, <code>youth_nicole</code>)</li>
        <li><b>Hero Walker (orange)</b> → <code>youth_kim</code> override</li>
      </ul>
    </div>

    <div class="card">
      <b>Controls:</b> Drag anywhere inside the 9:16 stage to orbit freely (auto-pauses dive). Scroll to zoom. Click <b>One-Take Dive</b> to resume the smooth continuous camera chain.
    </div>
  </aside>
</div>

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

<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
  }
}
</script>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Verified repo tree modules (Rule #17)
{{PALM_CODE}}
{{OAK_CODE}}

// --- Renderer & Stage ---
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.domElement.id = 'gl-canvas';
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#cfe4f9', 36, 98);

const camera = new THREE.PerspectiveCamera(58, 9 / 16, 0.15, 190);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 2.0;
controls.maxDistance = 68;

function resize() {
  const w = Math.max(1, stage.clientWidth);
  const h = Math.max(1, stage.clientHeight);
  renderer.setSize(w, h, false);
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

const sun = new THREE.DirectionalLight('#fff6e0', 2.25);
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
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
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
  scene.add(b);
}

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

const towerGlassMat = new THREE.MeshStandardMaterial({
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

// Extra surrounding BGC skyline towers (left, right, and deep background)
for (const [bx, bz, bw, bh, bd, col, ry] of [
  [-22, -14, 10, 32, 10, '#cbd5e1', 0.1],
  [-20, 0, 9, 24, 9, '#93c5fd', 0.05],
  [21, -2, 8.5, 22, 9, '#cbd5e1', -0.06],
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
  normState.character = cfg.charId;
  normState.pose = cfg.pose || 'front';
  normState.expr = cfg.expr || 'happy';
  normState.turnDeg = cfg.turnDeg || 0;
  normState.flip = !!cfg.flip;
  normState.handGesture = cfg.handGesture || 'none';
  normState.heldProp = cfg.heldProp || 'none';
  normState.handSide = cfg.handSide || 'right';
  normState.legStyle = 'normal';
  normState.legScale = 1.0;
  normState.autoTalk = !!cfg.autoTalk;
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
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  normState.anim = prevAnim;
  return { tex, aspect: 512 / 640 };
}

const CAST_CONFIGS = [
  // Inside TAAS ₱120 stall (standing behind counter so head & shoulders clearly show above cream countertop!)
  { id: 'taas_barista', charId: 'barista', x: 2.25, z: -0.92, h: 1.98, pose: 'front', turnDeg: -18, expr: 'happy', handGesture: 'cup_hold', heldProp: 'cup_coffee', handSide: 'right', rotY: -0.14 },
  // Buyer walking away from TAAS ₱120 holding iced coffee (matches f095!)
  { id: 'taas_buyer', charId: 'youth_jomar', x: 0.55, z: 0.85, h: 1.82, pose: 'side', flip: false, expr: 'proud', handGesture: 'cup_hold', heldProp: 'cup_coffee', rotY: 0.14 },
  // Migs vendor behind ₱55 cart (head & shoulders peeking above counter under bunting!)
  { id: 'migs_vendor', charId: 'mang_danny', x: -2.35, z: -0.92, h: 1.96, pose: 'front', expr: 'excited', handGesture: 'wave_open', rotY: 0.08 },
  // Construction worker in queue (engineer role w/ yellow hardhat + orange reflective vest!)
  { id: 'worker', charId: 'engineer', x: -4.12, z: 1.25, h: 1.88, pose: 'side', expr: 'happy', turnDeg: 36, rotY: 0.12 },
  // Long ₱55 queue curving from cart toward left foreground (matching f001–f100!)
  { id: 'q1', charId: 'youth_paolo', x: -2.55, z: 0.82, h: 1.78, pose: 'back34', expr: 'happy', rotY: -0.1 },
  { id: 'q2', charId: 'aling_marites', x: -2.98, z: 1.22, h: 1.74, pose: 'back34', expr: 'smirk', rotY: -0.12 },
  { id: 'q3', charId: 'youth_claire', x: -3.42, z: 1.66, h: 1.76, pose: 'back34', expr: 'happy', rotY: -0.08 },
  { id: 'q4', charId: 'youth_nicole', x: -3.86, z: 2.08, h: 1.74, pose: 'back34', expr: 'wink', rotY: -0.1 },
  { id: 'q5', charId: 'mang_tomas', x: -4.65, z: 1.85, h: 1.84, pose: 'side', expr: 'deadpan', rotY: 0.16 },
  { id: 'q6', charId: 'youth_tricia', x: -5.25, z: 2.28, h: 1.74, pose: 'side', expr: 'happy', rotY: 0.12 },
  { id: 'q7', charId: 'aling_susan', x: -5.85, z: 2.75, h: 1.74, pose: 'side', expr: 'laugh', rotY: 0.1 },
  // Hero foreground walker approaching the ₱55 queue (iconic f048–f100 subject!)
  { id: 'hero_walker', charId: 'youth_kim', x: -1.4, z: 3.7, h: 1.80, pose: 'walk_back34_left', expr: 'happy', rotY: 0.04, isWalker: true }
];

const actorMeshes = [];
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

function rebuildAllCharacters() {
  while (charGroup.children.length) charGroup.remove(charGroup.children[0]);
  actorMeshes.length = 0;

  for (let i = 0; i < CAST_CONFIGS.length; i++) {
    const cfg = CAST_CONFIGS[i];
    const { tex, aspect } = bakeSkillCharacterTexture({ ...cfg, phase: i * 0.17 });
    const geo = new THREE.PlaneGeometry(cfg.h * aspect, cfg.h);
    // Anchor bottom of geometry at y = 0 (TRUE ground Y-snap!)
    geo.translate(0, cfg.h * 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.18,
      side: THREE.DoubleSide,
      roughness: 0.92,
      metalness: 0.0
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cfg.x, 0, cfg.z);
    mesh.rotation.y = cfg.rotY || 0;
    mesh.castShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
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

    actorMeshes.push({ mesh, sh, cfg, phase: i * 0.9 });
  }
}

// --- 11. Continuous One-Take Camera Choreography (matching frames 001 → 100!) ---
const CAM_POS_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-21.0, 35.0, 27.0), // f001: High diagonal aerial isometric over BGC intersection + crosswalk
  new THREE.Vector3(-12.5, 25.0, 22.0), // f020: Diving smoothly counter-clockwise
  new THREE.Vector3(-5.8, 14.5, 17.8),  // f035: Aligning squarely with Mayumi Tower canopy
  new THREE.Vector3(-2.1, 6.9, 13.6),   // f055: Approaching queue & hero walker
  new THREE.Vector3(-0.65, 3.05, 11.4), // f075: Dropping toward yellow tactile bollards
  new THREE.Vector3(-0.25, 2.35, 11.05) // f100: Street-level hero shot framing BOTH full stalls, queue, bollards & Mayumi Tower!
]);
const CAM_LOOK_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4.2, 0.0, 3.0),
  new THREE.Vector3(-2.2, 0.6, 1.5),
  new THREE.Vector3(-1.0, 1.2, 0.4),
  new THREE.Vector3(-0.7, 1.65, -0.35),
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

let playing = true;
let progress = 0; // 0..1 corresponding to frames 001..100
let speedMul = 1.0;
let freeOrbit = false;
let presetAnim = null;

function applyDiveAt(u) {
  u = Math.max(0, Math.min(1, u));
  const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  // Blend linear + slight ease for smooth aerial dive cadence matching the 100 frames
  const cu = u * 0.65 + eased * 0.35;
  camera.position.copy(CAM_POS_CURVE.getPointAt(cu));
  controls.target.copy(CAM_LOOK_CURVE.getPointAt(cu));
  controls.update();
  updateWorldAt(u);
}

function updateWorldAt(u) {
  // Moving white car cruising along boulevard (visible f001–f045)
  car.position.x = -12 + u * 34;
  car.visible = document.getElementById('chk-car').checked;

  // Hero walker walks from foreground right toward the ₱55 queue (matching f048–f100!)
  const walkerEntry = actorMeshes.find((a) => a.cfg.isWalker);
  if (walkerEntry) {
    const wt = Math.max(0, Math.min(1, (u - 0.15) / 0.85));
    const wx = -0.35 + wt * -2.25;
    const wz = 4.65 + wt * -2.25;
    walkerEntry.mesh.position.x = wx;
    walkerEntry.mesh.position.z = wz;
    walkerEntry.sh.position.x = wx + 0.12;
    walkerEntry.sh.position.z = wz - 0.08;
  }

  // TAAS buyer subtly walks rightward carrying coffee
  const buyerEntry = actorMeshes.find((a) => a.cfg.id === 'taas_buyer');
  if (buyerEntry) {
    const bx = 0.95 - u * 0.82;
    buyerEntry.mesh.position.x = bx;
    buyerEntry.sh.position.x = bx + 0.12;
  }
}

// Mood switcher
function applyMood(golden) {
  if (golden) {
    skyUniforms.uTop.value.set('#314478');
    skyUniforms.uMid.value.set('#d97b52');
    skyUniforms.uHor.value.set('#ffd28e');
    skyUniforms.uSunCol.value.set('#ffbc70');
    scene.fog.color.set('#e5b48c');
    sun.color.set('#ffb36b'); sun.intensity = 2.35;
    hemi.color.set('#ffd5a5'); hemi.groundColor.set('#6e5544'); hemi.intensity = 0.82;
    stallGlow1.intensity = 3.0; stallGlow2.intensity = 3.0;
  } else {
    skyUniforms.uTop.value.set('#2d72d9');
    skyUniforms.uMid.value.set('#7ec0f7');
    skyUniforms.uHor.value.set('#e4f1fc');
    skyUniforms.uSunCol.value.set('#fff7d6');
    scene.fog.color.set('#cfe4f9');
    sun.color.set('#fff6e0'); sun.intensity = 2.25;
    hemi.color.set('#9dd0ff'); hemi.groundColor.set('#c8ccd4'); hemi.intensity = 1.05;
    stallGlow1.intensity = 1.5; stallGlow2.intensity = 1.5;
  }
}

// --- UI wiring ---
const btnPlay = document.getElementById('btn-play');
const scrub = document.getElementById('scrub');
const readout = document.getElementById('frame-readout');
const selSpeed = document.getElementById('sel-speed');
const shotBtns = [...document.querySelectorAll('button.shot')];

function setActiveBtn(el) {
  shotBtns.forEach((b) => b.classList.toggle('active', b === el));
}
function syncReadout() {
  const f = Math.min(100, Math.max(1, Math.round(progress * 99) + 1));
  readout.textContent = `F${String(f).padStart(3, '0')} / 100`;
  scrub.value = String((progress * 100).toFixed(1));
}

btnPlay.addEventListener('click', () => {
  playing = !playing;
  if (playing) { freeOrbit = false; presetAnim = null; setActiveBtn(shotBtns[0]); }
  btnPlay.textContent = playing ? 'Pause' : 'Play';
});

scrub.addEventListener('input', () => {
  playing = false; freeOrbit = false; presetAnim = null;
  btnPlay.textContent = 'Play';
  progress = parseFloat(scrub.value) / 100;
  applyDiveAt(progress);
  syncReadout();
});

selSpeed.addEventListener('change', () => { speedMul = parseFloat(selSpeed.value) || 1; });

shotBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveBtn(btn);
    if (btn.dataset.mode === 'dive') {
      freeOrbit = false; presetAnim = null; playing = true;
      btnPlay.textContent = 'Pause';
      if (progress >= 0.99) progress = 0;
    } else if (btn.dataset.frame !== undefined) {
      freeOrbit = false; presetAnim = null; playing = false;
      btnPlay.textContent = 'Play';
      progress = parseInt(btn.dataset.frame, 10) / 99;
      applyDiveAt(progress);
      syncReadout();
    } else if (btn.dataset.preset) {
      const p = PRESETS[btn.dataset.preset];
      playing = false; freeOrbit = true;
      btnPlay.textContent = 'Play';
      presetAnim = {
        sp: camera.position.clone(), sl: controls.target.clone(),
        ep: p.pos.clone(), el: p.look.clone(), t: 0
      };
    }
  });
});

// Auto-yield to user orbit drag
renderer.domElement.addEventListener('pointerdown', () => {
  if (playing) { playing = false; freeOrbit = true; btnPlay.textContent = 'Play'; }
  presetAnim = null;
});

document.getElementById('chk-golden').addEventListener('change', (e) => applyMood(e.target.checked));
document.getElementById('chk-toon').addEventListener('change', (e) => {
  window.__TOON_STYLE__ = e.target.checked;
  rebuildAllCharacters();
});
document.getElementById('chk-car').addEventListener('change', () => updateWorldAt(progress));

// Expose frame hook for Rule #22 automated QA inspection
window.__SET_FRAME__ = (frameIdx) => {
  playing = false; freeOrbit = false; presetAnim = null;
  progress = Math.max(0, Math.min(99, frameIdx)) / 99;
  applyDiveAt(progress);
  syncReadout();
  renderer.render(scene, camera);
};

// Initial bake & boot
rebuildAllCharacters();
applyDiveAt(0);
syncReadout();
document.getElementById('loading-ov').classList.add('hidden');
window.__READY__ = true;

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

// --- Story Narration Timeline (synced to audio/narration.mp3) ---
const STORY_SUBS = [{"t0": 0.0, "t1": 5.3, "speaker": "narrator", "cam": "ref", "mood": "day", "text": "Dalawang magkatabing iced coffee stall sa tapat ng isang busy na office building."}, {"t0": 5.6, "t1": 8.9, "speaker": "narrator", "cam": "cart55", "mood": "day", "text": "Sa blue cart ni Carlo, ₱55 lang ang isang cup."}, {"t0": 9.1, "t1": 14.0, "speaker": "narrator", "cam": "taas", "mood": "day", "text": "Pero sa katabing stall na Alta Coffee, ₱120 ang benta ni Marco."}, {"t0": 14.3, "t1": 19.9, "speaker": "narrator", "cam": "taas", "mood": "day", "text": "Ang nakakapagtaka, kahit halos walang bumibili kay Marco, hindi niya binababaan ang presyo."}, {"t0": 20.1, "t1": 22.2, "speaker": "marco", "cam": "taas", "mood": "day", "sfx": "bell", "text": "“₱120 isang cup!”"}, {"t0": 22.5, "t1": 25.1, "speaker": "marco", "cam": "taas", "mood": "day", "text": "“Premium beans, walang pila, kuha agad!”"}, {"t0": 25.3, "t1": 29.4, "speaker": "carlo", "cam": "cart55", "mood": "day", "sfx": "ice", "text": "“₱55 lang dito, parehong malamig, parehong matapang!”"}, {"t0": 29.7, "t1": 35.5, "speaker": "narrator", "cam": "ref", "mood": "day", "text": "Araw-araw, abot-kanto ang pila kay Carlo, habang nilalangaw naman ang katabi niya."}, {"t0": 35.7, "t1": 39.5, "speaker": "narrator", "cam": "cart55", "mood": "day", "text": "Kaya pagdating ng tanghali, hindi na nakatiis ang suking si Bea."}, {"t0": 39.7, "t1": 42.7, "speaker": "bea", "cam": "cart55", "mood": "day", "text": "“Carlo, tingnan mo 'yung katabi mo oh, nilalangaw na.”"}, {"t0": 42.8, "t1": 46.1, "speaker": "bea", "cam": "cart55", "mood": "day", "text": "“₱120 sa bangketa? Sinong bibili diyan?”"}, {"t0": 46.3, "t1": 48.6, "speaker": "carlo", "cam": "cart55", "mood": "day", "text": "“May bibili diyan, Bea, abangan mo.”"}, {"t0": 48.9, "t1": 51.8, "speaker": "narrator", "cam": "ref", "mood": "day", "text": "Saktong may dumaang team lead na nagmamadali sa meeting."}, {"t0": 52.0, "t1": 54.1, "speaker": "narrator", "cam": "cart55", "mood": "day", "text": "Nakita niya ang haba ng pila kay Carlo,"}, {"t0": 54.2, "t1": 58.6, "speaker": "narrator", "cam": "taas", "mood": "day", "sfx": "cash", "text": "kaya dumiretso siya kay Marco at nagbayad agad ng ₱120."}, {"t0": 58.8, "t1": 64.6, "speaker": "narrator", "cam": "ref", "mood": "day", "text": "Pero kahit may iilang bumibili kay Marco, malayong-malayo pa rin ang benta niya."}, {"t0": 64.9, "t1": 69.0, "speaker": "narrator", "cam": "golden", "mood": "golden", "sfx": "chime", "text": "Pagdating ng alas-syete ng gabi, sabay nang nagsara ang dalawang pwesto."}, {"t0": 69.2, "t1": 71.0, "speaker": "marco", "cam": "golden", "mood": "golden", "text": "“Pre, magkano total natin today?”"}, {"t0": 71.2, "t1": 74.6, "speaker": "carlo", "cam": "golden", "mood": "golden", "sfx": "coin", "text": "“240 cups sa'kin! Record high natin 'to!”"}, {"t0": 74.7, "t1": 78.1, "speaker": "marco", "cam": "golden", "mood": "golden", "text": "“Nice! 18 cups naman sa'kin—mga ayaw pumila.”"}, {"t0": 78.3, "t1": 84.4, "speaker": "marco", "cam": "golden", "mood": "golden", "text": "“Parehong timpla lang naman, nilagyan ko lang ng brown paper sleeve, benta na ng ₱120!”"}, {"t0": 84.6, "t1": 90.9, "speaker": "narrator", "cam": "golden", "mood": "golden", "sfx": "reveal", "text": "Doon malalaman kung bakit hindi nag-aalala si Marco kahit kakaunti ang customers niya."}, {"t0": 91.2, "t1": 97.6, "speaker": "narrator", "cam": "golden", "mood": "golden", "text": "Akala ng lahat magkalaban sila—pero magkaibigan at business partners pala sina Carlo at Marco."}, {"t0": 97.8, "t1": 102.6, "speaker": "narrator", "cam": "golden", "mood": "golden", "text": "Iisa lang ang espresso machine nila sa likod ng trapal, at 50-50 sila sa kita."}, {"t0": 102.8, "t1": 105.1, "speaker": "narrator", "cam": "golden", "mood": "golden", "sfx": "reveal", "text": "Ang diskarte nila? Price anchoring."}, {"t0": 105.3, "t1": 110.8, "speaker": "narrator", "cam": "cart55", "mood": "golden", "text": "Kung nag-solo si Carlo sa ₱55, iisipin ng tao na mahal ito para sa street coffee."}, {"t0": 111.0, "t1": 115.9, "speaker": "narrator", "cam": "ref", "mood": "golden", "text": "Pero dahil may ₱120 sa tabi niya, biglang naging sulit tingnan ang kape niya—"}, {"t0": 116.1, "t1": 122.0, "speaker": "narrator", "cam": "golden", "mood": "golden", "sfx": "bell", "text": "habang sinasalo naman ni Marco ang mga handang magbayad ng mas mahal para hindi pumila."}];
const STORY_ENV = [5, 75, 83, 56, 26, 36, 20, 27, 41, 42, 11, 43, 29, 3, 41, 27, 18, 8, 18, 22, 10, 23, 27, 17, 23, 23, 50, 7, 20, 9, 19, 23, 21, 18, 18, 12, 10, 23, 16, 5, 51, 14, 18, 28, 22, 33, 23, 8, 15, 17, 14, 23, 6, 1, 0, 1, 46, 17, 29, 17, 40, 35, 22, 8, 58, 44, 15, 8, 1, 1, 28, 16, 18, 27, 50, 4, 42, 16, 14, 11, 40, 21, 14, 12, 25, 9, 29, 21, 0, 0, 0, 74, 52, 13, 23, 19, 41, 35, 16, 4, 55, 37, 27, 4, 44, 42, 19, 26, 30, 31, 7, 7, 3, 0, 5, 34, 50, 30, 25, 33, 50, 9, 51, 17, 13, 29, 42, 19, 24, 15, 22, 51, 23, 28, 27, 27, 17, 5, 21, 5, 0, 0, 0, 30, 32, 34, 64, 18, 27, 9, 25, 35, 35, 3, 0, 0, 41, 34, 15, 10, 31, 35, 12, 44, 41, 38, 23, 28, 24, 23, 39, 28, 30, 31, 21, 8, 16, 3, 0, 23, 28, 14, 32, 42, 15, 30, 33, 45, 34, 63, 31, 25, 12, 27, 37, 10, 39, 8, 0, 0, 6, 77, 36, 68, 30, 25, 8, 35, 75, 14, 11, 50, 54, 12, 28, 9, 33, 35, 5, 63, 69, 0, 0, 0, 4, 45, 31, 36, 21, 39, 34, 18, 7, 1, 7, 42, 47, 11, 24, 24, 100, 57, 1, 2, 37, 85, 60, 35, 70, 35, 4, 1, 0, 35, 30, 7, 18, 70, 68, 6, 77, 18, 12, 35, 25, 27, 17, 63, 50, 7, 0, 31, 38, 42, 26, 42, 44, 56, 44, 9, 0, 35, 36, 35, 91, 80, 17, 60, 59, 58, 71, 73, 10, 3, 0, 0, 0, 68, 52, 68, 43, 73, 28, 22, 14, 0, 42, 41, 55, 5, 21, 51, 16, 46, 40, 8, 30, 34, 21, 21, 28, 24, 19, 16, 2, 0, 35, 39, 37, 13, 11, 24, 15, 5, 24, 47, 48, 47, 22, 27, 23, 22, 18, 15, 14, 44, 7, 17, 14, 14, 13, 19, 19, 9, 0, 0, 1, 44, 47, 19, 14, 26, 21, 38, 31, 38, 29, 50, 41, 28, 8, 0, 13, 44, 18, 26, 31, 31, 22, 20, 20, 48, 14, 18, 12, 22, 37, 21, 20, 24, 25, 32, 24, 15, 2, 0, 0, 26, 57, 37, 59, 16, 0, 8, 18, 27, 28, 34, 27, 40, 42, 27, 30, 37, 22, 2, 0, 29, 73, 43, 46, 29, 45, 36, 38, 24, 4, 0, 25, 56, 29, 28, 23, 7, 55, 29, 17, 5, 73, 17, 17, 41, 71, 23, 31, 45, 21, 36, 5, 0, 13, 28, 16, 39, 27, 27, 32, 42, 41, 15, 4, 0, 6, 26, 21, 41, 31, 41, 36, 19, 57, 21, 54, 48, 51, 39, 9, 0, 13, 36, 31, 33, 36, 33, 9, 0, 0, 0, 5, 61, 35, 16, 34, 34, 19, 44, 31, 27, 14, 19, 27, 21, 20, 9, 27, 30, 23, 40, 27, 27, 29, 17, 25, 19, 5, 18, 7, 2, 0, 10, 37, 20, 13, 45, 31, 30, 20, 38, 45, 48, 28, 17, 17, 26, 23, 22, 10, 23, 11, 19, 4, 0, 19, 55, 31, 25, 27, 40, 46, 22, 18, 23, 36, 31, 51, 6, 27, 14, 27, 10, 23, 10, 28, 68, 37, 12, 26, 36, 16, 21, 19, 31, 43, 22, 23, 23, 17, 22, 30, 13, 9, 18, 6, 13, 4, 3, 0, 0, 14, 73, 42, 31, 30, 13, 25, 24, 12, 14, 21, 33, 24, 36, 34, 28, 22, 22, 27, 27, 20, 3, 10, 3, 0, 15, 32, 27, 26, 32, 22, 29, 34, 37, 48, 12, 31, 32, 22, 22, 36, 7, 23, 17, 15, 0, 28, 6, 34, 25, 14, 10, 17, 18, 23, 6, 22, 6, 0, 0, 0, 14, 35, 31, 24, 59, 38, 22, 38, 31, 33, 52, 27, 31, 30, 28, 34, 10, 0, 1, 9, 37, 45, 39, 30, 39, 27, 24, 14, 39, 39, 21, 22, 30, 37, 32, 12, 18, 10, 4, 14, 4, 0, 0, 12, 63, 45, 0, 0, 24, 17, 49, 21, 41, 44, 44, 39, 32, 25, 16, 24, 8, 2, 0, 35, 45, 38, 44, 17, 42, 6, 17, 93, 18, 20, 36, 59, 14, 61, 42, 28, 36, 16, 2, 10, 51, 32, 56, 40, 77, 33, 64, 14, 23, 18, 48, 46, 1, 6, 16, 41, 52, 39, 15, 9, 5, 0, 26, 45, 20, 27, 50, 27, 16, 28, 21, 52, 57, 25, 29, 9, 0, 11, 20, 31, 49, 41, 22, 32, 36, 29, 37, 5, 0, 10, 37, 45, 28, 12, 21, 11, 44, 41, 29, 28, 35, 13, 28, 30, 31, 18, 20, 16, 4, 0, 29, 71, 32, 59, 34, 43, 28, 27, 14, 64, 31, 43, 43, 23, 17, 6, 21, 23, 2, 4, 65, 57, 28, 36, 44, 29, 45, 29, 41, 55, 46, 35, 31, 9, 50, 83, 18, 17, 22, 7, 0, 0, 4, 51, 47, 45, 29, 42, 48, 54, 27, 24, 12, 19, 18, 13, 27, 37, 20, 40, 36, 26, 13, 6, 17, 24, 29, 30, 9, 3, 18, 15, 17, 23, 18, 18, 33, 27, 34, 26, 11, 25, 29, 17, 8, 11, 0, 18, 22, 8, 18, 30, 24, 30, 14, 40, 32, 9, 29, 12, 20, 27, 10, 11, 15, 6, 0, 0, 1, 30, 25, 23, 68, 58, 38, 28, 44, 51, 28, 0, 10, 39, 5, 41, 39, 31, 40, 11, 22, 27, 10, 0, 0, 60, 55, 40, 38, 5, 29, 23, 13, 23, 27, 37, 12, 12, 6, 53, 8, 22, 5, 34, 36, 15, 19, 8, 33, 20, 8, 20, 18, 5, 53, 37, 39, 24, 14, 18, 18, 5, 13, 14, 1, 0, 0, 27, 20, 18, 35, 51, 28, 24, 17, 5, 50, 28, 21, 23, 13, 26, 24, 19, 9, 30, 22, 33, 12, 26, 9, 18, 28, 21, 4, 0, 22, 19, 2, 31, 16, 14, 14, 27, 4, 18, 31, 32, 18, 21, 5, 16, 6, 26, 4, 0, 0, 18, 19, 22, 7, 64, 28, 28, 33, 58, 26, 0, 0, 26, 83, 45, 8, 16, 37, 13, 22, 11, 3, 2, 0, 0, 36, 36, 40, 10, 58, 49, 17, 12, 23, 55, 29, 20, 18, 11, 33, 13, 14, 40, 9, 31, 27, 6, 6, 4, 1, 6, 19, 17, 14, 19, 18, 23, 9, 40, 31, 21, 22, 23, 30, 27, 12, 14, 35, 10, 40, 18, 12, 8, 9, 20, 1, 30, 8, 13, 6, 0, 0, 66, 49, 31, 80, 41, 23, 34, 23, 45, 26, 26, 25, 45, 17, 44, 18, 9, 42, 10, 11, 11, 21, 20, 23, 29, 12, 0, 8, 29, 18, 48, 32, 18, 21, 11, 18, 23, 17, 11, 23, 27, 27, 22, 16, 8, 21, 18, 11, 1, 0, 0, 33, 64, 36, 13, 23, 40, 27, 30, 53, 26, 26, 27, 31, 49, 6, 33, 14, 27, 27, 23, 8, 36, 36, 19, 18, 23, 29, 28, 32, 9, 35, 47, 33, 8, 21, 20, 27, 14, 22, 30, 39, 18, 0, 41, 37, 32, 35, 21, 30, 17, 23, 11, 38, 30, 23, 20, 5, 0, 0];
const STORY_ENV_HZ = 10;
const STORY_DUR = 121.97;

const narAudio = document.getElementById('narration-audio');
const btnStory = document.getElementById('btn-story');
const btnStoryRestart = document.getElementById('btn-story-restart');
const storyTimeEl = document.getElementById('story-time');
const storySeekEl = document.getElementById('story-seek');
const chkSubs = document.getElementById('chk-subs');
const chkSfx = document.getElementById('chk-sfx');
const subOverlay = document.getElementById('sub-overlay');
const subSpeaker = document.getElementById('sub-speaker');
const subText = document.getElementById('sub-text');

function fmtSec(s) {
  if (!isFinite(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

let audioCtx = null, bgmGain = null, bgmTimer = null, ambSource = null;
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
      const g = audioCtx.createGain(); g.gain.value = 0.05;
      ambSource.connect(lp); lp.connect(g); g.connect(bgmGain); ambSource.start();
    }
    if (!bgmTimer) {
      const chords = [[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,349.23]];
      let step = 0;
      const hit = () => {
        if (!audioCtx || !chkSfx.checked || narAudio.paused) return;
        const now = audioCtx.currentTime;
        chords[step % chords.length].forEach((f, i) => {
          const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
          o.type = i % 2 === 0 ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.055, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
          o.connect(g); g.connect(bgmGain); o.start(now); o.stop(now + 2.5);
        });
        step++;
      };
      hit(); bgmTimer = setInterval(hit, 2600);
    }
    bgmGain.gain.setTargetAtTime(0.11, audioCtx.currentTime, 0.15);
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
  } catch (_) {}
}

let lastSubIdx = -1, lastCueKey = '', activeSpeaker = 'narrator', envAmp = 0;
function updateStory() {
  const dur = (narAudio && isFinite(narAudio.duration) && narAudio.duration > 0) ? narAudio.duration : STORY_DUR;
  const ct = narAudio ? narAudio.currentTime : 0;
  storySeekEl.value = String(Math.round((ct / dur) * 100));
  storyTimeEl.textContent = `${fmtSec(ct)} / ${fmtSec(dur)}`;
  const ei = Math.min(STORY_ENV.length - 1, Math.max(0, Math.floor(ct * STORY_ENV_HZ)));
  envAmp = (!narAudio.paused) ? (STORY_ENV[ei] / 100) : 0;

  let sIdx = -1;
  for (let i = 0; i < STORY_SUBS.length; i++) {
    if (ct >= STORY_SUBS[i].t0 && ct <= STORY_SUBS[i].t1) { sIdx = i; break; }
  }
  if (chkSubs.checked && sIdx >= 0 && (!narAudio.paused || ct > 0.05)) {
    const c = STORY_SUBS[sIdx];
    activeSpeaker = c.speaker || 'narrator';
    subOverlay.classList.remove('hidden');
    subText.textContent = c.text;
    if (c.speaker && c.speaker !== 'narrator') {
      subSpeaker.style.display = 'inline-block';
      subSpeaker.textContent = c.speaker.toUpperCase();
      subSpeaker.className = 'sub-speaker ' + c.speaker;
    } else { subSpeaker.style.display = 'none'; }
    if (sIdx !== lastSubIdx && !narAudio.paused) {
      lastSubIdx = sIdx;
      const ck = `${c.cam}:${c.mood}`;
      if (ck !== lastCueKey) {
        lastCueKey = ck;
        playing = false; freeOrbit = true; btnPlay.textContent = 'Play';
        const p = PRESETS[c.cam] || PRESETS.ref;
        presetAnim = { sp: camera.position.clone(), sl: controls.target.clone(), ep: p.pos.clone(), el: p.look.clone(), t: 0 };
        const isGold = c.mood === 'golden';
        document.getElementById('chk-golden').checked = isGold;
        applyMood(isGold);
      }
      if (c.sfx) playSfx(c.sfx);
    }
  } else {
    activeSpeaker = 'narrator';
    subOverlay.classList.add('hidden');
  }
}

btnStory.addEventListener('click', () => {
  if (narAudio.paused) {
    narAudio.play(); startBgm();
    btnStory.textContent = '⏸ Pause Story'; btnStory.style.background = '#facc15';
  } else {
    narAudio.pause(); pauseBgm();
    btnStory.textContent = '▶ Play Story'; btnStory.style.background = '#22c55e';
  }
});
btnStoryRestart.addEventListener('click', () => {
  narAudio.currentTime = 0; lastSubIdx = -1; lastCueKey = '';
  narAudio.play(); startBgm();
  btnStory.textContent = '⏸ Pause Story'; btnStory.style.background = '#facc15';
});
storySeekEl.addEventListener('input', () => {
  const dur = (narAudio && isFinite(narAudio.duration) && narAudio.duration > 0) ? narAudio.duration : STORY_DUR;
  narAudio.currentTime = (parseFloat(storySeekEl.value) / 100) * dur;
  lastSubIdx = -1; lastCueKey = ''; updateStory();
});
chkSfx.addEventListener('change', () => {
  if (chkSfx.checked && !narAudio.paused) startBgm(); else pauseBgm();
});
narAudio.addEventListener('loadedmetadata', updateStory);
narAudio.addEventListener('ended', () => {
  btnStory.textContent = '▶ Play Story'; btnStory.style.background = '#22c55e';
  pauseBgm(); lastSubIdx = -1; lastCueKey = '';
});

const clock = new THREE.Clock();
const DIVE_DURATION = 6.6; // ~6.6s smooth one-take dive matching 100 frames
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  skyUniforms.uTime.value = t;
  updateStory();

  if (playing && !freeOrbit) {
    progress += (dt * speedMul) / DIVE_DURATION;
    if (progress > 1) progress = 0;
    applyDiveAt(progress);
    syncReadout();
  } else if (presetAnim) {
    presetAnim.t = Math.min(1, presetAnim.t + dt * 1.45);
    const e = presetAnim.t < 0.5 ? 4 * presetAnim.t ** 3 : 1 - Math.pow(-2 * presetAnim.t + 2, 3) / 2;
    camera.position.lerpVectors(presetAnim.sp, presetAnim.ep, e);
    controls.target.lerpVectors(presetAnim.sl, presetAnim.el, e);
    if (presetAnim.t >= 1) presetAnim = null;
  }

  // Gentle wind sway on verified trees + rising coffee steam
  for (const tr of animatedTrees) tr.userData.update(t);
  for (const p of steamPuffs) {
    const u = (t * p.speed + p.phase) % 1;
    p.sp.position.set(p.bx + Math.sin(t * 2 + p.phase * 6) * 0.07, p.by + u * 0.72, p.bz);
    p.sp.scale.setScalar(0.14 + u * 0.28);
    p.sp.material.opacity = (1 - u) * 0.4;
  }

  // Breathing + speaking lip-sync bounce on active speaker (Marco / Carlo / Bea)
  const spMap = { taas_barista: 'marco', migs_vendor: 'carlo', q2: 'bea' };
  const isNarPlaying = narAudio && !narAudio.paused;
  for (const a of actorMeshes) {
    const talking = isNarPlaying && spMap[a.cfg.id] === activeSpeaker;
    const breath = 1.0 + Math.sin(t * (talking ? 12.0 : 2.1) + a.phase) * (talking ? 0.02 + envAmp * 0.045 : 0.014);
    a.mesh.scale.set(talking ? 1.0 + envAmp * 0.02 : 1.0, breath, 1.0);
    a.mesh.rotation.z = talking ? Math.sin(t * 7.5 + a.phase) * 0.045 * envAmp : 0;
    const dx = camera.position.x - a.mesh.position.x;
    const dz = camera.position.z - a.mesh.position.z;
    a.mesh.rotation.y = Math.atan2(dx, dz) * 0.38 + (a.cfg.rotY || 0) * 0.62;
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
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
)

out_path = HERE / "PREVIEW_STUDIO.html"
out_path.write_text(out_html, encoding="utf-8")
print(f"Built {out_path} ({len(out_html):,} bytes, {out_html.count(chr(10))+1:,} lines)")
