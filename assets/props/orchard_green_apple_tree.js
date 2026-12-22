export const ASSET_META = {
  id: 'orchard_green_apple_tree',
  label: 'Orchard Tree: Green Fruit & Tall',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 4913;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256; barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#6b5949';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 85; i++) {
    const x = rand() * 256;
    bctx.fillStyle = rand() > 0.45 ? '#3d3126' : '#85715e';
    bctx.globalAlpha = 0.42 + rand() * 0.4;
    bctx.fillRect(x, 0, 1.2 + rand() * 3.0, 256);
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

  // Tall slender leaning trunk + graceful high forks
  makeBranch([[0.15, 0, 0], [0.10, 0.95, 0.02], [-0.15, 1.95, 0.04], [-0.32, 2.95, -0.02], [-0.25, 3.95, -0.05]], 0.13, 0.045);
  makeBranch([[-0.15, 1.95, 0.04], [-0.45, 2.75, 0.18], [-0.95, 3.45, 0.32], [-1.35, 4.15, 0.35]], 0.075, 0.020);
  makeBranch([[-0.32, 2.95, -0.02], [0.22, 3.65, -0.22], [0.68, 4.35, -0.35]], 0.065, 0.020);
  makeBranch([[-0.25, 3.95, -0.05], [-0.75, 4.65, -0.25], [-1.05, 5.25, -0.35]], 0.05, 0.016);
  makeBranch([[-0.25, 3.95, -0.05], [0.15, 4.75, 0.25], [0.42, 5.35, 0.38]], 0.05, 0.016);

  const makeLeafTex = (cols) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 8 + rand() * 82;
      const lx = 128 + Math.cos(ang) * dist;
      const ly = 128 + Math.sin(ang) * dist;
      const lAng = ang + (rand() - 0.5) * 1.2;
      const len = 14 + rand() * 16;
      const wid = len * 0.44;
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
    map: makeLeafTex(['#3e7322', '#528f2d', '#68ab38', '#81c447']),
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.80
  });
  const leafMat2 = new THREE.MeshStandardMaterial({
    map: makeLeafTex(['#325e1b', '#478026', '#5ea132', '#90cf51']),
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.80
  });

  const canopy = new THREE.Group();
  canopy.position.set(-0.32, 4.35, 0);
  grp.add(canopy);

  const zones = [
    { x: -1.15, y: -0.75, z: 0.25, rx: 0.78, ry: 0.68, rz: 0.72 },
    { x: 0.85, y: -0.15, z: -0.25, rx: 0.85, ry: 0.75, rz: 0.78 },
    { x: -0.25, y: 0.15, z: 0.0, rx: 1.15, ry: 0.95, rz: 1.05 },
    { x: -0.78, y: 0.95, z: -0.20, rx: 0.88, ry: 0.82, rz: 0.82 },
    { x: 0.45, y: 1.05, z: 0.22, rx: 0.88, ry: 0.82, rz: 0.82 }
  ];

  const cardGeo = new THREE.PlaneGeometry(0.98, 0.98);
  const dummy = new THREE.Object3D();

  for (const [cnt, mat, rMin, rMax] of [[210, leafMat1, 0.1, 0.88], [140, leafMat2, 0.75, 1.15]]) {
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
      const sc = 0.65 + rand() * 0.42;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    canopy.add(im);
  }

  // Bright green apples / calamansi scattered across the crown
  const fruitMat = new THREE.MeshStandardMaterial({ color: '#7dc238', roughness: 0.38 });
  const fruitGeo = new THREE.SphereGeometry(0.068, 9, 7);
  const fruitInst = new THREE.InstancedMesh(fruitGeo, fruitMat, 50);
  fruitInst.castShadow = true;
  for (let i = 0; i < 50; i++) {
    const z = zones[i % zones.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const r = 0.45 + rand() * 0.58;
    dummy.position.set(
      z.x + Math.sin(v) * Math.cos(u) * z.rx * r,
      z.y + Math.cos(v) * z.ry * r - 0.05,
      z.z + Math.sin(v) * Math.sin(u) * z.rz * r
    );
    dummy.rotation.set(0, 0, 0);
    const sc = 0.85 + rand() * 0.32;
    dummy.scale.set(sc, sc * 0.94, sc);
    dummy.updateMatrix();
    fruitInst.setMatrixAt(i, dummy.matrix);
  }
  fruitInst.instanceMatrix.needsUpdate = true;
  canopy.add(fruitInst);

  grp.userData.update = (t) => {
    canopy.rotation.z = Math.sin(t * 1.0) * 0.013;
  };

  return grp;
}
