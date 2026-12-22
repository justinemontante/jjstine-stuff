export const ASSET_META = {
  id: 'pinoy_tricycle',
  label: 'Pinoy Tricycle',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  // --- MATERIALS ---
  const sidecarGreenMat = new THREE.MeshStandardMaterial({
    color: 0x0ea654,
    roughness: 0.34,
    metalness: 0.14,
    flatShading: true
  });

  const fenderGreenMat = new THREE.MeshStandardMaterial({
    color: 0x0ea654,
    roughness: 0.34,
    metalness: 0.14,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const floorGreenMat = new THREE.MeshStandardMaterial({
    color: 0x12b35d,
    roughness: 0.42,
    metalness: 0.1,
    flatShading: true
  });

  const canopyCharcoalMat = new THREE.MeshStandardMaterial({
    color: 0x1b2026,
    roughness: 0.56,
    metalness: 0.14,
    flatShading: true
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd5dce4,
    roughness: 0.2,
    metalness: 0.86,
    flatShading: true
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x242930,
    roughness: 0.48,
    metalness: 0.48,
    flatShading: true
  });

  const darkFenderMat = new THREE.MeshStandardMaterial({
    color: 0x242930,
    roughness: 0.48,
    metalness: 0.48,
    flatShading: true,
    side: THREE.DoubleSide
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.86,
    metalness: 0.05,
    flatShading: true
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1c2128,
    roughness: 0.68,
    metalness: 0.05,
    flatShading: true
  });

  const tankRedAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd9232e,
    roughness: 0.35,
    metalness: 0.2,
    flatShading: true
  });

  const decalWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    roughness: 0.4,
    metalness: 0.1,
    flatShading: true
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x88c9f2,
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
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.1
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.7,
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

  // --- HELPER: EXACT TUBE/BAR BETWEEN TWO 3D POINTS ---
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

  // --- HELPER: ROUNDED RECTANGLE SHAPE / PATH ---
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

  // --- HELPER: HOLLOW WIRE-SPOKED WHEEL ("NAKA-STRING" / RAYOS) ---
  function createWheel(radius = 0.27, width = 0.1, spokeCount = 24) {
    const wheel = new THREE.Group();

    const tireTube = radius * 0.155;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    const tireScaleX = width / (tireTube * 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [tireScaleX, 1, 1]);

    const rimRadius = radius - tireTube * 2.02;
    const rimTube = radius * 0.055;
    const rimGeo = new THREE.TorusGeometry(rimRadius, rimTube, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, chromeMat, [0, 0, 0], [0, 0, 0], [0.95, 1, 1]);

    const hubRadius = radius * 0.16;
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * 0.92, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, chromeMat);

    const axleGeo = new THREE.CylinderGeometry(hubRadius * 0.45, hubRadius * 0.45, width * 1.15, 10);
    axleGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, axleGeo, darkMetalMat);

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
      const end = new THREE.Vector3(
        0,
        Math.cos(rimAngle) * rimRadius,
        Math.sin(rimAngle) * rimRadius
      );

      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

      const spoke = new THREE.Mesh(spokeGeo, chromeMat);
      spoke.position.copy(mid);
      spoke.scale.set(1, len, 1);
      spoke.quaternion.setFromUnitVectors(upVec, dir.normalize());
      spoke.castShadow = true;
      wheel.add(spoke);
    }

    return wheel;
  }

  // --- HELPER: CLEAN VINYL ROOF CANOPY WITH DOWNWARD SKIRT/VISOR ---
  function createPuffyCanopy(width, length, thickness = 0.09) {
    const canopy = new THREE.Group();
    addMesh(canopy, new THREE.BoxGeometry(width, thickness * 0.65, length), canopyCharcoalMat, [0, 0, 0]);

    addMesh(
      canopy,
      new THREE.CylinderGeometry(thickness * 0.34, thickness * 0.34, width * 0.98, 10),
      canopyCharcoalMat,
      [0, 0.005, length * 0.5],
      [0, 0, Math.PI / 2]
    );
    addMesh(
      canopy,
      new THREE.CylinderGeometry(thickness * 0.34, thickness * 0.34, width * 0.98, 10),
      canopyCharcoalMat,
      [0, 0.005, -length * 0.5],
      [0, 0, Math.PI / 2]
    );

    addMesh(canopy, new THREE.BoxGeometry(width + 0.015, 0.015, length + 0.02), darkMetalMat, [0, -thickness * 0.28, 0]);

    const dropH = 0.06;
    const dropY = -thickness * 0.3 - dropH * 0.45;
    addMesh(canopy, new THREE.BoxGeometry(0.018, dropH, length + 0.02), canopyCharcoalMat, [-width * 0.495, dropY, 0], [0, 0, -0.14]);
    addMesh(canopy, new THREE.BoxGeometry(0.018, dropH, length + 0.02), canopyCharcoalMat, [width * 0.495, dropY, 0], [0, 0, 0.14]);
    addMesh(canopy, new THREE.BoxGeometry(width + 0.02, dropH, 0.018), canopyCharcoalMat, [0, dropY, length * 0.495], [0.18, 0, 0]);
    addMesh(canopy, new THREE.BoxGeometry(width + 0.02, dropH, 0.018), canopyCharcoalMat, [0, dropY, -length * 0.495], [-0.18, 0, 0]);

    return canopy;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; SIDECAR -X, MOTORCYCLE +X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.38, 0);
  root.add(bodyGroup);

  const sidecarX = -0.36;
  const bikeX = 0.36;

  // =========================================================================
  // 1. OPEN-SIDED GREEN SIDECAR (-X) WITH TWIN-WINDOW FRONT & H-BUMPER
  // =========================================================================
  const sidecarGroup = new THREE.Group();
  sidecarGroup.position.set(sidecarX, 0.14, 0);
  bodyGroup.add(sidecarGroup);

  // Cabin floor
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.05, 1.32), floorGreenMat, [0, -0.24, 0.02]);

  // HOLLOW Rear Cabin Shell
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.045, 0.72, 0.6), sidecarGreenMat, [-0.348, 0.14, -0.36]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.72, 0.05), sidecarGreenMat, [0, 0.14, -0.64]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.045, 0.36, 0.6), sidecarGreenMat, [0.348, -0.04, -0.36]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.2, 0.16), sidecarGreenMat, [0, -0.14, -0.7], [0.22, 0, 0]);

  // Sidecar rear taillight + chrome housing
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.16, 0.07, 0.05), chromeMat, [-0.26, -0.18, -0.78]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.11, 0.045, 0.02), taillightMat, [-0.26, -0.18, -0.805]);

  // Rounded-rectangle rear side window on outer (-X) wall
  const winFrameShape = createRoundedRectShape(0.32, 0.3, 0.05);
  winFrameShape.holes.push(createRoundedRectShape(0.26, 0.24, 0.035));
  const winFrameGeo = new THREE.ExtrudeGeometry(winFrameShape, { depth: 0.03, bevelEnabled: false });
  winFrameGeo.center();
  addMesh(sidecarGroup, winFrameGeo, canopyCharcoalMat, [-0.375, 0.26, -0.35], [0, Math.PI / 2, 0]);

  const winGlassGeo = new THREE.ShapeGeometry(createRoundedRectShape(0.26, 0.24, 0.035));
  const sideGlass = addMesh(sidecarGroup, winGlassGeo, windowGlassMat, [-0.378, 0.26, -0.35], [0, Math.PI / 2, 0]);
  sideGlass.castShadow = false;

  // Lower doorway sills
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.05, 0.12, 0.72), sidecarGreenMat, [-0.35, -0.18, 0.28]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.05, 0.08, 0.72), sidecarGreenMat, [0.35, -0.2, 0.28]);

  // --- TWIN-WINDOW GREEN FRONT FACE ---
  const frontFaceGroup = new THREE.Group();
  frontFaceGroup.position.set(0, 0.22, 0.56);
  frontFaceGroup.rotation.x = -0.16;
  sidecarGroup.add(frontFaceGroup);

  const frontPanelShape = createRoundedRectShape(0.74, 0.48, 0.04);
  frontPanelShape.holes.push(createRoundedRectShape(0.21, 0.35, 0.085, -0.155, -0.01));
  frontPanelShape.holes.push(createRoundedRectShape(0.21, 0.35, 0.085, 0.155, -0.01));
  const frontPanelGeo = new THREE.ExtrudeGeometry(frontPanelShape, { depth: 0.045, bevelEnabled: false });
  frontPanelGeo.center();
  addMesh(frontFaceGroup, frontPanelGeo, sidecarGreenMat, [0, 0, 0]);

  [-0.155, 0.155].forEach((wx) => {
    const fShape = createRoundedRectShape(0.24, 0.38, 0.095);
    fShape.holes.push(createRoundedRectShape(0.195, 0.335, 0.075));
    const fGeo = new THREE.ExtrudeGeometry(fShape, { depth: 0.055, bevelEnabled: false });
    fGeo.center();
    addMesh(frontFaceGroup, fGeo, canopyCharcoalMat, [wx, -0.01, 0]);

    const gGeo = new THREE.ShapeGeometry(createRoundedRectShape(0.195, 0.335, 0.075));
    const gMesh = addMesh(frontFaceGroup, gGeo, windowGlassMat, [wx, -0.01, 0.01]);
    gMesh.castShadow = false;

    const glMesh = addMesh(frontFaceGroup, new THREE.PlaneGeometry(0.035, 0.24), glassGlareMat, [wx - 0.03, 0, 0.015], [0, 0, -0.25]);
    glMesh.castShadow = false;
  });

  // Upper green visor/brow + white/green franchise plate
  addMesh(frontFaceGroup, new THREE.BoxGeometry(0.76, 0.095, 0.07), sidecarGreenMat, [0, 0.27, 0.01]);
  addMesh(frontFaceGroup, new THREE.BoxGeometry(0.24, 0.11, 0.018), decalWhiteMat, [0, 0.21, 0.035]);
  addMesh(frontFaceGroup, new THREE.BoxGeometry(0.22, 0.025, 0.022), sidecarGreenMat, [0, 0.235, 0.035]);
  addMesh(frontFaceGroup, new THREE.BoxGeometry(0.22, 0.02, 0.022), tankRedAccentMat, [0, 0.175, 0.035]);

  // Chrome grab handle on outer (-X) front edge
  const grabCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.37, 0.15, 0.01),
    new THREE.Vector3(-0.42, 0.13, 0.01),
    new THREE.Vector3(-0.42, -0.15, 0.01),
    new THREE.Vector3(-0.37, -0.17, 0.01)
  ]);
  addMesh(frontFaceGroup, new THREE.TubeGeometry(grabCurve, 12, 0.011, 8, false), chromeMat);

  // Curved green lower front apron + red/white TODA badge
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.74, 0.24, 0.07), sidecarGreenMat, [0, -0.11, 0.64], [0.16, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.72, 0.11, 0.07), sidecarGreenMat, [0, -0.21, 0.64], [-0.25, 0, 0]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.085, 0.085, 0.018, 18), tankRedAccentMat, [0, -0.11, 0.675], [Math.PI / 2 + 0.16, 0, 0], [1.45, 1, 0.85]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.06, 0.06, 0.022, 18), decalWhiteMat, [0, -0.11, 0.678], [Math.PI / 2 + 0.16, 0, 0], [1.45, 1, 0.75]);

  // Sidecar front square headlight on bottom-outer (-X) corner
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.11, 0.11, 0.08), darkMetalMat, [-0.33, -0.17, 0.64]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.085, 0.085, 0.02), headlightMat, [-0.33, -0.17, 0.675]);

  // Heavy Chrome H-Shaped Front Bumper
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.28, 14), chromeMat, [-0.14, -0.22, 0.76]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.28, 14), chromeMat, [0.14, -0.22, 0.76]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.024, 0.024, 0.28, 12), chromeMat, [0, -0.21, 0.76], [0, 0, Math.PI / 2]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), darkMetalMat, [-0.14, -0.24, 0.69], [Math.PI / 2, 0, 0]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), darkMetalMat, [0.14, -0.24, 0.69], [Math.PI / 2, 0, 0]);

  // MAIN PASSENGER BENCH SEAT
  const passengerSeatGroup = new THREE.Group();
  passengerSeatGroup.position.set(0, -0.17, -0.1);
  sidecarGroup.add(passengerSeatGroup);

  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.08, 0.4), seatBlackMat, [0, 0.04, 0.02]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.58, 0.045, 0.36), seatBlackMat, [0, 0.095, 0.03]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.62, 0.34, 0.07), seatBlackMat, [0, 0.24, -0.19], [-0.08, 0, 0]);
  addMesh(passengerSeatGroup, new THREE.BoxGeometry(0.56, 0.05, 0.32), darkMetalMat, [0, -0.02, 0.02]);

  // LOW GREEN SIDE BENCH / STEP SEAT
  const greenSideSeatGroup = new THREE.Group();
  greenSideSeatGroup.position.set(0.255, -0.215, 0.42);
  sidecarGroup.add(greenSideSeatGroup);

  addMesh(greenSideSeatGroup, new THREE.BoxGeometry(0.15, 0.075, 0.28), sidecarGreenMat, [0, 0.0375, 0]);
  addMesh(greenSideSeatGroup, new THREE.BoxGeometry(0.135, 0.018, 0.265), floorGreenMat, [0, 0.084, 0]);

  // Puffy dark charcoal sidecar roof canopy
  const sidecarRoof = createPuffyCanopy(0.84, 1.32, 0.09);
  sidecarRoof.position.set(0, 0.54, -0.04);
  sidecarRoof.rotation.x = -0.02;
  sidecarGroup.add(sidecarRoof);

  // =========================================================================
  // 2. SIDECAR WHEEL ARCH (TOP HALF ONLY), U-GUARD & GREEN PLATE (-X OUTER)
  // =========================================================================
  const sidecarWheelLocalX = -0.4;
  const sidecarWheelZ = -0.18;
  const sidecarWheelY = -0.22;

  const fenderGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.17, 22, 1, true, 0, Math.PI);
  fenderGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, fenderGeo, fenderGreenMat, [sidecarWheelLocalX, sidecarWheelY, sidecarWheelZ], [0, 0, 0]);

  const fenderLipGeo = new THREE.TorusGeometry(0.34, 0.015, 8, 22, Math.PI);
  fenderLipGeo.rotateY(Math.PI / 2);
  addMesh(sidecarGroup, fenderLipGeo, sidecarGreenMat, [sidecarWheelLocalX - 0.085, sidecarWheelY, sidecarWheelZ], [0, 0, 0]);

  const guardX = sidecarWheelLocalX - 0.075;
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.015, 0.015, 0.78, 8), sidecarGreenMat, [guardX, sidecarWheelY - 0.025, sidecarWheelZ - 0.02], [Math.PI / 2, 0, 0]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.012, 0.012, 0.76, 8), darkMetalMat, [guardX - 0.008, sidecarWheelY - 0.045, sidecarWheelZ - 0.02], [Math.PI / 2, 0, 0]);

  const uCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(guardX, sidecarWheelY - 0.05, sidecarWheelZ - 0.22),
    new THREE.Vector3(guardX - 0.01, sidecarWheelY - 0.11, sidecarWheelZ - 0.12),
    new THREE.Vector3(guardX - 0.01, sidecarWheelY - 0.11, sidecarWheelZ + 0.12),
    new THREE.Vector3(guardX, sidecarWheelY - 0.05, sidecarWheelZ + 0.22)
  ]);
  addMesh(sidecarGroup, new THREE.TubeGeometry(uCurve, 16, 0.011, 8, false), chromeMat);

  const plateGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.018, 4);
  plateGeo.rotateY(Math.PI / 4);
  plateGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, plateGeo, sidecarGreenMat, [guardX + 0.005, sidecarWheelY - 0.11, sidecarWheelZ], [0, 0, 0], [1, 0.55, 1]);

  // Rear wire luggage rack behind cabin
  const rackGroup = new THREE.Group();
  rackGroup.position.set(0, 0.04, -0.78);
  rackGroup.rotation.x = 0.16;
  sidecarGroup.add(rackGroup);

  addMesh(rackGroup, new THREE.BoxGeometry(0.62, 0.02, 0.3), darkMetalMat, [0, 0, 0]);
  addMesh(rackGroup, new THREE.BoxGeometry(0.62, 0.02, 0.02), darkMetalMat, [0, 0.14, -0.14]);
  [-0.28, -0.14, 0, 0.14, 0.28].forEach((rx) => {
    addMesh(rackGroup, new THREE.CylinderGeometry(0.008, 0.008, 0.15, 6), darkMetalMat, [rx, 0.07, -0.14]);
    addMesh(rackGroup, new THREE.CylinderGeometry(0.007, 0.007, 0.3, 6), darkMetalMat, [rx, 0.01, 0], [Math.PI / 2, 0, 0]);
  });

  // =========================================================================
  // 3. MOTORCYCLE, CONNECTED CHASSIS FRAME & DRIVER CANOPY (+X SIDE)
  // =========================================================================
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(bikeX, 0.12, 0);
  bodyGroup.add(bikeGroup);

  // Connecting chassis struts between sidecar & bike
  addStrut(bodyGroup, [-0.02, -0.02, 0.08], [bikeX, -0.02, 0.08], 0.022, darkMetalMat);
  addStrut(bodyGroup, [-0.02, -0.02, -0.26], [bikeX, -0.02, -0.26], 0.022, darkMetalMat);
  addStrut(bodyGroup, [-0.02, 0.18, -0.34], [bikeX, 0.18, -0.34], 0.018, darkMetalMat);

  // Full Motorcycle Frame
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.028, 0.028, 0.16, 10), darkMetalMat, [0, 0.23, 0.44], [-0.24, 0, 0]);
  addStrut(bikeGroup, [0, 0.25, 0.41], [0, 0.15, -0.12], 0.02, darkMetalMat);
  addStrut(bikeGroup, [0, 0.19, 0.42], [0, -0.13, 0.14], 0.018, darkMetalMat);
  addStrut(bikeGroup, [0, -0.13, 0.14], [0, -0.1, -0.16], 0.018, darkMetalMat);
  addStrut(bikeGroup, [0, 0.15, -0.12], [0, -0.1, -0.16], 0.018, darkMetalMat);
  addStrut(bikeGroup, [-0.075, 0.15, -0.12], [-0.075, 0.13, -0.46], 0.015, darkMetalMat);
  addStrut(bikeGroup, [0.075, 0.15, -0.12], [0.075, 0.13, -0.46], 0.015, darkMetalMat);
  addStrut(bikeGroup, [-0.075, -0.1, -0.16], [-0.075, 0.13, -0.42], 0.013, darkMetalMat);
  addStrut(bikeGroup, [0.075, -0.1, -0.16], [0.075, 0.13, -0.42], 0.013, darkMetalMat);
  addStrut(bikeGroup, [-0.085, -0.1, -0.16], [-0.085, -0.11, -0.48], 0.016, darkMetalMat);
  addStrut(bikeGroup, [0.085, -0.1, -0.16], [0.085, -0.11, -0.48], 0.016, darkMetalMat);

  // Engine block with cooling fins + connected curved exhaust header & muffler
  const engineGroup = new THREE.Group();
  engineGroup.position.set(0, -0.02, 0.06);
  bikeGroup.add(engineGroup);

  addMesh(engineGroup, new THREE.BoxGeometry(0.2, 0.2, 0.24), darkMetalMat, [0, 0, 0]);
  addMesh(engineGroup, new THREE.BoxGeometry(0.24, 0.09, 0.16), chromeMat, [0, -0.03, 0.02]);
  for (let f = 0; f < 4; f++) {
    addMesh(engineGroup, new THREE.BoxGeometry(0.18, 0.012, 0.18), chromeMat, [0, 0.05 + f * 0.024, 0.03]);
  }
  const exhaustHeaderCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.03, 0.16),
    new THREE.Vector3(0.11, -0.06, 0.18),
    new THREE.Vector3(0.11, -0.14, 0.05)
  ]);
  addMesh(bikeGroup, new THREE.TubeGeometry(exhaustHeaderCurve, 10, 0.017, 8, false), chromeMat);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.022, 0.026, 0.54, 10), chromeMat, [0.11, -0.14, -0.22], [Math.PI / 2 + 0.04, 0, 0]);

  // Black & red fuel tank + white graphic stripe + chrome gas cap
  addMesh(bikeGroup, new THREE.BoxGeometry(0.23, 0.18, 0.44), canopyCharcoalMat, [0, 0.22, 0.12], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.242, 0.075, 0.28), tankRedAccentMat, [0, 0.21, 0.13], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.248, 0.018, 0.22), decalWhiteMat, [0, 0.24, 0.13], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.038, 0.042, 0.014, 16), darkMetalMat, [0, 0.312, 0.17], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.CylinderGeometry(0.031, 0.033, 0.016, 16), chromeMat, [0, 0.322, 0.17], [0.06, 0, 0]);
  addMesh(bikeGroup, new THREE.BoxGeometry(0.012, 0.008, 0.022), darkMetalMat, [0, 0.33, 0.17], [0.06, 0, 0]);

  // Rider seat
  addMesh(bikeGroup, new THREE.BoxGeometry(0.21, 0.09, 0.42), seatBlackMat, [0, 0.18, -0.24], [-0.04, 0, 0]);

  // Rear shock absorbers
  addStrut(bikeGroup, [-0.09, 0.13, -0.4], [-0.09, -0.11, -0.46], 0.017, chromeMat);
  addStrut(bikeGroup, [0.09, 0.13, -0.4], [0.09, -0.11, -0.46], 0.017, chromeMat);

  // Rear fender + Ilaw sa likod ng motor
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

  // Front fork, triple clamps, lowered handlebars, speedometer, headlight & flashers
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.22, 0.45);
  bikeGroup.add(forkPivot);

  addStrut(forkPivot, [0.065, 0.1, -0.02], [0.065, -0.35, 0.12], 0.022, chromeMat);
  addStrut(forkPivot, [-0.065, 0.1, -0.02], [-0.065, -0.35, 0.12], 0.022, chromeMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, 0.1, -0.02], [-0.24, 0, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.17, 0.022, 0.06), darkMetalMat, [0, -0.02, 0.02], [-0.24, 0, 0]);

  // Handlebar risers, lowered chrome bars, grips, levers & speedometer
  addStrut(forkPivot, [-0.035, 0.1, -0.02], [-0.035, 0.13, -0.02], 0.012, chromeMat);
  addStrut(forkPivot, [0.035, 0.1, -0.02], [0.035, 0.13, -0.02], 0.012, chromeMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [0.09, 0.13, -0.02], 0.013, chromeMat);
  addStrut(forkPivot, [-0.09, 0.13, -0.02], [-0.28, 0.12, -0.08], 0.012, chromeMat);
  addStrut(forkPivot, [0.09, 0.13, -0.02], [0.28, 0.12, -0.08], 0.012, chromeMat);
  addStrut(forkPivot, [-0.21, 0.124, -0.058], [-0.295, 0.119, -0.085], 0.017, seatBlackMat);
  addStrut(forkPivot, [0.21, 0.124, -0.058], [0.295, 0.119, -0.085], 0.017, seatBlackMat);
  addStrut(forkPivot, [-0.2, 0.12, -0.045], [-0.27, 0.115, -0.03], 0.005, chromeMat);
  addStrut(forkPivot, [0.2, 0.12, -0.045], [0.27, 0.115, -0.03], 0.005, chromeMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.032, 0.032, 0.03, 14), darkMetalMat, [0, 0.125, 0.035], [0.55, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.026, 0.026, 0.008, 14), decalWhiteMat, [0, 0.137, 0.043], [0.55, 0, 0]);

  // Headlight + bracket
  addStrut(forkPivot, [0, 0.04, 0.02], [0, 0.04, 0.09], 0.014, darkMetalMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.07, 0.055, 0.09, 14), darkMetalMat, [0, 0.04, 0.11], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.062, 0.062, 0.02, 14), headlightMat, [0, 0.04, 0.155], [Math.PI / 2, 0, 0]);

  // Front flashers / signal lights (kaliwa't kanan ng headlight)
  addStrut(forkPivot, [-0.065, 0.04, 0.075], [-0.115, 0.04, 0.085], 0.007, darkMetalMat);
  addStrut(forkPivot, [0.065, 0.04, 0.075], [0.115, 0.04, 0.085], 0.007, darkMetalMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.022, 0.018, 0.036, 10), darkMetalMat, [-0.12, 0.04, 0.088], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.022, 0.018, 0.036, 10), darkMetalMat, [0.12, 0.04, 0.088], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.014, 10), amberLightMat, [-0.12, 0.04, 0.108], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.014, 10), amberLightMat, [0.12, 0.04, 0.108], [Math.PI / 2, 0, 0]);

  // Elevated driver canopy roof
  const driverRoof = createPuffyCanopy(0.58, 1.12, 0.09);
  driverRoof.position.set(0, 0.88, -0.02);
  driverRoof.rotation.x = 0.02;
  bikeGroup.add(driverRoof);

  // Canopy support struts (parehong nakakabit sa unahan at likod ng bike frame)
  addStrut(bikeGroup, [-0.22, 0.85, 0.48], [-0.1, 0.18, 0.42], 0.014, darkMetalMat);
  addStrut(bikeGroup, [0.22, 0.85, 0.48], [0.1, 0.18, 0.42], 0.014, darkMetalMat);
  addStrut(bikeGroup, [-0.1, 0.18, 0.42], [0.1, 0.18, 0.42], 0.014, darkMetalMat);
  addStrut(bikeGroup, [-0.22, 0.85, -0.46], [-0.08, 0.13, -0.44], 0.014, darkMetalMat);
  addStrut(bikeGroup, [0.22, 0.85, -0.46], [0.08, 0.13, -0.44], 0.014, darkMetalMat);

  // =========================================================================
  // 4. WHEELS (FRONT BIKE, REAR BIKE & OUTER SIDECAR WHEEL)
  // =========================================================================
  const wheelRadius = 0.27;

  const frontWheel = createWheel(wheelRadius, 0.095, 24);
  frontWheel.position.set(0, -0.35, 0.12);
  forkPivot.add(frontWheel);

  const rearWheel = createWheel(wheelRadius, 0.105, 24);
  rearWheel.position.set(0, -0.11, -0.48);
  bikeGroup.add(rearWheel);

  const sidecarWheel = createWheel(wheelRadius, 0.105, 24);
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
    greenSideSeatGroup,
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