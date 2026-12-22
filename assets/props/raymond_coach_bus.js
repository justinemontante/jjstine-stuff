export const ASSET_META = {
  id: 'raymond_coach_bus',
  label: 'Raymond Transportation Coach Bus',
  category: 'vehicle',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- MATERIALS ---
  const pearlWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f8,
    roughness: 0.24,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const interiorWallMat = new THREE.MeshStandardMaterial({
    color: 0xe5e9f0,
    roughness: 0.55,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const raymondGreenMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.26,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const raymondYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.28,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const raymondRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.26,
    metalness: 0.16,
    side: THREE.DoubleSide,
  });

  const seatMaroonMat = new THREE.MeshStandardMaterial({
    color: 0x881337,
    roughness: 0.62,
    metalness: 0.08,
  });

  const headrestCreamMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.78,
    metalness: 0.04,
  });

  const aisleBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.65,
    metalness: 0.1,
  });

  const curtainGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.82,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.56,
    metalness: 0.24,
    side: THREE.DoubleSide,
  });

  const steelSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.24,
    metalness: 0.72,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.14,
    metalness: 0.9,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.88,
    metalness: 0.05,
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfe3ff,
    roughness: 0.08,
    metalness: 0.06,
    transparent: true,
    opacity: 0.3,
    transmission: 0.18,
    ior: 1.45,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfff6d6,
    emissiveIntensity: 0.78,
    roughness: 0.1,
    metalness: 0.12,
  });

  const amberLightMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.1,
  });

  // --- PROCEDURAL IN-MEMORY LIVERY & SIGN TEXTURES ---
  let headerSignMat = pearlWhiteMat;
  let sideLiveryLeftMat = pearlWhiteMat;
  let sideLiveryRightMat = pearlWhiteMat;
  let rearLiveryMat = pearlWhiteMat;
  let frontRaymondMat = pearlWhiteMat;
  let frontCowlDaewooMat = trimBlackMat;
  let destSignMat = trimBlackMat;
  let triBadgeMat = raymondGreenMat;

  if (typeof document !== 'undefined') {
    // 1. Windshield Top Route Banner ("NAGA CITY - SAMPALOC, MANILA")
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 512;
    hCanvas.height = 76;
    const hCtx = hCanvas.getContext('2d');
    if (hCtx) {
      hCtx.fillStyle = '#0369a1';
      hCtx.fillRect(0, 0, 512, 76);
      hCtx.fillStyle = '#f8fafc';
      hCtx.font = 'bold 26px sans-serif';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';
      hCtx.fillText('NAGA CITY - SAMPALOC, MANILA', 256, 28);
      hCtx.font = 'bold 16px sans-serif';
      hCtx.fillStyle = '#e0f2fe';
      hCtx.fillText('PROVINCIAL AIRCONDITIONED', 256, 56);
      headerSignMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(hCanvas),
        roughness: 0.25,
      });
    }

    // 2. Front "Raymond" red italic serif wordmark
    const fCanvas = document.createElement('canvas');
    fCanvas.width = 256;
    fCanvas.height = 64;
    const fCtx = fCanvas.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#f4f6f8';
      fCtx.fillRect(0, 0, 256, 64);
      fCtx.fillStyle = '#dc2626';
      fCtx.font = 'italic bold 42px serif';
      fCtx.textAlign = 'center';
      fCtx.textBaseline = 'middle';
      fCtx.fillText('Raymond', 128, 34);
      frontRaymondMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(fCanvas),
        roughness: 0.25,
      });
    }

    // 3. Front Black Cowl "DAEWOO" gold lettering
    const dCanvas = document.createElement('canvas');
    dCanvas.width = 256;
    dCanvas.height = 48;
    const dCtx = dCanvas.getContext('2d');
    if (dCtx) {
      dCtx.fillStyle = '#16191e';
      dCtx.fillRect(0, 0, 256, 48);
      dCtx.fillStyle = '#facc15';
      dCtx.font = 'bold 24px sans-serif';
      dCtx.textAlign = 'center';
      dCtx.textBaseline = 'middle';
      dCtx.fillText('D A E W O O', 128, 25);
      frontCowlDaewooMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(dCanvas),
        roughness: 0.4,
      });
    }

    // 4. Tri-color circular Raymond badge (Green / Yellow / Red)
    const tCanvas = document.createElement('canvas');
    tCanvas.width = 64;
    tCanvas.height = 64;
    const tCtx = tCanvas.getContext('2d');
    if (tCtx) {
      tCtx.fillStyle = '#16a34a';
      tCtx.fillRect(0, 0, 64, 22);
      tCtx.fillStyle = '#facc15';
      tCtx.fillRect(0, 22, 64, 20);
      tCtx.fillStyle = '#dc2626';
      tCtx.fillRect(0, 42, 64, 22);
      triBadgeMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(tCanvas),
        roughness: 0.25,
      });
    }

    // 5. Route Destination Sign ("CUBAO")
    const rCanvas = document.createElement('canvas');
    rCanvas.width = 256;
    rCanvas.height = 84;
    const rCtx = rCanvas.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#f8fafc';
      rCtx.fillRect(0, 0, 256, 84);
      rCtx.strokeStyle = '#0369a1';
      rCtx.lineWidth = 6;
      rCtx.strokeRect(4, 4, 248, 76);
      rCtx.fillStyle = '#dc2626';
      rCtx.font = 'bold 38px sans-serif';
      rCtx.textAlign = 'center';
      rCtx.textBaseline = 'middle';
      rCtx.fillText('CUBAO', 128, 36);
      rCtx.fillStyle = '#0369a1';
      rCtx.font = 'bold 16px sans-serif';
      rCtx.fillText('SAMPALOC 8268', 128, 64);
      destSignMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(rCanvas),
        roughness: 0.35,
      });
    }

    // 6. Side Livery Texture (White + Yellow/Red/Green Beltline + Sweeping Green/Yellow/Red Rear + Raymond)
    const buildSideTexture = (flipFrontToRight) => {
      const sCanvas = document.createElement('canvas');
      sCanvas.width = 1536;
      sCanvas.height = 256;
      const sCtx = sCanvas.getContext('2d');
      if (!sCtx) return pearlWhiteMat;

      sCtx.fillStyle = '#f4f6f8';
      sCtx.fillRect(0, 0, 1536, 256);

      if (!flipFrontToRight) {
        sCtx.translate(1536, 0);
        sCtx.scale(-1, 1);
      }

      // Sweeping golden-yellow upper rear wave
      sCtx.fillStyle = '#facc15';
      sCtx.beginPath();
      sCtx.moveTo(0, 0);
      sCtx.lineTo(280, 0);
      sCtx.quadraticCurveTo(440, 96, 760, 134);
      sCtx.lineTo(760, 156);
      sCtx.lineTo(0, 156);
      sCtx.closePath();
      sCtx.fill();

      // Vibrant emerald green rear body sweep
      sCtx.fillStyle = '#16a34a';
      sCtx.beginPath();
      sCtx.moveTo(0, 48);
      sCtx.quadraticCurveTo(220, 132, 680, 148);
      sCtx.lineTo(1536, 148);
      sCtx.lineTo(1536, 160);
      sCtx.lineTo(520, 160);
      sCtx.lineTo(440, 256);
      sCtx.lineTo(0, 256);
      sCtx.closePath();
      sCtx.fill();

      // Bold red curved slash in front of rear wheel
      sCtx.fillStyle = '#dc2626';
      sCtx.beginPath();
      sCtx.moveTo(320, 256);
      sCtx.quadraticCurveTo(410, 160, 620, 150);
      sCtx.lineTo(1536, 148);
      sCtx.lineTo(1536, 156);
      sCtx.lineTo(660, 160);
      sCtx.quadraticCurveTo(500, 175, 445, 256);
      sCtx.closePath();
      sCtx.fill();

      // Thin yellow top pinstripe along beltline
      sCtx.fillStyle = '#facc15';
      sCtx.fillRect(580, 136, 956, 10);

      // "Raymond TRANSPORTATION" red lettering on pearl white panel
      sCtx.save();
      if (!flipFrontToRight) {
        sCtx.translate(860, 72);
        sCtx.scale(-1, 1);
        sCtx.translate(-860, -72);
      }
      sCtx.fillStyle = '#dc2626';
      sCtx.font = 'italic bold 66px serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('Raymond', 860, 62);
      sCtx.font = 'bold 20px sans-serif';
      sCtx.fillText('TRANSPORTATION', 925, 104);
      sCtx.restore();

      // Rear unit number "10018" in white on green
      sCtx.save();
      if (!flipFrontToRight) {
        sCtx.translate(110, 132);
        sCtx.scale(-1, 1);
        sCtx.translate(-110, -132);
      }
      sCtx.fillStyle = '#f8fafc';
      sCtx.font = 'bold 28px sans-serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('10018', 110, 132);
      sCtx.restore();

      return new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(sCanvas),
        roughness: 0.25,
        metalness: 0.14,
        side: THREE.DoubleSide,
      });
    };

    sideLiveryRightMat = buildSideTexture(true);
    sideLiveryLeftMat = buildSideTexture(false);

    // 7. Rear Panel Livery Texture (matching image_bef604.jpg: Green rear, White Raymond band, CB3, White bumper)
    const bCanvas = document.createElement('canvas');
    bCanvas.width = 512;
    bCanvas.height = 384;
    const bCtx = bCanvas.getContext('2d');
    if (bCtx) {
      // Emerald green rear body
      bCtx.fillStyle = '#16a34a';
      bCtx.fillRect(0, 0, 512, 304);

      // White upper-mid horizontal Raymond band
      bCtx.fillStyle = '#f4f6f8';
      bCtx.fillRect(36, 12, 440, 72);
      bCtx.fillStyle = '#facc15';
      bCtx.fillRect(36, 84, 440, 8);
      bCtx.fillStyle = '#dc2626';
      bCtx.fillRect(36, 92, 440, 8);

      bCtx.fillStyle = '#dc2626';
      bCtx.font = 'italic bold 44px serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText('Raymond', 256, 48);

      // Bold white "CB3" on green engine hatch
      bCtx.strokeStyle = '#0f5132';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(48, 8, 416, 224);

      bCtx.fillStyle = '#f8fafc';
      bCtx.font = 'bold 72px sans-serif';
      bCtx.fillText('CB3', 256, 166);

      // LTFRB Hotline green box
      bCtx.fillStyle = '#15803d';
      bCtx.strokeStyle = '#f8fafc';
      bCtx.lineWidth = 2;
      bCtx.fillRect(292, 246, 118, 42);
      bCtx.strokeRect(292, 246, 118, 42);
      bCtx.fillStyle = '#f8fafc';
      bCtx.font = 'bold 12px sans-serif';
      bCtx.fillText('LTFRB 24/7 Hotline', 351, 258);
      bCtx.font = 'bold 18px sans-serif';
      bCtx.fillText('1342', 351, 276);

      // Pearl white lower rear bumper + ACC 8629 plate
      bCtx.fillStyle = '#f4f6f8';
      bCtx.fillRect(0, 304, 512, 80);
      bCtx.fillStyle = '#e2e8f0';
      bCtx.strokeStyle = '#181b20';
      bCtx.lineWidth = 3;
      bCtx.fillRect(204, 324, 104, 34);
      bCtx.strokeRect(204, 324, 104, 34);
      bCtx.fillStyle = '#16191e';
      bCtx.font = 'bold 18px monospace';
      bCtx.fillText('ACC 8629', 256, 342);

      // Lower bumper red reflectors
      bCtx.fillStyle = '#dc2626';
      bCtx.fillRect(36, 336, 42, 16);
      bCtx.fillRect(434, 336, 42, 16);

      rearLiveryMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(bCanvas),
        roughness: 0.25,
        metalness: 0.14,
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

  function addTubeCurve(parent, pts, radius, mat, tubularSegments = 16) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return addMesh(parent, new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false), mat);
  }

  function createSideSkirtWithArches(zMin, zMax, yBot, yTop, archZs, archRadius, flipU = false) {
    const shape = new THREE.Shape();
    const sortedArches = [...archZs].sort((a, b) => a - b);

    shape.moveTo(zMin, yBot);
    for (const az of sortedArches) {
      shape.lineTo(az - archRadius, yBot);
      shape.absarc(az, yBot + 0.02, archRadius, Math.PI, 0, true);
    }
    shape.lineTo(zMax, yBot);
    shape.lineTo(zMax, yTop);
    shape.lineTo(zMin, yTop);
    shape.closePath();

    const geo = new THREE.ShapeGeometry(shape, 18);
    const pos = geo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    const len = zMax - zMin;
    const h = yTop - yBot;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      let u = (x - zMin) / len;
      if (flipU) u = 1 - u;
      const v = (y - yBot) / h;
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = v;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  function createCoachWheel(radius = 0.27, width = 0.155, isRear = false) {
    const wheel = new THREE.Group();
    const tireTube = radius * 0.24;
    const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 16, 30);
    tireGeo.rotateY(Math.PI / 2);
    addMesh(wheel, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], [width / (tireTube * 2), 1, 1]);

    const rimRadius = radius - tireTube * 1.85;
    const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.72, 22);
    rimGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, rimGeo, steelSilverMat);

    const hubRadius = rimRadius * (isRear ? 0.52 : 0.4);
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * (isRear ? 0.8 : 0.9), 16);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, trimBlackMat);

    const lugCount = 8;
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const r = rimRadius * (isRear ? 0.68 : 0.6);
      addMesh(
        wheel,
        new THREE.CylinderGeometry(0.012, 0.012, width * 0.92, 6),
        chromeMat,
        [0, Math.cos(a) * r, Math.sin(a) * r],
        [0, 0, Math.PI / 2]
      );
    }
    return wheel;
  }

  // --- COORDINATE CONVENTION (+Z FRONT, -Z REAR; X = 0 CENTER) ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.27, 0);
  root.add(bodyGroup);

  const frontAxleZ = 1.04;
  const rearAxleZ = -1.32;
  const archR = 0.315;

  // =========================================================================
  // 1. CHASSIS, WHEEL-WELL CUTOUT SIDES & BI-FOLD PASSENGER DOOR
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.1, 4.18), trimBlackMat, [0, 0.05, -0.02]);
  addMesh(bodyGroup, new THREE.BoxGeometry(1.02, 0.03, 4.14), aisleBlueMat, [0, 0.11, -0.02]);

  const leftSkirtGeo = createSideSkirtWithArches(-1.96, 2.18, 0.0, 0.64, [-frontAxleZ, -rearAxleZ], archR, false);
  addMesh(bodyGroup, leftSkirtGeo, sideLiveryLeftMat, [0.545, 0, 0], [0, Math.PI / 2, 0]);

  const rightSkirtGeo = createSideSkirtWithArches(-2.18, 1.46, 0.0, 0.64, [rearAxleZ, frontAxleZ], archR, false);
  addMesh(bodyGroup, rightSkirtGeo, sideLiveryRightMat, [-0.545, 0, 0], [0, -Math.PI / 2, 0]);

  [-1, 1].forEach((side) => {
    [frontAxleZ, rearAxleZ].forEach((az) => {
      const linerGeo = new THREE.CylinderGeometry(archR, archR, 0.24, 18, 1, true, 0, Math.PI);
      linerGeo.rotateZ(Math.PI / 2);
      addMesh(bodyGroup, linerGeo, trimBlackMat, [side * 0.43, 0.02, az]);
    });
  });

  // Full-Height Black-Framed Bi-Fold Glass Passenger Door (-X, z = 1.46..1.96)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(-0.54, 0.61, 1.71);
  bodyGroup.add(doorGroup);

  addMesh(doorGroup, new THREE.BoxGeometry(0.035, 0.05, 0.5), trimBlackMat, [0, 0.57, 0]);
  addMesh(doorGroup, new THREE.BoxGeometry(0.035, 0.06, 0.5), trimBlackMat, [0, -0.57, 0]);
  addMesh(doorGroup, new THREE.BoxGeometry(0.035, 1.18, 0.04), trimBlackMat, [0, 0, 0.23]);
  addMesh(doorGroup, new THREE.BoxGeometry(0.035, 1.18, 0.04), trimBlackMat, [0, 0, -0.23]);
  addMesh(doorGroup, new THREE.BoxGeometry(0.032, 1.14, 0.032), trimBlackMat, [0, 0, 0]);
  addMesh(doorGroup, new THREE.BoxGeometry(0.034, 0.032, 0.46), trimBlackMat, [0, 0.02, 0]);

  const doorGlassFront = addMesh(doorGroup, new THREE.PlaneGeometry(0.19, 1.06), windowGlassMat, [0, 0, 0.115], [0, -Math.PI / 2, 0]);
  doorGlassFront.castShadow = false;
  const doorGlassRear = addMesh(doorGroup, new THREE.PlaneGeometry(0.19, 1.06), windowGlassMat, [0, 0, -0.115], [0, -Math.PI / 2, 0]);
  doorGlassRear.castShadow = false;

  // =========================================================================
  // 2. PEARL WHITE & YELLOW ROOF, WHITE AC POD, 12 WINDOWS & GREEN REAR END
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(1.0, 0.09, 3.8), pearlWhiteMat, [0, 1.3, -0.26]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 3.8, 14), pearlWhiteMat, [-0.46, 1.25, -0.26], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 3.8, 14), pearlWhiteMat, [0.46, 1.25, -0.26], [Math.PI / 2, 0, 0]);

  // Front White Roof Brow & Amber Clearance Lights
  addMesh(bodyGroup, new THREE.BoxGeometry(1.0, 0.1, 0.56), pearlWhiteMat, [0, 1.29, 1.88], [0.08, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 0.56, 14), pearlWhiteMat, [-0.46, 1.24, 1.88], [Math.PI / 2 + 0.08, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 0.56, 14), pearlWhiteMat, [0.46, 1.24, 1.88], [Math.PI / 2 + 0.08, 0, 0]);
  [-0.4, 0.4].forEach((cx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.06, 0.025, 0.03), amberLightMat, [cx, 1.31, 2.13]);
  });

  // White rooftop aircon condenser pod
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.12, 1.48), pearlWhiteMat, [0, 1.38, 0.15]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.06, 0.06, 0.66, 10), pearlWhiteMat, [0, 1.38, 0.89], [0, 0, Math.PI / 2]);

  [-0.4, 0.4].forEach((rx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.03, 3.6), interiorWallMat, [rx, 1.1, -0.22]);
  });

  // Rear Wall (Green + White Raymond Band + CB3 + White Bumper + Tall Taillights, staggered to prevent Z-fighting)
  addMesh(bodyGroup, new THREE.BoxGeometry(1.076, 1.2, 0.08), raymondGreenMat, [0, 0.64, -2.14]);
  addMesh(bodyGroup, new THREE.PlaneGeometry(1.02, 0.8), rearLiveryMat, [0, 0.46, -2.192], [0, Math.PI, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.34, 0.024), trimBlackMat, [0, 1.06, -2.175]);
  const rearGlass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.84, 0.28), windowGlassMat, [0, 1.06, -2.196], [0, Math.PI, 0]);
  rearGlass.castShadow = false;
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.015, 16), triBadgeMat, [-0.14, 1.06, -2.198], [Math.PI / 2, 0, 0]);

  // Rear yellow upper & green lower corner pillars (non-overlapping)
  [-1, 1].forEach((side) => {
    const rx = side * 0.502;
    addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.36, 0.056), raymondYellowMat, [rx, 1.08, -2.172]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.3, 0.054), raymondGreenMat, [rx, 0.75, -2.17]);
  });
  [-0.46, 0.46].forEach((tx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.28, 0.024), trimBlackMat, [tx, 0.34, -2.194]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.055, 0.16, 0.022), taillightMat, [tx, 0.3, -2.202]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.055, 0.065, 0.022), amberLightMat, [tx, 0.42, -2.202]);
  });

  // 12 Sliding Passenger Windows + Yellow Upper Rear Accent & Golden Pleated Curtains
  const winCount = 12;
  const winStartZ = 1.26;
  const winSpacing = 0.295;
  [-1, 1].forEach((side) => {
    const wx = side * 0.54;
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.07, 2.7), pearlWhiteMat, [wx, 1.21, 0.09]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.07, 0.88), raymondYellowMat, [wx, 1.21, -1.7]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.07, 0.68), pearlWhiteMat, [wx, 1.21, 1.78]);

    for (let i = 0; i <= winCount; i++) {
      const pz = winStartZ - i * winSpacing + 0.145;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.036, 0.54, 0.03), trimBlackMat, [wx, 0.93, pz]);
    }
    for (let i = 0; i < winCount; i++) {
      const wz = winStartZ - i * winSpacing;
      const glass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.26, 0.5), windowGlassMat, [wx, 0.93, wz], [0, (side * Math.PI) / 2, 0]);
      glass.castShadow = false;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.016, 0.02, 0.27), trimBlackMat, [wx, 0.98, wz]);
      // Signature golden-yellow pleated curtains inside windows
      addMesh(bodyGroup, new THREE.PlaneGeometry(0.22, 0.24), curtainGoldMat, [side * 0.505, 1.04, wz], [0, (side * Math.PI) / 2, 0]);
    }

    if (side === 1) {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.54, 0.06), trimBlackMat, [wx, 0.93, 1.94]);
      const drvGlass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.48, 0.5), windowGlassMat, [wx, 0.93, 1.66], [0, Math.PI / 2, 0]);
      drvGlass.castShadow = false;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.016, 0.02, 0.49), trimBlackMat, [wx, 0.98, 1.66]);
    }
  });

  // =========================================================================
  // 3. INTERIOR: MAROON COACH SEATS WITH CREAM HEADREST COVERS & DRIVER COCKPIT
  // =========================================================================
  for (let r = 0; r < 11; r++) {
    const sz = 1.24 - r * 0.31;
    [-0.3, 0.3].forEach((sx) => {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.36, 0.075, 0.22), seatMaroonMat, [sx, 0.34, sz]);
      addMesh(bodyGroup, new THREE.BoxGeometry(0.36, 0.24, 0.055), seatMaroonMat, [sx, 0.47, sz - 0.1], [-0.1, 0, 0]);
      addMesh(bodyGroup, new THREE.BoxGeometry(0.34, 0.12, 0.06), headrestCreamMat, [sx, 0.64, sz - 0.12], [-0.1, 0, 0]);
    });
  }

  addMesh(bodyGroup, new THREE.BoxGeometry(0.96, 0.16, 0.24), trimBlackMat, [0, 0.58, 1.94]);
  const drvWheel = new THREE.Group();
  drvWheel.position.set(0.28, 0.68, 1.82);
  drvWheel.rotation.x = 0.65;
  bodyGroup.add(drvWheel);
  addMesh(drvWheel, new THREE.TorusGeometry(0.14, 0.016, 8, 20), trimBlackMat);
  addStrut(drvWheel, [-0.13, 0, 0], [0.13, 0, 0], 0.012, trimBlackMat);
  addStrut(bodyGroup, [-0.18, 0.11, 1.56], [-0.18, 1.2, 1.56], 0.014, steelSilverMat);

  // =========================================================================
  // 4. FRONT COACH NOSE, DAEWOO/RAYMOND WINDSHIELD, HEADLIGHTS & WHITE MIRRORS
  // =========================================================================
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.96, 2.09);
  wsGroup.rotation.x = -0.15;
  bodyGroup.add(wsGroup);

  addMesh(wsGroup, new THREE.BoxGeometry(1.06, 0.66, 0.04), trimBlackMat, [0, 0, -0.02]);
  const wsGlass = addMesh(wsGroup, new THREE.PlaneGeometry(0.98, 0.52), windowGlassMat, [0, -0.02, 0.008]);
  wsGlass.castShadow = false;
  addMesh(wsGroup, new THREE.BoxGeometry(0.025, 0.56, 0.02), trimBlackMat, [0, -0.02, 0.012]);

  addStrut(wsGroup, [-0.16, -0.28, 0.02], [-0.32, 0.06, 0.02], 0.008, trimBlackMat);
  addStrut(wsGroup, [0.24, -0.28, 0.02], [0.08, 0.06, 0.02], 0.008, trimBlackMat);

  // Blue top route banner + CUBAO destination sign + golden top windshield curtain valance
  addMesh(wsGroup, new THREE.PlaneGeometry(0.94, 0.11), headerSignMat, [0, 0.27, 0.01]);
  addMesh(wsGroup, new THREE.PlaneGeometry(0.9, 0.06), curtainGoldMat, [0, 0.18, -0.01]);
  addMesh(wsGroup, new THREE.PlaneGeometry(0.28, 0.09), destSignMat, [-0.26, -0.18, 0.002]);

  // Lower Front Fascia (White + Black DAEWOO Cowl + Raymond Wordmark + Tri-color Badge + Swept Headlights)
  addMesh(bodyGroup, new THREE.BoxGeometry(1.08, 0.58, 0.16), pearlWhiteMat, [0, 0.33, 2.06]);
  addMesh(bodyGroup, new THREE.BoxGeometry(1.04, 0.12, 0.04), trimBlackMat, [0, 0.56, 2.13]);
  addMesh(bodyGroup, new THREE.PlaneGeometry(0.42, 0.075), frontCowlDaewooMat, [0, 0.56, 2.152]);

  // Chrome circular Daewoo-style center badge + "Raymond" red wordmark + tri-color circle badge + plate
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.046, 0.046, 0.024, 18), chromeMat, [0, 0.34, 2.146], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.028, 16), trimBlackMat, [0, 0.34, 2.148], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.PlaneGeometry(0.32, 0.08), frontRaymondMat, [0, 0.44, 2.148]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.015, 16), triBadgeMat, [-0.32, 0.44, 2.145], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.22, 0.075, 0.03), steelSilverMat, [0, 0.17, 2.14]);

  // Swept-back black-housing headlights + lower corner fog lights
  [-1, 1].forEach((side) => {
    const hl = new THREE.Group();
    hl.position.set(side * 0.36, 0.35, 2.13);
    hl.rotation.set(0, side * 0.18, side * 0.22);
    addMesh(hl, new THREE.BoxGeometry(0.25, 0.095, 0.04), trimBlackMat, [0, 0, 0]);
    addMesh(hl, new THREE.BoxGeometry(0.2, 0.055, 0.045), headlightMat, [0, 0.008, 0.004]);
    addMesh(hl, new THREE.BoxGeometry(0.14, 0.022, 0.045), amberLightMat, [side * 0.03, -0.022, 0.004]);
    bodyGroup.add(hl);

    addMesh(bodyGroup, new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12), headlightMat, [side * 0.42, 0.15, 2.13], [Math.PI / 2, 0, 0]);
  });

  // Signature WHITE "Rabbit-Ear" Coach Mirrors with amber corner marker
  addTubeCurve(bodyGroup, [
    [-0.5, 1.18, 2.04],
    [-0.56, 1.2, 2.16],
    [-0.56, 1.08, 2.18],
  ], 0.024, trimBlackMat, 10);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.085, 0.22, 0.115), pearlWhiteMat, [-0.56, 0.98, 2.18]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.088, 0.04, 0.118), amberLightMat, [-0.56, 0.89, 2.18]);

  addTubeCurve(bodyGroup, [
    [0.5, 1.18, 2.04],
    [0.68, 1.24, 2.18],
    [0.72, 1.12, 2.24],
  ], 0.024, trimBlackMat, 12);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.085, 0.22, 0.115), pearlWhiteMat, [0.72, 1.0, 2.24]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.088, 0.04, 0.118), amberLightMat, [0.72, 0.91, 2.24]);

  // =========================================================================
  // 5. WHEELS (4 DEEP-DISH COACH WHEELS CLEANLY INSIDE WHEEL ARCHES)
  // =========================================================================
  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(-0.46, 0.0, frontAxleZ);
  bodyGroup.add(frontLeftPivot);
  const frontLeftWheel = createCoachWheel(0.27, 0.155, false);
  frontLeftPivot.add(frontLeftWheel);

  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(0.46, 0.0, frontAxleZ);
  bodyGroup.add(frontRightPivot);
  const frontRightWheel = createCoachWheel(0.27, 0.155, false);
  frontRightPivot.add(frontRightWheel);

  const rearLeftWheel = createCoachWheel(0.27, 0.165, true);
  rearLeftWheel.position.set(-0.46, 0.0, rearAxleZ);
  bodyGroup.add(rearLeftWheel);

  const rearRightWheel = createCoachWheel(0.27, 0.165, true);
  rearRightWheel.position.set(0.46, 0.0, rearAxleZ);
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
    doorGroup,
    drvWheel,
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

    const steer = Math.sin(elapsed * 1.1) * 0.12;
    frontLeftPivot.rotation.y = steer;
    frontRightPivot.rotation.y = steer;
    drvWheel.rotation.z = -steer * 2.0;

    const bounce = Math.sin(elapsed * 6.8) * 0.004 + Math.cos(elapsed * 2.8) * 0.003;
    root.position.y = baseRootY + Math.max(0, bounce * 0.5);
    bodyGroup.position.y = baseBodyY + bounce;
    bodyGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.009;
    bodyGroup.rotation.x = Math.cos(elapsed * 3.4) * 0.005;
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