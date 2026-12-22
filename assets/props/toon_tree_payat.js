export const ASSET_META = {
  id: 'toon_tree_payat',
  label: 'Toon Tree: Mataas & Slim',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 5529;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#655355';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const x = rand() * 256;
    const w = 1.2 + rand() * 3.5;
    bctx.fillStyle = rand() > 0.45 ? '#35282a' : '#7d696c';
    bctx.globalAlpha = 0.4 + rand() * 0.45;
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + (rand() - 0.5) * 6, 85, x + (rand() - 0.5) * 6, 170, x + (rand() - 0.5) * 4, 256);
    bctx.lineWidth = w;
    bctx.strokeStyle = bctx.fillStyle;
    bctx.stroke();
  }
  bctx.globalAlpha = 1;
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.colorSpace = THREE.SRGBColorSpace;

  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92, metalness: 0.02 });
  const outlineMat = new THREE.MeshBasicMaterial({ color: '#141218', side: THREE.BackSide });

  const addLimb = (rTop, rBot, len, px, py, pz, rx, ry, rz, outScale = 1.075) => {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(rTop, rBot, len, 9);
    const m = new THREE.Mesh(geo, barkMat);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    const o = new THREE.Mesh(geo, outlineMat);
    o.scale.set(outScale, 1.01, outScale);
    g.add(o);
    g.position.set(px, py, pz);
    g.rotation.set(rx, ry, rz);
    grp.add(g);
  };

  // Tall slender trunk with subtle natural curve
  addLimb(0.18, 0.25, 0.30, 0, 0.15, 0, 0, 0, 0, 1.08);
  addLimb(0.145, 0.185, 1.85, 0.03, 1.20, 0, 0, 0, -0.03, 1.08);
  addLimb(0.115, 0.140, 1.15, 0.04, 2.65, 0, 0.02, 0, 0.04, 1.09);

  // 4 Primary + 4 Secondary branches higher up
  const branches = [
    [-0.28, 3.45, 0.04, 0.05, 0, 0.55, 0.065, 0.105, 1.05],
    [0.30, 3.40, -0.04, -0.05, 0, -0.52, 0.065, 0.105, 1.05],
    [0.02, 3.55, -0.25, -0.48, 0, -0.05, 0.06, 0.095, 0.95],
    [-0.04, 3.50, 0.24, 0.45, 0, 0.08, 0.055, 0.09, 0.90],
    [-0.62, 3.95, 0.12, 0.12, 0, 0.72, 0.04, 0.065, 0.68],
    [0.64, 3.92, -0.10, -0.12, 0, -0.68, 0.04, 0.065, 0.68]
  ];
  for (const [px, py, pz, rx, ry, rz, rt, rb, len] of branches) {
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
      const wid = len * (0.25 + rand() * 0.13);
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

  const denseTex = makeLeafClusterTex(66, 84, 18, 34, ['#0f2d0f', '#143a13', '#1a4918', '#1f541c']);
  const outerTex = makeLeafClusterTex(34, 94, 15, 28, ['#164015', '#1f521c', '#286423', '#307429']);

  const canopy = new THREE.Group();
  canopy.position.set(0, 4.45, 0);
  grp.add(canopy);

  const lobes = [
    { x: 0.0, y: 0.25, z: 0.0, rx: 0.92, ry: 1.05, rz: 0.90 },
    { x: -0.68, y: -0.15, z: 0.10, rx: 0.76, ry: 0.75, rz: 0.74 },
    { x: 0.70, y: -0.10, z: -0.08, rx: 0.78, ry: 0.76, rz: 0.74 },
    { x: 0.02, y: 0.85, z: 0.02, rx: 0.80, ry: 0.82, rz: 0.78 },
    { x: 0.0, y: 0.05, z: -0.62, rx: 0.72, ry: 0.72, rz: 0.72 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.05, 1.05);
  const denseMat = new THREE.MeshStandardMaterial({ map: denseTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.88 });
  const outerMat = new THREE.MeshStandardMaterial({ map: outerTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85 });
  const dummy = new THREE.Object3D();

  const innerMesh = new THREE.InstancedMesh(cardGeo, denseMat, 165);
  innerMesh.castShadow = true; innerMesh.receiveShadow = true;
  for (let i = 0; i < 165; i++) {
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
    const sc = 0.82 + rand() * 0.42;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    innerMesh.setMatrixAt(i, dummy.matrix);
  }
  innerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(innerMesh);

  const outerMesh = new THREE.InstancedMesh(cardGeo, outerMat, 95);
  outerMesh.castShadow = true; outerMesh.receiveShadow = true;
  for (let i = 0; i < 95; i++) {
    const lobe = lobes[i % lobes.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.85 + rand() * 0.34;
    dummy.position.set(
      lobe.x + Math.sin(v) * Math.cos(u) * lobe.rx * r,
      lobe.y + Math.cos(v) * lobe.ry * r,
      lobe.z + Math.sin(v) * Math.sin(u) * lobe.rz * r
    );
    dummy.rotation.set((rand() - 0.5) * 2.2, rand() * Math.PI * 2, (rand() - 0.5) * 2.2);
    const sc = 0.75 + rand() * 0.45;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    outerMesh.setMatrixAt(i, dummy.matrix);
  }
  outerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(outerMesh);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 1.25) * 0.02;
    canopy.rotation.x = Math.cos(t * 0.95) * 0.012;
  };

  return grp;
}
