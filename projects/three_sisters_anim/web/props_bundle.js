window.__PROPS__ = window.__PROPS__ || {};
window.__PROPS__['coconut_palm_classic'] = (() => {


function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 3107;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Stepped Ring-Ridged Coconut Bark Texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 512;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#7d6c59';
  bctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 12) {
    bctx.fillStyle = '#998772';
    bctx.fillRect(0, y, 256, 4);
    bctx.fillStyle = '#3d3025';
    bctx.fillRect(0, y + 8, 256, 3);
  }
  for (let i = 0; i < 180; i++) {
    bctx.fillStyle = rand() > 0.5 ? 'rgba(45,34,25,0.35)' : 'rgba(175,160,142,0.28)';
    bctx.fillRect(rand() * 256, rand() * 512, 2 + rand() * 6, 3 + rand() * 8);
  }
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.repeat.set(1, 5);
  barkTex.colorSpace = THREE.SRGBColorSpace;
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92, metalness: 0.02 });

  // 2. Dense Fibrous Root Ball (matching image_2ec501.png)
  const rootGroup = new THREE.Group();
  const rootCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#5c4938', roughness: 0.96 })
  );
  rootCore.scale.set(1.1, 0.72, 1.1);
  rootCore.position.y = 0.14;
  rootCore.castShadow = true; rootCore.receiveShadow = true;
  rootGroup.add(rootCore);
  const rootStrands = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.008, 0.018, 0.36, 4),
    new THREE.MeshStandardMaterial({ color: '#8a7660', roughness: 0.95 }),
    68
  );
  const rd = new THREE.Object3D();
  for (let i = 0; i < 68; i++) {
    const a = rand() * Math.PI * 2;
    const rad = 0.16 + rand() * 0.24;
    rd.position.set(Math.cos(a) * rad, 0.06 + rand() * 0.16, Math.sin(a) * rad);
    rd.rotation.set((rand() - 0.5) * 1.4, a, (rand() - 0.5) * 1.4);
    const sc = 0.7 + rand() * 0.7;
    rd.scale.set(sc, sc, sc);
    rd.updateMatrix();
    rootStrands.setMatrixAt(i, rd.matrix);
  }
  rootStrands.instanceMatrix.needsUpdate = true;
  rootGroup.add(rootStrands);
  grp.add(rootGroup);

  // 3. 3D Ring-Ridged Curved Trunk (real stepped ridges along curve)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, 0),
    new THREE.Vector3(0.24, 1.35, 0.05),
    new THREE.Vector3(0.34, 2.75, 0.08),
    new THREE.Vector3(0.18, 4.05, 0.04),
    new THREE.Vector3(0.05, 5.10, 0)
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, 52, 0.16, 10, false);
  const pos = trunkGeo.attributes.position;
  const v = new THREE.Vector3();
  const cPt = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = Math.min(1, Math.max(0, v.y / 5.10));
    curve.getPointAt(t, cPt);
    const ringWave = 1.0 + 0.085 * ((t * 36) % 1);
    const taper = (1.26 - t * 0.66) * ringWave;
    v.sub(cPt).multiplyScalar(taper).add(cPt);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, barkMat);
  trunk.castShadow = true; trunk.receiveShadow = true;
  grp.add(trunk);

  // 4. Lush Feathery Pinnate Fronds with Golden-Tipped Highlights (image_2ec4ca.jpg)
  const makeFrondTex = (goldenTip = false) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.strokeStyle = goldenTip ? '#707b2e' : '#4a6b22';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(8, 128); ctx.lineTo(498, 128); ctx.stroke();

    const cols = goldenTip
      ? ['#476e1f', '#5e8726', '#7b9c2f', '#9ca836', '#3a5919']
      : ['#254a12', '#35661b', '#488224', '#5d992d', '#73a835'];

    for (let i = 0; i < 48; i++) {
      const t = i / 47;
      const x = 16 + t * 478;
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const len = 28 + env * 98;
      for (const side of [-1, 1]) {
        const ang = side * (0.65 + t * 0.44 + (rand() - 0.5) * 0.12);
        const w = 3.2 + env * 2.2;
        ctx.save();
        ctx.translate(x, 128);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -w, len, (rand() - 0.5) * 7);
        ctx.quadraticCurveTo(len * 0.45, w, 0, 0);
        ctx.closePath();
        ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
        ctx.fill();
        ctx.restore();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const freshMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(false), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(true), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.80 });

  const makeArchedFrondGeo = (length, width, droop) => {
    const geo = new THREE.PlaneGeometry(length, width, 12, 2);
    geo.translate(length / 2, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = x / length;
      p.setZ(i, Math.sin(t * Math.PI * 0.62) * 0.42 - Math.pow(t, 2.0) * droop - Math.abs(y) * 0.32);
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  };

  const crown = new THREE.Group();
  crown.position.set(0.05, 5.06, 0);
  grp.add(crown);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rand() * 0.4;
    const nut = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 10, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 ? '#618727' : '#7ba135', roughness: 0.55 })
    );
    nut.scale.set(0.95, 1.15, 0.95);
    nut.position.set(Math.cos(a) * 0.16, -0.07 - (i % 2) * 0.09, Math.sin(a) * 0.16);
    nut.castShadow = true;
    crown.add(nut);
  }

  const frondTiers = [
    { count: 7, pitch: 0.56, len: 2.05, wid: 1.08, droop: 0.65, gold: false },
    { count: 10, pitch: 0.14, len: 2.48, wid: 1.25, droop: 1.05, gold: false },
    { count: 7, pitch: -0.26, len: 2.30, wid: 1.16, droop: 1.38, gold: true }
  ];
  const frondMeshes = [];
  for (const tier of frondTiers) {
    const fGeo = makeArchedFrondGeo(tier.len, tier.wid, tier.droop);
    for (let i = 0; i < tier.count; i++) {
      const yaw = (i / tier.count) * Math.PI * 2 + rand() * 0.32;
      const fHolder = new THREE.Group();
      fHolder.rotation.y = yaw;
      const fMesh = new THREE.Mesh(fGeo, tier.gold ? goldMat : freshMat);
      fMesh.rotation.z = tier.pitch + (rand() - 0.5) * 0.14;
      fMesh.rotation.x = (rand() - 0.5) * 0.16;
      fMesh.castShadow = true;
      fHolder.add(fMesh);
      crown.add(fHolder);
      frondMeshes.push({ fMesh, baseZ: fMesh.rotation.z, phase: rand() * Math.PI * 2 });
    }
  }

  grp.userData.update = (t) => {
    crown.rotation.z = Math.sin(t * 1.1) * 0.022;
    for (const fm of frondMeshes) {
      fm.fMesh.rotation.z = fm.baseZ + Math.sin(t * 1.7 + fm.phase) * 0.035;
    }
  };

  return grp;
}

