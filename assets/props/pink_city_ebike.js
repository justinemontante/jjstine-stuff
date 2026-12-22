export const ASSET_META = {
  id: 'pink_city_ebike',
  label: 'Pink City E-Bike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const pinkBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf7a8c4,
    roughness: 0.28,
    metalness: 0.1,
    flatShading: true
  });

  const pinkSideMat = new THREE.MeshStandardMaterial({
    color: 0xf7a8c4,
    roughness: 0.28,
    metalness: 0.1,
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

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.26,
    metalness: 0.72,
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

  function create3SpokeWheel(radius = 0.2, width = 0.095) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.21;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.92;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.06, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, darkTrimMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, darkTrimMat);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.017,
        darkTrimMat
      );
    }

    const capGeo = new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, width * 1.05, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, goldAccentMat);
    return wheel;
  }

  // --- BODY ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.22, 0);
  root.add(bodyGroup);

  // Pink step-through floorboard & black foot mat
  addMesh(bodyGroup, new THREE.BoxGeometry(0.28, 0.07, 0.56), pinkBodyMat, [0, 0.02, 0.02]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.24, 0.02, 0.48), darkTrimMat, [0, 0.06, 0.02]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.22, 0.03, 0.52), darkTrimMat, [0, -0.02, 0.02]);

  // Front pink leg shield & inner storage pocket
  addMesh(bodyGroup, new THREE.BoxGeometry(0.24, 0.36, 0.11), pinkBodyMat, [0, 0.22, 0.32], [-0.24, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.14, 0.09), pinkBodyMat, [0, 0.25, 0.24], [-0.24, 0, 0]);

  // Pedals & rear passenger footboards
  addStrut(bodyGroup, [-0.15, 0.02, -0.08], [0.15, 0.02, -0.08], 0.01, darkTrimMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.02, 0.08), darkTrimMat, [-0.16, 0.0, -0.08]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.02, 0.08), darkTrimMat, [0.16, 0.04, -0.08]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.07, 0.02, 0.2), darkTrimMat, [-0.16, 0.08, -0.26]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.07, 0.02, 0.2), darkTrimMat, [0.16, 0.08, -0.26]);

  // Rear pink body pod, shocks, rear fender & taillight
  addMesh(bodyGroup, new THREE.BoxGeometry(0.24, 0.2, 0.44), pinkBodyMat, [0, 0.2, -0.34]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.22, 0.12, 0.28), darkTrimMat, [0, 0.12, -0.34]);
  addStrut(bodyGroup, [-0.09, 0.22, -0.38], [-0.09, 0.0, -0.48], 0.016, darkTrimMat);
  addStrut(bodyGroup, [0.09, 0.22, -0.38], [0.09, 0.0, -0.48], 0.016, darkTrimMat);

  const rearFenderGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.13, 18, 1, true, -0.2, Math.PI * 0.72);
  rearFenderGeo.rotateZ(Math.PI / 2);
  addMesh(bodyGroup, rearFenderGeo, pinkSideMat, [0, -0.02, -0.48]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.1, 0.05, 0.03), taillightMat, [0, 0.23, -0.57]);

  // Bicycle-style driver saddle
  addStrut(bodyGroup, [0, 0.28, -0.14], [0, 0.42, -0.14], 0.018, chromeMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.22, 0.07, 0.24), seatBlackMat, [0, 0.45, -0.14]);

  // Rear passenger bench & rounded backrest
  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.06, 0.28), seatBlackMat, [0, 0.33, -0.42]);
  addStrut(bodyGroup, [0, 0.33, -0.55], [0, 0.48, -0.58], 0.012, darkTrimMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.14, 0.055), seatBlackMat, [0, 0.52, -0.58], [-0.1, 0, 0]);

  // --- FRONT FORK, WIRE BASKET, HEADLIGHT COWL & HANDLEBARS ---
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.4, 0.34);
  bodyGroup.add(forkPivot);

  addStrut(forkPivot, [0, 0.22, -0.02], [0, -0.12, 0.05], 0.02, darkTrimMat);
  addStrut(forkPivot, [-0.065, -0.12, 0.05], [-0.065, -0.42, 0.14], 0.018, chromeMat);
  addStrut(forkPivot, [0.065, -0.12, 0.05], [0.065, -0.42, 0.14], 0.018, chromeMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), goldAccentMat, [-0.065, -0.32, 0.11], [-0.28, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), goldAccentMat, [0.065, -0.32, 0.11], [-0.28, 0, 0]);

  const frontFenderGeo = new THREE.CylinderGeometry(0.225, 0.225, 0.12, 18, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, pinkSideMat, [0, -0.42, 0.14]);

  // Pink headlight cowl & clear headlight
  addMesh(forkPivot, new THREE.BoxGeometry(0.14, 0.16, 0.09), pinkBodyMat, [0, 0.18, 0.02], [-0.15, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.048, 0.048, 0.03, 14), headlightMat, [0, 0.18, 0.065], [Math.PI / 2 - 0.15, 0, 0]);

  // Handlebars
  addStrut(forkPivot, [-0.1, 0.22, -0.02], [0.1, 0.22, -0.02], 0.012, darkTrimMat);
  addStrut(forkPivot, [-0.1, 0.22, -0.02], [-0.26, 0.23, -0.07], 0.014, darkTrimMat);
  addStrut(forkPivot, [0.1, 0.22, -0.02], [0.26, 0.23, -0.07], 0.014, darkTrimMat);

  // Black wire front basket
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, -0.02, 0.2);
  forkPivot.add(basketGroup);
  addMesh(basketGroup, new THREE.BoxGeometry(0.26, 0.012, 0.2), darkTrimMat, [0, -0.09, 0]);
  addMesh(basketGroup, new THREE.BoxGeometry(0.28, 0.014, 0.22), darkTrimMat, [0, 0.09, 0]);
  [
    [-0.13, 0, 0.1],
    [0.13, 0, 0.1],
    [-0.13, 0, -0.1],
    [0.13, 0, -0.1]
  ].forEach(([bx, by, bz]) => {
    addStrut(basketGroup, [bx, -0.09, bz], [bx, 0.09, bz], 0.006, darkTrimMat);
  });
  [-0.03, 0.03].forEach((ry) => {
    addStrut(basketGroup, [-0.13, ry, 0.1], [0.13, ry, 0.1], 0.005, darkTrimMat);
    addStrut(basketGroup, [-0.13, ry, -0.1], [0.13, ry, -0.1], 0.005, darkTrimMat);
    addStrut(basketGroup, [-0.13, ry, -0.1], [-0.13, ry, 0.1], 0.005, darkTrimMat);
    addStrut(basketGroup, [0.13, ry, -0.1], [0.13, ry, 0.1], 0.005, darkTrimMat);
  });

  // --- WHEELS ---
  const frontWheel = create3SpokeWheel(0.2, 0.095);
  frontWheel.position.set(0, -0.42, 0.14);
  forkPivot.add(frontWheel);

  const rearWheel = create3SpokeWheel(0.2, 0.1);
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