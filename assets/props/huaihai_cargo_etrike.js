export const ASSET_META = {
  id: 'huaihai_cargo_etrike',
  label: 'Crimson Cargo E-Trike',
  category: 'vehicle',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- MATERIALS ---
  const crimsonRedMat = new THREE.MeshStandardMaterial({
    color: 0x9e1116,
    roughness: 0.3,
    metalness: 0.22,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const canvasBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181b20,
    roughness: 0.82,
    metalness: 0.05,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x15181d,
    roughness: 0.56,
    metalness: 0.24,
    flatShading: true,
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1c2026,
    roughness: 0.68,
    metalness: 0.06,
    flatShading: true,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const steelRimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.26,
    metalness: 0.78,
    flatShading: true,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x131619,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.06,
    transparent: true,
    opacity: 0.32,
    transmission: 0.18,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.68,
    roughness: 0.12,
    metalness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.1,
  });

  const amberLightMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.62,
    roughness: 0.25,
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

  function createCurvedSheetGeometry(profilePts, halfWidthFn, uSegs = 14, inset = 0) {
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
        const crown = (1 - u * u) * 0.035;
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

  function createKnobbyUtilityWheel(radius = 0.22, width = 0.125) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.24;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 28);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    // Knobby tread lugs around circumference
    const lugCount = 18;
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const r = radius - 0.008;
      addMesh(
        wheel,
        new THREE.BoxGeometry(width * 0.88, 0.022, 0.036),
        tireMat,
        [0, Math.cos(a) * r, Math.sin(a) * r],
        [a, 0, 0]
      );
    }

    // Deep-dish steel rim & hub
    const rimRadius = radius - tireTube * 1.92;
    const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.72, 18);
    rimGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, rimGeo, steelRimMat);

    const hubGeo = new THREE.CylinderGeometry(rimRadius * 0.45, rimRadius * 0.45, width * 0.94, 14);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, chromeMat);

    const capGeo = new THREE.CylinderGeometry(rimRadius * 0.2, rimRadius * 0.2, width * 1.05, 10);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, capGeo, trimBlackMat);

    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; X = 0 CENTER) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.25, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. CHASSIS, FLOORBOARD, LOUVERED BATTERY BOX & FRONT LEG FAIRING
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(0.72, 0.055, 0.88), crimsonRedMat, [0, -0.02, 0.26]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.04, 1.55), trimBlackMat, [0, -0.05, -0.08]);

  // Under-seat battery/controller compartment with side louvers & shifter lever
  addMesh(bodyGroup, new THREE.BoxGeometry(0.62, 0.24, 0.44), crimsonRedMat, [0, 0.12, 0.04]);
  [-0.315, 0.315].forEach((lx) => {
    [-0.08, 0.0, 0.08].forEach((lz) => {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.015, 0.12, 0.03), trimBlackMat, [lx, 0.12, 0.04 + lz]);
    });
  });
  addStrut(bodyGroup, [-0.28, 0.02, 0.24], [-0.34, 0.18, 0.28], 0.01, chromeMat);
  addMesh(bodyGroup, new THREE.SphereGeometry(0.022, 8, 8), crimsonRedMat, [-0.34, 0.19, 0.28]);

  // Center front leg-shield fairing & black tubular crash bars
  addMesh(bodyGroup, new THREE.BoxGeometry(0.28, 0.44, 0.24), crimsonRedMat, [0, 0.22, 0.62], [-0.18, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), crimsonRedMat, [0, 0.23, 0.68], [-0.18, 0, 0], [1, 1, 0.65]);

  [-1, 1].forEach((side) => {
    addTubeCurve(bodyGroup, [
      [side * 0.15, 0.02, 0.66],
      [side * 0.3, 0.08, 0.68],
      [side * 0.3, 0.34, 0.62],
      [side * 0.15, 0.38, 0.56],
    ], 0.016, trimBlackMat, 14);
  });

  // =========================================================================
  // 2. DRIVER BENCH SEAT, BACKREST & ARMRESTS
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.1, 0.36), seatBlackMat, [0, 0.28, 0.04]);
  // Side armrest frames
  [-0.33, 0.33].forEach((ax) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.05, 0.16, 0.32), crimsonRedMat, [ax, 0.34, 0.04]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.05, 0.28), seatBlackMat, [ax, 0.43, 0.04]);
  });

  // Tall rear backrest frame & black vinyl pad
  addTubeCurve(bodyGroup, [
    [-0.36, 0.32, -0.14],
    [-0.36, 0.86, -0.16],
    [0.36, 0.86, -0.16],
    [0.36, 0.32, -0.14],
  ], 0.016, crimsonRedMat, 18);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.24, 0.08), seatBlackMat, [0, 0.6, -0.14]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.32, 0.2, 0.08), seatBlackMat, [0, 0.82, -0.15]);

  // =========================================================================
  // 3. SLATTED RED CARGO BED, TAILGATE & BLACK CANVAS CANOPY
  // =========================================================================
  const bedZ = -0.68;
  // Cargo floor & rear chassis frame
  addMesh(bodyGroup, new THREE.BoxGeometry(0.96, 0.06, 1.06), crimsonRedMat, [0, 0.14, bedZ]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.9, 0.08, 0.96), trimBlackMat, [0, 0.07, bedZ]);

  // Left & Right slatted cargo walls (3 horizontal rails + vertical stakes)
  [-0.46, 0.46].forEach((sx) => {
    [0.24, 0.36, 0.48].forEach((sy) => {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.07, 1.06), crimsonRedMat, [sx, sy, bedZ]);
    });
    [-0.18, -0.52, -0.86, -1.18].forEach((sz) => {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.045, 0.4, 0.045), crimsonRedMat, [sx, 0.34, sz]);
    });
  });

  // Rear slatted tailgate & silver corner toggle latches
  [0.24, 0.36, 0.48].forEach((sy) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.07, 0.04), crimsonRedMat, [0, sy, -1.19]);
  });
  [-0.45, 0.45].forEach((lx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.03, 0.12, 0.04), chromeMat, [lx, 0.38, -1.2]);
  });

  // Rear taillights & heavy rubber mudflaps behind rear wheels
  addMesh(bodyGroup, new THREE.BoxGeometry(0.14, 0.06, 0.03), taillightMat, [-0.34, 0.1, -1.22]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.14, 0.06, 0.03), taillightMat, [0.34, 0.1, -1.22]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.18, 0.02), trimBlackMat, [-0.46, -0.02, -0.88], [0.15, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.18, 0.02), trimBlackMat, [0.46, -0.02, -0.88], [0.15, 0, 0]);

  // Sweeping black tubular A-pillars & curved front windshield
  const wsProfile = [
    [0.56, 0.72],
    [0.78, 0.68],
    [1.02, 0.56],
    [1.24, 0.38],
    [1.36, 0.18],
  ];
  const wsHalfWidth = (v) => THREE.MathUtils.lerp(0.36, 0.33, v);

  [-1, 1].forEach((side) => {
    addTubeCurve(bodyGroup, [
      [side * 0.34, 0.02, 0.58],
      [side * 0.38, 0.44, 0.7],
      ...wsProfile.map(([py, pz], idx) => [side * wsHalfWidth(idx / (wsProfile.length - 1)), py, pz]),
    ], 0.018, trimBlackMat, 22);
  });
  addStrut(bodyGroup, [-0.36, 0.56, 0.72], [0.36, 0.56, 0.72], 0.018, trimBlackMat);
  addStrut(bodyGroup, [-0.33, 1.36, 0.18], [0.33, 1.36, 0.18], 0.018, trimBlackMat);

  // Curved windshield glass
  const wsGlassGeo = createCurvedSheetGeometry(wsProfile, wsHalfWidth, 14, 0.02);
  const wsGlassMesh = new THREE.Mesh(wsGlassGeo, windowGlassMat);
  wsGlassMesh.receiveShadow = true;
  bodyGroup.add(wsGlassMesh);

  // Large rectangular black side mirrors with amber indicator strips
  [-1, 1].forEach((side) => {
    addStrut(bodyGroup, [side * 0.37, 0.78, 0.66], [side * 0.48, 0.82, 0.68], 0.011, trimBlackMat);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.15, 0.045), trimBlackMat, [side * 0.5, 0.84, 0.68], [0, -side * 0.25, 0]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.025, 0.048), amberLightMat, [side * 0.5, 0.88, 0.685], [0, -side * 0.25, 0]);
  });

  // Black canopy support poles from cargo bed rails up to roof
  [-0.45, 0.45].forEach((px) => {
    [-0.22, -0.56, -0.88, -1.18].forEach((pz) => {
      addStrut(bodyGroup, [px, 0.5, pz], [px * 0.94, 1.34, pz], 0.012, trimBlackMat);
    });
  });

  // Black canvas roof canopy (pitched gable + hanging side valances + front visor)
  addMesh(bodyGroup, new THREE.BoxGeometry(0.76, 0.04, 0.38), canvasBlackMat, [0, 1.39, 0.34], [0.16, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.94, 0.05, 1.38), canvasBlackMat, [0, 1.36, -0.52]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.84, 0.06, 1.34), canvasBlackMat, [0, 1.4, -0.52]);
  // Hanging canvas valances along sides & rear
  addMesh(bodyGroup, new THREE.BoxGeometry(0.025, 0.1, 1.38), canvasBlackMat, [-0.46, 1.32, -0.52]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.025, 0.1, 1.38), canvasBlackMat, [0.46, 1.32, -0.52]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.94, 0.1, 0.025), canvasBlackMat, [0, 1.32, -1.2]);

  // =========================================================================
  // 4. FRONT STEERING FORK, RED COIL SPRINGS, CHROME FENDER & HEADLIGHT
  // =========================================================================
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.52, 0.72);
  bodyGroup.add(forkPivot);

  // Lower silver fork sliders & red coil-over spring shocks
  [-0.09, 0.09].forEach((fx) => {
    addStrut(forkPivot, [fx, 0.08, -0.02], [fx, -0.52, 0.24], 0.018, steelRimMat);
    // Stacked red coil rings on upper shock section
    for (let c = 0; c < 6; c++) {
      const t = 0.18 + c * 0.075;
      const cy = THREE.MathUtils.lerp(0.04, -0.52, t);
      const cz = THREE.MathUtils.lerp(-0.01, 0.24, t);
      addMesh(forkPivot, new THREE.TorusGeometry(0.026, 0.007, 6, 12), crimsonRedMat, [fx, cy, cz], [Math.PI / 2 - 0.4, 0, 0]);
    }
  });
  addMesh(forkPivot, new THREE.BoxGeometry(0.22, 0.04, 0.06), trimBlackMat, [0, 0.06, -0.01]);

  // Chrome front fender & rear rubber mudflap
  const frontFenderGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.15, 18, 1, true, -0.25, Math.PI * 0.75);
  frontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, frontFenderGeo, chromeMat, [0, -0.52, 0.24]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.14, 0.16, 0.02), trimBlackMat, [0, -0.58, 0.02], [0.22, 0, 0]);

  // Shield-shaped chrome headlight, amber turn signals & twin horns
  addMesh(forkPivot, new THREE.CylinderGeometry(0.075, 0.065, 0.06, 16), chromeMat, [0, -0.02, 0.08], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.062, 0.062, 0.02, 16), headlightMat, [0, -0.02, 0.108], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.SphereGeometry(0.026, 10, 8), amberLightMat, [-0.11, -0.04, 0.07], [0, 0, 0], [1.2, 0.85, 0.85]);
  addMesh(forkPivot, new THREE.SphereGeometry(0.026, 10, 8), amberLightMat, [0.11, -0.04, 0.07], [0, 0, 0], [1.2, 0.85, 0.85]);

  // Twin round horns below headlight
  addMesh(forkPivot, new THREE.CylinderGeometry(0.03, 0.03, 0.025, 12), trimBlackMat, [-0.045, -0.11, 0.07], [Math.PI / 2, 0, 0]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.03, 0.03, 0.025, 12), trimBlackMat, [0.045, -0.11, 0.07], [Math.PI / 2, 0, 0]);

  // Wide black tubular handlebars + grips + dash gauge
  addStrut(forkPivot, [-0.14, 0.1, -0.04], [0.14, 0.1, -0.04], 0.013, trimBlackMat);
  addStrut(forkPivot, [-0.14, 0.1, -0.04], [-0.32, 0.07, -0.14], 0.014, trimBlackMat);
  addStrut(forkPivot, [0.14, 0.1, -0.04], [0.32, 0.07, -0.14], 0.014, trimBlackMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.11, 0.045, 0.06), trimBlackMat, [0, 0.09, 0.01], [-0.4, 0, 0]);

  // =========================================================================
  // 5. WHEELS (3 KNOBBY UTILITY WHEELS)
  // =========================================================================
  const frontWheel = createKnobbyUtilityWheel(0.22, 0.125);
  frontWheel.position.set(0, -0.52, 0.24);
  forkPivot.add(frontWheel);

  const rearLeftWheel = createKnobbyUtilityWheel(0.22, 0.13);
  rearLeftWheel.position.set(-0.46, 0.0, -0.58);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createKnobbyUtilityWheel(0.22, 0.13);
  rearRightWheel.position.set(0.46, 0.0, -0.58);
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
    forkPivot,
    frontWheel,
    rearLeftWheel,
    rearRightWheel,
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;
  const wheels = [frontWheel, rearLeftWheel, rearRightWheel];

  const updateAnimation = (elapsed, _dt) => {
    const spin = elapsed * 6.5;
    for (const w of wheels) {
      w.rotation.x = spin;
    }

    forkPivot.rotation.y = Math.sin(elapsed * 1.4) * 0.12;

    const bounce = Math.sin(elapsed * 7.5) * 0.005 + Math.cos(elapsed * 3.2) * 0.003;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 2.0) * 0.012;
    bodyGroup.rotation.x = Math.cos(elapsed * 3.8) * 0.007;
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