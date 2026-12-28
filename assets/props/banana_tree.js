export const ASSET_META = {
  id: 'banana_tree',
  label: 'Banana Tree (Puno ng Saging w/ Puso)',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();

  // Deterministic PRNG for repeatable organic detail
  let seed = 7421;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // ---------------------------------------------------------------------------
  // 1. Mottled Green-Yellow-Brown Fibrous Pseudostem (Trunk) Texture
  // ---------------------------------------------------------------------------
  const makeTrunkTex = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#6a7c2c');
    grad.addColorStop(0.32, '#7d8a34');
    grad.addColorStop(0.68, '#6e7330');
    grad.addColorStop(1.0, '#5a502c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Vertical overlapping leaf-sheath striations
    for (let x = 0; x < 256; x += 6) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(42, 48, 18, 0.14)' : 'rgba(155, 168, 72, 0.12)';
      ctx.fillRect(x + rand() * 2, 0, 1.5 + rand() * 3.5, 512);
    }

    // Smooth organic dried mottling & fibrous spots
    for (let i = 0; i < 360; i++) {
      const px = rand() * 256;
      const py = rand() * 512;
      const rx = 3 + rand() * 14;
      const ry = 10 + rand() * 44;
      const pick = rand();
      if (pick < 0.42) {
        ctx.fillStyle = `rgba(68, 50, 28, ${0.12 + rand() * 0.20})`;
      } else if (pick < 0.72) {
        ctx.fillStyle = `rgba(128, 102, 58, ${0.10 + rand() * 0.16})`;
      } else if (pick < 0.9) {
        ctx.fillStyle = `rgba(158, 178, 66, ${0.10 + rand() * 0.14})`;
      } else {
        ctx.fillStyle = `rgba(38, 30, 18, ${0.14 + rand() * 0.18})`;
      }
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, (rand() - 0.5) * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const trunkMat = new THREE.MeshStandardMaterial({
    map: makeTrunkTex(),
    roughness: 0.88,
    metalness: 0.02
  });

  // ---------------------------------------------------------------------------
  // 2. Wind-Split Banana Leaf Texture (Fresh Green & Weathered Lower)
  // ---------------------------------------------------------------------------
  const makeBananaLeafTex = (weathered = false) => {
    const W = 1024;
    const H = 512;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const midY = H / 2;

    // Blade outline profile (rounded base -> broad body -> slightly tapered rounded tip)
    const bladeHalfWidth = (u) => {
      if (u <= 0 || u >= 1) return 0;
      const base = Math.pow(Math.sin(Math.pow(u, 0.56) * Math.PI), 0.72);
      const tipRound = u > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2))) : 1;
      return (H * 0.43) * base * (u > 0.88 ? Math.max(0.28, tipRound) : 1);
    };

    // Draw base leaf silhouette with clipping
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(10, midY);
    for (let x = 10; x <= W - 12; x += 12) {
      const u = (x - 10) / (W - 22);
      ctx.lineTo(x, midY - bladeHalfWidth(u));
    }
    for (let x = W - 12; x >= 10; x -= 12) {
      const u = (x - 10) / (W - 22);
      ctx.lineTo(x, midY + bladeHalfWidth(u));
    }
    ctx.closePath();
    ctx.clip();

    // Rich botanical gradient across the blade
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (weathered) {
      bg.addColorStop(0.0, '#4f6e20');
      bg.addColorStop(0.28, '#5f8524');
      bg.addColorStop(0.5, '#72992c');
      bg.addColorStop(0.72, '#4d731c');
      bg.addColorStop(1.0, '#3e5e18');
    } else {
      bg.addColorStop(0.0, '#2e6f18');
      bg.addColorStop(0.24, '#438f22');
      bg.addColorStop(0.5, '#5ca82c');
      bg.addColorStop(0.76, '#39801c');
      bg.addColorStop(1.0, '#285f14');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle longitudinal lighting variation
    const lg = ctx.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0.0, 'rgba(20, 40, 8, 0.22)');
    lg.addColorStop(0.35, 'rgba(130, 185, 55, 0.12)');
    lg.addColorStop(0.75, 'rgba(165, 200, 68, 0.10)');
    lg.addColorStop(1.0, weathered ? 'rgba(120, 78, 28, 0.35)' : 'rgba(65, 95, 20, 0.18)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    // Parallel lateral veins (iconic banana leaf texture)
    for (let x = 22; x < W - 16; x += 11) {
      const dark = rand() > 0.45;
      ctx.strokeStyle = dark
        ? `rgba(22, 52, 10, ${0.14 + rand() * 0.14})`
        : `rgba(148, 204, 72, ${0.14 + rand() * 0.14})`;
      ctx.lineWidth = 1.6 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, midY);
      ctx.lineTo(x + 28, 0);
      ctx.moveTo(x, midY);
      ctx.lineTo(x + 28, H);
      ctx.stroke();
    }

    // Subtle weathered dry-brown blotches & edge browning on lower leaves
    if (weathered) {
      for (let i = 0; i < 42; i++) {
        const bx = 40 + rand() * (W - 60);
        const side = rand() > 0.5 ? 1 : -1;
        const u = (bx - 10) / (W - 22);
        const hw = bladeHalfWidth(u);
        const by = midY + side * hw * (0.62 + rand() * 0.38);
        const rx = 14 + rand() * 34;
        const ry = 8 + rand() * 22;
        ctx.fillStyle = rand() > 0.4 ? 'rgba(122, 84, 34, 0.52)' : 'rgba(168, 134, 48, 0.38)';
        ctx.beginPath();
        ctx.ellipse(bx, by, rx, ry, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Very light toasted edge specks on fresh leaves (matches Ref 2)
      for (let i = 0; i < 16; i++) {
        const bx = 180 + rand() * (W - 200);
        const side = rand() > 0.5 ? 1 : -1;
        const u = (bx - 10) / (W - 22);
        const hw = bladeHalfWidth(u);
        const by = midY + side * hw * (0.86 + rand() * 0.14);
        ctx.fillStyle = 'rgba(138, 106, 36, 0.36)';
        ctx.beginPath();
        ctx.ellipse(bx, by, 10 + rand() * 18, 5 + rand() * 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Prominent yellow-green central midrib
    const mrGrad = ctx.createLinearGradient(0, midY - 11, 0, midY + 11);
    mrGrad.addColorStop(0.0, '#4c7c22');
    mrGrad.addColorStop(0.45, weathered ? '#9bb048' : '#a9cb52');
    mrGrad.addColorStop(1.0, '#48751f');
    ctx.fillStyle = mrGrad;
    ctx.beginPath();
    ctx.moveTo(0, midY - 11);
    ctx.lineTo(W - 14, midY - 2.5);
    ctx.lineTo(W - 14, midY + 2.5);
    ctx.lineTo(0, midY + 11);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Carve authentic wind-split ribbon notches along veins (destination-out)
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const numSplits = weathered ? 14 : 11;
    for (let s = 0; s < numSplits; s++) {
      const side = s % 2 === 0 ? -1 : 1;
      const sx = 95 + (s / numSplits) * (W - 180) + (rand() - 0.5) * 44;
      const u = (sx - 10) / (W - 22);
      const hw = bladeHalfWidth(u);
      const depth = hw * (0.48 + rand() * 0.44);
      const gapW = 5 + rand() * (weathered ? 14 : 9);
      const skew = 22 + rand() * 14;

      ctx.beginPath();
      ctx.moveTo(sx + skew - gapW * 0.7, midY + side * (hw + 10));
      ctx.lineTo(sx + skew + gapW * 0.7, midY + side * (hw + 10));
      ctx.lineTo(sx + 4, midY + side * Math.max(12, hw - depth));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const freshLeafMat = new THREE.MeshStandardMaterial({
    map: makeBananaLeafTex(false),
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.62,
    metalness: 0.02
  });

  const weatheredLeafMat = new THREE.MeshStandardMaterial({
    map: makeBananaLeafTex(true),
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.76,
    metalness: 0.01
  });

  // ---------------------------------------------------------------------------
  // 3. Dried Brown Dead Sheath / Strip Texture (Trunk & Base)
  // ---------------------------------------------------------------------------
  const makeDrySheathTex = () => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 256);

    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(100, 0);
    ctx.quadraticCurveTo(118, 86, 102, 165);
    ctx.quadraticCurveTo(84, 224, 62, 252);
    ctx.quadraticCurveTo(40, 212, 24, 152);
    ctx.quadraticCurveTo(10, 74, 28, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#785a36');
    g.addColorStop(0.45, '#684a2a');
    g.addColorStop(1.0, '#44301b');
    ctx.fillStyle = g;
    ctx.fill();

    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(42,26,12,0.35)' : 'rgba(148,118,74,0.28)';
      ctx.fillRect(22 + rand() * 84, rand() * 240, 2 + rand() * 4, 16 + rand() * 44);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const dryMat = new THREE.MeshStandardMaterial({
    map: makeDrySheathTex(),
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.94,
    metalness: 0.0
  });

  // ---------------------------------------------------------------------------
  // 4. Build Pseudostem Trunk (grounded at y = 0)
  // ---------------------------------------------------------------------------
  const trunkHeight = 3.25;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.04, 0.85, 0.02),
    new THREE.Vector3(0.06, 1.85, -0.02),
    new THREE.Vector3(0.02, 2.65, -0.01),
    new THREE.Vector3(0.0, trunkHeight, 0.0)
  ]);

  const trunkGeo = new THREE.TubeGeometry(trunkCurve, 34, 0.145, 14, false);
  const tPos = trunkGeo.attributes.position;
  const tv = new THREE.Vector3();
  const tcp = new THREE.Vector3();
  for (let i = 0; i < tPos.count; i++) {
    tv.fromBufferAttribute(tPos, i);
    const t = Math.min(1, Math.max(0, tv.y / trunkHeight));
    trunkCurve.getPointAt(t, tcp);
    // Swollen base collar tapering smoothly to neck/crown
    const baseFlare = Math.exp(-t * 9.0) * 0.38;
    const taper = 1.12 - t * 0.32 + baseFlare;
    const ridge = 1.0 + Math.sin(t * 26.0) * 0.028;
    tv.sub(tcp).multiplyScalar(taper * ridge).add(tcp);
    tPos.setXYZ(i, tv.x, Math.max(0, tv.y), tv.z);
  }
  trunkGeo.computeVertexNormals();
  const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  grp.add(trunkMesh);

  // Subtle dark soil mound at base
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 10),
    new THREE.MeshStandardMaterial({ color: '#473828', roughness: 0.98 })
  );
  mound.scale.set(1.25, 0.24, 1.25);
  mound.position.y = 0.02;
  mound.receiveShadow = true;
  grp.add(mound);

  // ---------------------------------------------------------------------------
  // 5. Dried Curled Sheaths at Base & Hanging Dead Strips Along Upper Trunk
  // ---------------------------------------------------------------------------
  const makeCurvedStripGeo = (w, h, curl) => {
    const g = new THREE.PlaneGeometry(w, h, 3, 8);
    g.translate(0, -h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const x = p.getX(i);
      const u = Math.min(1, Math.max(0, -y / h));
      p.setZ(i, Math.pow(u, 1.65) * curl - Math.abs(x) * 0.16);
    }
    g.computeVertexNormals();
    return g;
  };

  // Base curling sheaths (References 1 & 3)
  const baseStripGeo = makeCurvedStripGeo(0.28, 0.72, 0.28);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rand() * 0.35;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * 0.16, 0.62 + rand() * 0.22, Math.sin(a) * 0.16);
    holder.rotation.y = -a + Math.PI / 2;
    const m = new THREE.Mesh(baseStripGeo, dryMat);
    m.rotation.x = 0.12 + rand() * 0.18;
    m.castShadow = true;
    holder.add(m);
    grp.add(holder);
  }

  // Hanging upper/mid trunk dried dead fronds (Reference 1)
  const dryMeshes = [];
  const hangStripGeo = makeCurvedStripGeo(0.26, 0.95, 0.24);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rand() * 0.4;
    const hY = 1.95 + rand() * 1.05;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * 0.125, hY, Math.sin(a) * 0.125);
    holder.rotation.y = -a + Math.PI / 2;
    const m = new THREE.Mesh(hangStripGeo, dryMat);
    m.scale.set(0.78 + rand() * 0.35, 0.75 + rand() * 0.52, 1);
    m.rotation.x = 0.08 + rand() * 0.2;
    m.castShadow = true;
    holder.add(m);
    grp.add(holder);
    dryMeshes.push({ mesh: m, baseX: m.rotation.x, phase: rand() * Math.PI * 2 });
  }

  // ---------------------------------------------------------------------------
  // 6. Sculpted 3D Banana Leaf Assembly (Petiole Stalk + Arched Split Blade)
  // ---------------------------------------------------------------------------
  const petioleMat = new THREE.MeshStandardMaterial({
    color: '#6e8c28',
    roughness: 0.68,
    metalness: 0.02
  });

  const makeLeafBladeGeo = (length, width, archLift, tipDroop, vFold, twist) => {
    const geo = new THREE.PlaneGeometry(length, width, 18, 6);
    geo.translate(length / 2, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const u = Math.min(1, Math.max(0, x / length));
      const v = Math.abs(y) / (width / 2);

      // Graceful parabolic arch rising then drooping at tip
      const zCurve = Math.sin(u * Math.PI * 0.72) * archLift - Math.pow(u, 2.05) * tipDroop;
      // Authentic downward V-fold away from central midrib + subtle ripple
      const fold = -v * vFold * (0.35 + Math.sin(u * Math.PI) * 0.75);
      const ripple = Math.sin(u * 11.0 + y * 3.0) * 0.022 * v;
      const zTwist = y * Math.sin(u * Math.PI * 0.8) * twist;

      p.setZ(i, zCurve + fold + ripple + zTwist);
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  };

  const crown = new THREE.Group();
  crown.position.set(0.0, trunkHeight - 0.14, 0.0);
  grp.add(crown);

  const leafActors = [];
  const tiers = [
    // Upper upright leaves
    { count: 4, pitch: 0.88, stalkLen: 0.56, len: 2.05, wid: 0.84, lift: 0.18, droop: 0.42, vFold: 0.16, weathered: false, yawOff: 0.25 },
    // Mid sweeping lush leaves
    { count: 5, pitch: 0.34, stalkLen: 0.68, len: 2.55, wid: 0.96, lift: 0.28, droop: 0.98, vFold: 0.18, weathered: false, yawOff: 0.68 },
    // Lower drooping weathered leaves
    { count: 4, pitch: -0.14, stalkLen: 0.58, len: 2.35, wid: 0.92, lift: 0.22, droop: 1.28, vFold: 0.19, weathered: true, yawOff: 1.12 }
  ];

  for (const tier of tiers) {
    const bladeGeo = makeLeafBladeGeo(tier.len, tier.wid, tier.lift, tier.droop, tier.vFold, (rand() - 0.5) * 0.12);
    for (let i = 0; i < tier.count; i++) {
      const yaw = (i / tier.count) * Math.PI * 2 + tier.yawOff + (rand() - 0.5) * 0.28;
      const pivot = new THREE.Group();
      pivot.rotation.y = yaw;
      pivot.position.y = (tier.pitch - 0.1) * 0.14;

      const arm = new THREE.Group();
      arm.rotation.z = tier.pitch + (rand() - 0.5) * 0.16;
      arm.rotation.x = (rand() - 0.5) * 0.12;

      // Arched green petiole stalk emerging from crown into leaf midrib
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, -0.08, 0),
        new THREE.Vector3(tier.stalkLen * 0.45, 0.06, 0),
        new THREE.Vector3(tier.stalkLen + 0.18, 0.02, 0)
      ]);
      const stalkGeo = new THREE.TubeGeometry(stalkCurve, 10, 0.026, 7, false);
      const sp = stalkGeo.attributes.position;
      const sv = new THREE.Vector3();
      const scp = new THREE.Vector3();
      for (let k = 0; k < sp.count; k++) {
        sv.fromBufferAttribute(sp, k);
        const st = Math.min(1, Math.max(0, sv.x / (tier.stalkLen + 0.18)));
        stalkCurve.getPointAt(st, scp);
        sv.sub(scp).multiplyScalar(1.32 - st * 0.65).add(scp);
        sp.setXYZ(k, sv.x, sv.y, sv.z);
      }
      stalkGeo.computeVertexNormals();
      const stalkMesh = new THREE.Mesh(stalkGeo, petioleMat);
      stalkMesh.castShadow = true;
      arm.add(stalkMesh);

      const blade = new THREE.Mesh(bladeGeo, tier.weathered ? weatheredLeafMat : freshLeafMat);
      blade.position.set(tier.stalkLen, 0.015, 0);
      blade.castShadow = true;
      blade.receiveShadow = true;
      arm.add(blade);

      pivot.add(arm);
      crown.add(pivot);
      leafActors.push({ arm, baseZ: arm.rotation.z, phase: rand() * Math.PI * 2, amp: 0.022 + rand() * 0.016 });
    }
  }

  // Central upright rolled young shoot ("cigar leaf")
  const shootGeo = new THREE.ConeGeometry(0.052, 1.05, 8);
  shootGeo.translate(0, 0.525, 0);
  const shoot = new THREE.Mesh(shootGeo, new THREE.MeshStandardMaterial({ color: '#7db838', roughness: 0.55 }));
  shoot.position.set(0.02, 0.05, 0.0);
  shoot.rotation.z = -0.06;
  shoot.castShadow = true;
  crown.add(shoot);

  // ---------------------------------------------------------------------------
  // 7. Hanging Green Banana Bunch ("Piling") & Maroon Blossom ("Puso ng Saging")
  // ---------------------------------------------------------------------------
  const bunchPivot = new THREE.Group();
  bunchPivot.position.set(-0.08, -0.05, 0.12);
  // Face slightly toward default hero camera (+X / +Z)
  bunchPivot.rotation.y = 0.55;
  crown.add(bunchPivot);

  const peduncleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.06, 0.0),
    new THREE.Vector3(-0.24, 0.16, 0.08),
    new THREE.Vector3(-0.46, -0.08, 0.16),
    new THREE.Vector3(-0.56, -0.58, 0.18),
    new THREE.Vector3(-0.58, -1.24, 0.18)
  ]);
  const peduncle = new THREE.Mesh(
    new THREE.TubeGeometry(peduncleCurve, 22, 0.036, 9, false),
    new THREE.MeshStandardMaterial({ color: '#5f8426', roughness: 0.62 })
  );
  peduncle.castShadow = true;
  bunchPivot.add(peduncle);

  // Individual curved green banana geometry
  const makeBananaFingerGeo = () => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, -0.035, 0),
      new THREE.Vector3(0.155, -0.015, 0),
      new THREE.Vector3(0.205, 0.045, 0)
    ]);
    const g = new THREE.TubeGeometry(c, 8, 0.022, 6, false);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    const cp = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const t = Math.min(1, Math.max(0, v.x / 0.205));
      c.getPointAt(t, cp);
      const bulb = Math.sin(t * Math.PI) * 0.45 + 0.65;
      v.sub(cp).multiplyScalar(bulb).add(cp);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  };

  const fingerGeo = makeBananaFingerGeo();
  const bananaMat = new THREE.MeshStandardMaterial({
    color: '#6ca12a',
    roughness: 0.48,
    metalness: 0.02
  });
  const tipMat = new THREE.MeshStandardMaterial({ color: '#2b2016', roughness: 0.9 });

  const hands = [
    { y: -0.46, count: 14, r: 0.052, scale: 1.04 },
    { y: -0.68, count: 13, r: 0.048, scale: 0.98 },
    { y: -0.90, count: 12, r: 0.045, scale: 0.92 },
    { y: -1.10, count: 10, r: 0.042, scale: 0.84 }
  ];

  const tipGeo = new THREE.SphereGeometry(0.011, 5, 4);
  for (const h of hands) {
    const handGrp = new THREE.Group();
    handGrp.position.set(-0.57, h.y, 0.18);
    for (let i = 0; i < h.count; i++) {
      const ang = (i / h.count) * Math.PI * 2;
      const fHolder = new THREE.Group();
      fHolder.rotation.y = ang;
      const f = new THREE.Mesh(fingerGeo, bananaMat);
      f.position.set(h.r, 0, 0);
      f.rotation.z = -0.35 + (rand() - 0.5) * 0.1;
      f.scale.setScalar(h.scale);
      f.castShadow = true;
      fHolder.add(f);

      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.set(h.r + 0.205 * h.scale, 0.045 * h.scale - 0.07 * h.scale, 0);
      fHolder.add(tip);

      handGrp.add(fHolder);
    }
    bunchPivot.add(handGrp);
  }

  // Maroon-purple teardrop banana blossom ("puso ng saging")
  const makePusoTex = () => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, '#4d2230');
    g.addColorStop(0.45, '#6b3146');
    g.addColorStop(0.82, '#5a283a');
    g.addColorStop(1.0, '#361622');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    // Overlapping bract lines
    for (let y = 12; y < 120; y += 16) {
      ctx.strokeStyle = 'rgba(182, 118, 140, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(64, y + 14, 128, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const pusoPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.025, 0.05),
    new THREE.Vector2(0.075, 0.16),
    new THREE.Vector2(0.115, 0.30),
    new THREE.Vector2(0.125, 0.42),
    new THREE.Vector2(0.105, 0.50),
    new THREE.Vector2(0.048, 0.56),
    new THREE.Vector2(0.0, 0.57)
  ];
  const pusoGeo = new THREE.LatheGeometry(pusoPts, 14);
  const pusoMat = new THREE.MeshStandardMaterial({
    map: makePusoTex(),
    roughness: 0.65,
    metalness: 0.02
  });
  const puso = new THREE.Mesh(pusoGeo, pusoMat);
  puso.position.set(-0.58, -1.78, 0.18);
  puso.castShadow = true;
  bunchPivot.add(puso);

  // ---------------------------------------------------------------------------
  // 8. Gentle Wind Animation
  // ---------------------------------------------------------------------------
  grp.userData.update = (t) => {
    crown.rotation.z = Math.sin(t * 0.9) * 0.014;
    for (const la of leafActors) {
      la.arm.rotation.z = la.baseZ + Math.sin(t * 1.45 + la.phase) * la.amp;
    }
    for (const dm of dryMeshes) {
      dm.mesh.rotation.x = dm.baseX + Math.sin(t * 1.9 + dm.phase) * 0.04;
    }
    bunchPivot.rotation.z = Math.sin(t * 1.1) * 0.025;
  };

  return grp;
}
