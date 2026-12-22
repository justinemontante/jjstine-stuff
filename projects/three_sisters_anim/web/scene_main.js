/* =====================================================================
 * THE THREE SISTERS v3 — Aling Lorna & Mang Karyo (Procedural 3D + 2.5D)
 *
 * Major upgrades from v2 feedback + 14 uploaded botanical/harvest photos:
 * - Real 2-arm animated acting via window.__ARM_POSE__ inside engine.js
 *   (dig, yell_point, hands_hip, smirk_thumbs, explain, shrug, point_plot,
 *    cheer, carry_harvest, scratch_head, panic) — ZERO idle arms, ZERO 3rd arm!
 * - Varied body angles across ALL 17 shots (turnDeg 0°→65°, flip, hunch, kneel_right)!
 * - Lush realistic Philippine bakuran: layered misty mountain ridges, banana grove,
 *   jointed bamboo clumps, flowering gumamela shrubs, stepping stones, wooden bench,
 *   terracotta pots, galvanized watering can, extra studio trees!
 * - Ultra-detailed procedural 3D plants:
 *   · Mais: ringed stalks, V-folded arching leaves, open-husk kernel cobs + silk, fanned tassels
 *   · Sitaw: smooth climbing vines, 3D curved leaf triplets, purple blossoms, LONG hanging pods
 *   · Kalabasa: creeping vines, cupped 5-lobed silvery-veined leaves, ruffled trumpet flowers,
 *               ribbed BOTH dark-green AND warm-orange Filipino kalabasa!
 * - Bountiful Photo-3 harvest display (Shots 15–16): woven banig mat + palengke crate stacked
 *   with ribbed green/orange kalabasa, yellow/green gourds, sitaw bundles & golden corn cobs!
 * - Safe centered 2D HUD callout badges (NO BALAG / NO KEMIKAL never clipped off screen!)
 * ===================================================================== */
