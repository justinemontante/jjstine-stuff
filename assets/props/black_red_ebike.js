export const ASSET_META = {
  id: 'black_red_ebike',
  label: 'Black & Red Sporty E-Bike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.52,
    metalness: 0.25,
    flatShading: true
  });

  const racingRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.3,
    metalness: 0.18,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1c2026,
    roughness: 0.68,
    metalness: 0.06,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.88,
    flatShading: true
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x121518,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.58,
    roughness: 0.12,
    metalness: 0.1
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.1
  });

  const amberLightMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.58,
    roughness: 0.25,
    metalness: 0.1
  });

  const addMesh = (parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const upVec = new THREE.Vector3(0, 1, 0);
  function addStrut(parent, p1, p2, radius, mat) {
    const start = new THREE.Vector3(...p1);
    const end = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(upVec, dir.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // --- HELPER: TAPERED OPEN WIRE-MESH BASKET ---
  function createWireBasket(wBot, wTop, dBot, dTop, h, mat) {
    const basket = new THREE.Group();
    const halfH = h / 2;

    const addRing = (y, hw, hd, r) => {
      addStrut(basket, [-hw, y, hd], [hw, y, hd], r, mat);
      addStrut(basket, [-hw, y, -hd], [hw, y, -hd], r, mat);
      addStrut(basket, [-hw, y, -hd], [-hw, y, hd], r, mat);
      addStrut(basket, [hw, y, -hd], [hw, y, hd], r, mat);
    };

    [0, 0.35, 0.7, 1.0].forEach((t, idx) => {
      const y = -halfH + t * h;
      const hw = (wBot + (wTop - wBot) * t) / 2;
      const hd = (dBot + (dTop - dBot) * t) / 2;
      addRing(y, hw, hd, idx === 0 || idx === 3 ? 0.0065 : 0.0038);
    });
    addRing(halfH + 0.016, wTop / 2, dTop / 2, 0.005);
    addStrut(basket, [-wTop * 0.18, halfH + 0.016, -dTop / 2], [-wTop * 0.18, halfH + 0.016, dTop / 2], 0.0035, mat);
    addStrut(basket, [wTop * 0.18, halfH + 0.016, -dTop / 2], [wTop * 0.18, halfH + 0.016, dTop / 2], 0.0035, mat);

    [-1, -0.5, 0, 0.5, 1].forEach((fx) => {
      const r = Math.abs(fx) === 1 ? 0.006 : 0.0035;
      addStrut(basket, [fx * (wBot / 2), -halfH, dBot / 2], [fx * (wTop / 2), halfH, dTop / 2], r, mat);
      addStrut(basket, [fx * (wBot / 2), -halfH, -dBot / 2], [fx * (wTop / 2), halfH, -dTop / 2], r, mat);
    });

    [-0.5, 0, 0.5].forEach((fz) => {
      addStrut(basket, [-wBot / 2, -halfH, fz * (dBot / 2)], [-wTop / 2, halfH, fz * (dTop / 2)], 0.0035, mat);
      addStrut(basket, [wBot / 2, -halfH, fz * (dBot / 2)], [wTop / 2, halfH, fz * (dTop / 2)], 0.0035, mat);
      addStrut(basket, [-wBot / 2, -halfH, fz * (dBot / 2)], [wBot / 2, -halfH, fz * (dBot / 2)], 0.0035, mat);
    });
    [-0.5, 0, 0.5].forEach((fx) => {
      addStrut(basket, [fx * (wBot / 2), -halfH, -dBot / 2], [fx * (wBot / 2), -halfH, dBot / 2], 0.0035, mat);
    });

    // Mounting bracket & lower L-cradle to stem
    addStrut(basket, [-wBot * 0.25, -halfH, -dBot / 2], [-wBot * 0.25, -halfH, -dBot / 2 - 0.06], 0.007, mat);
    addStrut(basket, [wBot * 0.25, -halfH, -dBot / 2], [wBot * 0.25, -halfH, -dBot / 2 - 0.06], 0.007, mat);
    addStrut(basket, [0, halfH * 0.35, -dTop * 0.48], [0, halfH * 0.35, -dTop * 0.48 - 0.06], 0.008, mat);

    return basket;
  }

  function create5SpokeWheel(radius = 0.19, width = 0.095) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.22;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.92;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.06, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, matteBlackMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, chromeMat);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.014,
        matteBlackMat
      );
    }
    return wheel;
  }

  // --- BODY ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.21, 0);
  root.add(bodyGroup);

  // Matte black step-through frame & battery deck with red stripe
  addMesh(bodyGroup, new THREE.BoxGeometry(0.22, 0.09, 0.56), matteBlackMat, [0, 0.05, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.23, 0.024, 0.44), racingRedMat, [0, 0.05, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.16, 0.28, 0.12), matteBlackMat, [0, 0.21, 0.26], [-0.25, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.17, 0.22, 0.04), racingRedMat, [0, 0.24, 0.31], [-0.25, 0, 0]);

  // Rear frame, twin coil shocks & bright red rear fender
  addStrut(bodyGroup, [-0.07, 0.07, -0.2], [-0.07, 0.28, -0.32], 0.016, matteBlackMat);
  addStrut(bodyGroup, [0.07, 0.07, -0.2], [0.07, 0.28, -0.32], 0.016, matteBlackMat);
  addStrut(bodyGroup, [-0.09, 0.28, -0.4], [-0.09, 0.0, -0.48], 0.018, matteBlackMat);
  addStrut(bodyGroup, [0.09, 0.28, -0.4], [0.09, 0.0, -0.48], 0.018, matteBlackMat);

  const rearFenderGeo = new THREE.CylinderGeometry(0.225, 0.225, 0.12, 18, 1, true, -0.2, Math.PI * 0.78);
  rearFenderGeo.rotateZ(Math.PI / 2);
  addMesh(bodyGroup, rearFenderGeo, racingRedMat, [0, -0.02, -0.48]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.05, 0.03), taillightMat, [0, 0.24, -0.64]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.1, 0.1, 0.02), matteBlackMat, [0, 0.15, -0.65], [0.22, 0, 0]);

  // Driver saddle & elevated rear passenger seat with curved backrest
  addStrut(bodyGroup, [0, 0.09, -0.16], [0, 0.38, -0.16], 0.016, matteBlackMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.065, 0.24), seatBlackMat, [0, 0.41, -0.16]);

  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.065, 0.34), seatBlackMat, [0, 0.32, -0.46]);
  addStrut(bodyGroup, [0, 0.32, -0.62], [0, 0.48, -0.66], 0.012, matteBlackMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.16, 0.13, 0.055), seatBlackMat, [0, 0.5, -0.66], [-0.1, 0, 0]);

  // --- FRONT FORK, RED FENDER, WIRE BASKET & RED MINI COWL ---
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.42, 0.32);
  bodyGroup.add(forkPivot);

  addStrut(forkPivot, [0, 0.24, -0.02], [0, -0.42, 0.15], 0.02, matteBlackMat);
  const frontFenderGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.11, 18, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, racingRedMat, [0, -0.42, 0.15]);

  // Amber side fork reflectors
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.13, 10), amberLightMat, [0, -0.34, 0.13], [0, 0, Math.PI / 2]);

  // Exposed handlebars & red mini headlight pod
  addStrut(forkPivot, [-0.1, 0.25, -0.02], [0.1, 0.25, -0.02], 0.012, matteBlackMat);
  addStrut(forkPivot, [-0.1, 0.25, -0.02], [-0.25, 0.26, -0.06], 0.014, matteBlackMat);
  addStrut(forkPivot, [0.1, 0.25, -0.02], [0.25, 0.26, -0.06], 0.014, matteBlackMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.12, 0.06, 0.09), racingRedMat, [0, 0.15, 0.04], [-0.2, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.09, 0.04, 0.02), headlightMat, [0, 0.15, 0.088], [-0.2, 0, 0]);

  // Detailed tapered black wire front basket
  const basketGroup = createWireBasket(0.22, 0.27, 0.16, 0.21, 0.18, matteBlackMat);
  basketGroup.position.set(0, -0.05, 0.19);
  forkPivot.add(basketGroup);

  // --- WHEELS ---
  const frontWheel = create5SpokeWheel(0.19, 0.095);
  frontWheel.position.set(0, -0.42, 0.15);
  forkPivot.add(frontWheel);

  const rearWheel = create5SpokeWheel(0.19, 0.1);
  rearWheel.position.set(0, -0.02, -0.48);
  bodyGroup.add(rearWheel);

  // --- GROUND & ANIMATE ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) root.position.y -= bbox.min.y;

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const spin = elapsed * 8.0;
    frontWheel.rotation.x = spin;
    rearWheel.rotation.x = spin;
    const bounce = Math.sin(elapsed * 8.0) * 0.005;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.016;
    forkPivot.rotation.y = Math.sin(elapsed * 1.5) * 0.12;
  };

  root.userData.parts = { bodyGroup, forkPivot, frontWheel, rearWheel };
  root.userData.update = updateAnimation;

  let elapsed = 0;
  let lastMs = null;
  root.onBeforeRender = (_r, _s, _c, geometry) => {
    if (!geometry || !geometry.attributes || !geometry.attributes.position) return;
    const now = performance.now();
    if (lastMs === null) lastMs = now;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    elapsed += dt;
    updateAnimation(elapsed, dt);
  };

  return root;
}