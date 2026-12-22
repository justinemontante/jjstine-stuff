(function(global){
'use strict';
const ASSET_META = {
  id: 'broadleaf_oak_tree',
  label: 'Broadleaf Oak / Narra Tree',
  category: 'prop'
};

function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 6419;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Furrowed Dark-Brown Bark Texture (semi-realistic ridges)
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#4a372c';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 110; i++) {
    const x = rand() * 256;
    const w = 1.2 + rand() * 3.8;
    bctx.fillStyle = rand() > 0.42 ? '#291d16' : '#695143';
    bctx.globalAlpha = 0.4 + rand() * 0.45;
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + (rand() - 0.5) * 9, 85, x + (rand() - 0.5) * 9, 170, x + (rand() - 0.5) * 6, 256);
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
    roughness: 0.90,
    metalness: 0.03
  });

  const addBranch = (rTop, rBot, len, px, py, pz, rx, ry, rz) => {
    const geo = new THREE.CylinderGeometry(rTop, rBot, len, 10);
    const m = new THREE.Mesh(geo, barkMat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
    return m;
  };

  // Flared, fluted root base + sturdy short trunk
  addBranch(0.32, 0.54, 0.55, 0, 0.275, 0, 0, 0, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6 + 0.2;
    addBranch(0.09, 0.18, 0.72, Math.cos(a) * 0.26, 0.26, Math.sin(a) * 0.26, Math.sin(a) * 0.52, 0, -Math.cos(a) * 0.52);
  }
  addBranch(0.24, 0.33, 1.35, 0, 1.12, 0, 0, 0, 0.02);

  // Spreading interior limbs & visible twigs peeking through the dome canopy
  const limbs = [
    [-0.55, 2.15, 0.12, 0.12, 0, 0.78, 0.10, 0.18, 1.45],
    [0.58, 2.12, -0.10, -0.10, 0, -0.76, 0.10, 0.18, 1.48],
    [0.05, 2.22, -0.52, -0.68, 0, -0.05, 0.09, 0.16, 1.38],
    [-0.10, 2.20, 0.52, 0.68, 0, 0.12, 0.09, 0.16, 1.35],
    [-1.25, 2.65, 0.28, 0.20, 0, 1.05, 0.045, 0.085, 1.15],
    [1.28, 2.62, -0.22, -0.18, 0, -1.02, 0.045, 0.085, 1.15],
    [-0.78, 2.95, -0.58, -0.55, 0, 0.58, 0.04, 0.075, 1.05],
    [0.82, 2.92, 0.55, 0.52, 0, -0.55, 0.04, 0.075, 1.05],
    [-0.18, 3.15, 0.05, 0.08, 0, 0.22, 0.05, 0.09, 1.25],
    [0.22, 3.18, -0.08, -0.08, 0, -0.20, 0.05, 0.09, 1.25]
  ];
  for (const [px, py, pz, rx, ry, rz, rt, rb, len] of limbs) {
    addBranch(rt, rb, len, px, py, pz, rx, ry, rz);
  }

  // 2. Broadleaf Lobed / Rosette Leaf Cluster Texture (Oak / Narra style)
  const makeBroadleafTex = (rosetteCount, maxR, leafScale, colors) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const drawBroadLeaf = (x, y, ang, len, wid, col) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      // Broad oval/lobed leaf silhouette
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(len * 0.25, -wid * 0.9, len * 0.65, -wid * 1.05, len * 0.92, -wid * 0.25);
      ctx.quadraticCurveTo(len * 1.06, 0, len * 0.92, wid * 0.25);
      ctx.bezierCurveTo(len * 0.65, wid * 1.05, len * 0.25, wid * 0.9, 0, 0);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = 'rgba(18, 36, 14, 0.65)';
      ctx.stroke();

      // Subtle central vein
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(len * 0.78, 0);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(130, 175, 90, 0.25)';
      ctx.stroke();
      ctx.restore();
    };

    for (let i = 0; i < rosetteCount; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * maxR;
      const rx = 128 + Math.cos(ang) * dist;
      const ry = 128 + Math.sin(ang) * dist;
      const blades = 4 + Math.floor(rand() * 3);
      const baseA = rand() * Math.PI * 2;
      for (let b = 0; b < blades; b++) {
        const la = baseA + (b / blades) * Math.PI * 2 + (rand() - 0.5) * 0.35;
        const len = (16 + rand() * 14) * leafScale;
        const wid = len * (0.42 + rand() * 0.14);
        const col = colors[Math.floor(rand() * colors.length)];
        drawBroadLeaf(rx, ry, la, len, wid, col);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const innerBroadTex = makeBroadleafTex(22, 78, 1.05, ['#1a3515', '#22441b', '#2b5421', '#356327']);
  const outerBroadTex = makeBroadleafTex(14, 88, 0.95, ['#2a5220', '#386829', '#467d31', '#54913b', '#23451b']);

  // 3. Wide Dome-Shaped Canopy (low flat-ish skirt, lush rounded top)
  const canopy = new THREE.Group();
  canopy.position.set(0, 2.95, 0);
  grp.add(canopy);

  const domeLobes = [
    { x: 0.0, y: 0.35, z: 0.0, rx: 1.55, ry: 1.05, rz: 1.45 },
    { x: -1.35, y: -0.32, z: 0.15, rx: 1.15, ry: 0.72, rz: 1.05 },
    { x: 1.38, y: -0.30, z: -0.10, rx: 1.15, ry: 0.72, rz: 1.05 },
    { x: 0.05, y: -0.28, z: 1.25, rx: 1.12, ry: 0.70, rz: 1.02 },
    { x: -0.05, y: -0.28, z: -1.25, rx: 1.12, ry: 0.70, rz: 1.02 },
    { x: -0.78, y: 0.55, z: -0.62, rx: 1.05, ry: 0.85, rz: 0.98 },
    { x: 0.80, y: 0.55, z: 0.62, rx: 1.05, ry: 0.85, rz: 0.98 },
    { x: 0.0, y: 1.05, z: 0.0, rx: 1.12, ry: 0.76, rz: 1.05 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const innerMat = new THREE.MeshStandardMaterial({
    map: innerBroadTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0
  });
  const outerMat = new THREE.MeshStandardMaterial({
    map: outerBroadTex,
    alphaTest: 0.44,
    side: THREE.DoubleSide,
    roughness: 0.84,
    metalness: 0.0
  });
  const dummy = new THREE.Object3D();

  const innerCount = 310;
  const innerMesh = new THREE.InstancedMesh(cardGeo, innerMat, innerCount);
  innerMesh.castShadow = true;
  innerMesh.receiveShadow = true;
  for (let i = 0; i < innerCount; i++) {
    const lobe = domeLobes[i % domeLobes.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = Math.pow(rand(), 0.45) * 0.88;
    dummy.position.set(
      lobe.x + Math.sin(v) * Math.cos(u) * lobe.rx * r,
      lobe.y + Math.cos(v) * lobe.ry * r,
      lobe.z + Math.sin(v) * Math.sin(u) * lobe.rz * r
    );
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const sc = 0.82 + rand() * 0.48;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    innerMesh.setMatrixAt(i, dummy.matrix);
  }
  innerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(innerMesh);

  const outerCount = 175;
  const outerMesh = new THREE.InstancedMesh(cardGeo, outerMat, outerCount);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  for (let i = 0; i < outerCount; i++) {
    const lobe = domeLobes[i % domeLobes.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.86 + rand() * 0.32;
    dummy.position.set(
      lobe.x + Math.sin(v) * Math.cos(u) * lobe.rx * r,
      lobe.y + Math.cos(v) * lobe.ry * r,
      lobe.z + Math.sin(v) * Math.sin(u) * lobe.rz * r
    );
    dummy.rotation.set((rand() - 0.5) * 2.2, rand() * Math.PI * 2, (rand() - 0.5) * 2.2);
    const sc = 0.76 + rand() * 0.48;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    outerMesh.setMatrixAt(i, dummy.matrix);
  }
  outerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(outerMesh);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 0.85) * 0.011;
    canopy.rotation.x = Math.cos(t * 0.65) * 0.008;
  };

  return grp;
}

global.ASSET_BROADLEAF_OAK_TREE = { ASSET_META: ASSET_META, buildAsset: buildAsset };
})(window);
