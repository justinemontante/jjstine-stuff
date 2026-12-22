export const ASSET_META = {
  id: 'orchard_fruit_tree',
  label: 'Orchard Fruit Tree (Citrus)',
  category: 'prop'
};

export function buildAsset(THREE) {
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
