export const ASSET_META = {
  id: 'enclosed_white_etrike',
  label: 'Pearl White Cabin E-Trike',
  category: 'vehicle',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- Materials ---
  const pearlWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f5f7,
    roughness: 0.22,
    metalness: 0.12,
  });
  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.65,
    metalness: 0.1,
  });
  const fenderMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.45,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const matteDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1f2228,
    roughness: 0.85,
    metalness: 0.05,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce2e8,
    roughness: 0.18,
    metalness: 0.9,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xb0b8c2,
    roughness: 0.3,
    metalness: 0.7,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x181a1d,
    roughness: 0.9,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1a2630,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff8e6,
    emissiveIntensity: 0.85,
    roughness: 0.1,
    metalness: 0.2,
  });
  const headlightHousingMat = new THREE.MeshStandardMaterial({
    color: 0x20232a,
    roughness: 0.25,
    metalness: 0.6,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xd92626,
    emissive: 0x8a0e0e,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x2b2e35,
    roughness: 0.8,
    metalness: 0.05,
  });

  // --- Helpers ---
  function addPart(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addStrut(parent, p1, p2, radius, mat) {
    const v1 = new THREE.Vector3(...p1);
    const v2 = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(v2, v1);
    const len = dir.length();
    if (len < 1e-4) return null;
    const geo = new THREE.CylinderGeometry(radius, radius, len, 10);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function createWheel(radius, width, isFront = false) {
    const wheelGroup = new THREE.Group();
    const tireGeo = new THREE.TorusGeometry(radius - width * 0.28, width * 0.34, 16, 28);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wheelGroup.add(tire);

    const rimRadius = radius - width * 0.45;
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(rimRadius * 0.28, rimRadius * 0.28, width * 0.55, 16),
      trimBlackMat
    );
    hub.rotation.z = Math.PI / 2;
    wheelGroup.add(hub);

    const rimOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.38, 24, 1, true),
      chromeMat
    );
    rimOuter.rotation.z = Math.PI / 2;
    wheelGroup.add(rimOuter);

    const spokeCount = isFront ? 6 : 8;
    for (let i = 0; i < spokeCount; i++) {
      const angle = (i / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.14, rimRadius * 0.92, 0.018),
        silverMat
      );
      spoke.position.set(0, Math.cos(angle) * rimRadius * 0.48, Math.sin(angle) * rimRadius * 0.48);
      spoke.rotation.x = angle;
      wheelGroup.add(spoke);
    }

    if (isFront) {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(rimRadius * 0.56, rimRadius * 0.56, 0.01, 20),
        silverMat
      );
      disc.rotation.z = Math.PI / 2;
      disc.position.x = width * 0.32;
      wheelGroup.add(disc);
    }
    return wheelGroup;
  }

  // Smooth sculpted aerodynamic nose & bumper shell (single seamless mesh)
  function createSculptedNoseGeometry() {
    const uSegs = 28;
    const vSegs = 20;
    const positions = [];
    const indices = [];

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      for (let i = 0; i <= uSegs; i++) {
        const u = (i / uSegs) * 2 - 1;
        const u2 = u * u;

        let x, y, z;

        if (v <= 0.58) {
          const t = v / 0.58;
          const ease = t * t * (3 - 2 * t);

          const halfW = THREE.MathUtils.lerp(0.51, 0.38, ease);
          x = u * halfW;

          const cowlY = 0.90 - 0.03 * u2;
          const noseY = 0.58 - 0.02 * u2;
          y = THREE.MathUtils.lerp(cowlY, noseY, t) + 0.025 * Math.sin(t * Math.PI) * (1 - u2);

          const cowlZ = 0.47 - 0.05 * u2;
          const noseZ = 1.09 - 0.25 * u2;
          z = THREE.MathUtils.lerp(cowlZ, noseZ, Math.pow(t, 0.92));
        } else {
          const t = (v - 0.58) / 0.42;
          const ease = Math.sin(t * Math.PI * 0.5);
          const arch = Math.exp(-Math.pow(u / 0.36, 4));

          const topHalfW = 0.38;
          const botHalfW = 0.50;
          x = u * THREE.MathUtils.lerp(topHalfW, botHalfW, ease);

          const topY = 0.58 - 0.02 * u2;
          const botY = 0.22 + 0.30 * arch;
          y = THREE.MathUtils.lerp(topY, botY, t);

          const topZ = 1.09 - 0.25 * u2;
          const botZ = 0.50 + 0.34 * (1 - u2) + 0.10 * arch;
          z = THREE.MathUtils.lerp(topZ, botZ, Math.pow(t, 1.15));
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
        indices.push(a, b, c);
        indices.push(a, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // --- Groups ---
  const chassisGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const frontPivot = new THREE.Group();
  const rearWheelsGroup = new THREE.Group();

  root.add(chassisGroup);
  chassisGroup.add(bodyGroup);
  chassisGroup.add(frontPivot);
  chassisGroup.add(rearWheelsGroup);

  // ==========================================
  // 1. CHASSIS & FLOORPAN
  // ==========================================
  addPart(chassisGroup, new THREE.BoxGeometry(0.92, 0.07, 1.55), matteDarkMat, [0, 0.21, -0.22]);
  addPart(chassisGroup, new THREE.BoxGeometry(0.96, 0.04, 0.14), matteDarkMat, [0, 0.26, -0.78]);

  // ==========================================
  // 2. SCULPTED FRONT NOSE & WHEEL WELL
  // ==========================================
  const noseGeo = createSculptedNoseGeometry();
  const noseMesh = new THREE.Mesh(noseGeo, pearlWhiteMat);
  noseMesh.castShadow = true;
  noseMesh.receiveShadow = true;
  bodyGroup.add(noseMesh);

  // Recessed dark bulkhead wall behind the front wheel
  addPart(bodyGroup, new THREE.BoxGeometry(0.42, 0.42, 0.04), matteDarkMat, [0, 0.44, 0.54]);

  // Hood shutline crease right above the nose brow
  const shutlinePts = [];
  for (let i = -8; i <= 8; i++) {
    const u = i / 8;
    const x = u * 0.36;
    const z = 0.99 - 0.20 * u * u;
    const y = 0.635 - 0.015 * u * u;
    shutlinePts.push(new THREE.Vector3(x, y, z));
  }
  const shutlineGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shutlinePts), 16, 0.004, 6, false);
  bodyGroup.add(new THREE.Mesh(shutlineGeo, matteDarkMat));

  // Swept-back almond headlights sitting FLUSH on the outer hood shoulders
  [-1, 1].forEach((side) => {
    const hlGroup = new THREE.Group();
    hlGroup.position.set(side * 0.32, 0.755, 0.77);
    hlGroup.rotation.set(0.42, side * 0.34, -side * 0.20);

    addPart(hlGroup, new THREE.SphereGeometry(0.088, 18, 14), headlightHousingMat, [0, 0, 0], [0, 0, 0], [0.78, 0.42, 1.55]);
    addPart(hlGroup, new THREE.SphereGeometry(0.072, 16, 12), headlightMat, [0, 0.012, 0.015], [0, 0, 0], [0.68, 0.35, 1.38]);
    bodyGroup.add(hlGroup);
  });

  // Recessed dark teardrop air intake vents on lower curved cheeks
  [-1, 1].forEach((side) => {
    const vent = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 14, 12),
      matteDarkMat
    );
    vent.position.set(side * 0.34, 0.37, 0.75);
    vent.rotation.set(0.18, side * 0.52, -side * 0.28);
    vent.scale.set(0.32, 0.65, 1.45);
    bodyGroup.add(vent);
  });

  // ==========================================
  // 3. CABIN BODY, DOORS & WINDOWS
  // ==========================================
  [-1, 1].forEach((side) => {
    const xPos = side * 0.49;
    addPart(bodyGroup, new THREE.BoxGeometry(0.07, 0.68, 1.24), pearlWhiteMat, [xPos, 0.56, -0.14]);
    addPart(bodyGroup, new THREE.BoxGeometry(0.06, 0.64, 0.16), pearlWhiteMat, [side * 0.48, 0.55, 0.48], [0, side * 0.12, 0]);
    addPart(bodyGroup, new THREE.BoxGeometry(0.10, 0.38, 0.56), pearlWhiteMat, [side * 0.50, 0.42, -0.78]);
    addPart(bodyGroup, new THREE.CylinderGeometry(0.24, 0.24, 0.11, 18, 1, false, 0, Math.PI), matteDarkMat, [side * 0.51, 0.27, -0.78], [0, 0, Math.PI / 2]);

    addStrut(bodyGroup, [xPos, 0.90, 0.46], [xPos, 1.48, 0.18], 0.026, pearlWhiteMat);
    addPart(bodyGroup, new THREE.BoxGeometry(0.055, 0.62, 0.06), pearlWhiteMat, [xPos, 1.20, -0.16]);
    addPart(bodyGroup, new THREE.BoxGeometry(0.06, 0.62, 0.12), pearlWhiteMat, [xPos, 1.20, -0.82], [-0.08, 0, 0]);
    addPart(bodyGroup, new THREE.BoxGeometry(0.06, 0.07, 1.06), pearlWhiteMat, [xPos, 1.50, -0.34]);

    addPart(bodyGroup, new THREE.BoxGeometry(0.015, 0.50, 0.46), glassMat, [xPos, 1.19, 0.12]);
    addPart(bodyGroup, new THREE.BoxGeometry(0.015, 0.50, 0.48), glassMat, [xPos, 1.19, -0.48]);

    addPart(bodyGroup, new THREE.BoxGeometry(0.025, 0.024, 0.10), chromeMat, [side * 0.535, 0.84, -0.06]);
    addPart(bodyGroup, new THREE.BoxGeometry(0.025, 0.024, 0.10), chromeMat, [side * 0.535, 0.84, -0.68]);

    addStrut(bodyGroup, [side * 0.50, 0.98, 0.40], [side * 0.60, 1.05, 0.44], 0.012, trimBlackMat);
    addPart(bodyGroup, new THREE.BoxGeometry(0.05, 0.11, 0.08), pearlWhiteMat, [side * 0.62, 1.06, 0.44], [0, -side * 0.25, 0]);
  });

  // ==========================================
  // 4. WINDSHIELD, ROOF & REAR HATCH
  // ==========================================
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 1.20, 0.34);
  wsGroup.rotation.x = -0.44;
  addPart(wsGroup, new THREE.BoxGeometry(0.94, 0.62, 0.02), glassMat, [0, 0, 0]);
  addPart(wsGroup, new THREE.BoxGeometry(0.98, 0.04, 0.03), trimBlackMat, [0, 0.31, 0]);
  addPart(wsGroup, new THREE.BoxGeometry(0.98, 0.04, 0.03), trimBlackMat, [0, -0.31, 0]);
  addPart(wsGroup, new THREE.BoxGeometry(0.04, 0.64, 0.03), trimBlackMat, [-0.47, 0, 0]);
  addPart(wsGroup, new THREE.BoxGeometry(0.04, 0.64, 0.03), trimBlackMat, [0.47, 0, 0]);
  addPart(wsGroup, new THREE.BoxGeometry(0.38, 0.018, 0.02), trimBlackMat, [0.05, -0.24, 0.02], [0, 0, 0.12]);
  bodyGroup.add(wsGroup);

  addPart(bodyGroup, new THREE.BoxGeometry(0.98, 0.06, 1.12), pearlWhiteMat, [0, 1.52, -0.34]);
  addPart(bodyGroup, new THREE.BoxGeometry(0.92, 0.04, 0.16), pearlWhiteMat, [0, 1.50, 0.14], [0.22, 0, 0]);
  [-1, 1].forEach((side) => {
    addPart(bodyGroup, new THREE.BoxGeometry(0.035, 0.04, 0.94), silverMat, [side * 0.42, 1.57, -0.34]);
  });

  addPart(bodyGroup, new THREE.BoxGeometry(0.98, 0.68, 0.08), pearlWhiteMat, [0, 0.56, -0.96]);
  addPart(bodyGroup, new THREE.BoxGeometry(0.92, 0.54, 0.06), glassMat, [0, 1.18, -0.88], [0.12, 0, 0]);
  addPart(bodyGroup, new THREE.BoxGeometry(0.98, 0.08, 0.08), pearlWhiteMat, [0, 1.48, -0.88]);
  addPart(bodyGroup, new THREE.BoxGeometry(1.00, 0.14, 0.12), pearlWhiteMat, [0, 0.25, -0.98]);
  [-1, 1].forEach((side) => {
    addPart(bodyGroup, new THREE.BoxGeometry(0.16, 0.08, 0.04), tailLightMat, [side * 0.38, 0.68, -1.00]);
  });

  // ==========================================
  // 5. INTERIOR (STEERING WHEEL, DASH & SEATS)
  // ==========================================
  addPart(bodyGroup, new THREE.BoxGeometry(0.84, 0.18, 0.24), matteDarkMat, [0, 0.74, 0.34]);
  const steeringCol = new THREE.Group();
  steeringCol.position.set(0, 0.78, 0.24);
  steeringCol.rotation.x = 0.55;
  addPart(steeringCol, new THREE.CylinderGeometry(0.022, 0.025, 0.22, 10), trimBlackMat, [0, 0, 0]);
  addPart(steeringCol, new THREE.TorusGeometry(0.13, 0.018, 10, 22), trimBlackMat, [0, 0.12, 0], [Math.PI / 2, 0, 0]);
  addPart(steeringCol, new THREE.BoxGeometry(0.24, 0.02, 0.025), trimBlackMat, [0, 0.12, 0]);
  bodyGroup.add(steeringCol);

  addPart(bodyGroup, new THREE.BoxGeometry(0.42, 0.10, 0.40), seatMat, [0, 0.42, 0.0]);
  addPart(bodyGroup, new THREE.BoxGeometry(0.40, 0.44, 0.09), seatMat, [0, 0.66, -0.17], [-0.15, 0, 0]);
  addPart(bodyGroup, new THREE.BoxGeometry(0.76, 0.11, 0.40), seatMat, [0, 0.42, -0.58]);
  addPart(bodyGroup, new THREE.BoxGeometry(0.74, 0.44, 0.09), seatMat, [0, 0.66, -0.76], [-0.14, 0, 0]);

  // ==========================================
  // 6. FRONT WHEEL & FORK (FORWARD AT Z = 0.84)
  // ==========================================
  frontPivot.position.set(0, 0.0, 0.84);
  const frontWheel = createWheel(0.215, 0.11, true);
  frontWheel.position.set(0, 0.215, 0);
  frontPivot.add(frontWheel);

  // Twin telescopic fork legs angled back toward the steering stem
  [-1, 1].forEach((side) => {
    addStrut(frontPivot, [side * 0.085, 0.215, 0], [side * 0.085, 0.56, -0.10], 0.019, trimBlackMat);
    addStrut(frontPivot, [side * 0.085, 0.34, -0.036], [side * 0.085, 0.52, -0.09], 0.023, silverMat);
  });
  addPart(frontPivot, new THREE.BoxGeometry(0.21, 0.035, 0.06), trimBlackMat, [0, 0.48, -0.075]);

  // Open-ended curved black front mudguard (tapalodo) centered on TOP (+Y) of the tire
  addPart(
    frontPivot,
    new THREE.CylinderGeometry(0.238, 0.238, 0.125, 18, 1, true, Math.PI / 2 - 0.65, 1.30),
    fenderMat,
    [0, 0.215, 0.0],
    [0, 0, Math.PI / 2]
  );

  // ==========================================
  // 7. REAR WHEELS
  // ==========================================
  const rearWheelL = createWheel(0.215, 0.115, false);
  rearWheelL.position.set(-0.48, 0.215, -0.78);
  rearWheelsGroup.add(rearWheelL);

  const rearWheelR = createWheel(0.215, 0.115, false);
  rearWheelR.position.set(0.48, 0.215, -0.78);
  rearWheelsGroup.add(rearWheelR);

  // --- Grounding ---
  const bbox = new THREE.Box3().setFromObject(root);
  root.position.y -= bbox.min.y;
  const baseRootY = root.position.y;

  // --- Rig & Animation ---
  const wheels = [frontWheel, rearWheelL, rearWheelR];
  root.userData.parts = {
    body: bodyGroup,
    frontPivot,
    frontWheel,
    rearWheelL,
    rearWheelR,
    steeringWheel: steeringCol,
  };

  function updateAnimation(time = 0, speed = 1) {
    const t = time * speed;
    for (const w of wheels) {
      w.rotation.x = t * 4.5;
    }
    const steer = Math.sin(t * 1.4) * 0.14;
    frontPivot.rotation.y = steer;
    steeringCol.rotation.z = -steer * 2.2;

    bodyGroup.position.y = Math.sin(t * 9.0) * 0.005;
    bodyGroup.rotation.z = Math.sin(t * 4.5) * 0.006;
    root.position.y = baseRootY;
  }

  root.userData.update = updateAnimation;
  root.onBeforeRender = () => {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
    updateAnimation(now, 1);
  };

  return root;
}