return buildAsset;
})();
window.__PROPS__['coconut_palm_tall_lean'] = (() => {


function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 4489;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 512;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#806f5d';
  bctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 11) {
    bctx.fillStyle = '#9c8b76';
    bctx.fillRect(0, y, 256, 3.5);
    bctx.fillStyle = '#3f3227';
    bctx.fillRect(0, y + 7, 256, 2.8);
  }
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.repeat.set(1, 7);
  barkTex.colorSpace = THREE.SRGBColorSpace;
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92 });

  // Dense fibrous root ball
  const rootCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.40, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#5c4938', roughness: 0.96 })
  );
  rootCore.scale.set(1.15, 0.72, 1.15);
  rootCore.position.set(-0.35, 0.14, 0);
  rootCore.castShadow = true; rootCore.receiveShadow = true;
  grp.add(rootCore);
  const rootStrands = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.008, 0.018, 0.38, 4),
    new THREE.MeshStandardMaterial({ color: '#8a7660', roughness: 0.95 }),
    72
  );
  const rd = new THREE.Object3D();
  for (let i = 0; i < 72; i++) {
    const a = rand() * Math.PI * 2;
    const rad = 0.18 + rand() * 0.26;
    rd.position.set(-0.35 + Math.cos(a) * rad, 0.06 + rand() * 0.16, Math.sin(a) * rad);
    rd.rotation.set((rand() - 0.5) * 1.4, a, (rand() - 0.5) * 1.4);
    const sc = 0.7 + rand() * 0.7;
    rd.scale.set(sc, sc, sc);
    rd.updateMatrix();
    rootStrands.setMatrixAt(i, rd.matrix);
  }
  rootStrands.instanceMatrix.needsUpdate = true;
  grp.add(rootStrands);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0.12, 0),
    new THREE.Vector3(-0.15, 1.65, 0.04),
    new THREE.Vector3(0.22, 3.35, 0.06),
    new THREE.Vector3(0.58, 5.05, 0.02),
    new THREE.Vector3(0.88, 6.48, 0)
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, 62, 0.165, 10, false);
  const pos = trunkGeo.attributes.position;
  const v = new THREE.Vector3();
  const cPt = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = Math.min(1, Math.max(0, v.y / 6.48));
    curve.getPointAt(t, cPt);
    const ringWave = 1.0 + 0.085 * ((t * 46) % 1);
    const taper = (1.28 - t * 0.70) * ringWave;
    v.sub(cPt).multiplyScalar(taper).add(cPt);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, barkMat);
  trunk.castShadow = true; trunk.receiveShadow = true;
  grp.add(trunk);

  const makeFrondTex = (goldenTip = false) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.strokeStyle = goldenTip ? '#707b2e' : '#4a6b22';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(8, 128); ctx.lineTo(498, 128); ctx.stroke();
    const cols = goldenTip
      ? ['#476e1f', '#5e8726', '#7b9c2f', '#9ca836', '#3a5919']
      : ['#254a12', '#35661b', '#488224', '#5d992d', '#73a835'];
    for (let i = 0; i < 48; i++) {
      const t = i / 47;
      const x = 16 + t * 478;
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const len = 28 + env * 98;
      for (const side of [-1, 1]) {
        const ang = side * (0.65 + t * 0.44 + (rand() - 0.5) * 0.12);
        const w = 3.2 + env * 2.2;
        ctx.save();
        ctx.translate(x, 128);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -w, len, (rand() - 0.5) * 7);
        ctx.quadraticCurveTo(len * 0.45, w, 0, 0);
        ctx.closePath();
        ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
        ctx.fill();
        ctx.restore();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const freshMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(false), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(true), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.80 });

  const makeArchedFrondGeo = (length, width, droop) => {
    const geo = new THREE.PlaneGeometry(length, width, 12, 2);
    geo.translate(length / 2, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = x / length;
      p.setZ(i, Math.sin(t * Math.PI * 0.62) * 0.45 - Math.pow(t, 2.0) * droop - Math.abs(y) * 0.32);
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  };

  const crown = new THREE.Group();
  crown.position.set(0.88, 6.45, 0);
  grp.add(crown);

  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand() * 0.3;
    const nut = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 ? '#628828' : '#7ea336', roughness: 0.55 })
    );
    nut.scale.set(0.95, 1.15, 0.95);
    nut.position.set(Math.cos(a) * 0.17, -0.07 - (i % 2) * 0.1, Math.sin(a) * 0.17);
    nut.castShadow = true;
    crown.add(nut);
  }

  const frondTiers = [
    { count: 8, pitch: 0.56, len: 2.15, wid: 1.12, droop: 0.68, gold: false },
    { count: 10, pitch: 0.14, len: 2.58, wid: 1.28, droop: 1.10, gold: false },
    { count: 7, pitch: -0.28, len: 2.38, wid: 1.18, droop: 1.42, gold: true }
  ];
  const frondMeshes = [];
  for (const tier of frondTiers) {
    const fGeo = makeArchedFrondGeo(tier.len, tier.wid, tier.droop);
    for (let i = 0; i < tier.count; i++) {
      const yaw = (i / tier.count) * Math.PI * 2 + rand() * 0.32;
      const fHolder = new THREE.Group();
      fHolder.rotation.y = yaw;
      const fMesh = new THREE.Mesh(fGeo, tier.gold ? goldMat : freshMat);
      fMesh.rotation.z = tier.pitch + (rand() - 0.5) * 0.14;
      fMesh.rotation.x = (rand() - 0.5) * 0.16;
      fMesh.castShadow = true;
      fHolder.add(fMesh);
      crown.add(fHolder);
      frondMeshes.push({ fMesh, baseZ: fMesh.rotation.z, phase: rand() * Math.PI * 2 });
    }
  }

  grp.userData.update = (t) => {
    crown.rotation.z = Math.sin(t * 1.05) * 0.025;
    for (const fm of frondMeshes) {
      fm.fMesh.rotation.z = fm.baseZ + Math.sin(t * 1.6 + fm.phase) * 0.038;
    }
  };

  return grp;
}

