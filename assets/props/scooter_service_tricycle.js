export const ASSET_META = {
  id: 'scooter_service_tricycle',
  label: 'Scooter Service Tricycle',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const pearlWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.26,
    metalness: 0.14,
    flatShading: true
  });

  const scooterRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.32,
    metalness: 0.18,
    flatShading: true
  });

  const canvasDarkMat = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    roughness: 0.62,
    metalness: 0.1,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    roughness: 0.55,
    metalness: 0.22,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    roughness: 0.18,
    metalness: 0.88,
    flatShading: true
  });

  const silverPaintMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.3,
    metalness: 0.45,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const purpleMagMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    roughness: 0.25,
    metalness: 0.72,
    flatShading: true
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const seatWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.52,
    metalness: 0.06,
    flatShading: true
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f26,
    roughness: 0.68,
    metalness: 0.05,
    flatShading: true
  });

  const pipingWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.38,
    metalness: 0.12,
    flatShading: true
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.08,
    transparent: true,
    opacity: 0.32,
    transmission: 0.18,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const glassGlareMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.65,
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

  // --- HELPER: ALLOY MAG WHEEL (SCOOTER & SIDECAR) ---
  function createMagWheel(radius = 0.23, width = 0.1, magMat = purpleMagMat, spokeCount = 6) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.18;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    const tireScaleX = width / (tireTube * 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [tireScaleX, 1, 1]);

    const rimRadius = radius - tireTube * 1.95;
    const rimTube = radius * 0.065;
    const rimGeo = new THREE.TorusGeometry(rimRadius, rimTube, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, magMat, [0, 0, 0], [0, 0, 0], [0.92, 1, 1]);

    const hubRadius = radius * 0.22;
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, magMat);

    const axleGeo = new THREE.CylinderGeometry(hubRadius * 0.45, hubRadius * 0.45, width * 1.12, 10);
    axleGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, axleGeo, chromeMat);

    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI * 2;
      const yEnd = Math.cos(a) * rimRadius;
      const zEnd = Math.sin(a) * rimRadius;
      addStrut(wheel, [0, Math.cos(a) * hubRadius * 0.7, Math.sin(a) * hubRadius * 0.7], [0, yEnd, zEnd], 0.011, magMat);
    }

    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; SIDECAR -X, SCOOTER +X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.34, 0);
  root.add(bodyGroup);

  const sidecarX = -0.37;
  const bikeX = 0.36;

  // =========================================================================
  // 1. CURVED STAINLESS & DARK CANVAS SIDECAR (-X)
  // =========================================================================
  const sidecarGroup = new THREE.Group();
  sidecarGroup.position.set(sidecarX, 0.12, 0);
  bodyGroup.add(sidecarGroup);

  // Sidecar floor & rounded front/rear lower tub
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.7, 0.045, 1.24), darkPlasticMat, [0, -0.22, 0.02]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.35, 0.35, 0.045, 16, 1, false, -Math.PI / 2, Math.PI), darkPlasticMat, [0, -0.22, 0.64], [0, 0, 0], [1, 1, 0.55]);

  // Stainless perimeter lower bumper / rub rail wrapping around the sidecar
  addTubeCurve(sidecarGroup, [
    [-0.36, -0.2, -0.62],
    [-0.36, -0.2, 0.56],
    [-0.22, -0.2, 0.78],
    [0.22, -0.2, 0.78],
    [0.36, -0.2, 0.56],
    [0.36, -0.2, -0.62]
  ], 0.014, chromeMat, 28);

  // Secondary upper bumper hoop at front nose
  addTubeCurve(sidecarGroup, [
    [-0.34, -0.06, 0.58],
    [-0.2, -0.08, 0.77],
    [0.2, -0.08, 0.77],
    [0.34, -0.06, 0.58]
  ], 0.012, chromeMat, 18);

  // Curved arched stainless roof frame (outer -X & inner +X arches)
  addTubeCurve(sidecarGroup, [
    [-0.34, -0.2, -0.6],
    [-0.34, 0.42, -0.58],
    [-0.34, 0.56, -0.15],
    [-0.34, 0.54, 0.34],
    [-0.34, 0.22, 0.56],
    [-0.34, -0.2, 0.58]
  ], 0.014, chromeMat, 24);

  addTubeCurve(sidecarGroup, [
    [0.34, -0.2, -0.6],
    [0.34, 0.42, -0.58],
    [0.34, 0.56, -0.15],
    [0.34, 0.54, 0.34],
    [0.34, 0.22, 0.56],
    [0.34, -0.2, 0.58]
  ], 0.014, chromeMat, 24);

  // Crossbars connecting the sidecar arches
  addStrut(sidecarGroup, [-0.34, 0.56, -0.15], [0.34, 0.56, -0.15], 0.013, chromeMat);
  addStrut(sidecarGroup, [-0.34, 0.54, 0.34], [0.34, 0.54, 0.34], 0.013, chromeMat);
  addStrut(sidecarGroup, [-0.34, 0.42, -0.58], [0.34, 0.42, -0.58], 0.013, chromeMat);

  // Stainless roof luggage rack rails on top of sidecar
  addTubeCurve(sidecarGroup, [
    [-0.26, 0.57, -0.45],
    [-0.26, 0.62, -0.42],
    [-0.26, 0.62, 0.25],
    [-0.26, 0.56, 0.28]
  ], 0.009, chromeMat, 14);
  addTubeCurve(sidecarGroup, [
    [0.26, 0.57, -0.45],
    [0.26, 0.62, -0.42],
    [0.26, 0.62, 0.25],
    [0.26, 0.56, 0.28]
  ], 0.009, chromeMat, 14);
  addStrut(sidecarGroup, [-0.26, 0.62, -0.42], [0.26, 0.62, -0.42], 0.008, chromeMat);
  addStrut(sidecarGroup, [-0.26, 0.62, 0.25], [0.26, 0.62, 0.25], 0.008, chromeMat);

  // Dark canvas back wall, arched roof & outer side wall
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.68, 0.62, 0.04), canvasDarkMat, [0, 0.11, -0.59]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.69, 0.045, 0.72), canvasDarkMat, [0, 0.55, -0.18], [0.03, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.69, 0.045, 0.32), canvasDarkMat, [0, 0.49, 0.28], [0.35, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.04, 0.68, 0.56), canvasDarkMat, [-0.34, 0.14, -0.32]);

  // White piping strips along sidecar canvas edges
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.015, 0.68, 0.018), pipingWhiteMat, [-0.355, 0.14, -0.04]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.015, 0.018, 0.72), pipingWhiteMat, [-0.355, 0.55, -0.18], [0.03, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.015, 0.018, 0.72), pipingWhiteMat, [0.355, 0.55, -0.18], [0.03, 0, 0]);

  // Sidecar rear window
  const sideWinFrame = createRoundedRectShape(0.32, 0.26, 0.04);
  sideWinFrame.holes.push(createRoundedRectShape(0.26, 0.2, 0.025));
  const sideWinGeo = new THREE.ExtrudeGeometry(sideWinFrame, { depth: 0.025, bevelEnabled: false });
  sideWinGeo.center();
  addMesh(sidecarGroup, sideWinGeo, pipingWhiteMat, [-0.355, 0.26, -0.32], [0, Math.PI / 2, 0]);
  const sGlass = addMesh(sidecarGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.26, 0.2, 0.025)), windowGlassMat, [-0.36, 0.26, -0.32], [0, Math.PI / 2, 0]);
  sGlass.castShadow = false;

  // Inner (+X) stainless entry/grab bars (classic open-doorway cage bar)
  addStrut(sidecarGroup, [0.34, -0.2, 0.02], [0.34, 0.12, 0.02], 0.01, chromeMat);
  addStrut(sidecarGroup, [0.34, 0.12, -0.58], [0.34, 0.12, 0.02], 0.01, chromeMat);

  // --- SLEEK SINGLE-WINDOW FRONT CANVAS APRON ---
  const frontFaceGroup = new THREE.Group();
  frontFaceGroup.position.set(0, 0.18, 0.56);
  frontFaceGroup.rotation.x = -0.22;
  sidecarGroup.add(frontFaceGroup);

  const frontCanvasShape = createRoundedRectShape(0.68, 0.52, 0.06);
  frontCanvasShape.holes.push(createRoundedRectShape(0.48, 0.3, 0.04, 0, 0.05));
  const frontCanvasGeo = new THREE.ExtrudeGeometry(frontCanvasShape, { depth: 0.04, bevelEnabled: false });
  frontCanvasGeo.center();
  addMesh(frontFaceGroup, frontCanvasGeo, canvasDarkMat, [0, 0, 0]);

  // White piping border around front windshield
  const frontPipingShape = createRoundedRectShape(0.51, 0.33, 0.045);
  frontPipingShape.holes.push(createRoundedRectShape(0.47, 0.29, 0.035));
  const frontPipingGeo = new THREE.ExtrudeGeometry(frontPipingShape, { depth: 0.045, bevelEnabled: false });
  frontPipingGeo.center();
  addMesh(frontFaceGroup, frontPipingGeo, pipingWhiteMat, [0, 0.05, 0.002]);

  const frontGlass = addMesh(frontFaceGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.47, 0.29, 0.035)), windowGlassMat, [0, 0.05, 0.012]);
  frontGlass.castShadow = false;
  const frontGlare = addMesh(frontFaceGroup, new THREE.PlaneGeometry(0.06, 0.24), glassGlareMat, [-0.08, 0.05, 0.016], [0, 0, -0.3]);
  frontGlare.castShadow = false;

  // Lower front canvas skirt + silver accent strip
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.68, 0.2, 0.045), canvasDarkMat, [0, -0.12, 0.66], [0.22, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.54, 0.025, 0.05), pipingWhiteMat, [0, -0.05, 0.67], [0.22, 0, 0]);

  // Sidecar front corner amber light + rear taillight
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.08, 0.06, 0.04), amberLightMat, [-0.28, -0.15, 0.69]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.14, 0.06, 0.04), chromeMat, [-0.24, -0.16, -0.62]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.1, 0.04, 0.02), taillightMat, [-0.24, -0.16, -0.64]);

  // White/Light-grey cushioned passenger seat
  const passengerSeatGroup = new THREE.Group();
  passengerSeatGroup.position.set(0, -0.15, -0.14);
  sidecarGroup.add(passengerSeatGroup);

  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.58, 0.09, 0.38), seatWhiteMat, [0, 0.045, 0.02]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.58, 0.34, 0.08), seatWhiteMat, [0, 0.24, -0.18], [-0.08, 0, 0]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.54, 0.04, 0.32), darkPlasticMat, [0, -0.02, 0.02]);

  // Silver sidecar fender & outer wheel
  const sidecarWheelLocalX = -0.39;
  const sidecarWheelZ = -0.18;
  const sidecarWheelY = -0.2;

  const scFenderGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.16, 22, 1, true, 0, Math.PI);
  scFenderGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, scFenderGeo, silverPaintMat, [sidecarWheelLocalX, sidecarWheelY, sidecarWheelZ]);

  const scFenderLip = new THREE.TorusGeometry(0.31, 0.013, 8, 22, Math.PI);
  scFenderLip.rotateY(Math.PI / 2);
  addMesh(sidecarGroup, scFenderLip, chromeMat, [sidecarWheelLocalX - 0.08, sidecarWheelY, sidecarWheelZ]);

  addTubeCurve(sidecarGroup, [
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.02, sidecarWheelZ - 0.34],
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.08, sidecarWheelZ - 0.18],
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.08, sidecarWheelZ + 0.18],
    [sidecarWheelLocalX - 0.08, sidecarWheelY - 0.02, sidecarWheelZ + 0.34]
  ], 0.011, chromeMat, 18);

  // Rear wire luggage rack behind sidecar
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.58, 0.02, 0.24), chromeMat, [0, 0.02, -0.72], [0.12, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.58, 0.08, 0.02), chromeMat, [0, 0.07, -0.83]);

  // =========================================================================
  // 2. HONDA CLICK-STYLE SCOOTER (+X) + STAINLESS WINDSHIELD CANOPY
  // =========================================================================
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(bikeX, 0.1, 0);
  bodyGroup.add(bikeGroup);

  // Connecting stainless chassis struts between sidecar & scooter
  addStrut(bodyGroup, [-0.03, -0.02, 0.22], [bikeX - 0.06, -0.02, 0.22], 0.02, chromeMat);
  addStrut(bodyGroup, [-0.03, -0.02, -0.24], [bikeX - 0.06, -0.02, -0.24], 0.02, chromeMat);
  addStrut(bodyGroup, [-0.03, 0.14, -0.34], [bikeX - 0.04, 0.14, -0.34], 0.016, chromeMat);
  addStrut(bodyGroup, [-0.03, 0.18, 0.42], [bikeX - 0.04, 0.18, 0.42], 0.015, chromeMat);

  // Scooter underbone frame, step-through floorboard & side panels
  addMesh(bikeGroup, new THREE.BoxGeometry(0.24, 0.045, 0.44), darkPlasticMat, [0, -0.08, 0.08]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.22, 0.22, 0.56), pearlWhiteMat, [0, 0.08, -0.26], [-0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.23, 0.06, 0.44), scooterRedMat, [0, 0.03, -0.24], [-0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.18, 0.34, 0.12), darkPlasticMat, [0, 0.08, 0.33], [-0.22, 0, 0]);

  // Angular white & red front scooter apron/fairing (Honda Click style)
  const frontFairing = new THREE.Group();
  frontFairing.position.set(0, 0.12, 0.41);
  frontFairing.rotation.x = -0.28;
  bikeGroup.add(frontFairing);

  addMesh(frontFairing, new THREE.BoxGeometry(0.24, 0.36, 0.14), pearlWhiteMat, [0, 0, 0]);
  addMesh(frontFairing, new THREE.BoxGeometry(0.14, 0.26, 0.155), darkPlasticMat, [0, 0.02, 0.01]);
  addMesh(frontFairing, new THREE.BoxGeometry(0.25, 0.07, 0.145), scooterRedMat, [0, -0.1, 0.005]);

  // Twin sharp V-angled LED headlights
  addMesh(frontFairing, new THREE.BoxGeometry(0.08, 0.04, 0.03), headlightMat, [-0.065, -0.04, 0.078], [0, 0, -0.32]);
  addMesh(frontFairing, new THREE.BoxGeometry(0.08, 0.04, 0.03), headlightMat, [0.065, -0.04, 0.078], [0, 0, 0.32]);
  // Front amber turn signals integrated on fairing corners
  addMesh(frontFairing, new THREE.BoxGeometry(0.04, 0.025, 0.025), amberLightMat, [-0.1, 0.04, 0.072], [0, -0.25, 0]);
  addMesh(frontFairing, new THREE.BoxGeometry(0.04, 0.025, 0.025), amberLightMat, [0.1, 0.04, 0.072], [0, 0.25, 0]);

  // Scooter seat & rear top box
  addMesh(bikeGroup, new THREE.BoxGeometry(0.22, 0.09, 0.48), seatBlackMat, [0, 0.22, -0.18], [-0.04, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.26, 0.22, 0.26), darkPlasticMat, [0, 0.34, -0.52]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.27, 0.04, 0.27), silverPaintMat, [0, 0.44, -0.52]);

  // CVT transmission housing & sporty muffler
  addMesh(bikeGroup, new THREE.BoxGeometry(0.1, 0.11, 0.36), darkPlasticMat, [-0.09, -0.08, -0.32]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.04, 0.048, 0.38, 10), darkPlasticMat, [0.11, -0.08, -0.34], [Math.PI / 2 - 0.12, 0, 0]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.044, 0.044, 0.06, 10), silverPaintMat, [0.11, -0.06, -0.52], [Math.PI / 2 - 0.12, 0, 0]);

  // Rear shock & taillight
  addStrut(bikeGroup, [-0.08, 0.14, -0.38], [-0.08, -0.08, -0.44], 0.015, scooterRedMat);
  const bikeTailGroup = new THREE.Group();
  bikeTailGroup.position.set(0, 0.14, -0.58);
  bikeGroup.add(bikeTailGroup);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.14, 0.06, 0.04), taillightMat, [0, 0, 0]);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.035, 0.035, 0.03), amberLightMat, [-0.095, 0, 0]);
  addMesh(bikeTailGroup, new THREE.BoxGeometry(0.035, 0.035, 0.03), amberLightMat, [0.095, 0, 0]);

  // Front fork, white scooter fender & handlebars with plastic cowl + mirrors
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.24, 0.42);
  bikeGroup.add(forkPivot);

  addStrut(forkPivot, [0.055, 0.04, -0.02], [0.055, -0.35, 0.12], 0.02, darkPlasticMat);
  addStrut(forkPivot, [-0.055, 0.04, -0.02], [-0.055, -0.35, 0.12], 0.02, darkPlasticMat);

  // White front mudguard/fender
  const frontFenderGeo = new THREE.CylinderGeometry(0.265, 0.265, 0.13, 18, 1, true, -0.3, Math.PI * 0.65);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, pearlWhiteMat, [0, -0.33, 0.12]);

  // Scooter handlebar cowl & grips + side mirrors
  addMesh(forkPivot, new THREE.BoxGeometry(0.2, 0.08, 0.14), darkPlasticMat, [0, 0.1, -0.02], [-0.15, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.14, 0.05, 0.08), pearlWhiteMat, [0, 0.11, 0.03], [-0.25, 0, 0]);
  addStrut(forkPivot, [-0.1, 0.1, -0.03], [-0.28, 0.1, -0.07], 0.015, seatBlackMat);
  addStrut(forkPivot, [0.1, 0.1, -0.03], [0.28, 0.1, -0.07], 0.015, seatBlackMat);

  // Side mirrors
  addStrut(forkPivot, [-0.12, 0.12, -0.02], [-0.2, 0.22, 0.0], 0.006, darkPlasticMat);
  addStrut(forkPivot, [0.12, 0.12, -0.02], [0.2, 0.22, 0.0], 0.006, darkPlasticMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.045, 0.02), darkPlasticMat, [-0.22, 0.23, 0.0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.045, 0.02), darkPlasticMat, [0.22, 0.23, 0.0]);

  // --- DRIVER CANOPY ROOF & LARGE FRONT WINDSHIELD ---
  const driverCanopyGroup = new THREE.Group();
  bikeGroup.add(driverCanopyGroup);

  // Dark canvas roof with rounded top + stainless frame
  addMesh(driverCanopyGroup, new THREE.BoxGeometry(0.6, 0.05, 1.06), canvasDarkMat, [0, 0.92, -0.02], [0.02, 0, 0]);
  addMesh(driverCanopyGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.6, 10), canvasDarkMat, [0, 0.91, 0.51], [0, 0, Math.PI / 2]);
  addMesh(driverCanopyGroup, new THREE.BoxGeometry(0.62, 0.018, 1.08), chromeMat, [0, 0.895, -0.02], [0.02, 0, 0]);

  // Front stainless windshield frame struts
  addStrut(driverCanopyGroup, [-0.26, 0.9, 0.49], [-0.28, 0.44, 0.58], 0.013, chromeMat);
  addStrut(driverCanopyGroup, [0.26, 0.9, 0.49], [0.28, 0.44, 0.58], 0.013, chromeMat);
  addStrut(driverCanopyGroup, [-0.28, 0.44, 0.58], [0.28, 0.44, 0.58], 0.013, chromeMat);

  // Support struts down from windshield bottom to scooter frame
  addStrut(driverCanopyGroup, [-0.28, 0.44, 0.58], [-0.14, 0.16, 0.41], 0.013, chromeMat);
  addStrut(driverCanopyGroup, [0.28, 0.44, 0.58], [0.14, 0.16, 0.41], 0.013, chromeMat);

  // Rear driver canopy struts
  addStrut(driverCanopyGroup, [-0.26, 0.9, -0.48], [-0.1, 0.16, -0.46], 0.013, chromeMat);
  addStrut(driverCanopyGroup, [0.26, 0.9, -0.48], [0.1, 0.16, -0.46], 0.013, chromeMat);

  // Large clear angled driver windshield + black trim + interior rearview mirror
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.67, 0.535);
  wsGroup.rotation.x = -0.2;
  driverCanopyGroup.add(wsGroup);

  const wsTrimShape = createRoundedRectShape(0.54, 0.44, 0.03);
  wsTrimShape.holes.push(createRoundedRectShape(0.46, 0.36, 0.02));
  const wsTrimGeo = new THREE.ExtrudeGeometry(wsTrimShape, { depth: 0.022, bevelEnabled: false });
  wsTrimGeo.center();
  addMesh(wsGroup, wsTrimGeo, canvasDarkMat, [0, 0, 0]);

  const wsGlass = addMesh(wsGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.46, 0.36, 0.02)), windowGlassMat, [0, 0, 0.005]);
  wsGlass.castShadow = false;
  const wsGlare = addMesh(wsGroup, new THREE.PlaneGeometry(0.06, 0.3), glassGlareMat, [-0.1, 0, 0.01], [0, 0, -0.25]);
  wsGlare.castShadow = false;

  // Interior rearview mirror at top of windshield
  addMesh(driverCanopyGroup, new THREE.BoxGeometry(0.11, 0.035, 0.02), darkPlasticMat, [0, 0.85, 0.44]);

  // =========================================================================
  // 3. WHEELS (PURPLE MAGS FOR SCOOTER, SILVER MAG FOR SIDECAR)
  // =========================================================================
  const frontWheel = createMagWheel(0.23, 0.095, purpleMagMat, 6);
  frontWheel.position.set(0, -0.35, 0.12);
  forkPivot.add(frontWheel);

  const rearWheel = createMagWheel(0.23, 0.105, purpleMagMat, 6);
  rearWheel.position.set(0, -0.1, -0.44);
  bikeGroup.add(rearWheel);

  const sidecarWheel = createMagWheel(0.25, 0.105, chromeMat, 5);
  sidecarWheel.position.set(sidecarX + sidecarWheelLocalX, 0.12 + sidecarWheelY, sidecarWheelZ);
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
    driverCanopyGroup,
    forkPivot,
    frontWheel,
    rearWheel,
    sidecarWheel
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;

  const updateAnimation = (elapsed, _dt) => {
    const driveSpeed = 7.5;
    const spin = elapsed * driveSpeed;

    frontWheel.rotation.x = spin;
    rearWheel.rotation.x = spin;
    sidecarWheel.rotation.x = spin;

    const bounce = Math.sin(elapsed * 8.0) * 0.006 + Math.cos(elapsed * 3.4) * 0.004;
    const roll = Math.sin(elapsed * 2.2) * 0.016;
    const pitch = Math.cos(elapsed * 4.0) * 0.009;

    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = roll;
    bodyGroup.rotation.x = pitch;

    forkPivot.rotation.y = Math.sin(elapsed * 1.5) * 0.11;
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