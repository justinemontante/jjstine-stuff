export const ASSET_META = {
  id: 'classic_ebike_maroon',
  label: 'Maroon & Gold E-Bike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const maroonMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.34,
    metalness: 0.2,
    flatShading: true
  });

  const champagneMat = new THREE.MeshStandardMaterial({
    color: 0xc2a382,
    roughness: 0.38,
    metalness: 0.25,
    flatShading: true
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.28,
    metalness: 0.72,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.56,
    metalness: 0.24,
    flatShading: true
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

    // Horizontal rings (bottom, 2 middle tiers, top rim, and wire lid)
    [0, 0.35, 0.7, 1.0].forEach((t, idx) => {
      const y = -halfH + t * h;
      const hw = (wBot + (wTop - wBot) * t) / 2;
      const hd = (dBot + (dTop - dBot) * t) / 2;
      addRing(y, hw, hd, idx === 0 || idx === 3 ? 0.0065 : 0.0038);
    });
    addRing(halfH + 0.016, wTop / 2, dTop / 2, 0.005);
    addStrut(basket, [-wTop * 0.18, halfH + 0.016, -dTop / 2], [-wTop * 0.18, halfH + 0.016, dTop / 2], 0.0035, mat);
    addStrut(basket, [wTop * 0.18, halfH + 0.016, -dTop / 2], [wTop * 0.18, halfH + 0.016, dTop / 2], 0.0035, mat);

    // Vertical ribs on front/back
    [-1, -0.5, 0, 0.5, 1].forEach((fx) => {
      const r = Math.abs(fx) === 1 ? 0.006 : 0.0035;
      addStrut(basket, [fx * (wBot / 2), -halfH, dBot / 2], [fx * (wTop / 2), halfH, dTop / 2], r, mat);
      addStrut(basket, [fx * (wBot / 2), -halfH, -dBot / 2], [fx * (wTop / 2), halfH, -dTop / 2], r, mat);
    });

    // Vertical ribs on left/right sides + bottom floor grid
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

  function createRayosWheel(radius = 0.25, width = 0.065, spokeCount = 24) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.14;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 2.02;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.05, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, darkTrimMat, [0, 0, 0], [0, 0, 0], [0.95, 1, 1]);

    const hubRadius = radius * 0.18;
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * 0.9, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, darkTrimMat);

    const spokeGeo = new THREE.CylinderGeometry(0.0025, 0.0025, 1, 5);
    for (let i = 0; i < spokeCount; i++) {
      const baseAngle = (i / spokeCount) * Math.PI * 2;
      const side = i % 2 === 0 ? 1 : -1;
      const start = new THREE.Vector3(side * width * 0.25, Math.cos(baseAngle) * hubRadius * 0.85, Math.sin(baseAngle) * hubRadius * 0.85);
      const rimAngle = baseAngle + (i % 4 < 2 ? 0.55 : -0.55);
      const end = new THREE.Vector3(0, Math.cos(rimAngle) * rimRadius, Math.sin(rimAngle) * rimRadius);
      const dir = new THREE.Vector3().subVectors(end, start);
      const spoke = new THREE.Mesh(spokeGeo, chromeMat);
      spoke.position.copy(new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5));
      spoke.scale.set(1, dir.length(), 1);
      spoke.quaternion.setFromUnitVectors(upVec, dir.normalize());
      spoke.castShadow = true;
      wheel.add(spoke);
    }
    return wheel;
  }

  // --- BODY ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.26, 0);
  root.add(bodyGroup);

  // Champagne & Maroon step-through battery column
  addMesh(bodyGroup, new THREE.BoxGeometry(0.19, 0.06, 0.44), darkTrimMat, [0, -0.02, -0.02]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.17, 0.38, 0.15), champagneMat, [0, 0.18, 0.16], [-0.18, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.36, 0.06), maroonMat, [0, 0.18, 0.21], [-0.18, 0, 0]);

  // Silver rear fender, rear pillion rack & tall backrest
  const rearFenderGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.11, 18, 1, true, -0.2, Math.PI * 0.75);
  rearFenderGeo.rotateZ(Math.PI / 2);
  addMesh(bodyGroup, rearFenderGeo, silverMat, [0, -0.01, -0.46]);

  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.06, 0.32), seatBlackMat, [0, 0.34, -0.44]);
  addStrut(bodyGroup, [0, 0.34, -0.58], [0, 0.56, -0.62], 0.012, darkTrimMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.14, 0.18, 0.05), seatBlackMat, [0, 0.58, -0.62], [-0.08, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.05, 0.03), taillightMat, [0, 0.26, -0.62]);

  // Rear folding footpeg rails
  addStrut(bodyGroup, [-0.16, -0.02, -0.3], [-0.16, -0.02, -0.58], 0.009, darkTrimMat);
  addStrut(bodyGroup, [0.16, -0.02, -0.3], [0.16, -0.02, -0.58], 0.009, darkTrimMat);

  // Driver saddle
  addStrut(bodyGroup, [0, 0.22, -0.14], [0, 0.4, -0.14], 0.016, chromeMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.065, 0.22), seatBlackMat, [0, 0.43, -0.14]);

  // --- FRONT FORK, WIRE BASKET, MAROON V-COWL & TALL MIRRORS ---
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.44, 0.32);
  bodyGroup.add(forkPivot);

  addStrut(forkPivot, [0, 0.22, -0.02], [0, -0.45, 0.16], 0.02, darkTrimMat);
  const frontFenderGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.09, 18, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, darkTrimMat, [0, -0.45, 0.16]);

  // Sleek Maroon V-shaped handlebar cowl with silver top cap & headlight + signals
  addMesh(forkPivot, new THREE.BoxGeometry(0.28, 0.075, 0.13), maroonMat, [0, 0.23, 0.01], [-0.12, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.13, 0.035, 0.09), silverMat, [0, 0.27, 0.01]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.11, 0.055, 0.03), headlightMat, [0, 0.225, 0.08]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.05, 0.03, 0.025), amberLightMat, [-0.1, 0.23, 0.075], [0, -0.25, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.05, 0.03, 0.025), amberLightMat, [0.1, 0.23, 0.075], [0, 0.25, 0]);

  // Handlebars & tall mirrors
  addStrut(forkPivot, [-0.12, 0.23, -0.01], [-0.26, 0.23, -0.04], 0.012, darkTrimMat);
  addStrut(forkPivot, [0.12, 0.23, -0.01], [0.26, 0.23, -0.04], 0.012, darkTrimMat);
  addStrut(forkPivot, [-0.14, 0.25, -0.01], [-0.2, 0.46, -0.02], 0.006, darkTrimMat);
  addStrut(forkPivot, [0.14, 0.25, -0.01], [0.2, 0.46, -0.02], 0.006, darkTrimMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.1, 0.025), darkTrimMat, [-0.21, 0.49, -0.02]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.1, 0.025), darkTrimMat, [0.21, 0.49, -0.02]);

  // Detailed tapered wire front basket
  const basketGroup = createWireBasket(0.22, 0.27, 0.16, 0.21, 0.19, silverMat);
  basketGroup.position.set(0, -0.02, 0.18);
  forkPivot.add(basketGroup);

  // --- WHEELS ---
  const frontWheel = createRayosWheel(0.25, 0.065, 24);
  frontWheel.position.set(0, -0.45, 0.16);
  forkPivot.add(frontWheel);

  const rearWheel = createRayosWheel(0.25, 0.065, 24);
  rearWheel.position.set(0, -0.01, -0.46);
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