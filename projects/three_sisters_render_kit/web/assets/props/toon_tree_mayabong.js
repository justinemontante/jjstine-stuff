(function(global){
'use strict';
const ASSET_META = {
  id: 'toon_tree_mayabong',
  label: 'Toon Tree: Mayabong & Sunlit',
  category: 'prop'
};

function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 8841;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#5f4d4f';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 82; i++) {
    const x = rand() * 256;
    const w = 1.5 + rand() * 4.2;
    bctx.fillStyle = rand() > 0.42 ? '#312325' : '#796567';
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
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.colorSpace = THREE.SRGBColorSpace;

  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92, metalness: 0.02 });
  const outlineMat = new THREE.MeshBasicMaterial({ color: '#141218', side: THREE.BackSide });

  const addLimb = (rTop, rBot, len, px, py, pz, rx, ry, rz, outScale = 1.07) => {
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
  };

  // Low-forked twin-stem trunk + 6 wide spreading branches
  addLimb(0.28, 0.38, 0.34, 0, 0.17, 0, 0, 0, 0, 1.065);
  addLimb(0.22, 0.29, 1.20, 0, 0.88, 0, 0, 0, 0, 1.065);

  // Twin main forks + 4 spreading sub-branches
  const branches = [
    [-0.36, 1.92, 0.05, 0.05, 0, 0.42, 0.15, 0.21, 1.35],
    [0.38, 1.90, -0.05, -0.05, 0, -0.44, 0.15, 0.21, 1.35],
    [-0.95, 2.68, 0.18, 0.15, 0, 0.88, 0.08, 0.13, 1.05],
    [-0.55, 2.78, -0.35, -0.42, 0, 0.35, 0.08, 0.125, 0.95],
    [0.98, 2.65, -0.15, -0.12, 0, -0.86, 0.08, 0.13, 1.05],
    [0.52, 2.78, 0.38, 0.42, 0, -0.32, 0.08, 0.125, 0.95]
  ];
  for (const [px, py, pz, rx, ry, rz, rt, rb, len] of branches) {
    addLimb(rt, rb, len, px, py, pz, rx, ry, rz, 1.09);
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
      const wid = len * (0.27 + rand() * 0.14);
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

  const denseTex = makeLeafClusterTex(70, 86, 20, 36, ['#103210', '#164215', '#1d531a', '#246320']);
  const sunlitTex = makeLeafClusterTex(38, 96, 16, 32, ['#1d4f1a', '#266321', '#317828', '#3c8a2f', '#174015']);

  const canopy = new THREE.Group();
  canopy.position.set(0, 3.45, 0);
  grp.add(canopy);

  const lobes = [
    { x: -1.10, y: -0.15, z: 0.15, rx: 1.15, ry: 0.85, rz: 1.05 },
    { x: 1.12, y: -0.18, z: -0.12, rx: 1.15, ry: 0.85, rz: 1.05 },
    { x: 0.0, y: 0.45, z: 0.0, rx: 1.32, ry: 0.92, rz: 1.15 },
    { x: -0.55, y: 0.35, z: -0.70, rx: 1.05, ry: 0.78, rz: 0.95 },
    { x: 0.58, y: 0.32, z: 0.68, rx: 1.05, ry: 0.78, rz: 0.95 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.20, 1.20);
  const denseMat = new THREE.MeshStandardMaterial({ map: denseTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.88 });
  const outerMat = new THREE.MeshStandardMaterial({ map: sunlitTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.84 });
  const dummy = new THREE.Object3D();

  const innerMesh = new THREE.InstancedMesh(cardGeo, denseMat, 240);
  innerMesh.castShadow = true; innerMesh.receiveShadow = true;
  for (let i = 0; i < 240; i++) {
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
    const sc = 0.84 + rand() * 0.48;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    innerMesh.setMatrixAt(i, dummy.matrix);
  }
  innerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(innerMesh);

  const outerMesh = new THREE.InstancedMesh(cardGeo, outerMat, 140);
  outerMesh.castShadow = true; outerMesh.receiveShadow = true;
  for (let i = 0; i < 140; i++) {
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
    const sc = 0.78 + rand() * 0.52;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    outerMesh.setMatrixAt(i, dummy.matrix);
  }
  outerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(outerMesh);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 1.0) * 0.015;
    canopy.rotation.x = Math.cos(t * 0.8) * 0.01;
  };

  return grp;
}

global.ASSET_TOON_TREE_MAYABONG = { ASSET_META: ASSET_META, buildAsset: buildAsset };
})(window);
