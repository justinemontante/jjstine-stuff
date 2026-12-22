export const ASSET_META = {
  id: 'stainless_black_tricycle',
  label: 'Stainless & Black Tricycle',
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

  const stainlessPanelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.24,
    metalness: 0.82,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const canopyBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.6,
    metalness: 0.12,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    roughness: 0.45,
    metalness: 0.5,
    flatShading: true
  });

  const darkFenderMat = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    roughness: 0.45,
    metalness: 0.5,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x121518,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.68,
    metalness: 0.05,
    flatShading: true
  });

  const smokedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0.48,
    transmission: 0.12,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const glassGlareMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const decalWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    roughness: 0.4,
    metalness: 0.1,
    flatShading: true
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.55,
    roughness: 0.14,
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

  // --- HELPER: TWO-TONE SILVER & BLACK ALLOY MAG WHEEL (FOR SIDECAR) ---
  function createAlloyMagWheel(radius = 0.26, width = 0.11, spokeCount = 10) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.16;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.95;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.055, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, darkMetalMat, [0, 0, 0], [0, 0, 0], [0.95, 1, 1]);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width * 0.88, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, chromeMat);

    const capGeo = new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, width * 1.15, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, darkMetalMat);

    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI * 2;
      addStrut(
        wheel,
        [-0.012, Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18],
        [-0.012, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.011,
        chromeMat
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
  // 1. OPEN-CAGE STAINLESS & MATTE BLACK SIDECAR (-X)
  // =========================================================================
  const sidecarGroup = new THREE.Group();
  sidecarGroup.position.set(sidecarX, 0.14, 0);
  bodyGroup.add(sidecarGroup);

  // Brushed stainless cabin floor
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.045, 1.3), stainlessPanelMat, [0, -0.24, 0.02]);

  // Open stainless steel cage posts (front, mid, rear)
  addStrut(sidecarGroup, [-0.36, -0.22, 0.54], [-0.36, 0.52, 0.46], 0.014, chromeMat);
  addStrut(sidecarGroup, [0.36, -0.22, 0.54], [0.36, 0.52, 0.46], 0.014, chromeMat);
  addStrut(sidecarGroup, [-0.36, -0.22, -0.04], [-0.36, 0.52, -0.04], 0.013, chromeMat);
  addStrut(sidecarGroup, [-0.36, -0.22, -0.62], [-0.36, 0.52, -0.62], 0.014, chromeMat);
  addStrut(sidecarGroup, [0.36, -0.22, -0.62], [0.36, 0.52, -0.62], 0.014, chromeMat);

  // Outer (-X) double stainless guardrails & rear horizontal bars
  addStrut(sidecarGroup, [-0.36, 0.04, 0.54], [-0.36, 0.04, -0.62], 0.012, chromeMat);
  addStrut(sidecarGroup, [-0.36, 0.14, 0.52], [-0.36, 0.14, -0.62], 0.012, chromeMat);
  addStrut(sidecarGroup, [-0.36, 0.52, 0.46], [-0.36, 0.52, -0.62], 0.014, chromeMat);
  addStrut(sidecarGroup, [0.36, 0.52, 0.46], [0.36, 0.52, -0.62], 0.014, chromeMat);

  // Rear open stainless crossbars
  addStrut(sidecarGroup, [-0.36, -0.1, -0.62], [0.36, -0.1, -0.62], 0.013, chromeMat);
  addStrut(sidecarGroup, [-0.36, 0.14, -0.62], [0.36, 0.14, -0.62], 0.012, chromeMat);
  addStrut(sidecarGroup, [-0.36, 0.52, -0.62], [0.36, 0.52, -0.62], 0.014, chromeMat);

  // Inner (+X) low doorway sill & step rail
  addStrut(sidecarGroup, [0.36, -0.2, 0.54], [0.36, -0.2, -0.62], 0.013, chromeMat);
  addStrut(sidecarGroup, [0.36, -0.05, -0.04], [0.36, -0.05, -0.62], 0.011, chromeMat);

  // Matte black charcoal sidecar roof canopy + skirt
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.84, 0.05, 1.28), canopyBlackMat, [0, 0.55, -0.06], [-0.02, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.85, 0.045, 0.02), canopyBlackMat, [0, 0.51, 0.58], [0.22, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.02, 0.045, 1.28), canopyBlackMat, [-0.42, 0.52, -0.06], [0, 0, -0.15]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.02, 0.045, 1.28), canopyBlackMat, [0.42, 0.52, -0.06], [0, 0, 0.15]);

  // Tall angled stainless luggage rack on top of the sidecar roof
  addTubeCurve(sidecarGroup, [
    [-0.32, 0.58, -0.58],
    [-0.32, 0.7, -0.44],
    [-0.32, 0.68, 0.34],
    [-0.32, 0.57, 0.44]
  ], 0.011, chromeMat, 16);
  addTubeCurve(sidecarGroup, [
    [0.32, 0.58, -0.58],
    [0.32, 0.7, -0.44],
    [0.32, 0.68, 0.34],
    [0.32, 0.57, 0.44]
  ], 0.011, chromeMat, 16);
  addStrut(sidecarGroup, [-0.32, 0.7, -0.44], [0.32, 0.7, -0.44], 0.01, chromeMat);
  addStrut(sidecarGroup, [-0.32, 0.69, -0.05], [0.32, 0.69, -0.05], 0.01, chromeMat);
  addStrut(sidecarGroup, [-0.32, 0.68, 0.34], [0.32, 0.68, 0.34], 0.01, chromeMat);

  // --- BRUSHED STAINLESS LOWER NOSE & DARK TINTED FRONT WINDSHIELD ---
  const frontFaceGroup = new THREE.Group();
  frontFaceGroup.position.set(0, 0.25, 0.51);
  frontFaceGroup.rotation.x = -0.16;
  sidecarGroup.add(frontFaceGroup);

  const wsFrameShape = createRoundedRectShape(0.7, 0.46, 0.04);
  wsFrameShape.holes.push(createRoundedRectShape(0.6, 0.36, 0.025));
  const wsFrameGeo = new THREE.ExtrudeGeometry(wsFrameShape, { depth: 0.03, bevelEnabled: false });
  wsFrameGeo.center();
  addMesh(frontFaceGroup, wsFrameGeo, canopyBlackMat, [0, 0, 0]);
  addMesh(frontFaceGroup, new THREE.BoxGeometry(0.74, 0.025, 0.04), chromeMat, [0, -0.24, 0]);

  const frontGlass = addMesh(frontFaceGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.6, 0.36, 0.025)), smokedGlassMat, [0, 0, 0.008]);
  frontGlass.castShadow = false;
  const frontGlare = addMesh(frontFaceGroup, new THREE.PlaneGeometry(0.08, 0.3), glassGlareMat, [-0.14, 0, 0.012], [0, 0, -0.25]);
  frontGlare.castShadow = false;

  // Brushed stainless lower front apron
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.72, 0.28, 0.04), stainlessPanelMat, [0, -0.1, 0.6], [0.18, 0, 0]);

  // Double wrap-around stainless front bumper (signature detail!)
  addTubeCurve(sidecarGroup, [
    [-0.38, -0.18, 0.54],
    [-0.24, -0.18, 0.72],
    [0.24, -0.18, 0.72],
    [0.38, -0.18, 0.54]
  ], 0.016, chromeMat, 20);
  addTubeCurve(sidecarGroup, [
    [-0.38, -0.25, 0.54],
    [-0.24, -0.25, 0.73],
    [0.24, -0.25, 0.73],
    [0.38, -0.25, 0.54]
  ], 0.016, chromeMat, 20);

  // Sidecar front corner amber light & rear taillight
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.07, 0.05, 0.04), amberLightMat, [-0.3, -0.14, 0.63]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.14, 0.06, 0.04), chromeMat, [-0.24, -0.16, -0.65]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.1, 0.04, 0.02), taillightMat, [-0.24, -0.16, -0.67]);

  // BLACK CUSHIONED PASSENGER SEAT
  const passengerSeatGroup = new THREE.Group();
  passengerSeatGroup.position.set(0, -0.16, -0.16);
  sidecarGroup.add(passengerSeatGroup);

  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.09, 0.4), seatBlackMat, [0, 0.045, 0.02]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.42, 0.09), seatBlackMat, [0, 0.26, -0.18], [-0.08, 0, 0]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.56, 0.04, 0.32), darkMetalMat, [0, -0.02, 0.02]);

  // Stainless sidecar fender & outer wheel guard
  const sidecarWheelLocalX = -0.4;
  const sidecarWheelZ = -0.22;
  const sidecarWheelY = -0.21;

  const scFenderGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.16, 22, 1, true, 0, Math.PI);
  scFenderGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, scFenderGeo, stainlessPanelMat, [sidecarWheelLocalX, sidecarWheelY, sidecarWheelZ]);

  const scFenderLip = new THREE.TorusGeometry(0.32, 0.013, 8, 22, Math.PI);
  scFenderLip.rotateY(Math.PI / 2);
  addMesh(sidecarGroup, scFenderLip, chromeMat, [sidecarWheelLocalX - 0.08, sidecarWheelY, sidecarWheelZ]);

  addTubeCurve(sidecarGroup, [
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.02, sidecarWheelZ - 0.35],
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.09, sidecarWheelZ - 0.18],
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.09, sidecarWheelZ + 0.18],
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.02, sidecarWheelZ + 0.35]
  ], 0.011, chromeMat, 18);

  // Rear stainless luggage rack behind sidecar
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.64, 0.02, 0.28), chromeMat, [0, 0.0, -0.78], [0.12, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.64, 0.1, 0.02), chromeMat, [0, 0.06, -0.9]);

  // =========================================================================
  // 2. MATTE BLACK MODERN MOTORCYCLE (+X) & SEPARATE ELEVATED CANOPY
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

  // Engine & black/chrome exhaust
  const engineGroup = new THREE.Group();
  engineGroup.position.set(0, -0.02, 0.06);
  bikeGroup.add(engineGroup);
  addMesh(engineGroup, new THREE.BoxGeometry(0.2, 0.2, 0.24), darkMetalMat, [0, 0, 0]);
  addMesh(engineGroup, new THREE.BoxGeometry(0.24, 0.09, 0.16), chromeMat, [0, -0.03, 0.02]);
  for (let f = 0; f < 4; f++) {
    addMesh(engineGroup, new THREE.BoxGeometry(0.18, 0.012, 0.18), darkMetalMat, [0, 0.05 + f * 0.024, 0.03]);
  }
  addTubeCurve(bikeGroup, [
    [0.05, 0.03, 0.16],
    [0.11, -0.06, 0.18],
    [0.11, -0.14, 0.05]
  ], 0.017, darkMetalMat, 10);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.024, 0.028, 0.54, 10), darkMetalMat, [0.11, -0.14, -0.22], [Math.PI / 2 + 0.04, 0, 0]);

  // Matte black fuel tank + silver stripe + rider seat
  addMesh(bikeGroup, new THREE.BoxGeometry(0.23, 0.18, 0.44), darkMetalMat, [0, 0.22, 0.12], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.242, 0.022, 0.28), decalWhiteMat, [0, 0.23, 0.13], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.032, 0.034, 0.016, 16), chromeMat, [0, 0.32, 0.17], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.21, 0.09, 0.42), seatBlackMat, [0, 0.18, -0.24], [-0.04, 0, 0]);

  // Rear shocks & fender + taillight
  addStrut(bikeGroup, [-0.09, 0.13, -0.4], [-0.09, -0.11, -0.46], 0.017, chromeMat);
  addStrut(bikeGroup, [0.09, 0.13, -0.4], [0.09, -0.11, -0.46], 0.017, chromeMat);

  const bikeRearFenderGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.14, 18, 1, true, 0, Math.PI * 0.75);
  bikeRearFenderGeo.rotateZ(Math.PI / 2);
  addMesh(bikeGroup, bikeRearFenderGeo, darkFenderMat, [0, -0.11, -0.48], [0, Math.PI, 0]);

  const bikeTailGroup = new THREE.Group();
  bikeTailGroup.position.set(0, 0.08, -0.72);
  bikeGroup.add(bikeTailGroup);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.11, 0.065, 0.045), darkMetalMat, [0, 0, 0]);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.085, 0.048, 0.02), taillightMat, [0, 0, -0.022]);
  addMesh(bikeTailGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.032, 10), amberLightMat, [-0.08, 0, -0.005], [Math.PI / 2, 0, 0]);
  addMesh(bikeTailGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.032, 10), amberLightMat, [0.08, 0, -0.005], [Math.PI / 2, 0, 0]);

  // Front fork, black mudguard, lowered bars, angular black cowl, shield headlight & flashers
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.22, 0.45);
  bikeGroup.add(forkPivot);

  addStrut(forkPivot, [0.065, 0.1, -0.02], [0.065, -0.35, 0.12], 0.022, darkMetalMat);
  addStrut(forkPivot, [-0.065, 0.1, -0.02], [-0.065, -0.35, 0.12], 0.022, darkMetalMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, 0.1, -0.02], [-0.24, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, -0.02, 0.02], [-0.24, 0, 0]);

  // Black front mudguard
  const frontFenderGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 18, 1, true, -0.2, Math.PI * 0.65);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, darkFenderMat, [0, -0.34, 0.12]);

  // Lowered black handlebars & mirrors
  addStrut(forkPivot, [-0.035, 0.1, -0.02], [-0.035, 0.13, -0.02], 0.012, darkMetalMat);
  addStrut(forkPivot, [0.035, 0.1, -0.02], [0.035, 0.13, -0.02], 0.012, darkMetalMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [0.09, 0.13, -0.02], 0.013, darkMetalMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [-0.28, 0.12, -0.08], 0.012, darkMetalMat);
  addStrut(forkPivot, [0.09, 0.13, -0.02], [0.28, 0.12, -0.08], 0.012, darkMetalMat);
  addStrut(forkPivot, [-0.21, 0.124, -0.058], [-0.295, 0.119, -0.085], 0.017, seatBlackMat);
  addStrut(forkPivot, [0.21, 0.124, -0.058], [0.295, 0.119, -0.085], 0.017, seatBlackMat);

  addStrut(forkPivot, [-0.14, 0.125, -0.04], [-0.18, 0.28, -0.03], 0.006, darkMetalMat);
  addStrut(forkPivot, [0.14, 0.125, -0.04], [0.18, 0.28, -0.03], 0.006, darkMetalMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.05, 0.02), darkMetalMat, [-0.2, 0.29, -0.03]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.05, 0.02), darkMetalMat, [0.2, 0.29, -0.03]);

  // Angular black headlight cowl + shield headlight + amber flashers
  addMesh(forkPivot, new THREE.BoxGeometry(0.18, 0.2, 0.1), darkMetalMat, [0, 0.04, 0.08], [-0.22, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.13, 0.1, 0.03), headlightMat, [0, 0.01, 0.135], [-0.22, 0, 0]);
  addStrut(forkPivot, [-0.065, 0.04, 0.075], [-0.115, 0.04, 0.085], 0.007, darkMetalMat);
  addStrut(forkPivot, [0.065, 0.04, 0.075], [0.115, 0.04, 0.085], 0.007, darkMetalMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.04, 0.03, 0.03), amberLightMat, [-0.12, 0.04, 0.09]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.04, 0.03, 0.03), amberLightMat, [0.12, 0.04, 0.09]);

  // Separate elevated matte black driver canopy roof + stainless struts
  addMesh(bikeGroup, new THREE.BoxGeometry(0.58, 0.045, 1.12), canopyBlackMat, [0, 0.88, -0.02], [0.02, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.6, 0.015, 1.14), chromeMat, [0, 0.86, -0.02], [0.02, 0, 0]);
  addStrut(bikeGroup, [-0.22, 0.85, 0.48], [-0.1, 0.18, 0.42], 0.013, chromeMat);
  addStrut(bikeGroup, [0.22, 0.85, 0.48], [0.1, 0.18, 0.42], 0.013, chromeMat);
  addStrut(bikeGroup, [-0.1, 0.18, 0.42], [0.1, 0.18, 0.42], 0.013, chromeMat);
  addStrut(bikeGroup, [-0.22, 0.85, -0.46], [-0.08, 0.13, -0.44], 0.013, chromeMat);
  addStrut(bikeGroup, [0.22, 0.85, -0.46], [0.08, 0.13, -0.44], 0.013, chromeMat);

  // =========================================================================
  // 3. WHEELS (RAYOS FOR MOTORCYCLE, SILVER/BLACK ALLOY MAG FOR SIDECAR)
  // =========================================================================
  const frontWheel = createSpokedWheel(0.27, 0.095, 24);
  frontWheel.position.set(0, -0.35, 0.12);
  forkPivot.add(frontWheel);

  const rearWheel = createSpokedWheel(0.27, 0.105, 24);
  rearWheel.position.set(0, -0.11, -0.48);
  bikeGroup.add(rearWheel);

  const sidecarWheel = createAlloyMagWheel(0.26, 0.11, 10);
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