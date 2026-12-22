(function(){
const _oakMod = (function(){
const ASSET_META = {
  id: 'ricks_giant_oak_tree',
  label: 'Giant Roadside Oak Tree (HD Fluted Roots + Bark + Leaf Clusters)',
  category: 'environment'
};
function buildAsset(THREE) {
  const TH = THREE;
  const g = new TH.Group();
  g.name = ASSET_META.id;

  // Deterministic PRNG for repeatable organic geometry
  let _seed = 20261217;
  const rnd = () => ((_seed = (_seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // ---------------------------------------------------------------------------
  // 1. PROCEDURAL DEEP-FURROWED BARK COLOR + BUMP MAPS (matches image_970a23.jpg)
  // ---------------------------------------------------------------------------
  function makeBarkTextures() {
    const W = 512, H = 512;
    const cCol = document.createElement('canvas');
    const cBump = document.createElement('canvas');
    cCol.width = cBump.width = W;
    cCol.height = cBump.height = H;
    const ctx = cCol.getContext('2d');
    const btx = cBump.getContext('2d');

    // Warm greyish-brown ridge base
    ctx.fillStyle = '#a89a88';
    ctx.fillRect(0, 0, W, H);
    btx.fillStyle = '#b0b0b0';
    btx.fillRect(0, 0, W, H);

    // Subtle vertical tonal bands
    for (let x = 0; x < W; x += 6) {
      const n = 0.5 + 0.5 * Math.sin(x * 0.19) * Math.cos(x * 0.07);
      const tone = Math.round(108 + n * 48);
      ctx.fillStyle = `rgb(${tone + 14}, ${tone}, ${tone - 14})`;
      ctx.fillRect(x, 0, 6, H);
    }

    // Deep vertical sinuous fissures (dark brown-black crevices)
    const numGrooves = 46;
    for (let i = 0; i < numGrooves; i++) {
      let x = (i / numGrooves) * W + (rnd() - 0.5) * 6;
      const wGroove = 2.6 + rnd() * 5.2;
      const depth = 0.65 + rnd() * 0.35;

      // Dark crevice
      ctx.strokeStyle = `rgba(52, 41, 31, ${depth * 0.85})`;
      ctx.lineWidth = wGroove;
      ctx.lineCap = 'round';
      btx.strokeStyle = `rgb(${Math.round(18 + (1 - depth) * 40)}, ${Math.round(18 + (1 - depth) * 40)}, ${Math.round(18 + (1 - depth) * 40)})`;
      btx.lineWidth = wGroove + 1.5;

      ctx.beginPath();
      btx.beginPath();
      const segs = 22;
      const pts = [];
      for (let s = 0; s <= segs; s++) {
        const y = (s / segs) * H;
        const wx = x + Math.sin(s * 0.55 + i * 1.3) * 5.5 + (rnd() - 0.5) * 3.0;
        pts.push([wx, y]);
        if (s === 0) { ctx.moveTo(wx, y); btx.moveTo(wx, y); }
        else { ctx.lineTo(wx, y); btx.lineTo(wx, y); }
      }
      ctx.stroke();
      btx.stroke();

      // Sunlit ridge highlight right beside each fissure
      ctx.strokeStyle = 'rgba(182, 166, 146, 0.38)';
      ctx.lineWidth = 1.8 + rnd() * 1.5;
      btx.strokeStyle = 'rgb(245, 245, 245)';
      btx.lineWidth = 2.2;
      ctx.beginPath();
      btx.beginPath();
      pts.forEach(([wx, y], s) => {
        const hx = wx + wGroove * 0.75 + 1.5;
        if (s === 0) { ctx.moveTo(hx, y); btx.moveTo(hx, y); }
        else { ctx.lineTo(hx, y); btx.lineTo(hx, y); }
      });
      ctx.stroke();
      btx.stroke();
    }

    // Subtle horizontal bark checks/scars
    for (let k = 0; k < 55; k++) {
      const y = rnd() * H;
      const x = rnd() * W;
      ctx.strokeStyle = `rgba(42, 33, 25, ${0.22 + rnd() * 0.25})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 8 + rnd() * 16, y + (rnd() - 0.5) * 3);
      ctx.stroke();
    }

    const colTex = new TH.CanvasTexture(cCol);
    const bumpTex = new TH.CanvasTexture(cBump);
    if (TH.SRGBColorSpace) colTex.colorSpace = TH.SRGBColorSpace;
    colTex.wrapS = colTex.wrapT = TH.RepeatWrapping;
    bumpTex.wrapS = bumpTex.wrapT = TH.RepeatWrapping;
    colTex.repeat.set(2.2, 3.0);
    bumpTex.repeat.set(2.2, 3.0);
    colTex.anisotropy = 4;
    bumpTex.anisotropy = 4;
    return { colTex, bumpTex };
  }

  // ---------------------------------------------------------------------------
  // 2. PROCEDURAL ALPHA-CUTOUT BROADLEAF CLUSTER TEXTURE (matches image_970a1f.jpg)
  // ---------------------------------------------------------------------------
  function makeLeafClusterTex() {
    const S = 256;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, S, S);

    // Draw a natural botanical spray of 9 overlapping serrated oak/broadleaf leaves
    const leaves = [
      { x: 128, y: 126, ang: 0.0, sx: 46, sy: 62, col: '#84b032' },
      { x: 76, y: 102, ang: -0.75, sx: 40, sy: 56, col: '#94c23a' },
      { x: 180, y: 104, ang: 0.72, sx: 40, sy: 56, col: '#7ca82e' },
      { x: 64, y: 158, ang: -1.45, sx: 36, sy: 50, col: '#699126' },
      { x: 192, y: 156, ang: 1.42, sx: 36, sy: 50, col: '#739e2b' },
      { x: 104, y: 66, ang: -0.35, sx: 34, sy: 48, col: '#a4d140' },
      { x: 154, y: 68, ang: 0.38, sx: 34, sy: 48, col: '#9bc93c' },
      { x: 96, y: 188, ang: -2.25, sx: 30, sy: 42, col: '#5a7f21' },
      { x: 162, y: 186, ang: 2.25, sx: 30, sy: 42, col: '#5e8522' }
    ];
    for (const lf of leaves) {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.ang);
      ctx.fillStyle = lf.col;
      ctx.beginPath();
      ctx.moveTo(0, -lf.sy);
      ctx.bezierCurveTo(lf.sx, -lf.sy * 0.55, lf.sx * 1.05, lf.sy * 0.45, 0, lf.sy * 0.85);
      ctx.bezierCurveTo(-lf.sx * 1.05, lf.sy * 0.45, -lf.sx, -lf.sy * 0.55, 0, -lf.sy);
      ctx.closePath();
      ctx.fill();
      // Subtle midrib vein
      ctx.strokeStyle = 'rgba(220, 245, 140, 0.45)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, lf.sy * 0.72);
      ctx.lineTo(0, -lf.sy * 0.78);
      ctx.stroke();
      ctx.restore();
    }
    const tex = new TH.CanvasTexture(c);
    if (TH.SRGBColorSpace) tex.colorSpace = TH.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  const { colTex, bumpTex } = makeBarkTextures();
  const barkMat = new TH.MeshStandardMaterial({
    map: colTex,
    bumpMap: bumpTex,
    bumpScale: 0.075,
    roughness: 0.92,
    metalness: 0.02
  });

  // ---------------------------------------------------------------------------
  // 3. MATHEMATICAL TAPERED TUBE BUILDER (supports root buttress fluting!)
  // ---------------------------------------------------------------------------
  function buildTaperedBranch(points, rStart, rEnd, tubularSegs = 16, radialSegs = 10, fluteStrength = 0) {
    const curve = new TH.CatmullRomCurve3(points.map(p => new TH.Vector3(p[0], p[1], p[2])));
    const frames = curve.computeFrenetFrames(tubularSegs, false);
    const verts = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      const P = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];
      // Smooth botanical taper + flared base if fluteStrength > 0
      const baseFlare = fluteStrength > 0 ? Math.exp(-t * 7.8) * 0.88 : 0;
      const rBase = (rStart * (1 - t) + rEnd * t) * (1 + baseFlare);

      for (let j = 0; j <= radialSegs; j++) {
        const u = j / radialSegs;
        const theta = u * Math.PI * 2;
        // Continuous sculpted vertical buttress ridges built cleanly into trunk base
        let flute = 1.0;
        if (fluteStrength > 0) {
          const decay = Math.exp(-t * 5.5);
          flute += decay * fluteStrength * (0.14 * Math.cos(theta * 9 + 0.4) + 0.06 * Math.sin(theta * 15 + 1.1));
        }
        // Subtle organic bark warp along length
        flute += 0.035 * Math.sin(theta * 5 + t * 9.0);
        const r = rBase * flute;

        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const vx = P.x + r * (cosT * N.x + sinT * B.x);
        const vy = P.y + r * (cosT * N.y + sinT * B.y);
        const vz = P.z + r * (cosT * N.z + sinT * B.z);
        verts.push(vx, vy, vz);
        uvs.push(u * Math.max(1, rBase * 3.8), t * (curve.getLength() * 0.42));
      }
    }

    const row = radialSegs + 1;
    for (let i = 0; i < tubularSegs; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + j + 1;
        const d = i * row + j + 1;
        indices.push(a, d, b);
        indices.push(b, d, c);
      }
    }

    const geo = new TH.BufferGeometry();
    geo.setAttribute('position', new TH.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new TH.Mesh(geo, barkMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return { mesh, curve };
  }

  // ---------------------------------------------------------------------------
  // 4. MAIN FLUTED TRUNK + EXPOSED GRIPPING SURFACE ROOTS (image_970a23.jpg)
  // ---------------------------------------------------------------------------
  const trunkPts = [
    [0.0, -0.05, 0.0],
    [0.01, 1.55, 0.0],
    [-0.02, 3.15, -0.01],
    [0.0, 4.55, 0.0],
    [-0.06, 6.20, 0.04],
    [-0.08, 8.10, -0.04],
    [0.02, 9.60, 0.02]
  ];
  const trunk = buildTaperedBranch(trunkPts, 0.54, 0.22, 34, 28, 1.05);
  g.add(trunk.mesh);

  // Continuous fluted bell-shaped root buttress is sculpted directly into the trunk base (matches image_971960.jpg)

  // ---------------------------------------------------------------------------
  // 5. SIGNATURE BRANCHING SYSTEM (matches image_970a05.jpg & image_970a23.jpg)
  // ---------------------------------------------------------------------------
  const canopyTips = [];
  function addLimb(pts, r0, r1, tSeg = 14, rSeg = 9, addTip = true) {
    const br = buildTaperedBranch(pts, r0, r1, tSeg, rSeg, 0);
    g.add(br.mesh);
    if (addTip) {
      const end = pts[pts.length - 1];
      canopyTips.push({ pos: new TH.Vector3(end[0], end[1], end[2]), r: 1.05 + rnd() * 0.65 });
      if (pts.length >= 3) {
        const mid = pts[pts.length - 2];
        canopyTips.push({ pos: new TH.Vector3(mid[0], mid[1], mid[2]), r: 0.78 + rnd() * 0.42 });
      }
    }
    return br.curve;
  }

  // Iconic HORIZONTAL LIMBS raised to match image_971960.jpg (clear above character & ladder!)
  addLimb([[0.0, 3.05, 0.0], [1.45, 3.22, 0.10], [3.10, 3.32, 0.06], [4.65, 3.65, -0.12]], 0.23, 0.075, 18, 12);
  addLimb([[1.50, 3.24, 0.10], [2.65, 3.95, 0.80], [3.95, 4.85, 1.35]], 0.14, 0.045);
  addLimb([[0.0, 3.68, 0.0], [1.65, 3.88, -0.30], [3.20, 4.45, -0.82], [4.85, 5.55, -1.10]], 0.22, 0.065, 18, 12);
  addLimb([[0.0, 3.40, 0.0], [-1.55, 3.65, 0.20], [-3.25, 3.92, 0.15], [-4.75, 4.65, -0.20]], 0.23, 0.075, 18, 12);
  addLimb([[-1.60, 3.68, 0.18], [-2.85, 4.75, 1.10], [-3.95, 5.85, 1.65]], 0.13, 0.045);

  // Upper PRIMARY BOUGHS fanning out in all 360° directions leaving sky windows!
  const primaryDefs = [
    [[0.0, 4.65, 0.0], [1.30, 6.25, 0.35], [2.65, 8.15, 0.85], [3.95, 9.75, 1.15]],
    [[0.0, 4.75, 0.0], [-1.45, 6.55, -0.35], [-2.85, 8.45, -0.80], [-4.15, 10.15, -0.95]],
    [[0.0, 4.95, 0.0], [0.45, 6.85, 1.65], [1.05, 8.65, 2.75], [1.65, 9.95, 3.45]],
    [[0.0, 5.05, 0.0], [-0.55, 6.95, -1.75], [-1.25, 8.75, -2.85], [-1.65, 10.25, -3.35]],
    [[-0.08, 6.65, 0.05], [-0.95, 8.55, 0.85], [-1.95, 10.55, 1.35], [-2.55, 11.95, 1.55]],
    [[0.08, 6.85, -0.04], [1.05, 8.75, -0.85], [2.05, 10.65, -1.45], [2.65, 12.05, -1.75]],
    [[0.0, 7.85, 0.0], [0.35, 9.95, 0.45], [0.15, 12.05, 0.25], [-0.15, 13.35, -0.10]],
    [[0.0, 5.85, 0.0], [1.85, 7.25, 1.75], [3.25, 8.55, 2.65]],
    [[0.0, 5.75, 0.0], [-1.95, 7.15, 1.55], [-3.35, 8.45, 2.45]],
    [[0.0, 6.05, 0.0], [1.75, 7.45, -1.85], [3.15, 8.75, -2.85]],
    [[0.0, 5.95, 0.0], [-1.85, 7.35, -1.75], [-3.25, 8.65, -2.65]]
  ];

  for (const pts of primaryDefs) {
    const c = addLimb(pts, 0.23, 0.06, 14, 9, true);
    // Add 2 secondary fork limbs per primary bough
    for (const fT of [0.42, 0.70]) {
      const origin = c.getPointAt(fT);
      const ang = rnd() * Math.PI * 2;
      const spread = 1.1 + rnd() * 1.15;
      const up = 0.9 + rnd() * 1.1;
      const p1 = [origin.x, origin.y, origin.z];
      const p2 = [origin.x + Math.cos(ang) * spread * 0.55, origin.y + up * 0.55, origin.z + Math.sin(ang) * spread * 0.55];
      const p3 = [origin.x + Math.cos(ang) * spread, origin.y + up, origin.z + Math.sin(ang) * spread];
      addLimb([p1, p2, p3], 0.11, 0.035, 8, 6, true);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. HYBRID VOLUMETRIC SCULPTED FOLIAGE CLUMPS (image_970a05.jpg)
  // ---------------------------------------------------------------------------
  const clumpMat = new TH.MeshStandardMaterial({
    color: '#7da834',
    roughness: 0.86,
    metalness: 0.0,
    vertexColors: true
  });

  function makeDisplacedClumpGeo(radius, seedOffset) {
    const geo = new TH.IcosahedronGeometry(radius, 2);
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cDark = new TH.Color('#2d421a');
    const cMid = new TH.Color('#5f8728');
    const cSun = new TH.Color('#95c43a');
    const tmp = new TH.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const len = Math.sqrt(x * x + y * y + z * z) || 1;
      const nx = x / len, ny = y / len, nz = z / len;
      // Multi-frequency lumpy botanical displacement
      const d = 1.0
        + 0.24 * Math.sin(nx * 4.5 + seedOffset) * Math.cos(ny * 4.2 - seedOffset * 0.7)
        + 0.14 * Math.sin(nz * 8.1 + nx * 6.3 + seedOffset * 1.3);
      pos.setXYZ(i, x * d, y * d * 0.88, z * d);
      // Sunlit top / deep shaded bottom coloring matching reference photos
      const hFrac = Math.max(0, Math.min(1, (ny * 0.5 + 0.5) * 0.85 + (nx * 0.15)));
      if (hFrac < 0.45) tmp.copy(cDark).lerp(cMid, hFrac / 0.45);
      else tmp.copy(cMid).lerp(cSun, (hFrac - 0.45) / 0.55);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new TH.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // Generate 3 reusable clump variations for speed & organic variety
  const clumpGeos = [
    makeDisplacedClumpGeo(1.0, 1.3),
    makeDisplacedClumpGeo(1.0, 4.7),
    makeDisplacedClumpGeo(1.0, 9.2)
  ];

  // Fill clumps around branch tips — deliberately keeping open pockets for sky!
  const placedClumps = [];
  for (let i = 0; i < canopyTips.length; i++) {
    const tip = canopyTips[i];
    const subCount = tip.r > 1.2 ? 3 : 2;
    for (let s = 0; s < subCount; s++) {
      const ang = rnd() * Math.PI * 2;
      const dist = s === 0 ? 0.08 : (0.55 + rnd() * 0.65);
      const px = tip.pos.x + Math.cos(ang) * dist;
      const py = tip.pos.y + (rnd() - 0.35) * 0.65;
      const pz = tip.pos.z + Math.sin(ang) * dist;
      const sc = tip.r * (0.62 + rnd() * 0.42);
      const m = new TH.Mesh(clumpGeos[(i + s) % clumpGeos.length], clumpMat);
      m.position.set(px, py, pz);
      m.scale.set(sc * (0.95 + rnd() * 0.25), sc * (0.72 + rnd() * 0.22), sc * (0.95 + rnd() * 0.25));
      m.rotation.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      placedClumps.push({ x: px, y: py, z: pz, r: sc });
    }
  }

  // ---------------------------------------------------------------------------
  // 7. DENSE INSTANCED ALPHA-CUTOUT BROADLEAF CLUSTERS (image_970a1f.jpg)
  // ---------------------------------------------------------------------------
  const leafTex = makeLeafClusterTex();
  const leafMat = new TH.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.40,
    side: TH.DoubleSide,
    roughness: 0.72,
    metalness: 0.0
  });
  const cardGeo = new TH.PlaneGeometry(0.92, 0.92);
  const cardsPerClump = 14;
  const totalCards = placedClumps.length * cardsPerClump;
  const inst = new TH.InstancedMesh(cardGeo, leafMat, totalCards);
  inst.castShadow = true;
  inst.receiveShadow = true;
  // Critical JJ Stine skill rule for InstancedMesh foliage visibility at all camera angles
  inst.userData.ndSkip = true;
  inst.frustumCulled = false;

  const dummy = new TH.Object3D();
  const col = new TH.Color();
  const palette = ['#446121', '#5a8029', '#77a630', '#96c43b', '#abd645'];
  let idx = 0;

  for (const cl of placedClumps) {
    for (let k = 0; k < cardsPerClump; k++) {
      // Fibonacci-like jittered shell wrapping each sculpted clump
      const u = rnd() * 2 - 1;
      const phi = rnd() * Math.PI * 2;
      const sq = Math.sqrt(1 - u * u);
      const rr = cl.r * (0.78 + rnd() * 0.44);
      const lx = cl.x + sq * Math.cos(phi) * rr;
      const ly = cl.y + u * rr * 0.85;
      const lz = cl.z + sq * Math.sin(phi) * rr;

      dummy.position.set(lx, ly, lz);
      dummy.rotation.set((rnd() - 0.5) * 1.9, rnd() * Math.PI * 2, (rnd() - 0.5) * 1.9);
      const sc = 0.65 + rnd() * 0.75;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);

      // Sunlit outer/upper leaves brighter yellow-green, inner lower deeper forest green
      const shadeIdx = Math.min(palette.length - 1, Math.max(0, Math.floor(((u + 1) * 0.5) * 3.8 + rnd() * 1.5)));
      col.set(palette[shadeIdx]);
      inst.setColorAt(idx, col);
      idx++;
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  g.add(inst);

  return g;
}

return { id: ASSET_META.id, label: ASSET_META.label, category: ASSET_META.category, buildAsset };
})();
const _sceneMod = (function(){
const ASSET_META = {
  id: 'crash_tree_roadside_scene',
  label: 'Scene: Giant Oak Roadside ("Days Since Last Crash 7" + HD Car + Grass)',
  category: 'environment'
};
function buildAsset(THREE) {
  const TH = THREE;
  const g = new TH.Group();
  g.name = ASSET_META.id;
  g.userData.noSpin = true;

  let _seed = 7771217;
  const rnd = () => ((_seed = (_seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  function mkTex(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new TH.CanvasTexture(c);
    if (TH.SRGBColorSpace) t.colorSpace = TH.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  // 1. EXACT KANTO ESKINITA / MEADOW TRAIL GLSL SKY DOME (blue gradient + painted FBM cumulus clouds)
  const skyGeo = new TH.SphereGeometry(260, 48, 32);
  const skyMat = new TH.ShaderMaterial({
    side: TH.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uSkyZenith: { value: new TH.Color('#4a91e8') },
      uSkyMid: { value: new TH.Color('#8cc7f5') },
      uSkyHorizon: { value: new TH.Color('#e0f2fc') },
      uCloudBright: { value: new TH.Color('#fffffd') },
      uCloudDark: { value: new TH.Color('#b3c9e3') },
      uSunDir: { value: new TH.Vector3(0.32, 0.52, -0.78).normalize() },
      uSunColor: { value: new TH.Color('#fff2d6') },
      uSunStrength: { value: 0.45 },
      uCloudOpacity: { value: 0.94 },
      uStarAmt: { value: 0 }
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSkyZenith;
      uniform vec3 uSkyMid;
      uniform vec3 uSkyHorizon;
      uniform vec3 uCloudBright;
      uniform vec3 uCloudDark;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunStrength;
      uniform float uCloudOpacity;
      uniform float uStarAmt;
      varying vec3 vWorldDir;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 6; i++) {
          v += a * noise(p);
          p = rot * p * 2.03 + vec2(17.1, 31.7);
          a *= 0.5;
        }
        return v;
      }
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.28, h));
        sky = mix(sky, uSkyZenith, smoothstep(0.22, 0.85, h));

        vec3 sDir = normalize(uSunDir);
        float sunDot = max(dot(d, sDir), 0.0);
        float sunHalo = pow(sunDot, 7.0) * 0.42 + pow(sunDot, 42.0) * 0.52;
        float sunDisk = smoothstep(0.9986, 0.9995, sunDot);
        sky += uSunColor * (sunHalo * uSunStrength + sunDisk * (0.65 + uSunStrength * 0.85));

        if (d.y > 0.015) {
          vec2 uv = d.xz / (d.y + 0.14) * 1.35 + vec2(uTime * 0.012, uTime * 0.004);
          vec2 warp = vec2(fbm(uv * 0.8 + 1.3), fbm(uv * 0.8 + 7.9));
          float n = fbm(uv * 1.15 + warp * 0.55);
          float detail = fbm(uv * 3.4 - warp * 0.3);
          float density = smoothstep(0.46, 0.78, n * 0.82 + detail * 0.24);
          float lightSample = fbm(uv * 1.15 + warp * 0.55 + vec2(0.08, 0.08));
          float shade = clamp((n - lightSample) * 3.2 + 0.62, 0.0, 1.0);
          vec3 cloudCol = mix(uCloudDark, uCloudBright, shade);
          cloudCol += uSunColor * pow(sunDot, 5.0) * uSunStrength * 0.38;
          sky = mix(sky, cloudCol, density * smoothstep(0.015, 0.16, d.y) * uCloudOpacity);
        }
        float mist = exp(-abs(d.y) * 11.0);
        sky = mix(sky, uSkyHorizon, mist * 0.45);
        gl_FragColor = vec4(sky, 1.0);
      }
    `
  });
  const skyDome = new TH.Mesh(skyGeo, skyMat);
  skyDome.name = 'eskinita_sky_dome';
  skyDome.userData.ndSkip = true;
  skyDome.frustumCulled = false;
  g.add(skyDome);

  // ---------------------------------------------------------------------------
  // 2. SUNLIT GRASS GROUND + GOLDEN DISTANT FIELD + ASPHALT ROAD
  // ---------------------------------------------------------------------------
  const mSeed = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
  const grassTex = mkTex(512, 512, (tg, w, h) => {
    const drawWrap = (fn, x, y, pad) => {
      for (let ox = -w; ox <= w; ox += w) {
        for (let oy = -h; oy <= h; oy += h) {
          if (x + ox >= -pad && x + ox <= w + pad && y + oy >= -pad && y + oy <= h + pad) fn(x + ox, y + oy);
        }
      }
    };
    tg.fillStyle = '#dce5c6';
    tg.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      const x = mSeed(i * 3.17 + 1) * w, y = mSeed(i * 7.13 + 2) * h;
      const rx = 16 + mSeed(i * 11.3) * 42, ry = rx * (0.45 + mSeed(i * 5.7) * 0.45);
      const ang = mSeed(i * 13.1) * Math.PI;
      const p = mSeed(i * 9.7);
      const col = p > 0.68 ? 'rgba(166,220,86,0.28)' : p > 0.42 ? 'rgba(116,174,52,0.24)' : p > 0.20 ? 'rgba(196,162,96,0.24)' : 'rgba(138,112,66,0.20)';
      drawWrap((px, py) => {
        tg.save(); tg.translate(px, py); tg.rotate(ang);
        tg.fillStyle = col; tg.beginPath(); tg.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); tg.fill();
        tg.restore();
      }, x, y, rx + 4);
    }
    for (let i = 0; i < 1600; i++) {
      const x = mSeed(i * 4.31 + 5) * w, y = mSeed(i * 6.73 + 8) * h;
      const l = mSeed(i * 2.91);
      const len = 3 + mSeed(i * 8.17) * 8;
      const ang = (mSeed(i * 12.3) - 0.5) * 1.1 - Math.PI * 0.5;
      tg.strokeStyle = l > 0.62 ? 'rgba(222,246,122,0.42)' : l > 0.32 ? 'rgba(128,186,54,0.34)' : 'rgba(92,126,42,0.26)';
      tg.lineWidth = 1.1 + mSeed(i * 5.13) * 1.4;
      tg.lineCap = 'round';
      drawWrap((px, py) => {
        tg.beginPath(); tg.moveTo(px, py);
        tg.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len);
        tg.stroke();
      }, x, y, 14);
    }
    for (let i = 0; i < 360; i++) {
      const x = mSeed(i * 15.3 + 3) * w, y = mSeed(i * 19.7 + 7) * h;
      const r = 0.9 + mSeed(i * 3.9) * 2.4;
      const p = mSeed(i * 6.1);
      tg.fillStyle = p > 0.55 ? 'rgba(246,238,205,0.52)' : p > 0.25 ? 'rgba(168,136,88,0.42)' : 'rgba(96,74,46,0.36)';
      drawWrap((px, py) => {
        tg.beginPath(); tg.ellipse(px, py, r * 1.3, r * 0.85, mSeed(i * 2.3) * 3, 0, Math.PI * 2); tg.fill();
      }, x, y, 6);
    }
  });
  grassTex.wrapS = grassTex.wrapT = TH.RepeatWrapping;
  grassTex.repeat.set(44, 44);

  const ground = new TH.Mesh(
    new TH.PlaneGeometry(360, 360),
    new TH.MeshStandardMaterial({ map: grassTex, color: 0x7eb935, roughness: 0.88, metalness: 0.0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 0);
  ground.receiveShadow = true;
  g.add(ground);

  const fieldTex = mkTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#dfca60';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = (y % 12 === 0) ? 'rgba(176,146,42,0.32)' : 'rgba(248,236,140,0.30)';
      ctx.fillRect(0, y, w, 3);
    }
  });
  fieldTex.wrapS = TH.RepeatWrapping;
  fieldTex.repeat.set(22, 8);
  const fieldPlane = new TH.Mesh(
    new TH.PlaneGeometry(360, 140),
    new TH.MeshStandardMaterial({ map: fieldTex, roughness: 0.95 })
  );
  fieldPlane.rotation.x = -Math.PI / 2;
  fieldPlane.position.set(0, 0.02, -78);
  fieldPlane.receiveShadow = true;
  g.add(fieldPlane);

  const roadTex = mkTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5a5e64';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(rnd() * w, rnd() * h, 3, 2);
    }
    ctx.fillStyle = '#8b8375';
    ctx.fillRect(0, 0, w, 46);
    ctx.fillRect(0, h - 46, w, 46);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 56, w, 12);
    ctx.fillRect(0, h - 68, w, 12);
    ctx.fillStyle = '#f4c430';
    ctx.fillRect(0, h / 2 - 14, w, 9);
    ctx.fillRect(0, h / 2 + 5, w, 9);
  });
  roadTex.wrapS = TH.RepeatWrapping;
  roadTex.repeat.set(22, 1);
  const roadMesh = new TH.Mesh(
    new TH.PlaneGeometry(360, 5.2),
    new TH.MeshStandardMaterial({ map: roadTex, roughness: 0.86 })
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.03, 3.85);
  roadMesh.receiveShadow = true;
  g.add(roadMesh);

  // ---------------------------------------------------------------------------
  // 2B. EXACT MEADOW TRAIL ULTRA-SLENDER CROSSED-CARD GRASS TUFTS (Tall + Short Layers)
  const createTuftTex = (seedOff, bladeCount, isTall) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 384;
    const tg = c.getContext('2d');
    tg.clearRect(0, 0, 256, 384);
    for (let i = 0; i < bladeCount; i++) {
      const s = seedOff + i * 19.7;
      const frac = i / Math.max(1, bladeCount - 1);
      const centerOff = frac - 0.5;
      const spread = isTall ? 38 : 56;
      const bx = 128 + centerOff * spread + (mSeed(s * 2.1) - 0.5) * 10;
      const by = 384;
      const isHero = isTall && (Math.abs(centerOff) < 0.28 || i === 1 || i === bladeCount - 2);
      const h = isTall
        ? (isHero ? 265 + mSeed(s * 3.7) * 108 : 85 + mSeed(s * 3.7) * 115)
        : (68 + mSeed(s * 3.7) * 105);
      const lean = centerOff * (isTall ? 64 : 82) + (mSeed(s * 5.3) - 0.5) * 28;
      const cx = bx + lean * 0.26, cy = by - h * 0.56;
      const tx = bx + lean, ty = Math.max(4, by - h);
      const hw = isTall ? (isHero ? 2.4 + mSeed(s * 4.9) * 1.3 : 1.8 + mSeed(s * 4.9) * 1.2) : (2.0 + mSeed(s * 4.9) * 1.4);
      const gr = tg.createLinearGradient(bx, by, tx, ty);
      gr.addColorStop(0.00, '#557a1d');
      gr.addColorStop(0.32, '#7eab28');
      gr.addColorStop(0.68, '#a6c93a');
      gr.addColorStop(1.00, '#c7da58');
      tg.fillStyle = gr;
      tg.beginPath();
      tg.moveTo(bx - hw, by);
      tg.quadraticCurveTo(cx - hw * 0.38, cy, tx, ty);
      tg.quadraticCurveTo(cx + hw * 0.38, cy, bx + hw, by);
      tg.closePath();
      tg.fill();
    }
    const t = new TH.CanvasTexture(c);
    if (TH.SRGBColorSpace) t.colorSpace = TH.SRGBColorSpace;
    t.minFilter = TH.LinearMipmapLinearFilter;
    t.magFilter = TH.LinearFilter;
    return t;
  };
  const tallTuftTex = createTuftTex(11, 9, true);
  const shortTuftTex = createTuftTex(47, 8, false);

  const makeCrossCardGeo = (w, h) => {
    const g1 = new TH.PlaneGeometry(w, h); g1.translate(0, h * 0.5, 0);
    const g2 = new TH.PlaneGeometry(w, h); g2.rotateY(Math.PI * 0.5); g2.translate(0, h * 0.5, 0);
    const p1 = g1.attributes.position.array, p2 = g2.attributes.position.array;
    const u1 = g1.attributes.uv.array, u2 = g2.attributes.uv.array;
    const i1 = g1.index.array, i2 = g2.index.array;
    const pos = new Float32Array(p1.length + p2.length);
    pos.set(p1, 0); pos.set(p2, p1.length);
    const uv = new Float32Array(u1.length + u2.length);
    uv.set(u1, 0); uv.set(u2, u1.length);
    const idx = new Uint16Array(i1.length + i2.length);
    idx.set(i1, 0);
    const off = p1.length / 3;
    for (let k = 0; k < i2.length; k++) idx[i1.length + k] = i2[k] + off;
    const mg = new TH.BufferGeometry();
    mg.setAttribute('position', new TH.BufferAttribute(pos, 3));
    mg.setAttribute('uv', new TH.BufferAttribute(uv, 2));
    mg.setIndex(new TH.BufferAttribute(idx, 1));
    mg.computeVertexNormals();
    return mg;
  };

  const tallCardGeo = makeCrossCardGeo(0.76, 1.48);
  const shortCardGeo = makeCrossCardGeo(0.78, 0.68);
  const tallMat = new TH.MeshBasicMaterial({ map: tallTuftTex, alphaTest: 0.30, side: TH.DoubleSide, color: 0xffffff });
  const shortMat = new TH.MeshBasicMaterial({ map: shortTuftTex, alphaTest: 0.30, side: TH.DoubleSide, color: 0xffffff });

  const MAX_TALL = 520;
  const MAX_SHORT = 860;
  const tallInst = new TH.InstancedMesh(tallCardGeo, tallMat, MAX_TALL);
  const shortInst = new TH.InstancedMesh(shortCardGeo, shortMat, MAX_SHORT);
  tallInst.userData.ndSkip = true; tallInst.frustumCulled = false;
  shortInst.userData.ndSkip = true; shortInst.frustumCulled = false;

  const dm = new TH.Object3D();
  const tDark = new TH.Color('#d5ebb0'), tMid = new TH.Color('#eef8d8'), tBright = new TH.Color('#ffffe8'), tmpC = new TH.Color();
  let ti = 0, si = 0;
  const inCar = (px, pz) => px > 0.30 && px < 5.80 && pz > -0.60 && pz < 1.95;
  const putTuft = (inst, idx, px, pz, w, h, ct) => {
    if (inCar(px, pz)) return false;
    dm.position.set(px, -0.02, pz);
    dm.rotation.set(0, rnd() * Math.PI * 2, 0);
    dm.scale.set(w, h, w);
    dm.updateMatrix();
    inst.setMatrixAt(idx, dm.matrix);
    tmpC.copy(tDark).lerp(tMid, Math.min(1, ct * 1.32));
    if (ct > 0.58) tmpC.lerp(tBright, (ct - 0.58) / 0.42);
    inst.setColorAt(idx, tmpC);
    return true;
  };

  // Foreground lush meadow ribbon along the highway (wide x: -48..+48, z: 6.5..14.0)
  for (let i = 0; i < 340 && ti < MAX_TALL; i++) {
    const px = -48 + rnd() * 96;
    const pz = 6.55 + Math.pow(rnd(), 1.35) * 9.5;
    if (putTuft(tallInst, ti, px, pz, 0.78 + rnd() * 0.52, 0.60 + rnd() * 0.72, rnd())) ti++;
  }
  for (let i = 0; i < 520 && si < MAX_SHORT; i++) {
    const px = -52 + rnd() * 104;
    const pz = 6.45 + Math.pow(rnd(), 1.25) * 14.0;
    if (putTuft(shortInst, si, px, pz, 0.76 + rnd() * 0.60, 0.60 + rnd() * 0.58, rnd())) si++;
  }
  // Background verge behind the road, hugging tree base & sign & fence (wide x: -48..+48, z: -7.5..1.3)
  for (let i = 0; i < 150 && ti < MAX_TALL; i++) {
    const px = -48 + rnd() * 96;
    const pz = -7.6 + rnd() * 8.8;
    if (putTuft(tallInst, ti, px, pz, 0.70 + rnd() * 0.44, 0.50 + rnd() * 0.56, rnd())) ti++;
  }
  for (let i = 0; i < 310 && si < MAX_SHORT; i++) {
    const px = -52 + rnd() * 104;
    const pz = -7.8 + rnd() * 9.0;
    if (putTuft(shortInst, si, px, pz, 0.72 + rnd() * 0.54, 0.55 + rnd() * 0.54, rnd())) si++;
  }
  // Extra ring hugging the oak tree roots & sign poles
  for (let i = 0; i < 30 && ti < MAX_TALL; i++) {
    const a = rnd() * Math.PI * 2, r = 0.55 + rnd() * 1.45;
    if (putTuft(tallInst, ti, -0.35 + Math.cos(a) * r, -0.45 + Math.sin(a) * r, 0.72 + rnd() * 0.35, 0.55 + rnd() * 0.55, rnd())) ti++;
  }
  for (let i = 0; i < 30 && si < MAX_SHORT; i++) {
    const a = rnd() * Math.PI * 2, r = 0.45 + rnd() * 1.65;
    if (putTuft(shortInst, si, -0.35 + Math.cos(a) * r, -0.45 + Math.sin(a) * r, 0.78 + rnd() * 0.42, 0.58 + rnd() * 0.48, rnd())) si++;
  }

  tallInst.count = ti; tallInst.instanceMatrix.needsUpdate = true; if (tallInst.instanceColor) tallInst.instanceColor.needsUpdate = true;
  shortInst.count = si; shortInst.instanceMatrix.needsUpdate = true; if (shortInst.instanceColor) shortInst.instanceColor.needsUpdate = true;
  g.add(shortInst);
  g.add(tallInst);

  // ---------------------------------------------------------------------------
  // 3. "DAYS SINCE LAST CRASH / 7" ROADSIDE SIGN (LEFT OF TREE)
  // ---------------------------------------------------------------------------
  const signTex = mkTex(384, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(14, 14, w - 28, 152);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '900 44px Arial, sans-serif';
    ctx.fillText('DAYS SINCE', w / 2, 82);
    ctx.font = '900 40px Arial, sans-serif';
    ctx.fillText('LAST CRASH', w / 2, 134);
    ctx.fillStyle = '#26292e';
    ctx.fillRect(28, 190, w - 56, 294);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(28, 336, w - 56, 3);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 250px Impact, Arial Black, sans-serif';
    ctx.fillText('7', w / 2, 428);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  const signGrp = new TH.Group();
  const poleMat = new TH.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.45, metalness: 0.55 });
  for (const px of [-0.36, 0.36]) {
    const pole = new TH.Mesh(new TH.CylinderGeometry(0.032, 0.032, 2.35, 10), poleMat);
    pole.position.set(px, 1.175, 0);
    pole.castShadow = true;
    signGrp.add(pole);
  }
  const signBoard = new TH.Mesh(
    new TH.BoxGeometry(1.18, 1.56, 0.06),
    [
      new TH.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }),
      new TH.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }),
      new TH.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }),
      new TH.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }),
      new TH.MeshStandardMaterial({ map: signTex, roughness: 0.38 }),
      new TH.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.55 })
    ]
  );
  signBoard.position.set(0, 1.92, 0.03);
  signBoard.castShadow = true;
  signGrp.add(signBoard);
  signGrp.position.set(-1.72, 0, 0.55);
  g.add(signGrp);

  // ---------------------------------------------------------------------------
  // 4. SCULPTED BLUE WAGON / HATCHBACK CAR (ExtrudeGeometry + 5-Spoke Rims!)
  // ---------------------------------------------------------------------------
  const car = new TH.Group();
  const bodyMat = new TH.MeshStandardMaterial({ color: '#2778e0', roughness: 0.24, metalness: 0.32 });
  const trimMat = new TH.MeshStandardMaterial({ color: '#1a202c', roughness: 0.52, metalness: 0.28 });
  const glassMat = new TH.MeshStandardMaterial({ color: '#dceeff', roughness: 0.10, metalness: 0.15, transparent: true, opacity: 0.72 });
  const seatMat = new TH.MeshStandardMaterial({ color: '#334155', roughness: 0.86 });
  const chromeMat = new TH.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.22, metalness: 0.82 });
  const headMat = new TH.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 0.45, roughness: 0.18 });
  const tailMat = new TH.MeshStandardMaterial({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.3, roughness: 0.25 });

  // Sculpted lower body side profile (rounded nose on left, sleek wagon rear on right)
  const carW = 1.62;
  const shape = new TH.Shape();
  shape.moveTo(-2.15, 0.28);
  shape.lineTo(2.05, 0.28);
  shape.quadraticCurveTo(2.18, 0.30, 2.18, 0.48);
  shape.lineTo(2.12, 0.94);
  shape.quadraticCurveTo(2.06, 1.00, 1.88, 1.00);
  shape.lineTo(-0.98, 1.00);
  shape.quadraticCurveTo(-1.38, 0.96, -1.96, 0.76);
  shape.quadraticCurveTo(-2.22, 0.66, -2.24, 0.46);
  shape.quadraticCurveTo(-2.24, 0.30, -2.15, 0.28);

  const bodyGeo = new TH.ExtrudeGeometry(shape, {
    depth: carW,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.05,
    bevelSegments: 3
  });
  bodyGeo.translate(0, 0, -carW / 2);
  const bodyMesh = new TH.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  car.add(bodyMesh);

  // Dark lower rocker trim & front/rear bumpers
  const skirt = new TH.Mesh(new TH.BoxGeometry(4.32, 0.10, carW + 0.14), trimMat);
  skirt.position.set(-0.04, 0.30, 0);
  car.add(skirt);
  const fBumper = new TH.Mesh(new TH.BoxGeometry(0.18, 0.22, carW + 0.14), trimMat);
  fBumper.position.set(-2.26, 0.36, 0);
  car.add(fBumper);
  const rBumper = new TH.Mesh(new TH.BoxGeometry(0.18, 0.24, carW + 0.14), trimMat);
  rBumper.position.set(2.18, 0.37, 0);
  car.add(rBumper);

  // Door seam lines + silver door handles (front & rear doors on both sides)
  for (const sz of [-carW / 2 - 0.086, carW / 2 + 0.086]) {
    for (const sx of [-0.72, 0.28, 1.24]) {
      const seam = new TH.Mesh(new TH.BoxGeometry(0.016, 0.64, 0.01), trimMat);
      seam.position.set(sx, 0.66, sz);
      car.add(seam);
    }
    for (const hx of [0.06, 1.02]) {
      const hdl = new TH.Mesh(new TH.BoxGeometry(0.16, 0.036, 0.03), chromeMat);
      hdl.position.set(hx, 0.85, sz);
      car.add(hdl);
    }
    // Side mirror
    const mir = new TH.Mesh(new TH.BoxGeometry(0.16, 0.11, 0.18), trimMat);
    mir.position.set(-0.76, 1.06, sz + (sz > 0 ? 0.08 : -0.08));
    car.add(mir);
  }

  // Headlights & taillights
  for (const lz of [-0.56, 0.56]) {
    const hl = new TH.Mesh(new TH.BoxGeometry(0.08, 0.15, 0.30), headMat);
    hl.position.set(-2.22, 0.62, lz);
    car.add(hl);
    const tl = new TH.Mesh(new TH.BoxGeometry(0.08, 0.22, 0.28), tailMat);
    tl.position.set(2.15, 0.72, lz);
    car.add(tl);
  }

  // Tall dark-framed wagon greenhouse cabin (matches image_972160.jpg!)
  const cabRoof = new TH.Mesh(new TH.BoxGeometry(2.96, 0.11, carW - 0.04), trimMat);
  cabRoof.position.set(0.56, 1.66, 0);
  cabRoof.castShadow = true;
  car.add(cabRoof);

  const glassCore = new TH.Mesh(new TH.BoxGeometry(2.84, 0.60, carW - 0.10), glassMat);
  glassCore.position.set(0.56, 1.32, 0);
  car.add(glassCore);

  // Clean black A/B/C/D window pillars
  for (const [px, ang] of [[-0.98, -0.52], [-0.08, 0], [0.92, 0], [1.96, 0.10]]) {
    for (const pz of [-(carW / 2 - 0.05), carW / 2 - 0.05]) {
      const pil = new TH.Mesh(new TH.BoxGeometry(0.08, 0.70, 0.07), trimMat);
      pil.position.set(px, 1.32, pz);
      pil.rotation.z = ang;
      car.add(pil);
    }
  }
  // Windshield panel
  const wsh = new TH.Mesh(new TH.BoxGeometry(0.84, 0.05, carW - 0.08), glassMat);
  wsh.position.set(-1.14, 1.31, 0);
  wsh.rotation.z = 0.88;
  car.add(wsh);

  // Interior molded seats & headrests visible through the bright glass
  for (const sx of [-0.28, 0.68]) {
    const back = new TH.Mesh(new TH.BoxGeometry(0.42, 0.44, 1.05), seatMat);
    back.position.set(sx, 1.15, 0);
    car.add(back);
    for (const hz of [-0.28, 0.28]) {
      const hr = new TH.Mesh(new TH.BoxGeometry(0.18, 0.16, 0.24), seatMat);
      hr.position.set(sx + 0.06, 1.44, hz);
      car.add(hr);
    }
  }

  // Dark wheel arch wells + detailed 5-spoke silver alloy wheels
  const archMat = new TH.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 });
  const tireMat = new TH.MeshStandardMaterial({ color: '#18181b', roughness: 0.88 });
  for (const wx of [-1.40, 1.34]) {
    for (const wz of [-carW / 2 - 0.02, carW / 2 + 0.02]) {
      const arch = new TH.Mesh(new TH.CylinderGeometry(0.43, 0.43, 0.26, 20), archMat);
      arch.rotation.x = Math.PI / 2;
      arch.position.set(wx, 0.37, wz * 0.96);
      car.add(arch);

      const wg = new TH.Group();
      const tire = new TH.Mesh(new TH.CylinderGeometry(0.37, 0.37, 0.26, 24), tireMat);
      tire.rotation.x = Math.PI / 2; tire.castShadow = true; wg.add(tire);
      const rim = new TH.Mesh(new TH.CylinderGeometry(0.24, 0.24, 0.27, 20), chromeMat);
      rim.rotation.x = Math.PI / 2; wg.add(rim);
      const inner = new TH.Mesh(new TH.CylinderGeometry(0.19, 0.19, 0.275, 16), archMat);
      inner.rotation.x = Math.PI / 2; wg.add(inner);
      // 5 silver alloy spokes!
      for (let sp = 0; sp < 5; sp++) {
        const spoke = new TH.Mesh(new TH.BoxGeometry(0.055, 0.40, 0.04), chromeMat);
        spoke.rotation.z = (sp / 5) * Math.PI;
        spoke.position.z = wz > 0 ? 0.13 : -0.13;
        wg.add(spoke);
      }
      const hub = new TH.Mesh(new TH.CylinderGeometry(0.075, 0.075, 0.285, 12), trimMat);
      hub.rotation.x = Math.PI / 2; wg.add(hub);
      wg.position.set(wx, 0.37, wz + (wz > 0 ? 0.04 : -0.04));
      car.add(wg);
    }
  }
  car.position.set(2.95, 0, 0.65);
  g.add(car);

  // ---------------------------------------------------------------------------
  // 5. EMBED TALL FLUTED GIANT ROADSIDE OAK TREE AT (x = -0.35, z = -0.45)
  // ---------------------------------------------------------------------------
  const oakDef = (typeof window !== 'undefined' && (window.__EMBEDDED_CUSTOM_PROPS__ || []).find(p => p.id === 'ricks_giant_oak_tree'));
  if (oakDef && typeof oakDef.buildAsset === 'function') {
    const oak = oakDef.buildAsset(TH);
    oak.position.set(-0.35, 0, -0.45);
    g.add(oak);
  }


  // ---------------------------------------------------------------------------
  // 6. RUSTIC WOODEN RANCH FENCE + COUNTRYSIDE TREELINE & SHRUBS (Open World Feel)
  // ---------------------------------------------------------------------------
  const fenceGroup = new TH.Group();
  fenceGroup.name = 'ranch_fence';
  const postMat = new TH.MeshStandardMaterial({ color: 0x6b533b, roughness: 0.94 });
  const railMat = new TH.MeshStandardMaterial({ color: 0x7c6247, roughness: 0.92 });
  const postGeo = new TH.BoxGeometry(0.16, 1.35, 0.16);
  const fenceZ = -8.2;
  const fPosts = new TH.InstancedMesh(postGeo, postMat, 65);
  const fDm = new TH.Object3D();
  for (let i = 0; i < 65; i++) {
    fDm.position.set(-128 + i * 4.0, 0.65, fenceZ);
    fDm.rotation.set(0, 0, (rnd() - 0.5) * 0.04);
    fDm.scale.set(1, 0.95 + rnd() * 0.12, 1);
    fDm.updateMatrix();
    fPosts.setMatrixAt(i, fDm.matrix);
  }
  fPosts.instanceMatrix.needsUpdate = true;
  fPosts.castShadow = true;
  fenceGroup.add(fPosts);

  const railGeo = new TH.BoxGeometry(256, 0.09, 0.07);
  for (const ry of [0.45, 0.92]) {
    const rail = new TH.Mesh(railGeo, railMat);
    rail.position.set(0, ry, fenceZ + 0.06);
    rail.castShadow = true;
    fenceGroup.add(rail);
  }
  g.add(fenceGroup);

  // Surrounding countryside trees BUILT DIRECTLY FROM SKILL TREE ASSETS (zero crude icosahedron balls!)
  const bgTreeSpots = [
    // Flanking left down the highway
    [-19, -2.8, 1.05], [-29, -5.5, 1.18], [-42, -1.8, 0.96], [-56, -6.2, 1.25], [-74, -4.0, 1.32],
    [-26, 11.5, 0.92], [-44, 14.2, 1.15], [-64, 12.8, 1.28], [-88, 16.0, 1.35],
    // Flanking right down the highway
    [22, -3.2, 1.08], [34, -5.8, 1.22], [48, -2.4, 0.98], [64, -6.5, 1.30], [82, -4.2, 1.24],
    [28, 12.2, 0.95], [46, 15.0, 1.18], [68, 13.4, 1.26], [92, 17.5, 1.38],
    // Distant horizon treeline behind the golden wheat field (z: -32..-92)
    [-95, -42, 1.65], [-76, -54, 1.75], [-58, -48, 1.45], [-42, -64, 1.85], [-24, -58, 1.55],
    [-8, -72, 1.80], [12, -62, 1.50], [28, -74, 1.90], [46, -55, 1.60], [66, -66, 1.78],
    [86, -46, 1.58], [108, -58, 1.82],
    // Mid-far right & left filler groves
    [-54, -24, 1.22], [-34, -28, 1.08], [36, -26, 1.16], [58, -22, 1.28],
    [-16, 26, 1.12], [14, 28, 1.06], [38, 30, 1.22], [-38, 32, 1.25]
  ];

  const skillTreeIds = [
    'broadleaf_oak_tree',
    'toon_tree_malaki',
    'toon_tree_mayabong',
    'toon_leafy_tree',
    'toon_tree_payat'
  ];
  const treeProtos = [];
  const allProps = (typeof window !== 'undefined' && Array.isArray(window.__EMBEDDED_CUSTOM_PROPS__))
    ? window.__EMBEDDED_CUSTOM_PROPS__
    : [];
  for (const tid of skillTreeIds) {
    const mod = allProps.find((p) => p && p.id === tid);
    if (mod && typeof mod.buildAsset === 'function') {
      try {
        const proto = mod.buildAsset(TH);
        proto.traverse((ch) => {
          if (ch.isInstancedMesh) {
            ch.userData.ndSkip = true;
            ch.frustumCulled = false;
          }
          if (ch.isMesh) {
            ch.castShadow = true;
          }
        });
        treeProtos.push({ id: tid, proto });
      } catch (e) {}
    }
  }

  const groveGroup = new TH.Group();
  groveGroup.name = 'skill_countryside_trees';
  if (treeProtos.length > 0) {
    bgTreeSpots.forEach(([tx, tz, sc], idx) => {
      const pick = treeProtos[(idx * 3 + Math.floor(rnd() * treeProtos.length)) % treeProtos.length];
      const tClone = pick.proto.clone(true);
      const s = sc * (0.90 + rnd() * 0.24);
      tClone.position.set(tx, 0, tz);
      tClone.rotation.y = rnd() * Math.PI * 2;
      tClone.scale.set(s, s * (0.92 + rnd() * 0.18), s);
      groveGroup.add(tClone);
    });
  }
  g.add(groveGroup);

  return g;
}

return { id: ASSET_META.id, label: ASSET_META.label, category: ASSET_META.category, buildAsset };
})();
window.__PINOY_BAHAY_PACK__ = (window.__PINOY_BAHAY_PACK__ || []).concat([_oakMod, _sceneMod]);
})();
