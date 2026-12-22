export const ASSET_META = {
  id: 'orchard_apple_tree',
  label: 'Orchard Tree: Red Fruit & Gnarled',
  category: 'prop'
};

export function buildAsset(THREE) {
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
