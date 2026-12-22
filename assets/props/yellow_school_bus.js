export const ASSET_META = {
  id: 'yellow_school_bus',
  label: 'Classic Yellow School Bus',
  category: 'vehicle',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- MATERIALS ---
  const busYellowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181b20,
    roughness: 0.58,
    metalness: 0.22,
  });

  const seatBrownMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f2f,
    roughness: 0.78,
    metalness: 0.05,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2e8,
    roughness: 0.2,
    metalness: 0.86,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x131619,
    roughness: 0.88,
    metalness: 0.05,
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    roughness: 0.08,
    metalness: 0.06,
    transparent: true,
    opacity: 0.42,
    transmission: 0.16,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.72,
    roughness: 0.12,
    metalness: 0.1,
  });

  const amberLightMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.68,
    roughness: 0.2,
    metalness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.72,
    roughness: 0.24,
    metalness: 0.1,
  });

  // Procedural in-memory canvas texture for "SCHOOL BUS" header sign (with safe fallback)
  let signMat = busYellowMat;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = '#181b20';
      ctx.font = 'bold 70px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SCHOOL BUS', 256, 68);
      const tex = new THREE.CanvasTexture(canvas);
      signMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        metalness: 0.1,
      });
    }
  }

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

  function createBusWheel(radius = 0.25, width = 0.13) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.23;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 16, 30);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    // Yellow steel dish rim
    const rimRadius = radius - tireTube * 1.85;
    const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.72, 22);
    rimGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, rimGeo, busYellowMat);

    // Center black hub
    const hubGeo = new THREE.CylinderGeometry(rimRadius * 0.4, rimRadius * 0.4, width * 0.85, 16);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, trimBlackMat);

    // Ring of lug nuts
    const lugCount = 8;
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const r = rimRadius * 0.56;
      addMesh(
        wheel,
        new THREE.CylinderGeometry(0.012, 0.012, width * 0.88, 6),
        trimBlackMat,
        [0, Math.cos(a) * r, Math.sin(a) * r],
        [0, 0, Math.PI / 2]
      );
    }
    return wheel;
  }

  // Smooth sloped hood & front fender brow shell
  function createSlopedHoodGeometry() {
    const uSegs = 24;
    const vSegs = 14;
    const positions = [];
    const indices = [];

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs; // 0 = cowl base (z=1.0), 1 = front grille top (z=1.56)
      for (let i = 0; i <= uSegs; i++) {
        const u = (i / uSegs) * 2 - 1;
        const u2 = u * u;
        const halfW = THREE.MathUtils.lerp(0.53, 0.47, v * 0.8);
        const x = u * halfW;
        const y = THREE.MathUtils.lerp(0.64, 0.43, v) + 0.04 * (1 - u2);
        const z = THREE.MathUtils.lerp(1.0, 1.56, v) - 0.05 * u2;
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

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; X = 0 CENTER) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.25, 0);
  root.add(bodyGroup);

  // =========================================================================
  // 1. CHASSIS, FLOORPAN, BUMPERS & RUB RAILS
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(1.04, 0.14, 2.52), trimBlackMat, [0, 0.02, -0.22]);
  // Wraparound front & rear bumpers
  addMesh(bodyGroup, new THREE.BoxGeometry(1.1, 0.15, 0.16), trimBlackMat, [0, 0.04, 1.56]);
  addMesh(bodyGroup, new THREE.BoxGeometry(1.1, 0.14, 0.12), trimBlackMat, [0, 0.04, -1.48]);

  // =========================================================================
  // 2. MAIN YELLOW CABIN, ROOF CROWN, SIDE WINDOWS & ENTRY DOOR
  // =========================================================================
  // Lower side body panels (left & right) + rear wall
  addMesh(bodyGroup, new THREE.BoxGeometry(1.06, 0.52, 2.42), busYellowMat, [0, 0.34, -0.22]);
  addMesh(bodyGroup, new THREE.BoxGeometry(1.06, 0.62, 0.12), busYellowMat, [0, 0.86, -1.37]);

  // Rounded yellow roof crown
  addMesh(bodyGroup, new THREE.BoxGeometry(1.02, 0.12, 2.42), busYellowMat, [0, 1.18, -0.22]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 2.42, 12), busYellowMat, [-0.46, 1.14, -0.22], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 2.42, 12), busYellowMat, [0.46, 1.14, -0.22], [Math.PI / 2, 0, 0]);

  // Black side rub-rails with silver trim bars along both sides
  [-0.535, 0.535].forEach((sx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.02, 0.08, 2.12), trimBlackMat, [sx, 0.44, -0.36]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.025, 0.02, 2.12), chromeMat, [sx, 0.44, -0.36]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.02, 0.05, 2.12), trimBlackMat, [sx, 0.14, -0.36]);
  });

  // 7 Side passenger windows per side + window pillar frames & horizontal sash bars
  const winCount = 7;
  const winStartZ = 0.46;
  const winSpacing = 0.285;
  [-1, 1].forEach((side) => {
    const wx = side * 0.525;
    // Upper roof header rail & lower sill rail
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.1, 2.42), busYellowMat, [wx, 1.1, -0.22]);

    for (let i = 0; i <= winCount; i++) {
      const pz = winStartZ - i * winSpacing + 0.14;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.045, 0.48, 0.055), busYellowMat, [wx, 0.84, pz]);
    }
    // Front door pillar
    addMesh(bodyGroup, new THREE.BoxGeometry(0.045, 0.48, 0.08), busYellowMat, [wx, 0.84, 0.96]);

    for (let i = 0; i < winCount; i++) {
      const wz = winStartZ - i * winSpacing;
      const glass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.22, 0.42), windowGlassMat, [wx, 0.84, wz], [0, (side * Math.PI) / 2, 0]);
      glass.castShadow = false;
      // Horizontal window sash divider
      addMesh(bodyGroup, new THREE.BoxGeometry(0.02, 0.02, 0.23), trimBlackMat, [wx, 0.84, wz]);
    }
  });

  // Bi-fold passenger entry door on right side (-X, front)
  const doorGlass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.26, 0.72), windowGlassMat, [-0.535, 0.62, 0.78], [0, -Math.PI / 2, 0]);
  doorGlass.castShadow = false;
  addMesh(bodyGroup, new THREE.BoxGeometry(0.02, 0.76, 0.025), trimBlackMat, [-0.538, 0.62, 0.78]);

  // Rear window & taillights
  const rearGlass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.62, 0.36), windowGlassMat, [0, 0.84, -1.435], [0, Math.PI, 0]);
  rearGlass.castShadow = false;
  [-0.36, 0.36].forEach((tx) => {
    addMesh(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14), taillightMat, [tx, 0.34, -1.435], [Math.PI / 2, 0, 0]);
  });

  // Interior rows of brown/charcoal bus seats
  for (let r = 0; r < 5; r++) {
    const sz = 0.35 - r * 0.36;
    [-0.28, 0.28].forEach((sx) => {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.32, 0.08, 0.22), seatBrownMat, [sx, 0.34, sz]);
      addMesh(bodyGroup, new THREE.BoxGeometry(0.32, 0.28, 0.06), seatBrownMat, [sx, 0.48, sz - 0.1]);
    });
  }

  // =========================================================================
  // 3. SPLIT FRONT WINDSHIELD, "SCHOOL BUS" HEADER & SIDE MIRRORS
  // =========================================================================
  // Split front windshield with black frame & center mullion
  addMesh(bodyGroup, new THREE.BoxGeometry(1.02, 0.38, 0.04), trimBlackMat, [0, 0.84, 0.99]);
  const wsLeft = addMesh(bodyGroup, new THREE.PlaneGeometry(0.44, 0.32), windowGlassMat, [-0.24, 0.84, 1.015]);
  wsLeft.castShadow = false;
  const wsRight = addMesh(bodyGroup, new THREE.PlaneGeometry(0.44, 0.32), windowGlassMat, [0.24, 0.84, 1.015]);
  wsRight.castShadow = false;

  // Overhead "SCHOOL BUS" black arch brow & yellow sign plate
  addMesh(bodyGroup, new THREE.BoxGeometry(1.02, 0.18, 0.08), trimBlackMat, [0, 1.1, 0.99]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.64, 0.11, 0.03), signMat, [0, 1.1, 1.025]);

  // Tall rectangular black side mirrors
  [-1, 1].forEach((side) => {
    addStrut(bodyGroup, [side * 0.52, 1.02, 0.96], [side * 0.62, 1.02, 1.02], 0.012, trimBlackMat);
    addStrut(bodyGroup, [side * 0.52, 0.74, 0.96], [side * 0.62, 0.74, 1.02], 0.012, trimBlackMat);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.26, 0.12), trimBlackMat, [side * 0.64, 0.88, 1.02]);
  });

  // =========================================================================
  // 4. SLOPED NOSE HOOD, GRILLE, HEADLIGHTS & WHEEL ARCHES
  // =========================================================================
  addMesh(bodyGroup, createSlopedHoodGeometry(), busYellowMat);
  // Front nose vertical fascia behind grille
  addMesh(bodyGroup, new THREE.BoxGeometry(0.96, 0.36, 0.34), busYellowMat, [0, 0.26, 1.38]);

  // Trapezoidal black front grille with horizontal chrome slats
  addMesh(bodyGroup, new THREE.BoxGeometry(0.52, 0.26, 0.05), trimBlackMat, [0, 0.28, 1.55]);
  for (let g = 0; g < 6; g++) {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.46, 0.014, 0.06), chromeMat, [0, 0.19 + g * 0.036, 1.555]);
  }

  // Flared yellow front fender arches & oval chrome/amber headlights
  [-1, 1].forEach((side) => {
    const fFenderGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 18, 1, true, -0.15, Math.PI * 0.8);
    fFenderGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, fFenderGeo, busYellowMat, [side * 0.48, 0.0, 1.18]);

    const rFenderGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.18, 18, 1, true, -0.15, Math.PI * 0.8);
    rFenderGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, rFenderGeo, trimBlackMat, [side * 0.48, 0.0, -0.82]);

    // Oval headlight bezel + white/amber dual-tone lens
    const hlGroup = new THREE.Group();
    hlGroup.position.set(side * 0.38, 0.22, 1.54);
    hlGroup.rotation.y = side * 0.18;
    addMesh(hlGroup, new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), chromeMat, [0, 0, 0], [Math.PI / 2, 0, 0], [1.35, 1, 0.9]);
    addMesh(hlGroup, new THREE.CylinderGeometry(0.052, 0.052, 0.045, 14), headlightMat, [-side * 0.015, 0, 0.005], [Math.PI / 2, 0, 0], [0.9, 1, 0.8]);
    addMesh(hlGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.045, 14), amberLightMat, [side * 0.025, 0, 0.005], [Math.PI / 2, 0, 0], [0.75, 1, 0.75]);
    bodyGroup.add(hlGroup);
  });

  // =========================================================================
  // 5. WHEELS (4 YELLOW-RIM BUS WHEELS)
  // =========================================================================
  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(-0.48, 0.0, 1.18);
  bodyGroup.add(frontLeftPivot);
  const frontLeftWheel = createBusWheel(0.25, 0.13);
  frontLeftPivot.add(frontLeftWheel);

  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(0.48, 0.0, 1.18);
  bodyGroup.add(frontRightPivot);
  const frontRightWheel = createBusWheel(0.25, 0.13);
  frontRightPivot.add(frontRightWheel);

  const rearLeftWheel = createBusWheel(0.25, 0.14);
  rearLeftWheel.position.set(-0.48, 0.0, -0.82);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createBusWheel(0.25, 0.14);
  rearRightWheel.position.set(0.48, 0.0, -0.82);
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
    frontLeftPivot,
    frontRightPivot,
    frontLeftWheel,
    frontRightWheel,
    rearLeftWheel,
    rearRightWheel,
  };

  const baseRootY = root.position.y;
  const baseBodyY = bodyGroup.position.y;
  const wheels = [frontLeftWheel, frontRightWheel, rearLeftWheel, rearRightWheel];

  const updateAnimation = (elapsed, _dt) => {
    const spin = elapsed * 6.5;
    for (const w of wheels) {
      w.rotation.x = spin;
    }

    const steer = Math.sin(elapsed * 1.2) * 0.14;
    frontLeftPivot.rotation.y = steer;
    frontRightPivot.rotation.y = steer;

    const bounce = Math.sin(elapsed * 7.0) * 0.004 + Math.cos(elapsed * 3.0) * 0.003;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 1.8) * 0.01;
    bodyGroup.rotation.x = Math.cos(elapsed * 3.6) * 0.005;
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