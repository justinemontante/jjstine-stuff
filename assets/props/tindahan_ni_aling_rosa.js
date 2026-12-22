export const ASSET_META = {
  id: 'tindahan_ni_aling_rosa',
  label: 'Tindahan ni Aling Rosa',
  category: 'environment',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- PROCEDURAL TEXTURES ---
  function makeSignTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f5efe6';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#9e8f82';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 1006, 238);

    ctx.fillStyle = '#b91c1c';
    ctx.font = '900 70px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TINDAHAN NI ALING ROSA', 512, 102);

    ctx.fillStyle = '#3f2e21';
    ctx.font = '700 40px Arial, sans-serif';
    ctx.fillText('SARI-SARI STORE', 512, 178);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeYeroTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#9e928b';
    ctx.fillRect(0, 0, 512, 256);

    for (let x = 0; x < 512; x += 24) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x, 0, 10, 256);
      ctx.fillStyle = 'rgba(40,32,28,0.18)';
      ctx.fillRect(x + 12, 0, 10, 256);
    }

    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = 'rgba(124,68,42,0.28)';
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 512,
        Math.random() * 256,
        12 + Math.random() * 28,
        6 + Math.random() * 16,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(2, 1);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeConcreteFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#d4c9be';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 9000; i++) {
      const v = 185 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${v},${v - 8},${v - 16})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    ctx.strokeStyle = 'rgba(130,118,108,0.35)';
    ctx.lineWidth = 3;
    for (let p = 128; p < 512; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeWoodPlankTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#733f20';
    ctx.fillRect(0, 0, 512, 256);

    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? '#68381b' : '#7b4525';
      ctx.fillRect(x, 0, 30, 256);
      ctx.fillStyle = '#472410';
      ctx.fillRect(x + 30, 0, 2, 256);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(2, 1);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRiceTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#e7e0d2' : '#ffffff';
      ctx.save();
      ctx.translate(Math.random() * 256, Math.random() * 256);
      ctx.rotate(Math.random() * Math.PI);
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeIceForSaleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 192);

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 182);

    // Subtle icy blue header strip
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(14, 14, 228, 56);

    ctx.fillStyle = '#0369a1';
    ctx.font = '900 44px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ICE', 128, 44);

    ctx.fillStyle = '#dc2626';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.fillText('FOR SALE', 128, 104);

    // Cute ice cubes graphic at bottom
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3;
    ctx.fillRect(88, 134, 30, 30);
    ctx.strokeRect(88, 134, 30, 30);
    ctx.fillRect(124, 140, 26, 26);
    ctx.strokeRect(124, 140, 26, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(94, 140, 8, 8);
    ctx.fillRect(129, 145, 7, 7);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // --- MATERIALS ---
  const floorMat = new THREE.MeshStandardMaterial({
    map: makeConcreteFloorTexture(),
    roughness: 0.88,
    metalness: 0.03,
  });

  const floorTrimMat = new THREE.MeshStandardMaterial({
    color: 0xb8aca0,
    roughness: 0.9,
    metalness: 0.03,
  });

  function makePaintedWallTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, 512, 512);
    // Layered brush strokes for rich painted finish
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,215,100,0.12)' : 'rgba(180,95,5,0.10)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 36 + Math.random() * 70, 4 + Math.random() * 7);
    }
    // Subtle weathering near bottom
    const grad = ctx.createLinearGradient(0, 380, 0, 512);
    grad.addColorStop(0, 'rgba(120,53,15,0)');
    grad.addColorStop(1, 'rgba(120,53,15,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 380, 512, 132);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const wallOrangeMat = new THREE.MeshStandardMaterial({
    map: makePaintedWallTexture(),
    roughness: 0.54,
    metalness: 0.03,
  });

  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: 0x522e18,
    roughness: 0.78,
    metalness: 0.04,
  });

  const woodPlankMat = new THREE.MeshStandardMaterial({
    map: makeWoodPlankTexture(),
    roughness: 0.76,
    metalness: 0.04,
  });

  const woodShelfMat = new THREE.MeshStandardMaterial({
    color: 0x9c5b2c,
    roughness: 0.72,
    metalness: 0.04,
  });

  const yeroMat = new THREE.MeshStandardMaterial({
    map: makeYeroTexture(),
    roughness: 0.56,
    metalness: 0.32,
  });

  const signBackMat = new THREE.MeshStandardMaterial({
    color: 0x9e8f82,
    roughness: 0.7,
    metalness: 0.05,
  });

  const signFaceMat = new THREE.MeshStandardMaterial({
    map: makeSignTexture(),
    roughness: 0.48,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const interiorBackMat = new THREE.MeshStandardMaterial({
    color: 0x291a12,
    roughness: 0.9,
  });

  const wireMeshMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.5,
    metalness: 0.6,
  });

  const glassCaseMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.42,
  });

  const sackMat = new THREE.MeshStandardMaterial({
    color: 0xf0ebe1,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const sackInnerMat = new THREE.MeshStandardMaterial({
    color: 0xd8cfc2,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  const riceMat = new THREE.MeshStandardMaterial({
    map: makeRiceTexture(),
    roughness: 0.85,
    metalness: 0.02,
  });

  const crateRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.48,
    metalness: 0.06,
  });

  const crateGreenMat = new THREE.MeshStandardMaterial({
    color: 0x059669,
    roughness: 0.48,
    metalness: 0.06,
  });



  function makeGcashLoadPaintTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d');

    // Deep GCash blue painted background
    ctx.fillStyle = '#0062e6';
    ctx.fillRect(0, 0, 512, 320);

    // Subtle painted brush/wood plank texture overlay
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, 0, 2, 320);
    }
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,30,90,0.06)';
      ctx.fillRect(Math.random() * 512, Math.random() * 320, 30 + Math.random() * 50, 3 + Math.random() * 5);
    }

    // White outer border
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 312);

    // --- LEFT SIDE: GCASH + MANEKI-NEKO CAT ---
    // Top G)) GCash logo
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(38, 42, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0062e6';
    ctx.font = '900 24px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('G', 38, 43);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GCash', 64, 42);

    ctx.fillStyle = '#fde047';
    ctx.font = '900 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AVAILABLE HERE', 102, 74);

    // Red CASH IN | CASH OUT banner
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(14, 88, 176, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px Arial, sans-serif';
    ctx.fillText('CASH IN | CASH OUT', 102, 102);

    // Small GCash label above cat
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText('G  GCash', 102, 134);
    ctx.font = 'bold 9px Arial, sans-serif';
    ctx.fillText('AVAILABLE HERE', 102, 146);

    // Cute white lucky cat (Maneki-neko)
    // White crescent platform
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(102, 274, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cat body
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(102, 240, 38, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cat head
    ctx.beginPath();
    ctx.ellipse(102, 198, 40, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cat ears
    ctx.beginPath();
    ctx.moveTo(68, 184);
    ctx.lineTo(74, 154);
    ctx.lineTo(94, 172);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(136, 184);
    ctx.lineTo(130, 154);
    ctx.lineTo(110, 172);
    ctx.closePath();
    ctx.fill();

    // Inner blue ears
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.moveTo(73, 180);
    ctx.lineTo(77, 162);
    ctx.lineTo(89, 173);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(131, 180);
    ctx.lineTo(127, 162);
    ctx.lineTo(115, 173);
    ctx.closePath();
    ctx.fill();

    // Blue collar & gold bell
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(102, 212, 26, 0.35, Math.PI - 0.35);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(102, 238, 7, 0, Math.PI * 2);
    ctx.fill();

    // Cat face (eyes, nose, mouth)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(88, 196, 3.5, 0, Math.PI * 2);
    ctx.arc(116, 196, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(102, 203, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Waving right paw
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(142, 214, 11, 16, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2;
    ctx.stroke();

    // --- RIGHT SIDE: LOAD NA DITO! + TELCO LOGOS ---
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOAD NA DITO!', 352, 42);

    // White telco box
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(204, 68, 292, 168);

    // 1. TNT (Top-left)
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(216, 110);
    ctx.lineTo(246, 82);
    ctx.lineTo(286, 94);
    ctx.lineTo(276, 134);
    ctx.lineTo(228, 136);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 20px Arial, sans-serif';
    ctx.fillText('TNT', 252, 112);

    // 2. TM (Top-center)
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.fillText('t', 332, 114);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('m', 356, 116);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(356, 90, 7, 0, Math.PI * 2);
    ctx.fill();

    // 3. SUN (Top-right)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(442, 92, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText('SUN', 442, 118);

    // 4. Smart (Bottom-left)
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.moveTo(214, 206);
    ctx.lineTo(224, 174);
    ctx.lineTo(234, 206);
    ctx.closePath();
    ctx.fill();
    ctx.font = '900 18px Arial, sans-serif';
    ctx.fillText('Smart', 264, 194);

    // 5. Globe (Bottom-center)
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(326, 192, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 17px Arial, sans-serif';
    ctx.fillText('Globe', 364, 194);

    // 6. DITO (Bottom-right)
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 24px Arial, sans-serif';
    ctx.fillText('DITO', 442, 194);

    // Bottom ALL NETWORKS AVAILABLE HERE
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText('ALL NETWORKS', 352, 260);
    ctx.fillText('AVAILABLE HERE', 352, 288);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const gcashLoadPaintMat = new THREE.MeshStandardMaterial({
    map: makeGcashLoadPaintTexture(),
    roughness: 0.62,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const iceSignMat = new THREE.MeshStandardMaterial({
    map: makeIceForSaleTexture(),
    roughness: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const palette = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xec4899, 0xfde047, 0x06b6d4, 0xf8fafc];
  const itemMats = palette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.44, metalness: 0.1 })
  );

  // --- CLEAN FLOOR / SIDEWALK PAD ---
  const floorGroup = new THREE.Group();
  floorGroup.name = 'concrete_floor';

  const floorSub = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.05, 4.8),
    floorTrimMat
  );
  floorSub.position.set(0, 0.025, 0.2);
  floorSub.receiveShadow = true;
  floorGroup.add(floorSub);

  const floorTop = new THREE.Mesh(
    new THREE.BoxGeometry(7.35, 0.07, 4.55),
    floorMat
  );
  floorTop.position.set(0, 0.085, 0.2);
  floorTop.receiveShadow = true;
  floorGroup.add(floorTop);

  root.add(floorGroup);
  const floorTopY = 0.12;

  // --- STORE BUILDING ---
  const storeGroup = new THREE.Group();
  storeGroup.name = 'store_structure';

  const storeW = 5.8;
  const storeH = 3.15;
  const storeD = 2.4;
  const storeZ = -0.65;
  const frontZ = storeZ + storeD * 0.5;
  const backZ = storeZ - storeD * 0.5;
  const counterY = floorTopY + 1.15;

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(storeW, storeH, 0.14),
    interiorBackMat
  );
  backWall.position.set(0, floorTopY + storeH * 0.5, backZ + 0.07);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  storeGroup.add(backWall);

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, storeH, storeD - 0.14),
      wallOrangeMat
    );
    sideWall.position.set(side * (storeW * 0.5 - 0.08), floorTopY + storeH * 0.5, storeZ + 0.07);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    storeGroup.add(sideWall);
  }

  const pillarW = 0.68;
  for (const side of [-1, 1]) {
    const px = side * (storeW * 0.5 - pillarW * 0.5);
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(pillarW, storeH, 0.18),
      wallOrangeMat
    );
    pillar.position.set(px, floorTopY + storeH * 0.5, frontZ - 0.09);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    storeGroup.add(pillar);

    if (side === 1) {
      const iceSign = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), iceSignMat);
      iceSign.position.set(px, floorTopY + 1.90, frontZ + 0.005);
      storeGroup.add(iceSign);
    }
  }

  const winW = storeW - pillarW * 2;

  const lowerWall = new THREE.Mesh(
    new THREE.BoxGeometry(winW, counterY - floorTopY, 0.16),
    woodPlankMat
  );
  lowerWall.position.set(0, floorTopY + (counterY - floorTopY) * 0.5, frontZ - 0.08);
  lowerWall.castShadow = true;
  lowerWall.receiveShadow = true;
  storeGroup.add(lowerWall);

  // Painted GCash & Load mural directly on lower wall behind the bench ("tapat ng bangko")
  const gcashLoadSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.90),
    gcashLoadPaintMat
  );
  gcashLoadSign.position.set(1.34, floorTopY + 0.64, frontZ + 0.006);
  storeGroup.add(gcashLoadSign);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(winW + 0.24, 0.09, 0.56),
    woodShelfMat
  );
  counterTop.position.set(0, counterY, frontZ + 0.05);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  storeGroup.add(counterTop);

  const headerBeam = new THREE.Mesh(
    new THREE.BoxGeometry(winW, 0.18, 0.18),
    woodDarkMat
  );
  headerBeam.position.set(0, floorTopY + storeH - 0.09, frontZ - 0.09);
  storeGroup.add(headerBeam);

  // Interior back wall right behind the shelves so goods sit flush against the wall
  const shelfBackWall = new THREE.Mesh(
    new THREE.BoxGeometry(winW + 0.1, storeH - (counterY - floorTopY), 0.10),
    woodPlankMat
  );
  shelfBackWall.position.set(0, counterY + (storeH - (counterY - floorTopY)) * 0.5, frontZ - 1.14);
  shelfBackWall.receiveShadow = true;
  storeGroup.add(shelfBackWall);

  for (const dx of [-1.18, 1.18]) {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, storeH - (counterY - floorTopY) - 0.18, 0.12),
      woodDarkMat
    );
    mullion.position.set(dx, counterY + (floorTopY + storeH - 0.18 - counterY) * 0.5, frontZ - 0.16);
    storeGroup.add(mullion);
  }

  const meshZ = frontZ - 1.07;
  for (let gx = -winW * 0.5 + 0.2; gx <= winW * 0.5 - 0.2; gx += 0.22) {
    const vWire = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 1.8, 0.012),
      wireMeshMat
    );
    vWire.position.set(gx, counterY + 0.95, meshZ);
    storeGroup.add(vWire);
  }
  for (let gy = counterY + 0.2; gy <= floorTopY + storeH - 0.2; gy += 0.22) {
    const hWire = new THREE.Mesh(
      new THREE.BoxGeometry(winW - 0.1, 0.012, 0.012),
      wireMeshMat
    );
    hWire.position.set(0, gy, meshZ);
    storeGroup.add(hWire);
  }

  root.add(storeGroup);

  // --- CORRUGATED YERO AWNING & SIGNBOARD ---
  const roofGroup = new THREE.Group();
  roofGroup.name = 'roof_and_sign';
  const roofY = floorTopY + storeH;

  const flatRoof = new THREE.Mesh(
    new THREE.BoxGeometry(storeW + 0.2, 0.08, storeD),
    yeroMat
  );
  flatRoof.position.set(0, roofY + 0.04, storeZ);
  flatRoof.castShadow = true;
  roofGroup.add(flatRoof);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(storeW + 0.55, 0.07, 0.92),
    yeroMat
  );
  awning.position.set(0, roofY - 0.06, frontZ + 0.34);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  roofGroup.add(awning);

  const signW = 4.45;
  const signH = 0.92;
  const signY = roofY + 0.42 + signH * 0.5;
  const signZ = frontZ - 0.05;

  const signBack = new THREE.Mesh(
    new THREE.BoxGeometry(signW, signH, 0.10),
    signBackMat
  );
  signBack.position.set(0, signY, signZ);
  signBack.castShadow = true;
  roofGroup.add(signBack);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(signW - 0.04, signH - 0.04),
    signFaceMat
  );
  signFace.position.set(0, signY, signZ + 0.054);
  roofGroup.add(signFace);

  root.add(roofGroup);

  // --- ORGANIZED SHELVES, REALISTIC CHICHIRYA, CANNED GOODS & BASKETS ---
  const goodsGroup = new THREE.Group();
  goodsGroup.name = 'store_goods';

  function makeChipBagTexture(bgHex, accentHex, title, chipCol = '#fde047') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 176;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 176);

    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.moveTo(0, 118);
    ctx.quadraticCurveTo(64, 92, 128, 118);
    ctx.lineTo(128, 162);
    ctx.lineTo(0, 162);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(0, 0, 128, 12);
    ctx.fillRect(0, 164, 128, 12);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 22, 104, 34);
    ctx.fillStyle = bgHex;
    ctx.font = '900 20px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 64, 39);

    ctx.fillStyle = chipCol;
    for (const [cx, cy, r] of [[44, 96, 15], [76, 104, 17], [58, 122, 14]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeBiscuitPackTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 128, 160);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, 128, 22);
    ctx.fillRect(0, 138, 128, 22);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 32, 108, 96);
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Biscuits', 64, 82);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeCanLabelTexture(bgHex, bandHex, emblemHex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = bandHex;
    ctx.fillRect(0, 0, 128, 30);
    ctx.fillStyle = emblemHex;
    ctx.beginPath();
    ctx.arc(64, 72, 24, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeMiniBoxTexture(bgHex, ringHex) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 96, 96);
    ctx.strokeStyle = ringHex;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(48, 48, 22, 0, Math.PI * 2);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function addCrimpAndShine(ctx, w, h) {
    // Foil crimp seals top & bottom
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 16, w, 16);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let x = 4; x < w; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 16);
      ctx.moveTo(x, h - 16);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    // Glossy plastic highlight
    const shine = ctx.createLinearGradient(0, 0, w, h);
    shine.addColorStop(0.14, 'rgba(255,255,255,0)');
    shine.addColorStop(0.24, 'rgba(255,255,255,0.25)');
    shine.addColorStop(0.34, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, h);
  }

  function makeNovaTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    // Deep red background
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 256, 320);

    // Bottom golden multigrain chips pile
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 225, 256, 95);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#fbbf24';
      ctx.save();
      ctx.translate(15 + (i * 29) % 230, 232 + ((i * 17) % 75));
      ctx.rotate((i % 5) * 0.35);
      ctx.fillRect(-16, -10, 32, 20);
      ctx.restore();
    }

    // Magenta diagonal ribbon
    ctx.fillStyle = '#db2777';
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.lineTo(256, 128);
    ctx.lineTo(256, 154);
    ctx.lineTo(0, 268);
    ctx.closePath();
    ctx.fill();

    // Big orange tilted triangle
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(46, 110);
    ctx.lineTo(212, 68);
    ctx.lineTo(74, 248);
    ctx.closePath();
    ctx.fill();

    // Jack 'n Jill badge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(92, 34, 72, 20);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(92, 34, 72, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("JACK'n JILL", 128, 48);

    // Bold white italic "Nova"
    ctx.save();
    ctx.translate(132, 134);
    ctx.rotate(-0.34);
    ctx.font = 'italic 900 54px Georgia, serif';
    ctx.fillStyle = '#7f1d1d';
    ctx.fillText('Nova', 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Nova', 0, 0);
    ctx.restore();

    // Country Cheddar circle badge
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(192, 248, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 12px Arial, sans-serif';
    ctx.fillText('COUNTRY', 192, 244);
    ctx.fillText('CHEDDAR', 192, 258);

    addCrimpAndShine(ctx, 256, 320);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePiattosTexture(navyHex = '#0b1d51', hexHex = '#1d4ed8', flavor = 'CHEESE') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    ctx.fillStyle = navyHex;
    ctx.fillRect(0, 0, 256, 320);

    // Bottom golden potato crisps & cheese
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(0, 235);
    ctx.lineTo(256, 205);
    ctx.lineTo(256, 320);
    ctx.lineTo(0, 320);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fde047';
      ctx.beginPath();
      ctx.ellipse(25 + (i * 31) % 210, 235 + (i * 19) % 68, 22, 14, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Hexagon
    ctx.beginPath();
    const cx = 128, cy = 140, hr = 64;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 6;
      const px = cx + Math.cos(a) * hr;
      const py = cy + Math.sin(a) * hr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = hexHex;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#facc15';
    ctx.stroke();

    // Soft glow behind "Piattos"
    const glow = ctx.createRadialGradient(128, 138, 10, 128, 138, 72);
    glow.addColorStop(0, 'rgba(255,255,255,0.92)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(30, 82, 196, 110);

    // Jack 'n Jill badge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(92, 34, 72, 20);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(92, 34, 72, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("JACK'n JILL", 128, 48);

    // "Piattos" cursive-bold
    ctx.save();
    ctx.translate(128, 142);
    ctx.rotate(-0.18);
    ctx.font = 'italic 900 44px Georgia, serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fde047';
    ctx.strokeText('Piattos', 0, 0);
    ctx.fillStyle = '#dc2626';
    ctx.fillText('Piattos', 0, 0);
    ctx.restore();

    // Flavor label
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText(flavor, 128, 258);

    addCrimpAndShine(ctx, 256, 320);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeOishiTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    // Vertical red & yellow stripes
    for (let x = 0; x < 256; x += 24) {
      ctx.fillStyle = (x / 24) % 2 === 0 ? '#dc2626' : '#facc15';
      ctx.fillRect(x, 0, 24, 320);
    }

    // White-bordered center window
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(38, 44, 180, 232);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(38, 44, 180, 232);

    // Prawn cracker sticks inside window
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
      ctx.save();
      ctx.translate(54 + (i * 23) % 148, 58 + (i * 19) % 200);
      ctx.rotate((i % 4) * 0.45);
      ctx.fillRect(-16, -4, 32, 8);
      ctx.restore();
    }

    // "Oishi" bold red with white outline
    ctx.textAlign = 'center';
    ctx.font = '900 50px Arial, sans-serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('Oishi', 128, 92);
    ctx.fillStyle = '#dc2626';
    ctx.fillText('Oishi', 128, 92);

    // "Prawn Crackers"
    ctx.font = 'italic 900 22px Arial, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('Prawn', 128, 124);
    ctx.strokeText('Crackers', 128, 148);
    ctx.fillStyle = '#111827';
    ctx.fillText('Prawn', 128, 124);
    ctx.fillText('Crackers', 128, 148);

    // Stylized red shrimp/prawn curve
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(138, 212, 34, -0.8, 1.8);
    ctx.stroke();

    addCrimpAndShine(ctx, 256, 320);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const chipMats = [
    new THREE.MeshPhysicalMaterial({ map: makeOishiTexture(), roughness: 0.18, metalness: 0.10, clearcoat: 0.94, clearcoatRoughness: 0.10 }),
    new THREE.MeshPhysicalMaterial({ map: makeNovaTexture(), roughness: 0.18, metalness: 0.10, clearcoat: 0.94, clearcoatRoughness: 0.10 }),
    new THREE.MeshPhysicalMaterial({ map: makePiattosTexture('#0b1d51', '#1d4ed8', 'CHEESE'), roughness: 0.18, metalness: 0.10, clearcoat: 0.94, clearcoatRoughness: 0.10 }),
    new THREE.MeshPhysicalMaterial({ map: makePiattosTexture('#14532d', '#16a34a', 'SOUR CREAM'), roughness: 0.18, metalness: 0.10, clearcoat: 0.94, clearcoatRoughness: 0.10 }),
    new THREE.MeshPhysicalMaterial({ map: makeNovaTexture(), roughness: 0.18, metalness: 0.10, clearcoat: 0.94, clearcoatRoughness: 0.10 }),
    new THREE.MeshPhysicalMaterial({ map: makeBiscuitPackTexture(), roughness: 0.28, metalness: 0.08, clearcoat: 0.75, clearcoatRoughness: 0.18 }),
  ];

  // Sculpted Puffy Plastic Pillow-Bag Geometry (with flared top/bottom foil crimps)
  function createPillowBagGeometry(w = 0.25, h = 0.33, d = 0.09) {
    const geo = new THREE.BoxGeometry(w, h, d, 8, 14, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      const ny = y / (h * 0.5);
      const nx = x / (w * 0.5);

      if (Math.abs(ny) > 0.80) {
        // Flared flat foil crimp at top and bottom
        z *= 0.10;
        x *= 1.09;
      } else {
        // Air-filled puffy pillow bulge in center, slight waist near crimps
        const puff = Math.cos(ny * Math.PI * 0.52) * Math.cos(nx * Math.PI * 0.42);
        z *= 0.22 + puff * 1.22;
        x *= 0.96 + Math.abs(ny) * 0.06;
        z += Math.sin(nx * 5.0 + ny * 4.0) * 0.004;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const pillowBagGeo = createPillowBagGeometry(0.25, 0.33, 0.09);
  const stripHangerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, transparent: true, opacity: 0.85 });

  // --- SACHET TEXTURES (SURF, SUNSILK, PALMOLIVE) ---
  function makeSurfSachetTexture(isGreen = false) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    // Base red or fresh green background
    ctx.fillStyle = isGreen ? '#e2f5ea' : '#dc2626';
    ctx.fillRect(0, 0, 256, 320);

    // Top promo strip
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 14, 256, 26);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '900 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BUY 6 GET 1 FREE!', 128, 27);

    // Soft white/floral burst center
    const grad = ctx.createRadialGradient(128, 175, 16, 128, 175, 118);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, isGreen ? '#bbf7d0' : '#fce7f3');
    grad.addColorStop(1, isGreen ? '#16a34a' : '#dc2626');
    ctx.fillStyle = grad;
    ctx.fillRect(14, 48, 228, 250);

    // Floral petals / leaf accents at top of burst
    const petalCols = isGreen ? ['#22c55e', '#facc15', '#4ade80'] : ['#f43f5e', '#fb7185', '#facc15'];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = petalCols[i % petalCols.length];
      ctx.beginPath();
      ctx.arc(46 + i * 20, 74 + (i % 2) * 14, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden butterfly above Surf logo
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(122, 134, 12, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(138, 134, 12, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Bold blue "Surf" logo with white outline
    ctx.font = 'italic 900 64px Arial, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('Surf', 128, 184);
    ctx.fillStyle = '#0369a1';
    ctx.fillText('Surf', 128, 184);

    // Subtitle
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 20px Arial, sans-serif';
    ctx.fillText(isGreen ? 'Antibacterial' : 'Active Clean', 128, 232);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('CHERRY BLOSSOM', 128, 254);

    addCrimpAndShine(ctx, 256, 320);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSunsilkSachetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    // Vibrant pink gradient background
    const bg = ctx.createLinearGradient(0, 0, 256, 320);
    bg.addColorStop(0, '#ec4899');
    bg.addColorStop(0.5, '#f472b6');
    bg.addColorStop(1, '#db2777');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);

    // Glossy maroon hair swirl circle in center
    ctx.fillStyle = '#831843';
    ctx.beginPath();
    ctx.arc(138, 162, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Stylized dark-haired model on the left
    ctx.fillStyle = '#1c1008';
    ctx.beginPath();
    ctx.ellipse(42, 168, 34, 96, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(52, 92, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#be185d';
    ctx.fillRect(28, 120, 46, 86);

    // "UP TO 200%" badge top right
    ctx.fillStyle = '#9d174d';
    ctx.fillRect(172, 24, 72, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UP TO', 208, 35);
    ctx.font = '900 16px Arial, sans-serif';
    ctx.fillText('200%', 208, 51);

    // Bold white "sunsilk" text
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px Arial, sans-serif';
    ctx.fillText('sunsilk', 140, 158);

    // Right-side "SMOOTH & MANAGEABLE"
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px Arial, sans-serif';
    ctx.fillText('SMOOTH &', 194, 246);
    ctx.fillText('MANAGEABLE', 194, 266);

    addCrimpAndShine(ctx, 256, 320);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePalmoliveSachetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    // Vibrant Palmolive green background
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, 256, 320);

    // Dark green PALMOLIVE header box
    ctx.fillStyle = '#14532d';
    ctx.fillRect(14, 34, 146, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PALMOLIVE', 87, 57);

    // Yellow NATURALS banner
    ctx.fillStyle = '#eab308';
    ctx.fillRect(14, 80, 146, 22);
    ctx.fillStyle = '#14532d';
    ctx.font = '900 14px Arial, sans-serif';
    ctx.fillText('NATURALS', 87, 91);

    // Ultra Smooth text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('Ultra Smooth', 84, 134);
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('ALOE VERA', 84, 156);

    // Aloe vera leaf graphic on right
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(202, 112, 34, 16, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.ellipse(196, 132, 30, 14, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Golden serum drop
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(196, 178, 12, 0, Math.PI * 2);
    ctx.fill();

    // Bright yellow "50% More" badge
    ctx.fillStyle = '#facc15';
    ctx.fillRect(166, 206, 78, 68);
    ctx.fillStyle = '#14532d';
    ctx.font = 'italic 900 26px Arial, sans-serif';
    ctx.fillText('50%', 205, 230);
    ctx.font = 'italic bold 18px Arial, sans-serif';
    ctx.fillText('More', 205, 256);

    // White pill bottom left
    ctx.fillStyle = '#14532d';
    ctx.fillRect(18, 224, 132, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('SHAMPOO', 84, 237);

    addCrimpAndShine(ctx, 256, 320);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const sachetMats = [
    new THREE.MeshPhysicalMaterial({ map: makeSurfSachetTexture(false), roughness: 0.22, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.14 }),
    new THREE.MeshPhysicalMaterial({ map: makeSunsilkSachetTexture(), roughness: 0.20, metalness: 0.12, clearcoat: 0.88, clearcoatRoughness: 0.12 }),
    new THREE.MeshPhysicalMaterial({ map: makePalmoliveSachetTexture(), roughness: 0.22, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.14 }),
  ];

  // Thin flat foil-plastic sachet geometry
  const sachetGeo = new THREE.BoxGeometry(0.21, 0.23, 0.018);

  // --- DETAILED SHELF BRAND TEXTURES (FACING +Z) ---
  function makeArgentinaTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 512, 256);

    // Gold top & bottom rim bands
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 512, 30);
    ctx.fillRect(0, 226, 512, 30);

    // Center white emblem focused at u=0.5 (x=256)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(256, 128, 128, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#facc15';
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.font = '900 36px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARGENTINA', 256, 108);

    ctx.fillStyle = '#111827';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText('CORNED BEEF', 256, 148);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSardinesTexture(bgHex, badgeHex, brandName, subHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = subHex;
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillRect(0, 230, 512, 26);

    // Bold center oval at x=256
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(256, 128, 122, 64, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = badgeHex;
    ctx.stroke();

    ctx.fillStyle = badgeHex;
    ctx.font = '900 48px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brandName, 256, 112);

    ctx.fillStyle = '#111827';
    ctx.font = '900 20px Arial, sans-serif';
    ctx.fillText('SARDINES', 256, 156);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeDatuPutiLabelTexture(topBandHex, ovalHex, subText) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = topBandHex;
    ctx.fillRect(0, 0, 512, 46);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 210, 512, 46);

    // Center oval at x=256
    ctx.fillStyle = ovalHex;
    ctx.beginPath();
    ctx.ellipse(256, 128, 124, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DATU PUTI', 256, 108);

    ctx.fillStyle = '#fde047';
    ctx.font = '900 28px Arial, sans-serif';
    ctx.fillText(subText, 256, 152);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSauceLabelTexture(bgHex, boxHex, titleColor, title, sub) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = boxHex;
    ctx.fillRect(116, 36, 280, 184);
    ctx.lineWidth = 6;
    ctx.strokeStyle = titleColor;
    ctx.strokeRect(116, 36, 280, 184);

    ctx.fillStyle = titleColor;
    ctx.font = '900 36px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 104);

    ctx.fillStyle = '#111827';
    ctx.font = '900 24px Arial, sans-serif';
    ctx.fillText(sub, 256, 162);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGsmBlueLabelTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 0, 512, 134);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 182, 512, 74);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 44px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('G.S.M.', 256, 52);
    ctx.font = '900 38px Arial, sans-serif';
    ctx.fillText('BLUE', 256, 98);

    ctx.fillStyle = '#15803d';
    ctx.font = 'italic 900 30px Georgia, serif';
    ctx.fillText('Mojito', 256, 158);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGinebraLabelTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 228, 292);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(30, 30, 196, 46);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GINEBRA S. MIGUEL', 128, 53);

    // Classic red/gold emblem center
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(46, 90, 164, 120);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(128, 150, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText('GIN', 128, 150);

    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(30, 224, 196, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px Arial, sans-serif';
    ctx.fillText('700mL', 128, 251);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const cornedBeefMat = new THREE.MeshStandardMaterial({ map: makeArgentinaTexture(), roughness: 0.34 });
  const ligoSardineMat = new THREE.MeshStandardMaterial({ map: makeSardinesTexture('#b91c1c', '#dc2626', 'LIGO', '#e2e8f0'), roughness: 0.34 });
  const megaSardineMat = new THREE.MeshStandardMaterial({ map: makeSardinesTexture('#0284c7', '#1d4ed8', 'MEGA', '#e0f2fe'), roughness: 0.34 });

  // Datu Puti bottles (Patis, Suka, Toyo)
  const patisGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x92400e, roughness: 0.16, transmission: 0.25 });
  const sukaGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.14, transmission: 0.45 });
  const toyoGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1008, roughness: 0.14, transmission: 0.15 });
  const patisLabelMat = new THREE.MeshStandardMaterial({ map: makeDatuPutiLabelTexture('#f59e0b', '#dc2626', 'PATIS'), roughness: 0.38 });
  const sukaLabelMat = new THREE.MeshStandardMaterial({ map: makeDatuPutiLabelTexture('#16a34a', '#15803d', 'SUKA'), roughness: 0.38 });
  const toyoLabelMat = new THREE.MeshStandardMaterial({ map: makeDatuPutiLabelTexture('#1d4ed8', '#111827', 'TOYO'), roughness: 0.38 });

  // Mang Tomas, Del Monte, UFC
  const mangTomasGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x78350f, roughness: 0.18 });
  const delMonteGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xea580c, roughness: 0.16 });
  const ufcGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.16 });
  const mangTomasLabelMat = new THREE.MeshStandardMaterial({ map: makeSauceLabelTexture('#facc15', '#ffffff', '#b91c1c', 'MANG TOMAS', 'All-Around Sarsa'), roughness: 0.36 });
  const delMonteLabelMat = new THREE.MeshStandardMaterial({ map: makeSauceLabelTexture('#ea580c', '#fef3c7', '#15803d', 'Del Monte', 'Sweet Chili'), roughness: 0.36 });
  const ufcLabelMat = new THREE.MeshStandardMaterial({ map: makeSauceLabelTexture('#facc15', '#fef3c7', '#dc2626', 'UFC', 'Banana Catsup'), roughness: 0.36 });

  // GSM Blue & Ginebra San Miguel
  const clearSpiritGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.12, metalness: 0.05, transmission: 0.50 });
  const gsmLabelMat = new THREE.MeshStandardMaterial({ map: makeGsmBlueLabelTexture(), roughness: 0.34 });
  const ginebraLabelMat = new THREE.MeshStandardMaterial({ map: makeGinebraLabelTexture(), roughness: 0.36, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const gsmCapMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3 });
  const whiteCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const yellowCapMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
  const redCapMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
  const greenCapMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 });

  // Candy Showcase & Jars materials
  const aluminumFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 });
  const clearShowcaseGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const blackLidMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.1 });
  const candyMats = [
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25 }), // Maxx Yellow
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25 }), // Maxx Red
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25 }), // Maxx Green
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 }), // Snow Bear White
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28 }), // Snow Bear Blue
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.28 }), // Frutos Pink
    new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.28 }), // Frutos Grape
  ];

  const shelf1Y = counterY + 0.44;
  const shelf2Y = counterY + 0.92;
  const shelf3Y = counterY + 1.40;
  const shelfZ = frontZ - 0.88;
  for (const sy of [shelf1Y, shelf2Y, shelf3Y]) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(winW - 0.12, 0.04, 0.44),
      woodShelfMat
    );
    shelf.position.set(0, sy, shelfZ);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    goodsGroup.add(shelf);
  }

  // Left Window Columns: Hanging Glossy Puffy Chichirya Strips ("Tali-tali")
  const leftSnackCols = [-2.02, -1.72, -1.42];
  leftSnackCols.forEach((hx, colIdx) => {
    const hangerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.58, 0.01), stripHangerMat);
    hangerStrip.position.set(hx, counterY + 1.04, frontZ - 0.22);
    goodsGroup.add(hangerStrip);

    for (let row = 0; row < 6; row++) {
      const matIdx = (colIdx + Math.floor(row / 2)) % 5;
      const bag = new THREE.Mesh(pillowBagGeo, chipMats[matIdx]);
      bag.position.set(
        hx + (row % 2 === 0 ? -0.006 : 0.006),
        counterY + 1.66 - row * 0.205,
        frontZ - 0.10 - row * 0.014
      );
      bag.rotation.x = -0.26;
      bag.rotation.y = (row % 2 === 0 ? 1 : -1) * 0.045;
      bag.rotation.z = (row % 2 === 0 ? -1 : 1) * 0.025;
      bag.castShadow = true;
      goodsGroup.add(bag);
    }
  });

  // Right Window Columns: Hanging Sachet Strips (Surf, Sunsilk, Palmolive)
  const rightSachetCols = [1.44, 1.74, 2.02];
  rightSachetCols.forEach((hx, colIdx) => {
    const hangerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.58, 0.008), stripHangerMat);
    hangerStrip.position.set(hx, counterY + 1.04, frontZ - 0.16);
    goodsGroup.add(hangerStrip);

    for (let row = 0; row < 6; row++) {
      const sachet = new THREE.Mesh(sachetGeo, sachetMats[colIdx]);
      sachet.position.set(
        hx,
        counterY + 1.68 - row * 0.225,
        frontZ - 0.12
      );
      sachet.rotation.x = -0.06;
      sachet.rotation.z = (row % 2 === 0 ? -1 : 1) * 0.015;
      sachet.castShadow = true;
      goodsGroup.add(sachet);
    }
  });

  // Top Shelf (shelf3Y): Large colorful snack boxes
  const bigCols = [-0.95, -0.58, -0.21, 0.16, 0.54, 0.92];
  bigCols.forEach((bx, i) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.38, 0.18),
      chipMats[i % 5]
    );
    box.position.set(bx, shelf3Y + 0.21, shelfZ - 0.06);
    box.castShadow = true;
    goodsGroup.add(box);
  });

  // Shelf 2 (shelf2Y): Argentina Corned Beef cans, Ligo/Mega Sardine pyramid, & Datu Puti Patis/Suka/Toyo (labels facing +Z)
  for (let cx = -1.06; cx <= -0.46; cx += 0.20) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.22, 16), cornedBeefMat);
    can.rotation.y = Math.PI;
    can.position.set(cx, shelf2Y + 0.13, shelfZ - 0.04);
    can.castShadow = true;
    goodsGroup.add(can);
  }

  const pyrRows = [
    { y: shelf2Y + 0.08, xs: [-0.14, 0.04, 0.22], mat: ligoSardineMat },
    { y: shelf2Y + 0.20, xs: [-0.05, 0.13], mat: megaSardineMat },
    { y: shelf2Y + 0.32, xs: [0.04], mat: ligoSardineMat },
  ];
  for (const pr of pyrRows) {
    for (const px of pr.xs) {
      const sardine = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.11, 16), pr.mat);
      sardine.rotation.y = Math.PI;
      sardine.position.set(px, pr.y, shelfZ - 0.04);
      goodsGroup.add(sardine);
    }
  }

  const datuPutiSpecs = [
    { x: 0.48, glass: patisGlassMat, label: patisLabelMat, cap: yellowCapMat },
    { x: 0.72, glass: sukaGlassMat, label: sukaLabelMat, cap: yellowCapMat },
    { x: 0.96, glass: toyoGlassMat, label: toyoLabelMat, cap: redCapMat },
  ];
  for (const dp of datuPutiSpecs) {
    const dpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.065, 0.18, 14), dp.glass);
    dpBody.position.set(dp.x, shelf2Y + 0.11, shelfZ - 0.04);
    goodsGroup.add(dpBody);

    const dpLab = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.066, 0.12, 14, 1, true), dp.label);
    dpLab.rotation.y = Math.PI;
    dpLab.position.set(dp.x, shelf2Y + 0.11, shelfZ - 0.04);
    goodsGroup.add(dpLab);

    const dpNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.060, 0.07, 14), dp.glass);
    dpNeck.position.set(dp.x, shelf2Y + 0.235, shelfZ - 0.04);
    goodsGroup.add(dpNeck);

    const dpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 12), dp.cap);
    dpCap.position.set(dp.x, shelf2Y + 0.285, shelfZ - 0.04);
    goodsGroup.add(dpCap);
  }

  // Shelf 1 (shelf1Y): Mang Tomas, Del Monte Sweet Chili, UFC Catsup, GSM Blue Mojito & Ginebra San Miguel (all labels facing +Z)
  const sauceSpecs = [
    { x: -1.02, glass: mangTomasGlassMat, label: mangTomasLabelMat, cap: yellowCapMat },
    { x: -0.78, glass: delMonteGlassMat, label: delMonteLabelMat, cap: greenCapMat },
    { x: -0.54, glass: ufcGlassMat, label: ufcLabelMat, cap: yellowCapMat },
    { x: -0.30, glass: mangTomasGlassMat, label: mangTomasLabelMat, cap: yellowCapMat },
  ];
  for (const sc of sauceSpecs) {
    const sb = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.21, 14), sc.glass);
    sb.position.set(sc.x, shelf1Y + 0.125, shelfZ - 0.04);
    goodsGroup.add(sb);

    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.059, 0.12, 14, 1, true), sc.label);
    sl.rotation.y = Math.PI;
    sl.position.set(sc.x, shelf1Y + 0.11, shelfZ - 0.04);
    goodsGroup.add(sl);

    const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.052, 0.09, 14), sc.glass);
    sn.position.set(sc.x, shelf1Y + 0.275, shelfZ - 0.04);
    goodsGroup.add(sn);

    const scap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.032, 12), sc.cap);
    scap.position.set(sc.x, shelf1Y + 0.335, shelfZ - 0.04);
    goodsGroup.add(scap);
  }

  // GSM Blue Mojito bottles (labels facing +Z)
  for (const gx of [0.02, 0.24, 0.46]) {
    const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.24, 14), clearSpiritGlassMat);
    gb.position.set(gx, shelf1Y + 0.14, shelfZ - 0.04);
    goodsGroup.add(gb);

    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.052, 0.16, 14, 1, true), gsmLabelMat);
    gl.rotation.y = Math.PI;
    gl.position.set(gx, shelf1Y + 0.13, shelfZ - 0.04);
    goodsGroup.add(gl);

    const gn = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.046, 0.07, 14), clearSpiritGlassMat);
    gn.position.set(gx, shelf1Y + 0.295, shelfZ - 0.04);
    goodsGroup.add(gn);

    const gcap = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.045, 12), gsmCapMat);
    gcap.position.set(gx, shelf1Y + 0.345, shelfZ - 0.04);
    goodsGroup.add(gcap);
  }

  // Ginebra San Miguel (kwatro kantos) bottles (label facing +Z)
  for (const jx of [0.74, 0.98]) {
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.24, 0.065), clearSpiritGlassMat);
    kb.position.set(jx, shelf1Y + 0.14, shelfZ - 0.04);
    goodsGroup.add(kb);

    const kl = new THREE.Mesh(new THREE.PlaneGeometry(0.082, 0.20), ginebraLabelMat);
    kl.position.set(jx, shelf1Y + 0.14, shelfZ - 0.006);
    goodsGroup.add(kl);

    const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.032, 0.07, 10), clearSpiritGlassMat);
    kn.position.set(jx, shelf1Y + 0.29, shelfZ - 0.04);
    goodsGroup.add(kn);

    const kcap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10), whiteCapMat);
    kcap.position.set(jx, shelf1Y + 0.34, shelfZ - 0.04);
    goodsGroup.add(kcap);
  }

  // Low-profile Aluminum & Slanted Glass Candy Showcase ("Estante ng Kendi") + Top Candy Jars
  const estanteGroup = new THREE.Group();
  const caseW = 0.78;
  const caseH = 0.24;
  const caseD = 0.28;
  const caseX = 1.02;
  const caseBaseY = counterY + 0.045;
  const caseZ = frontZ - 0.03;

  // Base & back dark aluminum plates
  const estBase = new THREE.Mesh(new THREE.BoxGeometry(caseW, 0.016, caseD), aluminumFrameMat);
  estBase.position.set(caseX, caseBaseY + 0.008, caseZ);
  estanteGroup.add(estBase);

  const estTop = new THREE.Mesh(new THREE.BoxGeometry(caseW, 0.016, caseD * 0.58), aluminumFrameMat);
  estTop.position.set(caseX, caseBaseY + caseH - 0.008, caseZ - caseD * 0.21);
  estanteGroup.add(estTop);

  // Dark aluminum frame posts & slanted front bars
  for (const sx of [caseX - caseW * 0.5 + 0.01, caseX + caseW * 0.5 - 0.01]) {
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.018, caseH, 0.018), aluminumFrameMat);
    backPost.position.set(sx, caseBaseY + caseH * 0.5, caseZ - caseD * 0.5 + 0.01);
    estanteGroup.add(backPost);

    const frontSlopeBar = new THREE.Mesh(new THREE.BoxGeometry(0.018, caseH * 1.12, 0.018), aluminumFrameMat);
    frontSlopeBar.position.set(sx, caseBaseY + caseH * 0.5, caseZ + caseD * 0.25);
    frontSlopeBar.rotation.x = -0.44;
    estanteGroup.add(frontSlopeBar);
  }

  // Horizontal aluminum divider bars
  for (const ry of [0.012, caseH * 0.52, caseH - 0.012]) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(caseW, 0.014, 0.014), aluminumFrameMat);
    hBar.position.set(caseX, caseBaseY + ry, caseZ + (caseD * 0.48) * (1 - ry / caseH * 0.85));
    estanteGroup.add(hBar);
  }

  // Middle inner shelf & compartment dividers
  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(caseW - 0.03, 0.012, caseD * 0.72), aluminumFrameMat);
  midShelf.position.set(caseX, caseBaseY + caseH * 0.50, caseZ - 0.02);
  estanteGroup.add(midShelf);

  for (const dx of [-0.19, 0.0, 0.19]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.008, caseH - 0.03, caseD * 0.65), clearShowcaseGlassMat);
    div.position.set(caseX + dx, caseBaseY + caseH * 0.5, caseZ - 0.02);
    estanteGroup.add(div);
  }

  // Slanted front & side clear glass panes
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(caseW - 0.02, caseH * 1.08, 0.008), clearShowcaseGlassMat);
  frontGlass.position.set(caseX, caseBaseY + caseH * 0.5, caseZ + caseD * 0.26);
  frontGlass.rotation.x = -0.44;
  estanteGroup.add(frontGlass);

  // Colorful wrapped candies (Maxx, Snow Bear, Frutos) inside compartments
  const compXs = [-0.28, -0.095, 0.095, 0.28];
  compXs.forEach((ox, cIdx) => {
    for (const tierY of [caseBaseY + 0.04, caseBaseY + caseH * 0.50 + 0.032]) {
      for (let p = 0; p < 7; p++) {
        const candy = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.014, 0.022, 4, 8),
          candyMats[(cIdx + p) % candyMats.length]
        );
        candy.position.set(
          caseX + ox + ((p % 3) - 1) * 0.034,
          tierY + Math.floor(p / 3) * 0.020,
          caseZ + ((p % 2) - 0.5) * 0.055
        );
        candy.rotation.set(p * 0.5, p * 0.9, p * 0.4);
        estanteGroup.add(candy);
      }
    }
  });

  // 4 Clear Candy Jars with Black Lids on top of the showcase
  for (let j = 0; j < 4; j++) {
    const jx = caseX - 0.27 + j * 0.18;
    const jy = caseBaseY + caseH;
    const jz = caseZ - caseD * 0.21;

    const jarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.115, 14), clearShowcaseGlassMat);
    jarBody.position.set(jx, jy + 0.058, jz);
    estanteGroup.add(jarBody);

    const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.022, 14), blackLidMat);
    jarLid.position.set(jx, jy + 0.122, jz);
    estanteGroup.add(jarLid);

    // Candies inside each jar
    for (let k = 0; k < 6; k++) {
      const jc = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 8, 6),
        candyMats[(j * 2 + k) % candyMats.length]
      );
      jc.position.set(
        jx + Math.cos(k * 1.3) * 0.022,
        jy + 0.025 + Math.floor(k / 3) * 0.026,
        jz + Math.sin(k * 1.3) * 0.022
      );
      estanteGroup.add(jc);
    }
  }

  goodsGroup.add(estanteGroup);

  // --- GOLDEN MANEKI-NEKO (LUCKY WAVING CAT) ON COUNTER ---
  function makeKobanTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, 128, 192);
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 108, 172);
    ctx.fillStyle = '#1f2937';
    ctx.font = '900 34px serif';
    ctx.textAlign = 'center';
    ctx.fillText('千', 64, 54);
    ctx.fillText('萬', 64, 104);
    ctx.fillText('兩', 64, 154);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildManekiNeko() {
    const cat = new THREE.Group();
    cat.name = 'golden_maneki_neko';

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd700,
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
    });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.12 });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.28, metalness: 0.45 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const kobanMat = new THREE.MeshStandardMaterial({ map: makeKobanTexture(), metalness: 0.72, roughness: 0.24 });

    // Gold coin mound base
    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.132, 0.048, 22), goldMat);
    baseDisc.position.y = 0.024;
    baseDisc.castShadow = true;
    cat.add(baseDisc);

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 14), goldMat);
      coin.position.set(Math.cos(a) * 0.102, 0.026, Math.sin(a) * 0.095);
      coin.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
      cat.add(coin);
    }

    // Plump sitting body & haunches
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 16), goldMat);
    torso.scale.set(1.02, 1.12, 0.92);
    torso.position.set(0, 0.118, 0);
    torso.castShadow = true;
    cat.add(torso);

    for (const sx of [-0.056, 0.056]) {
      const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), goldMat);
      haunch.scale.set(0.95, 1.08, 1.05);
      haunch.position.set(sx, 0.086, 0.022);
      cat.add(haunch);

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), goldMat);
      foot.scale.set(1.0, 0.72, 1.25);
      foot.position.set(sx, 0.056, 0.068);
      cat.add(foot);
    }

    // Teal bib
    const bib = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12, 0, Math.PI, 0, Math.PI * 0.65), tealMat);
    bib.position.set(0, 0.168, 0.042);
    bib.rotation.x = 0.35;
    cat.add(bib);

    // Red collar with white polka dots & gold bell
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 10, 22), redMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.184, 0.005);
    cat.add(collar);

    for (let d = -2; d <= 2; d++) {
      const ang = d * 0.42;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), whiteMat);
      dot.position.set(Math.sin(ang) * 0.070, 0.184, Math.cos(ang) * 0.070 + 0.005);
      cat.add(dot);
    }

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), goldMat);
    bell.position.set(0, 0.165, 0.074);
    cat.add(bell);

    // Head & ears
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.076, 18, 16), goldMat);
    head.scale.set(1.05, 0.96, 0.95);
    head.position.set(0, 0.242, 0.006);
    head.castShadow = true;
    cat.add(head);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.056, 12), goldMat);
      ear.position.set(side * 0.048, 0.308, 0.004);
      ear.rotation.z = -side * 0.28;
      cat.add(ear);

      const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.040, 10), redMat);
      innerEar.position.set(side * 0.048, 0.304, 0.014);
      innerEar.rotation.z = -side * 0.28;
      cat.add(innerEar);

      // Eyes + white glint
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), blackMat);
      eye.position.set(side * 0.028, 0.252, 0.070);
      cat.add(eye);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 6, 6), whiteMat);
      glint.position.set(side * 0.026, 0.255, 0.079);
      cat.add(glint);

      // Whiskers
      for (const wy of [0.236, 0.228]) {
        const whisk = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.0025, 0.0025), blackMat);
        whisk.position.set(side * 0.044, wy, 0.068);
        whisk.rotation.z = side * (wy > 0.23 ? 0.12 : -0.10);
        cat.add(whisk);
      }
    }

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), redMat);
    nose.position.set(0, 0.236, 0.079);
    cat.add(nose);

    // Right arm (viewer's left) holding gold Koban coin
    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.048, 6, 10), goldMat);
    rightArm.position.set(-0.072, 0.132, 0.042);
    rightArm.rotation.z = 0.52;
    rightArm.rotation.x = -0.35;
    cat.add(rightArm);

    const koban = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.088, 0.012), kobanMat);
    koban.position.set(-0.018, 0.108, 0.082);
    koban.rotation.z = 0.32;
    koban.rotation.x = -0.15;
    cat.add(koban);

    // Left arm (viewer's right) - ANIMATED WAVING PAW
    const wavingArmPivot = new THREE.Group();
    wavingArmPivot.name = 'waving_arm_pivot';
    wavingArmPivot.position.set(0.078, 0.168, 0.012);

    const armUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.062, 6, 10), goldMat);
    armUpper.position.set(0.016, 0.046, 0.012);
    armUpper.rotation.z = -0.20;
    armUpper.castShadow = true;
    wavingArmPivot.add(armUpper);

    const pawTip = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), goldMat);
    pawTip.scale.set(1.0, 1.15, 0.85);
    pawTip.position.set(0.024, 0.088, 0.016);
    wavingArmPivot.add(pawTip);

    const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), redMat);
    pawPad.position.set(0.024, 0.088, 0.030);
    wavingArmPivot.add(pawPad);

    cat.add(wavingArmPivot);
    cat.userData.wavingArmPivot = wavingArmPivot;

    return cat;
  }

  const manekiNeko = buildManekiNeko();
  manekiNeko.position.set(1.68, counterY + 0.045, frontZ + 0.14);
  manekiNeko.rotation.y = -0.18;
  goodsGroup.add(manekiNeko);

  root.add(goodsGroup);

  // --- FOREGROUND PROPS: CRATES, SCULPTED SAKO NG BIGAS & WOODEN BENCH ---
  const propsGroup = new THREE.Group();
  propsGroup.name = 'foreground_props';

  function makeCokeCrateDecalTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 256, 80);

    // Classic Coca-Cola white wave ribbon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(22, 58);
    ctx.bezierCurveTo(85, 74, 170, 44, 234, 56);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Coca-Cola', 128, 34);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSanMiguelCrateDecalTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#059669';
    ctx.fillRect(0, 0, 256, 80);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('San Miguel', 128, 28);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Brewery', 128, 54);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeCokeBottleLabelTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#18100c';
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 12, 256, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Coca-Cola', 128, 46);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRedHorseLabelTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, 256, 128);

    // Iconic Red Horse circle emblem
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(128, 64, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#dc2626';
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(128, 38, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.font = '900 18px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RED', 128, 62);
    ctx.fillText('HORSE', 128, 80);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const cokeCrateDecalMat = new THREE.MeshStandardMaterial({
    map: makeCokeCrateDecalTexture(),
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const sanMiguelCrateDecalMat = new THREE.MeshStandardMaterial({
    map: makeSanMiguelCrateDecalTexture(),
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const cokeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a0d08,
    roughness: 0.12,
    metalness: 0.06,
    transmission: 0.20,
  });

  const redHorseGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x451a03,
    roughness: 0.14,
    metalness: 0.08,
    transmission: 0.25,
  });

  const cokeBottleLabelMat = new THREE.MeshStandardMaterial({
    map: makeCokeBottleLabelTexture(),
    roughness: 0.35,
  });

  const redHorseLabelMat = new THREE.MeshStandardMaterial({
    map: makeRedHorseLabelTexture(),
    roughness: 0.35,
  });

  const cokeCapMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.25,
    metalness: 0.55,
  });

  const redHorseCapMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.72,
  });

  function addCrate(x, y, z, mat, decalMat, bottleMat, labelMat, capMat) {
    const cGroup = new THREE.Group();
    cGroup.position.set(x, y, z);

    const w = 0.62;
    const h = 0.34;
    const d = 0.46;
    const t = 0.026;
    const lowerH = 0.15;
    const rimH = 0.045;
    const winH = h - lowerH - rimH;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, d), mat);
    floor.position.y = 0.011;
    floor.castShadow = true;
    floor.receiveShadow = true;
    cGroup.add(floor);

    for (const sz of [-d * 0.5 + t * 0.5, d * 0.5 - t * 0.5]) {
      const lw = new THREE.Mesh(new THREE.BoxGeometry(w, lowerH, t), mat);
      lw.position.set(0, lowerH * 0.5, sz);
      lw.castShadow = true;
      lw.receiveShadow = true;
      cGroup.add(lw);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(w, rimH, t), mat);
      rim.position.set(0, h - rimH * 0.5, sz);
      rim.castShadow = true;
      cGroup.add(rim);
    }

    // Brand decal on front & left side of crate
    const frontDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.13), decalMat);
    frontDecal.position.set(0, lowerH * 0.5, d * 0.5 + 0.002);
    cGroup.add(frontDecal);

    const leftDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.12), decalMat);
    leftDecal.rotation.y = -Math.PI / 2;
    leftDecal.position.set(-w * 0.5 - 0.002, lowerH * 0.5, 0);
    cGroup.add(leftDecal);

    for (const sx of [-w * 0.5 + t * 0.5, w * 0.5 - t * 0.5]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(t, lowerH, d - t * 2), mat);
      sw.position.set(sx, lowerH * 0.5, 0);
      sw.castShadow = true;
      sw.receiveShadow = true;
      cGroup.add(sw);

      const sRim = new THREE.Mesh(new THREE.BoxGeometry(t, rimH, d - t * 2), mat);
      sRim.position.set(sx, h - rimH * 0.5, 0);
      sRim.castShadow = true;
      cGroup.add(sRim);
    }

    for (const sx of [-w * 0.5 + 0.035, w * 0.5 - 0.035]) {
      for (const sz of [-d * 0.5 + 0.035, d * 0.5 - 0.035]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.07), mat);
        post.position.set(sx, h * 0.5, sz);
        post.castShadow = true;
        cGroup.add(post);
      }
    }

    for (const sz of [-d * 0.5 + t * 0.5, d * 0.5 - t * 0.5]) {
      const midRib = new THREE.Mesh(new THREE.BoxGeometry(0.024, winH, t), mat);
      midRib.position.set(0, lowerH + winH * 0.5, sz);
      cGroup.add(midRib);
    }

    const cols = [-0.195, -0.065, 0.065, 0.195];
    const rows = [-0.125, 0.0, 0.125];
    for (const bx of cols) {
      for (const bz of rows) {
        const bBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.044, 0.046, 0.18, 10),
          bottleMat
        );
        bBody.position.set(bx, 0.022 + 0.09, bz);
        cGroup.add(bBody);

        const bLabel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.046, 0.046, 0.075, 10, 1, true),
          labelMat
        );
        bLabel.rotation.y = Math.PI;
        bLabel.position.set(bx, 0.022 + 0.11, bz);
        cGroup.add(bLabel);

        const bShoulder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.044, 0.055, 10),
          bottleMat
        );
        bShoulder.position.set(bx, 0.022 + 0.207, bz);
        cGroup.add(bShoulder);

        const bNeck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.02, 0.065, 10),
          bottleMat
        );
        bNeck.position.set(bx, 0.022 + 0.265, bz);
        cGroup.add(bNeck);

        const bCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.021, 0.021, 0.014, 10),
          capMat
        );
        bCap.position.set(bx, 0.022 + 0.302, bz);
        cGroup.add(bCap);
      }
    }

    propsGroup.add(cGroup);
  }

  // Left stack: Red Coca-Cola crates with Coke bottles
  addCrate(-2.45, floorTopY, frontZ + 0.38, crateRedMat, cokeCrateDecalMat, cokeGlassMat, cokeBottleLabelMat, cokeCapMat);
  addCrate(-2.45, floorTopY + 0.34, frontZ + 0.38, crateRedMat, cokeCrateDecalMat, cokeGlassMat, cokeBottleLabelMat, cokeCapMat);

  // Right stack: Green San Miguel Brewery crates with Red Horse Beer bottles
  addCrate(-1.76, floorTopY, frontZ + 0.38, crateGreenMat, sanMiguelCrateDecalMat, redHorseGlassMat, redHorseLabelMat, redHorseCapMat);
  addCrate(-1.76, floorTopY + 0.34, frontZ + 0.38, crateGreenMat, sanMiguelCrateDecalMat, redHorseGlassMat, redHorseLabelMat, redHorseCapMat);
  addCrate(-1.76, floorTopY + 0.68, frontZ + 0.38, crateGreenMat, sanMiguelCrateDecalMat, redHorseGlassMat, redHorseLabelMat, redHorseCapMat);

  // Sculpted Rice Sack ("sako ng bigas" with flared base ears, folds & rolled cuff)
  function buildRiceSack() {
    const sGroup = new THREE.Group();
    const h = 0.86;
    const sackGeo = new THREE.CylinderGeometry(0.31, 0.36, h, 28, 14, true);
    const pos = sackGeo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Normalized height t: 0 at bottom, 1 at top
      const t = (y + h * 0.5) / h;
      const angle = Math.atan2(z, x);

      // Flatten slightly front-to-back like a real woven sack
      z *= 0.72;

      // Bulge in the middle, pinch slightly near the rolled collar
      const bulge = 1.0 + Math.sin(t * Math.PI) * 0.14 - Math.sin(t * Math.PI * 2.0) * 0.04;
      x *= bulge;
      z *= bulge;

      // Flared bottom corner "ears" on left and right sides
      if (t < 0.25) {
        const earFactor = (1.0 - t / 0.25);
        const sideStretch = Math.pow(Math.abs(Math.cos(angle)), 2.5);
        x += Math.sign(x) * earFactor * sideStretch * 0.13;
        y -= earFactor * sideStretch * 0.02;
      }

      // Subtle natural fabric folds
      const wrinkle = Math.sin(angle * 4.0 + t * 7.0) * 0.015 + Math.cos(angle * 6.0 - t * 5.0) * 0.01;
      x += Math.cos(angle) * wrinkle;
      z += Math.sin(angle) * wrinkle;

      // Slight wavy top opening
      if (t > 0.88) {
        y += Math.sin(angle * 2.0 + 0.6) * 0.022;
      }

      pos.setXYZ(i, x, y, z);
    }
    sackGeo.computeVertexNormals();

    const bodyMesh = new THREE.Mesh(sackGeo, sackMat);
    bodyMesh.position.y = h * 0.5;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    sGroup.add(bodyMesh);

    // Closed bottom cap
    const bottomCap = new THREE.Mesh(
      new THREE.CircleGeometry(0.38, 24),
      sackInnerMat
    );
    bottomCap.rotation.x = Math.PI / 2;
    bottomCap.scale.set(1.15, 0.75, 1);
    bottomCap.position.y = 0.01;
    sGroup.add(bottomCap);

    // Rolled-down collar cuff around the top opening
    const cuffGeo = new THREE.TorusGeometry(0.30, 0.055, 14, 28);
    const cPos = cuffGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      let cx = cPos.getX(i);
      let cy = cPos.getY(i);
      let cz = cPos.getZ(i);
      const ang = Math.atan2(cy, cx);
      cy *= 0.72;
      cz += Math.sin(ang * 2.0 + 0.6) * 0.024 + Math.cos(ang * 5.0) * 0.008;
      cPos.setXYZ(i, cx, cy, cz);
    }
    cuffGeo.computeVertexNormals();

    const cuffMesh = new THREE.Mesh(cuffGeo, sackMat);
    cuffMesh.rotation.x = Math.PI / 2;
    cuffMesh.position.y = h - 0.03;
    cuffMesh.castShadow = true;
    sGroup.add(cuffMesh);

    // Rice mound visible inside the open sack
    const riceMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      riceMat
    );
    riceMound.scale.set(1.0, 0.35, 0.72);
    riceMound.position.y = h - 0.14;
    riceMound.receiveShadow = true;
    sGroup.add(riceMound);

    return sGroup;
  }

  const sack = buildRiceSack();
  sack.position.set(-1.10, floorTopY, frontZ + 0.56);
  propsGroup.add(sack);

  // Wooden bench ("bangko") rotated sideways on the right so it doesn't block the GCash/Load sign
  const benchGroup = new THREE.Group();
  benchGroup.position.set(2.62, floorTopY, frontZ + 0.98);
  benchGroup.rotation.y = Math.PI / 2;
  const benchTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.08, 0.48),
    woodShelfMat
  );
  benchTop.position.y = 0.46;
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  benchGroup.add(benchTop);

  for (const lx of [-0.6, 0.6]) {
    for (const lz of [-0.16, 0.16]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.46, 0.08),
        woodDarkMat
      );
      leg.position.set(lx, 0.23, lz);
      leg.castShadow = true;
      benchGroup.add(leg);
    }
  }
  propsGroup.add(benchGroup);

  root.add(propsGroup);

  const updateAnimation = (elapsed = 0) => {
    const wavePivot = manekiNeko.userData.wavingArmPivot;
    if (wavePivot) {
      // Smooth beckoning wave forward and back
      wavePivot.rotation.x = 0.22 + Math.sin(elapsed * 4.5) * 0.42;
      wavePivot.rotation.z = Math.cos(elapsed * 4.5) * 0.05;
    }
  };

  root.userData.parts = { floorGroup, storeGroup, roofGroup, goodsGroup, propsGroup, manekiNeko };
  root.userData.update = updateAnimation;

  let animElapsed = 0;
  let lastMs = null;
  root.onBeforeRender = (_renderer, _scene, _camera, geometry) => {
    if (!geometry || !geometry.attributes || !geometry.attributes.position) return;
    const now = performance.now();
    if (lastMs === null) lastMs = now;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    animElapsed += dt;
    updateAnimation(animElapsed);
  };

  return root;
}