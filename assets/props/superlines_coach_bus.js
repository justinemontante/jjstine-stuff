export const ASSET_META = {
  id: 'superlines_coach_bus',
  label: 'Superlines Provincial Coach Bus',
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

  const liveryRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc1e1e,
    roughness: 0.24,
    metalness: 0.16,
    side: THREE.DoubleSide,
  });

  const liveryBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.28,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });

  const liveryYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.3,
    metalness: 0.16,
  });

  const grabYellowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.35,
    metalness: 0.22,
  });

  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.56,
    metalness: 0.24,
    side: THREE.DoubleSide,
  });

  const seatBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.7,
    metalness: 0.06,
  });

  const seatNavyMat = new THREE.MeshStandardMaterial({
    color: 0x172554,
    roughness: 0.72,
    metalness: 0.06,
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

  const greenMarkerMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.1,
  });

  // --- PROCEDURAL IN-MEMORY LIVERY & SIGN TEXTURES ---
  let headerSignMat = trimBlackMat;
  let sideLiveryLeftMat = pearlWhiteMat;
  let sideLiveryRightMat = pearlWhiteMat;
  let rearLiveryMat = pearlWhiteMat;
  let diamondLogoMat = steelSilverMat;
  let destSignMat = trimBlackMat;
  let unitNumMat = pearlWhiteMat;

  if (typeof document !== 'undefined') {
    const drawDiamondLogo = (ctx, cx, cy, size) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = Math.max(2, size * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.9, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-size * 0.9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = Math.max(3, size * 0.16);
      ctx.beginPath();
      ctx.moveTo(size * 0.45, -size * 0.35);
      ctx.quadraticCurveTo(-size * 0.45, -size * 0.25, 0, 0);
      ctx.stroke();

      ctx.strokeStyle = '#dc1e1e';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.45, size * 0.25, -size * 0.45, size * 0.38);
      ctx.stroke();
      ctx.restore();
    };

    const hCanvas = document.createElement('canvas');
    hCanvas.width = 512;
    hCanvas.height = 96;
    const hCtx = hCanvas.getContext('2d');
    if (hCtx) {
      hCtx.fillStyle = '#14171c';
      hCtx.fillRect(0, 0, 512, 96);
      hCtx.fillStyle = '#f8fafc';
      hCtx.font = 'bold 62px serif';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';
      hCtx.fillText('SUPERLINES', 256, 52);
      headerSignMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(hCanvas),
        roughness: 0.25,
        metalness: 0.1,
      });
    }

    const dCanvas = document.createElement('canvas');
    dCanvas.width = 256;
    dCanvas.height = 256;
    const dCtx = dCanvas.getContext('2d');
    if (dCtx) {
      dCtx.fillStyle = '#f4f6f8';
      dCtx.fillRect(0, 0, 256, 256);
      drawDiamondLogo(dCtx, 128, 128, 108);
      diamondLogoMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(dCanvas),
        roughness: 0.24,
        metalness: 0.25,
      });
    }

    const rCanvas = document.createElement('canvas');
    rCanvas.width = 256;
    rCanvas.height = 96;
    const rCtx = rCanvas.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#f8fafc';
      rCtx.fillRect(0, 0, 256, 96);
      rCtx.strokeStyle = '#1d4ed8';
      rCtx.lineWidth = 6;
      rCtx.strokeRect(4, 4, 248, 88);
      rCtx.fillStyle = '#1e3a8a';
      rCtx.font = 'bold 34px sans-serif';
      rCtx.textAlign = 'center';
      rCtx.textBaseline = 'middle';
      rCtx.fillText('CUBAO - BICOL', 128, 48);
      destSignMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(rCanvas),
        roughness: 0.4,
      });
    }

    const uCanvas = document.createElement('canvas');
    uCanvas.width = 128;
    uCanvas.height = 64;
    const uCtx = uCanvas.getContext('2d');
    if (uCtx) {
      uCtx.fillStyle = '#14171c';
      uCtx.fillRect(0, 0, 128, 64);
      uCtx.fillStyle = '#f8fafc';
      uCtx.font = 'bold 42px serif';
      uCtx.textAlign = 'center';
      uCtx.textBaseline = 'middle';
      uCtx.fillText('1163', 64, 34);
      unitNumMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(uCanvas),
        roughness: 0.28,
      });
    }

    // Side Livery Texture (matching photo: blue rear + yellow/black/red swooshes + white front + SUPERLINES)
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

      // Rear royal blue band
      sCtx.fillStyle = '#1d4ed8';
      sCtx.beginPath();
      sCtx.moveTo(0, 256);
      sCtx.lineTo(0, 58);
      sCtx.lineTo(420, 58);
      sCtx.quadraticCurveTo(680, 62, 820, 175);
      sCtx.lineTo(820, 256);
      sCtx.closePath();
      sCtx.fill();

      // Yellow outer crescent
      sCtx.fillStyle = '#facc15';
      sCtx.beginPath();
      sCtx.ellipse(480, 162, 260, 86, -0.18, 0, Math.PI * 2);
      sCtx.fill();

      // Black inner swoosh
      sCtx.fillStyle = '#16191e';
      sCtx.beginPath();
      sCtx.ellipse(540, 168, 220, 74, -0.16, 0, Math.PI * 2);
      sCtx.fill();

      // Red sweeping wave
      sCtx.fillStyle = '#dc1e1e';
      sCtx.beginPath();
      sCtx.ellipse(470, 206, 290, 78, -0.1, 0, Math.PI * 2);
      sCtx.fill();

      // Lower red beltline + thin white pinstripe
      sCtx.fillStyle = '#dc1e1e';
      sCtx.fillRect(0, 198, 1536, 58);
      sCtx.fillStyle = '#f4f6f8';
      sCtx.fillRect(0, 212, 1536, 5);

      // Blue diagonal accent under SUPERLINES
      sCtx.fillStyle = '#1d4ed8';
      sCtx.beginPath();
      sCtx.moveTo(560, 108);
      sCtx.lineTo(1320, 156);
      sCtx.lineTo(1320, 168);
      sCtx.lineTo(560, 120);
      sCtx.closePath();
      sCtx.fill();

      // Diamond-S emblem over the swoosh
      drawDiamondLogo(sCtx, 420, 134, 58);

      // SUPERLINES red serif text
      sCtx.save();
      if (!flipFrontToRight) {
        sCtx.translate(920, 62);
        sCtx.scale(-1, 1);
        sCtx.translate(-920, -62);
      }
      sCtx.fillStyle = '#dc1e1e';
      sCtx.font = 'bold 82px serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('SUPERLINES', 920, 62);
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

    // Rear Panel Livery Texture
    const bCanvas = document.createElement('canvas');
    bCanvas.width = 512;
    bCanvas.height = 384;
    const bCtx = bCanvas.getContext('2d');
    if (bCtx) {
      bCtx.fillStyle = '#f4f6f8';
      bCtx.fillRect(0, 0, 512, 384);

      bCtx.fillStyle = '#dc1e1e';
      bCtx.font = 'bold 58px serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText('SUPERLINES', 256, 56);

      bCtx.fillStyle = '#1d4ed8';
      bCtx.fillRect(28, 102, 456, 14);
      bCtx.fillStyle = '#dc1e1e';
      bCtx.fillRect(28, 118, 456, 12);

      bCtx.fillStyle = '#16191e';
      bCtx.font = 'bold 42px serif';
      bCtx.fillText('1163', 92, 184);

      drawDiamondLogo(bCtx, 256, 206, 62);

      bCtx.fillStyle = '#ffffff';
      bCtx.strokeStyle = '#334155';
      bCtx.lineWidth = 3;
      bCtx.fillRect(328, 152, 124, 86);
      bCtx.strokeRect(328, 152, 124, 86);
      bCtx.fillStyle = '#dc1e1e';
      bCtx.font = 'bold 14px sans-serif';
      bCtx.fillText('LTFRB HOTLINE', 390, 174);
      bCtx.fillStyle = '#1e293b';
      bCtx.font = 'bold 16px sans-serif';
      bCtx.fillText('1342', 390, 198);
      bCtx.font = '12px sans-serif';
      bCtx.fillText('SUPERLINES', 390, 220);

      bCtx.fillStyle = '#dc1e1e';
      bCtx.fillRect(60, 294, 392, 8);
      bCtx.fillStyle = '#facc15';
      bCtx.strokeStyle = '#181b20';
      bCtx.lineWidth = 3;
      bCtx.fillRect(202, 316, 108, 38);
      bCtx.strokeRect(202, 316, 108, 38);
      bCtx.fillStyle = '#16191e';
      bCtx.font = 'bold 20px monospace';
      bCtx.fillText('JVJ 4850', 256, 336);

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

  // Side skirt ShapeGeometry with semicircular wheel-well cutouts & normalized UVs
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

    // Deep-dish white/silver steel rim
    const rimRadius = radius - tireTube * 1.85;
    const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.72, 22);
    rimGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, rimGeo, steelSilverMat);

    // Center dark hub (concave on rear duals)
    const hubRadius = rimRadius * (isRear ? 0.52 : 0.4);
    const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius, width * (isRear ? 0.8 : 0.9), 16);
    hubGeo.rotateZ(Math.PI / 2);
    addMesh(wheel, hubGeo, trimBlackMat);

    // Ring of chrome lug nuts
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
  // Recessed dark chassis frame & floor
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.1, 4.18), trimBlackMat, [0, 0.05, -0.02]);
  addMesh(bodyGroup, new THREE.BoxGeometry(1.02, 0.03, 4.24), trimBlackMat, [0, 0.11, -0.02]);

  // Left (+X) side skirt with clean semicircular wheel-well cutouts (z = -2.18 to +1.96)
  const leftSkirtGeo = createSideSkirtWithArches(-1.96, 2.18, 0.0, 0.64, [-frontAxleZ, -rearAxleZ], archR, false);
  addMesh(bodyGroup, leftSkirtGeo, sideLiveryLeftMat, [0.545, 0, 0], [0, Math.PI / 2, 0]);

  // Right (-X) side skirt with clean wheel-well cutouts (z = -2.18 to +1.46, stopping at door)
  const rightSkirtGeo = createSideSkirtWithArches(-2.18, 1.46, 0.0, 0.64, [rearAxleZ, frontAxleZ], archR, false);
  addMesh(bodyGroup, rightSkirtGeo, sideLiveryRightMat, [-0.545, 0, 0], [0, -Math.PI / 2, 0]);

  // Dark recessed wheel-well liners behind the cutouts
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
  addMesh(doorGroup, new THREE.BoxGeometry(0.038, 0.038, 0.48), liveryRedMat, [0, -0.54, 0]);

  const doorGlassFront = addMesh(doorGroup, new THREE.PlaneGeometry(0.19, 1.06), windowGlassMat, [0, 0, 0.115], [0, -Math.PI / 2, 0]);
  doorGlassFront.castShadow = false;
  const doorGlassRear = addMesh(doorGroup, new THREE.PlaneGeometry(0.19, 1.06), windowGlassMat, [0, 0, -0.115], [0, -Math.PI / 2, 0]);
  doorGlassRear.castShadow = false;

  // =========================================================================
  // 2. COACH ROOF, RED AC POD, 12 SLIDING WINDOWS & REAR LIVERY
  // =========================================================================
  addMesh(bodyGroup, new THREE.BoxGeometry(1.0, 0.09, 4.28), pearlWhiteMat, [0, 1.3, -0.02]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 4.28, 14), pearlWhiteMat, [-0.46, 1.25, -0.02], [Math.PI / 2, 0, 0]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.1, 0.1, 4.28, 14), pearlWhiteMat, [0.46, 1.25, -0.02], [Math.PI / 2, 0, 0]);

  // Red rooftop aircon condenser pod
  addMesh(bodyGroup, new THREE.BoxGeometry(0.68, 0.12, 1.38), liveryRedMat, [0, 1.38, 0.45]);
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.06, 0.06, 0.66, 10), liveryRedMat, [0, 1.38, 1.14], [0, 0, Math.PI / 2]);

  [-0.4, 0.4].forEach((rx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.03, 3.6), interiorWallMat, [rx, 1.1, -0.22]);
  });

  // Roof front black aerodynamic brow + 3 tiny green marker lights
  addMesh(bodyGroup, new THREE.BoxGeometry(0.96, 0.07, 0.18), trimBlackMat, [0, 1.28, 2.1], [0.22, 0, 0]);
  [-0.12, 0, 0.12].forEach((mx) => {
    addMesh(bodyGroup, new THREE.SphereGeometry(0.014, 8, 8), greenMarkerMat, [mx, 1.3, 2.16]);
  });

  // Rear Wall with Superlines Rear Livery, Rounded Window & Vertical Taillights
  addMesh(bodyGroup, new THREE.BoxGeometry(1.08, 1.2, 0.08), pearlWhiteMat, [0, 0.64, -2.14]);
  addMesh(bodyGroup, new THREE.PlaneGeometry(1.04, 0.8), rearLiveryMat, [0, 0.46, -2.184], [0, Math.PI, 0]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.92, 0.34, 0.03), trimBlackMat, [0, 1.06, -2.172]);
  const rearGlass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.84, 0.28), windowGlassMat, [0, 1.06, -2.19], [0, Math.PI, 0]);
  rearGlass.castShadow = false;

  [-0.4, -0.34, 0.34, 0.4].forEach((mx) => {
    addMesh(bodyGroup, new THREE.SphereGeometry(0.018, 8, 8), taillightMat, [mx, 1.26, -2.17]);
  });
  [-0.46, 0.46].forEach((tx) => {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.2, 0.04), trimBlackMat, [tx, 0.31, -2.185]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.055, 0.11, 0.045), taillightMat, [tx, 0.27, -2.19]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.055, 0.055, 0.045), amberLightMat, [tx, 0.36, -2.19]);
  });

  // 12 Sliding Passenger Windows per side
  const winCount = 12;
  const winStartZ = 1.26;
  const winSpacing = 0.295;
  [-1, 1].forEach((side) => {
    const wx = side * 0.54;
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.07, 4.28), pearlWhiteMat, [wx, 1.21, -0.02]);

    for (let i = 0; i <= winCount; i++) {
      const pz = winStartZ - i * winSpacing + 0.145;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.036, 0.54, 0.03), steelSilverMat, [wx, 0.93, pz]);
    }
    for (let i = 0; i < winCount; i++) {
      const wz = winStartZ - i * winSpacing;
      const glass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.26, 0.5), windowGlassMat, [wx, 0.93, wz], [0, (side * Math.PI) / 2, 0]);
      glass.castShadow = false;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.016, 0.02, 0.27), trimBlackMat, [wx, 0.98, wz]);
    }

    if (side === 1) {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.54, 0.06), trimBlackMat, [wx, 0.93, 1.94]);
      const drvGlass = addMesh(bodyGroup, new THREE.PlaneGeometry(0.48, 0.5), windowGlassMat, [wx, 0.93, 1.66], [0, Math.PI / 2, 0]);
      drvGlass.castShadow = false;
      addMesh(bodyGroup, new THREE.BoxGeometry(0.016, 0.02, 0.49), trimBlackMat, [wx, 0.98, 1.66]);
    }
  });

  // =========================================================================
  // 3. INTERIOR: 2+2 BLUE COACH SEATS, YELLOW GRAB HANDLES & DRIVER COCKPIT
  // =========================================================================
  for (let r = 0; r < 11; r++) {
    const sz = 1.24 - r * 0.31;
    [-0.3, 0.3].forEach((sx) => {
      addMesh(bodyGroup, new THREE.BoxGeometry(0.36, 0.075, 0.22), seatBlueMat, [sx, 0.34, sz]);
      addMesh(bodyGroup, new THREE.BoxGeometry(0.36, 0.34, 0.055), seatNavyMat, [sx, 0.52, sz - 0.1], [-0.1, 0, 0]);
      addMesh(bodyGroup, new THREE.BoxGeometry(0.3, 0.032, 0.035), grabYellowMat, [sx, 0.7, sz - 0.12]);
    });
  }

  addMesh(bodyGroup, new THREE.BoxGeometry(0.96, 0.16, 0.24), trimBlackMat, [0, 0.58, 1.94]);
  const drvWheel = new THREE.Group();
  drvWheel.position.set(0.28, 0.68, 1.82);
  drvWheel.rotation.x = 0.65;
  bodyGroup.add(drvWheel);
  addMesh(drvWheel, new THREE.TorusGeometry(0.14, 0.016, 8, 20), trimBlackMat);
  addStrut(drvWheel, [-0.13, 0, 0], [0.13, 0, 0], 0.012, trimBlackMat);
  addStrut(bodyGroup, [-0.18, 0.11, 1.56], [-0.18, 1.2, 1.56], 0.014, grabYellowMat);

  // =========================================================================
  // 4. FRONT COACH NOSE, SLOPED WINDSHIELD & RED RABBIT-EAR MIRRORS
  // =========================================================================
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.96, 2.09);
  wsGroup.rotation.x = -0.15;
  bodyGroup.add(wsGroup);

  addMesh(wsGroup, new THREE.BoxGeometry(1.06, 0.66, 0.04), trimBlackMat, [0, 0, -0.02]);
  const wsGlass = addMesh(wsGroup, new THREE.PlaneGeometry(0.98, 0.5), windowGlassMat, [0, -0.04, 0.008]);
  wsGlass.castShadow = false;
  addMesh(wsGroup, new THREE.BoxGeometry(0.025, 0.56, 0.02), trimBlackMat, [0, -0.03, 0.012]);

  addStrut(wsGroup, [-0.16, -0.28, 0.02], [-0.32, 0.06, 0.02], 0.008, trimBlackMat);
  addStrut(wsGroup, [0.24, -0.28, 0.02], [0.08, 0.06, 0.02], 0.008, trimBlackMat);

  addMesh(wsGroup, new THREE.PlaneGeometry(0.92, 0.14), headerSignMat, [0, 0.25, 0.01]);
  addMesh(wsGroup, new THREE.PlaneGeometry(0.28, 0.1), destSignMat, [-0.26, -0.19, 0.002]);
  addMesh(wsGroup, new THREE.PlaneGeometry(0.14, 0.065), unitNumMat, [-0.36, -0.28, 0.012]);

  // Lower Front Fascia (White + Dark Trapezoidal Grille + Red Headlight Surrounds)
  addMesh(bodyGroup, new THREE.BoxGeometry(1.08, 0.58, 0.16), pearlWhiteMat, [0, 0.33, 2.06]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.46, 0.34, 0.04), trimBlackMat, [0, 0.26, 2.13]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.48, 0.025, 0.045), liveryBlueMat, [0, 0.43, 2.13]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.2, 0.075, 0.048), liveryYellowMat, [0, 0.18, 2.135]);
  addMesh(bodyGroup, new THREE.PlaneGeometry(0.16, 0.16), diamondLogoMat, [0, 0.52, 2.148]);

  [-1, 1].forEach((side) => {
    const hl = new THREE.Group();
    hl.position.set(side * 0.36, 0.36, 2.13);
    hl.rotation.set(0, side * 0.18, side * 0.18);
    addMesh(hl, new THREE.BoxGeometry(0.24, 0.09, 0.04), liveryRedMat, [0, 0, 0]);
    addMesh(hl, new THREE.BoxGeometry(0.2, 0.056, 0.045), headlightMat, [0, 0, 0.004]);
    bodyGroup.add(hl);

    addMesh(bodyGroup, new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12), headlightMat, [side * 0.44, 0.15, 2.12], [Math.PI / 2, 0, 0]);
  });

  // Signature RED "Rabbit-Ear" Coach Mirrors
  addTubeCurve(bodyGroup, [
    [-0.5, 1.18, 2.04],
    [-0.56, 1.2, 2.16],
    [-0.56, 1.08, 2.18],
  ], 0.024, liveryRedMat, 10);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.085, 0.22, 0.115), liveryRedMat, [-0.56, 0.98, 2.18]);
  addMesh(bodyGroup, new THREE.SphereGeometry(0.024, 8, 8), amberLightMat, [-0.55, 1.17, 2.06]);

  addTubeCurve(bodyGroup, [
    [0.5, 1.18, 2.04],
    [0.68, 1.24, 2.18],
    [0.72, 1.12, 2.24],
  ], 0.024, liveryRedMat, 12);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.085, 0.22, 0.115), liveryRedMat, [0.72, 1.0, 2.24]);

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