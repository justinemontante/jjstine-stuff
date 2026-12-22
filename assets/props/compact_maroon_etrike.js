export const ASSET_META = {
  id: 'compact_maroon_etrike',
  label: 'Cream & Maroon E-Trike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const creamBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf2eee0,
    roughness: 0.28,
    metalness: 0.1,
    flatShading: true
  });

  const creamSideMat = new THREE.MeshStandardMaterial({
    color: 0xf2eee0,
    roughness: 0.28,
    metalness: 0.1,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const maroonMat = new THREE.MeshStandardMaterial({
    color: 0x8b3a40,
    roughness: 0.42,
    metalness: 0.12,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.56,
    metalness: 0.22,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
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

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.06,
    transparent: true,
    opacity: 0.28,
    transmission: 0.2,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const glassGlareMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.6,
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

  function addTubeCurve(parent, pts, radius, mat, tubularSegments = 18) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return addMesh(parent, new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false), mat);
  }

  function createRoundedRectShape(w, h, r, cx = 0, cy = 0) {
    const shape = new THREE.Shape();
    const x = cx - w / 2;
    const y = cy - h / 2;
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r);
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  }

  // --- HELPER: SMALL BLACK ALLOY E-TRIKE WHEEL ---
  function createSmallAlloyWheel(radius = 0.175, width = 0.095) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.24;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 26);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.92;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.065, 10, 26);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, darkTrimMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width * 0.85, 12);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, darkTrimMat);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.01,
        darkTrimMat
      );
    }

    const capGeo = new THREE.CylinderGeometry(radius * 0.1, radius * 0.1, width * 1.05, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, amberLightMat);

    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; SYMMETRICAL ON X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.22, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. FLOORBOARD, BATTERY BOX, REAR PODS & CREAM FENDERS
  // =========================================================================
  // Cream floorboard base + maroon foot mat
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.055, 1.08), creamBodyMat, [0, 0.0, 0.06]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.6, 0.02, 0.96), maroonMat, [0, 0.025, 0.06]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.56, 0.04, 0.98), darkTrimMat, [0, -0.02, 0.04]);

  // Tall cream battery box under front seat (with subtle dark stripes)
  addMesh(bodyGroup, new THREE.BoxGeometry(0.36, 0.22, 0.34), creamBodyMat, [0, 0.13, 0.04]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.37, 0.016, 0.26), darkTrimMat, [0, 0.15, 0.04]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.37, 0.016, 0.26), darkTrimMat, [0, 0.11, 0.04]);

  // Rear axle deck, cream side battery/storage pods & taillights
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.16, 0.42), darkTrimMat, [0, 0.08, -0.38]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.22, 0.36), creamBodyMat, [-0.24, 0.22, -0.38]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.22, 0.36), creamBodyMat, [0.24, 0.22, -0.38]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.05, 0.03), taillightMat, [-0.24, 0.22, -0.57]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.05, 0.03), taillightMat, [0.24, 0.22, -0.57]);

  // Cream rear wheel fenders (curved over the 2 rear wheels)
  [-0.36, 0.36].forEach((fx) => {
    const rFenderGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 18, 1, true, -0.2, Math.PI * 0.8);
    rFenderGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, rFenderGeo, creamSideMat, [fx, 0.01, -0.44]);
  });

  // =========================================================================
  // 2. ROUNDED CREAM FRONT APRON, CENTER HEADLIGHT, WINDSHIELD & ROOF CANOPY
  // =========================================================================
  const frontGroup = new THREE.Group();
  frontGroup.position.set(0, 0.28, 0.56);
  bodyGroup.add(frontGroup);

  // Rounded cream front shield + maroon inner backing
  addMesh(frontGroup, new THREE.BoxGeometry(0.56, 0.44, 0.14), creamBodyMat, [0, 0.0, 0], [-0.18, 0, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.28, 0.28, 0.44, 16), creamBodyMat, [0, 0.0, 0.02], [-0.18, 0, 0], [1, 1, 0.35]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.5, 0.42, 0.04), maroonMat, [0, 0.01, -0.07], [-0.18, 0, 0]);

  // Centered round headlight with maroon ring (moved slightly up)
  addMesh(frontGroup, new THREE.CylinderGeometry(0.095, 0.095, 0.03, 18), maroonMat, [0, 0.07, 0.103], [Math.PI / 2 - 0.18, 0, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.075, 0.075, 0.035, 18), chromeMat, [0, 0.07, 0.108], [Math.PI / 2 - 0.18, 0, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.062, 0.062, 0.04, 18), headlightMat, [0, 0.07, 0.113], [Math.PI / 2 - 0.18, 0, 0]);

  // Left & right horizontal marker/signal pods (aligned with headlight)
  addMesh(frontGroup, new THREE.BoxGeometry(0.11, 0.022, 0.03), maroonMat, [-0.19, 0.07, 0.083], [0, -0.25, 0]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.11, 0.022, 0.03), maroonMat, [0.19, 0.07, 0.083], [0, 0.25, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10), headlightMat, [-0.22, 0.07, 0.078], [Math.PI / 2, 0, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10), headlightMat, [0.22, 0.07, 0.078], [Math.PI / 2, 0, 0]);

  // Sweeping maroon A-pillars curving seamlessly into the canopy roof
  addTubeCurve(bodyGroup, [
    [-0.27, 0.48, 0.56],
    [-0.27, 0.88, 0.48],
    [-0.27, 1.12, 0.28],
    [-0.27, 1.16, -0.05]
  ], 0.024, maroonMat, 18);
  addTubeCurve(bodyGroup, [
    [0.27, 0.48, 0.56],
    [0.27, 0.88, 0.48],
    [0.27, 1.12, 0.28],
    [0.27, 1.16, -0.05]
  ], 0.024, maroonMat, 18);

  // Curved maroon canopy roof extending over the rear
  addMesh(bodyGroup, new THREE.BoxGeometry(0.62, 0.05, 0.72), maroonMat, [0, 1.16, -0.22], [0.02, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.62, 0.05, 0.42), maroonMat, [0, 1.07, 0.28], [0.42, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.62, 10), maroonMat, [0, 1.14, -0.57], [0, 0, Math.PI / 2]);

  // Open-back cream tubular ladder frame supporting rear of roof
  addStrut(bodyGroup, [-0.26, 0.28, -0.54], [-0.26, 1.13, -0.54], 0.015, creamBodyMat);
  addStrut(bodyGroup, [0.26, 0.28, -0.54], [0.26, 1.13, -0.54], 0.015, creamBodyMat);
  addStrut(bodyGroup, [-0.26, 0.72, -0.54], [0.26, 0.72, -0.54], 0.011, creamBodyMat);
  addStrut(bodyGroup, [-0.26, 0.94, -0.54], [0.26, 0.94, -0.54], 0.011, creamBodyMat);

  // Curved front windshield + black trim + tall vertical wiper + big black side mirrors
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.78, 0.505);
  wsGroup.rotation.x = -0.24;
  bodyGroup.add(wsGroup);

  const wsTrimShape = createRoundedRectShape(0.54, 0.56, 0.06);
  wsTrimShape.holes.push(createRoundedRectShape(0.45, 0.47, 0.045));
  const wsTrimGeo = new THREE.ExtrudeGeometry(wsTrimShape, { depth: 0.028, bevelEnabled: false });
  wsTrimGeo.center();
  addMesh(wsGroup, wsTrimGeo, darkTrimMat, [0, 0, 0]);

  const wsGlass = addMesh(wsGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.45, 0.47, 0.045)), windowGlassMat, [0, 0, 0.008]);
  wsGlass.castShadow = false;
  const wsGlare = addMesh(wsGroup, new THREE.PlaneGeometry(0.08, 0.36), glassGlareMat, [-0.1, 0, 0.012], [0, 0, -0.2]);
  wsGlare.castShadow = false;

  // Tall vertical windshield wiper
  addStrut(wsGroup, [-0.14, -0.24, 0.025], [-0.1, 0.18, 0.025], 0.009, darkTrimMat);

  // Large rounded-rectangle black side mirrors on A-pillars
  addStrut(bodyGroup, [-0.28, 0.72, 0.49], [-0.39, 0.76, 0.51], 0.012, darkTrimMat);
  addStrut(bodyGroup, [0.28, 0.72, 0.49], [0.39, 0.76, 0.51], 0.012, darkTrimMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.09, 0.13, 0.04), darkTrimMat, [-0.41, 0.77, 0.51], [0, 0.25, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.09, 0.13, 0.04), darkTrimMat, [0.41, 0.77, 0.51], [0, -0.25, 0]);

  // =========================================================================
  // 3. SEATS (FRONT BATTERY-BOX SEAT, ELEVATED REAR SEAT) & HANDLEBARS
  // =========================================================================
  // Front compact seat on battery box
  addMesh(bodyGroup, new THREE.BoxGeometry(0.28, 0.06, 0.26), maroonMat, [0, 0.26, 0.04]);

  // Elevated rear passenger seat with maroon cushion, backrest & cream/black armrests
  const rearSeatGroup = new THREE.Group();
  rearSeatGroup.position.set(0, 0.32, -0.34);
  bodyGroup.add(rearSeatGroup);

  addMesh(rearSeatGroup, new THREE.BoxGeometry(0.56, 0.07, 0.34), maroonMat, [0, 0.035, 0.02]);
  addMesh(rearSeatGroup, new THREE.BoxGeometry(0.42, 0.24, 0.07), maroonMat, [0, 0.24, -0.15], [-0.08, 0, 0]);

  // Cream tubular armrests with black pads
  [-0.27, 0.27].forEach((ax) => {
    addTubeCurve(rearSeatGroup, [
      [ax, 0.02, 0.14],
      [ax, 0.16, 0.12],
      [ax, 0.18, -0.16]
    ], 0.013, creamBodyMat, 12);
    addMesh(rearSeatGroup, new THREE.BoxGeometry(0.045, 0.035, 0.16), darkTrimMat, [ax, 0.18, 0.03]);
  });

  // Exposed Steering Fork, Handlebars & Forward-Positioned Front Mudguard
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.42, 0.44);
  bodyGroup.add(forkPivot);

  addStrut(forkPivot, [0, 0.14, -0.02], [0, -0.38, 0.26], 0.02, darkTrimMat);
  addStrut(forkPivot, [-0.14, 0.14, -0.04], [0.14, 0.14, -0.04], 0.012, chromeMat);
  addStrut(forkPivot, [-0.14, 0.14, -0.04], [-0.24, 0.14, -0.08], 0.014, darkTrimMat);
  addStrut(forkPivot, [0.14, 0.14, -0.04], [0.24, 0.14, -0.08], 0.014, darkTrimMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.14, 0.055, 0.04), darkTrimMat, [0, 0.17, 0.01], [-0.35, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.12, 0.04, 0.045), maroonMat, [0, 0.16, 0.012], [-0.35, 0, 0]);

  // Cream front mudguard (adjusted forward)
  const frontFenderGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.15, 18, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, creamSideMat, [0, -0.38, 0.26]);

  // =========================================================================
  // 4. WHEELS (1 FRONT FORWARD, 2 REAR)
  // =========================================================================
  const frontWheel = createSmallAlloyWheel(0.175, 0.095);
  frontWheel.position.set(0, -0.38, 0.26);
  forkPivot.add(frontWheel);

  const rearLeftWheel = createSmallAlloyWheel(0.175, 0.1);
  rearLeftWheel.position.set(-0.36, 0.01, -0.44);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createSmallAlloyWheel(0.175, 0.1);
  rearRightWheel.position.set(0.36, 0.01, -0.44);
  bodyGroup.add(rearRightWheel);

  // --- GROUND CLEANLY AT y = 0 VIA THREE.Box3 ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) {
    root.position.y -= bbox.min.y;
  }

  // --- EXPOSE RIG PARTS & PROCEDURAL UPDATE LOOP ---
  const parts = {
    bodyGroup,
    frontGroup,
    rearSeatGroup,
    forkPivot,
    frontWheel,
    rearLeftWheel,
    rearRightWheel
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const driveSpeed = 7.5;
    const spin = elapsed * driveSpeed;

    frontWheel.rotation.x = spin;
    rearLeftWheel.rotation.x = spin;
    rearRightWheel.rotation.x = spin;

    const bounce = Math.sin(elapsed * 8.0) * 0.005 + Math.cos(elapsed * 3.4) * 0.0035;
    const roll = Math.sin(elapsed * 2.2) * 0.014;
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