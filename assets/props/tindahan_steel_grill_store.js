export const ASSET_META = {
  id: 'tindahan_steel_grill_store',
  label: 'Tindahan Steel Grill & Super Kalan',
  category: 'environment',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- CANVAS TEXTURE HELPERS ---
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

  function makeDecalMat(tex, roughness = 0.45) {
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }

  // --- REALISTIC PRODUCT & ARCHITECTURAL TEXTURES ---
  const concreteTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e7dfd3';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(95,86,74,0.1)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 4);
    }
    const g = ctx.createLinearGradient(0, h * 0.72, 0, h);
    g.addColorStop(0, 'rgba(60,55,48,0)');
    g.addColorStop(1, 'rgba(60,55,48,0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  }, true);

  const blueTileTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = (x + y) % 128 === 0 ? '#0284c7' : '#0369a1';
        ctx.fillRect(x + 2, y + 2, 60, 60);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(x + 4, y + 4, 56, 8);
      }
    }
  }, true);

  const yeroTex = makeTex(512, 256, (ctx, w, h) => {
    for (let x = 0; x < w; x += 16) {
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, '#57606a');
      g.addColorStop(0.5, '#9aa4af');
      g.addColorStop(1, '#4b535c');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, h);
    }
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = 'rgba(130,68,32,0.16)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 8 + Math.random() * 24, 3 + Math.random() * 10);
    }
  }, true);

  const sidewalkTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c4beb4';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const v = 165 + Math.floor(Math.random() * 44);
      ctx.fillStyle = `rgb(${v},${v - 3},${v - 7})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = 'rgba(65,60,54,0.28)';
    ctx.lineWidth = 4;
    for (let p = 128; p < 512; p += 128) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
    }
  }, true);

  // Authentic Piattos Cheese Bag Texture
  function makeChipBagTexture(type) {
    return makeTex(256, 320, (ctx, w, h) => {
      if (type === 'piattos') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        // Bottom orange-gold cheese & crisps area
        const g = ctx.createLinearGradient(0, h * 0.58, 0, h);
        g.addColorStop(0, '#f59e0b');
        g.addColorStop(1, '#d97706');
        ctx.fillStyle = g;
        ctx.fillRect(0, h * 0.62, w, h * 0.38);
        // Blue hexagon with gold border
        ctx.save();
        ctx.translate(w / 2, h * 0.44);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 2;
          const rx = Math.cos(a) * 86;
          const ry = Math.sin(a) * 82;
          if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fillStyle = '#1d4ed8';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#facc15';
        ctx.stroke();
        ctx.restore();
        // Red-outlined yellow cursive Piattos
        ctx.font = 'italic bold 52px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#dc2626';
        ctx.strokeText('Piattos', w / 2, h * 0.46);
        ctx.fillStyle = '#fde047';
        ctx.fillText('Piattos', w / 2, h * 0.46);
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.fillText('CHEESE', w / 2, h * 0.84);
      } else if (type === 'nova') {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(22, 42);
        ctx.lineTo(w - 22, 92);
        ctx.lineTo(54, 210);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'italic bold 56px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Nova', w / 2, 138);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('COUNTRY CHEDDAR', w / 2, 268);
      } else if (type === 'chippy') {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, 200, w, 120);
        ctx.save();
        ctx.translate(w / 2, 118);
        ctx.rotate(-0.12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-102, -36, 204, 72);
        ctx.fillStyle = '#b91c1c';
        ctx.font = 'bold 46px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Chippy', 0, 2);
        ctx.restore();
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BARBECUE', w / 2, 265);
      } else {
        // Oishi Prawn Crackers
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 24) {
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(x, 0, 8, h);
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(26, 30, w - 52, 68, 16);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 44px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Oishi', w / 2, 78);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.roundRect(24, 120, w - 48, 145, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('PRAWN CRACKERS', w / 2, 205);
      }
    });
  }

  // Sculpted Pillow Bag Geometry (crimped top/bottom seals, puffed center)
  function createPillowBagGeometry(w, h, d) {
    const geo = new THREE.BoxGeometry(w, h, d, 6, 10, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = (y / (h / 2) + 1) * 0.5; // 0..1
      const puff = Math.sin(ny * Math.PI);
      const scaleZ = 0.08 + 0.92 * puff;
      pos.setZ(i, z * scaleZ);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Sculpted 1.5L Soda Bottle via LatheGeometry
  function createWaistedBottle(brand, liquidCol, capCol, labelBg, labelFg) {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.044, 0.0),
      new THREE.Vector2(0.046, 0.03),
      new THREE.Vector2(0.045, 0.12),
      new THREE.Vector2(0.037, 0.16), // waist
      new THREE.Vector2(0.045, 0.21), // chest
      new THREE.Vector2(0.036, 0.26),
      new THREE.Vector2(0.015, 0.305), // neck
      new THREE.Vector2(0.015, 0.325),
    ];
    const bodyMat = new THREE.MeshStandardMaterial({
      color: liquidCol,
      roughness: 0.16,
      metalness: 0.06,
      transparent: brand === 'Sprite',
      opacity: brand === 'Sprite' ? 0.72 : 0.96,
    });
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), bodyMat);
    g.add(body);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.017, 0.022, 16),
      new THREE.MeshStandardMaterial({ color: capCol, roughness: 0.35 })
    );
    cap.position.y = 0.33;
    g.add(cap);

    const lblTex = makeTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = labelBg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, 6, w, 6);
      ctx.fillRect(0, h - 12, w, 6);
      ctx.fillStyle = labelFg;
      ctx.font = brand === 'Coca-Cola' ? 'italic bold 42px Georgia, serif' : 'bold 44px Arial, sans-serif';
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
    lbl.rotation.y = Math.PI; // face +Z
    g.add(lbl);
    return g;
  }

  // Authentic Super Kalan 2.7kg Tank + Burner Assembly
  function createSuperKalan(withBurner = true) {
    const g = new THREE.Group();
    const blueTex = makeTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, w, h);
      // White square flame badge
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 36, 22, 72, 72, 10);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(w / 2, 32);
      ctx.quadraticCurveTo(w / 2 + 24, 62, w / 2, 86);
      ctx.quadraticCurveTo(w / 2 - 22, 62, w / 2, 32);
      ctx.fill();
      // Bold italic white text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic bold 42px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Superkalan', w / 2, 148);
      ctx.font = 'italic bold 36px Arial, sans-serif';
      ctx.fillText('gaz', w / 2 + 48, 186);
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText('NET CONT. 2.7 KG.', w / 2 - 36, 184);
    });
    const tankMat = new THREE.MeshStandardMaterial({ map: blueTex, roughness: 0.28, metalness: 0.35 });
    const blueMetal = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3, metalness: 0.4 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.85 });

    // Base foot ring
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.045, 24), blueMetal);
    baseRing.position.y = 0.0225;
    g.add(baseRing);

    // Main cylinder tank
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.24, 24), tankMat);
    tank.position.y = 0.165;
    tank.rotation.y = Math.PI;
    g.add(tank);

    // Domed top
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.138, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), blueMetal);
    dome.scale.y = 0.42;
    dome.position.y = 0.285;
    g.add(dome);

    if (withBurner) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.08, 14), chromeMat);
      stem.position.y = 0.37;
      g.add(stem);

      const knob = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.025, 14),
        new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.4 })
      );
      knob.rotation.x = Math.PI / 2;
      knob.position.set(0, 0.37, 0.032);
      g.add(knob);

      const burnerPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.06, 0.035, 24), chromeMat);
      burnerPlate.position.y = 0.42;
      g.add(burnerPlate);

      for (let i = 0; i < 4; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.032, 0.06), chromeMat);
        const a = (i * Math.PI) / 2;
        fin.position.set(Math.cos(a) * 0.11, 0.45, Math.sin(a) * 0.11);
        fin.rotation.y = -a;
        g.add(fin);
      }
    } else {
      // Top handle collar
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.075, 20, 1, true), blueMetal);
      collar.position.y = 0.34;
      g.add(collar);
    }
    return g;
  }

  // Authentic Stick-O / Candy Jar with actual sticks/candies inside
  function createCandyJar(brand, lidColor, accent, isWaferSticks = false) {
    const g = new THREE.Group();
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
    });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.23, 20), glassMat);
    jar.position.y = 0.115;
    g.add(jar);

    if (isWaferSticks) {
      const stickMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.55 });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = i < 10 ? 0.066 : 0.03;
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.19, 8), stickMat);
        stick.position.set(Math.cos(a) * r, 0.105, Math.sin(a) * r);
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
        new THREE.CylinderGeometry(0.084, 0.084, 0.18, 16),
        new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.6 })
      );
      fill.position.y = 0.1;
      g.add(fill);
    }

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.094, 0.094, 0.038, 20),
      new THREE.MeshStandardMaterial({ color: lidColor, roughness: 0.38 })
    );
    lid.position.y = 0.245;
    g.add(lid);

    const lblTex = makeTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#fffef9';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 14, w, 14);
      ctx.fillStyle = accent;
      ctx.font = 'bold 46px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brand, w / 2, h / 2 + 2);
    });
    const lbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.097, 0.097, 0.088, 20, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.38 })
    );
    lbl.position.y = 0.12;
    lbl.rotation.y = Math.PI;
    g.add(lbl);
    return g;
  }

  // --- ARCHITECTURAL MATERIALS ---
  const wallMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.88 });
  const blueTileMat = new THREE.MeshStandardMaterial({ map: blueTileTex, roughness: 0.32, metalness: 0.08 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.92 });
  const yeroMat = new THREE.MeshStandardMaterial({ map: yeroTex, roughness: 0.42, metalness: 0.58 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.6 });
  const darkInteriorMat = new THREE.MeshStandardMaterial({ color: '#26211e', roughness: 0.92 });
  const woodShelfMat = new THREE.MeshStandardMaterial({ color: '#854d27', roughness: 0.72 });

  // --- DISTINCT L-SHAPED CONCRETE & STEEL GRILL SILHOUETTE ---
  // Sidewalk base
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 2.7), sidewalkMat);
  sidewalk.position.set(0, 0.04, 0.25);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  // Left Taller Utility Tower Bay (for Super Kalan & Payphone)
  const leftTower = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.75, 1.55), wallMat);
  leftTower.position.set(-1.32, 0.08 + 1.375, -0.05);
  leftTower.castShadow = true;
  leftTower.receiveShadow = true;
  root.add(leftTower);

  // Main Right Tindahan Bay (with open grill window)
  const mainBack = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.45, 0.14), darkInteriorMat);
  mainBack.position.set(0.38, 0.08 + 1.225, -0.76);
  mainBack.castShadow = true;
  root.add(mainBack);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 1.55), wallMat);
  rightWall.position.set(1.54, 0.08 + 1.225, -0.05);
  rightWall.castShadow = true;
  root.add(rightWall);

  const lowerFrontWall = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.92, 0.16), wallMat);
  lowerFrontWall.position.set(0.38, 0.08 + 0.46, 0.64);
  lowerFrontWall.castShadow = true;
  lowerFrontWall.receiveShadow = true;
  root.add(lowerFrontWall);

  const upperFascia = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.42, 0.16), wallMat);
  upperFascia.position.set(0.38, 0.08 + 2.24, 0.64);
  upperFascia.castShadow = true;
  root.add(upperFascia);

  // Blue-tiled protruding counter ledge
  const counterLedge = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.08, 0.56), blueTileMat);
  counterLedge.position.set(0.38, 0.08 + 0.94, 0.62);
  counterLedge.castShadow = true;
  counterLedge.receiveShadow = true;
  root.add(counterLedge);

  // Slanted Yero Roof (spanning over both bays at stepped pitch)
  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.05, 2.25), yeroMat);
  mainRoof.position.set(0.05, 0.08 + 2.66, 0.12);
  mainRoof.rotation.x = 0.15;
  mainRoof.castShadow = true;
  root.add(mainRoof);

  // --- WHITE STEEL SECURITY GRILL CAGE (REHAS) ---
  const grillGroup = new THREE.Group();
  const gTopY = 0.08 + 2.02;
  const gBotY = 0.08 + 0.98;
  const gFrontZ = 0.86;
  const gBackZ = 0.68;

  // Top & bottom cage bars
  [gTopY, gBotY].forEach((gy) => {
    const barF = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.03, 0.03), steelMat);
    barF.position.set(0.38, gy, gFrontZ);
    grillGroup.add(barF);

    [-0.78, 1.52].forEach((gx) => {
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.2), steelMat);
      sideBar.position.set(gx, gy, 0.77);
      grillGroup.add(sideBar);
    });
  });

  // Vertical bars with center pass-through serving hatch
  for (let bx = -0.74; bx <= 1.5; bx += 0.14) {
    const inHatch = bx > 0.15 && bx < 0.62;
    if (inHatch) {
      // Short upper bars above pass-through window
      const topStub = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.52, 8), steelMat);
      topStub.position.set(bx, gTopY - 0.26, gFrontZ);
      grillGroup.add(topStub);
    } else {
      const vBar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, gTopY - gBotY, 8), steelMat);
      vBar.position.set(bx, (gTopY + gBotY) / 2, gFrontZ);
      grillGroup.add(vBar);
    }
  }
  // Horizontal pass-through window frame bar
  const hatchBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.028, 0.028), steelMat);
  hatchBar.position.set(0.385, gTopY - 0.52, gFrontZ);
  grillGroup.add(hatchBar);
  root.add(grillGroup);

  // --- SIGNAGE (FACING +Z) ---
  // Left Tower: AVAILABLE HERE! SUPER KALAN
  const kalanSignTex = makeTex(384, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AVAILABLE HERE!', w / 2, 68);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 50px Arial, sans-serif';
    ctx.fillText('SUPER KALAN', w / 2, 138);
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('REFILL & BRAND NEW', w / 2, 198);
  });
  const kalanSign = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.56), makeDecalMat(kalanSignTex));
  kalanSign.position.set(-1.32, 0.08 + 2.22, 0.73);
  root.add(kalanSign);

  // Payphone Box on Left Tower
  const phoneBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.42, 0.16),
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.4 })
  );
  phoneBox.position.set(-1.32, 0.08 + 1.56, 0.8);
  root.add(phoneBox);

  const phoneFaceTex = makeTex(192, 288, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(14, 14, w - 28, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAY PHONE', w / 2, 42);
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('3 MINS / P5', w / 2, 66);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, 98, w - 72, 110);
    ctx.fillStyle = '#94a3b8';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(48 + c * 34, 112 + r * 24, 24, 16);
      }
    }
  });
  const phoneFace = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.39), makeDecalMat(phoneFaceTex));
  phoneFace.position.set(-1.32, 0.08 + 1.56, 0.885);
  root.add(phoneFace);

  // Super Kalan Display Stand on Left Sidewalk (1 burner unit + 1 spare tank)
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 0.44), blueTileMat);
  standBase.position.set(-1.32, 0.08 + 0.17, 0.94);
  standBase.castShadow = true;
  root.add(standBase);

  const sk1 = createSuperKalan(true);
  sk1.position.set(-1.48, 0.08 + 0.34, 0.94);
  root.add(sk1);

  const sk2 = createSuperKalan(false);
  sk2.position.set(-1.14, 0.08 + 0.34, 0.94);
  root.add(sk2);

  // Main Fascia Header + Bawal Utang Sign
  const fasciaSignTex = makeTex(768, 160, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 54px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MANG NESTOR SARI-SARI', w / 2, 74);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('BAWAL UTANG  |  LOAD  |  ICE  |  SUPER KALAN', w / 2, 124);
  });
  const fasciaSign = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 0.36), makeDecalMat(fasciaSignTex));
  fasciaSign.position.set(0.38, 0.08 + 2.24, 0.725);
  root.add(fasciaSign);

  // --- PILLOW-SCULPTED SNACK RACKS & CANDY JARS ---
  const bagGeo = createPillowBagGeometry(0.16, 0.21, 0.055);
  const bagTypes = ['piattos', 'nova', 'chippy', 'oishi'];
  bagTypes.forEach((bt, col) => {
    const mat = new THREE.MeshStandardMaterial({ map: makeChipBagTexture(bt), roughness: 0.42 });
    for (let row = 0; row < 3; row++) {
      const bag = new THREE.Mesh(bagGeo, mat);
      bag.position.set(-0.56 + col * 0.19, 0.08 + 1.82 - row * 0.23, 0.62);
      bag.rotation.y = (row % 2 === 0 ? 1 : -1) * 0.05;
      root.add(bag);
    }
  });

  // Candy Jars on Blue Tile Ledge (Right of hatch)
  const jar1 = createCandyJar('Stick-O', '#dc2626', '#be185d', true);
  jar1.position.set(0.86, 0.08 + 0.98, 0.56);
  root.add(jar1);

  const jar2 = createCandyJar('Stork', '#0284c7', '#0369a1', false);
  jar2.position.set(1.1, 0.08 + 0.98, 0.56);
  root.add(jar2);

  const jar3 = createCandyJar('Maxx', '#16a34a', '#dc2626', false);
  jar3.position.set(1.34, 0.08 + 0.98, 0.56);
  root.add(jar3);

  // --- BACK SHELVES WITH LATHE 1.5L BOTTLES & CANNED GOODS ---
  [0.08 + 1.12, 0.08 + 1.62].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.34), woodShelfMat);
    shelf.position.set(0.38, sy, -0.54);
    root.add(shelf);
  });

  // Bottom back shelf: LatheGeometry 1.5L bottles
  const bottleSpecs = [
    ['Coca-Cola', '#2b0905', '#dc2626', '#dc2626', '#ffffff'],
    ['Royal', '#f97316', '#ea580c', '#2563eb', '#fde047'],
    ['Sprite', '#dcfce7', '#16a34a', '#16a34a', '#ffffff'],
  ];
  for (let i = 0; i < 8; i++) {
    const sp = bottleSpecs[i % bottleSpecs.length];
    const btl = createWaistedBottle(sp[0], sp[1], sp[2], sp[3], sp[4]);
    btl.position.set(-0.48 + i * 0.24, 0.08 + 1.14, -0.52);
    root.add(btl);
  }

  // Middle back shelf: Argentina & Ligo cans
  const canTex1 = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Argentina', w / 2, 54);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(18, 74, w - 36, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('CORNED BEEF', w / 2, 118);
  });
  const canTex2 = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ligo', w / 2, 56);
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('SARDINES', w / 2, 86);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(w / 2, 126, 48, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  for (let i = 0; i < 10; i++) {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.14, 16),
      new THREE.MeshStandardMaterial({ map: i % 2 === 0 ? canTex1 : canTex2, roughness: 0.35, metalness: 0.25 })
    );
    can.position.set(-0.56 + i * 0.21, 0.08 + 1.71, -0.52);
    can.rotation.y = Math.PI;
    root.add(can);
  }

  // Interior warm light
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 1.5 })
  );
  bulb.position.set(0.38, 0.08 + 2.15, 0.0);
  root.add(bulb);
  const pLight = new THREE.PointLight('#ffe8b3', 1.4, 5.0, 2);
  pLight.position.set(0.38, 0.08 + 2.08, 0.05);
  root.add(pLight);

  return root;
}