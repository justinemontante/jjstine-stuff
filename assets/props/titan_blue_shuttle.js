export const ASSET_META = {
  id: 'titan_blue_shuttle',
  label: 'Titan Blue E-Shuttle',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const bodyBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.25,
    metalness: 0.22,
    flatShading: true
  });

  const roofIceBlueMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.34,
    metalness: 0.14,
    flatShading: true
  });

  const solarPanelMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.2,
    metalness: 0.68,
    flatShading: true
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.55,
    metalness: 0.25,
    flatShading: true
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.68,
    metalness: 0.06,
    flatShading: true
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    roughness: 0.24,
    metalness: 0.78,
    flatShading: true
  });

  const curtainGreyMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.72,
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

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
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
    emissiveIntensity: 0.6,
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

  function createShuttleWheel(radius = 0.185, width = 0.1) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.24;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.9;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.06, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, silverMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, trimBlackMat);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.01,
        silverMat
      );
    }
    return wheel;
  }

  // --- BODY ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.24, 0);
  root.add(bodyGroup);

  // Chassis, silver side step trim & rear blue body
  addMesh(bodyGroup, new THREE.BoxGeometry(0.84, 0.06, 1.56), trimBlackMat, [0, 0.0, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.9, 0.04, 0.96), silverMat, [0, 0.02, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.86, 0.28, 0.54), bodyBlueMat, [0, 0.17, -0.54]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.06, 0.03), taillightMat, [-0.34, 0.2, -0.82]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.06, 0.03), taillightMat, [0.34, 0.2, -0.82]);

  // Blue wheel arch flares
  [
    [-0.42, 0.04, 0.56],
    [0.42, 0.04, 0.56],
    [-0.42, 0.04, -0.56],
    [0.42, 0.04, -0.56]
  ].forEach(([fx, fy, fz]) => {
    const flareGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.13, 18, 1, true, -0.15, Math.PI * 0.72);
    flareGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, flareGeo, bodyBlueMat, [fx, fy, fz]);
  });

  // Front Blue Hood, Square Headlights & Black Tubular Bullbar
  const frontGroup = new THREE.Group();
  frontGroup.position.set(0, 0.26, 0.62);
  bodyGroup.add(frontGroup);

  addMesh(frontGroup, new THREE.BoxGeometry(0.84, 0.2, 0.34), bodyBlueMat, [0, 0.18, 0.02], [0.24, 0, 0]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.86, 0.36, 0.22), bodyBlueMat, [0, -0.02, 0.12]);

  [-0.25, 0.25].forEach((hx) => {
    addMesh(frontGroup, new THREE.BoxGeometry(0.16, 0.11, 0.04), silverMat, [hx, 0.05, 0.23]);
    addMesh(frontGroup, new THREE.BoxGeometry(0.12, 0.08, 0.045), headlightMat, [hx, 0.05, 0.235]);
    addMesh(frontGroup, new THREE.BoxGeometry(0.05, 0.03, 0.03), amberLightMat, [hx, -0.12, 0.23]);
  });

  addTubeCurve(frontGroup, [
    [-0.41, -0.18, 0.18],
    [-0.36, -0.18, 0.29],
    [-0.3, 0.2, 0.22],
    [0.3, 0.2, 0.22],
    [0.36, -0.18, 0.29],
    [0.41, -0.18, 0.18]
  ], 0.015, trimBlackMat, 24);
  addStrut(frontGroup, [-0.36, -0.02, 0.26], [0.36, -0.02, 0.26], 0.014, trimBlackMat);

  // Light Blue Roof Canopy + Solar Panel + LED Lightbar + Rolled Rain Curtains
  addMesh(bodyGroup, new THREE.BoxGeometry(0.9, 0.06, 1.44), roofIceBlueMat, [0, 1.24, -0.06], [0.02, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.74, 0.02, 1.1), solarPanelMat, [0, 1.275, -0.08], [0.02, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.46, 0.055, 0.07), headlightMat, [0, 1.29, 0.62]);

  // Rolled-up grey rain curtains under roof edges
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.042, 0.042, 1.2, 10), curtainGreyMat, [-0.45, 1.18, -0.06], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.042, 0.042, 1.2, 10), curtainGreyMat, [0.45, 1.18, -0.06], [Math.PI / 2, 0, 0]);

  // Black A/B Pillars, Windshield, Wiper & Mirrors
  addStrut(bodyGroup, [-0.41, 0.56, 0.64], [-0.41, 1.22, 0.6], 0.024, trimBlackMat);
  addStrut(bodyGroup, [0.41, 0.56, 0.64], [0.41, 1.22, 0.6], 0.024, trimBlackMat);
  addStrut(bodyGroup, [-0.41, 0.3, -0.74], [-0.41, 1.24, -0.74], 0.022, trimBlackMat);
  addStrut(bodyGroup, [0.41, 0.3, -0.74], [0.41, 1.24, -0.74], 0.022, trimBlackMat);

  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.88, 0.62);
  wsGroup.rotation.x = -0.08;
  bodyGroup.add(wsGroup);

  const wsTrimShape = createRoundedRectShape(0.82, 0.64, 0.04);
  wsTrimShape.holes.push(createRoundedRectShape(0.72, 0.54, 0.025));
  const wsTrimGeo = new THREE.ExtrudeGeometry(wsTrimShape, { depth: 0.026, bevelEnabled: false });
  wsTrimGeo.center();
  addMesh(wsGroup, wsTrimGeo, trimBlackMat, [0, 0, 0]);
  const wsGlass = addMesh(wsGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.72, 0.54, 0.025)), windowGlassMat, [0, 0, 0.008]);
  wsGlass.castShadow = false;
  addStrut(wsGroup, [-0.14, -0.26, 0.022], [0.16, 0.2, 0.022], 0.009, trimBlackMat);

  addStrut(bodyGroup, [-0.42, 0.92, 0.61], [-0.52, 0.94, 0.63], 0.012, trimBlackMat);
  addStrut(bodyGroup, [0.42, 0.92, 0.61], [0.52, 0.94, 0.63], 0.012, trimBlackMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.13, 0.04), trimBlackMat, [-0.54, 0.95, 0.63], [0, 0.25, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.13, 0.04), trimBlackMat, [0.54, 0.95, 0.63], [0, -0.25, 0]);

  // Steering Wheel & Blue-Base Black Seats
  addMesh(bodyGroup, new THREE.BoxGeometry(0.74, 0.14, 0.16), trimBlackMat, [0, 0.52, 0.46]);
  addStrut(bodyGroup, [0, 0.52, 0.44], [0, 0.66, 0.3], 0.024, trimBlackMat);
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 0.67, 0.29);
  steeringWheel.rotation.x = 0.72;
  bodyGroup.add(steeringWheel);
  addMesh(steeringWheel, new THREE.TorusGeometry(0.13, 0.016, 10, 24), trimBlackMat);
  addStrut(steeringWheel, [-0.12, 0, 0], [0.12, 0, 0], 0.012, trimBlackMat);

  // Front & Rear Seats
  addMesh(bodyGroup, new THREE.BoxGeometry(0.54, 0.26, 0.36), bodyBlueMat, [0, 0.16, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.56, 0.07, 0.36), seatBlackMat, [0, 0.32, 0.0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.5, 0.24, 0.07), seatBlackMat, [0, 0.54, -0.16], [-0.08, 0, 0]);

  addMesh(bodyGroup, new THREE.BoxGeometry(0.84, 0.08, 0.38), seatBlackMat, [0, 0.34, -0.5]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.82, 0.28, 0.08), seatBlackMat, [0, 0.58, -0.68], [-0.08, 0, 0]);

  // --- WHEELS ---
  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(-0.42, 0.0, 0.56);
  bodyGroup.add(frontLeftPivot);
  const frontLeftWheel = createShuttleWheel(0.185, 0.1);
  frontLeftPivot.add(frontLeftWheel);

  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(0.42, 0.0, 0.56);
  bodyGroup.add(frontRightPivot);
  const frontRightWheel = createShuttleWheel(0.185, 0.1);
  frontRightPivot.add(frontRightWheel);

  const rearLeftWheel = createShuttleWheel(0.185, 0.1);
  rearLeftWheel.position.set(-0.42, 0.0, -0.56);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createShuttleWheel(0.185, 0.1);
  rearRightWheel.position.set(0.42, 0.0, -0.56);
  bodyGroup.add(rearRightWheel);

  // --- GROUND & ANIMATE ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) root.position.y -= bbox.min.y;

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const spin = elapsed * 7.5;
    frontLeftWheel.rotation.x = spin;
    frontRightWheel.rotation.x = spin;
    rearLeftWheel.rotation.x = spin;
    rearRightWheel.rotation.x = spin;

    const steer = Math.sin(elapsed * 1.4) * 0.14;
    frontLeftPivot.rotation.y = steer;
    frontRightPivot.rotation.y = steer;
    steeringWheel.rotation.z = -steer * 1.8;

    const bounce = Math.sin(elapsed * 8.0) * 0.005;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.012;
  };

  root.userData.parts = { bodyGroup, steeringWheel, frontLeftPivot, frontRightPivot, frontLeftWheel, frontRightWheel, rearLeftWheel, rearRightWheel };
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