return buildAsset;
})();
window.__PROPS__['coconut_palm_twin'] = (() => {


function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 9913;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 512;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#7e6d5a';
  bctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 12) {
    bctx.fillStyle = '#998772';
    bctx.fillRect(0, y, 256, 4);
    bctx.fillStyle = '#3d3025';
    bctx.fillRect(0, y + 8, 256, 3);
  }
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.repeat.set(1, 5);
  barkTex.colorSpace = THREE.SRGBColorSpace;
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92 });

  // Dense fibrous root ball
  const rootCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#5c4938', roughness: 0.96 })
  );
  rootCore.scale.set(1.2, 0.68, 1.1);
  rootCore.position.y = 0.14;
  rootCore.castShadow = true; rootCore.receiveShadow = true;
  grp.add(rootCore);
  const rootStrands = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.008, 0.018, 0.38, 4),
    new THREE.MeshStandardMaterial({ color: '#8a7660', roughness: 0.95 }),
    76
  );
  const rd = new THREE.Object3D();
  for (let i = 0; i < 76; i++) {
    const a = rand() * Math.PI * 2;
    const rad = 0.20 + rand() * 0.28;
    rd.position.set(Math.cos(a) * rad, 0.06 + rand() * 0.16, Math.sin(a) * rad);
    rd.rotation.set((rand() - 0.5) * 1.4, a, (rand() - 0.5) * 1.4);
    const sc = 0.7 + rand() * 0.7;
    rd.scale.set(sc, sc, sc);
    rd.updateMatrix();
    rootStrands.setMatrixAt(i, rd.matrix);
  }
  rootStrands.instanceMatrix.needsUpdate = true;
  grp.add(rootStrands);

  const makeFrondTex = (goldenTip = false) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.strokeStyle = goldenTip ? '#707b2e' : '#4a6b22';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(8, 128); ctx.lineTo(498, 128); ctx.stroke();
    const cols = goldenTip
      ? ['#476e1f', '#5e8726', '#7b9c2f', '#9ca836', '#3a5919']
      : ['#254a12', '#35661b', '#488224', '#5d992d', '#73a835'];
    for (let i = 0; i < 46; i++) {
      const t = i / 45;
      const x = 16 + t * 478;
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const len = 26 + env * 94;
      for (const side of [-1, 1]) {
        const ang = side * (0.65 + t * 0.44 + (rand() - 0.5) * 0.12);
        const w = 3.0 + env * 2.2;
        ctx.save();
        ctx.translate(x, 128);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -w, len, (rand() - 0.5) * 7);
        ctx.quadraticCurveTo(len * 0.45, w, 0, 0);
        ctx.closePath();
        ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
        ctx.fill();
        ctx.restore();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const freshMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(false), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(true), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.80 });

  const makeArchedFrondGeo = (length, width, droop) => {
    const geo = new THREE.PlaneGeometry(length, width, 12, 2);
    geo.translate(length / 2, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = x / length;
      p.setZ(i, Math.sin(t * Math.PI * 0.62) * 0.40 - Math.pow(t, 2.0) * droop - Math.abs(y) * 0.30);
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  };

  const crowns = [];
  const frondMeshes = [];

  const buildPalmStem = (pts, height, scale) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const trunkGeo = new THREE.TubeGeometry(curve, 48, 0.14 * scale, 10, false);
    const pos = trunkGeo.attributes.position;
    const v = new THREE.Vector3();
    const cPt = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = Math.min(1, Math.max(0, v.y / height));
      curve.getPointAt(t, cPt);
      const ringWave = 1.0 + 0.085 * ((t * 34) % 1);
      v.sub(cPt).multiplyScalar((1.24 - t * 0.65) * ringWave).add(cPt);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    trunkGeo.computeVertexNormals();
    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.castShadow = true; trunk.receiveShadow = true;
    grp.add(trunk);

    const top = pts[pts.length - 1];
    const crown = new THREE.Group();
    crown.position.set(top[0], top[1], top[2]);
    grp.add(crown);
    crowns.push(crown);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rand() * 0.4;
      const nut = new THREE.Mesh(
        new THREE.SphereGeometry(0.105 * scale, 9, 7),
        new THREE.MeshStandardMaterial({ color: i % 2 ? '#618727' : '#7ba135', roughness: 0.55 })
      );
      nut.scale.set(0.95, 1.15, 0.95);
      nut.position.set(Math.cos(a) * 0.14 * scale, -0.06, Math.sin(a) * 0.14 * scale);
      nut.castShadow = true;
      crown.add(nut);
    }

    const tiers = [
      { count: 6, pitch: 0.54, len: 1.9 * scale, wid: 1.02 * scale, droop: 0.62, gold: false },
      { count: 9, pitch: 0.12, len: 2.25 * scale, wid: 1.16 * scale, droop: 0.98, gold: false },
      { count: 6, pitch: -0.26, len: 2.05 * scale, wid: 1.08 * scale, droop: 1.28, gold: true }
    ];
    for (const tier of tiers) {
      const fGeo = makeArchedFrondGeo(tier.len, tier.wid, tier.droop);
      for (let i = 0; i < tier.count; i++) {
        const yaw = (i / tier.count) * Math.PI * 2 + rand() * 0.32;
        const fHolder = new THREE.Group();
        fHolder.rotation.y = yaw;
        const fMesh = new THREE.Mesh(fGeo, tier.gold ? goldMat : freshMat);
        fMesh.rotation.z = tier.pitch + (rand() - 0.5) * 0.14;
        fMesh.castShadow = true;
        fHolder.add(fMesh);
        crown.add(fHolder);
        frondMeshes.push({ fMesh, baseZ: fMesh.rotation.z, phase: rand() * Math.PI * 2 });
      }
    }
  };

  buildPalmStem([
    [-0.10, 0.12, 0.02], [-0.28, 1.4, 0.05], [-0.45, 2.8, 0.06], [-0.60, 4.1, 0.04], [-0.68, 5.2, 0]
  ], 5.2, 1.0);

  buildPalmStem([
    [0.10, 0.12, -0.02], [0.32, 1.1, -0.04], [0.58, 2.1, -0.05], [0.78, 3.0, -0.03], [0.90, 3.8, 0]
  ], 3.8, 0.85);

  grp.userData.update = (t) => {
    crowns.forEach((c, idx) => { c.rotation.z = Math.sin(t * 1.1 + idx) * 0.022; });
    for (const fm of frondMeshes) {
      fm.fMesh.rotation.z = fm.baseZ + Math.sin(t * 1.7 + fm.phase) * 0.035;
    }
  };

  return grp;
}

