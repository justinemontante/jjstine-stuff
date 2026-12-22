export const ASSET_META = {
  id: 'coconut_palm_twin',
  label: 'Coconut Palm: Twin Cluster',
  category: 'prop'
};

export function buildAsset(THREE) {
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
