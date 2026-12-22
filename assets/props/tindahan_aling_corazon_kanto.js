export const ASSET_META = {
  id: 'tindahan_aling_corazon_kanto',
  label: 'Tindahan ni Aling Corazon (Hipped Kanto & Bangko)',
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

  const greenClapboardTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#155e52';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 48) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, y, w, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, y + 4, w, 2);
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 28 + Math.random() * 80, 2);
    }
  }, true);

  const warmWoodTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#92572d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 550; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,215,170,0.08)' : 'rgba(42,20,6,0.13)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 140, 2 + Math.random() * 3);
    }
  }, true);

  const sidewalkTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c5bfb5';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const v = 165 + Math.floor(Math.random() * 44);
      ctx.fillStyle = `rgb(${v},${v - 4},${v - 8})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, true);

  const yeroRustTex = makeTex(512, 256, (ctx, w, h) => {
    for (let x = 0; x < w; x += 16) {
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, '#6b3e26');
      g.addColorStop(0.5, '#925e42');
      g.addColorStop(1, '#59331e');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, h);
    }
  }, true);

  function createPillowBagGeometry(w, h, d) {
    const geo = new THREE.BoxGeometry(w, h, d, 6, 10, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = (y / (h / 2) + 1) * 0.5;
      pos.setZ(i, z * (0.08 + 0.92 * Math.sin(ny * Math.PI)));
    }
    geo.computeVertexNormals();
    return geo;
  }

  function makeSachetOrChipTex(brand, bg, accent, sub) {
    return makeTex(192, 256, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 28, w, 28);
      if (brand === 'KOPIKO') {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.roundRect(16, 46, w - 32, 54, 16);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KOPIKO', w / 2, 84);
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(w / 2, 162, 34, 0, Math.PI);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(14, 44, w - 28, 76, 14);
        ctx.fill();
        ctx.fillStyle = bg;
        ctx.font = 'bold 30px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(brand, w / 2, 92);
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sub, w / 2, h - 8);
    });
  }

  function createWaistedBottle(brand, liquidCol, capCol, labelBg, labelFg) {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.044, 0.0),
      new THREE.Vector2(0.045, 0.12),
      new THREE.Vector2(0.036, 0.165),
      new THREE.Vector2(0.045, 0.215),
      new THREE.Vector2(0.034, 0.265),
      new THREE.Vector2(0.015, 0.305),
      new THREE.Vector2(0.015, 0.325),
    ];
    const bodyMat = new THREE.MeshStandardMaterial({
      color: liquidCol,
      roughness: 0.16,
      metalness: 0.06,
      transparent: brand === 'Sprite',
      opacity: brand === 'Sprite' ? 0.72 : 0.96,
    });
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), bodyMat));

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.017, 0.022, 16),
      new THREE.MeshStandardMaterial({ color: capCol, roughness: 0.35 })
    );
    cap.position.y = 0.33;
    g.add(cap);

    const lblTex = makeTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = labelBg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = labelFg;
      ctx.font = brand === 'Coca-Cola' ? 'italic bold 40px Georgia, serif' : 'bold 42px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brand, w / 2, h / 2 - 8);
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText('1.5 L', w / 2, h / 2 + 28);
    });
    const lbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0455, 0.0455, 0.088, 20, 1, true),
      new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.32 })
    );
    lbl.position.y = 0.095;
    lbl.rotation.y = Math.PI;
    g.add(lbl);
    return g;
  }

  function createCandyJar(brand, lidColor, accent, isWaferSticks = false) {
    const g = new THREE.Group();
    const glassMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.34, roughness: 0.12 });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.22, 20), glassMat);
    jar.position.y = 0.11;
    g.add(jar);

    if (isWaferSticks) {
      const stickMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.5 });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = i < 10 ? 0.064 : 0.028;
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.18, 8), stickMat);
        stick.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r);
        g.add(stick);
      }
    } else {
      const candyTex = makeTex(128, 128, (ctx, w, h) => {
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(0, 0, w, h);
        const cols = [accent, '#ffffff', '#facc15', '#22c55e'];
        for (let i = 0; i < 55; i++) {
          ctx.fillStyle = cols[i % cols.length];
          ctx.fillRect(Math.random() * (w - 16), Math.random() * (h - 10), 16, 9);
        }
      });
      const fill = new THREE.Mesh(
        new THREE.CylinderGeometry(0.082, 0.082, 0.17, 16),
        new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.6 })
      );
      fill.position.y = 0.095;
      g.add(fill);
    }

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.091, 0.091, 0.036, 20),
      new THREE.MeshStandardMaterial({ color: lidColor, roughness: 0.38 })
    );
    lid.position.y = 0.235;
    g.add(lid);

    const lblTex = makeTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#fffef9';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 14, w, 14);
      ctx.fillStyle = accent;
      ctx.font = 'bold 44px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brand, w / 2, h / 2 + 2);
    });
    const lbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.094, 0.094, 0.084, 20, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.38 })
    );
    lbl.position.y = 0.115;
    lbl.rotation.y = Math.PI;
    g.add(lbl);
    return g;
  }

  // --- ARCHITECTURAL MATERIALS ---
  const greenMat = new THREE.MeshStandardMaterial({ map: greenClapboardTex, roughness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({ map: warmWoodTex, roughness: 0.62 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3317', roughness: 0.68 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ map: yeroRustTex, roughness: 0.52, metalness: 0.42 });
  const interiorMat = new THREE.MeshStandardMaterial({ color: '#211712', roughness: 0.9 });

  // --- DISTINCT HIPPED-CANOPY KANTO SILHOUETTE + SIDE ESTANTE + FRONT BANGKO ---
  const W = 3.1;
  const H = 2.6;
  const D = 1.65;

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.08, 2.9), sidewalkMat);
  sidewalk.position.set(0.2, 0.04, 0.32);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.12), interiorMat);
  backWall.position.set(-0.15, 0.08 + H / 2, -D / 2);
  backWall.castShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, H, D), greenMat);
  leftWall.position.set(-0.15 - W / 2 + 0.07, 0.08 + H / 2, 0);
  leftWall.castShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, H, D), greenMat);
  rightWall.position.set(-0.15 + W / 2 - 0.07, 0.08 + H / 2, 0);
  rightWall.castShadow = true;
  root.add(rightWall);

  const topFascia = new THREE.Mesh(new THREE.BoxGeometry(W, 0.52, 0.12), greenMat);
  topFascia.position.set(-0.15, 0.08 + H - 0.26, D / 2 - 0.06);
  root.add(topFascia);

  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(W - 0.14, 0.92, 0.58), woodMat);
  counterBody.position.set(-0.15, 0.08 + 0.46, D / 2 - 0.28);
  counterBody.castShadow = true;
  root.add(counterBody);

  const counterLedge = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.07, 0.72), woodMat);
  counterLedge.position.set(-0.15, 0.08 + 0.94, D / 2 - 0.2);
  counterLedge.castShadow = true;
  root.add(counterLedge);

  // Hipped Canopy Roof (4-sided pyramid-style hipped top + extended front awning)
  const hipRoof = new THREE.Mesh(new THREE.ConeGeometry(2.45, 0.78, 4), roofMat);
  hipRoof.position.set(-0.15, 0.08 + H + 0.36, 0.02);
  hipRoof.rotation.y = Math.PI / 4;
  hipRoof.scale.set(1.08, 1, 0.78);
  hipRoof.castShadow = true;
  root.add(hipRoof);

  // Cantilevered front awning + diagonal wood struts
  const frontAwning = new THREE.Mesh(new THREE.BoxGeometry(W + 0.45, 0.05, 0.95), roofMat);
  frontAwning.position.set(-0.15, 0.08 + H - 0.1, D / 2 + 0.32);
  frontAwning.rotation.x = 0.26;
  frontAwning.castShadow = true;
  root.add(frontAwning);

  [-1.55, 1.25].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.85), darkWoodMat);
    strut.position.set(sx, 0.08 + H - 0.4, D / 2 + 0.18);
    strut.rotation.x = -0.58;
    root.add(strut);
  });

  // Wrap-around Wooden Bench (Bangko) in front
  const bangkoTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.05, 0.34), woodMat);
  bangkoTop.position.set(-0.65, 0.08 + 0.42, D / 2 + 0.45);
  bangkoTop.castShadow = true;
  root.add(bangkoTop);
  [-1.28, -0.02].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.28), darkWoodMat);
    leg.position.set(lx, 0.08 + 0.21, D / 2 + 0.45);
    root.add(leg);
  });

  // Right Side Glass-Front Display Showcase (Estante)
  const estanteFrame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.55, 0.48), darkWoodMat);
  estanteFrame.position.set(1.78, 0.08 + 0.775, 0.15);
  estanteFrame.castShadow = true;
  root.add(estanteFrame);
  const estanteGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 1.38),
    new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.28, roughness: 0.1 })
  );
  estanteGlass.position.set(1.78, 0.08 + 0.78, 0.395);
  root.add(estanteGlass);

  // --- SIGNAGE (FACING +Z) ---
  const mainSignTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f6eedc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5c3317';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#155e52';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TINDAHAN NI', w / 2, 92);
    ctx.fillStyle = '#b4351e';
    ctx.font = 'bold 74px Georgia, serif';
    ctx.fillText('ALING CORAZON', w / 2, 182);
  });
  const mainSign = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.42), makeDecalMat(mainSignTex));
  mainSign.position.set(-0.15, 0.08 + H - 0.26, D / 2 + 0.01);
  root.add(mainSign);

  const gcashTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#007dfe';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 76px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GCash', w / 2, 96);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('CASH IN / CASH OUT', w / 2, 156);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('E-LOAD ALL NETWORKS HERE', w / 2, 210);
  });
  const gcashSign = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.48), makeDecalMat(gcashTex));
  gcashSign.position.set(0.66, 0.08 + 0.48, D / 2 + 0.02);
  root.add(gcashSign);

  const mottoTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MALIIT MAN ANG TINDAHAN,', w / 2, 64);
    ctx.fillText('MALAKI ANG PANGARAP!', w / 2, 100);
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText('DISIPLINA + SIPAG + TIYAGA', w / 2, 168);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.fillText('= TAGUMPAY', w / 2, 212);
  });
  const mottoSign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), makeDecalMat(mottoTex));
  mottoSign.position.set(-0.75, 0.08 + 0.48, D / 2 + 0.02);
  root.add(mottoSign);

  // --- 6 CANDY JARS (Stick-O with visible wafer sticks + Stork, Maxx, Bazooka, Chocnut, Mentos) ---
  const jars = [
    ['Stick-O', '#dc2626', '#be185d', true],
    ['Stork', '#0284c7', '#0369a1', false],
    ['Maxx', '#2563eb', '#1d4ed8', false],
    ['Bazooka', '#ef4444', '#be123c', false],
    ['Chocnut', '#16a34a', '#92400e', false],
    ['Mentos', '#ea580c', '#0284c7', false],
  ];
  jars.forEach((j, idx) => {
    const jar = createCandyJar(j[0], j[1], j[2], j[3]);
    jar.position.set(-1.3 + idx * 0.245, 0.08 + 0.975, D / 2 - 0.34);
    root.add(jar);
  });

  // --- LATHE 1.5L SODA BOTTLES ---
  const bottles = [
    ['Royal', '#f97316', '#ea580c', '#2563eb', '#fde047'],
    ['Coca-Cola', '#2b0905', '#dc2626', '#dc2626', '#ffffff'],
    ['Sprite', '#dcfce7', '#16a34a', '#16a34a', '#ffffff'],
  ];
  bottles.forEach((b, idx) => {
    const btl = createWaistedBottle(b[0], b[1], b[2], b[3], b[4]);
    btl.position.set(0.45 + idx * 0.22, 0.08 + 0.975, D / 2 - 0.32);
    root.add(btl);
  });

  // --- PILLOW-SCULPTED HANGING SACHET & CHIP STRIPS ---
  const bagGeo = createPillowBagGeometry(0.15, 0.2, 0.045);
  const strips = [
    ['Sunsilk', '#ec4899', '#be185d', 'SMOOTH'],
    ['KOPIKO', '#92400e', '#451a03', 'BROWN'],
    ['Surf', '#0284c7', '#0369a1', 'FABCON'],
    ['Nescafe', '#dc2626', '#7f1d1d', '3IN1'],
    ['Piattos', '#1d4ed8', '#facc15', 'CHEESE'],
    ['Chippy', '#dc2626', '#facc15', 'BBQ'],
    ['Oishi', '#ea580c', '#dc2626', 'PRAWN'],
  ];
  strips.forEach((st, col) => {
    const mat = new THREE.MeshStandardMaterial({ map: makeSachetOrChipTex(st[0], st[1], st[2], st[3]), roughness: 0.42 });
    for (let row = 0; row < 4; row++) {
      const pk = new THREE.Mesh(bagGeo, mat);
      pk.position.set(-1.18 + col * 0.34, 0.08 + H - 0.68 - row * 0.21, D / 2 - 0.08);
      pk.rotation.y = (row % 2 === 0 ? 1 : -1) * 0.04;
      root.add(pk);
    }
  });

  // --- BACK SHELVES WITH CANNED GOODS ---
  [0.08 + 1.15, 0.08 + 1.65].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(W - 0.35, 0.04, 0.32), woodMat);
    shelf.position.set(-0.15, sy, -D / 2 + 0.24);
    root.add(shelf);
  });

  const canColors = ['#dc2626', '#15803d', '#0284c7', '#eab308'];
  [0.08 + 1.24, 0.08 + 1.74].forEach((cy) => {
    for (let i = 0; i < 11; i++) {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.135, 14),
        new THREE.MeshStandardMaterial({ color: canColors[i % canColors.length], roughness: 0.35, metalness: 0.25 })
      );
      can.position.set(-1.28 + i * 0.22, cy, -D / 2 + 0.24);
      root.add(can);
    }
  });

  // --- WARM HANGING BULB ---
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fbbf24', emissiveIntensity: 1.5 })
  );
  bulb.position.set(-0.15, 0.08 + H - 0.42, 0.05);
  root.add(bulb);
  const pLight = new THREE.PointLight('#ffdf9e', 1.5, 5.2, 2);
  pLight.position.set(-0.15, 0.08 + H - 0.48, 0.12);
  root.add(pLight);

  return root;
}