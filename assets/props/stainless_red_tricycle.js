export const ASSET_META = {
  id: 'stainless_red_tricycle',
  label: 'Stainless White & Red Tricycle',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
    flatShading: true
  });

  const stainlessSideMat = new THREE.MeshStandardMaterial({
    color: 0xd8e0e8,
    roughness: 0.2,
    metalness: 0.85,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const trapalWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.08,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const seatRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.48,
    metalness: 0.1,
    flatShading: true
  });

  const redMagMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.24,
    metalness: 0.68,
    flatShading: true
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.48,
    metalness: 0.48,
    flatShading: true
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.68,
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

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.5,
    roughness: 0.15,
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
    emissiveIntensity: 0.55,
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

  // --- HELPER: WIRE-SPOKED WHEEL (FOR MOTORCYCLE) ---
  function createSpokedWheel(radius = 0.27, width = 0.1, spokeCount = 24) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.155;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 2.02;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.055, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, chromeMat, [0, 0, 0], [0, 0, 0], [0.95, 1, 1]);

    const hubRadius = radius * 0.16;
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * 0.92, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, darkMetalMat);

    const spokeGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 1, 5);
    for (let i = 0; i < spokeCount; i++) {
      const baseAngle = (i / spokeCount) * Math.PI * 2;
      const side = i % 2 === 0 ? 1 : -1;
      const crossDir = i % 4 < 2 ? 1 : -1;
      const start = new THREE.Vector3(
        side * width * 0.28,
        Math.cos(baseAngle) * (hubRadius * 0.85),
        Math.sin(baseAngle) * (hubRadius * 0.85)
      );
      const rimAngle = baseAngle + crossDir * 0.58;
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

  // --- HELPER: FLASHY RED & CHROME MAG WHEEL (FOR SIDECAR) ---
  function createRedMagWheel(radius = 0.26, width = 0.11, spokeCount = 8) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.16;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.95;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.06, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, chromeMat, [0, 0, 0], [0, 0, 0], [0.95, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, chromeMat);

    const capGeo = new THREE.CylinderGeometry(radius * 0.1, radius * 0.1, width * 1.15, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, darkMetalMat);

    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI * 2;
      addStrut(
        wheel,
        [-0.015, Math.cos(a) * radius * 0.2, Math.sin(a) * radius * 0.2],
        [-0.015, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.016,
        redMagMat
      );
    }

    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; SIDECAR -X, MOTORCYCLE +X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.38, 0);
  root.add(bodyGroup);

  const sidecarX = -0.37;
  const bikeX = 0.36;

  // =========================================================================
  // 1. STAINLESS & WHITE SIDECAR (-X) WITH OUTER DOORWAY & RED SEATS
  // =========================================================================
  const sidecarGroup = new THREE.Group();
  sidecarGroup.position.set(sidecarX, 0.14, 0);
  bodyGroup.add(sidecarGroup);

  // Stainless diamond-plate style cabin floor
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.045, 1.32), chromeMat, [0, -0.24, 0.02]);

  // Ribbed outer (-X) stainless stepboard / running board in front of sidecar wheel
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.14, 0.025, 0.62), chromeMat, [-0.42, -0.24, 0.28]);
  for (let i = -2; i <= 2; i++) {
    addStrut(sidecarGroup, [-0.48, -0.225, 0.28 + i * 0.11], [-0.36, -0.225, 0.28 + i * 0.11], 0.006, darkMetalMat);
  }

  // Curved outer (-X) stainless C-arch doorway frame & diagonal back braces
  addTubeCurve(sidecarGroup, [
    [-0.36, -0.22, 0.56],
    [-0.41, 0.15, 0.44],
    [-0.39, 0.48, 0.22],
    [-0.36, 0.54, -0.05]
  ], 0.014, chromeMat, 20);

  // Diagonal stainless back pillars on outer (-X) rear quarter
  addStrut(sidecarGroup, [-0.36, -0.22, -0.6], [-0.22, 0.52, -0.52], 0.014, chromeMat);
  addStrut(sidecarGroup, [-0.36, -0.1, -0.44], [-0.22, 0.52, -0.4], 0.012, chromeMat);
  addStrut(sidecarGroup, [-0.36, -0.22, -0.02], [-0.36, 0.54, -0.02], 0.013, chromeMat);

  // White rear corner trapal wrap & back panel
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.72, 0.045), trapalWhiteMat, [0, 0.14, -0.63]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.04, 0.68, 0.24), trapalWhiteMat, [-0.355, 0.16, -0.52]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.04, 0.34, 0.56), trapalWhiteMat, [0.355, -0.05, -0.35]);

  // White sidecar roof canopy + red inner lining + stainless edge trim
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.82, 0.055, 1.34), trapalWhiteMat, [0, 0.55, -0.02], [-0.02, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.76, 0.02, 1.28), seatRedMat, [0, 0.52, -0.02], [-0.02, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.84, 0.016, 1.36), chromeMat, [0, 0.525, -0.02], [-0.02, 0, 0]);

  // Curved stainless luggage rack on top of the white roof
  addTubeCurve(sidecarGroup, [
    [-0.32, 0.58, -0.58],
    [-0.32, 0.65, -0.5],
    [-0.32, 0.65, 0.38],
    [-0.32, 0.57, 0.48]
  ], 0.011, chromeMat, 16);
  addTubeCurve(sidecarGroup, [
    [0.32, 0.58, -0.58],
    [0.32, 0.65, -0.5],
    [0.32, 0.65, 0.38],
    [0.32, 0.57, 0.48]
  ], 0.011, chromeMat, 16);
  addTubeCurve(sidecarGroup, [
    [-0.22, 0.58, -0.54],
    [-0.18, 0.7, -0.36],
    [0.18, 0.7, -0.36],
    [0.22, 0.58, -0.54]
  ], 0.009, chromeMat, 14);
  addStrut(sidecarGroup, [-0.32, 0.65, 0.38], [0.32, 0.65, 0.38], 0.01, chromeMat);
  addStrut(sidecarGroup, [-0.32, 0.65, -0.05], [0.32, 0.65, -0.05], 0.01, chromeMat);

  // --- SLEEK TALL WHITE FRONT PANEL & WINDSHIELD ---
  const frontFaceGroup = new THREE.Group();
  frontFaceGroup.position.set(0, 0.16, 0.58);
  frontFaceGroup.rotation.x = -0.14;
  sidecarGroup.add(frontFaceGroup);

  const frontPanelShape = createRoundedRectShape(0.74, 0.72, 0.06);
  frontPanelShape.holes.push(createRoundedRectShape(0.52, 0.32, 0.04, 0, 0.12));
  const frontPanelGeo = new THREE.ExtrudeGeometry(frontPanelShape, { depth: 0.04, bevelEnabled: false });
  frontPanelGeo.center();
  addMesh(frontFaceGroup, frontPanelGeo, trapalWhiteMat, [0, 0, 0]);

  const frontGlass = addMesh(frontFaceGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.52, 0.32, 0.04)), windowGlassMat, [0, 0.12, 0.01]);
  frontGlass.castShadow = false;

  // Stainless front bumper & grab bars
  addTubeCurve(sidecarGroup, [
    [-0.36, -0.22, 0.64],
    [-0.22, -0.22, 0.76],
    [0.22, -0.22, 0.76],
    [0.36, -0.22, 0.64]
  ], 0.018, chromeMat, 18);

  // Sidecar top-outer corner mirror (distinctive detail from photo!)
  addStrut(frontFaceGroup, [-0.34, 0.34, 0.01], [-0.4, 0.42, 0.02], 0.008, chromeMat);
  addMesh(frontFaceGroup, new THREE.BoxGeometry(0.11, 0.09, 0.03), darkMetalMat, [-0.41, 0.44, 0.02], [0, 0.2, 0]);

  // Sidecar front headlight & rear taillight
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.05, 0.045, 0.06, 12), chromeMat, [-0.3, -0.14, 0.64], [Math.PI / 2, 0, 0]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.042, 0.042, 0.02, 12), headlightMat, [-0.3, -0.14, 0.67], [Math.PI / 2, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.14, 0.06, 0.04), chromeMat, [-0.24, -0.16, -0.66]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.1, 0.04, 0.02), taillightMat, [-0.24, -0.16, -0.68]);

  // MAIN RED PASSENGER SEAT (Tall bucket-style backrest)
  const passengerSeatGroup = new THREE.Group();
  passengerSeatGroup.position.set(0, -0.16, -0.16);
  sidecarGroup.add(passengerSeatGroup);

  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.09, 0.4), seatRedMat, [0, 0.045, 0.02]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.46, 0.09), seatRedMat, [0, 0.28, -0.18], [-0.1, 0, 0]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.28, 0.14, 0.095), seatBlackMat, [0, 0.34, -0.18], [-0.1, 0, 0]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.56, 0.04, 0.32), chromeMat, [0, -0.02, 0.02]);

  // FRONT RED JUMP SEAT / STEP SEAT
  const frontRedSeatGroup = new THREE.Group();
  frontRedSeatGroup.position.set(0.08, -0.18, 0.38);
  sidecarGroup.add(frontRedSeatGroup);

  addMesh(frontRedSeatGroup, new THREE.BoxGeometry(0.42, 0.08, 0.24), seatRedMat, [0, 0.04, 0]);
  addMesh(frontRedSeatGroup, new THREE.BoxGeometry(0.4, 0.04, 0.22), chromeMat, [0, -0.01, 0]);

  // Chrome sidecar wheel fender
  const sidecarWheelLocalX = -0.4;
  const sidecarWheelZ = -0.22;
  const sidecarWheelY = -0.21;

  const scFenderGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.17, 22, 1, true, 0, Math.PI);
  scFenderGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, scFenderGeo, stainlessSideMat, [sidecarWheelLocalX, sidecarWheelY, sidecarWheelZ]);

  const scFenderLip = new THREE.TorusGeometry(0.33, 0.014, 8, 22, Math.PI);
  scFenderLip.rotateY(Math.PI / 2);
  addMesh(sidecarGroup, scFenderLip, chromeMat, [sidecarWheelLocalX - 0.085, sidecarWheelY, sidecarWheelZ]);

  // Rear stainless luggage rack behind sidecar
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.62, 0.02, 0.28), chromeMat, [0, 0.02, -0.78], [0.14, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.62, 0.12, 0.02), chromeMat, [0, 0.09, -0.9]);

  // =========================================================================
  // 2. CLASSIC PANTRA MOTORCYCLE (+X) WITH STAINLESS FRONT COWL & WHITE ROOF
  // =========================================================================
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(bikeX, 0.12, 0);
  bodyGroup.add(bikeGroup);

  // Connecting stainless chassis struts
  addStrut(bodyGroup, [-0.02, -0.02, 0.1], [bikeX, -0.02, 0.1], 0.022, chromeMat);
  addStrut(bodyGroup, [-0.02, -0.02, -0.26], [bikeX, -0.02, -0.26], 0.022, chromeMat);
  addStrut(bodyGroup, [-0.02, 0.18, -0.34], [bikeX, 0.18, -0.34], 0.018, chromeMat);

  // Motorcycle Frame
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.028, 0.028, 0.16, 10), darkMetalMat, [0, 0.23, 0.44], [-0.24, 0, 0]);
  addStrut(bikeGroup, [0, 0.25, 0.41], [0, 0.15, -0.12], 0.02, darkMetalMat);
  addStrut(bikeGroup, [0, 0.19, 0.42], [0, -0.13, 0.14], 0.018, darkMetalMat);
  addStrut(bikeGroup, [0, -0.13, 0.14], [0, -0.1, -0.16], 0.018, darkMetalMat);
  addStrut(bikeGroup, [0, 0.15, -0.12], [0, -0.1, -0.16], 0.018, darkMetalMat);
  addStrut(bikeGroup, [-0.075, 0.15, -0.12], [-0.075, 0.13, -0.46], 0.015, darkMetalMat);
  addStrut(bikeGroup, [0.075, 0.15, -0.12], [0.075, 0.13, -0.46], 0.015, darkMetalMat);
  addStrut(bikeGroup, [-0.085, -0.1, -0.16], [-0.085, -0.11, -0.48], 0.016, darkMetalMat);
  addStrut(bikeGroup, [0.085, -0.1, -0.16], [0.085, -0.11, -0.48], 0.016, darkMetalMat);

  // Engine & chrome exhaust
  const engineGroup = new THREE.Group();
  engineGroup.position.set(0, -0.02, 0.06);
  bikeGroup.add(engineGroup);
  addMesh(engineGroup, new THREE.BoxGeometry(0.2, 0.2, 0.24), darkMetalMat, [0, 0, 0]);
  addMesh(engineGroup, new THREE.BoxGeometry(0.24, 0.09, 0.16), chromeMat, [0, -0.03, 0.02]);
  for (let f = 0; f < 4; f++) {
    addMesh(engineGroup, new THREE.BoxGeometry(0.18, 0.012, 0.18), chromeMat, [0, 0.05 + f * 0.024, 0.03]);
  }
  addTubeCurve(bikeGroup, [
    [0.05, 0.03, 0.16],
    [0.11, -0.06, 0.18],
    [0.11, -0.14, 0.05]
  ], 0.017, chromeMat, 10);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.022, 0.026, 0.54, 10), chromeMat, [0.11, -0.14, -0.22], [Math.PI / 2 + 0.04, 0, 0]);

  // Black & red fuel tank + rider seat
  addMesh(bikeGroup, new THREE.BoxGeometry(0.23, 0.18, 0.44), seatBlackMat, [0, 0.22, 0.12], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.242, 0.065, 0.26), seatRedMat, [0, 0.22, 0.13], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.032, 0.034, 0.016, 16), chromeMat, [0, 0.32, 0.17], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.21, 0.09, 0.42), seatBlackMat, [0, 0.18, -0.24], [-0.04, 0, 0]);

  // Rear shocks & chrome rear fender + taillight
  addStrut(bikeGroup, [-0.09, 0.13, -0.4], [-0.09, -0.11, -0.46], 0.017, chromeMat);
  addStrut(bikeGroup, [0.09, 0.13, -0.4], [0.09, -0.11, -0.46], 0.017, chromeMat);

  const bikeRearFenderGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.14, 18, 1, true, 0, Math.PI * 0.75);
  bikeRearFenderGeo.rotateZ(Math.PI / 2);
  addMesh(bikeGroup, bikeRearFenderGeo, stainlessSideMat, [0, -0.11, -0.48], [0, Math.PI, 0]);

  const bikeTailGroup = new THREE.Group();
  bikeTailGroup.position.set(0, 0.08, -0.72);
  bikeGroup.add(bikeTailGroup);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.11, 0.065, 0.045), chromeMat, [0, 0, 0]);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.085, 0.048, 0.02), taillightMat, [0, 0, -0.022]);
  addMesh(bikeTailGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.032, 10), amberLightMat, [-0.08, 0, -0.005], [Math.PI / 2, 0, 0]);
  addMesh(bikeTailGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.032, 10), amberLightMat, [0.08, 0, -0.005], [Math.PI / 2, 0, 0]);

  // Front fork, chrome fender, lowered handlebars, stainless cowl, headlight & flashers
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.22, 0.45);
  bikeGroup.add(forkPivot);

  addStrut(forkPivot, [0.065, 0.1, -0.02], [0.065, -0.35, 0.12], 0.022, chromeMat);
  addStrut(forkPivot, [-0.065, 0.1, -0.02], [-0.065, -0.35, 0.12], 0.022, chromeMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, 0.1, -0.02], [-0.24, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, -0.02, 0.02], [-0.24, 0, 0]);

  // Chrome front mudguard
  const frontFenderGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 18, 1, true, -0.2, Math.PI * 0.65);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, stainlessSideMat, [0, -0.34, 0.12]);

  // Lowered chrome handlebars + tall mirrors
  addStrut(forkPivot, [-0.035, 0.1, -0.02], [-0.035, 0.13, -0.02], 0.012, chromeMat);
  addStrut(forkPivot, [0.035, 0.1, -0.02], [0.035, 0.13, -0.02], 0.012, chromeMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [0.09, 0.13, -0.02], 0.013, chromeMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [-0.28, 0.12, -0.08], 0.012, chromeMat);
  addStrut(forkPivot, [0.09, 0.13, -0.02], [0.28, 0.12, -0.08], 0.012, chromeMat);
  addStrut(forkPivot, [-0.21, 0.124, -0.058], [-0.295, 0.119, -0.085], 0.017, seatBlackMat);
  addStrut(forkPivot, [0.21, 0.124, -0.058], [0.295, 0.119, -0.085], 0.017, seatBlackMat);

  // Tall side mirrors
  addStrut(forkPivot, [-0.14, 0.125, -0.04], [-0.18, 0.28, -0.03], 0.006, chromeMat);
  addStrut(forkPivot, [0.14, 0.125, -0.04], [0.18, 0.28, -0.03], 0.006, chromeMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.11, 0.025), darkMetalMat, [-0.19, 0.31, -0.03]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.11, 0.025), darkMetalMat, [0.19, 0.31, -0.03]);

  // Stainless front headlight cowl + round headlight + flashers
  addMesh(forkPivot, new THREE.BoxGeometry(0.22, 0.14, 0.08), stainlessSideMat, [0, 0.07, 0.09], [-0.45, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.07, 0.055, 0.09, 14), chromeMat, [0, 0.02, 0.11], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.062, 0.062, 0.02, 14), headlightMat, [0, 0.02, 0.155], [Math.PI / 2, 0, 0]);
  addStrut(forkPivot, [-0.065, 0.02, 0.075], [-0.115, 0.02, 0.085], 0.007, chromeMat);
  addStrut(forkPivot, [0.065, 0.02, 0.075], [0.115, 0.02, 0.085], 0.007, chromeMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10), amberLightMat, [-0.12, 0.02, 0.095], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10), amberLightMat, [0.12, 0.02, 0.095], [Math.PI / 2, 0, 0]);

  // Driver white canopy roof + stainless support struts
  addMesh(bikeGroup, new THREE.BoxGeometry(0.58, 0.05, 1.18), trapalWhiteMat, [0, 0.72, 0.02], [-0.02, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.6, 0.016, 1.2), chromeMat, [0, 0.695, 0.02], [-0.02, 0, 0]);
  addStrut(bikeGroup, [-0.22, 0.7, 0.54], [-0.1, 0.18, 0.42], 0.014, chromeMat);
  addStrut(bikeGroup, [0.22, 0.7, 0.54], [0.1, 0.18, 0.42], 0.014, chromeMat);
  addStrut(bikeGroup, [-0.1, 0.18, 0.42], [0.1, 0.18, 0.42], 0.014, chromeMat);
  addStrut(bikeGroup, [-0.22, 0.7, -0.46], [-0.08, 0.13, -0.44], 0.014, chromeMat);
  addStrut(bikeGroup, [0.22, 0.7, -0.46], [0.08, 0.13, -0.44], 0.014, chromeMat);

  // =========================================================================
  // 3. WHEELS (RAYOS FOR MOTORCYCLE, RED & CHROME MAG FOR SIDECAR)
  // =========================================================================
  const frontWheel = createSpokedWheel(0.27, 0.095, 24);
  frontWheel.position.set(0, -0.35, 0.12);
  forkPivot.add(frontWheel);

  const rearWheel = createSpokedWheel(0.27, 0.105, 24);
  rearWheel.position.set(0, -0.11, -0.48);
  bikeGroup.add(rearWheel);

  const sidecarWheel = createRedMagWheel(0.26, 0.11, 8);
  sidecarWheel.position.set(sidecarX + sidecarWheelLocalX, 0.14 + sidecarWheelY, sidecarWheelZ);
  bodyGroup.add(sidecarWheel);

  // --- GROUND CLEANLY AT y = 0 VIA THREE.Box3 ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) {
    root.position.y -= bbox.min.y;
  }

  // --- EXPOSE RIG PARTS & PROCEDURAL UPDATE LOOP ---
  const parts = {
    bodyGroup,
    sidecarGroup,
    frontFaceGroup,
    passengerSeatGroup,
    frontRedSeatGroup,
    bikeGroup,
    bikeTailGroup,
    engineGroup,
    forkPivot,
    frontWheel,
    rearWheel,
    sidecarWheel
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;
  const baseEngineY = engineGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const driveSpeed = 7.0;
    const spin = elapsed * driveSpeed;

    frontWheel.rotation.x = spin;
    rearWheel.rotation.x = spin;
    sidecarWheel.rotation.x = spin;

    const bounce = Math.sin(elapsed * 8.0) * 0.007 + Math.cos(elapsed * 3.4) * 0.005;
    const roll = Math.sin(elapsed * 2.2) * 0.018;
    const pitch = Math.cos(elapsed * 4.0) * 0.01;

    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = roll;
    bodyGroup.rotation.x = pitch;

    forkPivot.rotation.y = Math.sin(elapsed * 1.5) * 0.12;

    engineGroup.position.y = baseEngineY + Math.sin(elapsed * 44.0) * 0.0035;
    engineGroup.rotation.z = Math.cos(elapsed * 44.0) * 0.012;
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