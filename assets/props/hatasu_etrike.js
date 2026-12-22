export const ASSET_META = {
  id: 'hatasu_etrike',
  label: 'Hatasu E-Trike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const pearlWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f2,
    roughness: 0.28,
    metalness: 0.12,
    flatShading: true
  });

  const etrikeRedMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.34,
    metalness: 0.16,
    flatShading: true
  });

  const seatRedMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.56,
    metalness: 0.08,
    flatShading: true
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.55,
    metalness: 0.22,
    flatShading: true
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.28,
    metalness: 0.72,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
    flatShading: true
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.08,
    transparent: true,
    opacity: 0.3,
    transmission: 0.18,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const glassGlareMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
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

  // --- HELPER: E-TRIKE WHEEL (ALLOY OR FULL DISC HUBCAP) ---
  function createETrikeWheel(radius = 0.21, width = 0.11, isRear = false) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.22;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.9;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.06, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, silverMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    if (isRear) {
      const discGeo = new THREE.CylinderGeometry(rimRadius * 0.96, rimRadius * 0.96, width * 0.72, 18);
      discGeo.rotateZ(Math.PI / 2);
      addMesh(wheel, discGeo, silverMat);
    } else {
      const hubGeo = new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width * 0.85, 14);
      hubGeo.rotateZ(Math.PI / 2);
      addMesh(wheel, hubGeo, silverMat);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addStrut(
          wheel,
          [0, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
          [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
          0.011,
          silverMat
        );
      }
    }

    const capGeo = new THREE.CylinderGeometry(radius * 0.1, radius * 0.1, width * 1.05, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, trimBlackMat);

    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; SYMMETRICAL ON X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.25, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. FLOORBOARD, REAR WHITE CABIN & RED ROOF
  // =========================================================================
  // Crimson red main floorboard + step-up rear deck
  addMesh(bodyGroup, new THREE.BoxGeometry(0.94, 0.07, 1.48), etrikeRedMat, [0, 0.0, -0.02]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.12, 0.56), etrikeRedMat, [0, 0.06, -0.48]);

  // White rear cabin shell + flared rear wheel arches
  addMesh(bodyGroup, new THREE.BoxGeometry(0.94, 0.58, 0.06), pearlWhiteMat, [0, 0.36, -0.74]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.42, 0.52), pearlWhiteMat, [-0.44, 0.22, -0.52]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.42, 0.52), pearlWhiteMat, [0.44, 0.22, -0.52]);

  // Rear vertical corner pillars
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.68, 0.16), pearlWhiteMat, [-0.415, 0.72, -0.68]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.68, 0.16), pearlWhiteMat, [0.415, 0.72, -0.68]);

  // Wide rear window frame & glass
  const rearWinShape = createRoundedRectShape(0.68, 0.38, 0.05);
  rearWinShape.holes.push(createRoundedRectShape(0.58, 0.28, 0.035));
  const rearWinGeo = new THREE.ExtrudeGeometry(rearWinShape, { depth: 0.04, bevelEnabled: false });
  rearWinGeo.center();
  addMesh(bodyGroup, rearWinGeo, trimBlackMat, [0, 0.8, -0.73]);
  const rGlass = addMesh(bodyGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.58, 0.28, 0.035)), windowGlassMat, [0, 0.8, -0.735]);
  rGlass.castShadow = false;

  // Rear vertical red taillights
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.14, 0.04), trimBlackMat, [-0.42, 0.38, -0.77]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.14, 0.04), trimBlackMat, [0.42, 0.38, -0.77]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.11, 0.02), taillightMat, [-0.42, 0.38, -0.79]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.11, 0.02), taillightMat, [0.42, 0.38, -0.79]);

  // Crimson red curved roof canopy
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.06, 1.38), etrikeRedMat, [0, 1.12, -0.08], [0.02, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), etrikeRedMat, [0, 1.105, 0.6], [0, 0, Math.PI / 2]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), etrikeRedMat, [0, 1.13, -0.74], [0, 0, Math.PI / 2]);

  // =========================================================================
  // 2. FRONT NOSE, GRILLE, HEADLIGHTS, WINDSHIELD & SIDE MIRRORS (+Z)
  // =========================================================================
  const frontGroup = new THREE.Group();
  frontGroup.position.set(0, 0.34, 0.68);
  bodyGroup.add(frontGroup);

  // Pearl white lower front apron curving over front wheel
  addMesh(frontGroup, new THREE.BoxGeometry(0.84, 0.26, 0.22), pearlWhiteMat, [0, -0.14, 0.06], [0.14, 0, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.42, 0.42, 0.24, 18, 1, false, -Math.PI / 2, Math.PI), pearlWhiteMat, [0, -0.14, 0.09], [0, 0, 0], [1, 1, 0.4]);

  // Wide black front grille + chrome surround + circular center emblem + swept headlights
  addMesh(frontGroup, new THREE.BoxGeometry(0.8, 0.13, 0.06), trimBlackMat, [0, 0.03, 0.15]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.82, 0.145, 0.045), chromeMat, [0, 0.03, 0.14]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.05, 0.05, 0.025, 16), chromeMat, [0, 0.03, 0.18], [Math.PI / 2, 0, 0]);
  addMesh(frontGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), trimBlackMat, [0, 0.03, 0.182], [Math.PI / 2, 0, 0]);

  // Swept-back clear headlights on grille ends
  addMesh(frontGroup, new THREE.BoxGeometry(0.2, 0.085, 0.04), headlightMat, [-0.27, 0.03, 0.168], [0, -0.18, 0.06]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.2, 0.085, 0.04), headlightMat, [0.27, 0.03, 0.168], [0, 0.18, -0.06]);

  // Red upper cowl right below windshield
  addMesh(frontGroup, new THREE.BoxGeometry(0.84, 0.14, 0.14), etrikeRedMat, [0, 0.16, 0.1], [-0.25, 0, 0]);
  addMesh(frontGroup, new THREE.BoxGeometry(0.18, 0.022, 0.02), pearlWhiteMat, [0, 0.16, 0.168], [-0.25, 0, 0]);

  // Red A-pillars connecting front cowl to roof
  addStrut(bodyGroup, [-0.41, 0.54, 0.72], [-0.41, 1.11, 0.57], 0.032, etrikeRedMat);
  addStrut(bodyGroup, [0.41, 0.54, 0.72], [0.41, 1.11, 0.57], 0.032, etrikeRedMat);
  // White lower A-pillar skirts
  addStrut(bodyGroup, [-0.41, 0.02, 0.68], [-0.41, 0.54, 0.72], 0.034, pearlWhiteMat);
  addStrut(bodyGroup, [0.41, 0.02, 0.68], [0.41, 0.54, 0.72], 0.034, pearlWhiteMat);

  // Angled front windshield + black trim + wiper blade
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.83, 0.645);
  wsGroup.rotation.x = -0.25;
  bodyGroup.add(wsGroup);

  const wsTrimShape = createRoundedRectShape(0.8, 0.56, 0.05);
  wsTrimShape.holes.push(createRoundedRectShape(0.68, 0.44, 0.035));
  const wsTrimGeo = new THREE.ExtrudeGeometry(wsTrimShape, { depth: 0.03, bevelEnabled: false });
  wsTrimGeo.center();
  addMesh(wsGroup, wsTrimGeo, trimBlackMat, [0, 0, 0]);

  const wsGlass = addMesh(wsGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.68, 0.44, 0.035)), windowGlassMat, [0, 0, 0.008]);
  wsGlass.castShadow = false;
  const wsGlare = addMesh(wsGroup, new THREE.PlaneGeometry(0.1, 0.36), glassGlareMat, [-0.15, 0, 0.012], [0, 0, -0.25]);
  wsGlare.castShadow = false;

  // Windshield wiper
  addStrut(wsGroup, [0.08, -0.21, 0.025], [-0.18, -0.14, 0.025], 0.009, trimBlackMat);

  // Red side mirrors on A-pillars
  addStrut(bodyGroup, [-0.42, 0.72, 0.65], [-0.52, 0.74, 0.67], 0.012, trimBlackMat);
  addStrut(bodyGroup, [0.42, 0.72, 0.65], [0.52, 0.74, 0.67], 0.012, trimBlackMat);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.1, 0.14, 0.045), etrikeRedMat, [-0.55, 0.75, 0.67], [0, 0.25, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.1, 0.14, 0.045), etrikeRedMat, [0.55, 0.75, 0.67], [0, -0.25, 0]);

  // =========================================================================
  // 3. INTERIOR: DRIVER PEDESTAL SEAT, HANDLEBARS & REAR PASSENGER BENCH
  // =========================================================================
  // Centered Driver Seat on Cylindrical White Pedestal
  const driverSeatGroup = new THREE.Group();
  driverSeatGroup.position.set(0, 0.035, 0.16);
  bodyGroup.add(driverSeatGroup);

  addMesh(driverSeatGroup, new THREE.CylinderGeometry(0.15, 0.15, 0.24, 18), pearlWhiteMat, [0, 0.12, 0]);
  addMesh(driverSeatGroup, new THREE.CylinderGeometry(0.155, 0.155, 0.025, 18), etrikeRedMat, [0, 0.015, 0]);
  addMesh(driverSeatGroup, new THREE.CylinderGeometry(0.155, 0.155, 0.025, 18), etrikeRedMat, [0, 0.24, 0]);
  addMesh(driverSeatGroup, new THREE.BoxGeometry(0.32, 0.08, 0.3), seatRedMat, [0, 0.28, 0]);
  addMesh(driverSeatGroup, new THREE.BoxGeometry(0.28, 0.22, 0.07), seatRedMat, [0, 0.46, -0.14], [-0.08, 0, 0]);

  // Curved grey/chrome tubular armrests on driver seat
  addTubeCurve(driverSeatGroup, [
    [-0.16, 0.26, 0.04],
    [-0.19, 0.34, 0.04],
    [-0.19, 0.42, -0.02],
    [-0.14, 0.43, -0.12]
  ], 0.014, silverMat, 12);
  addTubeCurve(driverSeatGroup, [
    [0.16, 0.26, 0.04],
    [0.19, 0.34, 0.04],
    [0.19, 0.42, -0.02],
    [0.14, 0.43, -0.12]
  ], 0.014, silverMat, 12);

  // Rear Passenger Bench
  const passengerSeatGroup = new THREE.Group();
  passengerSeatGroup.position.set(0, 0.12, -0.48);
  bodyGroup.add(passengerSeatGroup);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.82, 0.09, 0.38), seatRedMat, [0, 0.16, 0.04]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.82, 0.36, 0.09), seatRedMat, [0, 0.36, -0.16], [-0.08, 0, 0]);

  // Steering Fork, Handlebars & Front Fender (Center X = 0)
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.42, 0.52);
  bodyGroup.add(forkPivot);

  addStrut(forkPivot, [0, 0.12, -0.04], [0, -0.35, 0.12], 0.022, trimBlackMat);
  addStrut(forkPivot, [-0.14, 0.12, -0.04], [-0.24, 0.13, -0.08], 0.013, trimBlackMat);
  addStrut(forkPivot, [0.14, 0.12, -0.04], [0.24, 0.13, -0.08], 0.013, trimBlackMat);
  addStrut(forkPivot, [-0.14, 0.12, -0.04], [0.14, 0.12, -0.04], 0.013, trimBlackMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.16, 0.06, 0.1), seatRedMat, [0, 0.14, -0.01], [-0.2, 0, 0]);

  // White rounded front mudguard
  const frontFenderGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.17, 18, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, pearlWhiteMat, [0, -0.36, 0.12]);

  // =========================================================================
  // 4. WHEELS (1 FRONT CENTER, 2 REAR WITH SILVER HUBCAPS)
  // =========================================================================
  const frontWheel = createETrikeWheel(0.21, 0.11, false);
  frontWheel.position.set(0, -0.36, 0.12);
  forkPivot.add(frontWheel);

  const rearLeftWheel = createETrikeWheel(0.21, 0.115, true);
  rearLeftWheel.position.set(-0.46, 0.06, -0.52);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createETrikeWheel(0.21, 0.115, true);
  rearRightWheel.position.set(0.46, 0.06, -0.52);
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
    driverSeatGroup,
    passengerSeatGroup,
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