return buildAsset;
})();
window.__PROPS__['broadleaf_oak_tree'] = (() => {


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

return buildAsset;
})();
window.__PROPS__['orchard_apple_tree'] = (() => {


function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 1837;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Furrowed dark greyish-brown bark
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#57463a';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 95; i++) {
    const x = rand() * 256;
    bctx.fillStyle = rand() > 0.45 ? '#30231b' : '#756051';
    bctx.globalAlpha = 0.45 + rand() * 0.4;
    bctx.fillRect(x, 0, 1.2 + rand() * 3.2, 256);
  }
  bctx.globalAlpha = 1;
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.colorSpace = THREE.SRGBColorSpace;
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.9 });

  const makeBranch = (pts, rStart, rEnd) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const geo = new THREE.TubeGeometry(curve, 16, rStart, 8, false);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    const cPt = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = Math.min(1, Math.max(0, (v.y - pts[0][1]) / Math.max(0.01, pts[pts.length - 1][1] - pts[0][1])));
      curve.getPointAt(t, cPt);
      v.sub(cPt).multiplyScalar(1 - t * (1 - rEnd / rStart)).add(cPt);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, barkMat);
    m.castShadow = true; m.receiveShadow = true;
    grp.add(m);
  };

  // Gnarled winding trunk + twin sweeping limbs + wide spreading branches
  makeBranch([[0, 0, 0], [0.04, 0.7, 0.02], [0.12, 1.35, -0.02], [0.35, 2.05, 0.05], [0.45, 2.75, -0.05], [0.28, 3.45, 0.02]], 0.145, 0.055);
  makeBranch([[0.12, 1.35, -0.02], [0.58, 1.72, 0.12], [0.85, 2.35, 0.18], [1.15, 2.95, 0.28]], 0.095, 0.032);
  makeBranch([[0.58, 1.72, 0.12], [1.15, 1.85, -0.15], [1.58, 2.25, -0.25], [1.92, 2.85, -0.18]], 0.065, 0.022);
  makeBranch([[0.35, 2.05, 0.05], [-0.28, 2.45, 0.25], [-0.95, 2.72, 0.35], [-1.52, 3.10, 0.42]], 0.075, 0.022);
  makeBranch([[0.45, 2.75, -0.05], [-0.15, 3.35, -0.45], [-0.65, 3.95, -0.68]], 0.065, 0.020);
  makeBranch([[0.28, 3.45, 0.02], [0.78, 3.95, -0.35], [1.15, 4.45, -0.52]], 0.055, 0.018);
  makeBranch([[0.28, 3.45, 0.02], [-0.32, 4.05, 0.32], [-0.72, 4.65, 0.45]], 0.055, 0.018);

  const makeLeafTex = (cols) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 24; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 8 + rand() * 78;
      const lx = 128 + Math.cos(ang) * dist;
      const ly = 128 + Math.sin(ang) * dist;
      const lAng = ang + (rand() - 0.5) * 1.1;
      const len = 18 + rand() * 20;
      const wid = len * 0.42;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(lAng);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
      ctx.closePath();
      ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
      ctx.fill();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const leafMat1 = new THREE.MeshStandardMaterial({
    map: makeLeafTex(['#3b6e22', '#4c872b', '#62a135', '#78b842']),
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82
  });
  const leafMat2 = new THREE.MeshStandardMaterial({
    map: makeLeafTex(['#2d5919', '#3f7523', '#54912e', '#82bf47']),
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82
  });

  const canopy = new THREE.Group();
  canopy.position.set(0.15, 3.65, 0);
  grp.add(canopy);

  const zones = [
    { x: -1.35, y: -0.45, z: 0.32, rx: 0.82, ry: 0.72, rz: 0.75 },
    { x: 1.45, y: -0.65, z: -0.18, rx: 0.85, ry: 0.75, rz: 0.78 },
    { x: 0.15, y: 0.15, z: 0.0, rx: 1.25, ry: 0.95, rz: 1.10 },
    { x: -0.65, y: 0.85, z: -0.35, rx: 0.92, ry: 0.82, rz: 0.85 },
    { x: 0.85, y: 0.75, z: 0.25, rx: 0.92, ry: 0.82, rz: 0.85 },
    { x: -0.15, y: 1.15, z: 0.15, rx: 0.95, ry: 0.78, rz: 0.88 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.02, 1.02);
  const dummy = new THREE.Object3D();

  for (const [cnt, mat, rMin, rMax] of [[220, leafMat1, 0.1, 0.88], [150, leafMat2, 0.78, 1.18]]) {
    const im = new THREE.InstancedMesh(cardGeo, mat, cnt);
    im.castShadow = true; im.receiveShadow = true;
    for (let i = 0; i < cnt; i++) {
      const z = zones[i % zones.length];
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const r = rMin + rand() * (rMax - rMin);
      dummy.position.set(
        z.x + Math.sin(v) * Math.cos(u) * z.rx * r,
        z.y + Math.cos(v) * z.ry * r,
        z.z + Math.sin(v) * Math.sin(u) * z.rz * r
      );
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const sc = 0.65 + rand() * 0.45;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    canopy.add(im);
  }

  // Abundant red / rust-orange apples hanging across the airy crown
  const fruitMat = new THREE.MeshStandardMaterial({ color: '#b8381b', roughness: 0.45 });
  const fruitGeo = new THREE.SphereGeometry(0.068, 9, 7);
  const fruitInst = new THREE.InstancedMesh(fruitGeo, fruitMat, 55);
  fruitInst.castShadow = true;
  for (let i = 0; i < 55; i++) {
    const z = zones[i % zones.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.45 + rand() * 0.58;
    dummy.position.set(
      z.x + Math.sin(v) * Math.cos(u) * z.rx * r,
      z.y + Math.cos(v) * z.ry * r - 0.06,
      z.z + Math.sin(v) * Math.sin(u) * z.rz * r
    );
    dummy.rotation.set(0, 0, 0);
    const sc = 0.85 + rand() * 0.35;
    dummy.scale.set(sc, sc * 0.92, sc);
    dummy.updateMatrix();
    fruitInst.setMatrixAt(i, dummy.matrix);
  }
  fruitInst.instanceMatrix.needsUpdate = true;
  canopy.add(fruitInst);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 0.95) * 0.012;
  };

  return grp;
}

