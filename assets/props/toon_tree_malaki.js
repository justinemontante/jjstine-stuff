export const ASSET_META = {
  id: 'toon_tree_malaki',
  label: 'Toon Tree: Malaki & Multi-Branch',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 9103;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Greyish-brown painted bark texture with deep vertical grooves
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#5e4b4e';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 256;
    const w = 1.5 + rand() * 4.5;
    bctx.fillStyle = rand() > 0.4 ? '#2f2224' : '#7a6568';
    bctx.globalAlpha = 0.42 + rand() * 0.45;
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + (rand() - 0.5) * 10, 85, x + (rand() - 0.5) * 10, 170, x + (rand() - 0.5) * 6, 256);
    bctx.lineWidth = w;
    bctx.strokeStyle = bctx.fillStyle;
    bctx.stroke();
  }
  bctx.globalAlpha = 1;
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping;
  barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.colorSpace = THREE.SRGBColorSpace;

  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92, metalness: 0.02 });
  const outlineMat = new THREE.MeshBasicMaterial({ color: '#141218', side: THREE.BackSide });

  const addLimb = (rTop, rBot, len, px, py, pz, rx, ry, rz, outScale = 1.065) => {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(rTop, rBot, len, 10);
    const m = new THREE.Mesh(geo, barkMat);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    const o = new THREE.Mesh(geo, outlineMat);
    o.scale.set(outScale, 1.01, outScale);
    g.add(o);
    g.position.set(px, py, pz);
    g.rotation.set(rx, ry, rz);
    grp.add(g);
    return g;
  };

  // Flared root buttresses + thick lower & upper trunk
  addLimb(0.36, 0.50, 0.40, 0, 0.20, 0, 0, 0, 0, 1.06);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.35;
    addLimb(0.11, 0.19, 0.65, Math.cos(a) * 0.26, 0.22, Math.sin(a) * 0.26, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55, 1.08);
  }
  addLimb(0.28, 0.37, 1.75, 0, 1.18, 0, 0, 0, 0.02, 1.065);
  addLimb(0.23, 0.27, 0.65, -0.03, 2.30, 0, 0, 0, 0.04, 1.07);

  // 5 Main Primary Branches + 8 Secondary Sub-Branches (visible under & between leaf crowns)
  const primary = [
    [-0.58, 2.95, 0.10, 0.08, 0, 0.74, 0.12, 0.20, 1.35],
    [0.62, 2.92, -0.08, -0.08, 0, -0.72, 0.12, 0.20, 1.38],
    [0.05, 3.05, -0.48, -0.58, 0, -0.08, 0.11, 0.18, 1.28],
    [-0.18, 3.02, 0.50, 0.56, 0, 0.25, 0.10, 0.17, 1.20],
    [0.08, 3.20, 0.02, 0.04, 0, -0.14, 0.11, 0.18, 1.15]
  ];
  for (const [px, py, pz, rx, ry, rz, rt, rb, len] of primary) {
    addLimb(rt, rb, len, px, py, pz, rx, ry, rz, 1.085);
  }

  const secondary = [
    [-1.25, 3.55, 0.25, 0.15, 0, 0.98, 0.06, 0.10, 0.95],
    [-0.85, 3.68, -0.22, -0.35, 0, 0.42, 0.06, 0.10, 0.88],
    [1.28, 3.52, -0.15, -0.12, 0, -0.95, 0.06, 0.10, 0.95],
    [0.88, 3.65, 0.28, 0.35, 0, -0.45, 0.06, 0.10, 0.88],
    [-0.28, 3.72, -0.95, -0.75, 0, 0.32, 0.055, 0.095, 0.85],
    [0.35, 3.70, -0.92, -0.72, 0, -0.35, 0.055, 0.095, 0.85],
    [-0.45, 3.62, 0.92, 0.72, 0, 0.40, 0.055, 0.09, 0.82],
    [0.35, 3.64, 0.90, 0.70, 0, -0.25, 0.055, 0.09, 0.82]
  ];
  for (const [px, py, pz, rx, ry, rz, rt, rb, len] of secondary) {
    addLimb(rt, rb, len, px, py, pz, rx, ry, rz, 1.10);
  }

  const makeLeafClusterTex = (count, maxR, minLen, maxLen, colors) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * maxR;
      const lx = 128 + Math.cos(ang) * dist;
      const ly = 128 + Math.sin(ang) * dist;
      const lAng = ang + (rand() - 0.5) * 1.4;
      const len = minLen + rand() * (maxLen - minLen);
      const wid = len * (0.26 + rand() * 0.14);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(lAng);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.48, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.48, wid, 0, 0);
      ctx.closePath();
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#081608';
      ctx.stroke();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const denseTex = makeLeafClusterTex(72, 86, 20, 38, ['#0e2b0e', '#133812', '#194717', '#1e531b', '#123311']);
  const outerTex = makeLeafClusterTex(36, 96, 16, 32, ['#153d14', '#1d4f1a', '#266122', '#2f7328', '#113010']);

  const canopy = new THREE.Group();
  canopy.position.set(0, 4.45, 0);
  grp.add(canopy);

  const lobes = [
    { x: 0.0, y: 0.35, z: 0.0, rx: 1.45, ry: 1.05, rz: 1.35 },
    { x: -1.45, y: -0.25, z: 0.20, rx: 1.25, ry: 0.95, rz: 1.15 },
    { x: 1.48, y: -0.22, z: 0.12, rx: 1.25, ry: 0.95, rz: 1.15 },
    { x: -0.15, y: -0.15, z: -1.25, rx: 1.20, ry: 0.90, rz: 1.10 },
    { x: 0.12, y: -0.18, z: 1.20, rx: 1.18, ry: 0.88, rz: 1.05 },
    { x: -0.75, y: 0.85, z: -0.45, rx: 1.15, ry: 0.85, rz: 1.05 },
    { x: 0.80, y: 0.82, z: 0.42, rx: 1.15, ry: 0.85, rz: 1.05 },
    { x: 0.0, y: 1.15, z: 0.0, rx: 1.22, ry: 0.82, rz: 1.10 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.28, 1.28);
  const denseMat = new THREE.MeshStandardMaterial({ map: denseTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.88 });
  const outerMat = new THREE.MeshStandardMaterial({ map: outerTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85 });
  const dummy = new THREE.Object3D();

  const innerCount = 270;
  const innerMesh = new THREE.InstancedMesh(cardGeo, denseMat, innerCount);
  innerMesh.castShadow = true; innerMesh.receiveShadow = true;
  for (let i = 0; i < innerCount; i++) {
    const lobe = lobes[i % lobes.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = Math.pow(rand(), 0.45) * 0.88;
    dummy.position.set(
      lobe.x + Math.sin(v) * Math.cos(u) * lobe.rx * r,
      lobe.y + Math.cos(v) * lobe.ry * r,
      lobe.z + Math.sin(v) * Math.sin(u) * lobe.rz * r
    );
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const sc = 0.85 + rand() * 0.5;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    innerMesh.setMatrixAt(i, dummy.matrix);
  }
  innerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(innerMesh);

  const outerCount = 155;
  const outerMesh = new THREE.InstancedMesh(cardGeo, outerMat, outerCount);
  outerMesh.castShadow = true; outerMesh.receiveShadow = true;
  for (let i = 0; i < outerCount; i++) {
    const lobe = lobes[i % lobes.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.86 + rand() * 0.36;
    dummy.position.set(
      lobe.x + Math.sin(v) * Math.cos(u) * lobe.rx * r,
      lobe.y + Math.cos(v) * lobe.ry * r,
      lobe.z + Math.sin(v) * Math.sin(u) * lobe.rz * r
    );
    dummy.rotation.set((rand() - 0.5) * 2.2, rand() * Math.PI * 2, (rand() - 0.5) * 2.2);
    const sc = 0.78 + rand() * 0.55;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    outerMesh.setMatrixAt(i, dummy.matrix);
  }
  outerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(outerMesh);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 0.9) * 0.013;
    canopy.rotation.x = Math.cos(t * 0.7) * 0.009;
  };

  return grp;
}
