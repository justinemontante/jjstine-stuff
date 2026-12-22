export const ASSET_META = {
  id: 'modern_red_tricycle',
  label: 'Modern Red Streamlined Tricycle',
  category: 'vehicle',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- MATERIALS ---
  const candyRedMat = new THREE.MeshStandardMaterial({
    color: 0xd91616,
    roughness: 0.22,
    metalness: 0.16,
    side: THREE.DoubleSide,
  });

  const satinSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd6dce2,
    roughness: 0.32,
    metalness: 0.55,
    side: THREE.DoubleSide,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.58,
    metalness: 0.22,
  });

  const seatBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.72,
    metalness: 0.06,
  });

  const engineMat = new THREE.MeshStandardMaterial({
    color: 0x2a2e35,
    roughness: 0.45,
    metalness: 0.65,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6ecf2,
    roughness: 0.14,
    metalness: 0.92,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.88,
    metalness: 0.05,
  });

  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.06,
    transparent: true,
    opacity: 0.34,
    transmission: 0.18,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.75,
    roughness: 0.12,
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

  function addTubeCurve(parent, pts, radius, mat, tubularSegments = 20) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return addMesh(parent, new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false), mat);
  }

  function createRayosWheel(radius = 0.24, width = 0.085, spokeCount = 24, hasRedCap = false) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.165;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 14, 30);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.98;
    const rimGeo = new THREE.TorusGeometry(rimRadius, radius * 0.055, 10, 30);
    rimGeo.rotateY(Math.PI / 2);
    addMesh(wheel, rimGeo, chromeMat, [0, 0, 0], [0, 0, 0], [0.95, 1, 1]);

    const hubRadius = radius * 0.21;
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * 0.92, 16);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, satinSilverMat);

    if (hasRedCap) {
      const capGeo = new THREE.CylinderGeometry(hubRadius * 0.74, hubRadius * 0.74, width * 1.05, 16);
      capGeo.rotateZ(Math.PI / 2);
      addMesh(wheel, capGeo, candyRedMat);
    }

    const spokeGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 1, 5);
    for (let i = 0; i < spokeCount; i++) {
      const baseAngle = (i / spokeCount) * Math.PI * 2;
      const side = i % 2 === 0 ? 1 : -1;
      const start = new THREE.Vector3(
        side * width * 0.26,
        Math.cos(baseAngle) * hubRadius * 0.85,
        Math.sin(baseAngle) * hubRadius * 0.85
      );
      const rimAngle = baseAngle + (i % 4 < 2 ? 0.52 : -0.52);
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

  // Parametric curved windshield/canopy shell helper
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
        const crown = (1 - u * u) * 0.045;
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

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; MOTORCYCLE ON +X, SIDECAR ON -X) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.24, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. SIDECAR CHASSIS, STREAMLINED RED BODY & SILVER FRONT BUMPER (X = -0.34)
  // =========================================================================
  const sidecarGroup = new THREE.Group();
  sidecarGroup.position.set(-0.34, 0, 0);
  bodyGroup.add(sidecarGroup);

  // Floorpan & tub base
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.68, 0.06, 1.38), candyRedMat, [0, -0.02, -0.02]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.62, 0.04, 1.24), darkTrimMat, [0, -0.055, -0.04]);

  // Sculpted lower nose shell
  addMesh(sidecarGroup, new THREE.SphereGeometry(0.36, 20, 14), candyRedMat, [0, 0.16, 0.62], [0.15, 0, 0], [0.92, 0.55, 1.32]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.62, 0.24, 0.44), candyRedMat, [0, 0.12, 0.48]);

  // Silver wraparound front bumper with recessed horizontal accent
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.35, 0.37, 0.11, 20, 1, false, -Math.PI * 0.5, Math.PI), satinSilverMat, [0, 0.03, 0.72], [0, 0, 0], [0.96, 1, 1.08]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.36, 0.36, 0.024, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9), darkTrimMat, [0, 0.03, 0.735], [0, 0, 0], [0.97, 1, 1.09]);

  // Dual swept-back almond headlights on nose flanks
  [-1, 1].forEach((side) => {
    const hlGroup = new THREE.Group();
    hlGroup.position.set(side * 0.21, 0.2, 0.84);
    hlGroup.rotation.set(0.35, side * 0.38, -side * 0.22);
    addMesh(hlGroup, new THREE.SphereGeometry(0.09, 16, 12), satinSilverMat, [0, 0, 0], [0, 0, 0], [0.75, 0.36, 1.45]);
    addMesh(hlGroup, new THREE.SphereGeometry(0.075, 14, 10), headlightMat, [0, 0.01, 0.015], [0, 0, 0], [0.65, 0.3, 1.3]);
    sidecarGroup.add(hlGroup);
  });

  // Left (inner, +X) sidecar wall & rear passenger tub
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.06, 0.48, 1.15), candyRedMat, [0.31, 0.22, -0.08]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.68, 0.36, 0.56), candyRedMat, [0, 0.18, -0.48]);
  addMesh(sidecarGroup, new THREE.SphereGeometry(0.34, 18, 12), candyRedMat, [0, 0.18, -0.66], [0, 0, 0], [1.0, 0.56, 0.75]);

  // Sidecar outer (-X) entry arch, sill & swooping silver trim
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.07, 0.14, 0.58), candyRedMat, [-0.31, 0.04, 0.12]);
  addTubeCurve(sidecarGroup, [
    [-0.33, 0.06, 0.38],
    [-0.33, 0.48, 0.22],
    [-0.33, 0.62, -0.05],
    [-0.33, 0.38, -0.26],
    [-0.33, 0.08, -0.28],
  ], 0.022, candyRedMat, 20);
  addTubeCurve(sidecarGroup, [
    [-0.345, 0.36, -0.26],
    [-0.355, 0.52, -0.34],
    [-0.355, 0.48, -0.58],
    [-0.345, 0.38, -0.74],
  ], 0.018, satinSilverMat, 16);

  // Sidecar rear wheel arch flare & mudflap
  const scFenderGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.14, 20, 1, true, -0.2, Math.PI * 0.85);
  scFenderGeo.rotateZ(Math.PI / 2);
  addMesh(sidecarGroup, scFenderGeo, candyRedMat, [-0.41, 0.0, -0.46]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.11, 0.12, 0.02), darkTrimMat, [-0.41, -0.06, -0.72], [0.25, 0, 0]);

  // Sidecar rear taillight cluster & silver bezel
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.58, 0.09, 0.08), satinSilverMat, [-0.04, 0.38, -0.74]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.16, 0.07, 0.06), taillightMat, [-0.26, 0.38, -0.76], [0, -0.2, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.08, 0.065, 0.05), amberLightMat, [-0.34, 0.38, -0.72], [0, -0.45, 0]);

  // Ergonomic contoured black passenger bucket seat
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.5, 0.09, 0.42), seatBlackMat, [0, 0.16, -0.18]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.5, 0.44, 0.11), seatBlackMat, [0, 0.4, -0.39], [-0.14, 0, 0]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.09, 0.26, 0.36), seatBlackMat, [-0.22, 0.28, -0.22]);
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.09, 0.26, 0.36), seatBlackMat, [0.22, 0.28, -0.22]);

  // =========================================================================
  // 2. SIDECAR SWEEPING WINDSHIELD, ROOF SPOILER & REAR WINDOW
  // =========================================================================
  const scProfile = [
    [0.24, 0.78],
    [0.44, 0.68],
    [0.68, 0.52],
    [0.92, 0.32],
    [1.10, 0.08],
    [1.16, -0.18],
    [1.14, -0.48],
    [1.10, -0.72],
  ];
  const scHalfWidth = (v) => {
    if (v < 0.5) return THREE.MathUtils.lerp(0.24, 0.31, v * 2);
    return THREE.MathUtils.lerp(0.31, 0.28, (v - 0.5) * 2);
  };

  // Sweeping side roof rails + rear spoiler lip
  [-1, 1].forEach((side) => {
    const railPts = scProfile.map(([py, pz], idx) => [side * scHalfWidth(idx / (scProfile.length - 1)), py, pz]);
    addTubeCurve(sidecarGroup, railPts, 0.028, candyRedMat, 22);
  });
  // Silver accent trim along outer roof edge & chrome grab handle
  addTubeCurve(sidecarGroup, [
    [-0.31, 0.66, 0.52],
    [-0.32, 0.94, 0.28],
    [-0.32, 1.12, -0.02],
    [-0.31, 1.14, -0.32],
  ], 0.015, satinSilverMat, 16);
  addStrut(sidecarGroup, [-0.33, 0.64, 0.46], [-0.33, 0.8, 0.34], 0.012, satinSilverMat);

  // Rear roof spoiler wing & rear cabin pillars
  addMesh(sidecarGroup, new THREE.BoxGeometry(0.62, 0.07, 0.34), candyRedMat, [0, 1.13, -0.58], [-0.06, 0, 0]);
  addMesh(sidecarGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.62, 12), candyRedMat, [0, 1.11, -0.75], [0, 0, Math.PI / 2]);
  addStrut(sidecarGroup, [-0.28, 0.38, -0.66], [-0.28, 1.1, -0.58], 0.026, candyRedMat);
  addStrut(sidecarGroup, [0.28, 0.38, -0.66], [0.28, 1.1, -0.58], 0.026, candyRedMat);

  // Curved wraparound front windshield glass + dark trim + wiper
  const scGlassGeo = createCurvedSheetGeometry(scProfile.slice(0, 6), (v) => scHalfWidth(v * 0.72), 16, 0.02);
  const scGlassMesh = new THREE.Mesh(scGlassGeo, canopyGlassMat);
  scGlassMesh.receiveShadow = true;
  sidecarGroup.add(scGlassMesh);
  addStrut(sidecarGroup, [0.06, 0.34, 0.75], [-0.06, 0.62, 0.56], 0.008, darkTrimMat);

  // Curved roof panel over rear of sidecar
  const scRoofGeo = createCurvedSheetGeometry(scProfile.slice(5), (v) => scHalfWidth(0.7 + v * 0.3), 12, 0.01);
  addMesh(sidecarGroup, scRoofGeo, candyRedMat);

  // Rear window glass
  const rearGlass = addMesh(sidecarGroup, new THREE.CylinderGeometry(0.27, 0.29, 0.32, 16, 1, true, Math.PI * 0.72, Math.PI * 0.56), canopyGlassMat, [0, 0.74, -0.52]);
  rearGlass.castShadow = false;

  // =========================================================================
  // 3. MOTORCYCLE CHASSIS, TANK, ENGINE, CANOPY & FORK (X = +0.42)
  // =========================================================================
  const motoGroup = new THREE.Group();
  motoGroup.position.set(0.42, 0, 0);
  bodyGroup.add(motoGroup);

  // Cross-chassis mounting struts joining motorcycle and sidecar
  addStrut(bodyGroup, [-0.05, -0.02, 0.36], [0.42, 0.04, 0.32], 0.022, darkTrimMat);
  addStrut(bodyGroup, [-0.05, -0.02, -0.44], [0.42, 0.04, -0.46], 0.022, darkTrimMat);

  // Motorcycle frame, engine block & exhaust
  addStrut(motoGroup, [0, 0.06, -0.54], [0, 0.42, -0.18], 0.022, darkTrimMat);
  addStrut(motoGroup, [0, 0.42, 0.36], [0, 0.06, 0.14], 0.024, darkTrimMat);
  addStrut(motoGroup, [0, 0.06, 0.14], [0, 0.06, -0.54], 0.022, darkTrimMat);
  addMesh(motoGroup, new THREE.BoxGeometry(0.2, 0.22, 0.26), engineMat, [0, 0.18, 0.06]);
  addMesh(motoGroup, new THREE.CylinderGeometry(0.08, 0.08, 0.14, 12), chromeMat, [0, 0.24, 0.16], [0.35, 0, 0]);
  addTubeCurve(motoGroup, [
    [0.08, 0.2, 0.18],
    [0.12, 0.04, 0.06],
    [0.12, 0.02, -0.62],
  ], 0.024, chromeMat, 16);

  // Glossy red teardrop fuel tank & chrome filler cap
  addMesh(motoGroup, new THREE.SphereGeometry(0.16, 16, 12), candyRedMat, [0, 0.46, 0.16], [0.12, 0, 0], [0.85, 0.72, 1.48]);
  addMesh(motoGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.02, 12), satinSilverMat, [0, 0.56, 0.2]);

  // Stepped black motorcycle saddle
  addMesh(motoGroup, new THREE.BoxGeometry(0.22, 0.08, 0.48), seatBlackMat, [0, 0.44, -0.26]);
  addMesh(motoGroup, new THREE.BoxGeometry(0.22, 0.06, 0.24), seatBlackMat, [0, 0.49, -0.44], [-0.15, 0, 0]);

  // Motorcycle sweeping red overhead canopy + clear windshield + chrome rear struts
  const motoCanopyProfile = [
    [0.72, 0.66],
    [0.92, 0.58],
    [1.12, 0.44],
    [1.28, 0.22],
    [1.34, -0.04],
    [1.30, -0.34],
    [1.26, -0.60],
  ];
  const motoHalfWidth = (v) => THREE.MathUtils.lerp(0.24, 0.29, Math.sin(v * Math.PI * 0.65));

  [-1, 1].forEach((side) => {
    const railPts = motoCanopyProfile.map(([py, pz], idx) => [side * motoHalfWidth(idx / (motoCanopyProfile.length - 1)), py, pz]);
    addTubeCurve(motoGroup, railPts, 0.024, candyRedMat, 20);
  });

  // Notched red front canopy cowl above the headlight
  addMesh(motoGroup, new THREE.BoxGeometry(0.46, 0.1, 0.08), candyRedMat, [0, 0.68, 0.66], [-0.28, 0, 0]);
  addMesh(motoGroup, new THREE.BoxGeometry(0.54, 0.05, 0.34), candyRedMat, [0, 1.29, -0.44], [0.06, 0, 0]);

  // Clear curved canopy windshield
  const motoGlassGeo = createCurvedSheetGeometry(motoCanopyProfile.slice(0, 6), (v) => motoHalfWidth(v * 0.8), 14, 0.02);
  const motoGlassMesh = new THREE.Mesh(motoGlassGeo, canopyGlassMat);
  motoGlassMesh.receiveShadow = true;
  motoGroup.add(motoGlassMesh);

  // Chrome rear canopy support struts down to rear frame
  addStrut(motoGroup, [-0.22, 1.26, -0.54], [-0.1, 0.42, -0.48], 0.014, chromeMat);
  addStrut(motoGroup, [0.22, 1.26, -0.54], [0.1, 0.42, -0.48], 0.014, chromeMat);

  // Motorcycle front steering fork, gaiters, square headlight, mirrors & red fender
  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.52, 0.46);
  motoGroup.add(forkPivot);

  [-0.08, 0.08].forEach((fx) => {
    addStrut(forkPivot, [fx, 0.08, -0.02], [fx, -0.52, 0.28], 0.016, chromeMat);
    addStrut(forkPivot, [fx, -0.1, 0.07], [fx, -0.32, 0.18], 0.024, darkTrimMat);
  });
  addMesh(forkPivot, new THREE.BoxGeometry(0.2, 0.04, 0.06), darkTrimMat, [0, 0.06, 0]);

  // Rectangular chrome headlight & amber turn signals
  addMesh(forkPivot, new THREE.BoxGeometry(0.14, 0.09, 0.07), chromeMat, [0, -0.02, 0.1]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.11, 0.065, 0.02), headlightMat, [0, -0.02, 0.135]);
  addMesh(forkPivot, new THREE.SphereGeometry(0.026, 10, 8), amberLightMat, [-0.12, -0.06, 0.09], [0, 0, 0], [1.2, 0.85, 0.85]);
  addMesh(forkPivot, new THREE.SphereGeometry(0.026, 10, 8), amberLightMat, [0.12, -0.06, 0.09], [0, 0, 0], [1.2, 0.85, 0.85]);

  // Chrome handlebars & rectangular mirrors
  addStrut(forkPivot, [-0.24, 0.12, -0.06], [0.24, 0.12, -0.06], 0.012, chromeMat);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), darkTrimMat, [-0.24, 0.12, -0.06], [0, 0, Math.PI / 2]);
  addMesh(forkPivot, new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), darkTrimMat, [0.24, 0.12, -0.06], [0, 0, Math.PI / 2]);
  addStrut(forkPivot, [-0.14, 0.13, -0.05], [-0.22, 0.3, -0.04], 0.006, chromeMat);
  addStrut(forkPivot, [0.14, 0.13, -0.05], [0.22, 0.3, -0.04], 0.006, chromeMat);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.055, 0.02), satinSilverMat, [-0.23, 0.32, -0.04], [0, 0.25, 0]);
  addMesh(forkPivot, new THREE.BoxGeometry(0.08, 0.055, 0.02), satinSilverMat, [0.23, 0.32, -0.04], [0, -0.25, 0]);

  // Red front mudguard with silver top accent stripe
  const motoFrontFenderGeo = new THREE.CylinderGeometry(0.265, 0.265, 0.12, 20, 1, true, -0.28, Math.PI * 0.72);
  motoFrontFenderGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, motoFrontFenderGeo, candyRedMat, [0, -0.52, 0.28]);
  const fenderStripeGeo = new THREE.CylinderGeometry(0.268, 0.268, 0.024, 18, 1, true, -0.25, Math.PI * 0.65);
  fenderStripeGeo.rotateZ(Math.PI / 2);
  addMesh(forkPivot, fenderStripeGeo, satinSilverMat, [0, -0.52, 0.28]);

  // =========================================================================
  // 4. WHEELS (3 WIRE-SPOKE RAYOS WHEELS)
  // =========================================================================
  const motoFrontWheel = createRayosWheel(0.24, 0.085, 24, false);
  motoFrontWheel.position.set(0, -0.52, 0.28);
  forkPivot.add(motoFrontWheel);

  const motoRearWheel = createRayosWheel(0.24, 0.09, 24, false);
  motoRearWheel.position.set(0, 0.0, -0.56);
  motoGroup.add(motoRearWheel);

  const sidecarWheel = createRayosWheel(0.24, 0.085, 24, true);
  sidecarWheel.position.set(-0.41, 0.0, -0.46);
  sidecarGroup.add(sidecarWheel);

  // --- GROUND CLEANLY AT y = 0 VIA THREE.Box3 ---
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(bbox.min.y)) {
    root.position.y -= bbox.min.y;
  }

  // --- RIG & PROCEDURAL ANIMATION ---
  const parts = {
    bodyGroup,
    sidecarGroup,
    motoGroup,
    forkPivot,
    motoFrontWheel,
    motoRearWheel,
    sidecarWheel,
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;
  const wheels = [motoFrontWheel, motoRearWheel, sidecarWheel];

  const updateAnimation = (elapsed, _dt) => {
    const spin = elapsed * 7.5;
    for (const w of wheels) {
      w.rotation.x = spin;
    }

    const steer = Math.sin(elapsed * 1.4) * 0.12;
    forkPivot.rotation.y = steer;

    const bounce = Math.sin(elapsed * 8.0) * 0.005 + Math.cos(elapsed * 3.4) * 0.003;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.01;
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