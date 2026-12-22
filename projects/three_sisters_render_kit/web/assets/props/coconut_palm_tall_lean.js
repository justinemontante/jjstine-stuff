(function(global){
'use strict';
const ASSET_META = {
  id: 'coconut_palm_tall_lean',
  label: 'Coconut Palm: Tall Leaning',
  category: 'prop'
};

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

global.ASSET_COCONUT_PALM_TALL_LEAN = { ASSET_META: ASSET_META, buildAsset: buildAsset };
})(window);
