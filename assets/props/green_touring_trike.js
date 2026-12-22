export const ASSET_META = {
  id: 'green_touring_trike',
  label: 'Emerald & Gold Touring Trike',
  category: 'vehicle',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- MATERIALS ---
  const emeraldGreenMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.22,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.28,
    metalness: 0.45,
    side: THREE.DoubleSide,
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.55,
    metalness: 0.25,
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.68,
    metalness: 0.06,
  });

  const engineMat = new THREE.MeshStandardMaterial({
    color: 0x262a31,
    roughness: 0.42,
    metalness: 0.68,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x131619,
    roughness: 0.88,
    metalness: 0.05,
  });

  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.06,
    transparent: true,
    opacity: 0.34,
    transmission: 0.2,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff8e1,
    emissiveIntensity: 0.78,
    roughness: 0.1,
    metalness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.72,
    roughness: 0.24,
    metalness: 0.1,
  });

  const amberLightMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.62,
    roughness: 0.24,
    metalness: 0.1,
  });

  // --- HELPERS ---
  function addMesh(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  const upVec = new THREE.Vector3(0, 1, 0);
  function addStrut(parent, p1, p2, radius, mat) {
    const start = new THREE.Vector3(...p1);
    const end = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    if (len < 1e-4) return null;
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(upVec, dir.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addTubeCurve(parent, pts, radius, mat, tubularSegments = 22) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return addMesh(parent, new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false), mat);
  }

  function createCurvedSheetGeometry(profilePts, halfWidthFn, uSegs = 16, inset = 0) {
    const vSegs = profilePts.length - 1;
    const positions = [];
    const indices = [];

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      const [py, pz] = profilePts[j];
      const hw = Math.max(0.02, halfWidthFn(v) - inset);
      for (let i = 0; i <= uSegs; i++) {
        const u = (i / uSegs) * 2 - 1;
        const x = u * hw;
        const crown = (1 - u * u) * 0.055;
        positions.push(x, py + crown, pz);
      }
    }

    const row = uSegs + 1;
    for (let j = 0; j < vSegs; j++) {
      for (let i = 0; i < uSegs; i++) {
        const a = j * row + i;
        const b = (j + 1) * row + i;
        const c = (j + 1) * row + (i + 1);
        const d = j * row + (i + 1);
        indices.push(a, b, c, a, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Smooth sculpted aerodynamic batwing fairing shell (single seamless mesh)
  function createBatwingFairingGeometry() {
    const uSegs = 28;
    const vSegs = 18;
    const positions = [];
    const indices = [];

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs; // 0 = windshield base (top), 1 = lower brow above fender
      for (let i = 0; i <= uSegs; i++) {
        const u = (i / uSegs) * 2 - 1; // -1..1 left-to-right
        const u2 = u * u;
        const absU = Math.abs(u);

        // Width flares out from windshield base to wide batwing shoulders, then tucks at bottom
        const halfW = v < 0.62
          ? THREE.MathUtils.lerp(0.32, 0.44, Math.sin((v / 0.62) * Math.PI * 0.5))
          : THREE.MathUtils.lerp(0.44, 0.28, (v - 0.62) / 0.38);
        const x = u * halfW;

        // Vertical contour: drops from 0.82 at windshield lip to 0.44 at nose chin, slightly higher at wingtips
        const topY = 0.82 + 0.03 * (1 - u2);
        const botY = 0.43 + 0.14 * Math.pow(absU, 1.5);
        const y = THREE.MathUtils.lerp(topY, botY, v);

        // Forward projection: sharp central beak/snout that sweeps sharply back toward the wingtips
        const topZ = 0.72 - 0.12 * u2;
        const midZ = 0.96 - 0.34 * Math.pow(absU, 1.6);
        const botZ = 0.88 - 0.32 * Math.pow(absU, 1.5);
        let z;
        if (v < 0.55) {
          const t = v / 0.55;
          z = THREE.MathUtils.lerp(topZ, midZ, Math.sin(t * Math.PI * 0.5));
        } else {
          const t = (v - 0.55) / 0.45;
          z = THREE.MathUtils.lerp(midZ, botZ, t * t);
        }

        positions.push(x, y, z);
      }
    }

    const row = uSegs + 1;
    for (let j = 0; j < vSegs; j++) {
      for (let i = 0; i < uSegs; i++) {
        const a = j * row + i;
        const b = (j + 1) * row + i;
        const c = (j + 1) * row + (i + 1);
        const d = j * row + (i + 1);
        indices.push(a, b, c, a, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function createGoldAlloyWheel(radius = 0.24, width = 0.135, hasBrakeDisc = false) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.22;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 16, 30);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.85;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.055, 10, 30);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, goldAccentMat, [0, 0, 0], [0, 0, 0], [0.94, 1, 1]);

    const hubRadius = radius * 0.22;
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * 0.85, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, goldAccentMat);

    const spokeCount = 10;
    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI * 2;
      addStrut(
        wheel,
        [0, Math.cos(a) * hubRadius * 0.75, Math.sin(a) * hubRadius * 0.75],
        [0, Math.cos(a) * rimRadius, Math.sin(a) * rimRadius],
        0.009,
        goldAccentMat
      );
    }

    if (hasBrakeDisc) {
      [-width * 0.42, width * 0.42].forEach((dx) => {
        const discGeo = new THREE.CylinderGeometry(rimRadius * 0.76, rimRadius * 0.76, 0.012, 20);
        discGeo.rotateZ(Math.PI / 2);
        addMesh(wheel, discGeo, chromeMat, [dx, 0, 0]);
      });
    }
    return wheel;
  }

  function createBucketSeat(parent, pos, scale = [1, 1, 1]) {
    const seat = new THREE.Group();
    seat.position.set(...pos);
    seat.scale.set(...scale);
    addMesh(seat, new THREE.BoxGeometry(0.32, 0.08, 0.32), seatBlackMat, [0, 0, 0]);
    addMesh(seat, new THREE.BoxGeometry(0.3, 0.36, 0.08), seatBlackMat, [0, 0.2, -0.14], [-0.14, 0, 0]);
    addMesh(seat, new THREE.BoxGeometry(0.18, 0.14, 0.07), seatBlackMat, [0, 0.44, -0.18], [-0.08, 0, 0]);
    addMesh(seat, new THREE.BoxGeometry(0.06, 0.22, 0.26), seatBlackMat, [-0.15, 0.12, -0.02]);
    addMesh(seat, new THREE.BoxGeometry(0.06, 0.22, 0.26), seatBlackMat, [0.15, 0.12, -0.02]);
    parent.add(seat);
    return seat;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; X = 0 CENTER) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.25, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. CRUISER CHASSIS, V-TWIN ENGINE, FUEL TANK & FLOORBOARDS
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(0.32, 0.08, 1.48), trimBlackMat, [0, -0.06, -0.04]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.96, 0.07, 0.92), trimBlackMat, [0, -0.05, -0.62]);
  // Lower chin spoiler / radiator guard behind front wheel
  addMesh(bodyGroup, new THREE.BoxGeometry(0.24, 0.24, 0.16), trimBlackMat, [0, 0.14, 0.56], [-0.28, 0, 0]);

  // V-Twin Engine Block & Chrome Cylinders
  addMesh(bodyGroup, new THREE.BoxGeometry(0.28, 0.24, 0.34), engineMat, [0, 0.1, 0.26]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.085, 0.085, 0.24, 14), engineMat, [0, 0.24, 0.34], [0.42, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.085, 0.085, 0.24, 14), engineMat, [0, 0.24, 0.18], [-0.42, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.095, 0.095, 0.32, 16), chromeMat, [0, 0.08, 0.24], [0, 0, Math.PI / 2]);

  // Sweeping Chrome Exhaust Pipes
  [-1, 1].forEach((side) => {
    addTubeCurve(bodyGroup, [
      [side * 0.14, 0.2, 0.34],
      [side * 0.18, 0.02, 0.22],
      [side * 0.2, -0.06, -0.4],
    ], 0.024, chromeMat, 16);
  });

  // Sculpted Green & Gold Touring Fuel Tank
  addMesh(bodyGroup, new THREE.SphereGeometry(0.2, 18, 14), emeraldGreenMat, [0, 0.44, 0.32], [0.18, 0, 0], [0.95, 0.72, 1.45]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.38, 0.05, 0.32), goldAccentMat, [0, 0.45, 0.28], [0.18, 0, 0]);

  // =========================================================================
  // 2. SCULPTED BATWING FAIRING, TRIPLE HEADLIGHTS & PANORAMIC CANOPY
  // =========================================================================
  const fairingGroup = new THREE.Group();
  bodyGroup.add(fairingGroup);

  // Seamless sculpted aerodynamic batwing fairing shell
  const fairingGeo = createBatwingFairingGeometry();
  addMesh(fairingGroup, fairingGeo, emeraldGreenMat);

  // Inner dark fairing backing so it has solid depth from behind
  addMesh(fairingGroup, new THREE.BoxGeometry(0.62, 0.26, 0.16), trimBlackMat, [0, 0.64, 0.64], [-0.22, 0, 0]);

  // Recessed dark air intake vent slot just below the windshield
  addMesh(fairingGroup, new THREE.BoxGeometry(0.24, 0.036, 0.05), trimBlackMat, [0, 0.77, 0.82], [-0.35, 0, 0]);

  // Dark recessed triple-headlight bezel pod
  addMesh(fairingGroup, new THREE.BoxGeometry(0.46, 0.14, 0.08), trimBlackMat, [0, 0.54, 0.89], [-0.08, 0, 0]);

  // Triple Round Chrome-Bezel Headlights + Lower Amber Fog Lights
  addMesh(fairingGroup, new THREE.CylinderGeometry(0.082, 0.075, 0.07, 18), chromeMat, [0, 0.55, 0.93], [Math.PI / 2, 0, 0]);
  addMesh(fairingGroup, new THREE.CylinderGeometry(0.068, 0.068, 0.02, 18), headlightMat, [0, 0.55, 0.962], [Math.PI / 2, 0, 0]);
  [-0.145, 0.145].forEach((hx) => {
    addMesh(fairingGroup, new THREE.CylinderGeometry(0.056, 0.05, 0.06, 16), chromeMat, [hx, 0.54, 0.905], [Math.PI / 2, 0, 0]);
    addMesh(fairingGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), headlightMat, [hx, 0.54, 0.932], [Math.PI / 2, 0, 0]);
    addMesh(fairingGroup, new THREE.SphereGeometry(0.026, 10, 8), amberLightMat, [hx * 1.15, 0.45, 0.87]);
  });

  // Swept wingtip turn-signal lenses & gold fairing swoosh accents
  [-1, 1].forEach((side) => {
    addMesh(fairingGroup, new THREE.BoxGeometry(0.14, 0.042, 0.07), headlightMat, [side * 0.34, 0.67, 0.72], [0.1, side * 0.55, -side * 0.12]);
    addTubeCurve(fairingGroup, [
      [side * 0.18, 0.58, 0.88],
      [side * 0.32, 0.61, 0.78],
      [side * 0.41, 0.64, 0.66],
    ], 0.012, goldAccentMat, 12);
    // Fairing-mounted mirrors
    addStrut(fairingGroup, [side * 0.33, 0.82, 0.68], [side * 0.42, 0.9, 0.66], 0.01, trimBlackMat);
    addMesh(fairingGroup, new THREE.BoxGeometry(0.08, 0.055, 0.028), trimBlackMat, [side * 0.44, 0.92, 0.66], [0, -side * 0.25, 0]);
  });

  // Panoramic Sweeping Glass Canopy & Roof Rails
  const canopyProfile = [
    [0.82, 0.72],
    [1.06, 0.56],
    [1.28, 0.32],
    [1.42, 0.02],
    [1.46, -0.34],
    [1.42, -0.74],
    [1.32, -1.10],
  ];
  const canopyHalfWidth = (v) => {
    if (v < 0.45) return THREE.MathUtils.lerp(0.32, 0.44, v / 0.45);
    return THREE.MathUtils.lerp(0.44, 0.41, (v - 0.45) / 0.55);
  };

  [-1, 1].forEach((side) => {
    const railPts = canopyProfile.map(([py, pz], idx) => [side * canopyHalfWidth(idx / (canopyProfile.length - 1)), py, pz]);
    addTubeCurve(bodyGroup, railPts, 0.026, trimBlackMat, 22);
    const greenRailPts = canopyProfile.slice(2).map(([py, pz], idx) => [side * (canopyHalfWidth((idx + 2) / (canopyProfile.length - 1)) + 0.015), py + 0.01, pz]);
    addTubeCurve(bodyGroup, greenRailPts, 0.016, emeraldGreenMat, 16);
  });

  const canopyGlassGeo = createCurvedSheetGeometry(canopyProfile, canopyHalfWidth, 18, 0.02);
  const canopyGlassMesh = new THREE.Mesh(canopyGlassGeo, canopyGlassMat);
  canopyGlassMesh.receiveShadow = true;
  bodyGroup.add(canopyGlassMesh);

  // =========================================================================
  // 3. OVAL-ARCHED GOLD PASSENGER CABIN, BUCKET SEATS & REAR FENDERS
  // =========================================================================
  [-1, 1].forEach((side) => {
    const sx = side * 0.46;
    addTubeCurve(bodyGroup, [
      [sx, 0.22, -0.22],
      [sx, 0.78, -0.14],
      [sx, 1.32, -0.22],
      [sx, 1.34, -0.76],
      [sx, 1.24, -1.12],
      [sx, 0.56, -1.12],
      [sx, 0.22, -0.78],
      [sx, 0.16, -0.36],
      [sx, 0.22, -0.22],
    ], 0.036, goldAccentMat, 32);

    // Lower green & gold side body skirts
    addMesh(bodyGroup, new THREE.BoxGeometry(0.12, 0.26, 0.62), emeraldGreenMat, [side * 0.44, 0.06, -0.44]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.13, 0.08, 0.58), goldAccentMat, [side * 0.44, 0.14, -0.44]);

    // Rear wheel arch fenders
    const rFenderGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 20, 1, true, -0.2, Math.PI * 0.85);
    rFenderGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, rFenderGeo, emeraldGreenMat, [side * 0.48, 0.02, -0.86]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.14, 0.08, 0.04), taillightMat, [side * 0.42, 0.34, -1.18]);

    // Diagonal black roll-cage struts inside rear cabin
    addStrut(bodyGroup, [side * 0.38, 0.34, -0.58], [side * 0.38, 1.26, -0.96], 0.018, trimBlackMat);
    addStrut(bodyGroup, [side * 0.38, 1.32, -0.58], [side * 0.38, 0.34, -0.98], 0.018, trimBlackMat);
  });

  // Rear passenger tub & deck
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.22, 0.94), trimBlackMat, [0, 0.12, -0.68]);

  // Multi-row black contoured bucket seats (Driver + Rear Passenger Row)
  createBucketSeat(bodyGroup, [0, 0.4, 0.02], [1.05, 1.0, 1.0]);
  createBucketSeat(bodyGroup, [-0.22, 0.42, -0.58], [0.95, 1.0, 0.95]);
  createBucketSeat(bodyGroup, [0.22, 0.42, -0.58], [0.95, 1.0, 0.95]);

  // =========================================================================
  // 4. FRONT INVERTED FORKS, GREEN FENDER & HANDLEBARS
  // =========================================================================
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.52, 0.66);
  bodyGroup.add(forkPivot);

  [-0.095, 0.095].forEach((fx) => {
    addStrut(forkPivot, [fx, 0.08, -0.02], [fx, -0.52, 0.22], 0.022, chromeMat);
    addStrut(forkPivot, [fx, 0.08, -0.02], [fx, -0.18, 0.08], 0.028, trimBlackMat);
  });

  // Sculpted green front fender hugging top of tire
  const frontFenderGeo = new THREE.CylinderGeometry(0.262, 0.262, 0.16, 20, 1, true, -0.25, Math.PI * 0.72);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, emeraldGreenMat, [0, -0.52, 0.22]);

  // Touring handlebars tucked behind batwing fairing
  addStrut(forkPivot, [-0.26, 0.14, -0.16], [0.26, 0.14, -0.16], 0.014, chromeMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.12, 10), trimBlackMat, [-0.28, 0.14, -0.18], [0, 0, Math.PI / 2]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.02, 0.02, 0.12, 10), trimBlackMat, [0.28, 0.14, -0.18], [0, 0, Math.PI / 2]);

  // =========================================================================
  // 5. WHEELS (3 GOLD 10-SPOKE ALLOY WHEELS)
  // =========================================================================
  const frontWheel = createGoldAlloyWheel(0.24, 0.135, true);
  frontWheel.position.set(0, -0.52, 0.22);
  forkPivot.add(frontWheel);

  const rearLeftWheel = createGoldAlloyWheel(0.24, 0.145, false);
  rearLeftWheel.position.set(-0.48, 0.0, -0.86);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createGoldAlloyWheel(0.24, 0.145, false);
  rearRightWheel.position.set(0.48, 0.0, -0.86);
  bodyGroup.add(rearRightWheel);

  // --- GROUND CLEANLY AT y = 0 VIA THREE.Box3 ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) {
    root.position.y -= bbox.min.y;
  }

  // --- RIG & PROCEDURAL ANIMATION ---
  const parts = {
    bodyGroup,
    fairingGroup,
    forkPivot,
    frontWheel,
    rearLeftWheel,
    rearRightWheel,
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;
  const wheels = [frontWheel, rearLeftWheel, rearRightWheel];

  const updateAnimation = (elapsed, _dt) => {
    const spin = elapsed * 7.5;
    for (const w of wheels) {
      w.rotation.x = spin;
    }

    forkPivot.rotation.y = Math.sin(elapsed * 1.4) * 0.12;

    const bounce = Math.sin(elapsed * 8.0) * 0.005 + Math.cos(elapsed * 3.4) * 0.003;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.011;
    bodyGroup.rotation.x = Math.cos(elapsed * 4.0) * 0.006;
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