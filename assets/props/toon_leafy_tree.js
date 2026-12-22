export const ASSET_META = {
  id: 'toon_leafy_tree',
  label: 'Toon Leafy Tree (Puno)',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 7331;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Greyish-brown painted bark texture with vertical grooves
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#624f52';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 75; i++) {
    const x = rand() * 256;
    const w = 1.5 + rand() * 4.0;
    bctx.fillStyle = rand() > 0.42 ? '#342729' : '#7b6669';
    bctx.globalAlpha = 0.4 + rand() * 0.45;
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + (rand() - 0.5) * 8, 85, x + (rand() - 0.5) * 8, 170, x + (rand() - 0.5) * 5, 256);
    bctx.lineWidth = w;
    bctx.strokeStyle = bctx.fillStyle;
    bctx.stroke();
  }
  bctx.globalAlpha = 1;
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping;
  barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.colorSpace = THREE.SRGBColorSpace;

  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.92,
    metalness: 0.02
  });
  const outlineMat = new THREE.MeshBasicMaterial({
    color: '#141218',
    side: THREE.BackSide
  });

  const addOutlinedMesh = (parent, geo, mat, outScale = 1.06) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    const out = new THREE.Mesh(geo, outlineMat);
    out.scale.set(outScale, 1.01, outScale);
    parent.add(out);
    return mesh;
  };

  // 2. Trunk & Clearly Visible Y-Fork (matching the stepped joint + Y-split in reference)
  const rootBase = new THREE.Group();
  addOutlinedMesh(rootBase, new THREE.CylinderGeometry(0.24, 0.30, 0.28, 10), barkMat, 1.07);
  rootBase.position.y = 0.14;
  grp.add(rootBase);

  const lowerTrunk = new THREE.Group();
  addOutlinedMesh(lowerTrunk, new THREE.CylinderGeometry(0.185, 0.245, 1.65, 10), barkMat, 1.07);
  lowerTrunk.position.y = 1.08;
  grp.add(lowerTrunk);

  const upperTrunk = new THREE.Group();
  addOutlinedMesh(upperTrunk, new THREE.CylinderGeometry(0.155, 0.175, 0.55, 10), barkMat, 1.08);
  upperTrunk.position.y = 2.16;
  grp.add(upperTrunk);

  // Y-Fork Branches (visible below the canopy)
  const branchSpecs = [
    { x: -0.36, y: 2.72, z: 0.02, rz: 0.62, rx: 0.04, rTop: 0.085, rBot: 0.135, len: 1.08 },
    { x: 0.38, y: 2.70, z: -0.02, rz: -0.58, rx: -0.05, rTop: 0.08, rBot: 0.13, len: 1.08 },
    { x: 0.02, y: 2.75, z: -0.26, rz: -0.05, rx: -0.48, rTop: 0.075, rBot: 0.115, len: 0.98 }
  ];
  for (const b of branchSpecs) {
    const bg = new THREE.Group();
    addOutlinedMesh(bg, new THREE.CylinderGeometry(b.rTop, b.rBot, b.len, 8), barkMat, 1.09);
    bg.position.set(b.x, b.y, b.z);
    bg.rotation.set(b.rx, 0, b.rz);
    grp.add(bg);
  }

  // 3. Helper to paint crisp, pointed leaf-cluster textures (NO round balls!)
  const makeLeafClusterTex = (count, maxR, minLen, maxLen, colors) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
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
      ctx.strokeStyle = '#091809';
      ctx.stroke();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // Dense inner foliage cluster texture + airy outer leaf-fringe texture
  const denseLeafTex = makeLeafClusterTex(
    68, 86, 20, 38,
    ['#0f2d0f', '#143b13', '#194717', '#1e531b', '#123311']
  );
  const outerLeafTex = makeLeafClusterTex(
    34, 96, 16, 32,
    ['#153d14', '#1d4f1a', '#255f21', '#2c6e26', '#113010']
  );

  // 4. Pure-Leaf Canopy (100% overlapping leaf cards, zero smooth spheres!)
  const canopy = new THREE.Group();
  canopy.position.set(0, 3.85, 0);
  grp.add(canopy);

  // Organic multi-lobed tree crown centers (above the Y-fork)
  const lobes = [
    { x: 0.0, y: 0.15, z: 0.0, rx: 1.15, ry: 0.88, rz: 1.05 },
    { x: -0.95, y: -0.05, z: 0.12, rx: 0.92, ry: 0.78, rz: 0.88 },
    { x: 0.95, y: 0.02, z: 0.08, rx: 0.94, ry: 0.80, rz: 0.88 },
    { x: 0.05, y: 0.68, z: -0.08, rx: 0.98, ry: 0.74, rz: 0.90 },
    { x: -0.45, y: 0.45, z: 0.52, rx: 0.82, ry: 0.68, rz: 0.78 },
    { x: 0.48, y: 0.42, z: -0.45, rx: 0.84, ry: 0.68, rz: 0.78 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const denseMat = new THREE.MeshStandardMaterial({
    map: denseLeafTex,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0
  });
  const outerMat = new THREE.MeshStandardMaterial({
    map: outerLeafTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.0
  });

  const dummy = new THREE.Object3D();

  // Inner dense leaf clusters (180 cards)
  const innerCount = 180;
  const innerMesh = new THREE.InstancedMesh(cardGeo, denseMat, innerCount);
  innerMesh.castShadow = true;
  innerMesh.receiveShadow = true;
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
    const sc = 0.85 + rand() * 0.45;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    innerMesh.setMatrixAt(i, dummy.matrix);
  }
  innerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(innerMesh);

  // Outer feathery leaf-fringe cards (105 cards)
  const outerCount = 105;
  const outerMesh = new THREE.InstancedMesh(cardGeo, outerMat, outerCount);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  for (let i = 0; i < outerCount; i++) {
    const lobe = lobes[i % lobes.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.85 + rand() * 0.35;
    dummy.position.set(
      lobe.x + Math.sin(v) * Math.cos(u) * lobe.rx * r,
      lobe.y + Math.cos(v) * lobe.ry * r,
      lobe.z + Math.sin(v) * Math.sin(u) * lobe.rz * r
    );
    dummy.rotation.set((rand() - 0.5) * 2.2, rand() * Math.PI * 2, (rand() - 0.5) * 2.2);
    const sc = 0.78 + rand() * 0.5;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    outerMesh.setMatrixAt(i, dummy.matrix);
  }
  outerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(outerMesh);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 1.1) * 0.016;
    canopy.rotation.x = Math.cos(t * 0.85) * 0.01;
  };

  return grp;
}
