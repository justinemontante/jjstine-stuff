export const ASSET_META = {
  id: 'hatasu_buggy',
  label: 'Hatasu Purple Buggy',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const buggyPurpleMat = new THREE.MeshStandardMaterial({
    color: 0x9472e6,
    roughness: 0.22,
    metalness: 0.24,
    flatShading: true
  });

  const roofBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.58,
    metalness: 0.18,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.5,
    metalness: 0.3,
    flatShading: true
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.68,
    metalness: 0.06,
    flatShading: true
  });

  const tanAccentMat = new THREE.MeshStandardMaterial({
    color: 0xe6bf83,
    roughness: 0.55,
    metalness: 0.06,
    flatShading: true
  });

  const silverAlloyMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    roughness: 0.24,
    metalness: 0.78,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
    flatShading: true
  });

  const plateRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.35,
    metalness: 0.12,
    flatShading: true
  });

  const plateWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.38,
    metalness: 0.08,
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
    emissiveIntensity: 0.62,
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
    emissiveIntensity: 0.62,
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

  // --- HELPER: BUGGY SILVER ALLOY WHEEL ---
  function createBuggyWheel(radius = 0.19, width = 0.105) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.24;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.9;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.06, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, silverAlloyMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, silverAlloyMat);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.011,
        silverAlloyMat
      );
    }

    const capGeo = new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, width * 1.05, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, trimBlackMat);

    return wheel;
  }

  // --- HELPER: HANGING CEILING GRAB STRAP ---
  function createGrabStrap() {
    const strap = new THREE.Group();
    addStrut(strap, [0, 0, 0], [0, -0.055, 0], 0.007, tanAccentMat);
    addMesh(strap, new THREE.TorusGeometry(0.024, 0.006, 8, 16), tanAccentMat, [0, -0.075, 0]);
    return strap;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; 4-WHEELED SYMMETRICAL) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.24, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. CHASSIS, FLOORBOARD, SIDE SKIRTS & BLACK FENDER FLARES
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(0.86, 0.06, 1.56), trimBlackMat, [0, 0.0, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.035, 0.96), silverAlloyMat, [0, 0.015, 0.0]);

  // Rear purple body tub & rear taillights
  addMesh(bodyGroup, new THREE.BoxGeometry(0.88, 0.3, 0.56), buggyPurpleMat, [0, 0.18, -0.54]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.06, 0.03), taillightMat, [-0.34, 0.22, -0.83]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.06, 0.03), taillightMat, [0.34, 0.22, -0.83]);

  // 4 Black wheel arch fender flares
  [
    [-0.43, 0.03, 0.56],
    [0.43, 0.03, 0.56],
    [-0.43, 0.03, -0.56],
    [0.43, 0.03, -0.56]
  ].forEach(([fx, fy, fz]) => {
    const flareGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 18, 1, true, -0.15, Math.PI * 0.72);
    flareGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, flareGeo, roofBlackMat, [fx, fy, fz]);
  });

  // =========================================================================
  // 2. SCULPTED PURPLE FRONT HOOD, DUAL HEADLIGHTS, BULLBAR & LICENSE PLATE
  // =========================================================================
  const frontGroup = new THREE.Group();
  frontGroup.position.set(0, 0.26, 0.62);
  bodyGroup.add(frontGroup);

  // Upper sloped hood & lower vertical fascia
  addMesh(frontGroup, new THREE.BoxGeometry(0.86, 0.14, 0.36), buggyPurpleMat, [0, 0.22, 0.02], [0.22, 0, 0]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.88, 0.34, 0.24), buggyPurpleMat, [0, 0.02, 0.12]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.88, 0.14, 0.2), buggyPurpleMat, [0, -0.14, 0.14]);

  // White/Silver "BUGGY" decal bar on hood
  addMesh(frontGroup, new THREE.BoxGeometry(0.28, 0.025, 0.02), plateWhiteMat, [0.16, 0.28, 0.14], [0.22, 0, 0]);

  // Dual wide rectangular chrome-bezel headlights with projector + amber corner
  [-0.24, 0.24].forEach((hx) => {
    addMesh(frontGroup, new THREE.BoxGeometry(0.26, 0.11, 0.04), chromeMat, [hx, 0.06, 0.24]);
    addMesh(frontGroup, new THREE.BoxGeometry(0.23, 0.085, 0.045), trimBlackMat, [hx, 0.06, 0.242]);
    addMesh(frontGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.02, 14), headlightMat, [hx, 0.06, 0.26], [Math.PI / 2, 0, 0]);
    const cornerOffset = hx < 0 ? -0.085 : 0.085;
    addMesh(frontGroup, new THREE.BoxGeometry(0.035, 0.055, 0.02), amberLightMat, [hx + cornerOffset, 0.06, 0.26]);
  });

  // Red & white HATASU front license plate
  addMesh(frontGroup, new THREE.BoxGeometry(0.18, 0.09, 0.02), plateWhiteMat, [0, -0.14, 0.245]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.16, 0.065, 0.024), plateRedMat, [0, -0.14, 0.246]);

  // Black tubular front bullbar / brush guard
  addTubeCurve(frontGroup, [
    [-0.41, -0.18, 0.2],
    [-0.36, -0.18, 0.3],
    [-0.18, -0.18, 0.3],
    [-0.12, 0.0, 0.3],
    [0.12, 0.0, 0.3],
    [0.18, -0.18, 0.3],
    [0.36, -0.18, 0.3],
    [0.41, -0.18, 0.2]
  ], 0.015, trimBlackMat, 28);
  addStrut(frontGroup, [-0.36, -0.18, 0.3], [0.36, -0.18, 0.3], 0.014, trimBlackMat);

  // =========================================================================
  // 3. ROOF CANOPY, WINDSHIELD, MIRRORS, WIPER & HANGING GRAB STRAPS
  // =========================================================================
  // Matte black roof canopy
  addMesh(bodyGroup, new THREE.BoxGeometry(0.9, 0.06, 1.44), roofBlackMat, [0, 1.24, -0.06], [0.02, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.88, 10), roofBlackMat, [0, 1.225, 0.65], [0, 0, Math.PI / 2]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.88, 10), roofBlackMat, [0, 1.25, -0.76], [0, 0, Math.PI / 2]);

  // Black A-pillars & Rear B-pillars
  addStrut(bodyGroup, [-0.42, 0.56, 0.66], [-0.42, 1.22, 0.62], 0.024, trimBlackMat);
  addStrut(bodyGroup, [0.42, 0.56, 0.66], [0.42, 1.22, 0.62], 0.024, trimBlackMat);
  addStrut(bodyGroup, [-0.42, 0.32, -0.74], [-0.42, 1.24, -0.74], 0.022, trimBlackMat);
  addStrut(bodyGroup, [0.42, 0.32, -0.74], [0.42, 1.24, -0.74], 0.022, trimBlackMat);

  // Large front windshield + black trim + wiper
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.89, 0.64);
  wsGroup.rotation.x = -0.06;
  bodyGroup.add(wsGroup);

  const wsTrimShape = createRoundedRectShape(0.84, 0.64, 0.04);
  wsTrimShape.holes.push(createRoundedRectShape(0.74, 0.54, 0.025));
  const wsTrimGeo = new THREE.ExtrudeGeometry(wsTrimShape, { depth: 0.026, bevelEnabled: false });
  wsTrimGeo.center();
  addMesh(wsGroup, wsTrimGeo, trimBlackMat, [0, 0, 0]);

  const wsGlass = addMesh(wsGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.74, 0.54, 0.025)), windowGlassMat, [0, 0, 0.008]);
  wsGlass.castShadow = false;
  const wsGlare = addMesh(wsGroup, new THREE.PlaneGeometry(0.1, 0.44), glassGlareMat, [-0.18, 0, 0.012], [0, 0, -0.2]);
  wsGlare.castShadow = false;

  // Windshield wiper
  addStrut(wsGroup, [0.06, -0.26, 0.022], [0.22, 0.14, 0.022], 0.009, trimBlackMat);

  // Side mirrors with amber turn-signal strip on outer edge
  addStrut(bodyGroup, [-0.42, 0.94, 0.63], [-0.54, 0.96, 0.65], 0.012, trimBlackMat);
  addStrut(bodyGroup, [0.42, 0.94, 0.63], [0.54, 0.96, 0.65], 0.012, trimBlackMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.09, 0.14, 0.045), trimBlackMat, [-0.56, 0.98, 0.65], [0, 0.25, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.09, 0.14, 0.045), trimBlackMat, [0.56, 0.98, 0.65], [0, -0.25, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.02, 0.045, 0.048), amberLightMat, [-0.595, 1.02, 0.655], [0, 0.25, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.02, 0.045, 0.048), amberLightMat, [0.595, 1.02, 0.655], [0, -0.25, 0]);

  // 4 Hanging Tan/Yellow Grab Straps inside the roof
  [
    [-0.18, 1.2, 0.45],
    [0.18, 1.2, 0.45],
    [-0.28, 1.21, -0.15],
    [0.28, 1.21, -0.15]
  ].forEach(([sx, sy, sz]) => {
    const strap = createGrabStrap();
    strap.position.set(sx, sy, sz);
    bodyGroup.add(strap);
  });

  // =========================================================================
  // 4. INTERIOR: CAR STEERING WHEEL, FRONT SEAT (TAN ARMRESTS) & REAR BENCH
  // =========================================================================
  // Dashboard & Car-Style Steering Wheel
  addMesh(bodyGroup, new THREE.BoxGeometry(0.76, 0.14, 0.16), trimBlackMat, [0, 0.52, 0.48]);
  addStrut(bodyGroup, [0, 0.52, 0.46], [0, 0.66, 0.32], 0.024, trimBlackMat);

  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 0.67, 0.31);
  steeringWheel.rotation.x = 0.72;
  bodyGroup.add(steeringWheel);

  addMesh(steeringWheel, new THREE.TorusGeometry(0.13, 0.016, 10, 24), trimBlackMat);
  addStrut(steeringWheel, [-0.12, 0, 0], [0.12, 0, 0], 0.012, trimBlackMat);
  addStrut(steeringWheel, [0, 0, 0], [0, -0.12, 0], 0.012, trimBlackMat);
  addMesh(steeringWheel, new THREE.CylinderGeometry(0.036, 0.036, 0.025, 12), trimBlackMat, [0, 0, 0], [Math.PI / 2, 0, 0]);

  // Front Seat on Lavender Purple Base Box + Black Cushion/Backrest + Tan Armrests
  const frontSeatGroup = new THREE.Group();
  frontSeatGroup.position.set(0, 0.03, 0.0);
  bodyGroup.add(frontSeatGroup);

  addMesh(frontSeatGroup, new THREE.BoxGeometry(0.54, 0.28, 0.36), buggyPurpleMat, [0, 0.14, 0.0]);
  addMesh(frontSeatGroup, new THREE.BoxGeometry(0.56, 0.07, 0.36), seatBlackMat, [0, 0.31, 0.0]);
  addMesh(frontSeatGroup, new THREE.BoxGeometry(0.46, 0.24, 0.07), seatBlackMat, [0, 0.54, -0.16], [-0.08, 0, 0]);

  [-0.29, 0.29].forEach((ax) => {
    addTubeCurve(frontSeatGroup, [
      [ax, 0.28, 0.08],
      [ax, 0.44, 0.06],
      [ax, 0.46, -0.16]
    ], 0.014, trimBlackMat, 12);
    addMesh(frontSeatGroup, new THREE.BoxGeometry(0.05, 0.038, 0.16), tanAccentMat, [ax, 0.46, -0.02]);
  });

  // Rear Passenger Bench + Black Rear Grab Rails
  const rearSeatGroup = new THREE.Group();
  rearSeatGroup.position.set(0, 0.32, -0.52);
  bodyGroup.add(rearSeatGroup);

  addMesh(rearSeatGroup, new THREE.BoxGeometry(0.84, 0.08, 0.38), seatBlackMat, [0, 0.04, 0.02]);
  addMesh(rearSeatGroup, new THREE.BoxGeometry(0.82, 0.28, 0.08), seatBlackMat, [0, 0.28, -0.16], [-0.08, 0, 0]);

  [-0.41, 0.41].forEach((rx) => {
    addTubeCurve(rearSeatGroup, [
      [rx, 0.06, 0.18],
      [rx, 0.2, 0.14],
      [rx, 0.22, -0.18]
    ], 0.013, trimBlackMat, 12);
  });

  // =========================================================================
  // 5. WHEELS (4 SILVER ALLOY WHEELS)
  // =========================================================================
  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(-0.42, 0.0, 0.56);
  bodyGroup.add(frontLeftPivot);
  const frontLeftWheel = createBuggyWheel(0.19, 0.105);
  frontLeftPivot.add(frontLeftWheel);

  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(0.42, 0.0, 0.56);
  bodyGroup.add(frontRightPivot);
  const frontRightWheel = createBuggyWheel(0.19, 0.105);
  frontRightPivot.add(frontRightWheel);

  const rearLeftWheel = createBuggyWheel(0.19, 0.105);
  rearLeftWheel.position.set(-0.42, 0.0, -0.56);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createBuggyWheel(0.19, 0.105);
  rearRightWheel.position.set(0.42, 0.0, -0.56);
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
    steeringWheel,
    frontSeatGroup,
    rearSeatGroup,
    frontLeftPivot,
    frontRightPivot,
    frontLeftWheel,
    frontRightWheel,
    rearLeftWheel,
    rearRightWheel
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const driveSpeed = 7.5;
    const spin = elapsed * driveSpeed;

    frontLeftWheel.rotation.x = spin;
    frontRightWheel.rotation.x = spin;
    rearLeftWheel.rotation.x = spin;
    rearRightWheel.rotation.x = spin;

    const steer = Math.sin(elapsed * 1.4) * 0.14;
    frontLeftPivot.rotation.y = steer;
    frontRightPivot.rotation.y = steer;
    steeringWheel.rotation.z = -steer * 1.8;

    const bounce = Math.sin(elapsed * 8.0) * 0.005 + Math.cos(elapsed * 3.4) * 0.0035;
    const roll = Math.sin(elapsed * 2.2) * 0.012;
    const pitch = Math.cos(elapsed * 4.0) * 0.007;

    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = roll;
    bodyGroup.rotation.x = pitch;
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