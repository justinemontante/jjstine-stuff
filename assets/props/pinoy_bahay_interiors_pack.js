// Consolidated HD 24 Filipino House Interior Views & Gamit Pack
export const ASSET_META = {
  id: 'pinoy_sala_classic',
  label: 'Bahay 01: Sala Classic (HD 24-View Pack Default)',
  category: 'environment'
};

// Deterministic PRNG so weathering/grain never flickers across rebuilds
function _rng(seed = 12345) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function _mkMat(TH, color, rough = 0.78, metal = 0.05) {
  return new TH.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function _box(TH, w, h, d, color, x = 0, y = 0, z = 0, rough = 0.78, metal = 0.05) {
  const mat = (color && color.isMaterial) ? color : _mkMat(TH, color, rough, metal);
  const m = new TH.Mesh(new TH.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function _cyl(TH, rt, rb, h, seg, color, x = 0, y = 0, z = 0, rough = 0.65, metal = 0.08) {
  const mat = (color && color.isMaterial) ? color : _mkMat(TH, color, rough, metal);
  const m = new TH.Mesh(new TH.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function _tex(TH, w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const t = new TH.CanvasTexture(c);
  if (TH.SRGBColorSpace) t.colorSpace = TH.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = TH.RepeatWrapping;
    t.wrapT = TH.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  t.needsUpdate = true;
  return t;
}

// === HIGH-DETAIL PROCEDURAL TEXTURES (INSPIRED BY REAL PH INTERIORS & TINDAHAN) ===
function _makeGrungyWallTex(TH, base = '#f0e5cf', dado = null, stainAlpha = 0.16, seed = 42) {
  return _tex(TH, 512, 512, (ctx, w, h) => {
    const rnd = _rng(seed);
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    // Subtle plastered brush mottling
    for (let i = 0; i < 160; i++) {
      const rx = rnd() * w, ry = rnd() * h, rad = 18 + rnd() * 56;
      ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.03 + rnd() * 0.04})` : `rgba(38,28,18,${0.02 + rnd() * 0.035})`;
      ctx.beginPath(); ctx.ellipse(rx, ry, rad, rad * 0.65, rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    // Fine vertical wall seam lines / plaster trowel marks
    for (let i = 0; i < 36; i++) {
      const x = rnd() * w;
      ctx.strokeStyle = `rgba(30,24,18,${0.03 + rnd() * 0.04})`;
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rnd() - 0.5) * 6, h); ctx.stroke();
    }
    // Lower damp/scuff gradient near floor
    const g = ctx.createLinearGradient(0, h * 0.68, 0, h);
    g.addColorStop(0, 'rgba(30,24,18,0)');
    g.addColorStop(1, `rgba(30,24,18,${stainAlpha})`);
    ctx.fillStyle = g; ctx.fillRect(0, h * 0.68, w, h * 0.32);
    // Top ceiling shadow gradient
    const tg = ctx.createLinearGradient(0, 0, 0, h * 0.14);
    tg.addColorStop(0, `rgba(25,20,16,${stainAlpha * 0.7})`);
    tg.addColorStop(1, 'rgba(25,20,16,0)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, w, h * 0.14);
    if (dado) {
      ctx.fillStyle = dado;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      // Wood/trim rail separating upper & lower wall
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, h * 0.61, w, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, h * 0.61, w, 3);
      // Subtle wainscoting vertical grooves
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = 'rgba(20,14,10,0.14)';
        ctx.fillRect(x, h * 0.635, 3, h * 0.365);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + 4, h * 0.635, 2, h * 0.365);
      }
    }
  });
}

function _makeConcreteFloorTex(TH, base = '#7f786d', seed = 77) {
  return _tex(TH, 512, 512, (ctx, w, h) => {
    const rnd = _rng(seed);
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const rx = rnd() * w, ry = rnd() * h, rad = 10 + rnd() * 44;
      ctx.fillStyle = rnd() > 0.45 ? `rgba(40,36,30,${0.05 + rnd() * 0.08})` : `rgba(215,205,188,${0.05 + rnd() * 0.07})`;
      ctx.beginPath(); ctx.ellipse(rx, ry, rad, rad * (0.5 + rnd() * 0.6), rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    // Hairline trowel cracks
    ctx.strokeStyle = 'rgba(30,26,22,0.22)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) {
      let cx = rnd() * w, cy = rnd() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rnd() - 0.5) * 70; cy += (rnd() - 0.5) * 50;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  });
}

function _makeWoodPlankTex(TH, base = '#8c552c', grain = '#5e3518', seed = 91) {
  return _tex(TH, 512, 512, (ctx, w, h) => {
    const rnd = _rng(seed);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const shade = (rnd() - 0.5) * 20;
      ctx.fillStyle = base; ctx.fillRect(0, r * rh, w, rh);
      ctx.fillStyle = shade > 0 ? `rgba(255,220,180,${shade / 200})` : `rgba(20,10,4,${-shade / 200})`;
      ctx.fillRect(0, r * rh, w, rh);
      // Wood grain lines
      for (let g = 0; g < 10; g++) {
        ctx.strokeStyle = `rgba(48,24,10,${0.08 + rnd() * 0.14})`;
        ctx.lineWidth = 1 + rnd() * 1.6;
        const gy = r * rh + rnd() * rh;
        ctx.beginPath(); ctx.moveTo(0, gy);
        ctx.bezierCurveTo(w * 0.3, gy + (rnd() - 0.5) * 8, w * 0.7, gy + (rnd() - 0.5) * 8, w, gy);
        ctx.stroke();
      }
      // Board horizontal bevel seam
      ctx.fillStyle = grain; ctx.fillRect(0, r * rh, w, 3);
      ctx.fillStyle = 'rgba(255,235,205,0.16)'; ctx.fillRect(0, r * rh + 3, w, 2);
      // Vertical plank joint
      const jx = ((r * 173 + 90) % (w - 80)) + 40;
      ctx.fillStyle = grain; ctx.fillRect(jx, r * rh, 3, rh);
    }
  });
}

function _makeTileTex(TH, c1 = '#e8f1f5', c2 = '#cbe0eb', grid = 6, seed = 55) {
  return _tex(TH, 512, 512, (ctx, w, h) => {
    const rnd = _rng(seed);
    const s = w / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
        ctx.fillRect(c * s, r * s, s, s);
        // Subtle glossy diagonal sheen on each tile
        const tg = ctx.createLinearGradient(c * s, r * s, (c + 1) * s, (r + 1) * s);
        tg.addColorStop(0, 'rgba(255,255,255,0.22)');
        tg.addColorStop(0.5, 'rgba(255,255,255,0)');
        tg.addColorStop(1, 'rgba(30,41,59,0.08)');
        ctx.fillStyle = tg; ctx.fillRect(c * s, r * s, s, s);
        // Subtle dirt speckles
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = `rgba(30,28,24,${rnd() * 0.06})`;
          ctx.fillRect(c * s + rnd() * s, r * s + rnd() * s, 3, 3);
        }
        // Grout line
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
        ctx.strokeRect(c * s, r * s, s, s);
      }
    }
  });
}

function _makeFloralTex(TH, bg = '#b91c1c', fg1 = '#fde047', fg2 = '#fffdf5') {
  return _tex(TH, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    for (let y = 32; y < h; y += 64) {
      for (let x = 32; x < w; x += 64) {
        const ox = ((y / 64) % 2 === 0) ? 0 : 32;
        const cx = (x + ox) % w;
        ctx.fillStyle = fg2;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 10, y + Math.sin(a) * 10, 8, 5, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = fg1;
        ctx.beginPath(); ctx.arc(cx, y, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
}

function _makeCheckeredTex(TH, c1 = '#dc2626', c2 = '#ffffff') {
  return _tex(TH, 256, 256, (ctx, w, h) => {
    const s = w / 8;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
        ctx.fillRect(c * s, r * s, s, s);
      }
    }
    // Slight plastic tablecloth weave & sheen
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,255,255,0.18)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.02)');
    g.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
}

function _makeCalendarTex(TH, month = 'DISYEMBRE 2026', store = 'MANG TONYO HARDWARE', town = 'CATANAUAN, QUEZON') {
  return _tex(TH, 512, 720, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, w, h);
    const grd = ctx.createLinearGradient(0, 0, 0, 220);
    grd.addColorStop(0, '#c62828'); grd.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, w, 215);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 8; ctx.strokeRect(12, 12, w - 24, 191);
    ctx.fillStyle = '#ffe082'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(store, w / 2, 74);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px sans-serif';
    ctx.fillText('LUMBER • PAINT • PLUMBING • SEMENTO', w / 2, 114);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText(town, w / 2, 152);
    ctx.fillStyle = '#fff8e1'; ctx.font = '15px sans-serif';
    ctx.fillText('Tel: (042) 555-0194  •  Open Daily', w / 2, 184);
    ctx.fillStyle = '#1565c0'; ctx.fillRect(16, 232, w - 32, 66);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 38px sans-serif';
    ctx.fillText(month, w / 2, 279);
    const days = ['LIN', 'LUN', 'MAR', 'MIY', 'HUW', 'BIY', 'SAB'];
    const cw = (w - 32) / 7;
    ctx.fillStyle = '#eef2f7'; ctx.fillRect(16, 304, w - 32, 42);
    ctx.font = 'bold 20px sans-serif';
    days.forEach((d, i) => {
      ctx.fillStyle = i === 0 ? '#c62828' : '#1e293b';
      ctx.fillText(d, 16 + cw * (i + 0.5), 332);
    });
    let day = 1;
    const rh = 66;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const x = 16 + c * cw, y = 350 + r * rh;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cw, rh);
        if ((r === 0 && c < 2) || day > 31) continue;
        if (day === 25 || day === 30) {
          ctx.fillStyle = '#ffebee'; ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        } else if (day === 17) {
          ctx.strokeStyle = '#c62828'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x + cw / 2, y + rh / 2, 24, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = (c === 0 || day === 25 || day === 30) ? '#c62828' : '#0f172a';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText(String(day), x + cw / 2, y + 43);
        day++;
      }
    }
    ctx.fillStyle = '#64748b'; ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Maligayang Pasko at Manigong Bagong Taon!', w / 2, 704);
  });
}

function _makeClockTex(TH, hr = 10, min = 10) {
  return _tex(TH, 256, 256, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, r = 114;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.font = (i % 3 === 0 ? 'bold 28px' : 'bold 20px') + ' sans-serif';
      ctx.fillText(String(i), cx + Math.cos(a) * 84, cy + Math.sin(a) * 84);
    }
    const ha = ((hr % 12) + min / 60) / 12 * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 52, cy + Math.sin(ha) * 52); ctx.stroke();
    const ma = (min / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 76, cy + Math.sin(ma) * 76); ctx.stroke();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(0.4) * 82, cy + Math.sin(0.4) * 82); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  });
}

function _makeSignTex(TH, line1, line2 = '', bg = '#fff8e1', fg = '#5d4037', border = '#8d6e63') {
  return _tex(TH, 512, 160, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = fg; ctx.textAlign = 'center';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(line1, w / 2, line2 ? 70 : 94);
    if (line2) { ctx.font = 'bold 24px sans-serif'; ctx.fillText(line2, w / 2, 118); }
  });
}

function _makeFrameTex(TH, title = 'PAMILYANG DELA CRUZ', bg = '#dbeafe') {
  return _tex(TH, 320, 240, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#93c5fd'; ctx.fillRect(0, 138, w, 102);
    const cols = ['#1e3a8a', '#b91c1c', '#047857', '#d97706'];
    [70, 130, 190, 245].forEach((px, i) => {
      const py = i < 2 ? 126 : 146;
      const rad = i < 2 ? 22 : 17;
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.arc(px, py + 54, rad + 11, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3; ctx.stroke();
    });
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 194, w, 46);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 224);
  });
}

// === ARCHITECTURAL & LIVED-IN BUILDING BLOCKS ===
function _roomShell(TH, g, w = 4.6, h = 2.85, d = 3.8, wallColor = '#efe4cd', trimColor = '#5a341c', floorMat = null, opts = {}) {
  const dado = opts.dado || null;
  const seed = opts.seed || 42;
  const flMat = floorMat || new TH.MeshStandardMaterial({ map: _makeWoodPlankTex(TH, '#8c552c', '#4a2810', seed), roughness: 0.56, metalness: 0.04 });
  const floor = new TH.Mesh(new TH.BoxGeometry(w, 0.10, d), flMat);
  floor.position.set(0, 0.05, 0); floor.receiveShadow = true; g.add(floor);

  const wMat = new TH.MeshStandardMaterial({ map: _makeGrungyWallTex(TH, wallColor, dado, opts.stain || 0.18, seed), roughness: 0.88 });
  // Back wall
  g.add(_box(TH, w, h, 0.14, wMat, 0, h / 2 + 0.05, -d / 2 + 0.07));
  // Left wall (cutaway open on right/front for easy studio look-dev!)
  g.add(_box(TH, 0.14, h, d, wMat, -w / 2 + 0.07, h / 2 + 0.05, 0));

  // Corner concrete column (poste) + upper ceiling beam (biga) — iconic PH construction!
  const beamCol = opts.beamColor || '#d4cab6';
  g.add(_box(TH, 0.24, h + 0.04, 0.24, beamCol, -w / 2 + 0.14, h / 2 + 0.05, -d / 2 + 0.14, 0.86));
  g.add(_box(TH, w, 0.20, 0.22, beamCol, 0, h - 0.04, -d / 2 + 0.14, 0.86));
  g.add(_box(TH, 0.22, 0.20, d, beamCol, -w / 2 + 0.14, h - 0.04, 0, 0.86));

  // Baseboards
  g.add(_box(TH, w, 0.16, 0.17, trimColor, 0, 0.18, -d / 2 + 0.09, 0.68));
  g.add(_box(TH, 0.17, 0.16, d, trimColor, -w / 2 + 0.09, 0.18, 0, 0.68));

  // Exposed electrical conduit & 2-gang wall outlet (subtle realism!)
  if (opts.noOutlet !== true) {
    g.add(_box(TH, 0.025, 1.35, 0.025, '#d6d3d1', -w / 2 + 0.42, 1.05, -d / 2 + 0.155, 0.5));
    g.add(_box(TH, 0.11, 0.14, 0.03, '#f8fafc', -w / 2 + 0.42, 0.52, -d / 2 + 0.16, 0.45));
    g.add(_box(TH, 0.02, 0.03, 0.035, '#1e293b', -w / 2 + 0.40, 0.52, -d / 2 + 0.165, 0.5));
    g.add(_box(TH, 0.02, 0.03, 0.035, '#1e293b', -w / 2 + 0.44, 0.52, -d / 2 + 0.165, 0.5));
  }
}

function _addCeilingFluorescent(TH, g, x, y, z, w = 1.15) {
  const fg = new TH.Group();
  fg.add(_box(TH, w + 0.08, 0.045, 0.12, '#cbd5e1', 0, 0.02, 0, 0.4, 0.3));
  const tubeMat = new TH.MeshStandardMaterial({ color: '#ffffff', emissive: '#fffbeb', emissiveIntensity: 0.75, roughness: 0.2 });
  const tube = new TH.Mesh(new TH.CylinderGeometry(0.024, 0.024, w, 12), tubeMat);
  tube.rotation.z = Math.PI / 2; tube.position.y = -0.02; fg.add(tube);
  fg.position.set(x, y, z); g.add(fg);
}

function _addCurtain(TH, g, x, y, z, ry = 0, w = 0.42, h = 1.38, col = '#b91c1c') {
  const cg = new TH.Group();
  for (let i = 0; i < 4; i++) {
    const px = -w / 2 + (i + 0.5) * (w / 4);
    const fold = _cyl(TH, 0.055, 0.068, h, 10, col, px, 0, (i % 2 === 0 ? 0.02 : -0.02), 0.9);
    cg.add(fold);
  }
  cg.position.set(x, y, z); cg.rotation.y = ry; g.add(cg);
}

function _addCapizWindow(TH, g, x, y, z, ry = 0, w = 1.65, h = 1.25, curtains = true, curtainCol = '#b91c1c') {
  const wg = new TH.Group();
  // Outer carved wooden frame + window sill ledge
  wg.add(_box(TH, w + 0.18, h + 0.16, 0.10, '#5a321d', 0, 0, 0, 0.65));
  wg.add(_box(TH, w + 0.26, 0.06, 0.20, '#4a2614', 0, -h / 2 - 0.08, 0.05, 0.6));
  // Translucent warm daylight Capiz glass pane
  const paneMat = new TH.MeshStandardMaterial({ color: '#fef9e7', emissive: '#fef3c7', emissiveIntensity: 0.28, roughness: 0.25 });
  wg.add(_box(TH, w, h, 0.04, paneMat, 0, 0, 0.025));
  // Lattice mullions
  for (let i = -2; i <= 2; i++) wg.add(_box(TH, 0.032, h, 0.07, '#6d4c41', i * (w / 5), 0, 0.04, 0.65));
  for (let j = -1; j <= 1; j++) wg.add(_box(TH, w, 0.032, 0.07, '#6d4c41', 0, j * (h / 3.5), 0.04, 0.65));
  if (curtains) {
    // Curtain rod
    wg.add(_cyl(TH, 0.016, 0.016, w + 0.56, 10, '#3e2723', 0, h / 2 + 0.15, 0.11).rotateZ(Math.PI / 2));
    _addCurtain(TH, wg, -w / 2 - 0.06, 0.02, 0.12, 0, 0.34, h + 0.26, curtainCol);
    _addCurtain(TH, wg, w / 2 + 0.06, 0.02, 0.12, 0, 0.34, h + 0.26, curtainCol);
  }
  wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
}

function _addCalendar(TH, g, x, y, z, ry = 0, month = 'DISYEMBRE 2026', store = 'MANG TONYO HARDWARE') {
  const cg = new TH.Group();
  cg.add(_box(TH, 0.52, 0.72, 0.022, '#e2e8f0', 0, 0, 0, 0.8));
  const face = new TH.Mesh(new TH.PlaneGeometry(0.50, 0.70), new TH.MeshStandardMaterial({ map: _makeCalendarTex(TH, month, store), roughness: 0.52 }));
  face.position.z = 0.014; cg.add(face);
  cg.add(_box(TH, 0.54, 0.045, 0.035, '#991b1b', 0, 0.355, 0.008, 0.45));
  cg.position.set(x, y, z); cg.rotation.y = ry; g.add(cg);
}

function _addClock(TH, g, x, y, z, ry = 0, hr = 10, min = 10) {
  const cg = new TH.Group();
  const rim = new TH.Mesh(new TH.CylinderGeometry(0.22, 0.22, 0.055, 24), _mkMat(TH, '#1e293b', 0.4));
  rim.rotation.x = Math.PI / 2; cg.add(rim);
  const face = new TH.Mesh(new TH.CircleGeometry(0.20, 24), new TH.MeshStandardMaterial({ map: _makeClockTex(TH, hr, min), roughness: 0.48 }));
  face.position.z = 0.029; cg.add(face);
  cg.position.set(x, y, z); cg.rotation.y = ry; g.add(cg);
}

function _addElectricFan(TH, g, x = 0, z = 0, ry = 0) {
  const fg = new TH.Group();
  // Weighted stepped base + speed buttons
  fg.add(_cyl(TH, 0.16, 0.22, 0.055, 20, '#1e40af', 0, 0.028, 0, 0.38));
  fg.add(_box(TH, 0.13, 0.04, 0.055, '#f1f5f9', 0, 0.068, 0.10, 0.4));
  for (const [bx, bc] of [[-0.04,'#dc2626'],[-0.013,'#94a3b8'],[0.013,'#3b82f6'],[0.04,'#1d4ed8']]) {
    fg.add(_box(TH, 0.02, 0.018, 0.025, bc, bx, 0.092, 0.10));
  }
  // Telescoping pole & collar
  fg.add(_cyl(TH, 0.028, 0.036, 0.92, 12, '#cbd5e1', 0, 0.50, 0, 0.3, 0.5));
  fg.add(_cyl(TH, 0.044, 0.044, 0.08, 12, '#1e3a8a', 0, 0.55, 0, 0.4));
  // Motor housing
  fg.add(_cyl(TH, 0.065, 0.055, 0.18, 16, '#1d4ed8', 0, 0.98, -0.02).rotateX(Math.PI / 2));
  // Wire safety cage (outer + inner torus + radial spokes)
  const cage = new TH.Mesh(new TH.TorusGeometry(0.245, 0.012, 8, 28), _mkMat(TH, '#cbd5e1', 0.3, 0.55));
  cage.position.set(0, 0.98, 0.095); fg.add(cage);
  const cage2 = new TH.Mesh(new TH.TorusGeometry(0.155, 0.008, 8, 24), _mkMat(TH, '#cbd5e1', 0.3, 0.55));
  cage2.position.set(0, 0.98, 0.11); fg.add(cage2);
  for (let s = 0; s < 6; s++) {
    const sp = _box(TH, 0.48, 0.008, 0.008, '#94a3b8', 0, 0.98, 0.105, 0.35, 0.5);
    sp.rotation.z = (s / 6) * Math.PI; fg.add(sp);
  }
  const hub = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 0.03, 16), _mkMat(TH, '#1e3a8a', 0.38));
  hub.rotation.x = Math.PI / 2; hub.position.set(0, 0.98, 0.112); fg.add(hub);
  for (let i = 0; i < 3; i++) {
    const bl = _box(TH, 0.095, 0.195, 0.012, '#3b82f6', 0, 0, 0, 0.36);
    const piv = new TH.Group();
    piv.position.set(0, 0.98, 0.08);
    piv.rotation.z = (i * Math.PI * 2) / 3 + 0.35;
    bl.position.y = 0.10;
    piv.add(bl);
    fg.add(piv);
  }
  fg.position.set(x, 0, z); fg.rotation.y = ry; g.add(fg);
}

function _addMonoblocChair(TH, g, x = 0, z = 0, ry = 0, col = '#ede9df') {
  const cg = new TH.Group();
  // Contoured seat with front rounded lip
  cg.add(_box(TH, 0.45, 0.04, 0.44, col, 0, 0.44, 0, 0.46));
  cg.add(_box(TH, 0.44, 0.04, 0.04, col, 0, 0.42, 0.21, 0.46));
  // Slatted / ribbed molded backrest
  cg.add(_box(TH, 0.06, 0.46, 0.04, col, -0.19, 0.67, -0.20, 0.46));
  cg.add(_box(TH, 0.06, 0.46, 0.04, col, 0.19, 0.67, -0.20, 0.46));
  cg.add(_box(TH, 0.44, 0.12, 0.042, col, 0, 0.85, -0.20, 0.46));
  cg.add(_box(TH, 0.32, 0.06, 0.036, col, 0, 0.69, -0.20, 0.46));
  cg.add(_box(TH, 0.32, 0.06, 0.036, col, 0, 0.56, -0.20, 0.46));
  // Armrests (classic PH monobloc look!)
  for (const sx of [-0.21, 0.21]) {
    cg.add(_box(TH, 0.055, 0.035, 0.38, col, sx, 0.63, -0.02, 0.46));
    cg.add(_box(TH, 0.042, 0.20, 0.045, col, sx, 0.53, 0.14, 0.46));
  }
  // Slightly splayed legs
  for (const [sx, sz, rx, rz] of [[-0.19,-0.18,-0.08,0.06],[0.19,-0.18,-0.08,-0.06],[-0.19,0.18,0.08,0.06],[0.19,0.18,0.08,-0.06]]) {
    const leg = _box(TH, 0.046, 0.45, 0.046, col, sx, 0.22, sz, 0.48);
    leg.rotation.set(rx, 0, rz);
    cg.add(leg);
  }
  cg.position.set(x, 0, z); cg.rotation.y = ry; g.add(cg);
}

function _addTaboTimba(TH, g, x = 0, z = 0) {
  const tg = new TH.Group();
  tg.add(_cyl(TH, 0.22, 0.165, 0.42, 20, '#0284c7', 0, 0.21, 0, 0.42));
  // Rim flange
  const rim = new TH.Mesh(new TH.TorusGeometry(0.22, 0.015, 8, 22), _mkMat(TH, '#0369a1', 0.4));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.415; tg.add(rim);
  tg.add(_cyl(TH, 0.20, 0.20, 0.02, 20, '#7dd3fc', 0, 0.36, 0, 0.14));
  // Red tabo w/ handle
  const tabo = new TH.Group();
  tabo.add(_cyl(TH, 0.088, 0.066, 0.135, 16, '#dc2626', 0, 0.068, 0, 0.38));
  tabo.add(_box(TH, 0.036, 0.026, 0.16, '#dc2626', 0, 0.125, 0.13, 0.38));
  tabo.position.set(0.28, 0, 0.12); tabo.rotation.y = -0.6;
  tg.add(tabo);
  tg.position.set(x, 0, z); g.add(tg);
}

function _addFrame(TH, g, x, y, z, ry = 0, title = 'PAMILYANG DELA CRUZ', bg = '#dbeafe') {
  const fg = new TH.Group();
  fg.add(_box(TH, 0.70, 0.54, 0.045, '#5c3a21', 0, 0, 0, 0.6));
  const face = new TH.Mesh(new TH.PlaneGeometry(0.60, 0.44), new TH.MeshStandardMaterial({ map: _makeFrameTex(TH, title, bg), roughness: 0.42 }));
  face.position.z = 0.025; fg.add(face);
  fg.position.set(x, y, z); fg.rotation.y = ry; g.add(fg);
}

function _addSign(TH, g, x, y, z, ry = 0, l1 = 'TULOY PO KAYO', l2 = 'MABUHAY', bg = '#fff8e1', fg = '#5d4037', w = 0.85, h = 0.28) {
  const sg = new TH.Group();
  sg.add(_box(TH, w + 0.04, h + 0.04, 0.03, '#5c3a21', 0, 0, 0, 0.65));
  const face = new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.MeshStandardMaterial({ map: _makeSignTex(TH, l1, l2, bg, fg), roughness: 0.5 }));
  face.position.z = 0.018; sg.add(face);
  sg.position.set(x, y, z); sg.rotation.y = ry; g.add(sg);
}

function _addNarraSofa(TH, g, x = 0, z = 0, ry = 0) {
  const sg = new TH.Group();
  const wood = _mkMat(TH, '#5a321d', 0.52, 0.06);
  const darkWood = _mkMat(TH, '#422211', 0.55, 0.06);
  // Carved seat base + front apron rail
  sg.add(_box(TH, 1.88, 0.14, 0.78, wood, 0, 0.34, 0));
  sg.add(_box(TH, 1.88, 0.08, 0.05, darkWood, 0, 0.25, 0.37));
  // Tapered carved legs
  for (const sx of [-0.88, 0.88]) for (const sz of [-0.33, 0.33]) sg.add(_box(TH, 0.09, 0.30, 0.09, darkWood, sx, 0.15, sz));
  // Vertical slatted narra backrest
  sg.add(_box(TH, 1.88, 0.09, 0.10, darkWood, 0, 1.00, -0.34));
  sg.add(_box(TH, 1.88, 0.08, 0.09, wood, 0, 0.44, -0.34));
  for (let i = -6; i <= 6; i++) sg.add(_box(TH, 0.045, 0.54, 0.05, wood, i * 0.135, 0.72, -0.34));
  // Armrests with front vertical spindles
  for (const sx of [-0.88, 0.88]) {
    sg.add(_box(TH, 0.11, 0.06, 0.78, darkWood, sx, 0.61, 0));
    sg.add(_box(TH, 0.08, 0.26, 0.08, wood, sx, 0.47, 0.33));
    sg.add(_box(TH, 0.08, 0.26, 0.08, wood, sx, 0.47, -0.33));
  }
  // Upholstered seat & backrest cushions
  sg.add(_box(TH, 1.66, 0.13, 0.64, '#e6d8bd', 0, 0.475, 0.02, 0.86));
  sg.add(_box(TH, 1.66, 0.42, 0.12, '#dcc8a4', 0, 0.73, -0.22, 0.86));
  // Floral patterned Pinoy throw pillows
  const pMat1 = new TH.MeshStandardMaterial({ map: _makeFloralTex(TH, '#b91c1c', '#fde047', '#fffdf5'), roughness: 0.84 });
  const pMat2 = new TH.MeshStandardMaterial({ map: _makeFloralTex(TH, '#1d4ed8', '#fde68a', '#f8fafc'), roughness: 0.84 });
  sg.add(_box(TH, 0.34, 0.32, 0.12, pMat1, -0.58, 0.69, -0.09).rotateZ(0.20));
  sg.add(_box(TH, 0.34, 0.32, 0.12, pMat2, 0.58, 0.69, -0.09).rotateZ(-0.18));
  sg.add(_box(TH, 0.30, 0.28, 0.10, pMat1, 0.0, 0.66, -0.11).rotateZ(0.06));
  sg.position.set(x, 0, z); sg.rotation.y = ry; g.add(sg);
}

function _addWaterJug(TH, g, x, y, z, col = '#38bdf8') {
  const jg = new TH.Group();
  jg.add(_cyl(TH, 0.145, 0.145, 0.34, 16, col, 0, 0.17, 0, 0.22));
  jg.add(_cyl(TH, 0.055, 0.145, 0.08, 16, col, 0, 0.38, 0, 0.22));
  jg.add(_cyl(TH, 0.052, 0.052, 0.06, 12, '#1d4ed8', 0, 0.44, 0, 0.35));
  jg.position.set(x, y, z); g.add(jg);
}

function _addGasulStove(TH, g, x = 0, z = 0, ry = 0) {
  const gg = new TH.Group();
  // Iconic Blue Gasul LPG Tank w/ protective collar
  gg.add(_cyl(TH, 0.16, 0.16, 0.40, 20, '#0284c7', -0.36, 0.24, 0, 0.38, 0.22));
  gg.add(_cyl(TH, 0.125, 0.16, 0.10, 20, '#0284c7', -0.36, 0.49, 0, 0.38, 0.22));
  gg.add(_cyl(TH, 0.09, 0.09, 0.09, 16, '#0369a1', -0.36, 0.58, 0, 0.38, 0.28));
  gg.add(_cyl(TH, 0.025, 0.025, 0.04, 10, '#f59e0b', -0.36, 0.63, 0, 0.3, 0.5));
  // Stainless 2-burner tabletop stove
  gg.add(_box(TH, 0.78, 0.11, 0.45, '#cbd5e1', 0.22, 0.80, 0, 0.25, 0.75));
  for (const bx of [0.02, 0.42]) {
    gg.add(_cyl(TH, 0.115, 0.115, 0.03, 16, '#1e293b', bx, 0.87, 0, 0.5, 0.45));
    gg.add(_cyl(TH, 0.045, 0.045, 0.04, 12, '#f97316', bx, 0.875, 0, 0.3, 0.2));
  }
  gg.add(_cyl(TH, 0.026, 0.026, 0.03, 12, '#0f172a', 0.02, 0.80, 0.235).rotateX(Math.PI / 2));
  gg.add(_cyl(TH, 0.026, 0.026, 0.03, 12, '#0f172a', 0.42, 0.80, 0.235).rotateX(Math.PI / 2));
  gg.position.set(x, 0, z); gg.rotation.y = ry; g.add(gg);
}

export const PINOY_BAHAY_PROPS = [
  {
    id: "pinoy_sala_classic",
    label: "Bahay 01: Sala Classic (HD Narra, Capiz & Kalendaryo)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_sala_classic";

  _roomShell(TH, g, 4.6, 2.85, 3.8, '#efe3c8', '#5a321d', null, { dado: '#8f6b47', seed: 101 });
  _addCeilingFluorescent(TH, g, 0, 2.74, -0.5, 1.1);
  _addNarraSofa(TH, g, -0.25, -1.28, 0);
  // Carved coffee table w/ lower shelf, lace runner, vase w/ stems & remote
  g.add(_box(TH, 1.28, 0.055, 0.70, '#5a321d', -0.25, 0.46, -0.20, 0.52));
  g.add(_box(TH, 1.12, 0.035, 0.54, '#4a2614', -0.25, 0.19, -0.20, 0.58));
  g.add(_box(TH, 0.74, 0.012, 0.40, '#fffdf5', -0.25, 0.494, -0.20, 0.88));
  for (const sx of [-0.56, 0.56]) for (const sz of [-0.27, 0.27]) g.add(_box(TH, 0.07, 0.44, 0.07, '#422211', -0.25 + sx, 0.22, -0.20 + sz));
  g.add(_cyl(TH, 0.055, 0.042, 0.22, 14, '#1d4ed8', -0.25, 0.60, -0.20, 0.3));
  g.add(_cyl(TH, 0.075, 0.02, 0.15, 10, '#f43f5e', -0.25, 0.75, -0.20, 0.7));
  g.add(_box(TH, 0.06, 0.022, 0.18, '#1e293b', 0.18, 0.50, -0.10, 0.4));
  // Side wooden end-table + woven floor rug
  g.add(_box(TH, 0.44, 0.54, 0.44, '#5a321d', -1.55, 0.32, -1.28, 0.6));
  const rugMat = new TH.MeshStandardMaterial({ map: _makeFloralTex(TH, '#7f1d1d', '#f59e0b', '#fef3c7'), roughness: 0.92 });
  g.add(_box(TH, 1.85, 0.014, 1.15, rugMat, -0.25, 0.108, -0.18));
  _addElectricFan(TH, g, 1.25, -0.78, -0.52);
  _addCalendar(TH, g, 0.86, 1.72, -1.73, 0, 'DISYEMBRE 2026', 'MANG TONYO HARDWARE');
  _addFrame(TH, g, -0.16, 1.76, -1.73, 0, 'PAMILYANG DELA CRUZ', '#dbeafe');
  _addClock(TH, g, -1.10, 1.94, -1.73, 0, 10, 15);
  _addCapizWindow(TH, g, -2.21, 1.56, 0.12, Math.PI / 2, 1.65, 1.2, true, '#991b1b');

      return g;
    }
  },
  {
    id: "pinoy_sala_tv_corner",
    label: "Bahay 02: Sala TV & Karaoke Corner (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_sala_tv_corner";

  _roomShell(TH, g, 4.6, 2.85, 3.6, '#ece2ce', '#5a321d', null, { dado: '#7a583b', seed: 102 });
  _addCeilingFluorescent(TH, g, 0, 2.74, -0.4, 1.1);
  // Multi-shelf wooden TV cabinet w/ brass handles
  g.add(_box(TH, 1.95, 0.74, 0.58, '#5a321d', 0, 0.42, -1.32, 0.58));
  g.add(_box(TH, 0.04, 0.62, 0.04, '#3e2723', 0, 0.42, -1.03));
  g.add(_cyl(TH, 0.02, 0.02, 0.04, 10, '#fbbf24', -0.08, 0.44, -1.01).rotateX(Math.PI / 2));
  g.add(_cyl(TH, 0.02, 0.02, 0.04, 10, '#fbbf24', 0.08, 0.44, -1.01).rotateX(Math.PI / 2));
  // Flat TV w/ colorful news screen & glowing border
  g.add(_box(TH, 1.32, 0.78, 0.07, '#0f172a', 0, 1.24, -1.32, 0.3, 0.35));
  const tvScr = new TH.Mesh(new TH.PlaneGeometry(1.22, 0.68), new TH.MeshStandardMaterial({ map: _makeSignTex(TH, 'BALITA SA GABI', 'LIVE • QUEZON TV', '#0284c7', '#ffffff', '#fde047'), emissive: '#0284c7', emissiveIntensity: 0.22, roughness: 0.2 }));
  tvScr.position.set(0, 1.24, -1.28); g.add(tvScr);
  // Trophy + karaoke mic
  g.add(_cyl(TH, 0.06, 0.04, 0.16, 12, '#fbbf24', -0.78, 0.87, -1.24, 0.25, 0.8));
  for (const sx of [-1.28, 1.28]) {
    g.add(_box(TH, 0.40, 0.90, 0.36, '#1e293b', sx, 0.50, -1.32, 0.62));
    g.add(_cyl(TH, 0.12, 0.12, 0.03, 20, '#475569', sx, 0.64, -1.13).rotateX(Math.PI / 2));
    g.add(_cyl(TH, 0.075, 0.075, 0.03, 18, '#64748b', sx, 0.36, -1.13).rotateX(Math.PI / 2));
  }
  _addCalendar(TH, g, -2.18, 1.65, -0.3, Math.PI / 2, 'ENERO 2027', 'CATANAUAN BAKERY');
  _addFrame(TH, g, -0.95, 1.92, -1.66, 0, 'GRADUATION 2025', '#fef3c7');
  _addClock(TH, g, 0.95, 1.92, -1.66, 0, 20, 10);
  _addElectricFan(TH, g, 1.55, -0.25, -0.6);
  _addMonoblocChair(TH, g, -0.48, 0.42, 2.8, '#f1ede4');
  _addMonoblocChair(TH, g, 0.48, 0.48, -2.7, '#f1ede4');

      return g;
    }
  },
  {
    id: "pinoy_sala_window_view",
    label: "Bahay 03: Sala Capiz Window & Entryway (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_sala_window_view";

  _roomShell(TH, g, 4.6, 2.85, 3.6, '#f6eedb', '#6d4c41', null, { dado: '#96714d', seed: 103 });
  _addCapizWindow(TH, g, -0.82, 1.56, -1.66, 0, 1.75, 1.24, true, '#047857');
  g.add(_box(TH, 0.96, 2.08, 0.08, '#5a321d', 1.22, 1.09, -1.66, 0.62));
  g.add(_cyl(TH, 0.035, 0.035, 0.06, 12, '#fbbf24', 0.89, 1.02, -1.60).rotateX(Math.PI / 2));
  _addSign(TH, g, 1.22, 2.34, -1.64, 0, 'TULOY PO KAYO', 'HOME SWEET HOME', '#fff8e1', '#5d4037', 0.92, 0.28);
  g.add(_box(TH, 0.88, 0.02, 0.50, '#b45309', 1.22, 0.11, -1.12, 0.95));
  for (const [tx, tc] of [[0.92,'#2563eb'],[1.08,'#2563eb'],[1.38,'#ec4899'],[1.54,'#ec4899']]) {
    g.add(_box(TH, 0.11, 0.025, 0.25, tc, tx, 0.115, -0.74, 0.6));
  }
  _addCalendar(TH, g, -2.18, 1.62, -0.35, Math.PI / 2, 'DISYEMBRE 2026', 'ABUNDANCE RICE MILL');
  _addMonoblocChair(TH, g, -1.40, -0.75, 0.5, '#ede8dd');

      return g;
    }
  },
  {
    id: "pinoy_sala_altar_corner",
    label: "Bahay 04: Family Altar & Wall Shrine (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_sala_altar_corner";

  _roomShell(TH, g, 4.2, 2.85, 3.4, '#f3ebd8', '#5c3a21', null, { dado: '#7b583a', seed: 104 });
  g.add(_box(TH, 1.28, 0.08, 0.54, '#5a321d', 0, 1.18, -1.36, 0.58));
  g.add(_box(TH, 1.20, 0.03, 0.56, '#fff8e1', 0, 1.23, -1.35, 0.9));
  g.add(_box(TH, 0.08, 0.56, 0.06, '#d97706', 0, 1.72, -1.56, 0.32, 0.6));
  g.add(_box(TH, 0.34, 0.08, 0.06, '#d97706', 0, 1.82, -1.56, 0.32, 0.6));
  for (const sx of [-0.36, 0.36]) {
    g.add(_cyl(TH, 0.04, 0.04, 0.22, 12, '#dc2626', sx, 1.35, -1.35, 0.48));
    const fl = new TH.Mesh(new TH.CylinderGeometry(0.015, 0.03, 0.07, 10), new TH.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.9 }));
    fl.position.set(sx, 1.49, -1.35); g.add(fl);
  }
  _addSign(TH, g, 0, 2.30, -1.56, 0, 'GOD BLESS OUR HOME', 'PAMILYA • PAG-IBIG', '#fef3c7', '#78350f', 1.12, 0.28);
  _addClock(TH, g, -1.25, 1.92, -1.56, 0, 6, 30);
  _addCalendar(TH, g, -1.98, 1.62, -0.35, Math.PI / 2, 'DISYEMBRE 2026', 'SAN ISIDRO HARDWARE');
  g.add(_box(TH, 1.16, 0.85, 0.48, '#6b3e26', 0, 0.52, -1.36, 0.68));

      return g;
    }
  },
  {
    id: "pinoy_kusina_dirty",
    label: "Bahay 05: Kusina Dirty Kitchen (HD Real-Photo Style)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_kusina_dirty";

  // Inspired by real Filipino dirty kitchen photo: pale green concrete wall, brushed cement floor, exposed pipes & water jugs!
  const concFloor = new TH.MeshStandardMaterial({ map: _makeConcreteFloorTex(TH, '#7c7569', 205), roughness: 0.88 });
  _roomShell(TH, g, 4.6, 2.85, 3.6, '#76c96c', '#4b5563', concFloor, { beamColor: '#d1d5db', stain: 0.26, seed: 205 });
  _addCeilingFluorescent(TH, g, 0, 2.74, -0.5, 1.15);
  // Concrete tiled counter with open under-sink storage bay
  g.add(_box(TH, 3.1, 0.08, 0.78, '#cbd5e1', -0.1, 0.88, -1.28, 0.42));
  g.add(_box(TH, 0.16, 0.78, 0.72, '#d1d5db', -1.55, 0.45, -1.28, 0.82));
  g.add(_box(TH, 0.16, 0.78, 0.72, '#d1d5db', -0.05, 0.45, -1.28, 0.82));
  g.add(_box(TH, 0.16, 0.78, 0.72, '#d1d5db', 1.35, 0.45, -1.28, 0.82));
  // Exposed blue water pipe along back wall + gooseneck faucet
  g.add(_cyl(TH, 0.022, 0.022, 1.65, 10, '#0284c7', 0.45, 1.12, -1.66).rotateZ(Math.PI / 2));
  g.add(_cyl(TH, 0.022, 0.022, 0.26, 10, '#94a3b8', 0.55, 1.04, -1.52, 0.25, 0.8));
  // Stainless sink basin on right half
  g.add(_box(TH, 0.78, 0.05, 0.52, '#64748b', 0.55, 0.92, -1.28, 0.22, 0.82));
  // Visible blue Gasul LPG tank + 5-gal mineral water jugs UNDER counter!
  g.add(_cyl(TH, 0.16, 0.16, 0.40, 20, '#0284c7', -0.82, 0.26, -1.12, 0.38, 0.22));
  g.add(_cyl(TH, 0.12, 0.16, 0.10, 20, '#0284c7', -0.82, 0.50, -1.12, 0.38, 0.22));
  _addWaterJug(TH, g, 0.35, 0.10, -1.16, '#e2e8f0');
  _addWaterJug(TH, g, 0.72, 0.10, -1.16, '#38bdf8');
  // 2-burner tabletop gas stove + shiny kaldero pot + rice cooker
  g.add(_box(TH, 0.82, 0.10, 0.46, '#cbd5e1', -0.78, 0.97, -1.24, 0.28, 0.72));
  g.add(_cyl(TH, 0.11, 0.11, 0.03, 16, '#1e293b', -0.98, 1.035, -1.24, 0.5, 0.4));
  g.add(_cyl(TH, 0.11, 0.11, 0.03, 16, '#1e293b', -0.58, 1.035, -1.24, 0.5, 0.4));
  g.add(_cyl(TH, 0.14, 0.13, 0.18, 18, '#e2e8f0', -0.98, 1.13, -1.24, 0.22, 0.78));
  g.add(_cyl(TH, 0.15, 0.15, 0.03, 18, '#cbd5e1', -0.98, 1.23, -1.24, 0.22, 0.78));
  // White rice cooker
  g.add(_cyl(TH, 0.15, 0.16, 0.22, 18, '#fff7ed', -0.18, 1.03, -1.28, 0.35));
  g.add(_cyl(TH, 0.15, 0.15, 0.04, 18, '#dc2626', -0.18, 1.15, -1.28, 0.35));
  // Dish rack w/ stacked plates
  g.add(_box(TH, 0.52, 0.08, 0.38, '#e2e8f0', 1.12, 0.96, -1.28, 0.4));
  for (let i = 0; i < 4; i++) g.add(_cyl(TH, 0.11, 0.11, 0.02, 14, '#ffffff', 0.96 + i * 0.10, 1.09, -1.28, 0.3).rotateZ(Math.PI / 2 - 0.15));
  // Wall spice shelf + hanging ladle rail + real sign & calendar!
  g.add(_box(TH, 1.55, 0.05, 0.24, '#78350f', -0.45, 1.66, -1.56, 0.7));
  for (const [cx, cc] of [[-1.02,'#dc2626'],[-0.72,'#16a34a'],[-0.42,'#f59e0b'],[-0.12,'#0284c7'],[0.16,'#7c2d12']]) {
    g.add(_cyl(TH, 0.05, 0.05, 0.16, 12, cc, cx, 1.77, -1.56, 0.45));
  }
  _addMonoblocChair(TH, g, 1.25, -0.15, -0.65, '#ede8dd');
  _addCalendar(TH, g, 0.92, 1.68, -1.66, 0, 'DISYEMBRE 2026', 'SOLANE GASUL DEALER');
  _addSign(TH, g, -0.45, 2.08, -1.66, 0, 'KUSINA NI NANAY', 'MASARAP ANG LUTONG BAHAY', '#fef9c3', '#713f12', 1.22, 0.28);

      return g;
    }
  },
  {
    id: "pinoy_kusina_lababo",
    label: "Bahay 06: Kusina Lababo (Sink) & Dish Rack (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_kusina_lababo";

  const tileMat = new TH.MeshStandardMaterial({ map: _makeTileTex(TH, '#e0f2fe', '#bae6fd', 6, 2, 2), roughness: 0.38 });
  _roomShell(TH, g, 4.4, 2.85, 3.6, '#f1f5f9', '#64748b', tileMat, { seed: 206 });
  g.add(_box(TH, 2.85, 0.08, 0.78, '#e2e8f0', 0, 0.88, -1.28, 0.32));
  g.add(_box(TH, 0.16, 0.78, 0.70, '#cbd5e1', -1.28, 0.45, -1.28));
  g.add(_box(TH, 0.16, 0.78, 0.70, '#cbd5e1', 1.28, 0.45, -1.28));
  g.add(_box(TH, 0.80, 0.06, 0.52, '#64748b', -0.42, 0.915, -1.28, 0.22, 0.85));
  g.add(_cyl(TH, 0.025, 0.025, 0.32, 10, '#94a3b8', -0.42, 1.08, -1.52, 0.2, 0.85));
  g.add(_box(TH, 0.04, 0.04, 0.20, '#94a3b8', -0.42, 1.22, -1.44, 0.2, 0.85));
  _addWaterJug(TH, g, -0.55, 0.10, -1.18, '#38bdf8');
  _addWaterJug(TH, g, -0.18, 0.10, -1.18, '#e2e8f0');
  g.add(_box(TH, 0.62, 0.08, 0.42, '#0284c7', 0.65, 0.96, -1.28, 0.42));
  for (let i = 0; i < 5; i++) g.add(_cyl(TH, 0.12, 0.12, 0.025, 16, '#ffffff', 0.44 + i * 0.10, 1.10, -1.28, 0.3).rotateZ(Math.PI / 2 - 0.15));
  _addCapizWindow(TH, g, -0.35, 1.72, -1.66, 0, 1.5, 0.95, true, '#0284c7');
  _addTaboTimba(TH, g, 1.45, -0.82);
  _addCalendar(TH, g, -2.10, 1.62, -0.1, Math.PI / 2, 'DISYEMBRE 2026', 'PUBLIC MARKET QUEZON');

      return g;
    }
  },
  {
    id: "pinoy_hapag_kainan",
    label: "Bahay 07: Hapag-Kainan Dining Set (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_hapag_kainan";

  _roomShell(TH, g, 4.8, 2.85, 3.8, '#fbf2e1', '#5a321d', null, { dado: '#8b5e3c', seed: 207 });
  _addCeilingFluorescent(TH, g, 0, 2.74, -0.25, 1.15);
  const clothMat = new TH.MeshStandardMaterial({ map: _makeCheckeredTex(TH, '#dc2626', '#ffffff'), roughness: 0.36 });
  g.add(_box(TH, 1.98, 0.085, 1.12, clothMat, 0, 0.78, -0.15));
  for (const sx of [-0.84, 0.84]) for (const sz of [-0.44, 0.44]) g.add(_box(TH, 0.08, 0.76, 0.08, '#4a2614', sx, 0.38, -0.15 + sz));
  g.add(_cyl(TH, 0.16, 0.10, 0.12, 16, '#ffffff', -0.25, 0.88, -0.15, 0.32));
  g.add(_cyl(TH, 0.14, 0.12, 0.04, 16, '#fef9c3', -0.25, 0.95, -0.15, 0.75));
  g.add(_cyl(TH, 0.17, 0.13, 0.05, 16, '#fef3c7', 0.28, 0.845, -0.18, 0.38));
  g.add(_cyl(TH, 0.08, 0.07, 0.24, 14, '#38bdf8', 0.55, 0.94, 0.12, 0.22));
  g.add(_cyl(TH, 0.035, 0.035, 0.14, 10, '#451a03', -0.60, 0.89, 0.08, 0.3));
  g.add(_cyl(TH, 0.035, 0.035, 0.14, 10, '#fef08a', -0.50, 0.89, 0.12, 0.3));
  _addMonoblocChair(TH, g, -0.52, -0.92, 0, '#f2eee6');
  _addMonoblocChair(TH, g, 0.52, -0.92, 0, '#f2eee6');
  _addMonoblocChair(TH, g, -0.52, 0.62, Math.PI, '#f2eee6');
  _addMonoblocChair(TH, g, 0.52, 0.62, Math.PI, '#f2eee6');
  _addCalendar(TH, g, 0.88, 1.70, -1.73, 0, 'DISYEMBRE 2026', 'LUCENA RICE TRADING');
  _addClock(TH, g, 0.0, 1.98, -1.73, 0, 12, 0);
  _addSign(TH, g, -0.88, 1.74, -1.73, 0, 'KAIN NA TAYO!', 'SALAMAT SA BIYAYA', '#fef3c7', '#9a3412', 0.96, 0.28);

      return g;
    }
  },
  {
    id: "pinoy_kusina_ref_corner",
    label: "Bahay 08: Refrigerator & Water Dispenser (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_kusina_ref_corner";

  const tileMat = new TH.MeshStandardMaterial({ map: _makeTileTex(TH, '#fefce8', '#e5e7eb', 6, 2, 2), roughness: 0.44 });
  _roomShell(TH, g, 4.4, 2.85, 3.6, '#fef9ef', '#6b4226', tileMat, { seed: 208 });
  g.add(_box(TH, 0.82, 1.72, 0.72, '#f8fafc', -0.95, 0.91, -1.24, 0.3, 0.18));
  g.add(_box(TH, 0.80, 0.025, 0.74, '#cbd5e1', -0.95, 1.24, -1.23, 0.38));
  g.add(_box(TH, 0.04, 0.28, 0.05, '#94a3b8', -0.64, 1.48, -0.86));
  g.add(_box(TH, 0.04, 0.42, 0.05, '#94a3b8', -0.64, 0.92, -0.86));
  for (const [mx, my, mc] of [[-1.12,1.54,'#dc2626'],[-0.95,1.46,'#f59e0b'],[-1.15,1.05,'#16a34a'],[-0.92,0.98,'#2563eb']]) {
    g.add(_box(TH, 0.08, 0.08, 0.02, mc, mx, my, -0.87, 0.5));
  }
  g.add(_box(TH, 0.40, 0.98, 0.40, '#e2e8f0', 0.05, 0.54, -1.28, 0.38));
  g.add(_box(TH, 0.06, 0.06, 0.06, '#dc2626', -0.04, 0.76, -1.06));
  g.add(_box(TH, 0.06, 0.06, 0.06, '#2563eb', 0.14, 0.76, -1.06));
  _addWaterJug(TH, g, 0.05, 1.03, -1.28, '#38bdf8');
  g.add(_box(TH, 1.05, 1.45, 0.36, '#8b5a2b', 1.15, 0.78, -1.38, 0.7));
  _addCalendar(TH, g, -2.10, 1.62, -0.1, Math.PI / 2, 'DISYEMBRE 2026', 'PUREGOLD / SARI-SARI');
  _addClock(TH, g, 0.05, 2.05, -1.66, 0, 7, 45);

      return g;
    }
  },
  {
    id: "pinoy_kwarto_master",
    label: "Bahay 09: Master Bedroom (Banig & Aparador HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_kwarto_master";

  _roomShell(TH, g, 4.8, 2.85, 3.8, '#e8eef5', '#5a321d', null, { dado: '#7a6552', seed: 209 });
  g.add(_box(TH, 1.75, 0.28, 2.15, '#5a321d', -0.65, 0.24, -0.45, 0.6));
  g.add(_box(TH, 1.78, 0.92, 0.10, '#422211', -0.65, 0.56, -1.52, 0.58));
  g.add(_box(TH, 1.62, 0.22, 1.98, '#f8fafc', -0.65, 0.48, -0.46, 0.88));
  const blkMat = new TH.MeshStandardMaterial({ map: _makeFloralTex(TH, '#1d4ed8', '#93c5fd', '#eff6ff'), roughness: 0.88 });
  g.add(_box(TH, 1.66, 0.24, 1.20, blkMat, -0.65, 0.50, -0.05));
  g.add(_box(TH, 0.58, 0.14, 0.36, '#fef3c7', -1.02, 0.64, -1.16, 0.9));
  g.add(_box(TH, 0.58, 0.14, 0.36, '#fde68a', -0.28, 0.64, -1.16, 0.9));
  g.add(_box(TH, 1.12, 1.95, 0.56, '#5c3a21', 1.35, 1.02, -1.38, 0.62));
  g.add(_box(TH, 0.34, 1.22, 0.03, '#dbeafe', 1.35, 1.08, -1.09, 0.12, 0.65));
  g.add(_box(TH, 1.25, 0.015, 1.75, '#d4a359', 0.95, 0.105, 0.35, 0.92));
  _addElectricFan(TH, g, 0.55, -1.05, -0.45);
  _addCalendar(TH, g, -2.28, 1.62, -0.25, Math.PI / 2, 'DISYEMBRE 2026', 'BOTIKA NG BAYAN');
  _addClock(TH, g, -0.65, 1.95, -1.73, 0, 8, 20);

      return g;
    }
  },
  {
    id: "pinoy_kwarto_study",
    label: "Bahay 10: Student Study Desk & Calendar (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_kwarto_study";

  _roomShell(TH, g, 4.4, 2.85, 3.4, '#eef3f8', '#5c3a21', null, { seed: 210 });
  g.add(_box(TH, 1.45, 0.07, 0.72, '#8b5a2b', -0.15, 0.74, -1.22, 0.6));
  for (const sx of [-0.66, 0.66]) for (const sz of [-0.30, 0.30]) g.add(_box(TH, 0.06, 0.72, 0.06, '#5a321d', -0.15 + sx, 0.36, -1.22 + sz));
  g.add(_box(TH, 0.34, 0.025, 0.24, '#ffffff', -0.25, 0.79, -1.16, 0.9));
  g.add(_box(TH, 0.24, 0.06, 0.30, '#dc2626', 0.32, 0.80, -1.28, 0.75));
  g.add(_box(TH, 0.22, 0.05, 0.28, '#2563eb', 0.32, 0.855, -1.28, 0.75));
  g.add(_cyl(TH, 0.08, 0.10, 0.04, 14, '#1e293b', -0.64, 0.795, -1.32));
  g.add(_cyl(TH, 0.018, 0.018, 0.34, 10, '#64748b', -0.64, 0.96, -1.32));
  g.add(_cyl(TH, 0.06, 0.12, 0.12, 16, '#fbbf24', -0.58, 1.12, -1.28));
  _addMonoblocChair(TH, g, -0.15, -0.50, Math.PI, '#ede9df');
  _addCalendar(TH, g, 0.92, 1.62, -1.56, 0, 'DISYEMBRE 2026', 'NATIONAL BOOK STORE');
  _addSign(TH, g, -0.35, 1.72, -1.56, 0, 'MAG-ARAL NANG MABUTI', 'HONOR STUDENT GOAL', '#e0f2fe', '#0c4a6e', 1.05, 0.30);
  _addClock(TH, g, -2.10, 1.88, -0.35, Math.PI / 2, 19, 30);
  _addElectricFan(TH, g, 1.42, -0.52, -0.65);

      return g;
    }
  },
  {
    id: "pinoy_cr_classic",
    label: "Bahay 11: Classic Pinoy CR / Banyo (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_cr_classic";

  const tileMat = new TH.MeshStandardMaterial({ map: _makeTileTex(TH, '#e0f2fe', '#7dd3fc', 6, 2, 2), roughness: 0.34 });
  _roomShell(TH, g, 3.4, 2.75, 3.2, '#f0f9ff', '#0284c7', tileMat, { seed: 211 });
  g.add(_box(TH, 3.4, 1.25, 0.16, '#bae6fd', 0, 0.72, -1.48, 0.35));
  g.add(_cyl(TH, 0.21, 0.16, 0.42, 16, '#f8fafc', -0.75, 0.31, -1.02, 0.28));
  g.add(_box(TH, 0.42, 0.44, 0.24, '#f8fafc', -0.75, 0.68, -1.28, 0.28));
  g.add(_cyl(TH, 0.30, 0.28, 0.80, 22, '#0369a1', 0.72, 0.45, -1.02, 0.4));
  g.add(_cyl(TH, 0.28, 0.28, 0.03, 22, '#38bdf8', 0.72, 0.78, -1.02, 0.12));
  _addTaboTimba(TH, g, 0.18, -0.45);
  g.add(_box(TH, 0.56, 0.70, 0.04, '#cbd5e1', -0.05, 1.65, -1.46, 0.2, 0.55));
  g.add(_box(TH, 0.48, 0.62, 0.05, '#e0f2fe', -0.05, 1.65, -1.45, 0.06, 0.92));
  _addSign(TH, g, 0.85, 1.95, -1.46, 0, 'BUHUSAN AFTER USE', 'SALAMAT PO', '#fef3c7', '#1e3a8a', 0.82, 0.25);

      return g;
    }
  },
  {
    id: "pinoy_balkonahe_labahan",
    label: "Bahay 12: Labahan & Dirty Laundry Area (HD)",
    category: "environment",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_balkonahe_labahan";

  const concMat = new TH.MeshStandardMaterial({ map: _makeConcreteFloorTex(TH, '#8c8881', 212), roughness: 0.86 });
  _roomShell(TH, g, 4.6, 2.85, 3.6, '#d9dfd6', '#52525b', concMat, { stain: 0.28, seed: 212 });
  g.add(_box(TH, 1.45, 0.08, 0.42, '#8b5a2b', -0.75, 0.46, -1.22, 0.75));
  for (const sx of [-0.58, 0.58]) g.add(_box(TH, 0.10, 0.42, 0.36, '#5a321d', -0.75 + sx, 0.21, -1.22));
  g.add(_cyl(TH, 0.36, 0.24, 0.22, 22, '#ec4899', -0.75, 0.61, -1.22, 0.42));
  g.add(_cyl(TH, 0.34, 0.22, 0.22, 22, '#22c55e', 0.55, 0.21, -0.82, 0.42));
  g.add(_cyl(TH, 0.012, 0.012, 3.8, 8, '#334155', 0, 2.02, -0.35).rotateZ(Math.PI / 2));
  for (const [sx, sc] of [[-1.1,'#ef4444'],[-0.35,'#3b82f6'],[0.4,'#eab308'],[1.1,'#a855f7']]) {
    g.add(_box(TH, 0.44, 0.56, 0.04, sc, sx, 1.72, -0.35, 0.88));
  }
  _addTaboTimba(TH, g, 1.25, -1.12);
  _addCalendar(TH, g, -2.18, 1.62, -0.25, Math.PI / 2, 'DISYEMBRE 2026', 'TIDE & SURF LAUNDRY');

      return g;
    }
  },
  {
    id: "pinoy_kalendaryo_wall",
    label: "Gamit 13: Kalendaryo sa Bahay (Painted Wall Calendar)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_kalendaryo_wall";

  g.add(_box(TH, 0.9, 1.8, 0.08, '#efe6d5', 0, 0.90, -0.06, 0.88));
  _addCalendar(TH, g, 0, 0.95, 0, 0, 'DISYEMBRE 2026', 'MANG TONYO HARDWARE');

      return g;
    }
  },
  {
    id: "pinoy_orasan_wall",
    label: "Gamit 14: Orasan sa Dingding (Wall Clock)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_orasan_wall";

  g.add(_box(TH, 0.85, 1.5, 0.08, '#f5ebd6', 0, 0.75, -0.06, 0.88));
  _addClock(TH, g, 0, 1.05, 0, 0, 10, 10);

      return g;
    }
  },
  {
    id: "pinoy_electric_fan",
    label: "Gamit 15: Electric Fan (Asahi Stand Fan HD)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_electric_fan";

  _addElectricFan(TH, g, 0, 0, 0);

      return g;
    }
  },
  {
    id: "pinoy_gasul_stove",
    label: "Gamit 16: Gasul LPG Tank & 2-Burner Stove (HD)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_gasul_stove";

  _addGasulStove(TH, g, 0, 0, 0);

      return g;
    }
  },
  {
    id: "pinoy_rice_cooker_set",
    label: "Gamit 17: Rice Cooker & Kaldero Set",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_rice_cooker_set";

  g.add(_box(TH, 1.15, 0.06, 0.65, '#cbd5e1', 0, 0.03, 0, 0.42));
  g.add(_cyl(TH, 0.16, 0.17, 0.24, 20, '#fff7ed', -0.25, 0.18, 0, 0.34));
  g.add(_cyl(TH, 0.16, 0.16, 0.045, 20, '#dc2626', -0.25, 0.32, 0, 0.34));
  g.add(_cyl(TH, 0.14, 0.13, 0.18, 18, '#e2e8f0', 0.25, 0.15, 0, 0.22, 0.78));
  g.add(_cyl(TH, 0.15, 0.15, 0.03, 18, '#cbd5e1', 0.25, 0.255, 0, 0.22, 0.78));

      return g;
    }
  },
  {
    id: "pinoy_water_dispenser",
    label: "Gamit 18: Water Dispenser w/ 5-Gal Blue Jug",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_water_dispenser";

  g.add(_box(TH, 0.42, 0.98, 0.42, '#f1f5f9', 0, 0.49, 0, 0.36));
  g.add(_box(TH, 0.06, 0.06, 0.06, '#dc2626', -0.09, 0.72, 0.22));
  g.add(_box(TH, 0.06, 0.06, 0.06, '#2563eb', 0.09, 0.72, 0.22));
  _addWaterJug(TH, g, 0, 0.98, 0, '#38bdf8');

      return g;
    }
  },
  {
    id: "pinoy_monobloc_set",
    label: "Gamit 19: Monobloc Chairs & Plastic Table (HD)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_monobloc_set";

  g.add(_box(TH, 1.15, 0.06, 0.78, '#f1ede4', 0, 0.72, 0, 0.42));
  for (const sx of [-0.50, 0.50]) for (const sz of [-0.32, 0.32]) g.add(_box(TH, 0.06, 0.70, 0.06, '#dfd9cd', sx, 0.35, sz));
  _addMonoblocChair(TH, g, -0.78, 0, Math.PI / 2, '#f1ede4');
  _addMonoblocChair(TH, g, 0.78, 0, -Math.PI / 2, '#f1ede4');

      return g;
    }
  },
  {
    id: "pinoy_sala_set_narra",
    label: "Gamit 20: Narra Wooden Sala Set (HD Floral Pillows)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_sala_set_narra";

  _addNarraSofa(TH, g, 0, 0, 0);

      return g;
    }
  },
  {
    id: "pinoy_aparador_cabinet",
    label: "Gamit 21: Wooden Aparador (Wardrobe Cabinet)",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_aparador_cabinet";

  g.add(_box(TH, 1.18, 1.98, 0.58, '#5c3a21', 0, 0.99, 0, 0.6));
  g.add(_box(TH, 0.34, 1.24, 0.03, '#dbeafe', 0, 1.05, 0.295, 0.1, 0.62));
  g.add(_cyl(TH, 0.025, 0.025, 0.05, 10, '#fbbf24', -0.26, 0.98, 0.31).rotateX(Math.PI / 2));
  g.add(_cyl(TH, 0.025, 0.025, 0.05, 10, '#fbbf24', 0.26, 0.98, 0.31).rotateX(Math.PI / 2));

      return g;
    }
  },
  {
    id: "pinoy_tabo_timba",
    label: "Gamit 22: Timba at Tabo Set",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_tabo_timba";

  _addTaboTimba(TH, g, 0, 0);

      return g;
    }
  },
  {
    id: "pinoy_walis_set",
    label: "Gamit 23: Walis Tambo, Tingting & Dustpan",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_walis_set";

  g.add(_box(TH, 0.90, 0.06, 0.40, '#8b5a2b', 0, 0.03, 0, 0.72));
  g.add(_cyl(TH, 0.018, 0.018, 1.10, 10, '#ca8a04', -0.25, 0.68, 0));
  g.add(_box(TH, 0.26, 0.28, 0.06, '#d97706', -0.25, 0.20, 0, 0.9));
  g.add(_cyl(TH, 0.05, 0.09, 0.92, 12, '#a16207', 0.05, 0.48, 0, 0.9));
  g.add(_box(TH, 0.26, 0.05, 0.24, '#2563eb', 0.32, 0.09, 0, 0.42));
  g.add(_cyl(TH, 0.015, 0.015, 0.65, 10, '#1d4ed8', 0.32, 0.42, -0.10));

      return g;
    }
  },
  {
    id: "pinoy_tsinelas_rack",
    label: "Gamit 24: Tsinelas Rack & Welcome Mat",
    category: "furniture",
    buildAsset(THREE) {
      const TH = THREE;
      const g = new TH.Group();
      g.name = "pinoy_tsinelas_rack";

  g.add(_box(TH, 0.95, 0.04, 0.36, '#6b4226', 0, 0.18, 0, 0.7));
  g.add(_box(TH, 0.95, 0.04, 0.36, '#6b4226', 0, 0.42, 0, 0.7));
  for (const sx of [-0.44, 0.44]) g.add(_box(TH, 0.05, 0.48, 0.36, '#5a321d', sx, 0.24, 0));
  for (const [px, py, pc] of [[-0.22,0.21,'#2563eb'],[0.18,0.21,'#dc2626'],[-0.22,0.45,'#ec4899'],[0.18,0.45,'#16a34a']]) {
    g.add(_box(TH, 0.11, 0.025, 0.24, pc, px, py, 0.02, 0.58));
    g.add(_box(TH, 0.11, 0.025, 0.24, pc, px + 0.14, py, 0.02, 0.58));
  }
  g.add(_box(TH, 0.90, 0.02, 0.50, '#b45309', 0, 0.01, 0.52, 0.95));

      return g;
    }
  }
];
export function buildAsset(THREE) {
  return PINOY_BAHAY_PROPS[0].buildAsset(THREE);
}
