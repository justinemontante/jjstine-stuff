export const ASSET_META = {
  id: 'banana_tree_v2',
  label: 'Banana Tree v2 (Saging Clump w/ Detailed Katawan, Piling & Puso)',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();
  grp.name = ASSET_META.id;

  // Deterministic PRNG for repeatable organic detail
  let seed = 29042;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const rRange = (a, b) => a + (b - a) * rand();

  const finishTex = (canvas, opts = {}) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.wrapS = opts.wrapS || THREE.ClampToEdgeWrapping;
    tex.wrapT = opts.wrapT || THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    return tex;
  };

  // Helper: organic ragged smeared blotch (NO polka-dot ellipses!)
  const drawSmearBlotch = (ctx, cx, cy, w, h, color, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const jitter = 0.55 + rand() * 0.72;
      const px = cx + Math.cos(a) * w * jitter * (0.7 + 0.3 * Math.abs(Math.sin(a)));
      const py = cy + Math.sin(a) * h * jitter;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // ---------------------------------------------------------------------------
  // 1. Procedural Botanical Textures (Katawan, Sheaths, Dry Skirt, Leaves, Puso)
  // ---------------------------------------------------------------------------

  // 1A. Authentic mottled pseudostem (Photo 6 qaulh8.jpg + Photo 4 qhtddt.jpg)
  const makePseudostemMaps = () => {
    const W = 512, H = 1024;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    const b = document.createElement('canvas');
    b.width = W; b.height = H;
    const bctx = b.getContext('2d');

    // Vertical gradient: fresh yellow-olive upper crown -> mottled olive-tan -> dry fibrous brown base
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.00, '#a6ba56');
    grad.addColorStop(0.18, '#8a9c40');
    grad.addColorStop(0.42, '#7c783c');
    grad.addColorStop(0.70, '#8d724e');
    grad.addColorStop(1.00, '#62482e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, W, H);

    // Broad soft overlapping vertical sheath shadows
    for (let s = 0; s < 5; s++) {
      const sx = (s / 5) * W + rRange(-14, 14);
      const sw = 18 + rand() * 20;
      const sg = ctx.createLinearGradient(sx - sw, 0, sx + sw, 0);
      sg.addColorStop(0.0, 'rgba(30,22,12,0)');
      sg.addColorStop(0.45, 'rgba(26,18,12,0.42)');
      sg.addColorStop(0.56, 'rgba(196,204,116,0.22)');
      sg.addColorStop(1.0, 'rgba(30,22,12,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sx - sw, 0, sw * 2, H);

      bctx.fillStyle = 'rgba(42,42,42,0.55)';
      bctx.fillRect(sx - 3, 0, 6, H);
    }

    // Dense vertical fibrous striations (sheath grain & weathered bark lines)
    for (let x = 0; x < W; x += 2) {
      const pick = rand();
      ctx.fillStyle = pick < 0.36
        ? `rgba(48,34,18,${rRange(0.08, 0.28)})`
        : pick < 0.72
          ? `rgba(182,148,112,${rRange(0.06, 0.22)})`
          : `rgba(164,190,74,${rRange(0.06, 0.16)})`;
      ctx.fillRect(x, 0, 1 + rand() * 2.2, H);

      const bv = Math.floor(114 + (rand() - 0.5) * 58);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, 0, 2, H);
    }

    // Vertical dry tan/pinkish-brown weathered smears (lower/mid trunk, Photo 4!)
    for (let i = 0; i < 160; i++) {
      const px = rand() * W;
      const py = H * (0.24 + rand() * 0.76);
      const col = rand() > 0.45 ? '#a27b5c' : '#704f35';
      drawSmearBlotch(ctx, px, py, rRange(10, 26), rRange(42, 130), col, rRange(0.14, 0.34));
    }

    // Iconic vertically streaked dark purplish-black / espresso stains (Photo 6 qaulh8.jpg!)
    for (let i = 0; i < 210; i++) {
      const py = Math.pow(rand(), 1.28) * H;
      const px = rand() * W;
      const w = rRange(3, 14);
      const h = rRange(22, 108);
      const pick = rand();
      const col = pick < 0.52 ? '#291a1c' : pick < 0.80 ? '#4d2b24' : '#181113';
      drawSmearBlotch(ctx, px, py, w, h, col, rRange(0.16, 0.46));

      bctx.fillStyle = 'rgba(65,65,65,0.22)';
      bctx.fillRect(px - w * 0.4, py - h * 0.4, w * 0.8, h * 0.8);
    }

    // Fine vertical cracks & subtle peeling fiber edges
    for (let i = 0; i < 120; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const len = rRange(36, 140);
      ctx.strokeStyle = `rgba(34,20,12,${rRange(0.22, 0.52)})`;
      ctx.lineWidth = rRange(0.8, 2.2);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + rRange(-5, 5), y + len * 0.5, x + rRange(-4, 4), y + len);
      ctx.stroke();
    }

    return {
      map: finishTex(c, { wrapS: THREE.RepeatWrapping }),
      bumpMap: finishTex(b, { linear: true, wrapS: THREE.RepeatWrapping })
    };
  };

  const trunkMaps = makePseudostemMaps();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: trunkMaps.map,
    bumpMap: trunkMaps.bumpMap,
    bumpScale: 0.024,
    roughness: 0.82,
    metalness: 0.02
  });

  // 1B. Seamless tapered outer sheath wrap (NO flat horizontal cut seams, NO polka dots!)
  const makeSheathTex = (dry = false) => {
    const W = 256, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // Tapered organic curved top + ragged fibrous bottom (feathered silhouette)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W * 0.14, H * 0.02);
    ctx.quadraticCurveTo(W * 0.5, 0, W * 0.86, H * 0.02);
    ctx.quadraticCurveTo(W * 0.96, H * 0.36, W * 0.88, H * 0.72);
    ctx.lineTo(W * 0.78, H * 0.90);
    ctx.lineTo(W * 0.65, H * 0.82);
    ctx.lineTo(W * 0.52, H * 0.98);
    ctx.lineTo(W * 0.38, H * 0.85);
    ctx.lineTo(W * 0.24, H * 0.92);
    ctx.lineTo(W * 0.12, H * 0.74);
    ctx.quadraticCurveTo(W * 0.04, H * 0.36, W * 0.14, H * 0.02);
    ctx.closePath();
    ctx.clip();

    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (dry) {
      g.addColorStop(0.0, '#9e7758');
      g.addColorStop(0.32, '#8b6344');
      g.addColorStop(0.72, '#714d32');
      g.addColorStop(1.0, '#4f3520');
    } else {
      g.addColorStop(0.0, '#a2b450');
      g.addColorStop(0.32, '#828e3f');
      g.addColorStop(0.68, '#806642');
      g.addColorStop(1.0, '#5a3d28');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Dense vertical bark fibers
    for (let x = 0; x < W; x += 2.5) {
      ctx.fillStyle = rand() > 0.5
        ? `rgba(42,26,16,${rRange(0.12, 0.34)})`
        : dry
          ? `rgba(198,162,130,${rRange(0.12, 0.30)})`
          : `rgba(192,208,98,${rRange(0.10, 0.24)})`;
      ctx.fillRect(x, 0, rRange(1.2, 2.8), H);
    }

    // Vertically smeared organic stains (NO spots!)
    for (let i = 0; i < 65; i++) {
      const col = dry
        ? (rand() > 0.45 ? '#5c3c26' : '#a88464')
        : (rand() > 0.4 ? '#2b1b1c' : '#57362a');
      drawSmearBlotch(ctx, rand() * W, rand() * H, rRange(5, 14), rRange(28, 86), col, rRange(0.16, 0.42));
    }

    // Soft side edge darkening
    const edgeL = ctx.createLinearGradient(0, 0, 34, 0);
    edgeL.addColorStop(0, 'rgba(38,22,14,0.68)');
    edgeL.addColorStop(1, 'rgba(38,22,14,0)');
    ctx.fillStyle = edgeL; ctx.fillRect(0, 0, 34, H);
    const edgeR = ctx.createLinearGradient(W - 34, 0, W, 0);
    edgeR.addColorStop(0, 'rgba(38,22,14,0)');
    edgeR.addColorStop(1, 'rgba(38,22,14,0.68)');
    ctx.fillStyle = edgeR; ctx.fillRect(W - 34, 0, 34, H);
    ctx.restore();

    // Soft feathered fade at top edge & frayed slits at bottom so sheaths blend organically into trunk
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    const topFade = ctx.createLinearGradient(0, 0, 0, H * 0.24);
    topFade.addColorStop(0.0, 'rgba(255,255,255,0)');
    topFade.addColorStop(1.0, 'rgba(255,255,255,1)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, W, H * 0.24);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 6; i++) {
      const tx = rRange(32, W - 32);
      ctx.beginPath();
      ctx.moveTo(tx - rRange(2, 6), H);
      ctx.lineTo(tx + rRange(2, 6), H);
      ctx.lineTo(tx + rRange(-3, 3), H * rRange(0.55, 0.84));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    return finishTex(c);
  };

  const liveSheathMat = new THREE.MeshStandardMaterial({
    map: makeSheathTex(false),
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0.02
  });

  const drySheathMat = new THREE.MeshStandardMaterial({
    map: makeSheathTex(true),
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.94,
    metalness: 0.0
  });

  // Solid dry bark material (for base collar scraps & curled puso bracts without top fade!)
  const makeSolidDryBarkTex = () => {
    const W = 256, H = 256;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#785038');
    g.addColorStop(0.5, '#5b3925');
    g.addColorStop(1.0, '#3e2517');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 3) {
      ctx.fillStyle = rand() > 0.5 ? `rgba(28,16,10,${rRange(0.16, 0.38)})` : `rgba(162,124,90,${rRange(0.12, 0.28)})`;
      ctx.fillRect(x, 0, 2, H);
    }
    return finishTex(c);
  };
  const darkDryBarkMat = new THREE.MeshStandardMaterial({
    map: makeSolidDryBarkTex(),
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  // 1C. Natural crinkled fibrous hanging dead banana leaves (NO cartoon black outlines!)
  const makeDryDeadLeafTex = () => {
    const W = 512, H = 1024;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // Dead midrib core
    const mr = ctx.createLinearGradient(W * 0.5 - 10, 0, W * 0.5 + 10, 0);
    mr.addColorStop(0, '#4a321f');
    mr.addColorStop(0.5, '#7c5d41');
    mr.addColorStop(1, '#442e1d');
    ctx.fillStyle = mr;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 8, 0);
    ctx.lineTo(W * 0.5 + 8, 0);
    ctx.lineTo(W * 0.5 + 3, H * 0.90);
    ctx.lineTo(W * 0.5 - 3, H * 0.90);
    ctx.closePath();
    ctx.fill();

    // Soft organic shredded papery ribbons (pale pinkish-tan / warm cinnamon / umber, NO stroke!)
    const ribbons = 28;
    for (let i = 0; i < ribbons; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const startY = (Math.floor(i / 2) / (ribbons / 2)) * H * 0.72 + rRange(-10, 12);
      const ribLen = rRange(H * 0.14, H * 0.34);
      const ribW = rRange(10, 26);
      const spreadX = side * rRange(42, W * 0.44);
      const midX = W * 0.5 + spreadX * rRange(0.42, 0.65);
      const endY = Math.min(H - 8, startY + ribLen);

      const rg = ctx.createLinearGradient(W * 0.5, startY, W * 0.5 + spreadX, endY);
      const pick = rand();
      if (pick < 0.36) {
        rg.addColorStop(0, '#725338');
        rg.addColorStop(0.55, '#a88466'); // pinkish-tan dry leaf (Photo 4!)
        rg.addColorStop(1, '#6b4c33');
      } else if (pick < 0.72) {
        rg.addColorStop(0, '#5a3e28');
        rg.addColorStop(0.55, '#8a6648');
        rg.addColorStop(1, '#4c3422');
      } else {
        rg.addColorStop(0, '#4f3827');
        rg.addColorStop(0.5, '#6e523b');
        rg.addColorStop(1, '#3b281b');
      }

      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + side * 4, startY);
      ctx.bezierCurveTo(
        midX * 0.85 + W * 0.08, startY + ribLen * 0.25,
        midX + side * 12, startY + ribLen * 0.65,
        W * 0.5 + spreadX, endY
      );
      ctx.lineTo(
        W * 0.5 + spreadX - side * ribW * 0.55,
        endY + rRange(-18, 6)
      );
      ctx.bezierCurveTo(
        midX - side * ribW * 0.4, startY + ribLen * 0.65 + 10,
        midX * 0.82 + W * 0.08, startY + ribLen * 0.28 + 14,
        W * 0.5 + side * 4, startY + 22
      );
      ctx.closePath();
      ctx.fill();

      // Delicate internal fiber highlight vein (NO hard outline!)
      ctx.strokeStyle = 'rgba(218,186,154,0.22)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + side * 5, startY + 8);
      ctx.quadraticCurveTo(midX, startY + ribLen * 0.42, W * 0.5 + spreadX - side * ribW * 0.28, endY - 6);
      ctx.stroke();
    }

    return finishTex(c);
  };

  const dryLeafSkirtMat = new THREE.MeshStandardMaterial({
    map: makeDryDeadLeafTex(),
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.94,
    metalness: 0.0
  });

  // 1D. High-resolution wind-shredded banana leaf blade (3 modes + bumpMap + subtle translucent glow!)
  const makeLeafMaps = (mode = 'fresh') => {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const b = document.createElement('canvas');
    b.width = W; b.height = H;
    const bctx = b.getContext('2d');
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, W, H);

    const midY = H / 2;
    const halfW = (u) => {
      if (u <= 0 || u >= 1) return 0;
      const rise = Math.min(1, Math.pow(u / 0.14, 0.55));
      const tip = u > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2))) : 1;
      const body = 0.96 + Math.sin(u * Math.PI) * 0.04;
      return (H * 0.445) * rise * body * (u > 0.88 ? Math.max(0.34, tip) : 1);
    };

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(8, midY);
    for (let x = 8; x <= W - 10; x += 10) {
      ctx.lineTo(x, midY - halfW((x - 8) / (W - 18)));
    }
    for (let x = W - 10; x >= 8; x -= 10) {
      ctx.lineTo(x, midY + halfW((x - 8) / (W - 18)));
    }
    ctx.closePath();
    ctx.clip();

    // Lush rich banana-green gradients (Photos 1, 2, 3, 6)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (mode === 'bright') {
      bg.addColorStop(0.0, '#4d9620');
      bg.addColorStop(0.24, '#6cb82c');
      bg.addColorStop(0.50, '#88d03e');
      bg.addColorStop(0.76, '#62ad28');
      bg.addColorStop(1.0, '#458a1c');
    } else if (mode === 'weathered') {
      bg.addColorStop(0.0, '#5a7a26');
      bg.addColorStop(0.22, '#6f922f');
      bg.addColorStop(0.50, '#86a939');
      bg.addColorStop(0.78, '#628428');
      bg.addColorStop(1.0, '#4e6c22');
    } else {
      bg.addColorStop(0.0, '#2e721a');
      bg.addColorStop(0.24, '#479428');
      bg.addColorStop(0.50, '#64b034');
      bg.addColorStop(0.76, '#3f8922');
      bg.addColorStop(1.0, '#296516');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Dense parallel lateral rib veins (defining feature in ALL 6 reference photos!)
    for (let x = 14; x < W - 10; x += 6) {
      const dark = Math.floor(x / 6) % 2 === 0;
      ctx.strokeStyle = dark
        ? `rgba(18,50,10,${rRange(0.14, 0.26)})`
        : `rgba(182,232,96,${rRange(0.12, 0.22)})`;
      ctx.lineWidth = rRange(1.2, 2.0);
      ctx.beginPath();
      ctx.moveTo(x, midY);
      ctx.lineTo(x + 24, 0);
      ctx.moveTo(x, midY);
      ctx.lineTo(x + 24, H);
      ctx.stroke();

      bctx.strokeStyle = dark ? '#585858' : '#b2b2b2';
      bctx.lineWidth = 1.8;
      bctx.beginPath();
      bctx.moveTo(x, midY);
      bctx.lineTo(x + 24, 0);
      bctx.moveTo(x, midY);
      bctx.lineTo(x + 24, H);
      bctx.stroke();
    }

    // Natural vein-aligned dried edge streaks (NO paintball spots!)
    const streakCount = mode === 'weathered' ? 56 : mode === 'bright' ? 14 : 10;
    for (let i = 0; i < streakCount; i++) {
      const sx = rRange(70, W - 20);
      const side = rand() > 0.5 ? 1 : -1;
      const hw = halfW((sx - 8) / (W - 18));
      const lenFrac = mode === 'weathered' ? rRange(0.18, 0.55) : rRange(0.06, 0.16);
      const yEdge = midY + side * hw;
      const yIn = midY + side * hw * (1 - lenFrac);
      const xShift = 24 * lenFrac;
      const sw = mode === 'weathered' ? rRange(10, 26) : rRange(6, 14);
      const sg = ctx.createLinearGradient(sx, yEdge, sx - xShift, yIn);
      const colRgb = rand() > 0.38 ? '128,82,36' : '168,128,46';
      sg.addColorStop(0.0, `rgba(${colRgb},${mode === 'weathered' ? rRange(0.58, 0.85) : rRange(0.35, 0.62)})`);
      sg.addColorStop(0.65, `rgba(${colRgb},${mode === 'weathered' ? 0.28 : 0.12})`);
      sg.addColorStop(1.0, `rgba(${colRgb},0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sx, yEdge);
      ctx.lineTo(sx + sw, yEdge);
      ctx.lineTo(sx - xShift + sw * 0.6, yIn);
      ctx.lineTo(sx - xShift, yIn);
      ctx.closePath();
      ctx.fill();
    }

    // Prominent tapering bright yellow-green central midrib
    const mr = ctx.createLinearGradient(0, midY - 14, 0, midY + 14);
    mr.addColorStop(0.0, '#4c7620');
    mr.addColorStop(0.48, mode === 'weathered' ? '#b8c858' : '#d0e86c');
    mr.addColorStop(1.0, '#466c1a');
    ctx.fillStyle = mr;
    ctx.beginPath();
    ctx.moveTo(0, midY - 14);
    ctx.lineTo(W - 12, midY - 2.5);
    ctx.lineTo(W - 12, midY + 2.5);
    ctx.lineTo(0, midY + 14);
    ctx.closePath();
    ctx.fill();

    bctx.fillStyle = '#e8e8e8';
    bctx.beginPath();
    bctx.moveTo(0, midY - 12);
    bctx.lineTo(W - 12, midY - 2);
    bctx.lineTo(W - 12, midY + 2);
    bctx.lineTo(0, midY + 12);
    bctx.closePath();
    bctx.fill();

    // Subtle toasted brown rim margin (Photo 2)
    if (mode !== 'fresh') {
      ctx.strokeStyle = mode === 'weathered' ? 'rgba(110,66,26,0.72)' : 'rgba(134,86,28,0.44)';
      ctx.lineWidth = mode === 'weathered' ? 14 : 6;
      ctx.stroke();
    }
    ctx.restore();

    // Authentic irregular wind-split ribbon notches along lateral veins
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const numSplits = mode === 'weathered' ? 19 : mode === 'bright' ? 11 : 15;
    for (let s = 0; s < numSplits; s++) {
      const side = s % 2 === 0 ? -1 : 1;
      const sx = 78 + (s / numSplits) * (W - 142) + rRange(-24, 24);
      const hw = halfW((sx - 8) / (W - 18));
      const depth = hw * rRange(0.54, 0.94);
      const gapOuter = rRange(4, mode === 'weathered' ? 22 : 12);
      const skew = 22 + rRange(4, 15);
      ctx.beginPath();
      ctx.moveTo(sx + skew - gapOuter * 0.72, midY + side * (hw + 14));
      ctx.lineTo(sx + skew + gapOuter * 0.72, midY + side * (hw + 14));
      ctx.lineTo(sx + rRange(0, 4), midY + side * Math.max(10, hw - depth));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    return { map: finishTex(c), bumpMap: finishTex(b, { linear: true }) };
  };

  const freshMaps = makeLeafMaps('fresh');
  const brightMaps = makeLeafMaps('bright');
  const weatheredMaps = makeLeafMaps('weathered');

  // Subtle green emissive bounce mimics sunlit tropical leaf translucency (prevents black undersides!)
  const freshLeafMat = new THREE.MeshStandardMaterial({
    map: freshMaps.map, bumpMap: freshMaps.bumpMap, bumpScale: 0.012,
    emissive: '#1e420e', emissiveIntensity: 0.32,
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.50, metalness: 0.02
  });
  const brightLeafMat = new THREE.MeshStandardMaterial({
    map: brightMaps.map, bumpMap: brightMaps.bumpMap, bumpScale: 0.012,
    emissive: '#284f10', emissiveIntensity: 0.28,
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.52, metalness: 0.02
  });
  const weatheredLeafMat = new THREE.MeshStandardMaterial({
    map: weatheredMaps.map, bumpMap: weatheredMaps.bumpMap, bumpScale: 0.014,
    emissive: '#223610', emissiveIntensity: 0.24,
    alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.70, metalness: 0.01
  });

  // 1E. Pale yellow-green petiole stalk with dark purple-charcoal streaks (Photo 6!)
  const makePetioleTex = () => {
    const W = 256, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#d2dc90');
    g.addColorStop(0.42, '#abc258');
    g.addColorStop(1.0, '#729a30');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 5) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(64,84,26,0.14)' : 'rgba(226,238,168,0.18)';
      ctx.fillRect(x, 0, 2, H);
    }
    for (let i = 0; i < 110; i++) {
      const py = Math.pow(rand(), 1.9) * H * 0.64;
      drawSmearBlotch(ctx, rand() * W, py, rRange(3, 10), rRange(16, 62), rand() > 0.35 ? '#2a1a1c' : '#563026', rRange(0.18, 0.46));
    }
    return finishTex(c, { wrapS: THREE.RepeatWrapping });
  };
  const petioleMat = new THREE.MeshStandardMaterial({
    map: makePetioleTex(),
    roughness: 0.54,
    metalness: 0.02,
    side: THREE.DoubleSide
  });

  // 1F. Segmented rachis stem texture (Photo 5!)
  const makeRachisTex = () => {
    const W = 256, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#688c2c';
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 26) {
      ctx.fillStyle = '#483422';
      ctx.fillRect(0, y, W, 9);
      ctx.fillStyle = '#9bb44c';
      ctx.fillRect(0, y + 9, W, 4);
    }
    return finishTex(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  };
  const rachisMat = new THREE.MeshStandardMaterial({
    map: makeRachisTex(),
    roughness: 0.70,
    metalness: 0.02
  });

  // 1G. Maroon-plum "puso ng saging" bract texture (Photo 5!)
  const makePusoBractTex = () => {
    const W = 256, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#441f2b');
    g.addColorStop(0.28, '#723246');
    g.addColorStop(0.62, '#964b60'); // warm dusty rose-maroon waxy center (Photo 5!)
    g.addColorStop(0.90, '#622838');
    g.addColorStop(1.0, '#361520');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W * 0.5, H * 0.54, 16, W * 0.5, H * 0.54, W * 0.58);
    rg.addColorStop(0, 'rgba(220,148,166,0.36)');
    rg.addColorStop(1, 'rgba(60,20,30,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 4.5) {
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(232,174,190,0.18)' : 'rgba(34,12,20,0.22)';
      ctx.lineWidth = rRange(0.9, 1.9);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + rRange(-5, 5), H);
      ctx.stroke();
    }
    return finishTex(c);
  };
  const pusoBractMat = new THREE.MeshStandardMaterial({
    map: makePusoBractTex(),
    emissive: '#220b12',
    emissiveIntensity: 0.16,
    roughness: 0.54,
    metalness: 0.03,
    side: THREE.DoubleSide
  });

  // 1H. Lively bright sunlit green saba/lakatan banana skin (Photo 5! NO green*green darkening!)
  const makeBananaTex = () => {
    const W = 256, H = 256;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0.0, '#628e20');
    g.addColorStop(0.22, '#82b62c');
    g.addColorStop(0.55, '#9cd03c');
    g.addColorStop(0.84, '#7cb028');
    g.addColorStop(1.0, '#557f1b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 52) {
      ctx.fillStyle = 'rgba(226,246,138,0.20)';
      ctx.fillRect(0, y, W, 11);
      ctx.fillStyle = 'rgba(46,72,14,0.16)';
      ctx.fillRect(0, y + 26, W, 8);
    }
    return finishTex(c);
  };
  const bananaTex = makeBananaTex();

  // 1I. Earth mound soil texture
  const makeSoilTex = () => {
    const W = 256, H = 256;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4e3f2d';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) {
      const pick = rand();
      ctx.fillStyle = pick < 0.45 ? '#3a2d1f' : pick < 0.78 ? '#6d573d' : pick < 0.92 ? '#596e2c' : '#8d7352';
      ctx.beginPath();
      ctx.arc(rand() * W, rand() * H, rRange(1.5, 6), 0, Math.PI * 2);
      ctx.fill();
    }
    return finishTex(c, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  };

  // ---------------------------------------------------------------------------
  // 2. Geometry Builders
  // ---------------------------------------------------------------------------
  const makeCurvedSheathGeo = (width, height, wrapArc, baseFlare, curl) => {
    const g = new THREE.PlaneGeometry(width, height, 6, 10);
    g.translate(0, -height / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const nx = x / (width / 2);
      const v = Math.min(1, Math.max(0, -y / height));
      const ang = nx * wrapArc * 0.5;
      const rad = width * 0.52 / Math.max(0.25, wrapArc * 0.5);
      const flare = Math.pow(v, 1.65) * curl + Math.pow(v, 2.5) * baseFlare;
      const zCurve = (Math.cos(ang) - 1) * rad + flare;
      const xCurve = Math.sin(ang) * rad * (1 - v * 0.12);
      p.setXYZ(i, xCurve, y, zCurve);
    }
    g.computeVertexNormals();
    return g;
  };

  const makeGroovedPetioleGeo = (stalkLen, rise, baseWidth = 0.088, tipWidth = 0.022) => {
    const segU = 12, segV = 5;
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= segU; i++) {
      const u = i / segU;
      const x = -0.05 + u * (stalkLen + 0.24);
      const yCenter = -0.14 * (1 - u) + Math.sin(u * Math.PI * 0.72) * rise;
      const halfW = baseWidth * (1 - u * 0.74) + tipWidth * u;
      const grooveDepth = halfW * 0.62;
      for (let j = 0; j <= segV; j++) {
        const v = (j / segV) * 2 - 1;
        const z = v * halfW;
        const y = yCenter + (v * v) * grooveDepth - (1 - v * v) * (halfW * 0.26);
        positions.push(x, y, z);
        uvs.push(j / segV, u);
      }
    }
    const row = segV + 1;
    for (let i = 0; i < segU; i++) {
      for (let j = 0; j < segV; j++) {
        const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const makeLeafBladeGeo = (length, width, archLift, tipDroop, vFold, twist, seedOff) => {
    const geo = new THREE.PlaneGeometry(length, width, 26, 8);
    geo.translate(length / 2, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const u = Math.min(1, Math.max(0, x / length));
      const v = Math.abs(y) / (width / 2);
      const curveZ = Math.sin(u * Math.PI * 0.7) * archLift - Math.pow(u, 2.02) * tipDroop;
      const fold = -v * vFold * (0.35 + Math.sin(u * Math.PI) * 0.75) - Math.pow(v, 2.6) * 0.045;
      const stripWave = Math.sin(u * 17.0 + seedOff + (y > 0 ? 0.9 : 0.0)) * 0.036 * v;
      const zTwist = y * Math.sin(u * Math.PI * 0.85) * twist;
      p.setZ(i, curveZ + fold + stripWave + zTwist);
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  };

  const leafActors = [];
  const dryActors = [];

  const buildBananaPlant = (cfg) => {
    const plant = new THREE.Group();
    const { trunkH, baseR, leanX, leanZ, tiers, dryCount, sheathRings, hasBunch, seedOff } = cfg;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(leanX * 0.28, trunkH * 0.28, leanZ * 0.28),
      new THREE.Vector3(leanX * 0.65, trunkH * 0.62, leanZ * 0.65),
      new THREE.Vector3(leanX, trunkH, leanZ)
    ]);

    const tGeo = new THREE.TubeGeometry(curve, 36, baseR, 18, false);
    const tp = tGeo.attributes.position;
    const tv = new THREE.Vector3(), tcp = new THREE.Vector3();
    for (let i = 0; i < tp.count; i++) {
      tv.fromBufferAttribute(tp, i);
      const t = Math.min(1, Math.max(0, tv.y / trunkH));
      curve.getPointAt(t, tcp);
      const baseFlare = Math.exp(-t * 8.5) * 0.42;
      const taper = 1.0 - t * 0.34 + baseFlare;
      const ridge = 1.0 + Math.sin(t * 28 + seedOff) * 0.022 + Math.cos(Math.atan2(tv.z - tcp.z, tv.x - tcp.x) * 5) * 0.032;
      tv.sub(tcp).multiplyScalar(taper * ridge).add(tcp);
      tp.setXYZ(i, tv.x, Math.max(0, tv.y), tv.z);
    }
    tGeo.computeVertexNormals();
    const trunkMesh = new THREE.Mesh(tGeo, trunkMat);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;
    plant.add(trunkMesh);

    // Seamless overlapping curved sheaths clinging tightly to trunk (NO horizontal ledges!)
    const wrapGeo = makeCurvedSheathGeo(baseR * 2.05, trunkH * 0.30, 1.95, 0.02, 0.045);
    for (let i = 0; i < sheathRings; i++) {
      const t = 0.28 + (i / sheathRings) * 0.68;
      const pt = curve.getPointAt(t);
      const a = i * 2.35 + seedOff;
      const holder = new THREE.Group();
      const rad = baseR * (0.99 - t * 0.30);
      holder.position.set(pt.x + Math.cos(a) * rad, pt.y + 0.06, pt.z + Math.sin(a) * rad);
      holder.rotation.y = -a + Math.PI / 2;
      const sh = new THREE.Mesh(wrapGeo, (t < 0.56 || rand() < 0.28) ? drySheathMat : liveSheathMat);
      sh.scale.set(rRange(0.88, 1.12), rRange(0.85, 1.18), 1);
      sh.rotation.x = -rRange(0.015, 0.065);
      sh.castShadow = true;
      sh.receiveShadow = true;
      holder.add(sh);
      plant.add(holder);
    }

    // Ground-clamped flared peeling dried sheaths at base (guarantees minY >= 0.0!)
    const numBase = hasBunch ? 6 : 4;
    for (let i = 0; i < numBase; i++) {
      const a = (i / numBase) * Math.PI * 2 + rand() * 0.35;
      const attachT = rRange(0.14, 0.22);
      const pt = curve.getPointAt(attachT);
      // Height never pokes deep below ground y=0!
      const hLen = Math.max(0.28, pt.y - 0.01);
      const bcGeo = makeCurvedSheathGeo(baseR * 2.2, hLen, 1.5, 0.16, 0.14);
      const holder = new THREE.Group();
      holder.position.set(pt.x + Math.cos(a) * (baseR * 1.04), pt.y, pt.z + Math.sin(a) * (baseR * 1.04));
      holder.rotation.y = -a + Math.PI / 2;
      const m = new THREE.Mesh(bcGeo, darkDryBarkMat);
      m.rotation.x = -rRange(0.08, 0.22);
      m.scale.set(rRange(0.88, 1.15), 1, 1);
      m.castShadow = true;
      m.receiveShadow = true;
      holder.add(m);
      plant.add(holder);
    }

    // Broken dried petiole stubs along trunk (Photos 1 & 2)
    if (hasBunch) {
      for (let i = 0; i < 5; i++) {
        const t = rRange(0.38, 0.78);
        const pt = curve.getPointAt(t);
        const a = i * 2.15 + 0.5;
        const stub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.038, 0.18, 6),
          darkDryBarkMat
        );
        stub.position.set(pt.x + Math.cos(a) * (baseR * 0.88), pt.y, pt.z + Math.sin(a) * (baseR * 0.88));
        stub.rotation.z = Math.cos(a) * -0.95;
        stub.rotation.x = Math.sin(a) * 0.95;
        stub.castShadow = true;
        plant.add(stub);
      }
    }

    // Compact clinging skirt of crinkled shredded dried brown dead leaves (leaves upper trunk visible!)
    const drySkirtGeo = new THREE.PlaneGeometry(baseR * 3.8, trunkH * 0.36, 5, 10);
    drySkirtGeo.translate(0, -trunkH * 0.18, 0);
    const dsp = drySkirtGeo.attributes.position;
    for (let i = 0; i < dsp.count; i++) {
      const y = dsp.getY(i), x = dsp.getX(i);
      const u = Math.min(1, Math.max(0, -y / (trunkH * 0.36)));
      dsp.setZ(i, Math.sin(u * Math.PI * 0.85) * 0.11 - u * 0.03 + Math.cos(x * 8) * 0.038 * u);
    }
    drySkirtGeo.computeVertexNormals();

    for (let i = 0; i < dryCount; i++) {
      const a = (i / dryCount) * Math.PI * 2 + rand() * 0.35;
      const t = rRange(0.46, 0.76); // keeps gorgeous upper mottled trunk exposed!
      const pt = curve.getPointAt(t);
      const holder = new THREE.Group();
      const rad = baseR * 0.82;
      holder.position.set(pt.x + Math.cos(a) * rad, pt.y, pt.z + Math.sin(a) * rad);
      holder.rotation.y = -a + Math.PI / 2;
      const dm = new THREE.Mesh(drySkirtGeo, dryLeafSkirtMat);
      dm.scale.set(rRange(0.75, 1.18), rRange(0.78, 1.18), 1);
      dm.rotation.x = -rRange(0.06, 0.22);
      dm.castShadow = true;
      holder.add(dm);
      plant.add(holder);
      dryActors.push({ mesh: dm, baseX: dm.rotation.x, phase: rand() * Math.PI * 2 });
    }

    // Crown group nestled cleanly into top of pseudostem
    const crown = new THREE.Group();
    crown.position.set(leanX, trunkH - 0.12, leanZ);
    plant.add(crown);

    for (const tier of tiers) {
      for (let i = 0; i < tier.count; i++) {
        const yaw = (i / tier.count) * Math.PI * 2 + tier.yawOff + rRange(-0.18, 0.18);
        const pivot = new THREE.Group();
        pivot.rotation.y = yaw;
        pivot.position.y = tier.yOff + rRange(-0.04, 0.04);

        const arm = new THREE.Group();
        arm.rotation.z = tier.pitch + rRange(-0.10, 0.10);
        arm.rotation.x = rRange(-0.07, 0.07);

        const petGeo = makeGroovedPetioleGeo(tier.stalkLen, tier.stalkRise || 0.14, baseR * 0.56, 0.022);
        const petMesh = new THREE.Mesh(petGeo, petioleMat);
        petMesh.castShadow = true;
        petMesh.receiveShadow = true;
        arm.add(petMesh);

        const bladeGeo = makeLeafBladeGeo(
          tier.len * rRange(0.92, 1.08),
          tier.wid * rRange(0.92, 1.08),
          tier.lift, tier.droop, tier.vFold, rRange(-0.08, 0.08),
          seedOff + i * 1.7 + tier.pitch * 3
        );
        const mat = tier.mat === 'weathered' ? weatheredLeafMat : tier.mat === 'bright' ? brightLeafMat : freshLeafMat;
        const blade = new THREE.Mesh(bladeGeo, mat);
        blade.position.set(tier.stalkLen, (tier.stalkRise || 0.14) * 0.72 - 0.02, 0);
        blade.castShadow = true;
        blade.receiveShadow = true;
        arm.add(blade);

        pivot.add(arm);
        crown.add(pivot);
        leafActors.push({
          arm, baseZ: arm.rotation.z, baseX: arm.rotation.x,
          phase: rand() * Math.PI * 2, amp: 0.018 + rand() * 0.014
        });
      }
    }

    // Upright rolled bright chartreuse central cigar leaf (Photo 6!)
    const shootH = hasBunch ? 1.28 : 0.72;
    const shootGeo = new THREE.CylinderGeometry(0.012, 0.056, shootH, 10, 4);
    shootGeo.translate(0, shootH / 2, 0);
    const shoot = new THREE.Mesh(
      shootGeo,
      new THREE.MeshStandardMaterial({ color: '#8cc93b', roughness: 0.44, emissive: '#224408', emissiveIntensity: 0.2 })
    );
    shoot.position.set(0.02, 0.02, 0.0);
    shoot.rotation.z = -0.06;
    shoot.castShadow = true;
    crown.add(shoot);

    return { plant, crown };
  };

  // ---------------------------------------------------------------------------
  // 3. Build Hero Mature Tree + Companion Stalk ("Saha") + Baby Pup ("Suwi")
  // ---------------------------------------------------------------------------
  const hero = buildBananaPlant({
    trunkH: 3.65, baseR: 0.175, leanX: 0.06, leanZ: -0.02,
    sheathRings: 10, dryCount: 8, hasBunch: true, seedOff: 0.0,
    tiers: [
      { count: 4, pitch: 0.96, stalkLen: 0.62, stalkRise: 0.12, len: 2.25, wid: 0.94, lift: 0.18, droop: 0.36, vFold: 0.18, mat: 'bright', yawOff: 0.25, yOff: 0.14 },
      { count: 6, pitch: 0.38, stalkLen: 0.78, stalkRise: 0.16, len: 2.75, wid: 1.06, lift: 0.30, droop: 0.98, vFold: 0.20, mat: 'fresh', yawOff: 0.72, yOff: 0.0 },
      { count: 4, pitch: -0.10, stalkLen: 0.68, stalkRise: 0.12, len: 2.52, wid: 1.00, lift: 0.24, droop: 1.38, vFold: 0.22, mat: 'weathered', yawOff: 1.15, yOff: -0.12 }
    ]
  });
  grp.add(hero.plant);

  const saha = buildBananaPlant({
    trunkH: 2.02, baseR: 0.115, leanX: -0.28, leanZ: -0.12,
    sheathRings: 6, dryCount: 4, hasBunch: false, seedOff: 4.3,
    tiers: [
      { count: 3, pitch: 0.92, stalkLen: 0.42, stalkRise: 0.08, len: 1.48, wid: 0.68, lift: 0.14, droop: 0.28, vFold: 0.14, mat: 'bright', yawOff: 0.9, yOff: 0.08 },
      { count: 4, pitch: 0.34, stalkLen: 0.50, stalkRise: 0.10, len: 1.72, wid: 0.76, lift: 0.20, droop: 0.72, vFold: 0.16, mat: 'fresh', yawOff: 1.5, yOff: -0.02 }
    ]
  });
  saha.plant.position.set(-0.34, 0, -0.20);
  grp.add(saha.plant);

  const pup = buildBananaPlant({
    trunkH: 0.76, baseR: 0.062, leanX: 0.12, leanZ: 0.08,
    sheathRings: 2, dryCount: 1, hasBunch: false, seedOff: 9.1,
    tiers: [
      { count: 4, pitch: 0.72, stalkLen: 0.24, stalkRise: 0.05, len: 0.88, wid: 0.42, lift: 0.09, droop: 0.24, vFold: 0.12, mat: 'bright', yawOff: 0.4, yOff: 0.02 }
    ]
  });
  pup.plant.position.set(0.32, 0, 0.22);
  grp.add(pup.plant);

  // ---------------------------------------------------------------------------
  // 4. Showpiece Banana Bunch ("Piling"), Segmented Rachis & Tight Teardrop "Puso"
  //    (Matched closely to Photo 5 tfjrtz.jpg!)
  // ---------------------------------------------------------------------------
  const bunchPivot = new THREE.Group();
  bunchPivot.position.set(0.0, -0.04, 0.0); // emerges cleanly from inside center crown!
  bunchPivot.rotation.y = 0.28;
  hero.crown.add(bunchPivot);

  const pedCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.08, 0.0),
    new THREE.Vector3(0.18, 0.24, 0.14),
    new THREE.Vector3(0.46, 0.08, 0.34),
    new THREE.Vector3(0.58, -0.34, 0.44),
    new THREE.Vector3(0.58, -0.92, 0.46),
    new THREE.Vector3(0.62, -1.36, 0.49),
    new THREE.Vector3(0.68, -1.56, 0.52)
  ]);
  const pedMesh = new THREE.Mesh(
    new THREE.TubeGeometry(pedCurve, 32, 0.044, 10, false),
    new THREE.MeshStandardMaterial({ color: '#6b9428', roughness: 0.52 })
  );
  pedMesh.castShadow = true;
  bunchPivot.add(pedMesh);

  // Plump 5-angled curved green saba/lakatan banana finger (Photo 5 proportions!)
  const fingerPts = [
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.04, -0.028, 0.0),
    new THREE.Vector3(0.14, -0.056, 0.0),
    new THREE.Vector3(0.24, -0.012, 0.0),
    new THREE.Vector3(0.30, 0.082, 0.0)
  ];
  const fingerCurve = new THREE.CatmullRomCurve3(fingerPts);
  const fingerGeo = new THREE.TubeGeometry(fingerCurve, 12, 0.036, 6, false);
  const fp = fingerGeo.attributes.position;
  const fv = new THREE.Vector3(), fcp = new THREE.Vector3();
  for (let i = 0; i < fp.count; i++) {
    fv.fromBufferAttribute(fp, i);
    const t = Math.min(1, Math.max(0, fv.x / 0.30));
    fingerCurve.getPointAt(t, fcp);
    const profile = t < 0.14
      ? 0.44 + (t / 0.14) * 0.56
      : t > 0.84
        ? 1.0 - ((t - 0.84) / 0.16) * 0.68
        : 1.0 + Math.sin(t * Math.PI) * 0.22;
    fv.sub(fcp).multiplyScalar(profile).add(fcp);
    fp.setXYZ(i, fv.x, fv.y, fv.z);
  }
  fingerGeo.computeVertexNormals();

  // Neutral-warm tints so bananaTex stays lush sunlit lime-green (NO darkening!)
  const bananaHues = ['#ffffff', '#f5ffd9', '#e8f5c8', '#fcffe8'].map((col) =>
    new THREE.MeshStandardMaterial({
      map: bananaTex,
      color: col,
      emissive: '#223608',
      emissiveIntensity: 0.22,
      roughness: 0.42,
      metalness: 0.02
    })
  );
  const tipMat = new THREE.MeshStandardMaterial({ color: '#2b1c12', roughness: 0.92 });
  const tipGeo = new THREE.ConeGeometry(0.009, 0.026, 5);
  tipGeo.translate(0, 0.011, 0);

  // Tightly shingled overlapping hands ("piling") matching Photo 5 density!
  const handSpecs = [
    { t: 0.30, rows: 2, count: 16, r: 0.042, scale: 1.05, arc: Math.PI * 1.94 },
    { t: 0.38, rows: 2, count: 16, r: 0.039, scale: 1.00, arc: Math.PI * 1.90 },
    { t: 0.46, rows: 2, count: 14, r: 0.036, scale: 0.94, arc: Math.PI * 1.84 },
    { t: 0.54, rows: 2, count: 12, r: 0.032, scale: 0.86, arc: Math.PI * 1.72 }
  ];
  const handAnchor = new THREE.Vector3();
  const handEndPt = fingerCurve.getPointAt(1);
  for (let hi = 0; hi < handSpecs.length; hi++) {
    const hs = handSpecs[hi];
    pedCurve.getPointAt(hs.t, handAnchor);
    const handGrp = new THREE.Group();
    handGrp.position.copy(handAnchor);
    handGrp.rotation.y = hi * 0.42;

    const cushion = new THREE.Mesh(
      new THREE.TorusGeometry(hs.r + 0.008, 0.022, 6, 12),
      rachisMat
    );
    cushion.rotation.x = Math.PI / 2;
    handGrp.add(cushion);

    for (let row = 0; row < hs.rows; row++) {
      const perRow = Math.ceil(hs.count / hs.rows);
      for (let i = 0; i < perRow; i++) {
        const ang = -hs.arc * 0.5 + (i / Math.max(1, perRow - 1)) * hs.arc + (row * 0.16);
        const fHolder = new THREE.Group();
        fHolder.rotation.y = ang;
        const sc = hs.scale * (row === 0 ? 1.0 : 0.93) * rRange(0.95, 1.05);
        const fMesh = new THREE.Mesh(fingerGeo, bananaHues[(i + hi + row) % bananaHues.length]);
        fMesh.position.set(hs.r, -row * 0.034, 0);
        fMesh.rotation.z = -0.26 - row * 0.14 + rRange(-0.05, 0.05);
        fMesh.scale.setScalar(sc);
        fMesh.castShadow = true;
        fMesh.receiveShadow = true;

        const tip = new THREE.Mesh(tipGeo, tipMat);
        tip.position.copy(handEndPt);
        tip.rotation.z = -0.95;
        fMesh.add(tip);

        fHolder.add(fMesh);
        handGrp.add(fHolder);
      }
    }
    bunchPivot.add(handGrp);
  }

  // Segmented spiral-scarred curved rachis tail (Photo 5!)
  const scarGeo = new THREE.TorusGeometry(0.038, 0.015, 6, 10);
  for (let s = 0; s < 13; s++) {
    const rt = 0.62 + (s / 12) * 0.36;
    const pt = pedCurve.getPointAt(rt);
    const tang = pedCurve.getTangentAt(rt);
    const ring = new THREE.Mesh(scarGeo, s % 2 === 0 ? rachisMat : darkDryBarkMat);
    ring.position.copy(pt);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tang);
    ring.scale.set(1.0 + Math.sin(s * 0.8) * 0.14, 1.0, 0.82);
    ring.castShadow = true;
    bunchPivot.add(ring);
  }

  // Tight plump teardrop maroon-plum "puso ng saging" (Photo 5!)
  const pusoGroup = new THREE.Group();
  pusoGroup.position.copy(pedCurve.getPointAt(1.0));
  pusoGroup.rotation.z = 0.18;
  bunchPivot.add(pusoGroup);

  const corePts = [
    new THREE.Vector2(0.0, -0.52),
    new THREE.Vector2(0.036, -0.45),
    new THREE.Vector2(0.095, -0.32),
    new THREE.Vector2(0.125, -0.18),
    new THREE.Vector2(0.112, -0.06),
    new THREE.Vector2(0.056, 0.01),
    new THREE.Vector2(0.0, 0.03)
  ];
  const coreMesh = new THREE.Mesh(new THREE.LatheGeometry(corePts, 18), pusoBractMat);
  coreMesh.castShadow = true;
  pusoGroup.add(coreMesh);

  // Tightly hugged overlapping cupped bracts (converging to rounded point, NO splayed artichoke!)
  const makeBractGeo = (w, h, cup, tipCurl) => {
    const g = new THREE.PlaneGeometry(w, h, 8, 12);
    g.translate(0, -h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const v = Math.min(1, Math.max(0, -y / h));
      const widthEnv = Math.sin(Math.pow(v, 0.6) * Math.PI);
      const sx = x * Math.max(0.06, widthEnv);
      const nx = sx / Math.max(0.01, w * 0.5);
      // Smoothly wraps belly & tapers back inward toward core tip
      const z = Math.sin(v * Math.PI) * 0.055 + (1 - nx * nx) * cup * Math.sin(v * Math.PI) + Math.pow(v, 2.5) * tipCurl;
      p.setXYZ(i, sx, y, z);
    }
    g.computeVertexNormals();
    return g;
  };

  const bractGeo = makeBractGeo(0.18, 0.44, 0.025, -0.015);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const h1 = new THREE.Group();
    h1.rotation.y = a;
    const b1 = new THREE.Mesh(bractGeo, pusoBractMat);
    b1.position.set(0, -0.02, 0.065);
    b1.rotation.x = 0.03; // hugs tightly inward to form plump teardrop!
    b1.castShadow = true;
    h1.add(b1);
    pusoGroup.add(h1);
  }

  // 4 dark curled withered upper spent bracts flaring open at collar (Photo 5!)
  const curledBractGeo = makeBractGeo(0.15, 0.22, 0.032, 0.14);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const h3 = new THREE.Group();
    h3.rotation.y = a;
    const b3 = new THREE.Mesh(curledBractGeo, darkDryBarkMat);
    b3.position.set(0, 0.01, 0.064);
    b3.rotation.x = -0.62;
    b3.castShadow = true;
    h3.add(b3);
    pusoGroup.add(h3);
  }

  // Ring of tiny pale golden spent male florets nestled under collar (Photo 5!)
  const floretMat = new THREE.MeshStandardMaterial({ color: '#c8ae62', roughness: 0.8 });
  const floretGeo = new THREE.CylinderGeometry(0.005, 0.008, 0.055, 4);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const fl = new THREE.Mesh(floretGeo, floretMat);
    fl.position.set(Math.cos(a) * 0.072, 0.01, Math.sin(a) * 0.072);
    fl.rotation.set(Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85);
    pusoGroup.add(fl);
  }

  // ---------------------------------------------------------------------------
  // 5. Low Organic Soil Mound (flush at y=0) + Curved Grass Blades + Leaf Litter
  // ---------------------------------------------------------------------------
  const moundMat = new THREE.MeshStandardMaterial({ map: makeSoilTex(), roughness: 0.96, metalness: 0.0 });
  const moundGeo = new THREE.CylinderGeometry(0.55, 0.92, 0.08, 20);
  moundGeo.translate(0, 0.04, 0);
  const mound = new THREE.Mesh(moundGeo, moundMat);
  mound.position.set(-0.04, 0.0, 0.0);
  mound.receiveShadow = true;
  mound.castShadow = false;
  grp.add(mound);

  // Curved arching grass blade geometry (replaces stiff vertical cones!)
  const bladeGeo = new THREE.PlaneGeometry(0.032, 0.24, 1, 4);
  bladeGeo.translate(0, 0.12, 0);
  const gbp = bladeGeo.attributes.position;
  for (let i = 0; i < gbp.count; i++) {
    const u = Math.max(0, gbp.getY(i) / 0.24);
    gbp.setX(i, gbp.getX(i) * (1 - u * 0.88));
    gbp.setZ(i, u * u * 0.095);
  }
  bladeGeo.computeVertexNormals();
  const grassCount = 80;
  const grassMat = new THREE.MeshStandardMaterial({ color: '#4d7f29', roughness: 0.86, side: THREE.DoubleSide });
  const grass = new THREE.InstancedMesh(bladeGeo, grassMat, grassCount);
  grass.userData.ndSkip = true;
  grass.frustumCulled = false;
  grass.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < grassCount; i++) {
    const a = rand() * Math.PI * 2;
    const rad = rRange(0.28, 0.78);
    dummy.position.set(Math.cos(a) * rad - 0.04, 0.02, Math.sin(a) * rad);
    dummy.rotation.set(rRange(0.08, 0.34), a + rRange(-0.8, 0.8), 0);
    const sc = rRange(0.6, 1.3);
    dummy.scale.set(sc, sc * rRange(0.7, 1.25), sc);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
  grp.add(grass);

  // 2 fallen curled dried brown banana leaf scraps resting cleanly on soil
  const fallenGeo = new THREE.PlaneGeometry(0.66, 0.22, 6, 2);
  fallenGeo.rotateX(-Math.PI / 2);
  const flp = fallenGeo.attributes.position;
  for (let i = 0; i < flp.count; i++) {
    const x = flp.getX(i);
    flp.setY(i, 0.015 + Math.sin(x * 7) * 0.012 + Math.abs(flp.getZ(i)) * 0.14);
  }
  fallenGeo.computeVertexNormals();
  for (const [fx, fz, ry] of [[0.42, 0.44, 0.5], [-0.46, 0.32, -1.2]]) {
    const scrap = new THREE.Mesh(fallenGeo, darkDryBarkMat);
    scrap.position.set(fx, 0.06, fz);
    scrap.rotation.y = ry;
    scrap.receiveShadow = true;
    grp.add(scrap);
  }

  // ---------------------------------------------------------------------------
  // 6. Gentle Organic Wind Animation
  // ---------------------------------------------------------------------------
  grp.userData.update = (t) => {
    hero.crown.rotation.z = Math.sin(t * 0.85) * 0.012;
    saha.crown.rotation.z = Math.sin(t * 1.05 + 1.1) * 0.016;
    pup.crown.rotation.z = Math.sin(t * 1.25 + 2.3) * 0.018;
    for (const la of leafActors) {
      la.arm.rotation.z = la.baseZ + Math.sin(t * 1.4 + la.phase) * la.amp;
      la.arm.rotation.x = la.baseX + Math.cos(t * 1.05 + la.phase) * (la.amp * 0.55);
    }
    for (const dm of dryActors) {
      dm.mesh.rotation.x = dm.baseX + Math.sin(t * 1.85 + dm.phase) * 0.045;
    }
    bunchPivot.rotation.z = Math.sin(t * 1.05) * 0.022;
    pusoGroup.rotation.z = 0.18 + Math.sin(t * 1.35 + 0.6) * 0.025;
  };

  return grp;
}
