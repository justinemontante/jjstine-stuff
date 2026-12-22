export const ASSET_META = {
  id: 'hatasu_ebike',
  label: 'Hatasu Retro E-Bike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const creamBodyMat = new THREE.MeshStandardMaterial({
    color: 0xe6dacc,
    roughness: 0.24,
    metalness: 0.12,
    flatShading: true
  });

  const creamSideMat = new THREE.MeshStandardMaterial({
    color: 0xe6dacc,
    roughness: 0.24,
    metalness: 0.12,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const taupeSeatMat = new THREE.MeshStandardMaterial({
    color: 0x7b6f64,
    roughness: 0.65,
    metalness: 0.06,
    flatShading: true
  });

  const accentRedMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.34,
    metalness: 0.16,
    flatShading: true
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.56,
    metalness: 0.22,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
    flatShading: true
  });

  const silverAlloyMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.26,
    metalness: 0.72,
    flatShading: true
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const flyscreenGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.36,
    transmission: 0.2,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.55,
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

  function addTubeCurve(parent, pts, radius, mat, tubularSegments = 16) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return addMesh(parent, new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false), mat);
  }

  // --- HELPER: CHUNKY RETRO SCOOTER ALLOY WHEEL ---
  function createScooterWheel(radius = 0.19, width = 0.11, hasDisc = false) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.23;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.92;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.065, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, silverAlloyMat, [0, 0, 0], [0, 0, 0], [0.9, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, silverAlloyMat);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * radius * 0.2, Math.sin(a) * radius * 0.2],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.009,
        silverAlloyMat
      );
    }

    if (hasDisc) {
      const discGeo = new THREE.CylinderGeometry(rimRadius * 0.72, rimRadius * 0.72, 0.012, 18);
      discGeo.rotateZ(Math.PI / 2);
      addMesh(wheel, discGeo, chromeMat, [-width * 0.36, 0, 0]);
    }

    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; X = 0 CENTER) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.22, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. RETRO CREAM SCOOTER BODY, FLOORBOARD & SIDE COWLS
  // =========================================================================
  // Step-through flat floorboard & dark undercarriage
  addMesh(bodyGroup, new THREE.BoxGeometry(0.28, 0.055, 0.56), creamBodyMat, [0, 0.02, 0.04]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.25, 0.04, 0.58), darkTrimMat, [0, -0.02, 0.03]);

  // Sculpted tapered front leg shield (+Z)
  addMesh(bodyGroup, new THREE.BoxGeometry(0.26, 0.44, 0.14), creamBodyMat, [0, 0.24, 0.34], [-0.26, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.11, 0.145, 0.44, 14), creamBodyMat, [0, 0.25, 0.38], [-0.26, 0, 0], [1.0, 1, 0.65]);
  // Inner dark side emblems on front shield
  addMesh(bodyGroup, new THREE.BoxGeometry(0.27, 0.035, 0.035), darkTrimMat, [0, 0.2, 0.32], [-0.26, 0, 0]);

  // Rear body core + rounded Vespa-style side cowls
  addMesh(bodyGroup, new THREE.BoxGeometry(0.26, 0.28, 0.54), creamBodyMat, [0, 0.18, -0.34]);
  addMesh(bodyGroup, new THREE.SphereGeometry(0.18, 16, 12), creamBodyMat, [-0.1, 0.18, -0.36], [0, 0, 0], [0.55, 0.72, 1.45]);
  addMesh(bodyGroup, new THREE.SphereGeometry(0.18, 16, 12), creamBodyMat, [0.1, 0.18, -0.36], [0, 0, 0], [0.55, 0.72, 1.45]);

  // Crimson red stripe sweeping along the lower edge of the rear cowls
  addMesh(bodyGroup, new THREE.BoxGeometry(0.025, 0.035, 0.34), accentRedMat, [-0.175, 0.11, -0.38], [-0.12, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.025, 0.035, 0.34), accentRedMat, [0.175, 0.11, -0.38], [-0.12, 0, 0]);

  // Silver rear swingarm / hub motor pod & rear mudflap
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.09, 0.34), silverAlloyMat, [-0.11, 0.02, -0.34]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.05, 0.05, 0.07, 12), silverAlloyMat, [-0.11, 0.01, -0.46], [0, 0, Math.PI / 2]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.14, 0.14, 0.03), darkTrimMat, [0, 0.05, -0.63], [0.2, 0, 0]);

  // Rear taillight & amber turn signals
  addMesh(bodyGroup, new THREE.BoxGeometry(0.1, 0.06, 0.04), taillightMat, [0, 0.2, -0.62]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), amberLightMat, [-0.09, 0.18, -0.61], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), amberLightMat, [0.09, 0.18, -0.61], [Math.PI / 2, 0, 0]);

  // =========================================================================
  // 2. TAUPE SADDLE SEAT, ROUNDED BACKREST & CHROME GRAB RAIL
  // =========================================================================
  const seatGroup = new THREE.Group();
  seatGroup.position.set(0, 0.34, -0.34);
  bodyGroup.add(seatGroup);

  addMesh(seatGroup, new THREE.BoxGeometry(0.24, 0.09, 0.46), taupeSeatMat, [0, 0, 0]);
  addMesh(seatGroup, new THREE.CylinderGeometry(0.12, 0.12, 0.09, 14), taupeSeatMat, [0, 0, 0.22]);
  addMesh(seatGroup, new THREE.CylinderGeometry(0.12, 0.12, 0.09, 14), taupeSeatMat, [0, 0, -0.22]);

  // Chrome rear grab rail
  addTubeCurve(seatGroup, [
    [-0.1, -0.02, -0.18],
    [-0.12, 0.01, -0.29],
    [0.12, 0.01, -0.29],
    [0.1, -0.02, -0.18]
  ], 0.011, chromeMat, 14);

  // Rounded taupe passenger backrest
  addStrut(seatGroup, [0, 0.01, -0.26], [0, 0.13, -0.28], 0.015, silverAlloyMat);
  addMesh(seatGroup, new THREE.CylinderGeometry(0.09, 0.09, 0.07, 16), taupeSeatMat, [0, 0.18, -0.28], [Math.PI / 2, 0, 0], [1.2, 1, 0.85]);

  // =========================================================================
  // 3. FRONT FORK, FLARED FENDER, ROUND HEADLIGHT, FLYSCREEN & MIRRORS
  // =========================================================================
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.44, 0.32);
  bodyGroup.add(forkPivot);

  // Front fork leg
  addStrut(forkPivot, [0, 0.05, 0.0], [0, -0.45, 0.16], 0.022, silverAlloyMat);

  // Wide flared retro cream front mudguard
  const frontFenderGeo = new THREE.CylinderGeometry(0.25, 0.29, 0.2, 20, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, creamSideMat, [0, -0.39, 0.16]);
  addMesh(forkPivot, new THREE.SphereGeometry(0.21, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), creamSideMat, [0, -0.4, 0.16], [0.15, 0, 0], [0.68, 0.85, 1.25]);

  // Cream handlebar head cowl
  addMesh(forkPivot, new THREE.BoxGeometry(0.22, 0.08, 0.14), creamBodyMat, [0, 0.14, 0.0], [-0.18, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.075, 0.075, 0.1, 14), creamBodyMat, [0, 0.14, 0.01], [0, 0, Math.PI / 2]);

  // Round chrome-bezel retro headlight
  addMesh(forkPivot, new THREE.CylinderGeometry(0.078, 0.068, 0.07, 18), chromeMat, [0, 0.04, 0.11], [Math.PI / 2 - 0.15, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.064, 0.064, 0.02, 18), headlightMat, [0, 0.036, 0.142], [Math.PI / 2 - 0.15, 0, 0]);

  // Mini clear flyscreen above headlight cowl
  addMesh(forkPivot, new THREE.CylinderGeometry(0.08, 0.09, 0.11, 14, 1, true, -Math.PI * 0.4, Math.PI * 0.8), flyscreenGlassMat, [0, 0.22, 0.04], [-0.45, 0, 0]);

  // Handlebars, grips & brake levers
  addStrut(forkPivot, [-0.1, 0.14, -0.01], [-0.24, 0.13, -0.05], 0.015, darkTrimMat);
  addStrut(forkPivot, [0.1, 0.14, -0.01], [0.24, 0.13, -0.05], 0.015, darkTrimMat);
  addStrut(forkPivot, [-0.18, 0.132, -0.035], [-0.25, 0.125, -0.02], 0.005, chromeMat);
  addStrut(forkPivot, [0.18, 0.132, -0.035], [0.25, 0.125, -0.02], 0.005, chromeMat);

  // Round black retro side mirrors on tall stalks
  addStrut(forkPivot, [-0.12, 0.16, -0.01], [-0.2, 0.34, -0.03], 0.006, darkTrimMat);
  addStrut(forkPivot, [0.12, 0.16, -0.01], [0.2, 0.34, -0.03], 0.006, darkTrimMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.055, 0.055, 0.022, 16), darkTrimMat, [-0.21, 0.36, -0.03], [Math.PI / 2, 0, 0.15]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.055, 0.055, 0.022, 16), darkTrimMat, [0.21, 0.36, -0.03], [Math.PI / 2, 0, -0.15]);

  // =========================================================================
  // 4. WHEELS (FRONT WITH BRAKE DISC & REAR)
  // =========================================================================
  const frontWheel = createScooterWheel(0.19, 0.11, true);
  frontWheel.position.set(0, -0.45, 0.16);
  forkPivot.add(frontWheel);

  const rearWheel = createScooterWheel(0.19, 0.115, false);
  rearWheel.position.set(0, -0.01, -0.46);
  bodyGroup.add(rearWheel);

  // --- GROUND CLEANLY AT y = 0 VIA THREE.Box3 ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) {
    root.position.y -= bbox.min.y;
  }

  // --- EXPOSE RIG PARTS & PROCEDURAL UPDATE LOOP ---
  const parts = {
    bodyGroup,
    seatGroup,
    forkPivot,
    frontWheel,
    rearWheel
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const driveSpeed = 8.0;
    const spin = elapsed * driveSpeed;

    frontWheel.rotation.x = spin;
    rearWheel.rotation.x = spin;

    const bounce = Math.sin(elapsed * 8.0) * 0.005 + Math.cos(elapsed * 3.4) * 0.0035;
    const roll = Math.sin(elapsed * 2.2) * 0.018;
    const pitch = Math.cos(elapsed * 4.0) * 0.008;

    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = roll;
    bodyGroup.rotation.x = pitch;

    forkPivot.rotation.y = Math.sin(elapsed * 1.5) * 0.12;
  };

  root.userData.parts = parts;
  root.userData.update = updateAnimation;

  let elapsed = 0;
  let lastMs = null;

  root.onBeforeRender = (_renderer, _scene, _camera, geometry) => {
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