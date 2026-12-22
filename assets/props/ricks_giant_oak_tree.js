export const ASSET_META = {
  id: 'ricks_giant_oak_tree',
  label: 'Giant Roadside Oak Tree (HD Fluted Roots + Bark + Leaf Clusters)',
  category: 'environment'
};

export function buildAsset(THREE) {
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