return buildAsset;
})();
window.__PROPS__['orchard_fruit_tree'] = (() => {


function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 2049;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Circular Green Grass Base Patch
  const grassPatch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.88, 0.04, 24),
    new THREE.MeshStandardMaterial({ color: '#3f7d2c', roughness: 0.92 })
  );
  grassPatch.position.y = 0.02;
  grassPatch.receiveShadow = true;
  grp.add(grassPatch);

  // 2. Warm Reddish-Brown Smooth Bark Texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#8c5743';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = rand() * 256;
    bctx.fillStyle = rand() > 0.45 ? '#6b3f2f' : '#a66d56';
    bctx.globalAlpha = 0.35 + rand() * 0.35;
    bctx.fillRect(x, 0, 1.5 + rand() * 3, 256);
  }
  bctx.globalAlpha = 1;
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.colorSpace = THREE.SRGBColorSpace;
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.85, metalness: 0.02 });

  const makeCurvedBranch = (pts, rStart, rEnd) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const geo = new THREE.TubeGeometry(curve, 14, rStart, 8, false);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    const cPt = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = Math.min(1, Math.max(0, (v.y - pts[0][1]) / Math.max(0.01, pts[pts.length - 1][1] - pts[0][1])));
      curve.getPointAt(t, cPt);
      const scale = 1 - t * (1 - rEnd / rStart);
      v.sub(cPt).multiplyScalar(scale).add(cPt);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, barkMat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    grp.add(mesh);
  };

  // Main slender trunk
  makeCurvedBranch([[0, 0.02, 0], [0.02, 0.65, 0], [-0.01, 1.32, 0.01]], 0.125, 0.095);

  // Vase / V-shaped primary & secondary branches fanning upward
  const branchPaths = [
    [[-0.01, 1.28, 0.01], [-0.42, 1.95, 0.12], [-0.88, 2.75, 0.25], [-1.18, 3.50, 0.32]],
    [[-0.01, 1.28, 0.01], [0.40, 1.92, -0.10], [0.85, 2.72, -0.22], [1.15, 3.48, -0.28]],
    [[-0.01, 1.30, 0.01], [-0.15, 2.02, -0.42], [-0.32, 2.85, -0.82], [-0.45, 3.55, -1.05]],
    [[-0.01, 1.30, 0.01], [0.18, 2.00, 0.42], [0.38, 2.82, 0.80], [0.52, 3.52, 1.02]],
    [[-0.01, 1.32, 0.01], [-0.05, 2.15, 0.04], [0.12, 3.05, -0.05], [0.22, 3.82, -0.10]],
    // Secondary forks
    [[-0.42, 1.95, 0.12], [-0.62, 2.65, -0.25], [-0.82, 3.35, -0.55]],
    [[0.40, 1.92, -0.10], [0.65, 2.65, 0.28], [0.88, 3.35, 0.58]],
    [[-0.15, 2.02, -0.42], [0.25, 2.78, -0.55], [0.48, 3.45, -0.68]],
    [[0.18, 2.00, 0.42], [-0.28, 2.75, 0.55], [-0.52, 3.42, 0.68]]
  ];
  for (const pts of branchPaths) {
    makeCurvedBranch(pts, 0.075, 0.025);
  }

  // 3. Airy Pointed Citrus Leaf Sprig Texture (256x256)
  const makeSprigTex = (cols) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    // Draw 18 crisp pointed citrus leaves radiating in airy sprigs
    for (let i = 0; i < 20; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 10 + rand() * 72;
      const lx = 128 + Math.cos(ang) * dist;
      const ly = 128 + Math.sin(ang) * dist;
      const lAng = ang + (rand() - 0.5) * 0.9;
      const len = 24 + rand() * 22;
      const wid = len * 0.34;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(lAng);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
      ctx.closePath();
      ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
      ctx.fill();
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = 'rgba(22, 48, 14, 0.6)';
      ctx.stroke();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const leafTex1 = makeSprigTex(['#2f631e', '#3d7a27', '#4c9131', '#5ca63a']);
  const leafTex2 = makeSprigTex(['#3b7825', '#4c9131', '#62ab3d', '#74bd49']);

  // 4. Vase-Shaped Airy Canopy (wider at top, open V-base showing branches)
  const canopy = new THREE.Group();
  canopy.position.set(0, 3.05, 0);
  grp.add(canopy);

  const sprigZones = [
    { x: -0.95, y: 0.15, z: 0.25, rx: 0.72, ry: 0.78, rz: 0.68 },
    { x: 0.95, y: 0.12, z: -0.22, rx: 0.72, ry: 0.78, rz: 0.68 },
    { x: -0.35, y: 0.25, z: -0.82, rx: 0.68, ry: 0.75, rz: 0.65 },
    { x: 0.38, y: 0.22, z: 0.80, rx: 0.68, ry: 0.75, rz: 0.65 },
    { x: -0.58, y: 0.68, z: -0.32, rx: 0.78, ry: 0.72, rz: 0.72 },
    { x: 0.62, y: 0.65, z: 0.32, rx: 0.78, ry: 0.72, rz: 0.72 },
    { x: 0.05, y: 0.75, z: 0.0, rx: 0.85, ry: 0.78, rz: 0.82 }
  ];

  const cardGeo = new THREE.PlaneGeometry(1.05, 1.05);
  const mat1 = new THREE.MeshStandardMaterial({ map: leafTex1, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82 });
  const mat2 = new THREE.MeshStandardMaterial({ map: leafTex2, alphaTest: 0.44, side: THREE.DoubleSide, roughness: 0.78 });
  const dummy = new THREE.Object3D();

  const innerMesh = new THREE.InstancedMesh(cardGeo, mat1, 180);
  innerMesh.castShadow = true; innerMesh.receiveShadow = true;
  for (let i = 0; i < 180; i++) {
    const z = sprigZones[i % sprigZones.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = Math.pow(rand(), 0.5) * 0.92;
    dummy.position.set(
      z.x + Math.sin(v) * Math.cos(u) * z.rx * r,
      z.y + Math.cos(v) * z.ry * r,
      z.z + Math.sin(v) * Math.sin(u) * z.rz * r
    );
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const sc = 0.72 + rand() * 0.45;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    innerMesh.setMatrixAt(i, dummy.matrix);
  }
  innerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(innerMesh);

  const outerMesh = new THREE.InstancedMesh(cardGeo, mat2, 120);
  outerMesh.castShadow = true; outerMesh.receiveShadow = true;
  for (let i = 0; i < 120; i++) {
    const z = sprigZones[i % sprigZones.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.85 + rand() * 0.35;
    dummy.position.set(
      z.x + Math.sin(v) * Math.cos(u) * z.rx * r,
      z.y + Math.cos(v) * z.ry * r,
      z.z + Math.sin(v) * Math.sin(u) * z.rz * r
    );
    dummy.rotation.set((rand() - 0.5) * 2.0, rand() * Math.PI * 2, (rand() - 0.5) * 2.0);
    const sc = 0.68 + rand() * 0.45;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    outerMesh.setMatrixAt(i, dummy.matrix);
  }
  outerMesh.instanceMatrix.needsUpdate = true;
  canopy.add(outerMesh);

  // 5. Bright Orange Fruits nestled in the canopy
  const fruitMat = new THREE.MeshStandardMaterial({ color: '#f06716', roughness: 0.42, metalness: 0.04 });
  const fruitGeo = new THREE.SphereGeometry(0.082, 10, 8);
  for (let i = 0; i < 24; i++) {
    const z = sprigZones[i % sprigZones.length];
    const a = rand() * Math.PI * 2;
    const r = 0.35 + rand() * 0.55;
    const fruit = new THREE.Mesh(fruitGeo, fruitMat);
    fruit.position.set(
      z.x + Math.cos(a) * z.rx * r,
      z.y + (rand() - 0.55) * z.ry * 0.9,
      z.z + Math.sin(a) * z.rz * r
    );
    fruit.scale.set(1.0, 0.95, 1.0);
    fruit.castShadow = true;
    canopy.add(fruit);
  }

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 1.1) * 0.015;
    canopy.rotation.x = Math.cos(t * 0.85) * 0.01;
  };

  return grp;
}

