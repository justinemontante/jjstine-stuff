export const ASSET_META = {
  id: 'lavender_aero_tricycle',
  label: 'Lavender Aero-Cab Tricycle',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const bodyPurpleMat = new THREE.MeshStandardMaterial({
    color: 0x8b6fe6,
    roughness: 0.24,
    metalness: 0.28,
    flatShading: true
  });

  const purpleSideMat = new THREE.MeshStandardMaterial({
    color: 0x8b6fe6,
    roughness: 0.24,
    metalness: 0.28,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const roofWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.12,
    flatShading: true
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x161a20,
    roughness: 0.56,
    metalness: 0.2,
    flatShading: true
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

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.68,
    metalness: 0.05,
    flatShading: true
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.36,
    transmission: 0.15,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const glassGlareMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.52,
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

  // --- HELPER: WIRE-SPOKED WHEEL ---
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
    addMesh(wheel, hubGeo, chromeMat);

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

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; SIDECAR -X, MOTORCYCLE +X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.38, 0);
  root.add(bodyGroup);

  const sidecarX = -0.37;
  const bikeX = 0.36;

  // =========================================================================
  // 1. LAVENDER AERO-CAB SIDECAR (-X) WITH SCULPTED BUMPER & WHITE ROOF CAP
  // =========================================================================
  const sidecarGroup = new THREE.Group();
  sidecarGroup.position.set(sidecarX, 0.14, 0);
  bodyGroup.add(sidecarGroup);

  // Cabin floor
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.045, 1.32), trimBlackMat, [0, -0.24, 0.02]);

  // Rear cabin shell & roof
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.76, 0.72, 0.05), bodyPurpleMat, [0, 0.14, -0.63]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.045, 0.72, 0.52), bodyPurpleMat, [-0.355, 0.14, -0.38]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.045, 0.34, 0.54), bodyPurpleMat, [0.355, -0.05, -0.36]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.78, 0.06, 1.26), bodyPurpleMat, [0, 0.54, -0.05], [-0.02, 0, 0]);

  // White top roof cap / rack trim on sidecar roof (from photo!)
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.58, 0.045, 0.76), roofWhiteMat, [0, 0.585, -0.04], [-0.02, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.62, 0.018, 0.8), chromeMat, [0, 0.568, -0.04], [-0.02, 0, 0]);

  // Outer (-X) side door panel with tall window & diagonal ribs
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.045, 0.24, 0.74), bodyPurpleMat, [-0.355, -0.1, 0.24]);
  addStrut(sidecarGroup, [-0.36, -0.02, -0.1], [-0.36, 0.52, -0.1], 0.018, bodyPurpleMat);
  addStrut(sidecarGroup, [-0.36, -0.22, 0.02], [-0.36, -0.02, 0.2], 0.015, bodyPurpleMat);
  addStrut(sidecarGroup, [-0.36, -0.22, 0.2], [-0.36, -0.02, 0.02], 0.015, bodyPurpleMat);

  // Outer (-X) tall side window frame + glass
  const sideWinFrame = createRoundedRectShape(0.38, 0.44, 0.05);
  sideWinFrame.holes.push(createRoundedRectShape(0.32, 0.38, 0.035));
  const sideWinGeo = new THREE.ExtrudeGeometry(sideWinFrame, { depth: 0.03, bevelEnabled: false });
  sideWinGeo.center();
  addMesh(sidecarGroup, sideWinGeo, trimBlackMat, [-0.365, 0.26, 0.16], [0, Math.PI / 2, 0]);
  const sGlass = addMesh(sidecarGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.32, 0.38, 0.035)), windowGlassMat, [-0.37, 0.26, 0.16], [0, Math.PI / 2, 0]);
  sGlass.castShadow = false;

  // Inner (+X) low doorway sill
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.05, 0.08, 0.7), bodyPurpleMat, [0.35, -0.2, 0.26]);

  // --- LARGE SINGLE FRONT WINDSHIELD + PURPLE SURROUND ---
  const frontFaceGroup = new THREE.Group();
  frontFaceGroup.position.set(0, 0.24, 0.54);
  frontFaceGroup.rotation.x = -0.15;
  sidecarGroup.add(frontFaceGroup);

  const frontPanelShape = createRoundedRectShape(0.76, 0.54, 0.06);
  frontPanelShape.holes.push(createRoundedRectShape(0.58, 0.4, 0.05, 0, 0));
  const frontPanelGeo = new THREE.ExtrudeGeometry(frontPanelShape, { depth: 0.045, bevelEnabled: false });
  frontPanelGeo.center();
  addMesh(frontFaceGroup, frontPanelGeo, bodyPurpleMat, [0, 0, 0]);

  const frontTrimShape = createRoundedRectShape(0.62, 0.44, 0.055);
  frontTrimShape.holes.push(createRoundedRectShape(0.56, 0.38, 0.045));
  const frontTrimGeo = new THREE.ExtrudeGeometry(frontTrimShape, { depth: 0.05, bevelEnabled: false });
  frontTrimGeo.center();
  addMesh(frontFaceGroup, frontTrimGeo, trimBlackMat, [0, 0, 0.002]);

  const frontGlass = addMesh(frontFaceGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.56, 0.38, 0.045)), windowGlassMat, [0, 0, 0.012]);
  frontGlass.castShadow = false;
  const frontGlare = addMesh(frontFaceGroup, new THREE.PlaneGeometry(0.08, 0.3), glassGlareMat, [-0.14, 0, 0.016], [0, 0, -0.25]);
  frontGlare.castShadow = false;

  // --- SCULPTED CAR-STYLE AERO FRONT BUMPER WITH BLACK GRILLE ---
  const aeroBumperGroup = new THREE.Group();
  aeroBumperGroup.position.set(0, -0.13, 0.66);
  sidecarGroup.add(aeroBumperGroup);

  // Upper bumper lip & rounded nose
  addMesh(aeroBumperGroup, new THREE.BoxGeometry(0.74, 0.14, 0.16), bodyPurpleMat, [0, 0.04, 0], [0.12, 0, 0]);
  addMesh(aeroBumperGroup, new THREE.CylinderGeometry(0.37, 0.39, 0.16, 18, 1, false, -Math.PI / 2, Math.PI), bodyPurpleMat, [0, -0.05, 0.04], [0, 0, 0], [1, 1, 0.42]);

  // Black air-intake grille & side fog-light pockets
  addMesh(aeroBumperGroup, new THREE.BoxGeometry(0.34, 0.06, 0.03), trimBlackMat, [0, -0.08, 0.185]);
  addMesh(aeroBumperGroup, new THREE.BoxGeometry(0.11, 0.05, 0.04), trimBlackMat, [-0.24, 0.02, 0.12], [0, -0.35, 0]);
  addMesh(aeroBumperGroup, new THREE.BoxGeometry(0.11, 0.05, 0.04), trimBlackMat, [0.24, 0.02, 0.12], [0, 0.35, 0]);
  addMesh(aeroBumperGroup, new THREE.BoxGeometry(0.06, 0.035, 0.02), headlightMat, [-0.25, 0.02, 0.135], [0, -0.35, 0]);

  // Sidecar rear taillight
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.14, 0.06, 0.04), trimBlackMat, [-0.24, -0.16, -0.66]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.1, 0.04, 0.02), taillightMat, [-0.24, -0.16, -0.68]);

  // Passenger seat
  const passengerSeatGroup = new THREE.Group();
  passengerSeatGroup.position.set(0, -0.17, -0.14);
  sidecarGroup.add(passengerSeatGroup);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.08, 0.4), seatBlackMat, [0, 0.04, 0.02]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.38, 0.08), seatBlackMat, [0, 0.25, -0.18], [-0.08, 0, 0]);

  // Flared purple sidecar fender
  const sidecarWheelLocalX = -0.4;
  const sidecarWheelZ = -0.22;
  const sidecarWheelY = -0.21;

  const scFenderGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.18, 22, 1, true, 0, Math.PI);
  scFenderGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, scFenderGeo, purpleSideMat, [sidecarWheelLocalX, sidecarWheelY, sidecarWheelZ]);

  const scFenderLip = new THREE.TorusGeometry(0.34, 0.018, 8, 22, Math.PI);
  scFenderLip.rotateY(Math.PI / 2);
  addMesh(sidecarGroup, scFenderLip, bodyPurpleMat, [sidecarWheelLocalX - 0.09, sidecarWheelY, sidecarWheelZ]);

  // =========================================================================
  // 2. MOTORCYCLE (+X) & ENCLOSED PURPLE DRIVER CAB CANOPY
  // =========================================================================
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(bikeX, 0.12, 0);
  bodyGroup.add(bikeGroup);

  // Connecting chassis struts
  addStrut(bodyGroup, [-0.02, -0.02, 0.08], [bikeX, -0.02, 0.08], 0.022, darkMetalMat);
  addStrut(bodyGroup, [-0.02, -0.02, -0.26], [bikeX, -0.02, -0.26], 0.022, darkMetalMat);
  addStrut(bodyGroup, [-0.02, 0.18, -0.34], [bikeX, 0.18, -0.34], 0.018, darkMetalMat);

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

  // Black fuel tank & rider seat
  addMesh(bikeGroup, new THREE.BoxGeometry(0.23, 0.18, 0.44), darkMetalMat, [0, 0.22, 0.12], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.032, 0.034, 0.016, 16), chromeMat, [0, 0.32, 0.17], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.21, 0.09, 0.42), seatBlackMat, [0, 0.18, -0.24], [-0.04, 0, 0]);

  // Rear shocks, fender & taillight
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

  // Front fork, black mudguard, lowered bars & headlight
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.22, 0.45);
  bikeGroup.add(forkPivot);

  addStrut(forkPivot, [0.065, 0.1, -0.02], [0.065, -0.35, 0.12], 0.022, chromeMat);
  addStrut(forkPivot, [-0.065, 0.1, -0.02], [-0.065, -0.35, 0.12], 0.022, chromeMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, 0.1, -0.02], [-0.24, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, -0.02, 0.02], [-0.24, 0, 0]);

  const frontFenderGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 18, 1, true, -0.2, Math.PI * 0.65);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, darkFenderMat, [0, -0.34, 0.12]);

  // Lowered handlebars
  addStrut(forkPivot, [-0.035, 0.1, -0.02], [-0.035, 0.13, -0.02], 0.012, chromeMat);
  addStrut(forkPivot, [0.035, 0.1, -0.02], [0.035, 0.13, -0.02], 0.012, chromeMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [0.09, 0.13, -0.02], 0.013, chromeMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [-0.28, 0.12, -0.08], 0.012, chromeMat);
  addStrut(forkPivot, [0.09, 0.13, -0.02], [0.28, 0.12, -0.08], 0.012, chromeMat);
  addStrut(forkPivot, [-0.21, 0.124, -0.058], [-0.295, 0.119, -0.085], 0.017, seatBlackMat);
  addStrut(forkPivot, [0.21, 0.124, -0.058], [0.295, 0.119, -0.085], 0.017, seatBlackMat);

  // Round headlight + flashers
  addStrut(forkPivot, [0, 0.03, 0.02], [0, 0.03, 0.09], 0.014, darkMetalMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.07, 0.055, 0.09, 14), darkMetalMat, [0, 0.03, 0.11], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.062, 0.062, 0.02, 14), headlightMat, [0, 0.03, 0.155], [Math.PI / 2, 0, 0]);
  addStrut(forkPivot, [-0.065, 0.03, 0.075], [-0.115, 0.03, 0.085], 0.007, darkMetalMat);
  addStrut(forkPivot, [0.065, 0.03, 0.075], [0.115, 0.03, 0.085], 0.007, darkMetalMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10), amberLightMat, [-0.12, 0.03, 0.095], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10), amberLightMat, [0.12, 0.03, 0.095], [Math.PI / 2, 0, 0]);

  // --- ENCLOSED LAVENDER PURPLE DRIVER CAB CANOPY (3CA STYLE) ---
  const driverCabGroup = new THREE.Group();
  bikeGroup.add(driverCabGroup);

  // Purple cab roof
  addMesh(driverCabGroup, new THREE.BoxGeometry(0.62, 0.055, 1.12), bodyPurpleMat, [0, 0.9, -0.02], [0.02, 0, 0]);

  // Angled front purple windshield surround + glass
  const cabWsGroup = new THREE.Group();
  cabWsGroup.position.set(0, 0.65, 0.56);
  cabWsGroup.rotation.x = -0.24;
  driverCabGroup.add(cabWsGroup);

  const cabWsShape = createRoundedRectShape(0.62, 0.46, 0.05);
  cabWsShape.holes.push(createRoundedRectShape(0.48, 0.34, 0.035));
  const cabWsGeo = new THREE.ExtrudeGeometry(cabWsShape, { depth: 0.04, bevelEnabled: false });
  cabWsGeo.center();
  addMesh(cabWsGroup, cabWsGeo, bodyPurpleMat, [0, 0, 0]);

  const cabTrimShape = createRoundedRectShape(0.51, 0.37, 0.04);
  cabTrimShape.holes.push(createRoundedRectShape(0.46, 0.32, 0.03));
  const cabTrimGeo = new THREE.ExtrudeGeometry(cabTrimShape, { depth: 0.045, bevelEnabled: false });
  cabTrimGeo.center();
  addMesh(cabWsGroup, cabTrimGeo, trimBlackMat, [0, 0, 0.002]);

  const cabGlass = addMesh(cabWsGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.46, 0.32, 0.03)), windowGlassMat, [0, 0, 0.012]);
  cabGlass.castShadow = false;

  // Purple nose fairing under driver windshield
  addMesh(driverCabGroup, new THREE.BoxGeometry(0.6, 0.14, 0.18), bodyPurpleMat, [0, 0.39, 0.56], [0.22, 0, 0]);

  // Left (-X) purple cheek panel connecting driver cab to sidecar with 2 stacked side windows!
  const cheekShape = createRoundedRectShape(0.46, 0.62, 0.04);
  cheekShape.holes.push(createRoundedRectShape(0.32, 0.22, 0.035, 0, 0.14));
  cheekShape.holes.push(createRoundedRectShape(0.3, 0.18, 0.035, 0, -0.14));
  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.035, bevelEnabled: false });
  cheekGeo.center();
  addMesh(driverCabGroup, cheekGeo, bodyPurpleMat, [-0.3, 0.6, 0.28], [0, Math.PI / 2, 0]);

  const upCheekGlass = addMesh(driverCabGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.32, 0.22, 0.035)), windowGlassMat, [-0.305, 0.74, 0.28], [0, Math.PI / 2, 0]);
  upCheekGlass.castShadow = false;
  const lowCheekGlass = addMesh(driverCabGroup, new THREE.ShapeGeometry(createRoundedRectShape(0.3, 0.18, 0.035)), windowGlassMat, [-0.305, 0.46, 0.28], [0, Math.PI / 2, 0]);
  lowCheekGlass.castShadow = false;

  // Support struts connecting cab to motorcycle frame
  addStrut(driverCabGroup, [-0.24, 0.38, 0.5], [-0.1, 0.18, 0.42], 0.014, darkMetalMat);
  addStrut(driverCabGroup, [0.24, 0.38, 0.5], [0.1, 0.18, 0.42], 0.014, darkMetalMat);
  addStrut(driverCabGroup, [-0.1, 0.18, 0.42], [0.1, 0.18, 0.42], 0.014, darkMetalMat);
  addStrut(driverCabGroup, [-0.22, 0.88, -0.46], [-0.08, 0.13, -0.44], 0.014, bodyPurpleMat);
  addStrut(driverCabGroup, [0.22, 0.88, -0.46], [0.08, 0.13, -0.44], 0.014, bodyPurpleMat);

  // =========================================================================
  // 3. WHEELS (RAYOS FOR ALL 3 WHEELS)
  // =========================================================================
  const frontWheel = createSpokedWheel(0.27, 0.095, 24);
  frontWheel.position.set(0, -0.35, 0.12);
  forkPivot.add(frontWheel);

  const rearWheel = createSpokedWheel(0.27, 0.105, 24);
  rearWheel.position.set(0, -0.11, -0.48);
  bikeGroup.add(rearWheel);

  const sidecarWheel = createSpokedWheel(0.26, 0.105, 24);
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
    aeroBumperGroup,
    passengerSeatGroup,
    bikeGroup,
    bikeTailGroup,
    driverCabGroup,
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