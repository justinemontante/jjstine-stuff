export const ASSET_META = {
  id: 'tindahan_bigasan_at_feeds',
  label: 'Tindahan Bigasan, Trigo at Feeds (Gabled Stall)',
  category: 'environment',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  function makeTex(w, h, drawFn, repeat = false) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeDecalMat(tex) {
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }

  const floorTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c2bdb4';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const v = 160 + Math.floor(Math.random() * 44);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = 'rgba(70,65,58,0.22)';
    ctx.lineWidth = 4;
    for (let p = 128; p < 512; p += 128) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
    }
  }, true);

  const mintWoodTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#bce3cf';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = 'rgba(15,82,58,0.16)';
      ctx.fillRect(0, y, w, 3);
    }
    for (let i = 0; i < 350; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 90, 2);
    }
  }, true);

  const palletWoodTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9c6838';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(55,30,10,0.15)' : 'rgba(255,220,175,0.08)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 110, 2 + Math.random() * 3);
    }
  }, true);

  const greenYeroTex = makeTex(512, 256, (ctx, w, h) => {
    for (let x = 0; x < w; x += 16) {
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, '#14532d');
      g.addColorStop(0.5, '#228b4d');
      g.addColorStop(1, '#114424');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, h);
    }
  }, true);

  function makeGrainTexture(base, speck1, speck2) {
    return makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2000; i++) {
        ctx.fillStyle = i % 2 === 0 ? speck1 : speck2;
        ctx.save();
        ctx.translate(Math.random() * w, Math.random() * h);
        ctx.rotate(Math.random() * Math.PI);
        ctx.fillRect(-3, -1.5, 6, 3);
        ctx.restore();
      }
    });
  }

  // Woven poly sack body texture (subtle weave, clean color)
  function makeSackBodyTexture(bg, accent) {
    return makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 2;
      for (let y = 0; y < h; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.fillStyle = accent;
      ctx.fillRect(0, h - 42, w, 42);
    });
  }

  // Dedicated front curved label (covers front ~140 degrees so ZERO stretching!)
  function makeFrontSackGraphicTex(title, sub, bg, accent, textCol = '#0f172a') {
    return makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Woven lines
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 2;
      for (let y = 0; y < h; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // Top & bottom accent bands
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 26);
      ctx.fillRect(0, h - 34, w, 34);
      // Crisp white emblem card
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(14, 42, w - 28, 146, 18);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = accent;
      ctx.stroke();
      // Rice / Grain stalk icon
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(w / 2, 72, 14, 0, Math.PI * 2);
      ctx.fill();
      // Brand Title
      ctx.fillStyle = textCol;
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 124);
      // Subtitle
      ctx.fillStyle = accent;
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText(sub, w / 2, 162);
      // 25 KG footer
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText('25 KG NET WT.', w / 2, h - 11);
    });
  }

  function makePriceCardTex(name, price, bg = '#67e8f9') {
    return makeTex(192, 192, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name, w / 2, 34);
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 92px Arial, sans-serif';
      ctx.fillText(price, w / 2, 132);
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText('/ KILO', w / 2, 170);
    });
  }

  function makeCanLabelTex(brand, sub, bg, accent) {
    return makeTex(256, 160, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 22);
      ctx.fillRect(0, h - 22, w, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(28, 36, w - 56, 62);
      ctx.fillStyle = bg;
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(brand, w / 2, 78);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText(sub, w / 2, 124);
    });
  }

  // Sculpted Open Rolled-Cuff Sack with Unstretched Front Curved Label
  function createOpenSack(spec, heightScale = 1.0) {
    const g = new THREE.Group();
    const h = 0.48 * heightScale;
    const sackPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.145, 0.0),
      new THREE.Vector2(0.174, h * 0.35),
      new THREE.Vector2(0.164, h * 0.72),
      new THREE.Vector2(0.154, h * 0.92),
      new THREE.Vector2(0.18, h * 0.97),
      new THREE.Vector2(0.145, h * 0.94),
    ];
    const sackMat = new THREE.MeshStandardMaterial({
      map: makeSackBodyTexture(spec.bg, spec.accent),
      roughness: 0.82,
    });
    const sack = new THREE.Mesh(new THREE.LatheGeometry(sackPts, 20), sackMat);
    sack.castShadow = true;
    g.add(sack);

    // Front curved graphic decal (covers front 120 deg -> zero horizontal distortion!)
    const frontDecal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.176, 0.168, h * 0.62, 16, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
      makeDecalMat(makeFrontSackGraphicTex(spec.name, spec.sub, spec.bg, spec.accent, spec.textCol || '#0f172a'))
    );
    frontDecal.position.y = h * 0.48;
    frontDecal.rotation.y = Math.PI; // face +Z
    g.add(frontDecal);

    // Rolled cuff ring
    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.162, 0.022, 10, 22),
      new THREE.MeshStandardMaterial({ color: spec.cuff || '#f8fafc', roughness: 0.85 })
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = h * 0.96;
    g.add(cuff);

    // Heaped grain mound
    const grainMat = new THREE.MeshStandardMaterial({
      map: makeGrainTexture(spec.grainBase, spec.grain1, spec.grain2),
      roughness: 0.9,
    });
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), grainMat);
    mound.scale.y = 0.45;
    mound.position.y = h * 0.92;
    g.add(mound);

    // Price placard mounted on a thin wooden stick at the back rim (never hides label or mound!)
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6),
      new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 })
    );
    stick.position.set(0, h + 0.04, -0.05);
    g.add(stick);

    const placard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.175, 0.175),
      makeDecalMat(makePriceCardTex(spec.short, spec.price, spec.cardBg || '#67e8f9'))
    );
    placard.position.set(0, h + 0.13, -0.045);
    placard.rotation.x = -0.12;
    g.add(placard);

    return g;
  }

  // Sealed 25kg Pillow-Shaped Sack for Pallet Stack
  function createSealedSack(title, sub, bg, accent) {
    const geo = new THREE.BoxGeometry(0.56, 0.14, 0.36, 8, 4, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = Math.abs(x) / 0.28;
      pos.setY(i, y * (0.28 + 0.72 * Math.cos(nx * Math.PI * 0.45)));
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: makeFrontSackGraphicTex(title, sub, bg, accent, '#1e3a8a'),
      roughness: 0.78,
    });
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return m;
  }

  // Authentic Fuji Blue Dial Weighing Scale (Timbangan)
  function createTimbangan() {
    const g = new THREE.Group();
    const blueMetal = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.35, metalness: 0.45 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.25, metalness: 0.85 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.24), blueMetal);
    base.position.y = 0.03;
    g.add(base);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), blueMetal);
    body.position.y = 0.18;
    g.add(body);

    const dialRim = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.03, 24), chromeMat);
    dialRim.rotation.x = Math.PI / 2;
    dialRim.position.set(0, 0.19, 0.092);
    g.add(dialRim);

    const dialTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * 86, h / 2 + Math.sin(a) * 86);
        ctx.lineTo(w / 2 + Math.cos(a) * 102, h / 2 + Math.sin(a) * 102);
        ctx.stroke();
      }
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 6, h / 2 + 24);
      ctx.lineTo(w / 2 + 6, h / 2 + 24);
      ctx.lineTo(w / 2, 26);
      ctx.closePath();
      ctx.fill();
    });
    const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.105, 24), makeDecalMat(dialTex));
    dialFace.position.set(0, 0.19, 0.109);
    g.add(dialFace);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 10), chromeMat);
    neck.position.y = 0.33;
    g.add(neck);

    const pan = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.24), chromeMat);
    pan.position.y = 0.36;
    g.add(pan);
    return g;
  }

  // --- MATERIALS ---
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92 });
  const mintMat = new THREE.MeshStandardMaterial({ map: mintWoodTex, roughness: 0.78 });
  const darkGreenMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.68 });
  const palletMat = new THREE.MeshStandardMaterial({ map: palletWoodTex, roughness: 0.76 });
  const greenYeroMat = new THREE.MeshStandardMaterial({ map: greenYeroTex, roughness: 0.42, metalness: 0.55 });
  const steelTrussMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5, metalness: 0.65 });

  // --- DISTINCT OPEN-FRONT GABLED WAREHOUSE SILHOUETTE ---
  const W = 3.9;
  const D = 2.2;
  const wallH = 2.48;

  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.08, 2.7), floorMat);
  floor.position.set(0, 0.04, 0.1);
  floor.receiveShadow = true;
  root.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, 0.12), mintMat);
  backWall.position.set(0, 0.08 + wallH / 2, -D / 2 + 0.05);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  // Clean uniform timber half-side walls + front corner posts
  [-W / 2 + 0.07, W / 2 - 0.07].forEach((sx) => {
    const lowSide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, D), mintMat);
    lowSide.position.set(sx, 0.08 + 0.575, 0);
    lowSide.castShadow = true;
    root.add(lowSide);

    const postF = new THREE.Mesh(new THREE.BoxGeometry(0.13, wallH, 0.13), darkGreenMat);
    postF.position.set(sx, 0.08 + wallH / 2, D / 2 - 0.08);
    postF.castShadow = true;
    root.add(postF);
  });

  // Gabled A-Frame Corrugated Roof (raised cleanly above front beam!)
  const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, D + 0.55), greenYeroMat);
  leftSlope.position.set(-1.05, 0.08 + wallH + 0.34, 0.08);
  leftSlope.rotation.z = 0.28;
  leftSlope.castShadow = true;
  root.add(leftSlope);

  const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, D + 0.55), greenYeroMat);
  rightSlope.position.set(1.05, 0.08 + wallH + 0.34, 0.08);
  rightSlope.rotation.z = -0.28;
  rightSlope.castShadow = true;
  root.add(rightSlope);

  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, D + 0.6), darkGreenMat);
  ridgeCap.position.set(0, 0.08 + wallH + 0.68, 0.08);
  root.add(ridgeCap);

  // Exposed Front Steel Truss Beam
  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.09, 0.09), steelTrussMat);
  frontBeam.position.set(0, 0.08 + wallH - 0.02, D / 2 - 0.08);
  root.add(frontBeam);

  // Main Banner Mounted CLEANLY BELOW the Front Truss Beam (ZERO Roof Clipping!)
  const bannerTex = makeTex(1024, 200, (ctx, w, h) => {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BIGASAN, TRIGO AT FEEDS', w / 2, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('QUALITY RICE  |  POULTRY & HOG FEEDS  |  WHOLESALE & RETAIL', w / 2, 154);
  });
  const bannerBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.45, 0.46, 0.04),
    darkGreenMat
  );
  bannerBoard.position.set(0, 0.08 + wallH - 0.28, D / 2 - 0.06);
  root.add(bannerBoard);

  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 0.44), makeDecalMat(bannerTex));
  banner.position.set(0, 0.08 + wallH - 0.28, D / 2 - 0.038);
  root.add(banner);

  // --- 2-TIER STEPPED WOODEN DISPLAY STAND + 11 SCULPTED SACKS ---
  const backTier = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.26, 0.44), palletMat);
  backTier.position.set(-0.35, 0.08 + 0.13, 0.18);
  backTier.castShadow = true;
  root.add(backTier);

  const frontTier = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.44), palletMat);
  frontTier.position.set(-0.35, 0.08 + 0.06, 0.64);
  frontTier.castShadow = true;
  root.add(frontTier);

  const riceSacks = [
    { name: 'PANDAN', short: 'PANDAN', sub: 'PREMIUM RICE', price: '54', bg: '#16a34a', accent: '#14532d', grainBase: '#fefce8', grain1: '#fef9c3', grain2: '#fde68a', cardBg: '#67e8f9' },
    { name: 'JASMINE', short: 'JASMINE', sub: 'LONG GRAIN', price: '52', bg: '#facc15', accent: '#b45309', grainBase: '#fffbeb', grain1: '#fef3c7', grain2: '#fde68a', cardBg: '#67e8f9' },
    { name: 'DENORADO', short: 'DENORADO', sub: 'SPECIAL', price: '58', bg: '#dc2626', accent: '#991b1b', grainBase: '#fffdf5', grain1: '#fef3c7', grain2: '#e2e8f0', cardBg: '#ffffff' },
    { name: 'RC-160', short: 'RC-160', sub: 'WELL MILLED', price: '50', bg: '#0284c7', accent: '#1e3a8a', grainBase: '#f8fafc', grain1: '#e2e8f0', grain2: '#fef9c3', cardBg: '#ffffff' },
    { name: 'MALAGKIT', short: 'MALAGKIT', sub: 'GLUTINOUS', price: '62', bg: '#7c3aed', accent: '#4c1d95', grainBase: '#ffffff', grain1: '#f1f5f9', grain2: '#e2e8f0', cardBg: '#fde047' },
    { name: 'SINANDOMENG', short: 'SINANDOM', sub: 'CLASSIC', price: '48', bg: '#0d9488', accent: '#115e59', grainBase: '#fefce8', grain1: '#fef3c7', grain2: '#e2e8f0', cardBg: '#67e8f9' },
  ];

  const feedSacks = [
    { name: 'TRIGO', short: 'TRIGO', sub: 'WHOLE WHEAT', price: '38', bg: '#d97706', accent: '#78350f', grainBase: '#d97706', grain1: '#92400e', grain2: '#fbbf24', cardBg: '#fde047' },
    { name: 'B-MEG', short: 'INTEGRA', sub: 'CHICK BOOSTER', price: '42', bg: '#f8fafc', accent: '#dc2626', grainBase: '#ca8a04', grain1: '#a16207', grain2: '#fde047', cardBg: '#fde047' },
    { name: 'CORN', short: 'CRACKED', sub: 'MAIS / CORN', price: '36', bg: '#eab308', accent: '#854d0e', grainBase: '#facc15', grain1: '#ca8a04', grain2: '#fef08a', cardBg: '#fde047' },
    { name: 'PURINA', short: 'PURINA', sub: 'HOG GROWER', price: '45', bg: '#b91c1c', accent: '#111827', grainBase: '#78350f', grain1: '#451a03', grain2: '#a16207', cardBg: '#ffffff' },
    { name: 'DARAK', short: 'DARAK', sub: 'RICE BRAN', price: '28', bg: '#a16207', accent: '#451a03', grainBase: '#d6a86e', grain1: '#b48348', grain2: '#e6c594', cardBg: '#ffffff' },
  ];

  riceSacks.forEach((sp, i) => {
    const sk = createOpenSack(sp, 0.96);
    sk.position.set(-1.38 + i * 0.41, 0.08 + 0.12, 0.64);
    root.add(sk);
  });

  feedSacks.forEach((sp, i) => {
    const sk = createOpenSack(sp, 1.05);
    sk.position.set(-1.2 + i * 0.43, 0.08 + 0.26, 0.18);
    root.add(sk);
  });

  // --- CLEAN ALUMINUM RICE SCOOPS (TAKALAN) RESTING ON STEP ---
  const metalMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.22, metalness: 0.85 });
  [-0.95, -0.15, 0.55].forEach((sx) => {
    const scoop = new THREE.Group();
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.032, 0.11, 14, 1, false, 0, Math.PI * 1.25),
      metalMat
    );
    bowl.rotation.z = Math.PI / 2;
    scoop.add(bowl);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.075, 8), metalMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.x = -0.085;
    scoop.add(handle);
    scoop.position.set(sx, 0.08 + 0.15, 0.83);
    scoop.rotation.y = 0.35;
    root.add(scoop);
  });

  // --- RIGHT WOODEN PALLET + 4-LEGGED SCALE TABLE + FUJI TIMBANGAN ---
  const sidePallet = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.88), palletMat);
  sidePallet.position.set(1.42, 0.08 + 0.045, 0.44);
  sidePallet.castShadow = true;
  root.add(sidePallet);

  const s1 = createSealedSack('B-MEG', 'INTEGRA 1000', '#ffffff', '#dc2626');
  s1.position.set(1.42, 0.08 + 0.16, 0.46);
  root.add(s1);

  const s2 = createSealedSack('JASMINE', 'DENORADO 25KG', '#facc15', '#b45309');
  s2.position.set(1.42, 0.08 + 0.29, 0.46);
  s2.rotation.y = 0.08;
  root.add(s2);

  // Real 4-Legged Wooden Table for Timbangan (instead of solid cube!)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.045, 0.46), palletMat);
  tableTop.position.set(1.42, 0.08 + 0.56, -0.34);
  tableTop.castShadow = true;
  root.add(tableTop);
  const tableShelf = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.4), palletMat);
  tableShelf.position.set(1.42, 0.08 + 0.2, -0.34);
  root.add(tableShelf);
  [[-0.21, -0.18], [0.21, -0.18], [-0.21, 0.18], [0.21, 0.18]].forEach(([dx, dz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.05), palletMat);
    leg.position.set(1.42 + dx, 0.08 + 0.28, -0.34 + dz);
    leg.castShadow = true;
    root.add(leg);
  });

  const timbangan = createTimbangan();
  timbangan.position.set(1.42, 0.08 + 0.582, -0.34);
  root.add(timbangan);

  // --- BACK SHELVES WITH LABELED CANNED GOODS & COOKING OIL JUGS ---
  [0.08 + 1.05, 0.08 + 1.55].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.045, 0.34), palletMat);
    shelf.position.set(-0.15, sy, -D / 2 + 0.26);
    shelf.castShadow = true;
    root.add(shelf);
  });

  const canSpecs = [
    ['Argentina', 'CORNED BEEF', '#facc15', '#dc2626'],
    ['555', 'TUNA', '#1d4ed8', '#dc2626'],
    ['Ligo', 'SARDINES', '#b91c1c', '#1e3a8a'],
    ['Alaska', 'EVAP MILK', '#0284c7', '#dc2626'],
    ['Mega', 'SARDINES', '#15803d', '#eab308'],
  ];
  const canMats = canSpecs.map((cs) => new THREE.MeshStandardMaterial({
    map: makeCanLabelTex(cs[0], cs[1], cs[2], cs[3]),
    roughness: 0.35,
    metalness: 0.22,
  }));

  // Lower shelf: Labeled canned goods
  for (let i = 0; i < 12; i++) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.145, 16), canMats[i % canMats.length]);
    can.position.set(-1.35 + i * 0.215, 0.08 + 1.145, -D / 2 + 0.26);
    can.rotation.y = Math.PI;
    root.add(can);
  }

  // Upper shelf: Cooking oil bottles + tall cans
  for (let i = 0; i < 10; i++) {
    if (i < 5) {
      const jug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.072, 0.24, 16),
        new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.22 })
      );
      jug.position.set(-1.28 + i * 0.24, 0.08 + 1.69, -D / 2 + 0.26);
      root.add(jug);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.03, 12),
        new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
      );
      cap.position.set(-1.28 + i * 0.24, 0.08 + 1.825, -D / 2 + 0.26);
      root.add(cap);
    } else {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.145, 16), canMats[i % canMats.length]);
      can.position.set(-1.28 + i * 0.24, 0.08 + 1.645, -D / 2 + 0.26);
      can.rotation.y = Math.PI;
      root.add(can);
    }
  }

  return root;
}