return buildAsset;
})();
window.__PROPS__['toon_leafy_tree'] = (() => {


function buildAsset(THREE) {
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

return buildAsset;
})();
window.__PROPS__['toon_tree_mayabong'] = (() => {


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

return buildAsset;
})();
window.__PROPS__['toon_tree_malaki'] = (() => {


function buildAsset(THREE) {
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

return buildAsset;
})();
window.__PROPS__['toon_tree_payat'] = (() => {


function buildAsset(THREE) {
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

return buildAsset;
})();
window.__PROPS__['pinoy_tandang_manok'] = (() => {


function buildAsset(THREE) {
  const root = new THREE.Group();

  const whiteFeather = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.72 });
  const creamFeather = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.78 });
  const redComb = new THREE.MeshStandardMaterial({ color: 0xd92b2b, roughness: 0.45 });
  const beakGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
  const eyeDark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2 });
  const tailTeal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 });
  const tailRust = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 });
  const tailDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

  const addMesh = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  // Katawan (Body)
  addMesh(new THREE.SphereGeometry(0.42, 20, 16), whiteFeather, [0, 0.58, 0], [0.18, 0, 0], [0.85, 0.9, 1.25]);

  // Dibdib (Chest)
  addMesh(new THREE.SphereGeometry(0.32, 16, 14), creamFeather, [0, 0.66, 0.26], [0, 0, 0], [0.9, 1.0, 0.9]);

  // Leeg at Ulo (Neck & Head)
  addMesh(new THREE.CylinderGeometry(0.15, 0.22, 0.36, 14), whiteFeather, [0, 0.92, 0.34], [-0.25, 0, 0]);
  addMesh(new THREE.SphereGeometry(0.21, 18, 16), whiteFeather, [0, 1.13, 0.42]);

  // Palong (Red Comb)
  addMesh(new THREE.SphereGeometry(0.08, 12, 10), redComb, [0, 1.33, 0.40], [0, 0, 0], [0.55, 1.25, 1.1]);
  addMesh(new THREE.SphereGeometry(0.07, 12, 10), redComb, [0, 1.35, 0.48], [0, 0, 0], [0.5, 1.1, 1.0]);
  addMesh(new THREE.SphereGeometry(0.06, 12, 10), redComb, [0, 1.31, 0.32], [0, 0, 0], [0.5, 1.0, 0.9]);

  // Lambitin (Wattle)
  addMesh(new THREE.SphereGeometry(0.055, 10, 10), redComb, [0.03, 0.99, 0.56], [0, 0, 0], [0.6, 1.25, 0.8]);
  addMesh(new THREE.SphereGeometry(0.055, 10, 10), redComb, [-0.03, 0.99, 0.56], [0, 0, 0], [0.6, 1.25, 0.8]);

  // Tuka (Beak)
  addMesh(new THREE.ConeGeometry(0.065, 0.18, 10), beakGold, [0, 1.10, 0.65], [Math.PI / 2 + 0.15, 0, 0]);

  // Mga Mata (Eyes)
  addMesh(new THREE.SphereGeometry(0.032, 10, 10), eyeDark, [0.15, 1.16, 0.53]);
  addMesh(new THREE.SphereGeometry(0.032, 10, 10), eyeDark, [-0.15, 1.16, 0.53]);

  // Mga Pakpak (Wings)
  addMesh(new THREE.SphereGeometry(0.28, 14, 12), creamFeather, [0.33, 0.62, -0.02], [0.15, 0, -0.25], [0.35, 0.72, 1.25]);
  addMesh(new THREE.SphereGeometry(0.28, 14, 12), creamFeather, [-0.33, 0.62, -0.02], [0.15, 0, 0.25], [0.35, 0.72, 1.25]);

  // Buntot (Tail Feathers)
  addMesh(new THREE.BoxGeometry(0.08, 0.55, 0.18), tailDark, [0, 0.92, -0.52], [-0.55, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.07, 0.62, 0.16), tailTeal, [0.08, 0.98, -0.58], [-0.72, 0.18, -0.12]);
  addMesh(new THREE.BoxGeometry(0.07, 0.62, 0.16), tailTeal, [-0.08, 0.98, -0.58], [-0.72, -0.18, 0.12]);
  addMesh(new THREE.BoxGeometry(0.07, 0.48, 0.15), tailRust, [0.13, 0.86, -0.50], [-0.45, 0.28, -0.2]);
  addMesh(new THREE.BoxGeometry(0.07, 0.48, 0.15), tailRust, [-0.13, 0.86, -0.50], [-0.45, -0.28, 0.2]);

  // Mga Binti at Paa (Legs & Feet)
  [-0.14, 0.14].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.032, 0.026, 0.34, 10), beakGold, [x, 0.18, 0.02]);
    addMesh(new THREE.BoxGeometry(0.04, 0.025, 0.16), beakGold, [x, 0.015, 0.07]);
    addMesh(new THREE.BoxGeometry(0.03, 0.025, 0.13), beakGold, [x + 0.04, 0.015, 0.06], [0, 0.35, 0]);
    addMesh(new THREE.BoxGeometry(0.03, 0.025, 0.13), beakGold, [x - 0.04, 0.015, 0.06], [0, -0.35, 0]);
  });

  return root;
}
return buildAsset;
})();
window.__PROPS__['pinoy_palengke_crate'] = (() => {


function buildAsset(THREE) {
  const grp = new THREE.Group();
  const mat = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.85), mat('#b57c47'));
  body.position.y = 0.36; body.castShadow = true; grp.add(body);
  const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat('#f4c542', 0.5));
  fruit.position.set(0, 0.85, 0); fruit.castShadow = true; grp.add(fruit);
  return grp;
}
return buildAsset;
})();