(() => {
  const TH = window.THREE;
  const FPS = 30;
  const VW = 1080, VH = 1920;
  const CW = 720,  CH = 1280;
  const SCALE = CW / VW;
  const ENV_DATA = window.__AUDIO_ENV__ || { fps: 30, duration: 106.11, env: [] };
  const DUR = ENV_DATA.duration || 106.11;
  const TOTAL_FRAMES = Math.round(DUR * FPS);

  // ---------------- EXACT PHRASE-SYNCED SUBTITLES ----------------
  const SUBS = [
    [0.00, 2.03, 'Nagtanim si <span class="hi">Aling Lorna</span>'],
    [2.43, 6.60, 'ng <span class="hi">mais, sitaw, at kalabasa</span> nang magkakadikit sa iisang lupa.'],
    [7.10, 9.60, '"Lorna, <span class="hi">nagkamali</span> ka yata ng tanim!'],
    [9.90, 12.10, 'Mag-aagawan lang sa <span class="hi">tubig at pataba</span> \'yan!"'],
    [12.53, 13.63, 'sigaw ni <span class="hi">Mang Karyo</span>.'],
    [14.10, 15.80, 'Pero may <span class="hi">plano</span> si Aling Lorna.'],
    [16.10, 19.60, 'Gusto niyang makapag-ani ng <span class="hi">tatlong klase ng gulay</span>'],
    [19.60, 22.93, 'sa iisang pwesto, nang walang <span class="hi">kemikal o balag</span>.'],
    [23.53, 25.80, 'Ang problema, kung <span class="hi">mais lang</span> ang itatanim,'],
    [25.80, 28.57, 'mabilis itong maubusan ng <span class="hi">sustansya</span> sa lupa.'],
    [28.93, 32.53, 'Kung <span class="hi">sitaw</span> naman, kailangan pa ng maraming <span class="hi">kawayan</span>.'],
    [32.90, 37.20, 'At kung <span class="hi">kalabasa</span>, mabilis natutuyo ang lupa at tinutubuan ng <span class="hi">damo</span>.'],
    [37.63, 42.23, 'Kaya nagtanim siya ng <span class="hi">mais sa gitna</span> hanggang tumubo nang tuhod.'],
    [42.73, 45.03, 'Saka niya itinanim ang <span class="hi">sitaw</span> sa paanan nito...'],
    [45.60, 48.00, 'at ang <span class="hi">kalabasa</span> sa paligid ng mga gilid.'],
    [48.60, 54.87, 'Habang lumalaki, nabubuo ang isang maliit na <span class="hi">ekosistem</span>!'],
    [55.30, 60.07, 'Ang matataas na <span class="hi">mais</span> ang nagsisilbing natural na <span class="hi">balag</span> ng sitaw.'],
    [60.50, 65.20, 'Ang ugat ng <span class="hi">sitaw</span> ay humihigop ng <span class="hi">NITROGEN</span> mula sa hangin,'],
    [65.47, 69.97, 'at ibinabaon ito bilang <span class="hi">natural na pataba</span> sa lupa!'],
    [70.33, 75.60, 'Ang malalapad na dahon ng <span class="hi">kalabasa</span> ay parang <span class="hi">kumot</span> sa lupa.'],
    [76.03, 79.90, 'Hinaharangan ang <span class="hi">damo</span>, pinananatiling <span class="hi">basa at malamig</span>,'],
    [80.17, 83.50, 'at itinataboy ang mga <span class="hi">peste</span>!'],
    [83.93, 90.63, 'Pagdating ng <span class="hi">anihan</span>, sabay-sabay bumunga ang tatlo sa iisang plot!'],
    [91.17, 94.13, 'Ito ang <span class="hi">COMPANION PLANTING</span>,'],
    [94.47, 96.83, 'mas kilala bilang <span class="hi">THE THREE SISTERS</span>!'],
    [97.40, 101.03, '<span class="hi">Isang taniman</span>, tatlong uri ng ani sa iisang panahon.'],
    [101.60, 103.10, '"Ha? <span class="hi">Pwede pala \'yun?</span>"'],
    [103.27, 106.11, 'sabi ni Mang Karyo habang <span class="hi">napapakamot sa ulo</span>.'],
  ];

  // ---------------- 17 CONTINUOUS 3D CAMERA SHOTS ----------------
  const SHOTS = [
    { id: 0, t0: 0.00,  t1: 6.60,  badge: 'ALING LORNA · HUKAY!', label: '01 · Digging the Soil Mound' },
    { id: 1, t0: 6.60,  t1: 12.53, badge: 'MANG KARYO!',          label: '02 · Karyo Yells Over Fence' },
    { id: 2, t0: 12.53, t1: 16.10, badge: 'MAY PLANO SIYA!',      label: '03 · Lorna Smirks & Parchment' },
    { id: 3, t0: 16.10, t1: 23.53, badge: 'PLANO SA PAPEL',       label: '04 · Animated Parchment Plan' },
    { id: 4, t0: 23.53, t1: 28.93, badge: 'PROBLEMA 1: MAIS',     label: '05 · Solo Corn Drains Soil' },
    { id: 5, t0: 28.93, t1: 32.90, badge: 'PROBLEMA 2: SITAW',    label: '06 · Sitaw Needs Bamboo' },
    { id: 6, t0: 32.90, t1: 37.63, badge: 'PROBLEMA 3: KALABASA', label: '07 · Dry Soil & Weeds' },
    { id: 7, t0: 37.63, t1: 42.73, badge: 'STEP 1: MAIS',         label: '08 · Plant Corn (Knee-High)' },
    { id: 8, t0: 42.73, t1: 48.60, badge: 'STEP 2 & 3',           label: '09 · Plant Sitaw & Kalabasa' },
    { id: 9, t0: 48.60, t1: 55.30, badge: 'MALIIT NA EKOSISTEM',  label: '10 · Growth Time-Lapse Arc' },
    { id:10, t0: 55.30, t1: 60.50, badge: 'NATURAL NA BALAG',     label: '11 · Sitaw Climbs Corn Stalks' },
    { id:11, t0: 60.50, t1: 70.33, badge: 'NITROGEN (N₂)',        label: '12 · Botanical Root Cutaway!' },
    { id:12, t0: 70.33, t1: 76.03, badge: 'PARANG KUMOT',         label: '13 · Kalabasa Leaf Blanket' },
    { id:13, t0: 76.03, t1: 83.93, badge: 'ANTI-DAMO & PESTE',    label: '14 · Moisture & Pest Defense' },
    { id:14, t0: 83.93, t1: 91.17, badge: 'ANIHAN NA!',           label: '15 · Bountiful Sunset Harvest!' },
    { id:15, t0: 91.17, t1: 101.60, badge: 'THE THREE SISTERS',   label: '16 · Hero Finale Orbit' },
    { id:16, t0: 101.60,t1: 106.11, badge: 'PWEDE PALA?!',        label: '17 · Karyo Head-Scratch Punchline' },
  ];

  // ---------------- HELPERS ----------------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const c = clamp(t); return c * c * (3 - 2 * c); };
  const easeOut = (t) => { const c = clamp(t); return 1 - Math.pow(1 - c, 3); };
  const easeBack = (t) => { const c = clamp(t); const s = 1.70158; return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };
  const seededRng = (s0) => { let s = s0 >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const rand = seededRng(20261221);

  // ---------------- THREE.JS SETUP ----------------
  const glCanvas = document.getElementById('gl');
  const outCanvas = document.getElementById('out');
  outCanvas.width = CW; outCanvas.height = CH;
  const octx = outCanvas.getContext('2d');

  const renderer = new TH.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setSize(CW, CH, false); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = TH.PCFSoftShadowMap;
  renderer.toneMapping = TH.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;

  const scene = new TH.Scene();
  scene.fog = new TH.FogExp2(0xcde3f5, 0.0085);
  const camera = new TH.PerspectiveCamera(49, CW / CH, 0.1, 260);

  // ---------------- PROCEDURAL GLSL SKY DOME ----------------
  const skyMat = new TH.ShaderMaterial({
    side: TH.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTime: { value: 0 },
      uSkyZenith: { value: new TH.Color('#2770c9') },
      uSkyMid: { value: new TH.Color('#6db4f0') },
      uSkyHorizon: { value: new TH.Color('#e4f0fa') },
      uCloudBright: { value: new TH.Color('#fffdf7') },
      uCloudDark: { value: new TH.Color('#9db9d6') },
      uSunDir: { value: new TH.Vector3(0.32, 0.42, -0.86).normalize() },
      uSunColor: { value: new TH.Color('#ffe29c') },
      uSunStrength: { value: 0.78 },
      uCloudOpacity: { value: 0.96 },
    },
    vertexShader: `varying vec3 vWorldDir; void main(){ vWorldDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uSkyZenith,uSkyMid,uSkyHorizon,uCloudBright,uCloudDark,uSunDir,uSunColor;
      uniform float uSunStrength,uCloudOpacity; varying vec3 vWorldDir;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
      float noise(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y); }
      float fbm(vec2 p){ float v=0.0,a=0.5; mat2 r=mat2(0.8,0.6,-0.6,0.8); for(int i=0;i<5;i++){ v+=a*noise(p); p=r*p*2.03+vec2(17.1,31.7); a*=0.5; } return v; }
      void main(){
        vec3 d=normalize(vWorldDir); float h=clamp(d.y,0.0,1.0);
        vec3 sky=mix(uSkyHorizon,uSkyMid,smoothstep(0.0,0.28,h));
        sky=mix(sky,uSkyZenith,smoothstep(0.22,0.85,h));
        vec3 sDir=normalize(uSunDir); float sd=max(dot(d,sDir),0.0);
        sky+=uSunColor*(pow(sd,7.0)*0.45+pow(sd,42.0)*0.55)*uSunStrength+uSunColor*smoothstep(0.9986,0.9995,sd)*(0.65+uSunStrength*0.85);
        if(d.y>0.015){
          vec2 uv=d.xz/(d.y+0.14)*1.35+vec2(uTime*0.014,uTime*0.005);
          vec2 warp=vec2(fbm(uv*0.8+1.3),fbm(uv*0.8+7.9));
          float n=fbm(uv*1.15+warp*0.55), det=fbm(uv*3.2-warp*0.3);
          float den=smoothstep(0.45,0.78,n*0.82+det*0.24);
          float sh=clamp((n-fbm(uv*1.15+warp*0.55+vec2(0.08,0.08)))*3.2+0.64,0.0,1.0);
          vec3 cc=mix(uCloudDark,uCloudBright,sh)+uSunColor*pow(sd,5.0)*uSunStrength*0.42;
          sky=mix(sky,cc,den*smoothstep(0.015,0.16,d.y)*uCloudOpacity);
        }
        sky=mix(sky,uSkyHorizon,exp(-abs(d.y)*11.0)*0.52);
        gl_FragColor=vec4(sky,1.0);
      }
    `
  });
  scene.add(new TH.Mesh(new TH.SphereGeometry(200, 40, 24), skyMat));

  // ---------------- CINEMATIC LIGHTING (Golden-Teal Daylight -> Warm Amber -> Coral Sunset!) ----------------
  scene.add(new TH.HemisphereLight(0xdff2ff, 0x6b8f42, 1.02));
  const sunLight = new TH.DirectionalLight(0xffe7b8, 2.35);
  sunLight.position.set(14, 15, 7); sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -16; sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;   sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.camera.near = 2;    sunLight.shadow.camera.far = 52;
  sunLight.shadow.bias = -0.0005; scene.add(sunLight);
  const fillLight = new TH.DirectionalLight(0x88c9d8, 0.72);
  fillLight.position.set(-12, 7, -8); scene.add(fillLight);

  const cDay = { z: new TH.Color('#2b6ea8'), m: new TH.Color('#78bad4'), h: new TH.Color('#e8f2dc'), cb: new TH.Color('#fff9ec'), cd: new TH.Color('#8eaab8'), sc: new TH.Color('#ffda8c'), fog: new TH.Color('#c7dfd6'), sun: new TH.Color('#ffe5b0') };
  const cGol = { z: new TH.Color('#2d5a82'), m: new TH.Color('#d69f72'), h: new TH.Color('#ffd896'), cb: new TH.Color('#ffe8bc'), cd: new TH.Color('#9e827a'), sc: new TH.Color('#ffc46b'), fog: new TH.Color('#e8caa2'), sun: new TH.Color('#ffcf80') };
  const cSun = { z: new TH.Color('#242d5e'), m: new TH.Color('#c4625e'), h: new TH.Color('#ff924d'), cb: new TH.Color('#ffc87a'), cd: new TH.Color('#72465c'), sc: new TH.Color('#ff8842'), fog: new TH.Color('#e6a580'), sun: new TH.Color('#ffa862') };
  function applySkyMood(tSec) {
    let a = cDay, b = cDay, u = 0, tint = '#fff8ec', sunStr = 0.92, sunEl = 14;
    if (tSec > 23 && tSec <= 55) {
      a = cDay; b = cGol;
      const lapse = (tSec > 48.6 && tSec < 55.3) ? Math.sin(((tSec - 48.6) / 6.7) * Math.PI) * 0.36 : 0;
      u = clamp(smooth((tSec - 23) / 20) * 0.32 + lapse);
      sunStr = lerp(0.92, 1.24, u); tint = '#fff3df';
    }
    else if (tSec > 55 && tSec <= 80) { a = cDay; b = cGol; u = 0.32 + smooth((tSec - 55) / 18) * 0.25; sunStr = 1.18; tint = '#ffefd6'; }
    else if (tSec > 80 && tSec <= 92) { a = cDay; b = cGol; u = lerp(0.57, 1.0, smooth((tSec - 80) / 8)); sunStr = lerp(1.18, 1.48, u); sunEl = lerp(14, 8, u); tint = '#ffe4b8'; }
    else if (tSec > 92) { a = cGol; b = cSun; u = smooth((tSec - 92) / 9) * 0.78; sunStr = lerp(1.48, 1.56, u); sunEl = lerp(8, 6, u); tint = '#ffd6ad'; }
    skyMat.uniforms.uTime.value = tSec;
    skyMat.uniforms.uSkyZenith.value.copy(a.z).lerp(b.z, u);
    skyMat.uniforms.uSkyMid.value.copy(a.m).lerp(b.m, u);
    skyMat.uniforms.uSkyHorizon.value.copy(a.h).lerp(b.h, u);
    skyMat.uniforms.uCloudBright.value.copy(a.cb).lerp(b.cb, u);
    skyMat.uniforms.uCloudDark.value.copy(a.cd).lerp(b.cd, u);
    skyMat.uniforms.uSunColor.value.copy(a.sc).lerp(b.sc, u);
    skyMat.uniforms.uSunStrength.value = sunStr;
    skyMat.uniforms.uSunDir.value.set(lerp(0.36, -0.22, u), lerp(0.36, 0.14, u), -0.88).normalize();
    scene.fog.color.copy(a.fog).lerp(b.fog, u);
    scene.fog.density = lerp(0.0115, 0.0138, u);
    sunLight.color.copy(a.sun).lerp(b.sun, u);
    sunLight.intensity = lerp(2.25, 2.50, u);
    sunLight.position.set(lerp(14, -9, u), sunEl, 7);
    return tint;
  }

  // ---------------- HIGH-RES PROCEDURAL TEXTURES ----------------
  function makeGrassTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#538a30'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2400; i++) {
      const col = rand() < 0.35 ? 'rgba(116,174,52,0.36)' : rand() < 0.72 ? 'rgba(54,94,26,0.32)' : 'rgba(98,82,46,0.18)';
      g.fillStyle = col; g.beginPath(); g.arc(rand()*512, rand()*512, 4+rand()*18, 0, Math.PI*2); g.fill();
    }
    for (let i = 0; i < 1600; i++) {
      g.strokeStyle = rand() > 0.38 ? 'rgba(154,212,78,0.52)' : 'rgba(38,70,18,0.46)'; g.lineWidth = 2;
      const x = rand()*512, y = rand()*512;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand()-0.5)*9, y - 6 - rand()*11); g.stroke();
    }
    const tx = new TH.CanvasTexture(c); tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(16, 16); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeRichMoundSoilTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
    const rg = g.createRadialGradient(256, 256, 30, 256, 256, 256);
    rg.addColorStop(0.0, '#362011'); rg.addColorStop(0.45, '#52331c'); rg.addColorStop(0.82, '#694324'); rg.addColorStop(1.0, '#4c341a');
    g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = rand() < 0.4 ? 'rgba(28,15,7,0.55)' : rand() < 0.78 ? 'rgba(118,78,42,0.42)' : 'rgba(152,114,68,0.34)';
      g.beginPath(); g.ellipse(rand()*512, rand()*512, 2+rand()*9, 1.5+rand()*6, rand()*Math.PI, 0, Math.PI*2); g.fill();
    }
    for (let i = 0; i < 240; i++) {
      g.strokeStyle = rand() > 0.5 ? 'rgba(188,152,92,0.52)' : 'rgba(98,64,34,0.52)'; g.lineWidth = 2;
      const x = rand()*512, y = rand()*512, a = rand()*Math.PI;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*14, y + Math.sin(a)*14); g.stroke();
    }
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeSawaliTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#c8a060'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
      const alt = ((x / 16) + (y / 16)) % 2 === 0;
      g.fillStyle = alt ? '#d6b274' : '#ab8042'; g.fillRect(x, y, 15, 15);
      g.fillStyle = 'rgba(62,40,16,0.22)'; g.fillRect(x, y + (alt ? 7 : 0), 15, 2);
    }
    const tx = new TH.CanvasTexture(c); tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(2, 2); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeThatchTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#9c733d'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) {
      g.strokeStyle = rand() > 0.5 ? '#c4985a' : '#6e4e26'; g.lineWidth = 2 + rand()*3;
      const x = rand()*256, y = rand()*256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand()-0.5)*14, y + 18 + rand()*24); g.stroke();
    }
    const tx = new TH.CanvasTexture(c); tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(3, 2); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeWoodTex(base = '#8c6239') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 4) { g.fillStyle = rand() > 0.5 ? 'rgba(255,232,196,0.12)' : 'rgba(38,20,8,0.22)'; g.fillRect(0, y, 256, 2); }
    const tx = new TH.CanvasTexture(c); tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeBanigTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#d4b47a'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
      g.fillStyle = ((x/16 + y/16) % 2 === 0) ? '#e2c790' : '#be9858'; g.fillRect(x, y, 15, 15);
    }
    g.strokeStyle = '#7c3f1c'; g.lineWidth = 10; g.strokeRect(8, 8, 240, 240);
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeCornLeafTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0.0, '#276620'); gr.addColorStop(0.42, '#54a632'); gr.addColorStop(0.50, '#a3e062');
    gr.addColorStop(0.58, '#54a632'); gr.addColorStop(1.0, '#235a1d');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
    g.strokeStyle = 'rgba(232,255,175,0.28)'; g.lineWidth = 1.6;
    for (let x = 8; x < 128; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeSquashLeafTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256); g.save(); g.translate(128, 134);
    g.beginPath();
    for (let i = 0; i <= 140; i++) {
      const a = (i / 140) * Math.PI * 2;
      const notch = Math.pow(Math.abs(Math.sin(a * 2.5)), 0.62);
      const serrate = 1 + 0.055 * Math.sin(a * 30);
      const backIndent = (Math.abs(a - Math.PI * 0.5) < 0.48) ? 0.42 : 1.0;
      const r = (60 + 50 * notch) * serrate * backIndent;
      if (i === 0) g.moveTo(Math.cos(a)*r, Math.sin(a)*r); else g.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    }
    g.closePath();
    const rg = g.createRadialGradient(0, -10, 8, 0, 0, 118);
    rg.addColorStop(0.0, '#62b63f'); rg.addColorStop(0.55, '#338129'); rg.addColorStop(1.0, '#1e521b');
    g.fillStyle = rg; g.fill();
    g.lineWidth = 4; g.strokeStyle = '#143813'; g.stroke();
    // Silvery-green mottled patches & crisp veins (Photo 8 authentic kalabasa leaf!)
    g.fillStyle = 'rgba(206,238,188,0.28)';
    for (let m = 0; m < 10; m++) { const a = -Math.PI*0.5 + (m - 4.5)*0.55; g.beginPath(); g.ellipse(Math.cos(a)*46, Math.sin(a)*46, 16, 7, a, 0, Math.PI*2); g.fill(); }
    g.strokeStyle = 'rgba(182,238,124,0.72)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.5 + (i - 2) * 0.72;
      g.beginPath(); g.moveTo(0, 22); g.lineTo(Math.cos(a)*88, Math.sin(a)*88); g.stroke();
      g.lineWidth = 1.6;
      for (const f of [0.38, 0.66]) {
        const mx = Math.cos(a)*88*f, my = Math.sin(a)*88*f;
        g.beginPath(); g.moveTo(mx, my); g.lineTo(mx+Math.cos(a+0.62)*22, my+Math.sin(a+0.62)*22); g.stroke();
        g.beginPath(); g.moveTo(mx, my); g.lineTo(mx+Math.cos(a-0.62)*22, my+Math.sin(a-0.62)*22); g.stroke();
      }
      g.lineWidth = 3;
    }
    g.restore();
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeBeanLeafTex() {
    const c = document.createElement('canvas'); c.width = 192; c.height = 192; const g = c.getContext('2d');
    g.clearRect(0, 0, 192, 192);
    function drawOne(cx, cy, rot, sc) {
      g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc);
      g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(44, -18, 48, 34, 0, 44); g.bezierCurveTo(-48, 34, -44, -18, 0, -52);
      const gr = g.createLinearGradient(-28, -44, 28, 38); gr.addColorStop(0, '#5ebc42'); gr.addColorStop(1, '#256c23');
      g.fillStyle = gr; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#154215'; g.stroke();
      g.strokeStyle = 'rgba(196,246,136,0.72)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -44); g.stroke();
      g.restore();
    }
    drawOne(54, 112, -0.78, 0.80); drawOne(138, 112, 0.78, 0.80); drawOne(96, 62, 0.0, 0.94);
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeCornCobTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#ca8a04'; g.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 14) for (let x = 0; x < 128; x += 12) {
      g.fillStyle = (x + y) % 24 === 0 ? '#fef08a' : '#facc15';
      g.beginPath(); g.roundRect(x + 1, y + 1, 10, 12, 4); g.fill();
      g.strokeStyle = '#a16207'; g.lineWidth = 1.0; g.stroke();
    }
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  function makeKalabasaRindTex(baseHex, stripeHex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = baseHex; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 420; i++) { g.fillStyle = stripeHex; g.globalAlpha = 0.25; g.beginPath(); g.ellipse(rand()*256, rand()*128, 3+rand()*8, 2+rand()*5, rand(), 0, Math.PI*2); g.fill(); }
    g.globalAlpha = 1;
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }

  // ---------------- LUSH REALISTIC PHILIPPINE BACKYARD (BAKURAN!) ----------------
  const ground = new TH.Mesh(new TH.PlaneGeometry(190, 190), new TH.MeshStandardMaterial({ map: makeGrassTex(), roughness: 0.94 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  // Curved garden stepping stones from bahay kubo stairs to the mound!
  const stepStoneMat = new TH.MeshStandardMaterial({ color: '#9a9186', roughness: 0.92 });
  for (let i = 0; i < 8; i++) {
    const st = new TH.Mesh(new TH.CylinderGeometry(0.32 + rand()*0.08, 0.36 + rand()*0.08, 0.06, 9), stepStoneMat);
    const t = i / 7;
    st.position.set(lerp(-4.6, -2.0, t) + Math.sin(t * 4) * 0.22, 0.03, lerp(-3.6, 0.4, t));
    st.scale.set(1.15, 1, 0.85); st.receiveShadow = true; scene.add(st);
  }
  const pathMesh = new TH.Mesh(new TH.PlaneGeometry(2.6, 20), new TH.MeshStandardMaterial({ color: '#b58852', roughness: 0.96 }));
  pathMesh.rotation.x = -Math.PI / 2; pathMesh.position.set(2.2, 0.015, 2.2); pathMesh.receiveShadow = true; scene.add(pathMesh);

  // ---------------- BANAUE-STYLE RICE TERRACES & MISTY PEAKS (Reference Image #2!) ----------------
  const mtnGroup = new TH.Group();
  const terraceWallMat = new TH.MeshStandardMaterial({ color: '#395e34', roughness: 0.96 });
  const terraceTopMats = [
    new TH.MeshStandardMaterial({ color: '#8ab846', roughness: 0.88 }),
    new TH.MeshStandardMaterial({ color: '#a8c24c', roughness: 0.86 }),
    new TH.MeshStandardMaterial({ color: '#70a644', roughness: 0.90 }),
  ];
  const shrubClusterMats = [
    new TH.MeshStandardMaterial({ color: '#1e5b34', roughness: 0.92 }),
    new TH.MeshStandardMaterial({ color: '#2b733b', roughness: 0.90 }),
    new TH.MeshStandardMaterial({ color: '#3c8740', roughness: 0.88 }),
  ];
  // Sweeping 360° stepped rice terrace valley (leaves top sky & sunset WIDE OPEN!)
  for (let tier = 0; tier < 7; tier++) {
    const innerR = 14.5 + tier * 2.95;
    const outerR = innerR + 3.1;
    const yTop = 0.16 + tier * 0.52;
    const stepH = 0.64;
    const wall = new TH.Mesh(new TH.CylinderGeometry(outerR, outerR + 0.16, stepH, 48, 1, true, 0, Math.PI * 2), terraceWallMat);
    wall.position.set(0, yTop - stepH * 0.5, 0);
    mtnGroup.add(wall);
    const deck = new TH.Mesh(new TH.RingGeometry(innerR - 0.1, outerR + 0.08, 48, 1, 0, Math.PI * 2), terraceTopMats[tier % 3]);
    deck.rotation.x = -Math.PI / 2;
    deck.position.set(0, yTop + 0.02, 0);
    deck.receiveShadow = true;
    mtnGroup.add(deck);
    const lip = new TH.Mesh(new TH.TorusGeometry(innerR, 0.18, 6, 48), terraceWallMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(0, yTop + 0.04, 0);
    mtnGroup.add(lip);
  }
  // Lush deep-emerald rounded bush clusters dotting the terrace steps (exact Ref #2 look!)
  for (let c = 0; c < 36; c++) {
    const a = rand() * Math.PI * 2;
    const tier = 1 + Math.floor(rand() * 5);
    const rad = 15.2 + tier * 2.95;
    const by = 0.16 + tier * 0.52;
    const clG = new TH.Group();
    clG.position.set(Math.cos(a) * rad, by, Math.sin(a) * rad);
    for (let k = 0; k < 3; k++) {
      const br = 0.72 + rand() * 0.58;
      const bm = new TH.Mesh(new TH.DodecahedronGeometry(br, 1), shrubClusterMats[(c + k) % 3]);
      bm.position.set((rand() - 0.5) * 1.4, br * 0.50 + rand() * 0.35, (rand() - 0.5) * 1.2);
      bm.scale.set(1.25, 0.78 + rand() * 0.2, 1.1);
      clG.add(bm);
    }
    mtnGroup.add(clG);
  }
  // Low misty emerald-teal mountain silhouettes framing the golden horizon (never blocking sky!)
  const peakMats = [
    new TH.MeshStandardMaterial({ color: '#4c7c6e', roughness: 0.98 }),
    new TH.MeshStandardMaterial({ color: '#659086', roughness: 0.98 }),
  ];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rad = 56 + (i % 2) * 14;
    const mr = 14 + rand() * 10;
    const m = new TH.Mesh(new TH.SphereGeometry(mr, 14, 10), peakMats[i % 2]);
    m.scale.set(1.55 + rand() * 0.4, 0.34 + rand() * 0.16, 1.0);
    m.position.set(Math.cos(a) * rad, -0.8 + (i % 2) * 0.6, Math.sin(a) * rad);
    mtnGroup.add(m);
  }
  scene.add(mtnGroup);

  // Procedural Banana Plant (saging!)
  function createBananaPlant(sc = 1.0) {
    const g = new TH.Group();
    const trunkMat = new TH.MeshStandardMaterial({ color: '#6b8e3f', roughness: 0.82 });
    const leafMat = new TH.MeshStandardMaterial({ map: makeCornLeafTex(), color: '#74c648', roughness: 0.65, side: TH.DoubleSide });
    const tr = new TH.Mesh(new TH.CylinderGeometry(0.10, 0.16, 1.85, 8), trunkMat);
    tr.position.y = 0.92; tr.castShadow = true; g.add(tr);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + rand() * 0.3;
      const fg = buildArchBladeGeo(1.75, 0.38, 0.58, 0.55);
      const fr = new TH.Mesh(fg, leafMat);
      fr.position.set(0, 1.65 + (i % 2) * 0.14, 0); fr.rotation.y = a; fr.castShadow = true; g.add(fr);
    }
    g.scale.setScalar(sc); return g;
  }

  // Procedural Bamboo Clump (kawayan!)
  function createBambooClump(sc = 1.0) {
    const g = new TH.Group();
    const culmMat = new TH.MeshStandardMaterial({ color: '#789e46', roughness: 0.62 });
    const nodeMat = new TH.MeshStandardMaterial({ color: '#4d682a', roughness: 0.7 });
    const leafMat = new TH.MeshStandardMaterial({ color: '#3f8a32', roughness: 0.78, side: TH.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const ox = (rand() - 0.5) * 0.85, oz = (rand() - 0.5) * 0.85;
      const h = 4.2 + rand() * 2.2;
      const seg = new TH.Mesh(new TH.CylinderGeometry(0.045, 0.072, h, 7), culmMat);
      seg.position.set(ox, h * 0.5, oz);
      seg.rotation.set((rand() - 0.5) * 0.14, 0, (rand() - 0.5) * 0.18);
      seg.castShadow = true; g.add(seg);
      for (let y = 0.7; y < h; y += 0.65) {
        const ring = new TH.Mesh(new TH.TorusGeometry(0.068 - y * 0.004, 0.014, 5, 8), nodeMat);
        ring.rotation.x = Math.PI / 2; ring.position.set(ox, y, oz); g.add(ring);
      }
      // Wispy layered bamboo leaf blades (no chunky blob spheres!)
      for (let l = 0; l < 9; l++) {
        const ly = h - 0.15 - rand() * 1.45;
        const la = rand() * Math.PI * 2;
        const bLeaf = new TH.Mesh(new TH.PlaneGeometry(0.68, 0.18), leafMat);
        bLeaf.position.set(ox + Math.cos(la) * 0.28, ly, oz + Math.sin(la) * 0.28);
        bLeaf.rotation.set((rand() - 0.5) * 0.45, la, -0.35 + (rand() - 0.5) * 0.4);
        g.add(bLeaf);
      }
    }
    g.scale.setScalar(sc); return g;
  }

  // Procedural Flowering Tropical Shrub (gumamela bush!)
  function createShrub(flowerCol = '#e11d48', sc = 1.0) {
    const g = new TH.Group();
    const mats = [new TH.MeshStandardMaterial({ color: '#2d6e29', roughness: 0.88 }), new TH.MeshStandardMaterial({ color: '#3f8a34', roughness: 0.86 })];
    const flMat = new TH.MeshStandardMaterial({ color: flowerCol, emissive: flowerCol, emissiveIntensity: 0.14, roughness: 0.5 });
    for (let i = 0; i < 6; i++) {
      const r = 0.34 + rand() * 0.18;
      const b = new TH.Mesh(new TH.DodecahedronGeometry(r, 1), mats[i % 2]);
      b.position.set((rand() - 0.5) * 0.85, 0.28 + rand() * 0.28, (rand() - 0.5) * 0.65);
      b.scale.set(1.15, 0.85, 1.0); b.castShadow = true; b.receiveShadow = true; g.add(b);
    }
    for (let f = 0; f < 6; f++) {
      const fl = new TH.Mesh(new TH.SphereGeometry(0.065, 7, 7), flMat);
      fl.position.set((rand()-0.5)*0.88, 0.44 + rand()*0.32, (rand()-0.5)*0.65 + 0.12); g.add(fl);
    }
    g.scale.setScalar(sc); return g;
  }

  // Helper: V-FOLDED 3D ARCHED LEAF BLADE (catches sunlight realistically — maize & banana!)
  function buildArchBladeGeo(len = 1.15, maxW = 0.17, arch = 0.44, droop = 0.38) {
    const segs = 12; const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const z = u * len;
      const y = Math.sin(u * Math.PI * 0.86) * arch - u * u * droop;
      const w = maxW * Math.sin(Math.pow(u, 0.52) * Math.PI) * (1 - 0.10 * u) + 0.006;
      const vFold = w * 0.28; // real 3D V-crease along midrib!
      const wave = Math.sin(u * Math.PI * 3.2) * 0.020;
      positions.push(-w, y + vFold + wave, z,   0, y, z,   w, y + vFold - wave, z);
      uvs.push(0, u,  0.5, u,  1, u);
      if (i < segs) {
        const b = i * 3;
        indices.push(b, b+1, b+3,  b+1, b+4, b+3,  b+1, b+2, b+4,  b+2, b+5, b+4);
      }
    }
    const geo = new TH.BufferGeometry();
    geo.setAttribute('position', new TH.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices); geo.computeVertexNormals(); return geo;
  }

  // Mount banana grove, bamboo clumps, shrubs along fence (keep reverse-POV sightline clear!)
  [[-4.2, -3.6, 1.02], [5.4, -3.6, 1.10], [7.2, -4.4, 1.22], [-7.8, -3.2, 1.12]].forEach(([x, z, s]) => {
    const bp = createBananaPlant(s); bp.position.set(x, 0, z); bp.rotation.y = rand()*6; scene.add(bp);
  });
  [[4.5, -6.2, 1.0], [-5.2, -9.2, 1.15], [9.0, -7.8, 1.1], [-10.5, -6.8, 1.2]].forEach(([x, z, s]) => {
    const bc = createBambooClump(s); bc.position.set(x, 0, z); scene.add(bc);
  });
  [[-4.4, -2.2, '#e11d48', 1.0], [-1.8, -2.2, '#f59e0b', 0.95], [1.0, -2.2, '#ec4899', 0.9], [4.6, -2.15, '#e11d48', 1.05], [6.8, -2.3, '#facc15', 0.95], [-6.6, -2.3, '#f43f5e', 1.0]].forEach(([x, z, c, s]) => {
    const sh = createShrub(c, s); sh.position.set(x, 0, z); scene.add(sh);
  });

  // Backyard wooden bench + terracotta pots + galvanized watering can (regadera!)
  const bench = new TH.Group(); bench.position.set(-4.3, 0, 0.25); bench.rotation.y = 0.65;
  const darkWood = new TH.MeshStandardMaterial({ map: makeWoodTex('#5c3d22'), roughness: 0.85 });
  const bambooMat = new TH.MeshStandardMaterial({ map: makeWoodTex('#b5894b'), roughness: 0.78 });
  const seat = new TH.Mesh(new TH.BoxGeometry(1.4, 0.08, 0.44), bambooMat); seat.position.y = 0.48; seat.castShadow = true; bench.add(seat);
  for (const sx of [-0.55, 0.55]) {
    const lg = new TH.Mesh(new TH.BoxGeometry(0.10, 0.48, 0.36), darkWood); lg.position.set(sx, 0.24, 0); lg.castShadow = true; bench.add(lg);
  }
  scene.add(bench);
  // Terracotta pots (paso!)
  const terraMat = new TH.MeshStandardMaterial({ color: '#b4532a', roughness: 0.85 });
  [[-3.7, -1.65, 0.26], [-3.2, -1.8, 0.20], [3.35, 0.3, 0.24]].forEach(([x, z, r]) => {
    const pot = new TH.Mesh(new TH.CylinderGeometry(r, r*0.72, r*1.4, 12), terraMat);
    pot.position.set(x, r*0.7, z); pot.castShadow = true; scene.add(pot);
    const bush = new TH.Mesh(new TH.DodecahedronGeometry(r*0.95, 1), new TH.MeshStandardMaterial({ color: '#3b8c2e', roughness: 0.85 }));
    bush.position.set(x, r*1.65, z); bush.scale.set(1.15, 0.85, 1.15); scene.add(bush);
  });
  // Galvanized watering can (regadera!)
  const can = new TH.Group(); can.position.set(2.15, 0, 1.15); can.rotation.y = -0.7;
  const tinMat = new TH.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35, metalness: 0.65 });
  const cBody = new TH.Mesh(new TH.CylinderGeometry(0.17, 0.19, 0.34, 14), tinMat); cBody.position.y = 0.17; cBody.castShadow = true; can.add(cBody);
  const spout = new TH.Mesh(new TH.CylinderGeometry(0.025, 0.04, 0.38, 8), tinMat); spout.position.set(0.24, 0.24, 0); spout.rotation.z = -0.82; can.add(spout);
  const rose = new TH.Mesh(new TH.CylinderGeometry(0.055, 0.03, 0.06, 10), new TH.MeshStandardMaterial({ color: '#eab308', metalness: 0.5 })); rose.position.set(0.38, 0.36, 0); rose.rotation.z = -0.82; can.add(rose);
  const hdl = new TH.Mesh(new TH.TorusGeometry(0.15, 0.018, 6, 12, Math.PI), tinMat); hdl.position.set(0, 0.34, 0); can.add(hdl);
  scene.add(can);

  // ---------------- BAHAY KUBO ----------------
  const kubo = new TH.Group(); kubo.position.set(-6.2, 0, -5.8); kubo.rotation.y = 0.55;
  const sawaliMat = new TH.MeshStandardMaterial({ map: makeSawaliTex(), roughness: 0.88 });
  const thatchMat = new TH.MeshStandardMaterial({ map: makeThatchTex(), roughness: 0.96 });
  for (const sx of [-2.0, 2.0]) for (const sz of [-1.6, 1.6]) {
    const post = new TH.Mesh(new TH.CylinderGeometry(0.11, 0.13, 1.45, 8), darkWood); post.position.set(sx, 0.72, sz); post.castShadow = true; kubo.add(post);
  }
  const floorDeck = new TH.Mesh(new TH.BoxGeometry(4.6, 0.22, 3.8), bambooMat); floorDeck.position.set(0, 1.42, 0); floorDeck.castShadow = true; floorDeck.receiveShadow = true; kubo.add(floorDeck);
  const walls = new TH.Mesh(new TH.BoxGeometry(4.1, 2.35, 3.3), sawaliMat); walls.position.set(0, 2.68, 0); walls.castShadow = true; kubo.add(walls);
  const winVoid = new TH.Mesh(new TH.BoxGeometry(1.15, 0.95, 0.08), new TH.MeshStandardMaterial({ color: '#1b1612', roughness: 0.9 })); winVoid.position.set(-0.9, 2.85, 1.66); kubo.add(winVoid);
  const shutter = new TH.Mesh(new TH.BoxGeometry(1.22, 0.98, 0.06), bambooMat); shutter.position.set(-0.9, 3.38, 2.02); shutter.rotation.x = -0.82; kubo.add(shutter);
  const door = new TH.Mesh(new TH.BoxGeometry(0.92, 1.75, 0.08), darkWood); door.position.set(0.95, 2.42, 1.66); kubo.add(door);
  for (let i = 0; i < 4; i++) { const step = new TH.Mesh(new TH.BoxGeometry(1.05, 0.12, 0.28), bambooMat); step.position.set(0.95, 0.28 + i * 0.34, 2.65 - i * 0.26); kubo.add(step); }
  const roof = new TH.Mesh(new TH.ConeGeometry(4.15, 2.8, 4), thatchMat); roof.position.set(0, 5.15, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; kubo.add(roof);
  const ridge = new TH.Mesh(new TH.CylinderGeometry(0.14, 0.14, 1.8, 8), darkWood); ridge.position.set(0, 6.45, 0); ridge.rotation.z = Math.PI / 2; kubo.add(ridge);
  scene.add(kubo);

  // ---------------- BAMBOO FENCE ----------------
  const fenceGrp = new TH.Group();
  for (let x = -8.5; x <= 9.5; x += 1.6) {
    const fp = new TH.Mesh(new TH.CylinderGeometry(0.06, 0.07, 1.02, 7), bambooMat); fp.position.set(x, 0.51, -2.55); fp.castShadow = true; fenceGrp.add(fp);
  }
  for (const ry of [0.34, 0.74]) {
    const rail = new TH.Mesh(new TH.CylinderGeometry(0.042, 0.042, 18.5, 7), bambooMat); rail.rotation.z = Math.PI / 2; rail.position.set(0.5, ry, -2.55); rail.castShadow = true; fenceGrp.add(rail);
  }
  scene.add(fenceGrp);

  // ---------------- VERIFIED STUDIO TREES & ROOSTER ----------------
  function mountProp(fn, x, y, z, scale = 1, rotY = 0, shadow = true) {
    if (typeof fn !== 'function') return null;
    const g = fn(TH); g.position.set(x, y, z); g.scale.setScalar(scale); g.rotation.y = rotY;
    g.traverse((c) => { if (c.isMesh || c.isInstancedMesh) { c.userData.ndSkip = true; c.frustumCulled = false; c.castShadow = shadow; c.receiveShadow = shadow; } });
    scene.add(g); return g;
  }
  const PROPS = window.__PROPS__ || {};
  mountProp(PROPS.coconut_palm_classic,  5.6, 0, -5.8, 1.25, 0.6, true);
  mountProp(PROPS.coconut_palm_tall_lean,-9.2, 0, -9.5, 1.35, -0.4, false);
  mountProp(PROPS.coconut_palm_classic, -2.4, 0, -10.8, 1.18, 2.1, false);
  mountProp(PROPS.broadleaf_oak_tree,    9.8, 0, -8.5, 1.12, 0.9, false);
  mountProp(PROPS.orchard_apple_tree,   -9.8, 0, -1.2, 0.95, 1.2, false);
  mountProp(PROPS.orchard_fruit_tree,    1.8, 0, -12.0, 1.18, 0.5, false);
  mountProp(PROPS.toon_leafy_tree,       6.4, 0, -13.5, 1.22, 1.5, false);
  mountProp(PROPS.toon_tree_mayabong,   -6.0, 0, -13.0, 1.25, 0.8, false);
  mountProp(PROPS.toon_tree_malaki,    -0.8, 0, -16.2, 1.35, 2.2, false);
  mountProp(PROPS.toon_tree_payat,      12.4, 0, -11.5, 1.18, 0.4, false);
  mountProp(PROPS.coconut_palm_twin,    -8.4, 0, -6.5, 1.18, 1.7, false);
  const rooster = mountProp(PROPS.pinoy_tandang_manok, 3.85, 0, 1.45, 0.66, -0.95, true);

  // Lush curved multi-blade grass clumps (soft natural fan tufts — ZERO straight sticks or sharp triangles!)
  const makeGrassTuftTex = () => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d');
    const blades = [
      [128, 190, 48, 86, 18, 134, '#3d7422', '#7cb342'],
      [128, 190, 82, 58, 56, 36,  '#458126', '#8dc34c'],
      [128, 190, 114, 48, 108, 18,'#4e8e2c', '#9ccf58'],
      [128, 190, 146, 52, 158, 22,'#468427', '#8ec44d'],
      [128, 190, 178, 66, 206, 48,'#3f7824', '#7db642'],
      [128, 190, 208, 96, 240, 138,'#37691e', '#6ea439'],
      [128, 190, 96, 98, 72, 102, '#4a882a', '#95c954'],
      [128, 190, 160, 98, 188, 106,'#448026', '#8bc24b'],
    ];
    blades.forEach(([x0, y0, cx1, cy1, tx, ty, cBot, cTop], bi) => {
      const grad = g.createLinearGradient(x0, y0, tx, ty);
      grad.addColorStop(0, cBot); grad.addColorStop(1, cTop);
      const w = bi < 6 ? 11 : 9;
      const dx = (tx - x0), dy = (ty - y0), ln = Math.hypot(dx, dy) || 1;
      const nx = -dy / ln, ny = dx / ln;
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x0 - nx * w, y0 - ny * w);
      g.quadraticCurveTo(cx1 - nx * w * 0.55, cy1 - ny * w * 0.55, tx, ty);
      g.quadraticCurveTo(cx1 + nx * w * 0.55, cy1 + ny * w * 0.55, x0 + nx * w, y0 + ny * w);
      g.closePath(); g.fill();
    });
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  };
  const grassTuftMat = new TH.MeshStandardMaterial({ map: makeGrassTuftTex(), alphaTest: 0.42, side: TH.DoubleSide, roughness: 0.88 });
  const grassBladeGeo = new TH.PlaneGeometry(0.56, 0.36); grassBladeGeo.translate(0, 0.16, 0);
  const grassInst = new TH.InstancedMesh(grassBladeGeo, grassTuftMat, 360);
  grassInst.userData.ndSkip = true; grassInst.frustumCulled = false;
  const gd = new TH.Object3D();
  for (let i = 0; i < 360; i++) {
    let gx = (rand() - 0.5) * 22, gz = (rand() - 0.5) * 16 + 0.6;
    if (Math.hypot(gx / 2.85, gz / 2.30) < 1.04) { const ang = Math.atan2(gz, gx); gx = Math.cos(ang) * 3.05; gz = Math.sin(ang) * 2.48; }
    // Keep foreground camera paths & dirt walkway extra tidy
    const s = 0.62 + rand() * 0.72;
    gd.position.set(gx, 0, gz);
    gd.rotation.set(0, rand() * Math.PI, 0);
    gd.scale.set(s, s * (0.68 + rand() * 0.48), s);
    gd.updateMatrix(); grassInst.setMatrixAt(i, gd.matrix);
  }
  grassInst.instanceMatrix.needsUpdate = true; scene.add(grassInst);

  // ---------------- ORGANIC RAISED EARTH MOUND ----------------
  const plotGrp = new TH.Group(); scene.add(plotGrp);
  const moundSoilMat = new TH.MeshStandardMaterial({ map: makeRichMoundSoilTex(), color: '#8a623c', roughness: 0.98 });
  const moundGeo = new TH.SphereGeometry(2.28, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const posAttr = moundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let vx = posAttr.getX(i), vy = posAttr.getY(i), vz = posAttr.getZ(i);
    const r = Math.hypot(vx, vz), ang = Math.atan2(vz, vx);
    const bump = 0.065 * Math.sin(ang * 5 + 0.4) + 0.04 * Math.cos(ang * 9 - 0.7) + 0.03 * Math.sin(r * 4.5);
    vx *= 1.12 * (1 + bump * 0.75); vz *= 0.86 * (1 + bump * 0.75);
    vy = Math.pow(Math.max(0, vy / 2.28), 0.78) * 0.64;
    if (r < 0.85) vy -= (1 - r / 0.85) * 0.14;
    vy += 0.025 * Math.sin(vx * 3.8) * Math.cos(vz * 4.2);
    posAttr.setXYZ(i, vx, Math.max(-0.02, vy), vz);
  }
  moundGeo.computeVertexNormals();
  const moundMesh = new TH.Mesh(moundGeo, moundSoilMat); moundMesh.receiveShadow = true; moundMesh.castShadow = true; plotGrp.add(moundMesh);
  const digPit = new TH.Mesh(new TH.CircleGeometry(0.68, 18), new TH.MeshStandardMaterial({ color: '#2b190d', roughness: 0.99 }));
  digPit.rotation.x = -Math.PI / 2; digPit.position.set(0, 0.46, 0.06); plotGrp.add(digPit);

  const moundClodsGrp = new TH.Group(); plotGrp.add(moundClodsGrp);
  const clodMat = new TH.MeshStandardMaterial({ color: '#4d3019', roughness: 0.98 });
  const stoneMats = [new TH.MeshStandardMaterial({ color: '#78716c', roughness: 0.9 }), new TH.MeshStandardMaterial({ color: '#57534e', roughness: 0.92 }), new TH.MeshStandardMaterial({ color: '#6b705c', roughness: 0.94 })];
  for (let i = 0; i < 38; i++) {
    const a = (i / 38) * Math.PI * 2 + rand() * 0.2;
    const isStone = (i % 3 === 0);
    const rr = isStone ? 2.15 + rand() * 0.24 : 0.72 + rand() * 1.48;
    const cr = isStone ? 0.12 + rand() * 0.10 : 0.05 + rand() * 0.085;
    const cl = new TH.Mesh(new TH.DodecahedronGeometry(cr, isStone ? 1 : 0), isStone ? stoneMats[i % 3] : clodMat);
    cl.scale.set(1.1 + rand() * 0.45, isStone ? 0.58 : 0.52, 1.0 + rand() * 0.4);
    const px = Math.cos(a) * rr * 1.10, pz = Math.sin(a) * rr * 0.84;
    cl.position.set(px, isStone ? 0.06 : Math.max(0.08, (1 - rr / 2.25) * 0.54), pz);
    cl.rotation.set(rand() * 2, rand() * 3, rand() * 2); cl.castShadow = true; cl.receiveShadow = true;
    moundClodsGrp.add(cl);
  }

  // Burlap PATABA sack
  const sackGrp = new TH.Group(); sackGrp.position.set(2.58, 0, -0.35); sackGrp.rotation.y = -0.45;
  const sackMat = new TH.MeshStandardMaterial({ color: '#b08e5a', roughness: 0.94 });
  const sb = new TH.Mesh(new TH.CapsuleGeometry(0.28, 0.34, 8, 12), sackMat); sb.scale.set(1.05, 1.0, 0.78); sb.position.y = 0.36; sb.castShadow = true; sackGrp.add(sb);
  const sn = new TH.Mesh(new TH.CylinderGeometry(0.14, 0.24, 0.14, 10), sackMat); sn.position.y = 0.66; sackGrp.add(sn);
  const ti = new TH.Mesh(new TH.TorusGeometry(0.16, 0.025, 6, 12), darkWood); ti.rotation.x = Math.PI / 2; ti.position.y = 0.62; sackGrp.add(ti);
  scene.add(sackGrp);

  // Bare bamboo teepee stakes shown ONLY in Shot 06 (Sitaw needs bamboo!)
  const bambooStakesGrp = new TH.Group(); bambooStakesGrp.visible = false; plotGrp.add(bambooStakesGrp);
  for (const [bx, bz] of [[-0.9, -0.2], [0.0, 0.05], [0.9, -0.18]]) {
    const p = new TH.Mesh(new TH.CylinderGeometry(0.028, 0.036, 2.2, 6), bambooMat);
    p.position.set(bx, 1.4, bz); p.castShadow = true; bambooStakesGrp.add(p);
  }

  // ---------------- REAL 3D PROCEDURAL GARDEN SHOVEL (PROPORTIONAL 0.68× SCALE + 3D SOIL SCOOP!) ----------------
  const shovel3D = new TH.Group();
  shovel3D.visible = false;
  // Built along local +Y axis: y=0 (D-grip top) -> y=0.88 (shaft end) -> y=1.18 (spade tip!)
  const shaftWoodMat = new TH.MeshStandardMaterial({ map: makeWoodTex('#c2894a'), roughness: 0.68, metalness: 0.04 });
  const steelBladeMat = new TH.MeshStandardMaterial({ color: '#dbe4ee', roughness: 0.25, metalness: 0.72, side: TH.DoubleSide });
  const ironMat = new TH.MeshStandardMaterial({ color: '#475569', roughness: 0.42, metalness: 0.62 });

  // Proportional 3D wooden shaft
  const shShaft = new TH.Mesh(new TH.CylinderGeometry(0.020, 0.024, 0.90, 12), shaftWoodMat);
  shShaft.position.y = 0.45; shShaft.castShadow = true; shShaft.receiveShadow = true; shovel3D.add(shShaft);
  for (const ry of [0.22, 0.52]) {
    const gr = new TH.Mesh(new TH.TorusGeometry(0.025, 0.006, 6, 12), ironMat);
    gr.rotation.x = Math.PI / 2; gr.position.y = ry; shovel3D.add(gr);
  }
  // Cute 3D steel D-grip top handle
  const dLoop = new TH.Mesh(new TH.TorusGeometry(0.064, 0.014, 8, 16, Math.PI), ironMat);
  dLoop.rotation.z = Math.PI; dLoop.position.y = 0.01; dLoop.castShadow = true; shovel3D.add(dLoop);
  const dCross = new TH.Mesh(new TH.CylinderGeometry(0.015, 0.015, 0.13, 10), shaftWoodMat);
  dCross.rotation.z = Math.PI / 2; dCross.position.y = -0.055; dCross.castShadow = true; shovel3D.add(dCross);
  // Tapered iron socket ferrule
  const ferrule = new TH.Mesh(new TH.CylinderGeometry(0.026, 0.042, 0.16, 12), ironMat);
  ferrule.position.y = 0.90; ferrule.castShadow = true; shovel3D.add(ferrule);
  // Curved concave 3D steel spade blade (compact natural garden spade!)
  const bladeGeo = new TH.BoxGeometry(0.24, 0.30, 0.022, 8, 10, 1);
  const bPos = bladeGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    let bx = bPos.getX(i), by = bPos.getY(i), bz = bPos.getZ(i);
    const v = (by + 0.15) / 0.30;
    const widthScale = v < 0.60 ? 1.0 : Math.max(0.20, Math.cos(((v - 0.60) / 0.40) * Math.PI * 0.46));
    bx *= widthScale;
    const cup = Math.pow(bx / 0.12, 2) * 0.045 + Math.sin(v * Math.PI) * 0.022;
    bz -= cup;
    bPos.setXYZ(i, bx, by, bz);
  }
  bladeGeo.computeVertexNormals();
  const spadeMesh = new TH.Mesh(bladeGeo, steelBladeMat);
  spadeMesh.position.set(0, 1.08, -0.012);
  spadeMesh.castShadow = true; spadeMesh.receiveShadow = true;
  shovel3D.add(spadeMesh);
  const stepBar = new TH.Mesh(new TH.BoxGeometry(0.25, 0.025, 0.042), ironMat);
  stepBar.position.set(0, 0.94, 0.008); stepBar.castShadow = true; shovel3D.add(stepBar);

  // Compact bumpy 3D soil scoop resting inside the concave spade!
  const shovelDirtHeap = new TH.Group();
  shovelDirtHeap.position.set(0, 1.09, 0.058);
  shovelDirtHeap.visible = false;
  const heapColors = ['#693f1f', '#8c582b', '#b57e44', '#523117', '#cfa066'];
  [
    [0.0,   0.0,   0.01, 0.095, 1.25, 1.12, 0.80],
    [-0.06, -0.02, 0.03, 0.060, 1.1,  1.0,  0.9 ],
    [ 0.06, -0.01, 0.03, 0.058, 1.1,  0.95, 0.9 ],
    [ 0.01,  0.05, 0.05, 0.054, 1.0,  1.0,  0.8 ],
    [-0.03,  0.04, 0.07, 0.034, 1.0,  1.0,  1.0 ],
  ].forEach(([hx, hy, hz, hr, sx, sy, sz], i) => {
    const cl = new TH.Mesh(new TH.DodecahedronGeometry(hr, 1), new TH.MeshStandardMaterial({ color: heapColors[i % heapColors.length], roughness: 0.96 }));
    cl.position.set(hx, hy, hz); cl.scale.set(sx, sy, sz); cl.castShadow = true;
    shovelDirtHeap.add(cl);
  });
  shovel3D.add(shovelDirtHeap);

  const bladeTipObj = new TH.Object3D();
  bladeTipObj.position.set(0, 1.20, 0.06);
  shovel3D.add(bladeTipObj);
  const _tipWorld = new TH.Vector3();
  scene.add(shovel3D);

  // Flying digging dirt clods & dust puffs + seed drops (high-contrast warm brown!)
  const dirtParticles = [];
  for (let i = 0; i < 18; i++) {
    const dCol = ['#633b1c', '#825027', '#a8723d', '#4c2c14'][i % 4];
    const dp = new TH.Mesh(new TH.DodecahedronGeometry(0.048 + rand() * 0.042, 0), new TH.MeshStandardMaterial({ color: dCol, roughness: 0.96 }));
    dp.castShadow = true;
    dp.userData = { angle: (rand() - 0.5) * 1.4, rad: 0.75 + rand() * 0.95, spreadY: (rand() - 0.25) * 0.35, ph: (i / 18) * 0.32 };
    dp.visible = false; scene.add(dp); dirtParticles.push(dp);
  }
  const dustMat = new TH.MeshBasicMaterial({ color: '#d6be9c', transparent: true, opacity: 0.28 });
  const dustPuffs = [];
  for (let i = 0; i < 8; i++) {
    const puff = new TH.Mesh(new TH.SphereGeometry(0.14, 8, 8), dustMat); puff.userData = { a: (i / 8) * Math.PI * 2, ph: i * 0.125 }; puff.visible = false; scene.add(puff); dustPuffs.push(puff);
  }
  const seedDrops = [];
  for (let i = 0; i < 12; i++) {
    const col = i < 4 ? '#facc15' : i < 8 ? '#a855f7' : '#fef3c7';
    const sd = new TH.Mesh(new TH.SphereGeometry(0.052, 8, 8), new TH.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 }));
    sd.scale.set(1.25, 0.78, 0.95); sd.userData = { x: (rand() - 0.5) * 1.4, z: (rand() - 0.5) * 0.9, ph: (i % 4) * 0.25 }; sd.visible = false; scene.add(sd); seedDrops.push(sd);
  }

  // ---------------- LIVING AMBIENT WORLD (pollen motes, butterflies, distant birds!) ----------------
  const pollenTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,248,196,0.95)'); gr.addColorStop(0.5, 'rgba(255,224,130,0.45)'); gr.addColorStop(1, 'rgba(255,224,130,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  })();
  const pollenList = [];
  for (let i = 0; i < 36; i++) {
    const pm = new TH.Sprite(new TH.SpriteMaterial({ map: pollenTex, transparent: true, opacity: 0.52, depthWrite: false, blending: TH.AdditiveBlending }));
    const sc = 0.08 + rand() * 0.14; pm.scale.set(sc, sc, 1);
    pm.userData = { bx: (rand() - 0.5) * 11, by: 0.55 + rand() * 3.8, bz: (rand() - 0.5) * 9, sp: 0.35 + rand() * 0.65, ph: rand() * Math.PI * 2, rad: 0.35 + rand() * 0.55 };
    scene.add(pm); pollenList.push(pm);
  }
  const butterflyList = [];
  const bfCols = ['#fbbf24', '#fb923c', '#f472b6', '#fef08a', '#38bdf8', '#fde047'];
  for (let i = 0; i < 6; i++) {
    const bg = new TH.Group();
    const wm = new TH.MeshBasicMaterial({ color: bfCols[i % bfCols.length], side: TH.DoubleSide });
    const wl = new TH.Mesh(new TH.CircleGeometry(0.085, 6), wm); wl.position.x = -0.055; wl.scale.set(1.0, 1.35, 1);
    const wr = new TH.Mesh(new TH.CircleGeometry(0.085, 6), wm); wr.position.x =  0.055; wr.scale.set(1.0, 1.35, 1);
    bg.add(wl); bg.add(wr);
    bg.userData = { wl, wr, ang: rand() * Math.PI * 2, sp: 0.42 + rand() * 0.36, rad: 1.4 + rand() * 2.2, by: 0.95 + rand() * 1.4, ph: rand() * 10 };
    bg.visible = false; butterflyList.push(bg);
  }
  const birdList = [];
  const birdMat = new TH.MeshBasicMaterial({ color: '#2b3440', side: TH.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const br = new TH.Group();
    const bl = new TH.Mesh(new TH.PlaneGeometry(0.55, 0.14), birdMat); bl.position.set(-0.24, 0, 0); bl.rotation.y = 0.25;
    const bR = new TH.Mesh(new TH.PlaneGeometry(0.55, 0.14), birdMat); bR.position.set( 0.24, 0, 0); bR.rotation.y = -0.25;
    br.add(bl); br.add(bR);
    br.userData = { bl, bR, y0: 9.5 + rand() * 4.5, z0: -26 - rand() * 16, sp: 1.4 + rand() * 0.9, off: rand() * 40, ph: rand() * 6 };
    scene.add(br); birdList.push(br);
  }
  const soilRichCol = new TH.Color('#8a623c');
  const soilDryCol  = new TH.Color('#ab865b');
  const soilMoistCol = new TH.Color('#59371e');
  const _tmpCol = new TH.Color();

  // ---------------- SIMPLE GROUNDED GARDEN GUIDE RINGS (natural twine/chalk markers, ZERO magic glow!) ----------------
  const makeGuideRingTex = (strokeHex, dashCount = 28) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = strokeHex;
    g.lineWidth = 10;
    g.lineCap = 'round';
    const r = 240, step = (Math.PI * 2) / dashCount;
    for (let i = 0; i < dashCount; i++) {
      g.beginPath();
      g.arc(256, 256, r, i * step + 0.04, i * step + step * 0.62);
      g.stroke();
    }
    const tx = new TH.CanvasTexture(c);
    tx.needsUpdate = true;
    return tx;
  };
  const makeZoneRing = (outerR, colorHex, yPos = 0.50, dashCount = 28) => {
    const g = new TH.PlaneGeometry(outerR * 2, outerR * 2);
    g.rotateX(-Math.PI / 2);
    const m = new TH.MeshBasicMaterial({
      map: makeGuideRingTex(colorHex, dashCount),
      transparent: true,
      opacity: 0.0,
      side: TH.DoubleSide,
      depthWrite: false,
      depthTest: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const mesh = new TH.Mesh(g, m);
    mesh.position.y = yPos;
    mesh.scale.set(1.22, 1, 0.86);
    return mesh;
  };
  const ringMais     = makeZoneRing(0.68, '#e8d5a8', 0.54, 18); // simple straw/chalk guide
  const ringSitaw    = makeZoneRing(1.20, '#d7d2c6', 0.52, 26); // subtle off-white soil marker
  const ringKalabasa = makeZoneRing(1.76, '#c6d1b8', 0.49, 34); // soft sage twine guide
  const ringBurst    = makeZoneRing(0.95, '#e8d5a8', 0.51, 20); // disabled in anim (no magic ripple)
  const plantingRingsGrp = new TH.Group();
  plantingRingsGrp.add(ringMais, ringSitaw, ringKalabasa, ringBurst);
  scene.add(plantingRingsGrp);

  // ---------------- KNEE-HIGH CORN METER LEVEL (interactive wooden garden gauge for Shot 08!) ----------------
  const kneeMeterGrp = new TH.Group();
  kneeMeterGrp.position.set(-1.38, 0.46, 0.28);
  kneeMeterGrp.rotation.y = -0.38; // angled cleanly toward Shot 08 camera!
  kneeMeterGrp.visible = false;

  const METER_H = 1.48; // top of gauge board slightly above knee-high corn (~1.17m)
  const TARGET_Y = 1.17; // exact height of left corn cluster when cornG = 0.44

  // Wooden stake back post + base collar seated in soil mound
  const stakeMat = new TH.MeshStandardMaterial({ color: '#8b5e34', roughness: 0.85 });
  const stakePost = new TH.Mesh(new TH.BoxGeometry(0.10, METER_H + 0.14, 0.06), stakeMat);
  stakePost.position.set(-0.08, (METER_H + 0.14) * 0.5 - 0.06, -0.02);
  stakePost.castShadow = true;
  kneeMeterGrp.add(stakePost);
  const stakeBase = new TH.Mesh(new TH.CylinderGeometry(0.14, 0.17, 0.08, 12), new TH.MeshStandardMaterial({ color: '#6b4226', roughness: 0.92 }));
  stakeBase.position.set(-0.08, 0.02, -0.02);
  kneeMeterGrp.add(stakeBase);

  // Crisp printed ruler board face
  const mCan = document.createElement('canvas'); mCan.width = 256; mCan.height = 512;
  const mg = mCan.getContext('2d');
  mg.fillStyle = '#fffbeb';
  mg.strokeStyle = '#5c3d2e';
  mg.lineWidth = 10;
  mg.beginPath(); mg.roundRect(16, 12, 224, 488, 18); mg.fill(); mg.stroke();
  // Ticks from 0 cm to 60 cm (50 cm = TUHOD mark aligned to TARGET_Y)
  for (let i = 0; i <= 6; i++) {
    const cm = i * 10;
    const py = 468 - (cm / 60) * 410;
    const isKnee = (cm === 50);
    mg.strokeStyle = isKnee ? '#d97706' : '#57534e';
    mg.lineWidth = isKnee ? 9 : (i % 2 === 0 ? 5 : 3);
    mg.beginPath(); mg.moveTo(28, py); mg.lineTo(isKnee ? 116 : 82, py); mg.stroke();
    mg.fillStyle = isKnee ? '#b45309' : '#44403c';
    mg.font = isKnee ? '900 34px "Arial Black", sans-serif' : '700 26px Arial, sans-serif';
    mg.textAlign = 'left'; mg.textBaseline = 'middle';
    mg.fillText(cm + '', isKnee ? 124 : 92, py);
  }
  const rulerTex = new TH.CanvasTexture(mCan); rulerTex.needsUpdate = true;
  const rulerBoard = new TH.Mesh(
    new TH.PlaneGeometry(0.46, METER_H),
    new TH.MeshBasicMaterial({ map: rulerTex, side: TH.DoubleSide, transparent: true })
  );
  rulerBoard.position.set(0.14, METER_H * 0.5, 0.02);
  kneeMeterGrp.add(rulerBoard);

  // Small subtle "TUHOD · 50cm" tab flag aligned right at TARGET_Y
  const kneeFlagTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 76; const g = c.getContext('2d');
    g.fillStyle = '#f59e0b'; g.strokeStyle = '#78350f'; g.lineWidth = 6;
    g.beginPath(); g.roundRect(6, 6, 244, 64, 16); g.fill(); g.stroke();
    g.fillStyle = '#1c1917'; g.font = '900 30px "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('TUHOD · 50cm', 128, 39);
    const tx = new TH.CanvasTexture(c); tx.needsUpdate = true; return tx;
  })();
  const kneeFlag = new TH.Mesh(
    new TH.PlaneGeometry(0.56, 0.165),
    new TH.MeshBasicMaterial({ map: kneeFlagTex, side: TH.DoubleSide, transparent: true })
  );
  kneeFlag.position.set(0.60, TARGET_Y, 0.04);
  kneeMeterGrp.add(kneeFlag);

  // Animated sliding level bar + horizontal dotted reference line extending toward the corn stalk!
  const meterPointerGrp = new TH.Group();
  meterPointerGrp.position.set(0, 0.20, 0.05);
  const arrowGeo = new TH.ConeGeometry(0.068, 0.14, 3);
  arrowGeo.rotateZ(-Math.PI / 2);
  const arrowMat = new TH.MeshBasicMaterial({ color: '#ea580c' });
  const arrowMesh = new TH.Mesh(arrowGeo, arrowMat);
  arrowMesh.position.set(-0.02, 0, 0.02);
  meterPointerGrp.add(arrowMesh);
  const levelBar = new TH.Mesh(
    new TH.BoxGeometry(0.58, 0.026, 0.026),
    new TH.MeshBasicMaterial({ color: '#fbbf24' })
  );
  levelBar.position.set(0.32, 0, 0.01);
  meterPointerGrp.add(levelBar);
  kneeMeterGrp.add(meterPointerGrp);

  scene.add(kneeMeterGrp);

  // Nutrient-drain orbs (rising OUT of pale dry soil during solo corn Shot 05!)
  const drainOrbs = [];
  for (let i = 0; i < 14; i++) {
    const orb = new TH.Mesh(
      new TH.SphereGeometry(0.068, 8, 8),
      new TH.MeshBasicMaterial({ color: i % 2 === 0 ? '#f59e0b' : '#fb923c', transparent: true, opacity: 0.0, depthWrite: false })
    );
    orb.userData = { a: (i / 14) * Math.PI * 2, r: 0.42 + rand() * 0.95, ph: i / 14, sp: 0.45 + rand() * 0.25 };
    orb.visible = false; scene.add(orb); drainOrbs.push(orb);
  }
  // Heat-shimmer dust wisps rising off dry soil & weeds (Shot 07!)
  const heatWisps = [];
  for (let i = 0; i < 12; i++) {
    const wp = new TH.Sprite(new TH.SpriteMaterial({ map: pollenTex, color: '#ffe1a0', transparent: true, opacity: 0.0, depthWrite: false, blending: TH.AdditiveBlending }));
    wp.scale.set(0.36, 0.72, 1);
    wp.userData = { x: (rand() - 0.5) * 2.8, z: (rand() - 0.5) * 1.9, ph: rand(), sp: 0.52 + rand() * 0.35 };
    wp.visible = false; scene.add(wp); heatWisps.push(wp);
  }
  // Spiraling violet-lime climbing sparkles (Shot 11: sitaw climbing corn stalks!)
  const climbSparkles = [];
  for (let i = 0; i < 14; i++) {
    const spk = new TH.Sprite(new TH.SpriteMaterial({ map: pollenTex, color: i % 2 === 0 ? '#d8b4fe' : '#86efac', transparent: true, opacity: 0.0, depthWrite: false, blending: TH.AdditiveBlending }));
    spk.scale.set(0.24, 0.24, 1);
    spk.userData = { off: i / 14, stalkIdx: i % 3 };
    spk.visible = false; scene.add(spk); climbSparkles.push(spk);
  }

  // ---------------- BOTANICAL UNDERGROUND ROOT CUTAWAY (Shot 12!) ----------------
  function makeLabelSprite(text, bgCol, fgCol = '#ffffff', w = 240, h = 68) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = bgCol; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill();
    g.strokeStyle = '#12101a'; g.lineWidth = 6; g.stroke();
    g.fillStyle = fgCol; g.font = '900 32px "Arial Black", system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2);
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace;
    const sp = new TH.Sprite(new TH.SpriteMaterial({ map: tx, transparent: true }));
    sp.scale.set(w / 240, h / 240, 1); return sp;
  }
  const cutawayGrp = new TH.Group(); cutawayGrp.position.set(0, 0.22, 1.38); cutawayGrp.visible = false; plotGrp.add(cutawayGrp);
  function makeBotanicalRootTex() {
    const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d');
    const sg = g.createLinearGradient(0, 0, 0, 512);
    sg.addColorStop(0.0, '#633e22'); sg.addColorStop(0.28, '#4a2e18'); sg.addColorStop(0.68, '#362010'); sg.addColorStop(1.0, '#221308');
    g.fillStyle = sg; g.fillRect(0, 0, 768, 512);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = rand() > 0.5 ? 'rgba(138,96,58,0.34)' : 'rgba(18,9,4,0.46)';
      g.beginPath(); g.ellipse(rand()*768, rand()*512, 2+rand()*8, 2+rand()*5, rand()*3, 0, Math.PI*2); g.fill();
    }
    function drawBranch(x, y, ang, len, wid, depth, col) {
      if (depth <= 0 || len < 10) return;
      const nx = x + Math.sin(ang)*len, ny = y + Math.cos(ang)*len;
      const cx = (x + nx)*0.5 + (rand()-0.5)*len*0.35, cy = (y + ny)*0.5 + rand()*8;
      g.strokeStyle = col; g.lineWidth = wid; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, nx, ny); g.stroke();
      if (depth <= 3) {
        g.lineWidth = Math.max(1, wid * 0.45);
        for (let h = 0; h < 4; h++) {
          const t = 0.25 + h*0.2, hx = x+(nx-x)*t, hy = y+(ny-y)*t, sd = h%2===0?1:-1;
          g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx+sd*(8+rand()*14), hy+5+rand()*10); g.stroke();
        }
      }
      const splits = depth > 3 ? 3 : 2;
      for (let s = 0; s < splits; s++) drawBranch(nx, ny, ang+(s-(splits-1)*0.5)*(0.48+rand()*0.28), len*(0.64+rand()*0.18), Math.max(1.2, wid*0.62), depth-1, col);
    }
    for (let k = -2; k <= 2; k++) drawBranch(384+k*14, 10, k*0.22, 85+rand()*25, 7, 5, '#e8cfa0');
    for (let k = -1; k <= 1; k++) drawBranch(195+k*12, 10, k*0.30, 68+rand()*22, 6, 4, '#d9f99d');
    for (let k = -1; k <= 1; k++) drawBranch(570+k*12, 10, k*0.28, 68+rand()*22, 6, 4, '#d9f99d');
    for (let i = 0; i < 34; i++) {
      const side = i < 17 ? 195 : 570, nx = side+(rand()-0.5)*185, ny = 42+rand()*250;
      const gr = g.createRadialGradient(nx, ny, 2, nx, ny, 14);
      gr.addColorStop(0.0, '#e0f2fe'); gr.addColorStop(0.45, '#38bdf8'); gr.addColorStop(1.0, 'rgba(14,165,233,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(nx, ny, 14, 0, Math.PI*2); g.fill();
    }
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }
  const cutBack = new TH.Mesh(new TH.PlaneGeometry(4.4, 2.35), new TH.MeshStandardMaterial({ map: makeBotanicalRootTex(), roughness: 0.96 }));
  cutBack.position.set(0, -1.02, -0.02); cutawayGrp.add(cutBack);
  const earthSkirt = new TH.Mesh(new TH.PlaneGeometry(18, 6.5), new TH.MeshStandardMaterial({ color: '#1f1209', roughness: 0.98 }));
  earthSkirt.position.set(0, -3.2, -0.18); cutawayGrp.add(earthSkirt);
  const glassPane = new TH.Mesh(new TH.PlaneGeometry(4.42, 2.36), new TH.MeshPhysicalMaterial({ color: '#cceeff', transparent: true, opacity: 0.08, roughness: 0.1 }));
  glassPane.position.set(0, -1.02, 0.24); cutawayGrp.add(glassPane);
  const topLip = new TH.Mesh(new TH.BoxGeometry(4.55, 0.08, 0.30), new TH.MeshStandardMaterial({ color: '#3b2413', roughness: 0.95 }));
  topLip.position.set(0, 0.14, 0.12); cutawayGrp.add(topLip);
  const n2Mat = new TH.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#0ea5e9', emissiveIntensity: 1.5, roughness: 0.2 });
  const n2Orbs = [];
  for (let i = 0; i < 24; i++) {
    const orb = new TH.Mesh(new TH.SphereGeometry(0.052 + (i%3)*0.014, 10, 10), n2Mat);
    orb.userData = { fromX: i<12 ? -1.1+((i%4)-1.5)*0.22 : 1.1+((i%4)-1.5)*0.22, yStart: -0.95-(i%3)*0.38, ph: i*0.19 };
    cutawayGrp.add(orb); n2Orbs.push(orb);
  }
  const n2Badge = makeLabelSprite('N₂ PATABA', 'rgba(14,165,233,0.94)', '#ffffff', 240, 68); n2Badge.position.set(0, -1.62, 0.46); cutawayGrp.add(n2Badge);
  const sitawRootLbl = makeLabelSprite('SITAW (N₂)', 'rgba(34,197,94,0.94)', '#ffffff', 220, 60); sitawRootLbl.position.set(-0.60, -0.14, 0.46); sitawRootLbl.scale.set(0.64, 0.175, 1); cutawayGrp.add(sitawRootLbl);
  const cornRootLbl = makeLabelSprite('MAIS ROOTS', 'rgba(234,179,8,0.96)', '#1f1209', 230, 60); cornRootLbl.position.set(0.60, -0.14, 0.46); cornRootLbl.scale.set(0.64, 0.175, 1); cutawayGrp.add(cornRootLbl);

  // ---------------- ULTRA-DETAILED PROCEDURAL 3D THREE SISTERS CROPS ----------------
  const cornLeafMat = new TH.MeshStandardMaterial({ map: makeCornLeafTex(), roughness: 0.68, side: TH.DoubleSide });
  const cornStalkMat = new TH.MeshStandardMaterial({ color: '#4d9c32', roughness: 0.72 });
  const cornNodeMat = new TH.MeshStandardMaterial({ color: '#7cc246', roughness: 0.65 });
  const cobMat = new TH.MeshStandardMaterial({ map: makeCornCobTex(), roughness: 0.48 });
  const huskMat = new TH.MeshStandardMaterial({ color: '#58a836', roughness: 0.74, side: TH.DoubleSide });
  const silkMat = new TH.MeshStandardMaterial({ color: '#c49052', roughness: 0.9 });
  const sitawMat = new TH.MeshStandardMaterial({ color: '#1b6e2f', roughness: 0.70 });
  const beanLeafMat = new TH.MeshStandardMaterial({ map: makeBeanLeafTex(), alphaTest: 0.40, transparent: true, side: TH.DoubleSide, roughness: 0.72 });
  const squashLeafMat = new TH.MeshStandardMaterial({ map: makeSquashLeafTex(), alphaTest: 0.32, transparent: true, side: TH.DoubleSide, roughness: 0.72 });
  const flowerPurple = new TH.MeshStandardMaterial({ color: '#c084fc', roughness: 0.58 });
  const flowerYellow = new TH.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.18, roughness: 0.5, side: TH.DoubleSide });
  const squashOrangeMat = new TH.MeshStandardMaterial({ map: makeKalabasaRindTex('#e06d14', '#f59e0b'), roughness: 0.55 });
  const squashGreenMat = new TH.MeshStandardMaterial({ map: makeKalabasaRindTex('#2b4b32', '#64855c'), roughness: 0.58 });
  const podMat = new TH.MeshStandardMaterial({ color: '#3ec464', roughness: 0.54 });

  // Deeply ribbed procedural kalabasa geometry (Photos 3 & 8!)
  function buildRibbedSquashGeo(radius = 0.28, ribs = 11) {
    const geo = new TH.SphereGeometry(radius, 30, 18);
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      const a = Math.atan2(z, x);
      const rib = 1.0 + 0.16 * Math.abs(Math.cos(a * ribs * 0.5));
      x *= rib * 1.18; z *= rib * 1.18; y *= 0.68;
      pa.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals(); return geo;
  }

  // Cupped curved 3D squash leaf geometry (ZERO flat planes!)
  function buildCuppedLeafGeo(sz = 0.78) {
    const geo = new TH.PlaneGeometry(sz, sz, 6, 6);
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), y = pa.getY(i), r = Math.hypot(x, y) / (sz * 0.5);
      // Gentle umbrella cup + ruffled wave edge!
      const z = (r * r) * 0.08 + Math.sin(Math.atan2(y, x) * 5) * r * 0.04;
      pa.setZ(i, z);
    }
    geo.computeVertexNormals(); return geo;
  }
  const sharedCornBlade = buildArchBladeGeo(1.18, 0.17, 0.48, 0.40);
  const sharedCupLeaf = buildCuppedLeafGeo(0.84);

  const cornPositions = [[-0.92, -0.22, 2.65], [0.02, 0.05, 3.05], [0.92, -0.18, 2.72]];
  const cornGrpList = [], sitawGrpList = [], cobList = [], podList = [];
  cornPositions.forEach(([cx, cz, hMax], idx) => {
    const cg = new TH.Group(); cg.position.set(cx, 0.46, cz);
    // Tight cluster of 3 stalks per mound spot (real dense Three Sisters look!)
    for (let sc = 0; sc < 3; sc++) {
      const ox = sc === 0 ? 0 : (sc === 1 ? 0.18 : -0.17);
      const oz = sc === 0 ? 0 : (sc === 1 ? 0.13 : -0.10);
      const sh = sc === 0 ? hMax : hMax * (sc === 1 ? 0.84 : 0.78);
      const stalk = new TH.Mesh(new TH.CylinderGeometry(0.036, 0.072, sh, 10), cornStalkMat);
      stalk.position.set(ox, sh * 0.5, oz); stalk.rotation.z = sc === 0 ? (idx - 1) * -0.05 : (sc === 1 ? 0.07 : -0.08);
      stalk.castShadow = true; cg.add(stalk);
      // Bamboo-like node rings along stalk!
      for (let ny = 0.25; ny < sh - 0.15; ny += 0.36) {
        const ring = new TH.Mesh(new TH.TorusGeometry(0.064 - (ny/sh)*0.024, 0.014, 5, 10), cornNodeMat);
        ring.rotation.x = Math.PI / 2; ring.position.set(ox, ny, oz); cg.add(ring);
      }
      // Broad V-folded arching corn leaves!
      const nL = sc === 0 ? 12 : 8;
      for (let li = 0; li < nL; li++) {
        const ly = 0.26 + (li / nL) * (sh - 0.36);
        const ang = li * 2.25 + idx * 1.4 + sc * 2.0;
        const leaf = new TH.Mesh(sharedCornBlade, cornLeafMat);
        leaf.position.set(ox, ly, oz); leaf.rotation.y = ang;
        const scl = lerp(0.92, 0.56, li / nL) * (sc === 0 ? 1.06 : 0.88);
        leaf.scale.set(scl, scl, scl * 1.08); leaf.castShadow = true; cg.add(leaf);
      }
      // Detailed branching golden tassel panicle!
      const tasselMat = new TH.MeshStandardMaterial({ color: '#eab308', roughness: 0.82 });
      for (let ti = 0; ti < 7; ti++) {
        const ta = (ti / 7) * Math.PI * 2 + idx * 0.4;
        const tc = new TH.CatmullRomCurve3([
          new TH.Vector3(ox, sh - 0.04, oz),
          new TH.Vector3(ox + Math.cos(ta)*0.11, sh + 0.24, oz + Math.sin(ta)*0.11),
          new TH.Vector3(ox + Math.cos(ta)*0.28, sh + 0.14, oz + Math.sin(ta)*0.28),
        ]);
        cg.add(new TH.Mesh(new TH.TubeGeometry(tc, 6, 0.016, 5, false), tasselMat));
      }
      const cPlume = new TH.Mesh(new TH.CylinderGeometry(0.011, 0.022, 0.42, 6), tasselMat); cPlume.position.set(ox, sh + 0.19, oz); cg.add(cPlume);
    }
    // Realistic peeled-open golden kernel cobs + flared husks + wispy corn silk!
    for (let ci = 0; ci < 2; ci++) {
      const ang = ci * 2.5 + idx * 1.1;
      const cobGrp = new TH.Group();
      cobGrp.position.set(Math.cos(ang)*0.14, hMax*(0.42 + ci*0.16), Math.sin(ang)*0.14);
      cobGrp.rotation.set(0.36 * Math.sin(ang), 0, -0.36 * Math.cos(ang));
      const cob = new TH.Mesh(new TH.CapsuleGeometry(0.078, 0.28, 6, 12), cobMat); cob.castShadow = true; cobGrp.add(cob);
      for (const hk of [-1, 1, 0]) {
        const hl = new TH.Mesh(new TH.PlaneGeometry(0.12, 0.32), huskMat);
        hl.position.set(hk*0.072, -0.06, hk===0?0.075:0.03);
        hl.rotation.set(hk===0?0.42:0.15, hk*0.42, hk*0.28); cobGrp.add(hl);
      }
      for (let sk = 0; sk < 5; sk++) {
        const sCurve = new TH.CatmullRomCurve3([new TH.Vector3(0, 0.18, 0), new TH.Vector3((sk-2)*0.022, 0.26, 0.03), new TH.Vector3((sk-2)*0.04, 0.24, 0.07)]);
        cobGrp.add(new TH.Mesh(new TH.TubeGeometry(sCurve, 4, 0.005, 4, false), silkMat));
      }
      cg.add(cobGrp); cobList.push(cobGrp);
    }
    plotGrp.add(cg); cornGrpList.push(cg);

    // Lush spiraling Sitaw vine + 3D bean leaf triplets + curtain of LONG hanging pods!
    const sg = new TH.Group(); sg.position.set(cx, 0.46, cz);
    const pts = [];
    for (let p = 0; p <= 36; p++) {
      const u = p / 36, a = u * Math.PI * 5.2 + idx * 1.4;
      pts.push(new TH.Vector3(Math.cos(a)*0.165, u*(hMax-0.38), Math.sin(a)*0.165));
    }
    sg.add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts), 52, 0.022, 6, false), sitawMat));
    for (let bl = 0; bl < 18; bl++) {
      const u = 0.10 + bl * 0.048, a = u * Math.PI * 5.2 + idx * 1.4;
      const lc = new TH.Mesh(new TH.PlaneGeometry(0.46, 0.46), beanLeafMat);
      lc.position.set(Math.cos(a)*0.24, u*(hMax-0.38), Math.sin(a)*0.24);
      lc.rotation.set(-0.35 + (rand()-0.5)*0.4, a + 0.8, (rand()-0.5)*0.35); sg.add(lc);
    }
    for (let bi = 0; bi < 8; bi++) {
      const u = 0.22 + bi * 0.085, a = u * Math.PI * 5.2 + idx * 1.4;
      const bx = Math.cos(a)*0.20, by = u*(hMax-0.38), bz = Math.sin(a)*0.20;
      const fl = new TH.Mesh(new TH.SphereGeometry(0.036, 7, 7), flowerPurple); fl.position.set(bx, by, bz); sg.add(fl);
      // Pair of long curved hanging sitaw pods!
      for (const pOff of [-0.025, 0.025]) {
        const pc = new TH.CatmullRomCurve3([new TH.Vector3(bx+pOff, by, bz), new TH.Vector3(bx+pOff*2, by-0.42, bz+0.04), new TH.Vector3(bx+pOff*1.4, by-0.84, bz+0.01)]);
        const pod = new TH.Mesh(new TH.TubeGeometry(pc, 7, 0.015, 5, false), podMat); pod.castShadow = true; sg.add(pod); podList.push(pod);
      }
    }
    plotGrp.add(sg); sitawGrpList.push(sg);
  });

  // LUSH KALABASA BLANKET (cupped scalloped veined leaves + ruffled trumpet blossoms + BOTH green & orange ribbed kalabasa!)
  const kalabasaGrp = new TH.Group(); kalabasaGrp.position.set(0, 0.48, 0); plotGrp.add(kalabasaGrp);
  const kLeafList = [], squashList = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2 + (i % 3) * 0.18;
    const rad = 0.58 + (i % 4) * 0.34;
    const lx = Math.cos(a)*rad*1.25, lz = Math.sin(a)*rad*0.88;
    const moundDrop = -Math.pow(rad / 2.0, 2) * 0.36;
    const lf = new TH.Mesh(sharedCupLeaf, squashLeafMat);
    const sz = 0.85 + (i % 3) * 0.22;
    lf.scale.setScalar(sz);
    lf.position.set(lx, 0.12 + moundDrop + (i%3)*0.05, lz);
    lf.rotation.set(-Math.PI*0.5 + Math.sin(a)*0.22, rand()*Math.PI*2, Math.cos(a)*0.18);
    lf.castShadow = true; lf.receiveShadow = true; kalabasaGrp.add(lf); kLeafList.push(lf);
    if (i % 6 === 0) {
      // Ruffled 5-petal yellow trumpet blossom raised on a gentle green stem!
      const flG = new TH.Group(); flG.position.set(lx, 0.22 + moundDrop, lz);
      const stm = new TH.Mesh(new TH.CylinderGeometry(0.014, 0.018, 0.22, 5), cornStalkMat); stm.position.y = -0.10; flG.add(stm);
      for (let p = 0; p < 5; p++) {
        const pa = (p/5)*Math.PI*2;
        const pet = new TH.Mesh(new TH.ConeGeometry(0.072, 0.16, 6), flowerYellow);
        pet.position.set(Math.cos(pa)*0.06, 0.04, Math.sin(pa)*0.06);
        pet.rotation.set(Math.sin(pa)*0.85, 0, -Math.cos(pa)*0.85); flG.add(pet);
      }
      kalabasaGrp.add(flG);
    }
  }
  // Ribbed BOTH dark-green AND warm-orange Filipino kalabasa nestled naturally on the mound!
  const qSpecs = [[-1.38, 0.78, 0.29, false], [1.28, 0.74, 0.32, true], [-0.18, 1.08, 0.28, false], [1.18, -0.82, 0.27, true], [-1.32, -0.70, 0.26, true]];
  for (const [qx, qz, qr, isGreen] of qSpecs) {
    const q = new TH.Group();
    const rN = Math.hypot(qx/2.2, qz/1.7);
    q.position.set(qx, 0.08 - rN*0.20 + qr*0.48, qz);
    const body = new TH.Mesh(buildRibbedSquashGeo(qr, 11), isGreen ? squashGreenMat : squashOrangeMat);
    body.castShadow = true; body.receiveShadow = true; q.add(body);
    const sc = new TH.CatmullRomCurve3([new TH.Vector3(0, qr*0.62, 0), new TH.Vector3(0.04, qr*0.86, 0.02), new TH.Vector3(0.11, qr*0.95, 0.05)]);
    q.add(new TH.Mesh(new TH.TubeGeometry(sc, 6, 0.032, 6, false), new TH.MeshStandardMaterial({ color: '#3f6212' })));
    kalabasaGrp.add(q); squashList.push(q);
  }

  // ---------------- BOUNTIFUL HARVEST DISPLAY (PHOTO 3 INSPIRED — Shots 15 & 16!!) ----------------
  const harvestDisplay = new TH.Group();
  harvestDisplay.position.set(0.0, 0.02, 2.05);
  harvestDisplay.visible = false;
  scene.add(harvestDisplay);
  // Woven bamboo banig mat!
  const matMesh = new TH.Mesh(new TH.BoxGeometry(3.4, 0.035, 1.55), new TH.MeshStandardMaterial({ map: makeBanigTex(), roughness: 0.9 }));
  matMesh.receiveShadow = true; harvestDisplay.add(matMesh);
  // Palengke crate on right edge
  if (typeof PROPS.pinoy_palengke_crate === 'function') {
    const cr = PROPS.pinoy_palengke_crate(TH); cr.position.set(1.38, 0.02, -0.35); cr.scale.setScalar(0.68); cr.rotation.y = -0.35; harvestDisplay.add(cr);
  }
  // Pile of ribbed orange & dark-green Filipino kalabasa (center-left!)
  [[-0.85, 0.0, 0.24, false], [-0.42, 0.22, 0.22, true], [-0.62, -0.25, 0.21, true], [-0.15, -0.10, 0.25, false], [0.22, 0.16, 0.20, true]].forEach(([hx, hz, hr, grn]) => {
    const hb = new TH.Mesh(buildRibbedSquashGeo(hr, 10), grn ? squashGreenMat : squashOrangeMat);
    hb.position.set(hx, hr*0.70, hz); hb.castShadow = true; harvestDisplay.add(hb);
  });
  // Rows of yellow & dark-green gourds / squash (Photo 3 foreground!)
  const yelGourd = new TH.MeshStandardMaterial({ color: '#facc15', roughness: 0.45 });
  const grnGourd = new TH.MeshStandardMaterial({ color: '#1f5e35', roughness: 0.48 });
  for (let i = 0; i < 6; i++) {
    const gc = new TH.Mesh(new TH.CapsuleGeometry(0.068, 0.46, 6, 10), i%2===0 ? grnGourd : yelGourd);
    gc.position.set(-1.35 + i*0.26, 0.09, 0.46); gc.rotation.set(Math.PI*0.5, 0, 0.25 + (i%2)*0.1); gc.castShadow = true; harvestDisplay.add(gc);
  }
  // Thick bundle of crisp long green sitaw pods!
  for (let i = 0; i < 14; i++) {
    const pd = new TH.Mesh(new TH.CylinderGeometry(0.016, 0.014, 0.92, 6), podMat);
    pd.position.set(0.68 + (i%5)*0.045, 0.06 + Math.floor(i/5)*0.032, 0.15 + (rand()-0.5)*0.08);
    pd.rotation.z = Math.PI*0.5; pd.rotation.y = -0.22; harvestDisplay.add(pd);
  }
  // Freshly peeled golden corn cobs on the mat!
  for (let i = 0; i < 5; i++) {
    const cc = new TH.Mesh(new TH.CapsuleGeometry(0.072, 0.30, 6, 10), cobMat);
    cc.position.set(0.45 + i*0.16, 0.09, -0.35 + (i%2)*0.14); cc.rotation.set(Math.PI*0.5, 0, 0.55 - i*0.15); cc.castShadow = true; harvestDisplay.add(cc);
  }

  // ---------------- STANDING 3D WOODEN SIGNPOST: "THREE SISTERS" (Shot 16 Finale!) ----------------
  function makeThreeSistersSignTex() {
    const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d');
    // Warm aged wooden plank backdrop + subtle grain streaks
    const bg = g.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0.0, '#f3dfb6'); bg.addColorStop(0.55, '#e8ca94'); bg.addColorStop(1.0, '#d6b072');
    g.fillStyle = bg; g.fillRect(0, 0, 768, 512);
    for (let y = 0; y < 512; y += 8) {
      g.fillStyle = rand() > 0.5 ? 'rgba(139,92,42,0.08)' : 'rgba(255,248,225,0.14)';
      g.fillRect(0, y, 768, 3);
    }
    // Carved dark timber frame border + corner iron rivets
    g.strokeStyle = '#5c3818'; g.lineWidth = 24; g.strokeRect(12, 12, 744, 488);
    g.strokeStyle = '#8b5e34'; g.lineWidth = 6; g.strokeRect(32, 32, 704, 448);
    g.fillStyle = '#3b2410';
    for (const [rx, ry] of [[48,48],[720,48],[48,464],[720,464]]) { g.beginPath(); g.arc(rx, ry, 10, 0, Math.PI*2); g.fill(); }

    // Hand-painted illustration of THE THREE SISTERS (Mais + Sitaw + Kalabasa on soil mound!)
    g.save(); g.translate(384, 212);
    // Soft sky halo behind drawing
    const halo = g.createRadialGradient(0, -10, 15, 0, -10, 195);
    halo.addColorStop(0, 'rgba(186,230,253,0.75)'); halo.addColorStop(1, 'rgba(243,223,182,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(0, -10, 195, 0, Math.PI*2); g.fill();
    // Soil mound base
    g.fillStyle = '#6b4222'; g.strokeStyle = '#341e0d'; g.lineWidth = 6;
    g.beginPath(); g.ellipse(0, 74, 210, 44, 0, Math.PI, Math.PI*2); g.fill(); g.stroke();
    // 3 tall Mais stalks + arching leaves + golden cobs + tassel!
    for (const [ox, h] of [[-78, 178], [0, 212], [78, 178]]) {
      g.strokeStyle = '#2d6a24'; g.lineWidth = 14; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ox, 62); g.lineTo(ox, 62 - h); g.stroke();
      g.strokeStyle = '#53a634'; g.lineWidth = 8;
      for (let li = 0; li < 4; li++) {
        const ly = 34 - li * 38;
        const dir = li % 2 === 0 ? -1 : 1;
        g.beginPath(); g.moveTo(ox, ly); g.quadraticCurveTo(ox + dir*42, ly - 18, ox + dir*56, ly + 12); g.stroke();
      }
      // Golden tassel
      g.strokeStyle = '#d97706'; g.lineWidth = 5;
      for (const tx of [-12, 0, 12]) { g.beginPath(); g.moveTo(ox, 62 - h); g.lineTo(ox + tx, 40 - h); g.stroke(); }
      // Golden corn cob!
      g.fillStyle = '#facc15'; g.strokeStyle = '#92400e'; g.lineWidth = 4;
      g.beginPath(); g.ellipse(ox + 16, -24, 13, 24, 0.35, 0, Math.PI*2); g.fill(); g.stroke();
    }
    // Spiraling Sitaw vine + purple blossoms + green hanging pods!
    g.strokeStyle = '#15803d'; g.lineWidth = 6;
    g.beginPath();
    for (let k = 0; k <= 28; k++) {
      const yy = 54 - k * 5.2, xx = Math.sin(k * 0.85) * 26;
      if (k === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
    }
    g.stroke();
    g.fillStyle = '#a855f7'; g.strokeStyle = '#4c1d95'; g.lineWidth = 3;
    for (const [fx, fy] of [[-28,-42],[28,-74],[-24,-10],[68,-38],[-66,-50]]) { g.beginPath(); g.arc(fx, fy, 8, 0, Math.PI*2); g.fill(); g.stroke(); }
    g.strokeStyle = '#4ade80'; g.lineWidth = 6;
    for (const [px, py] of [[-32,-20],[32,-52],[-82,-22],[92,-16]]) { g.beginPath(); g.moveTo(px, py); g.lineTo(px, py+34); g.stroke(); }
    // Sprawling Kalabasa scalloped leaves + ribbed orange & green pumpkins!
    g.fillStyle = '#2e7d2b'; g.strokeStyle = '#143813'; g.lineWidth = 4;
    for (const [lx, ly, rx] of [[-128,46,42],[-58,42,38],[10,44,40],[78,42,38],[132,48,40]]) {
      g.beginPath(); g.ellipse(lx, ly, rx, 20, 0, 0, Math.PI*2); g.fill(); g.stroke();
    }
    // Ribbed orange & green kalabasa!
    for (const [qx, qy, qr, col, strk] of [[-95,56,30,'#e67518','#7c2d12'], [92,56,30,'#2e5938','#122917'], [0,60,26,'#f59e0b','#7c2d12']]) {
      g.fillStyle = col; g.strokeStyle = strk; g.lineWidth = 5;
      g.beginPath(); g.ellipse(qx, qy, qr*1.25, qr*0.86, 0, 0, Math.PI*2); g.fill(); g.stroke();
      g.strokeStyle = strk; g.lineWidth = 3;
      g.beginPath(); g.moveTo(qx, qy - qr*0.82); g.lineTo(qx, qy + qr*0.82); g.stroke();
    }
    g.restore();

    // Bold carved title banner: "THREE SISTERS"
    g.fillStyle = '#4a2a12'; g.strokeStyle = '#fef08a'; g.lineWidth = 6;
    g.beginPath(); g.roundRect(68, 314, 632, 128, 22); g.fill(); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 62px "Arial Black", Georgia, serif';
    g.fillStyle = '#ffe03b'; g.strokeStyle = '#1b1108'; g.lineWidth = 8;
    g.strokeText('THREE SISTERS', 384, 366);
    g.fillText('THREE SISTERS', 384, 366);
    g.font = '800 26px system-ui, sans-serif';
    g.fillStyle = '#fef3c7';
    g.fillText('MAIS  •  SITAW  •  KALABASA', 384, 418);

    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  }

  const signGrp = new TH.Group();
  signGrp.position.set(0.55, 0, 1.55);
  signGrp.rotation.y = -0.14;
  signGrp.visible = false;
  // Twin sturdy wooden posts firmly grounded in soil
  for (const sx of [-0.92, 0.92]) {
    const post = new TH.Mesh(new TH.CylinderGeometry(0.085, 0.105, 2.38, 8), darkWood);
    post.position.set(sx, 1.19, 0); post.castShadow = true; post.receiveShadow = true; signGrp.add(post);
  }
  // Wooden signboard plank backing + illustrated front & back!
  const signBack = new TH.Mesh(new TH.BoxGeometry(2.38, 1.62, 0.14), darkWood);
  signBack.position.set(0, 1.98, 0); signBack.castShadow = true; signBack.receiveShadow = true; signGrp.add(signBack);
  const signFaceMat = new TH.MeshStandardMaterial({ map: makeThreeSistersSignTex(), roughness: 0.72 });
  const signFront = new TH.Mesh(new TH.PlaneGeometry(2.22, 1.48), signFaceMat);
  signFront.position.set(0, 1.98, 0.075); signGrp.add(signFront);
  const signRear = new TH.Mesh(new TH.PlaneGeometry(2.22, 1.48), signFaceMat);
  signRear.position.set(0, 1.98, -0.075); signRear.rotation.y = Math.PI; signGrp.add(signRear);
  // Rustic pitched wooden shingle cap roof over the signboard!
  const capL = new TH.Mesh(new TH.BoxGeometry(2.68, 0.08, 0.56), thatchMat);
  capL.position.set(0, 2.90, 0.18); capL.rotation.x = 0.42; capL.castShadow = true; signGrp.add(capL);
  const capR = new TH.Mesh(new TH.BoxGeometry(2.68, 0.08, 0.56), thatchMat);
  capR.position.set(0, 2.90, -0.18); capR.rotation.x = -0.42; capR.castShadow = true; signGrp.add(capR);
  scene.add(signGrp);

  // Fine, delicate, thin grassy weeds ("maliliit na maninipis na damo" — NO chunky paddle rosettes!)
  const makeThinWeedTex = (baseHex, tipHex) => {
    const c = document.createElement('canvas'); c.width = 160; c.height = 160; const g = c.getContext('2d');
    g.clearRect(0, 0, 160, 160);
    const blades = [
      { bx: 80, tx: 20, ty: 44, cx: 48, cy: 96, w: 6 },
      { bx: 78, tx: 42, ty: 24, cx: 60, cy: 86, w: 5.5 },
      { bx: 80, tx: 66, ty: 12, cx: 74, cy: 76, w: 5.5 },
      { bx: 82, tx: 90, ty: 16, cx: 86, cy: 78, w: 5.5 },
      { bx: 82, tx: 118, ty: 28, cx: 98, cy: 88, w: 5.5 },
      { bx: 80, tx: 142, ty: 52, cx: 112, cy: 100, w: 6 },
      { bx: 76, tx: 54, ty: 58, cx: 64, cy: 112, w: 4.5 },
      { bx: 84, tx: 108, ty: 60, cx: 96, cy: 114, w: 4.5 },
    ];
    blades.forEach(b => {
      const gr = g.createLinearGradient(b.bx, 156, b.tx, b.ty);
      gr.addColorStop(0.0, baseHex);
      gr.addColorStop(1.0, tipHex);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(b.bx - b.w * 0.65, 158);
      g.quadraticCurveTo(b.cx - b.w * 0.35, b.cy, b.tx, b.ty);
      g.quadraticCurveTo(b.cx + b.w * 0.35, b.cy, b.bx + b.w * 0.65, 158);
      g.closePath();
      g.fill();
    });
    const tx = new TH.CanvasTexture(c); tx.colorSpace = TH.SRGBColorSpace; return tx;
  };
  const weedGrp = new TH.Group(); plotGrp.add(weedGrp);
  const thinWeedMatA = new TH.MeshStandardMaterial({ map: makeThinWeedTex('#3f6b24', '#8fb846'), alphaTest: 0.35, side: TH.DoubleSide, roughness: 0.88 });
  const thinWeedMatB = new TH.MeshStandardMaterial({ map: makeThinWeedTex('#4d7328', '#b7c954'), alphaTest: 0.35, side: TH.DoubleSide, roughness: 0.90 });
  const thinWeedGeo = new TH.PlaneGeometry(0.28, 0.24, 1, 2);
  thinWeedGeo.translate(0, 0.10, 0);
  for (let i = 0; i < 46; i++) {
    const a = rand() * Math.PI * 2, r = 0.42 + rand() * 1.32;
    const wx = Math.cos(a) * r * 1.15, wz = Math.sin(a) * r * 0.82;
    const rN = Math.hypot(wx / 2.25, wz / 1.72);
    const wy = Math.max(0.07, 0.54 - rN * rN * 0.36);
    const clump = new TH.Group();
    clump.position.set(wx, wy, wz);
    const mat = (i % 3 === 0) ? thinWeedMatB : thinWeedMatA;
    const sc = 0.62 + rand() * 0.55;
    const w1 = new TH.Mesh(thinWeedGeo, mat);
    w1.rotation.y = rand() * Math.PI;
    w1.scale.set(sc, sc * (0.78 + rand() * 0.48), sc);
    clump.add(w1);
    const w2 = new TH.Mesh(thinWeedGeo, mat);
    w2.rotation.y = w1.rotation.y + Math.PI * 0.48;
    w2.scale.set(sc * 0.92, sc * (0.72 + rand() * 0.44), sc * 0.92);
    clump.add(w2);
    weedGrp.add(clump);
  }
  const pestList = []; const pestMat = new TH.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.3, metalness: 0.3 });
  for (let i = 0; i < 6; i++) {
    const bug = new TH.Group();
    const bb = new TH.Mesh(new TH.SphereGeometry(0.082, 10, 8), pestMat); bb.scale.set(1, 0.7, 1.38); bug.add(bb);
    const hd = new TH.Mesh(new TH.SphereGeometry(0.048, 8, 8), new TH.MeshStandardMaterial({ color: '#111827' })); hd.position.set(0, 0.01, 0.11); bug.add(hd);
    bug.userData = { angle: i*1.05, speed: 1.0 + i*0.14 }; scene.add(bug); pestList.push(bug);
  }

  // ---------------- SOFT RADIAL CONTACT SHADOW TEXTURE (REAL GROUNDING!) ----------------
  function makeSoftShadowTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62);
    gr.addColorStop(0.0, 'rgba(18,12,8,0.62)');
    gr.addColorStop(0.48, 'rgba(20,14,9,0.34)');
    gr.addColorStop(0.80, 'rgba(20,14,9,0.08)');
    gr.addColorStop(1.0, 'rgba(20,14,9,0.0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new TH.CanvasTexture(c);
  }
  const softShadowTex = makeSoftShadowTex();

  // ---------------- 2.5D STUDIO.HTML CHARACTER ACTORS (PROPORTIONAL BODIES + 2-ARM POSE HOOK!) ----------------
  function createStudioActor(charId, heightM = 2.08) {
    const c = document.getElementById('normandy-c');
    const actorCanvas = document.createElement('canvas'); actorCanvas.width = 860; actorCanvas.height = 980;
    const actx = actorCanvas.getContext('2d');
    const tex = new TH.CanvasTexture(actorCanvas); tex.colorSpace = TH.SRGBColorSpace; tex.minFilter = TH.LinearFilter;
    const aspect = actorCanvas.width / actorCanvas.height;
    const geo = new TH.PlaneGeometry(heightM * aspect, heightM); geo.translate(0, heightM * 0.5, 0);
    const mat = new TH.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: TH.DoubleSide });
    const mesh = new TH.Mesh(geo, mat); mesh.castShadow = false;
    // Soft feathered elliptical ground shadow pinned squarely beneath both boot soles!
    const sh = new TH.Mesh(
      new TH.PlaneGeometry(1.18, 0.72),
      new TH.MeshBasicMaterial({ map: softShadowTex, transparent: true, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2; sh.position.set(-0.06, 0.018, -0.02);
    const grp = new TH.Group(); grp.add(sh); grp.add(mesh); scene.add(grp);
    return {
      charId, grp, mesh, sh, canvas: actorCanvas, ctx: actx, tex, src: c,
      update(tSec, opts, tintHex = '#fff8ec') {
        const st = window.__NORM_STATE__;
        st.character = charId; st.bodyBuild = 'payat'; st.legStyle = 'normal'; st.legScale = 1.0;
        st.showGloves = false; st.anim = true; st.rim = true;
        st.pose = opts.pose || 'front'; st.expr = opts.expr || 'smirk';
        st.turnDeg = opts.turnDeg || 0; st.flip = !!opts.flip;
        st.autoTalk = !!opts.talk; st.talkSpeed = opts.talkSpd || 1.35;
        st.handGesture = opts.gesture || 'none'; st.heldProp = opts.prop || 'none';
        st.handSide = opts.hside || 'right'; st.headPitch = opts.pitch || 0;
        st.eyeLookY = opts.eyeY || 0; st.extraLean = opts.lean || 0;
        window.__ARM_POSE__ = opts.arm || '';
        if (window.__NORM_STATE__) window.__NORM_STATE__.lockWalkDir = opts.lockWalkDir || '';
        window.__HAND_ANCHORS__ = {};
        window.__THREE_BG_ACTIVE__ = true; window.__CUR_T__ = tSec;
        if (typeof window.__NORM_RENDER__ === 'function') window.__NORM_RENDER__(tSec * 1000);
        const footY = typeof window.__NORM_FOOT_Y__ === 'number' ? window.__NORM_FOOT_Y__ : 840;
        const srcTop = Math.max(20, footY - 700);
        const srcH = Math.max(400, footY - srcTop + 6);
        actx.clearRect(0, 0, actorCanvas.width, actorCanvas.height);
        // Bottom-flush draw aligns boot soles EXACTLY onto y = 0.00m (zero hover/floating!)
        actx.drawImage(c, 40, srcTop, 920, srcH, 0, 0, actorCanvas.width, actorCanvas.height);
        tex.needsUpdate = true; mat.color.set(tintHex);
        grp.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
        mesh.scale.set(opts.sx || 1.0, opts.sy || 1.0, 1);
        mesh.rotation.y = Math.atan2(camera.position.x - grp.position.x, camera.position.z - grp.position.z);
        return { srcTop, srcH, meshW: heightM * aspect, meshH: heightM, hands: window.__HAND_ANCHORS__ };
      }
    };
  }
  const lorna = createStudioActor('aling_lorna_custom', 2.12);
  const karyo = createStudioActor('farm_pilo', 2.18);

  // ---------------- ANIMATED VINTAGE PARCHMENT PLAN OVERLAY ----------------
  function drawParchmentPlan(t, u, mode) {
    const pop = mode === 'peek' ? easeBack(clamp((t - 13.0) / 0.55)) : 1.0;
    const fadeOut = mode === 'full' ? (1 - smooth(clamp((t - 22.8) / 0.55))) : 1.0;
    const alpha = pop * fadeOut; if (alpha < 0.02) return;
    octx.save(); octx.scale(SCALE, SCALE); octx.globalAlpha = clamp(alpha);
    const w = mode === 'full' ? 880 : 580, h = mode === 'full' ? 1140 : 320;
    const cx = 540, cy = mode === 'full' ? 880 : 1360;
    octx.translate(cx, cy);
    octx.scale(mode === 'peek' ? (0.4 + 0.6*pop) : easeBack(clamp((t - 16.05)/0.45)), mode === 'peek' ? (0.4 + 0.6*pop) : 1.0);
    octx.fillStyle = 'rgba(18, 12, 6, 0.48)'; octx.beginPath(); octx.roundRect(-w/2+12, -h/2+18, w, h, 18); octx.fill();
    const pg = octx.createLinearGradient(-w/2, -h/2, w/2, h/2);
    pg.addColorStop(0.0, '#f7ebd0'); pg.addColorStop(0.5, '#eedcb3'); pg.addColorStop(1.0, '#e2c991');
    octx.fillStyle = pg; octx.beginPath(); octx.roundRect(-w/2, -h/2, w, h, 16); octx.fill();
    octx.strokeStyle = '#5c3c1e'; octx.lineWidth = 7; octx.stroke();
    octx.strokeStyle = '#7c532c'; octx.lineWidth = 2.5; octx.beginPath(); octx.roundRect(-w/2+18, -h/2+18, w-36, h-36, 10); octx.stroke();
    for (const sy of [-h/2-4, h/2-14]) {
      octx.fillStyle = '#c9a367'; octx.strokeStyle = '#4a2e16'; octx.lineWidth = 4;
      octx.beginPath(); octx.roundRect(-w/2-18, sy, w+36, 22, 11); octx.fill(); octx.stroke();
    }
    octx.fillStyle = '#3b2410'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
    if (mode === 'peek') {
      octx.font = '900 32px Georgia, serif'; octx.fillText('PLANO NI ALING LORNA', 0, -h/2+54);
      octx.font = '700 17px Georgia, serif'; octx.fillStyle = '#7c4d21'; octx.fillText('— THE THREE SISTERS METHOD —', 0, -h/2+86);
      octx.strokeStyle = '#6d4724'; octx.lineWidth = 2.5; octx.beginPath(); octx.moveTo(-w/2+40, -h/2+108); octx.lineTo(w/2-40, -h/2+108); octx.stroke();
    } else {
      octx.font = '900 44px Georgia, serif'; octx.fillText('PLANO NI ALING LORNA', 0, -h/2+78);
      octx.font = '700 24px Georgia, serif'; octx.fillStyle = '#7c4d21'; octx.fillText('— THE THREE SISTERS METHOD —', 0, -h/2+120);
      octx.strokeStyle = '#6d4724'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(-w/2+52, -h/2+148); octx.lineTo(w/2-52, -h/2+148); octx.stroke();
    }
    function drawMiniIcon(x, y, idx) {
      octx.save(); octx.translate(x, y);
      octx.fillStyle = '#6d4323'; octx.strokeStyle = '#3a200e'; octx.lineWidth = 4;
      octx.beginPath(); octx.ellipse(0, 58, 128, 42, 0, Math.PI, Math.PI*2); octx.fill(); octx.stroke();
      if (idx === 0) {
        octx.strokeStyle = '#5c3c1e'; octx.lineWidth = 10; octx.beginPath(); octx.moveTo(-55, -52); octx.lineTo(14, 34); octx.stroke();
        octx.fillStyle = '#94a3b8'; octx.strokeStyle = '#1f2937'; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(2, 24, 36, 42, 8); octx.fill(); octx.stroke();
      } else if (idx === 1) {
        octx.strokeStyle = '#2d6a24'; octx.lineWidth = 10;
        for (const ox of [-26, 0, 26]) {
          octx.beginPath(); octx.moveTo(ox, 42); octx.lineTo(ox*1.15, -56); octx.stroke();
          octx.strokeStyle = '#4c9e32'; octx.lineWidth = 6;
          octx.beginPath(); octx.moveTo(ox, -10); octx.quadraticCurveTo(ox-34, -22, ox-44, 6); octx.stroke();
          octx.beginPath(); octx.moveTo(ox, -28); octx.quadraticCurveTo(ox+34, -38, ox+44, -8); octx.stroke();
          octx.strokeStyle = '#2d6a24'; octx.lineWidth = 10;
        }
        octx.fillStyle = '#eab308'; octx.beginPath(); octx.ellipse(0, -64, 14, 18, 0, 0, Math.PI*2); octx.fill();
      } else if (idx === 2) {
        octx.strokeStyle = '#2d6a24'; octx.lineWidth = 10; octx.beginPath(); octx.moveTo(0, 42); octx.lineTo(0, -56); octx.stroke();
        octx.strokeStyle = '#15803d'; octx.lineWidth = 5; octx.beginPath();
        for (let k = 0; k <= 24; k++) { const yy = 40 - k*3.8, xx = Math.sin(k*0.9)*20; if (k===0) octx.moveTo(xx, yy); else octx.lineTo(xx, yy); }
        octx.stroke(); octx.fillStyle = '#a855f7';
        for (const [bx, by] of [[-22,-20],[22,-36],[-18,8]]) { octx.beginPath(); octx.arc(bx, by, 7, 0, Math.PI*2); octx.fill(); }
      } else {
        octx.fillStyle = '#2f8528'; octx.strokeStyle = '#163d14'; octx.lineWidth = 3;
        for (const lx of [-68, -28, 28, 68]) { octx.beginPath(); octx.ellipse(lx, 30, 34, 18, 0, 0, Math.PI*2); octx.fill(); octx.stroke(); }
        octx.fillStyle = '#ea580c'; octx.strokeStyle = '#7c2d12'; octx.beginPath(); octx.ellipse(0, 32, 34, 24, 0, 0, Math.PI*2); octx.fill(); octx.stroke();
        octx.fillStyle = '#facc15'; octx.beginPath(); octx.arc(-50, 14, 11, 0, Math.PI*2); octx.fill();
      }
      octx.restore();
    }
    if (mode === 'peek') {
      for (let i = 0; i < 4; i++) {
        const px = -205 + i*136, sc = easeBack(clamp((t - (13.3 + i*0.25))/0.35));
        octx.save(); octx.translate(px, 38); octx.scale(sc*0.40, sc*0.40); drawMiniIcon(0, 0, i); octx.restore();
        octx.fillStyle = '#3b2410'; octx.font = '800 17px system-ui'; octx.fillText(['1. HUKAY', '2. MAIS', '3. SITAW', '4. KALABASA'][i], px, 114);
      }
    } else {
      [['1. HUKAY NG LUPA','Gumawa ng bilog na punso',16.2],['2. MAIS SA GITNA','Natural na poste / balag',17.5],['3. SITAW SA PAANAN','Humihigop ng Nitrogen (N₂)',18.8],['4. KALABASA SA GILID','Kumot laban sa damo & init',20.1]].forEach(([title, desc, tIn], i) => {
        const gx = (i%2===0) ? -210 : 210, gy = (Math.floor(i/2)===0) ? -185 : 225, sc = easeBack(clamp((t-tIn)/0.42));
        if (sc > 0.01) {
          octx.save(); octx.translate(gx, gy); octx.scale(sc, sc);
          octx.fillStyle = 'rgba(255,248,225,0.68)'; octx.strokeStyle = '#8b6339'; octx.lineWidth = 3;
          octx.beginPath(); octx.roundRect(-182, -162, 364, 336, 14); octx.fill(); octx.stroke();
          drawMiniIcon(0, -18, i);
          octx.fillStyle = '#3b2410'; octx.font = '900 28px Georgia, serif'; octx.fillText(title, 0, 102);
          octx.fillStyle = '#6b4321'; octx.font = '700 21px system-ui'; octx.fillText(desc, 0, 138); octx.restore();
        }
      });
      if (t > 20.2) for (const [sx, txt, rot, ti] of [[-210,'✕ KEMIKAL',-0.14,20.2],[210,'✕ BALAG',0.12,21.0]]) {
        const stp = easeBack(clamp((t-ti)/0.28));
        if (stp > 0.01) {
          octx.save(); octx.translate(sx, h/2-82); octx.rotate(rot); octx.scale(stp, stp);
          octx.fillStyle = 'rgba(220,38,38,0.14)'; octx.strokeStyle = '#b91c1c'; octx.lineWidth = 6;
          octx.beginPath(); octx.roundRect(-145, -36, 290, 72, 10); octx.fill(); octx.stroke();
          octx.fillStyle = '#b91c1c'; octx.font = '900 34px "Arial Black", sans-serif'; octx.fillText(txt, 0, 2); octx.restore();
        }
      }
    }
    octx.restore();
  }

  // ---------------- COMIC FX (CLEAN — NO floating HA! text covering faces/hats!) ----------------
  function drawComicFX(t, shot, u) {
    octx.save(); octx.scale(SCALE, SCALE);
    if (shot.id === 2) {
      const pop = easeBack(clamp((u - 0.15)/0.28)), bob = Math.sin(t*6)*8;
      octx.save(); octx.translate(455, 515+bob); octx.scale(pop, pop);
      octx.fillStyle = 'rgba(250,204,21,0.28)'; octx.beginPath(); octx.arc(0, 0, 74, 0, Math.PI*2); octx.fill();
      octx.fillStyle = '#fde047'; octx.strokeStyle = '#1f1712'; octx.lineWidth = 6;
      octx.beginPath(); octx.arc(0, -10, 42, Math.PI*0.78, Math.PI*2.22); octx.lineTo(20, 36); octx.lineTo(-20, 36); octx.closePath(); octx.fill(); octx.stroke();
      octx.fillStyle = '#94a3b8'; octx.fillRect(-16, 36, 32, 16); octx.strokeRect(-16, 36, 32, 16);
      octx.strokeStyle = '#fef08a'; octx.lineWidth = 6;
      for (let i = 0; i < 6; i++) { const a = -Math.PI + (i/5)*Math.PI; octx.beginPath(); octx.moveTo(Math.cos(a)*58, -10+Math.sin(a)*58); octx.lineTo(Math.cos(a)*82, -10+Math.sin(a)*82); octx.stroke(); }
      octx.restore();
    }
    if (shot.id === 16) {
      // Project Karyo's real 3D head onto the 1080x1920 overlay so ???, sweat drop & motion arcs track his hat!
      const kHead = new TH.Vector3(karyo.grp.position.x, karyo.grp.position.y + 2.05, karyo.grp.position.z).project(camera);
      const hx = (kHead.x * 0.5 + 0.5) * 1080;
      const hy = (-kHead.y * 0.5 + 0.5) * 1920;
      [[hx-110, hy-95, -0.22, 0.02], [hx+5, hy-165, 0.0, 0.14], [hx+120, hy-85, 0.24, 0.26]].forEach(([qx,qy,rot,delay]) => {
        const p = easeBack(clamp((u-delay)/0.28)); if (p < 0.02) return;
        octx.save(); octx.translate(qx, qy + Math.sin(t*7+delay*10)*12); octx.rotate(rot); octx.scale(p, p);
        octx.font = '900 92px "Arial Black", Impact, sans-serif'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        octx.lineWidth = 12; octx.strokeStyle = '#12101a'; octx.strokeText('?', 0, 0); octx.fillStyle = '#ffe03b'; octx.fillText('?', 0, 0); octx.restore();
      });
      if (u > 0.25) {
        const dropY = hy + 25 + ((t*55)%38);
        octx.fillStyle = '#38bdf8'; octx.strokeStyle = '#12101a'; octx.lineWidth = 5;
        octx.beginPath(); octx.moveTo(hx+118, dropY-22); octx.quadraticCurveTo(hx+142, dropY+14, hx+118, dropY+22); octx.quadraticCurveTo(hx+94, dropY+14, hx+118, dropY-22); octx.fill(); octx.stroke();
      }
      if (u > 0.36) {
        octx.strokeStyle = '#fff9db'; octx.lineWidth = 7; octx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { octx.beginPath(); octx.arc(hx + 128 + Math.sin(t*22)*7, hy + 55 + k*16, 22, -0.8, 0.45); octx.stroke(); }
      }
    }
    // Clean continuous 3D camera flow — ZERO white flash cuts!
    octx.restore();
  }

  // ---------------- HUD, SAFE CALLOUT BADGES & SUBTITLES ----------------
  function parseSubSegments(html) {
    const out = []; const re = /<span class="hi">(.*?)<\/span>/g; let last = 0, m;
    while ((m = re.exec(html)) !== null) { if (m.index > last) out.push({ text: html.slice(last, m.index), hi: false }); out.push({ text: m[1], hi: true }); last = re.lastIndex; }
    if (last < html.length) out.push({ text: html.slice(last), hi: false }); return out;
  }
  function drawOverlay(tSec, shot, u) {
    octx.save(); octx.scale(SCALE, SCALE);
    // Clean cinematic frame — NO top labels or problem callout pills!

    const active = SUBS.find(s => tSec >= s[0] && tSec < s[1]);
    if (active) {
      const subAge = tSec - active[0], subPop = subAge < 0.14 ? (0.86 + easeBack(subAge/0.14)*0.14) : 1.0;
      const segs = parseSubSegments(active[2]); const words = [];
      for (const sg of segs) for (const w of sg.text.split(/(\s+)/)) if (w) words.push({ text: w, hi: sg.hi });
      octx.font = '800 37px "Arial Black", Impact, sans-serif';
      octx.textBaseline = 'middle'; octx.textAlign = 'left'; octx.lineJoin = 'round'; octx.miterLimit = 2;
      const maxW = 880, lh = 48, lines = [[]]; let lineW = 0;
      for (const wd of words) {
        const ww = octx.measureText(wd.text).width;
        if (lineW + ww > maxW && wd.text.trim() !== '' && lines[lines.length-1].length > 0) { lines.push([wd]); lineW = ww; }
        else { lines[lines.length-1].push(wd); lineW += ww; }
      }
      const centerY = 1585 + lines.length * lh / 2;
      octx.save(); octx.translate(540, centerY); octx.scale(subPop, subPop); octx.translate(-540, -centerY);
      lines.forEach((ln, li) => {
        const lw = ln.reduce((a, w) => a + octx.measureText(w.text).width, 0);
        let cx = 540 - lw/2; const cy = 1585 + li*lh + lh/2;
        octx.strokeStyle = '#12101a'; octx.lineWidth = 10; octx.shadowColor = 'rgba(0,0,0,0.72)'; octx.shadowBlur = 12; octx.shadowOffsetY = 4;
        for (const w of ln) { octx.strokeText(w.text, cx, cy); cx += octx.measureText(w.text).width; }
        octx.shadowColor = 'transparent'; cx = 540 - lw/2;
        for (const w of ln) { octx.fillStyle = w.hi ? '#ffe03b' : '#ffffff'; octx.fillText(w.text, cx, cy); cx += octx.measureText(w.text).width; }
      });
      octx.restore();
    }
    octx.restore();
  }

  // ---------------- MAIN FRAME RENDER FUNCTION ----------------
  function renderAtFrame(frameIdx) {
    const f = clamp(Math.round(frameIdx), 0, TOTAL_FRAMES), t = f / FPS; window.__ANIM_T__ = t;
    const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
    const u = clamp((t - shot.t0) / Math.max(0.01, shot.t1 - shot.t0));
    const amp = ENV_DATA.env[Math.min(ENV_DATA.env.length - 1, Math.floor(t * (ENV_DATA.fps || 30)))] || 0;
    const speaking = amp > 0.12, tintHex = applySkyMood(t);

    const shake = (shot.id === 1 && u < 0.35) ? Math.sin(t * 58) * 0.045 * (1 - u / 0.35) : 0;
    const swayX = Math.sin(t * 1.45) * 0.038 + shake, swayY = Math.cos(t * 1.15) * 0.022 + shake * 0.6;

    // ---------------- SMOOTH CONTINUOUS CROP, SOIL & CUTAWAY MORPHING (ZERO POPS!) ----------------
    const env = (t0, t1, fade = 0.55) => smooth((t - t0) / fade) * (1 - smooth((t - (t1 - fade)) / fade));
    const cornSolo  = smooth((t - 23.53) / 0.65) * (0.28 + 0.62 * smooth((t - 23.53) / 4.8)) * (1 - smooth((t - 28.45) / 0.85));
    const cornMain  = smooth((t - 37.63) / 0.65) * (t < 48.60 ? lerp(0.12, 0.44, smooth((t - 37.63) / 4.5)) : lerp(0.44, 1.0, smooth((t - 48.60) / 6.2)));
    const cornG = Math.max(cornSolo, cornMain);

    const sitawSolo = smooth((t - 28.93) / 0.65) * (0.42 + 0.40 * smooth((t - 28.93) / 3.4)) * (1 - smooth((t - 32.62) / 0.55));
    const sitawMain = smooth((t - 42.73) / 0.70) * (t < 48.60 ? smooth((t - 42.73) / 4.8) * 0.36 : lerp(0.36, 1.0, smooth((t - 48.60) / 9.2)));
    const sitawG = Math.max(sitawSolo, sitawMain);

    const kalSolo = smooth((t - 32.90) / 0.65) * (0.45 + 0.32 * smooth((t - 32.90) / 4.0)) * (1 - smooth((t - 37.35) / 0.55));
    const kalMain = smooth((t - 44.50) / 0.85) * (t < 48.60 ? smooth((t - 44.50) / 3.8) * 0.48 : lerp(0.48, 0.98, smooth((t - 48.60) / 6.0)));
    const kalG = Math.max(kalSolo, kalMain);

    const weedProb  = smooth((t - 32.90) / 0.70) * (0.35 + 0.85 * smooth((t - 33.4) / 3.5)) * (1 - smooth((t - 37.35) / 0.55));
    const weedDef   = smooth((t - 75.80) / 0.55) * 0.85 * (1 - smooth((t - 77.4) / 4.2));
    const weedG = Math.max(weedProb, weedDef, (t >= 70.3 && t < 75.8 ? 0.06 : 0));

    const harvestG = t < 83.6 ? 0 : smooth((t - 83.6) / 6.4);

    // Bamboo stakes rise smoothly out of the soil & sink cleanly back down
    const stakeP = env(28.75, 33.15, 0.55);
    bambooStakesGrp.visible = stakeP > 0.01;
    if (bambooStakesGrp.visible) bambooStakesGrp.position.y = lerp(-2.75, 0, stakeP);

    // Foreground soil mound gently sinks underground during the Botanical Root Cutaway (Shot 11)!
    const cutP = env(60.35, 70.55, 0.68);
    const showCutaway = cutP > 0.02;
    moundMesh.visible = cutP < 0.97;
    moundClodsGrp.visible = cutP < 0.95;
    digPit.visible = cutP < 0.92;
    const moundDrop = lerp(0, -1.65, cutP);
    moundMesh.position.y = moundDrop;
    moundClodsGrp.position.y = moundDrop;
    digPit.position.y = moundDrop;

    // Harvest banig display removed per user request — the bountiful crops growing right on the plot shine cleanly!
    harvestDisplay.visible = false;

    // Standing wooden "THREE SISTERS" signpost pops out smoothly on cue (t >= 93.4s)!
    const showSign = t >= 93.3;
    signGrp.visible = showSign;
    if (showSign) {
      const sp = easeBack(clamp((t - 93.3) / 0.60));
      signGrp.scale.set(sp, sp, sp);
      signGrp.position.y = lerp(-0.85, 0, clamp((t - 93.3) / 0.48));
    }

    const breeze = Math.sin(t * 2.1) * 0.036;
    cornGrpList.forEach((c, idx) => { c.visible = cornG > 0.01; c.scale.set(0.58 + cornG*0.42, Math.max(0.05, cornG), 0.58 + cornG*0.42); c.rotation.z = breeze*(1+idx*0.12); });
    sitawGrpList.forEach((s, idx) => { s.visible = sitawG > 0.01; s.scale.set(1, Math.max(0.05, sitawG), 1); s.rotation.z = breeze*(1+idx*0.12); });
    cobList.forEach(cb => cb.scale.setScalar(0.22 + harvestG * 0.88));
    podList.forEach(pd => pd.scale.setScalar(0.25 + harvestG * 0.85));
    kalabasaGrp.visible = kalG > 0.01;
    kLeafList.forEach((lf, i) => { lf.scale.setScalar(Math.max(0.01, kalG * (0.90 + 0.10*Math.sin(t*2.4+i)))); });
    squashList.forEach(sq => sq.scale.setScalar(Math.max(0.01, (harvestG > 0.01 ? harvestG : 0.01) * 1.08)));
    grassInst.visible = !showCutaway;
    weedGrp.visible = !showCutaway && weedG > 0.02; weedGrp.scale.set(1, Math.max(0.01, weedG), 1);

    // Smooth soil moisture tint (rich loam -> dry pale -> dark cool moist!)
    const dryBlend = Math.max(env(23.5, 29.1, 0.7), env(32.9, 37.8, 0.7));
    const moistBlend = smooth((t - 70.0) / 1.4);
    _tmpCol.copy(soilRichCol).lerp(soilDryCol, dryBlend).lerp(soilMoistCol, moistBlend * (1 - dryBlend));
    moundSoilMat.color.copy(_tmpCol);

    // Animate living ambient world (pollen motes, butterflies, distant soaring birds!)
    pollenList.forEach(pm => {
      const d = pm.userData;
      pm.position.set(d.bx + Math.sin(t * d.sp + d.ph) * d.rad, d.by + Math.sin(t * d.sp * 0.7 + d.ph * 1.3) * 0.32, d.bz + Math.cos(t * d.sp * 0.8 + d.ph) * d.rad);
      pm.material.opacity = (t > 80 ? 0.62 : 0.42) * (0.65 + 0.35 * Math.sin(t * 2.2 + d.ph));
    });
    butterflyList.forEach(bg => { bg.visible = false; return;
      const d = bg.userData, a = d.ang + t * d.sp;
      const flutter = Math.sin(t * 19 + d.ph);
      bg.position.set(Math.cos(a) * d.rad, d.by + Math.sin(t * 3.1 + d.ph) * 0.24, Math.sin(a) * d.rad * 0.85);
      bg.rotation.y = -a;
      d.wl.rotation.y = 0.65 + flutter * 0.72;
      d.wr.rotation.y = -0.65 - flutter * 0.72;
      bg.visible = (t > 44 || shot.id <= 3);
    });
    birdList.forEach(br => {
      const d = br.userData;
      const bx = -24 + ((t * d.sp + d.off) % 48);
      const flap = Math.sin(t * 5.8 + d.ph) * 0.32;
      br.position.set(bx, d.y0 + Math.sin(t * 0.7 + d.ph) * 0.55, d.z0);
      d.bl.rotation.z = flap; d.bR.rotation.z = -flap;
    });

    // OPENING 2-BEAT PLANTING: (1) DIG on top of mound (0–2.85s) -> (2) SOW SEEDS on mound (2.85–9.80s) with shovel planted upright!
    const lornaIsDigging = (shot.id === 0 && t < 2.85);
    const shovelPlanted = (shot.id === 0 && t >= 2.85) || (shot.id === 1) || (shot.id === 2 && u < 0.35);
    const digPh = (t * 0.78) % 1.0;
    const isThrowing = lornaIsDigging && digPh > 0.62;
    shovel3D.visible = lornaIsDigging || shovelPlanted;
    const isOpeningSow = (shot.id === 0 && t >= 2.85) || (shot.id === 1 && u < 0.54);
    const isSeeding = isOpeningSow || (shot.id === 7 && u < 0.72) || (shot.id === 8);
    seedDrops.forEach((sd, i) => {
      const activeOpen = isOpeningSow;
      const activeCorn = (shot.id === 7 && i < 4);
      const activeSitaw = (shot.id === 8 && i >= 4 && i < 8);
      const activeKal = (shot.id === 8 && i >= 8 && u > 0.25);
      sd.visible = isSeeding && (activeOpen || activeCorn || activeSitaw || activeKal);
      if (sd.visible) {
        const p = (t * (activeOpen ? 1.35 : 1.15) + sd.userData.ph) % 1.0;
        const ringR = activeOpen ? (0.45 + (i % 3) * 0.55) : (activeCorn ? 0.36 : (activeSitaw ? 1.15 : 1.85));
        const ang = (i * 1.32) + (shot.id === 8 || activeOpen ? t * 0.55 : 0);
        const tx = Math.cos(ang) * ringR, tz = Math.sin(ang) * ringR * 0.72;
        if (activeOpen) {
          // Scattered directly from Aling Lorna's outstretched hand (offset past her body so zero seed crosses her face!)
          const sx0 = shot.id === 1 ? -1.26 : -0.78;
          const dirX = shot.id === 1 ? 0.55 : 0.95;
          sd.position.set(lerp(sx0, tx * dirX + 0.15, smooth(p)), 0.52 + Math.sin(p * Math.PI) * 0.72 + (1 - p) * 0.82, lerp(0.55, tz, smooth(p)));
          sd.scale.set(0.95, 0.62, 0.74);
        } else {
          const laSeed = shot.id === 8 ? lerp(2.92, 3.65, smooth(u)) : 2.94;
          const ox = Math.cos(laSeed) * 2.15, oz = Math.sin(laSeed) * 1.45;
          // Parabolic toss straight from Aling Lorna's hand zone toward the exact glowing ring!
          sd.position.set(lerp(ox, tx, smooth(p)), 0.48 + Math.sin(p * Math.PI) * 1.15 + (1 - p) * 0.68, lerp(oz, tz, smooth(p)));
          sd.scale.set(1.15, 0.72, 0.88);
        }
      }
    });

    // Simple grounded garden guide rings (subtle fade in/out, NO pulsing magic glow or burst ripple!)
    const ringMaisOp  = (shot.id === 7 ? 0.58 * env(37.55, 48.65, 0.45) : (shot.id === 8 ? 0.40 : 0));
    const ringSitawOp = (shot.id === 8 ? 0.48 * smooth(u / 0.18) : 0);
    const ringKalOp   = (shot.id === 8 && u > 0.22 ? smooth((u - 0.22) / 0.25) * 0.46 : 0);
    ringMais.material.opacity = ringMaisOp; ringMais.visible = ringMaisOp > 0.02;
    ringSitaw.material.opacity = ringSitawOp; ringSitaw.visible = ringSitawOp > 0.02;
    ringKalabasa.material.opacity = ringKalOp; ringKalabasa.visible = ringKalOp > 0.02;
    ringBurst.visible = false;

    // Animated knee-high corn meter level (visible only during Shot 08: "hanggang tumubo nang tuhod")
    const meterEnv = env(37.55, 42.95, 0.45);
    kneeMeterGrp.visible = meterEnv > 0.02;
    if (kneeMeterGrp.visible) {
      const pop = 0.82 + 0.18 * meterEnv;
      kneeMeterGrp.scale.set(pop, meterEnv, pop);
      const cornH = clamp(cornG * 2.65, 0.18, TARGET_Y);
      meterPointerGrp.position.y = cornH;
      const reachedKnee = cornH >= TARGET_Y - 0.06;
      arrowMat.color.set(reachedKnee ? '#16a34a' : '#ea580c');
      kneeFlag.scale.setScalar(reachedKnee ? 1.08 + 0.04 * Math.sin(t * 8) : 1.0);
    }
    drainOrbs.forEach(orb => {
      orb.visible = (shot.id === 4);
      if (orb.visible) {
        const d = orb.userData, p = (t * d.sp + d.ph) % 1.0;
        orb.position.set(Math.cos(d.a + p * 0.8) * d.r, 0.45 + p * 2.45, Math.sin(d.a + p * 0.8) * d.r * 0.75);
        orb.material.opacity = Math.sin(p * Math.PI) * 0.78 * env(23.5, 29.0, 0.55);
        orb.scale.setScalar(0.65 + (1 - p) * 0.65);
      }
    });
    heatWisps.forEach(wp => {
      wp.visible = (shot.id === 6);
      if (wp.visible) {
        const d = wp.userData, p = (t * d.sp + d.ph) % 1.0;
        wp.position.set(d.x + Math.sin(t * 4.5 + d.ph * 8) * 0.14, 0.48 + p * 1.65, d.z);
        wp.material.opacity = Math.sin(p * Math.PI) * 0.34 * env(32.9, 37.7, 0.55);
      }
    });
    climbSparkles.forEach(spk => {
      spk.visible = (shot.id === 10);
      if (spk.visible) {
        const d = spk.userData, p = (t * 0.46 + d.off) % 1.0;
        const cxS = d.stalkIdx === 0 ? -0.92 : (d.stalkIdx === 1 ? 0.02 : 0.92);
        const czS = d.stalkIdx === 0 ? -0.22 : (d.stalkIdx === 1 ? 0.05 : -0.18);
        const ang = p * Math.PI * 6.0 + d.stalkIdx * 2.1;
        spk.position.set(cxS + Math.cos(ang) * 0.24, 0.45 + p * 2.65, czS + Math.sin(ang) * 0.24);
        spk.material.opacity = Math.sin(p * Math.PI) * 0.82 * env(55.3, 60.5, 0.45);
      }
    });
    cutawayGrp.visible = showCutaway;
    if (showCutaway) {
      cutawayGrp.scale.set(1, Math.max(0.01, cutP), 1);
      cutawayGrp.position.y = lerp(-0.55, 0, cutP);
      n2Orbs.forEach((orb, idx) => {
        const cy = (t*0.48 + orb.userData.ph) % 1.0;
        orb.position.set(lerp(orb.userData.fromX, 0, smooth(cy)*0.85), lerp(orb.userData.yStart, 0.42, cy), 0.22 + Math.sin(t*3+idx)*0.05);
        orb.scale.setScalar(0.75 + 0.55*Math.sin(cy*Math.PI));
      });
    }
    if (rooster) { rooster.rotation.y = -0.95 + Math.sin(t*1.2)*0.25; rooster.position.y = Math.abs(Math.sin(t*5.2))*0.04; }
    pestList.forEach((bug, i) => {
      bug.visible = (shot.id === 13);
      if (bug.visible) {
        const rep = smooth(clamp((u - 0.22)/0.52)), a = bug.userData.angle + t*bug.userData.speed, rad = lerp(1.0, 3.8, rep);
        bug.position.set(Math.cos(a)*rad, 0.62 + Math.abs(Math.sin(t*16+i))*0.34*rep, Math.sin(a)*rad*0.78); bug.rotation.y = -a + Math.PI/2;
      }
    });

    // ---------------- LOCKED WORLD POSITIONS (TRUE 3D CONTINUITY — ZERO TELEPORTING!) ----------------
    // Aling Lorna ALWAYS stands at (-2.02, 0, 1.32) beside the mound; Mang Karyo ALWAYS at (2.85, 0, -3.15) behind fence!
    const LORNA_X = -2.02, LORNA_Z = 1.32;
    const KARYO_X =  2.85, KARYO_Z = -3.15;
    const digSwing = Math.sin(t * 5.6), bounce = Math.abs(Math.sin(t * 5.6)) * 0.07;
    let cx = 0, cy = 2.0, cz = 8.4, lx = 0, ly = 1.65, lz = 0;
    let lOpts = { x: LORNA_X, z: LORNA_Z, pose: 'front', expr: 'happy', turnDeg: 25, arm: 'hands_hip' };
    let kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', expr: 'deadpan', turnDeg: 35, flip: true, arm: 'hands_hip' };

    switch (shot.id) {
      case 0: // 2-BEAT OPENING ON TOP OF MOUND: (0–2.85s) Low 3/4 DIG with impact thud -> (2.85–6.60s) SOW 3 colors of seeds!
        const digPh0 = (t * 0.78) % 1.0;
        const digLean = digPh0 < 0.30 ? lerp(2, 11, digPh0 / 0.30) : (digPh0 < 0.62 ? lerp(11, -3, (digPh0 - 0.30) / 0.32) : lerp(-3, 5, (digPh0 - 0.62) / 0.38));
        const digExpr = digPh0 < 0.62 ? 'happy' : 'proud';
        const stabImpact = (t < 2.85 && digPh0 >= 0.25 && digPh0 <= 0.40) ? Math.sin(((digPh0 - 0.25) / 0.15) * Math.PI) : 0;
        const stabDip = stabImpact * -0.032;
        const stabJit = stabImpact * Math.sin(t * 68) * 0.018;
        const digSx = digPh0 < 0.32 ? 1 + stabImpact * 0.045 : (digPh0 > 0.62 ? 0.985 : 1.0);
        const digSy = digPh0 < 0.32 ? 1 - stabImpact * 0.045 : (digPh0 > 0.62 ? 1.02 : 1.0);
        if (u < 0.42) {
          const k0 = easeOut(u / 0.42);
          cx = lerp(-3.15, -0.45, k0) + stabJit; cy = lerp(3.25, 1.62, k0) + stabDip; cz = lerp(7.20, 4.55, k0);
          lx = lerp(-0.62, -0.82, k0); ly = lerp(0.95, 1.12, k0); lz = lerp(0.10, 0.32, k0);
        } else if (u < 0.78) {
          const k0 = smooth((u - 0.42) / 0.36);
          cx = lerp(-0.45, -0.55, k0); cy = lerp(1.62, 1.72, k0); cz = lerp(4.55, 5.45, k0);
          lx = lerp(-0.82, -1.05, k0); ly = lerp(1.12, 1.24, k0); lz = lerp(0.32, 0.55, k0);
        } else {
          // Smooth continuous camera whip-orbit right toward Mang Karyo behind the fence!
          const ko = smooth((u - 0.78) / 0.22);
          cx = lerp(-0.55, 5.6, ko); cy = lerp(1.72, 2.45, ko); cz = lerp(5.45, -1.5, ko);
          lx = lerp(-1.05, 0.52, ko); ly = lerp(1.24, 1.15, ko); lz = lerp(0.55, -0.8, ko);
        }
        // Lorna stands FIRMLY grounded on the mound (y = 0.52 locked, ZERO foot bob!) while digging & sowing!
        lOpts = t < 2.85
          ? { x: -1.05, y: 0.52, z: 0.55, pose: 'front', turnDeg: 46, flip: false, expr: digExpr, arm: 'dig', prop: 'none', lean: digLean, sx: digSx, sy: digSy }
          : { x: -1.05, y: 0.52, z: 0.55, pose: 'front', turnDeg: 38, flip: false, expr: 'happy', arm: Math.sin(t * 3.8) > 0 ? 'point_plot' : 'explain', prop: 'none', lean: 4 + Math.sin(t * 4) * 3 };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 42, flip: true, expr: 'smirk', arm: 'hands_hip', lean: Math.sin(t*2)*3 };
        break;
      case 1: // TRUE 180° REVERSE POV: Karyo LEFT laughing; Lorna RIGHT up on mound sowing final seeds -> steps smoothly OFF mound deadpan!
        if (u < 0.24) {
          const ks = smooth(u / 0.24);
          cx = lerp(5.6, 4.35, ks); cy = lerp(2.45, 1.90, ks); cz = lerp(-1.5, -7.35, ks);
          lx = lerp(0.52, 0.68, ks); ly = lerp(1.15, 1.15, ks); lz = lerp(-0.8, -0.55, ks);
        } else {
          const k1 = smooth((u - 0.24) / 0.76);
          cx = lerp(4.35, 4.18, k1); cy = lerp(1.90, 1.78, k1); cz = lerp(-7.35, -6.95, k1);
          lx = lerp(0.68, 0.60, k1); ly = lerp(1.15, 1.10, k1); lz = -0.55;
        }
        const stillSow = u < 0.54;
        const stepOff = smooth(clamp((u - 0.54) / 0.22));
        lOpts = stillSow
          ? { x: -1.05, y: 0.52, z: 0.55, pose: 'front', turnDeg: 38, flip: true, expr: 'happy', arm: Math.sin(t * 4.2) > 0 ? 'point_plot' : 'explain', lean: 3 + Math.sin(t * 4) * 2 }
          : { x: lerp(-1.05, LORNA_X, stepOff), y: lerp(0.52, 0.0, stepOff) + Math.sin(stepOff * Math.PI) * 0.14, z: lerp(0.55, LORNA_Z, stepOff), pose: 'front', turnDeg: 22, flip: false, expr: 'deadpan', arm: 'hands_hip' };
        // flip:false makes Karyo's pointing arm aim RIGHT straight at Lorna & the mound!
        kOpts = { x: KARYO_X, y: Math.abs(Math.sin(t*4.5))*0.022, z: KARYO_Z, pose: 'front', turnDeg: 28, flip: false, expr: 'laugh', arm: 'yell_point', lean: 2.5 + Math.sin(t*4.5)*2.0, sx: 1+Math.sin(t*4.5)*0.012, sy: 1-Math.sin(t*4.5)*0.012, talk: speaking, talkSpd: 0.9 };
        break;
      case 2: // Smooth sweep BACK to front hero push-in on Aling Lorna's smirk + lightbulb!
        const k2 = smooth(clamp(u / 0.58));
        cx = lerp(4.18, -1.55, k2); cy = lerp(1.78, 1.48, k2); cz = lerp(-6.95, 3.85, k2);
        lx = lerp(0.60, LORNA_X, k2); ly = lerp(1.10, 1.45, k2); lz = lerp(-0.55, 0.35, k2);
        lOpts = { x: LORNA_X, y: Math.sin(t*4)*0.03, z: LORNA_Z, pose: 'front', turnDeg: 20, expr: u<0.4?'smirk':'proud', arm: 'smirk_thumbs' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 38, flip: true, expr: 'suspicious', arm: 'hands_hip' };
        break;
      case 3: { // Seamless lift from Lorna push-in into sweeping arc behind parchment plan!
        const s3 = smooth(u);
        cx = lerp(-1.55, 2.85, s3); cy = lerp(1.48, 2.35, s3) + Math.sin(s3 * Math.PI) * 1.45; cz = lerp(3.85, 6.20, s3) + Math.sin(s3 * Math.PI) * 1.15;
        lx = lerp(LORNA_X, 0.0, smooth(clamp(u / 0.35))); ly = 1.45; lz = lerp(0.35, -0.10, smooth(clamp(u / 0.35)));
        lOpts = { x: LORNA_X, z: LORNA_Z, pose: 'front', turnDeg: 28, expr: 'happy', arm: 'explain' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 35, flip: true, expr: 'confused', arm: 'shrug' };
        break;
      }
      case 4: { // Problem 1: BIG low-angle macro orbit around solo corn + rising amber nutrient drain orbs!
        const s4 = smooth(u);
        cx = lerp(2.85, 4.15, s4) - Math.sin(s4 * Math.PI) * 5.45;
        cy = lerp(2.35, 1.85, s4) - Math.sin(s4 * Math.PI) * 1.48;
        cz = lerp(6.20, 2.15, s4) - Math.sin(s4 * Math.PI) * 0.55;
        lx = 0.0; ly = lerp(1.45, 1.55, s4) + Math.sin(s4 * Math.PI) * 0.18; lz = lerp(-0.10, 0.0, s4);
        lOpts = { x: lerp(LORNA_X, -2.40, smooth(clamp(u / 0.30))), z: lerp(LORNA_Z, 0.55, smooth(clamp(u / 0.30))), pose: 'front', turnDeg: 32, expr: 'thinking', arm: 'explain' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 35, flip: true, expr: 'suspicious', arm: 'hands_hip' };
        break;
      }
      case 5: { // Problem 2: Bold 105° flanking side sweep past bamboo stakes toward Aling Lorna & bahay kubo!
        const s5 = smooth(u);
        cx = lerp(4.15, 2.65, s5) + Math.sin(s5 * Math.PI) * 1.55;
        cy = lerp(1.85, 3.85, s5) - Math.sin(s5 * Math.PI) * 0.35;
        cz = lerp(2.15, 4.95, s5) - Math.sin(s5 * Math.PI) * 3.85;
        lx = lerp(0.0, -0.35, Math.sin(s5 * Math.PI)); ly = lerp(1.55, 1.25, s5); lz = lerp(0.0, 0.12, s5);
        lOpts = { x: -2.40, z: 0.55, pose: 'front', turnDeg: 34, expr: 'nervous', arm: 'shrug' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 35, flip: true, expr: 'confused', arm: 'hands_hip' };
        break;
      }
      case 6: { // Problem 3: High bird's-eye crane-UP (y=5.45m!) plunging down into worm's-eye skim over dry soil & heat wisps!
        const s6 = smooth(u);
        cx = lerp(2.65, -3.45, s6);
        cy = lerp(3.85, 2.35, s6) + Math.sin(s6 * Math.PI * 2) * 1.95;
        cz = lerp(4.95, 3.35, s6) - Math.sin(s6 * Math.PI) * 0.45;
        lx = lerp(0.0, -0.25, s6); ly = lerp(1.25, 0.72, smooth(clamp(u / 0.55))); lz = lerp(0.12, 0.25, s6);
        lOpts = { x: -2.40, z: 0.55, pose: 'front', turnDeg: 40, expr: 'disgusted', arm: 'shrug' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 32, flip: true, expr: 'deadpan', arm: 'hands_hip' };
        break;
      }
      case 7: { // Step 1: Over-the-shoulder POV right beside kneeling Aling Lorna + glowing GOLD MAIS ring!
        const s7 = smooth(u);
        cx = lerp(-3.45, -1.45, s7) - Math.sin(s7 * Math.PI) * 1.25;
        cy = lerp(2.35, 3.85, s7) - Math.sin(s7 * Math.PI) * 1.05;
        cz = lerp(3.35, 4.55, s7) - Math.sin(s7 * Math.PI) * 0.35;
        lx = lerp(-0.25, -0.15, s7); ly = lerp(0.72, 0.95, s7); lz = lerp(0.25, 0.05, s7);
        lOpts = { x: lerp(-2.40, -2.28, s7), y: bounce*0.4, z: lerp(0.55, 0.45, s7), pose: u<0.58?'kneel_right':'front', turnDeg: 42, expr: 'happy', arm: 'point_plot' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'thinking', arm: 'hands_hip' };
        break;
      }
      case 8: { // Step 2 & 3: High 145° bird's-eye circular orbit revealing ALL 3 glowing concentric rings (MAIS/SITAW/KALABASA)!
        const s8 = smooth(u);
        const a8 = lerp(-0.308, 0.780, s8);
        const r8 = lerp(4.775, 5.150, s8) + Math.sin(s8 * Math.PI) * 0.85;
        cx = Math.sin(a8) * r8; cy = lerp(3.85, 2.35, s8) + Math.sin(s8 * Math.PI) * 2.15; cz = Math.cos(a8) * r8;
        lx = lerp(-0.15, 0.0, s8); ly = lerp(0.95, 0.72, s8); lz = lerp(0.05, 0.0, s8);
        // Lorna walks smoothly around the front rim pointing at each glowing planting ring!
        const la8 = lerp(2.92, 3.65, s8);
        lOpts = { x: Math.cos(la8) * 2.38, y: Math.abs(Math.sin(t * 7)) * 0.03, z: Math.sin(la8) * 1.65, pose: 'front', turnDeg: 42, flip: Math.cos(la8) > 0, expr: u < 0.5 ? 'wink' : 'proud', arm: 'point_plot' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'thinking', arm: 'hands_hip' };
        break;
      }
      case 9: { // Growth Time-Lapse HUGE 190° hero speed-arc soaring cleanly OVER the canopy & past shocked Mang Karyo!
        const s9 = smooth(u);
        const a9 = lerp(0.780, 3.250, s9);
        const r9 = lerp(5.150, 6.850, s9) + Math.sin(s9 * Math.PI) * 1.95;
        cx = Math.sin(a9) * r9; cy = lerp(2.35, 3.85, s9) + Math.sin(s9 * Math.PI) * 1.65; cz = Math.cos(a9) * r9;
        // Brief dip near the end to land seamlessly on Shot 10 close stalk start (2.45, 1.05, 3.05)!
        const tail9 = smooth(clamp((u - 0.72) / 0.28));
        cx = lerp(cx, 2.45, tail9); cy = lerp(cy, 1.05, tail9); cz = lerp(cz, 3.05, tail9);
        lx = 0.0; ly = lerp(0.72, 1.25, s9); lz = 0.0;
        const la9 = lerp(3.65, 2.94, s9);
        lOpts = { x: lerp(Math.cos(la9) * 2.38, -2.55, tail9), y: Math.abs(Math.sin(t*7))*0.06, z: lerp(Math.sin(la9) * 1.65, 0.45, tail9), pose: 'front', turnDeg: 22, expr: 'excited', arm: 'cheer' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'shock', arm: 'panic' };
        break;
      }
      case 10: { // Extreme macro 220° spiral ROCKET CLIMB right around corn stalk + spiraling sitaw sparkles!
        const s10 = smooth(u);
        const a10 = lerp(0.677, -3.15, s10);
        const r10 = lerp(3.913, 2.55, Math.sin(s10 * Math.PI * 0.7)) ;
        const end10 = smooth(clamp((u - 0.74) / 0.26));
        cx = lerp(Math.sin(a10) * r10, -0.55, end10);
        cy = lerp(1.05, 3.65, s10);
        cz = lerp(Math.cos(a10) * r10, 4.65, end10);
        lx = 0.0; ly = lerp(1.25, 2.45, s10); lz = lerp(0.0, 0.10, s10);
        lOpts = { x: -2.55, z: 0.45, pose: 'front', turnDeg: 52, expr: 'proud', arm: 'point_plot' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'confused', arm: 'hands_hip' };
        break;
      }
      case 11: { // Smooth glide DOWN underground into Botanical Root Cutaway (Nitrogen N₂)!
        const enter = smooth(clamp(u / 0.20));
        const glide = smooth(clamp((u - 0.15) / 0.85));
        cx = lerp(-0.55, 0.75, glide);
        cy = lerp(3.65, -0.35, enter) + Math.sin(glide * Math.PI) * -0.18;
        cz = lerp(4.65, 7.20, enter) - glide * 0.30;
        lx = 0.0; ly = lerp(2.45, -0.58, enter); lz = lerp(0.10, 1.35, enter);
        lOpts = { x: -2.55, z: 0.45, pose: 'front', turnDeg: 35, expr: 'proud', arm: 'explain' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'thinking', arm: 'hands_hip' };
        break;
      }
      case 12: { // Smooth rise back above earth & skim across Kalabasa blanket!
        const s12 = smooth(u);
        cx = lerp(0.75, 2.85, s12) - Math.sin(s12 * Math.PI) * 3.15;
        cy = lerp(-0.32, 1.98, s12) + Math.sin(s12 * Math.PI) * 0.42;
        cz = lerp(6.90, 4.75, s12) - Math.sin(s12 * Math.PI) * 1.10;
        lx = 0.0; ly = lerp(-0.58, 0.72, smooth(clamp(u / 0.32))); lz = lerp(1.35, 0.25, smooth(clamp(u / 0.32)));
        lOpts = { x: -2.55, z: 0.45, pose: 'front', turnDeg: 28, expr: 'relieved', arm: 'hands_hip' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'happy', arm: 'hands_hip' };
        break;
      }
      case 13: { // Continuous sweeping action chase on fleeing pest beetles!
        const s13 = smooth(u);
        cx = lerp(2.85, -2.25, s13);
        cy = lerp(1.98, 1.25, s13) + Math.sin(s13 * Math.PI) * 1.10;
        cz = lerp(4.75, 5.25, s13) - Math.sin(s13 * Math.PI) * 0.65;
        lx = 0.0; ly = lerp(0.72, 0.85, s13); lz = lerp(0.25, 0.20, s13);
        lOpts = { x: -2.55, z: 0.45, pose: 'front', turnDeg: 46, expr: 'laugh', arm: 'point_plot' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 34, flip: true, expr: 'shock', arm: 'panic' };
        break;
      }
      case 14: { // Golden sunset harvest (NO internal jump!): swoop smoothly over banig mat -> rising sunset!
        const s14 = smooth(u);
        cx = lerp(-2.25, 2.15, s14);
        cy = lerp(1.25, 3.05, s14) - Math.sin(s14 * Math.PI) * 0.45;
        cz = lerp(5.25, 8.65, s14);
        lx = 0.0; ly = lerp(0.85, 1.45, s14); lz = lerp(0.20, 0.35, s14) + Math.sin(s14 * Math.PI) * 0.65;
        lOpts = { x: -2.55, y: Math.abs(Math.sin(t*6.5))*0.05, z: lerp(0.45, 1.55, smooth(clamp(u / 0.35))), pose: 'front', turnDeg: 28, expr: 'excited', arm: 'carry_harvest' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: 36, flip: true, expr: 'shock', arm: 'panic' };
        break;
      }
      case 15: { // Hero Finale Orbit -> holds wooden "THREE SISTERS" signpost -> starts smooth 3D orbit BEFORE 101.60s so Karyo is ALREADY framed on "Ha? Pwede pala 'yun?"!
        const s15 = smooth(clamp(u / 0.48));
        const hold = smooth(clamp((u - 0.48) / 0.30));
        const preOrb = smooth(clamp((t - 99.60) / 2.00));
        const baseCx = lerp(2.15, 0.15, s15) + Math.sin(s15 * Math.PI) * -2.85 + Math.sin(hold * Math.PI) * -0.22;
        const baseCy = lerp(3.05, 1.92, s15);
        const baseCz = lerp(8.65, 7.60, s15) + Math.sin(s15 * Math.PI) * 0.85;
        const baseLx = lerp(0.0, 0.42, s15), baseLy = lerp(1.45, 1.68, s15), baseLz = lerp(0.35, 1.15, s15);
        if (preOrb > 0) {
          const a16 = lerp(0.020, 2.711, preOrb);
          const r16 = lerp(7.601, 10.627, preOrb) + Math.sin(preOrb * Math.PI) * 1.15;
          cx = Math.sin(a16) * r16;
          cy = lerp(1.92, 2.22, preOrb) + Math.sin(preOrb * Math.PI) * 0.95;
          cz = Math.cos(a16) * r16;
          lx = lerp(0.42, 0.58, preOrb); ly = lerp(1.68, 1.28, preOrb); lz = lerp(1.15, -0.35, preOrb);
        } else {
          cx = baseCx; cy = baseCy; cz = baseCz; lx = baseLx; ly = baseLy; lz = baseLz;
        }
        lOpts = { x: lerp(-2.55, -2.45, s15) + lerp(0, -0.50, preOrb), z: lerp(1.55, 1.45, s15) + lerp(0, -0.13, preOrb), pose: 'front', turnDeg: 24, flip: preOrb > 0.5, expr: preOrb > 0.4 ? 'laugh' : 'proud', arm: 'cheer' };
        kOpts = { x: KARYO_X, z: KARYO_Z, pose: 'front', turnDeg: preOrb > 0.5 ? 0 : 24, flip: preOrb < 0.5, expr: preOrb > 0.5 ? 'shock' : 'happy', arm: preOrb > 0.5 ? 'panic' : 'cheer' };
        break;
      }
      case 16: { // INSTANT REVERSE POV PUNCHLINE: reacts, then walks home scratching his head!
        const pop = easeBack(clamp(u / 0.16));
        const walkP = smooth(clamp((u - 0.30) / 0.70));
        const walkingHome = u >= 0.30;
        const kx = KARYO_X + walkP * 3.15;
        const kz = KARYO_Z - walkP * 0.45;
        cx = lerp(4.45, 4.18, pop) + walkP * 0.55;
        cy = lerp(2.22, 2.10, pop) + walkP * 0.10;
        cz = lerp(-9.65, -9.15, pop) - walkP * 0.30;
        lx = lerp(0.58, 0.65, pop) + walkP * 1.45; ly = 1.28; lz = -0.35 - walkP * 0.35;
        lOpts = { x: -2.95, z: 1.32, pose: 'front', turnDeg: 26, flip: true, expr: 'laugh', arm: 'cheer' };
        kOpts = {
          x: kx,
          y: walkingHome ? Math.abs(Math.sin(t * 7.5)) * 0.035 : (u < 0.25 ? Math.sin(u*Math.PI*4)*0.05 : 0),
          z: kz,
          pose: walkingHome ? 'walk_side' : 'front',
          turnDeg: walkingHome ? 0 : 0,
          flip: false,
          lockWalkDir: 'left',
          expr: u < 0.28 ? 'shock' : (u < 0.68 ? 'confused' : 'dizzy'),
          arm: u < 0.28 ? 'panic' : 'scratch_head',
          talk: speaking && t < 103.2, talkSpd: 1.0,
          lean: walkingHome ? 2 + Math.sin(t * 7.5) * 1.5 : 4,
          sx: 1 + (u < 0.18 ? 0.06 : 0), sy: 1 - (u < 0.18 ? 0.05 : 0)
        };
        break;
      }
    }

    camera.position.set(cx + swayX, cy + swayY, cz);
    if (showCutaway || cy <= 0.18) { grassInst.visible = false; weedGrp.visible = false; }
    if (cy <= 0.08) { moundClodsGrp.visible = false; }
    camera.lookAt(lx, ly, lz);
    const lInfo = lorna.update(t, lOpts, tintHex);
    karyo.update(t, kOpts, tintHex);

    // PIXEL-EXACT 3D SHOVEL LOCK (digging) OR UPRIGHT PLANTED IN MOUND (sowing seeds / watching Karyo)!
    if (lornaIsDigging && lInfo && lInfo.hands && lInfo.hands.upper && lInfo.hands.lower) {
      lorna.grp.updateMatrixWorld(true);
      const pxToWorld = (pt) => {
        const lx2 = ((pt.x - 40) / 920 - 0.5) * lInfo.meshW;
        const ly2 = (1.0 - (pt.y - lInfo.srcTop) / lInfo.srcH) * lInfo.meshH;
        return lorna.mesh.localToWorld(new TH.Vector3(lx2, ly2, 0.055));
      };
      const pU = pxToWorld(lInfo.hands.upper);
      const pL = pxToWorld(lInfo.hands.lower);
      const shaftDir = pL.clone().sub(pU).normalize();
      shovel3D.position.copy(pU).addScaledVector(shaftDir, -0.18);
      shovel3D.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), shaftDir);
      const rollAmt = digPh < 0.30 ? 0.0 : (digPh < 0.62 ? smooth((digPh - 0.30)/0.32) * 0.28 : lerp(0.28, 1.48, easeOut((digPh - 0.62)/0.38)));
      shovel3D.rotateY(-0.32 + rollAmt);
      shovelDirtHeap.visible = (digPh >= 0.28 && digPh < 0.70);
      if (shovelDirtHeap.visible) {
        const hs = digPh < 0.62 ? (0.85 + smooth((digPh - 0.28)/0.34) * 0.48) : 1.15;
        shovelDirtHeap.scale.setScalar(hs);
      }
      shovel3D.updateMatrixWorld(true);
      bladeTipObj.getWorldPosition(_tipWorld);
    } else if (shovelPlanted) {
      // Planted upright right inside the soft soil mound beside Aling Lorna (tip buried down at y≈0.44m, handle pointing UP!)
      shovel3D.position.set(-1.58, 1.56, 0.36);
      shovel3D.rotation.set(0.08, 0.35, Math.PI + 0.14);
      shovelDirtHeap.visible = false;
      shovel3D.updateMatrixWorld(true);
    }
    dirtParticles.forEach(dp => {
      dp.visible = isThrowing;
      if (isThrowing) {
        const rawP = clamp(((digPh - 0.62) / 0.38) - dp.userData.ph * 0.34) / 0.80;
        const p = clamp(rawP);
        // Throw clods toward the mound center with slight 3/4 foreground arc for crisp depth parallax!
        dp.position.set(
          lerp(_tipWorld.x, 0.20 + dp.userData.rad * 0.42, p),
          _tipWorld.y + Math.sin(p * Math.PI) * (0.50 + dp.userData.spreadY * 0.75) - p * 0.48,
          lerp(_tipWorld.z, 0.48 + Math.sin(dp.userData.angle) * 0.44, p)
        );
        dp.scale.setScalar(rawP > 0 ? (1.12 - p * 0.22) : 0.001);
        dp.rotation.set(t * 7, t * 5, t * 4);
      }
    });
    dustPuffs.forEach((pf, idx) => {
      if (t >= 2.85 && t < 3.40 && idx < 4) {
        const dpP = (t - 2.85) / 0.55;
        const ang = (idx / 4) * Math.PI * 2 + 0.35;
        pf.visible = true;
        pf.position.set(-1.58 + Math.cos(ang) * (0.08 + dpP * 0.30), 0.50 + dpP * 0.16, 0.36 + Math.sin(ang) * (0.08 + dpP * 0.22));
        pf.scale.setScalar(0.18 + dpP * 0.34);
        pf.material.opacity = (1 - dpP) * 0.42;
        return;
      }
      pf.visible = lornaIsDigging && digPh < 0.32;
      if (pf.visible) {
        const p = digPh / 0.32;
        pf.position.set(_tipWorld.x + Math.cos(pf.userData.a)*(0.08+p*0.24), Math.max(0.28, _tipWorld.y)+p*0.20, _tipWorld.z + Math.sin(pf.userData.a)*(0.08+p*0.20));
        pf.scale.setScalar(0.22 + p * 0.48);
      }
    });

    renderer.render(scene, camera);
    octx.drawImage(glCanvas, 0, 0, CW, CH);
    if (shot.id === 2 && t > 13.0) drawParchmentPlan(t, u, 'peek');
    if (shot.id === 3) drawParchmentPlan(t, u, 'full');
    drawComicFX(t, shot, u);
    drawOverlay(t, shot, u);
    return { t, shot, f };
  }

  window.__FPS__ = FPS; window.__TOTAL_FRAMES__ = TOTAL_FRAMES; window.__DURATION__ = DUR; window.__SHOTS__ = SHOTS;
  window.__SET_FRAME__ = (f) => renderAtFrame(f);

  // ---------------- STUDIO TRANSPORT UI ----------------
  const aud = document.getElementById('aud'), playBtn = document.getElementById('btn-play'), muteBtn = document.getElementById('btn-mute');
  const scrub = document.getElementById('scrubber'), readout = document.getElementById('time-readout'), frameEl = document.getElementById('frame-readout'), shotsBox = document.getElementById('shots');
  let playing = false, curFrame = 0, lastTs = 0; scrub.max = String(TOTAL_FRAMES);
  SHOTS.forEach(s => {
    const b = document.createElement('button'); b.className = 'shot-btn'; b.dataset.id = String(s.id);
    b.innerHTML = `<span class="st">${s.t0.toFixed(1)}s</span><span class="sl">${s.label}</span>`;
    b.onclick = () => { const f = Math.round(s.t0 * FPS); curFrame = f; if (aud && aud.duration) aud.currentTime = s.t0; syncUI(renderAtFrame(f)); };
    shotsBox.appendChild(b);
  });
  const fmt = (sec) => `${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,'0')}.${Math.floor((sec%1)*10)}`;
  const syncUI = (info) => {
    scrub.value = String(info.f); readout.textContent = `${fmt(info.t)} / ${fmt(DUR)}`; frameEl.textContent = `f ${info.f} / ${TOTAL_FRAMES}`;
    document.querySelectorAll('.shot-btn').forEach(b => b.classList.toggle('active', +b.dataset.id === info.shot.id));
  };
  playBtn.onclick = () => { playing = !playing; playBtn.textContent = playing ? '⏸ Pause' : '▶ Play'; if (playing) { lastTs = performance.now(); if (aud && aud.duration) aud.play().catch(()=>{}); } else if (aud) aud.pause(); };
  muteBtn.onclick = () => { if (!aud) return; aud.muted = !aud.muted; muteBtn.textContent = aud.muted ? '🔇 Muted' : '🔊 Sound'; };
  document.querySelectorAll('.spd-btn').forEach(b => b.onclick = () => { document.querySelectorAll('.spd-btn').forEach(x=>x.classList.remove('active')); b.classList.add('active'); if (aud) aud.playbackRate = parseFloat(b.dataset.spd); });
  scrub.oninput = () => { curFrame = parseInt(scrub.value, 10) || 0; if (aud && aud.duration) aud.currentTime = curFrame/FPS; syncUI(renderAtFrame(curFrame)); };
  if (aud) aud.addEventListener('seeked', () => { curFrame = Math.round(aud.currentTime*FPS); syncUI(renderAtFrame(curFrame)); });
  function tick(now) {
    if (playing) {
      if (aud && !aud.paused && aud.duration) curFrame = Math.round(aud.currentTime*FPS);
      else { const dt = (now - lastTs)*0.001; lastTs = now; curFrame = Math.min(TOTAL_FRAMES, curFrame + dt*FPS); }
      if (curFrame >= TOTAL_FRAMES) { playing = false; playBtn.textContent = '▶ Play'; }
      syncUI(renderAtFrame(curFrame));
    }
    requestAnimationFrame(tick);
  }
  syncUI(renderAtFrame(0)); window.__READY__ = true; requestAnimationFrame(tick);
})();
