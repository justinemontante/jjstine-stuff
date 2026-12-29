export const ASSET_META = { id: 'banana_tree_saging', label: 'Saging V2: Puno na may Suwi', category: 'prop' };

export function buildAsset(THREE) {
  const grp = new THREE.Group();
  let seed = 9127;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const std = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, ...o }); if (m.map) { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.28; } else { m.emissive.copy(m.color); m.emissiveIntensity = 0.16; } return m; };
  const add = (geo, mat, parent = grp) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // pseudostem skins: glossy yellow-green sheaths with rust edges and brown bruises
  let tseed = 4411;
  const tr = () => (tseed = (tseed * 16807) % 2147483647) / 2147483647;
  const bark = (stops, bruises) => {
    const m = std({ roughness: 0.46, map: tex(512, 1024, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const oval = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
      const soft = (x, y, rx, ry, rgb, a) => { g.save(); g.translate(x, y); g.scale(rx / 100, ry / 100); const b = g.createRadialGradient(0, 0, 0, 0, 0, 100); b.addColorStop(0, `rgba(${rgb},${a})`); b.addColorStop(0.6, `rgba(${rgb},${a * 0.7})`); b.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = b; g.fillRect(-100, -100, 200, 200); g.restore(); };
      for (let k = 0; k < 14; k++) soft(tr() * w, tr() * h, 14 + tr() * 40, 120 + tr() * 260, k % 2 ? '214,224,96' : '62,104,24', 0.55);
      for (let k = 0; k < 420; k++) { g.fillStyle = tr() > 0.5 ? 'rgba(235,245,160,.09)' : 'rgba(40,62,10,.1)'; g.fillRect(tr() * w, tr() * h, 1 + tr() * 2.5, 40 + tr() * 220); }
      for (let k = 0; k < 9; k++) soft(tr() * w, h * (0.2 + tr() * 0.8), 8 + tr() * 22, 80 + tr() * 230, '132,58,24', 0.75);
      for (let k = 0; k < bruises; k++) {
        const x = tr() * w, y = tr() * h; soft(x, y, 18 + tr() * 36, 40 + tr() * 90, '74,44,20', 0.6);
        for (let n = 0; n < 46; n++) oval(x + (tr() - 0.5) * 80, y + (tr() - 0.5) * 190, 1 + tr() * 5, 2 + tr() * 12, `rgba(${tr() > 0.5 ? '42,26,14' : '92,56,26'},${0.4 + tr() * 0.45})`);
      }
      for (let k = 0; k < 4; k++) soft(tr() * w, tr() * h, 18 + tr() * 34, 110 + tr() * 210, '38,22,10', 0.85);
      for (let k = 0; k < 700; k++) oval(tr() * w, tr() * h, 0.8 + tr() * 2.4, 1 + tr() * 4, `rgba(66,36,16,${0.3 + tr() * 0.5})`);
      for (const [x0, x1] of [[0, 46], [w, w - 46]]) { const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, 'rgba(48,24,14,.7)'); e.addColorStop(0.35, 'rgba(140,56,30,.4)'); e.addColorStop(1, 'rgba(140,56,30,0)'); g.fillStyle = e; g.fillRect(Math.min(x0, x1), 0, 46, h); }
      const tipG = g.createLinearGradient(0, 0, 0, 90); tipG.addColorStop(0, 'rgba(120,82,42,.95)'); tipG.addColorStop(1, 'rgba(120,82,42,0)'); g.fillStyle = tipG; g.fillRect(0, 0, w, 90);
    }) });
    m.emissiveIntensity = 0.2; return m;
  };
  const skins = [
    bark([[0, '#6f9a2a'], [0.35, '#9fbb33'], [0.7, '#bcb83c'], [1, '#83602a']], 4),
    bark([[0, '#628c26'], [0.5, '#7ea52c'], [0.8, '#98a232'], [1, '#6e4a24']], 6),
    bark([[0, '#8aa630'], [0.4, '#c2c244'], [0.72, '#b99a38'], [1, '#7a4a22']], 7),
  ];
  const paper = std({ roughness: 0.95, map: tex(256, 512, (g, w, h) => {
    g.fillStyle = '#96744a'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 240; k++) { g.fillStyle = ['rgba(196,166,116,.5)', 'rgba(78,52,30,.45)', 'rgba(140,96,54,.5)', 'rgba(48,32,22,.35)'][k % 4]; g.fillRect(tr() * w, tr() * h, 1 + tr() * 5, 30 + tr() * 180); }
  }) });
  paper.emissiveIntensity = 0.18;
  const deadSkin = (base, light, dark) => {
    const m = std({ roughness: 0.82, flatShading: true, map: tex(512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 16; k++) { const x = tr() * w, r = 16 + tr() * 50, b = g.createLinearGradient(x - r, 0, x + r, 0), c = k % 2 ? light : dark; b.addColorStop(0, `rgba(${c},0)`); b.addColorStop(0.5, `rgba(${c},.5)`); b.addColorStop(1, `rgba(${c},0)`); g.fillStyle = b; g.fillRect(x - r, 0, r * 2, h); }
      for (let y = -20; y < h + 90; y += 5) { g.strokeStyle = `rgba(${tr() > 0.5 ? light : dark},${0.18 + tr() * 0.3})`; g.lineWidth = 1 + tr() * 2; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(w * 0.5, y - 26 + tr() * 8, w, y - 74 + tr() * 10); g.stroke(); }
      for (let k = 0; k < 40; k++) { const x = tr() * w, y = tr() * h, r = 8 + tr() * 46, b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, k % 3 ? `rgba(${dark},.5)` : 'rgba(110,52,26,.55)'); b.addColorStop(1, `rgba(${dark},0)`); g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${dark},${0.2 + tr() * 0.45})`; g.fillRect(tr() * w, tr() * h, 1 + tr() * 5, 1 + tr() * 2.5); }
      g.fillStyle = `rgba(${light},.55)`; g.fillRect(0, 0, 9, h);
      const e = g.createLinearGradient(w - 60, 0, w, 0); e.addColorStop(0, `rgba(${dark},0)`); e.addColorStop(1, `rgba(${dark},.6)`); g.fillStyle = e; g.fillRect(w - 60, 0, 60, h);
    }) });
    m.emissiveIntensity = 0.16; return m;
  };
  const dead = [
    deadSkin('#9c8a73', '214,200,176', '62,48,36'),
    deadSkin('#85644a', '188,150,116', '52,32,22'),
    deadSkin('#ab9273', '226,208,178', '84,60,40'),
  ];
  const leafTex = (base, vein, edge) => tex(256, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = -100; y < h; y += 5) { g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,200,.13)' : 'rgba(0,40,0,.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, y + 60); g.lineTo(0, y); g.moveTo(w / 2, y + 60); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = edge; for (let y = 0; y < h; y += 7) { g.fillRect(0, y, rnd() * 9, 7); g.fillRect(w - rnd() * 9, y, 9, 7); }
    g.fillStyle = vein; g.fillRect(w / 2 - 5, 0, 10, h);
  });
  const greens = [leafTex('#3f8f2a', '#cbd98a', '#6f8a22'), leafTex('#57a632', '#dbe39a', '#8a9a28'), leafTex('#35761f', '#b9cc7a', '#8a7a25')].map((map) => std({ map, roughness: 0.55 }));
  const dry = dead[1];
  const stalkMat = std({ color: '#8fae45' });

  // blade follows a curve; torn into strips like real banana leaves
  const blade = (curve, width, mat, side, parent, tears) => {
    const N = 40; let from = 0;
    const cuts = []; for (let i = 0; i < tears; i++) cuts.push(6 + Math.floor(rnd() * 28));
    cuts.sort((a, b) => a - b); cuts.push(N);
    for (const to of cuts) {
      if (to - from < 1) continue;
      const pos = [], uv = [], idx = [], droop = rnd() * 0.12;
      for (let i = from; i <= to; i++) {
        const u = i / N, p = curve.getPoint(u), t = curve.getTangent(u);
        const across = side.clone().addScaledVector(t, -side.dot(t)).normalize();
        const up = across.clone().cross(t).normalize(); if (up.y < 0) up.negate();
        const w = width * Math.pow(Math.sin(Math.PI * Math.min(0.97, u * 0.9 + 0.06)), 0.6);
        const gap = (i === from && from) || (i === to && to < N) ? 0.035 : 0;
        for (const k of [-1, -0.5, 0, 0.5, 1]) {
          const q = p.clone().addScaledVector(across, k * w).addScaledVector(up, Math.abs(k) * w * 0.22 - k * k * droop + Math.sin(u * 26 + k * 3) * 0.018 * Math.abs(k));
          q.addScaledVector(t, (i === from ? 1 : i === to ? -1 : 0) * gap * Math.abs(k) + Math.abs(k) * w * 0.35);
          pos.push(q.x, q.y, q.z); uv.push(0.5 + k * 0.5, u);
        }
      }
      for (let r = 0; r < to - from; r++) for (let c = 0; c < 4; c++) { const a = r * 5 + c; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      add(geo, mat, parent);
      from = to;
    }
  };
  const tube = (pts, r, mat, parent = grp) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, r, 10), mat, parent);

  const taper = (curve, r0, r1, mat, parent = grp, sink = 0) => { // smooth stalk that thins toward its end
    const N = 40, M = 14, g = new THREE.TubeGeometry(curve, N, 1, M), p = g.attributes.position;
    for (let i = 0; i <= N; i++) { const u = i / N, m = curve.getPointAt(u), r = (r0 + (r1 - r0) * u) * (sink && u < sink ? 0.12 + 0.88 * Math.sin((u / sink) * Math.PI / 2) : 1);
      for (let j = 0; j <= M; j++) { const x = i * (M + 1) + j; p.setXYZ(x, m.x + (p.getX(x) - m.x) * r, m.y + (p.getY(x) - m.y) * r, m.z + (p.getZ(x) - m.z) * r); } }
    return add(g, mat, parent);
  };
  const petiole = std({ roughness: 0.38, map: tex(512, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9aaa36'); gr.addColorStop(0.45, '#78992e'); gr.addColorStop(1, '#6c9530'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 1; y < h; y += 4) { g.fillStyle = y % 8 < 4 ? 'rgba(235,245,160,.14)' : 'rgba(30,55,8,.16)'; g.fillRect(0, y, w, 1.5); }
    for (let k = 0; k < 90; k++) { g.fillStyle = 'rgba(74,44,18,.4)'; g.fillRect(rnd() * w * 0.4, rnd() * h, 2 + rnd() * 7, 1 + rnd() * 2); }
  }) }), midrib = std({ color: '#a3bb55', roughness: 0.45 });

  const plant = (parent, H, full) => {
    const s = H / 3;
    const girth = (y) => s * (0.19 - 0.08 * (y / H) + 0.075 * Math.pow(Math.max(0, 1 - y / (0.42 * s)), 2));
    add(new THREE.LatheGeometry(Array.from({ length: 25 }, (_, k) => new THREE.Vector2(girth((k / 24) * H), (k / 24) * H)), 28), skins[1], parent);
    // one leaf sheath wrapped around the stem; returns the position of its pointed top
    const sheath = (angle, halfArc, top, off, peel, mat, ragged) => {
      const R = 30, C = 14, pos = [], uv = [], idx = [], edge = [];
      for (let c = 0; c <= C; c++) edge.push(1 - 0.24 * Math.pow(Math.abs((c / C) * 2 - 1), 1.4) - (ragged ? tr() * 0.22 : 0));
      const at = (u, v, c) => {
        const y = u * top * edge[c], th = angle + v * halfArc * (1 - 0.3 * u * u);
        const r = girth(y) + off * (1 - 0.45 * v * v) + 0.0008 * s * Math.sin(v * 19) + peel * s * Math.pow(Math.max(0, u - 0.68) / 0.32, 2);
        return V(Math.cos(th) * r, y, Math.sin(th) * r);
      };
      for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) { const q = at(r / R, (c / C) * 2 - 1, c); pos.push(q.x, q.y, q.z); uv.push(c / C, r / R); }
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const a = r * (C + 1) + c, b = a + C + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      add(g, mat, parent);
      return at(1, 0, C / 2);
    };
    const count = full ? 11 : 6;
    for (let i = 0; i < count; i++) { // older (outer) sheaths are shorter
      const u = i / (count - 1), a = i * 2.39996 + 0.4;
      sheath(a, 1.3 + tr() * 0.4, H * (0.45 + 0.52 * u), s * (0.002 + (1 - u) * 0.011), 0, skins[i % 3], false);
    }
    for (let i = 0; i < (full ? 3 : 1); i++) { // papery dead sheaths peeling off the lower stem
      const a = i * 2.1 + 1.9, top = H * (0.14 + tr() * 0.34);
      sheath(a, 0.28 + tr() * 0.32, top, s * (0.016 + tr() * 0.006), 0.025 + tr() * 0.03, paper, true);
    }
    if (full) { // soil, roots and an old cut sheath at the foot
      const soil = std({ color: '#4a3524', roughness: 1 });
      add(new THREE.SphereGeometry(0.46, 32, 12), soil, parent).scale.set(1, 0.11, 1);
      for (let i = 0; i < 22; i++) {
        const a = i * 0.29 + tr() * 0.2, o = V(Math.cos(a), 0, Math.sin(a)), r0 = girth(0.13) * 0.9;
        tube([o.clone().multiplyScalar(r0).add(V(0, 0.1 + tr() * 0.07, 0)), o.clone().multiplyScalar(r0 + 0.08).add(V(0, 0.07, 0)), o.clone().multiplyScalar(r0 + 0.13 + tr() * 0.14).add(V(0, 0.015, 0))], 0.008 + tr() * 0.01, i % 3 ? soil : paper, parent);
      }
      sheath(1.0, 0.55, H * 0.13, s * 0.06, 0.05, skins[2], true);
    }
    const n = full ? 11 : 6;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, tier = i / n, out = V(Math.cos(a), 0, Math.sin(a)), side = V(-out.z, 0, out.x);
      const at = (r, y) => V(out.x * r * s, y, out.z * r * s);
      const neck = at(0.6 - tier * 0.27, H + (0.1 + tier * 0.62) * s);
      const stalk = new THREE.CubicBezierCurve3(at(0.02, H - (0.85 - tier * 0.5) * s), at(0.09, H - (0.3 - tier * 0.4) * s), at(0.26 - tier * 0.1, H + (0.0 + tier * 0.45) * s), neck);
      taper(stalk, 0.08 * s, 0.03 * s, petiole, parent, 0.45);
      const reach = (1.9 - tier * 0.85) * s, rise = (-0.55 + tier * 1.8) * s;
      const c = new THREE.CubicBezierCurve3(neck, neck.clone().addScaledVector(stalk.getTangent(1), reach * 0.36), neck.clone().addScaledVector(out, reach * 0.7).add(V(0, rise * 0.55 + 0.4 * s, 0)), neck.clone().addScaledVector(out, reach).add(V(0, rise, 0)));
      blade(c, (0.54 + rnd() * 0.08) * s, greens[i % 3], side, parent, 2 + (i % 3));
      taper(c, 0.031 * s, 0.004 * s, midrib, parent);
    }
    blade(new THREE.QuadraticBezierCurve3(V(0, H, 0), V(0.05, H + 0.9 * s, 0), V(0.14, H + 1.7 * s, 0.04)), 0.16 * s, greens[1], V(0, 0, 1), parent, 0);
    const deadLeaf = (a, y0, len, width, mat) => {
      const o = V(Math.cos(a), 0, Math.sin(a)), side = V(-o.z, 0, o.x), r0 = girth(y0);
      const at = (out, y) => o.clone().multiplyScalar(r0 + out).add(V(0, Math.max(0.05, y), 0));
      const mid = new THREE.CatmullRomCurve3([at(-0.03, y0 - 0.14), at(0.24, y0 + 0.08), at(0.5, y0 - len * 0.2), at(0.46, y0 - len * 0.66), at(0.34, y0 - len)]);
      add(new THREE.TubeGeometry(mid, 24, 0.016 * s, 6), mat, parent);
      for (const k of [-1, 1]) {
        const cuts = [0.1, 0.34 + tr() * 0.14, 0.64 + tr() * 0.14, 1];
        for (let n = 0; n < 3; n++) { // torn flaps, each folding its own way
          const R = 10, C = 8, pos = [], uv = [], idx = [], fold = 0.5 + tr() * 0.75, twist = (tr() - 0.55) * 0.7, crease = (tr() - 0.5) * 1.3, phase = tr() * 6, wide = width * (0.85 + tr() * 0.5);
          for (let r = 0; r <= R; r++) {
            const u = cuts[n] + (cuts[n + 1] - cuts[n]) * (r / R), p = mid.getPointAt(u);
            const w = wide * Math.pow(Math.sin(Math.PI * (0.1 + u * 0.8)), 0.45) * (0.86 + tr() * 0.22);
            for (let c = 0; c <= C; c++) {
              const t = c / C, f = fold * Math.min(1, 0.45 + t * 0.8);
              const q = p.clone().addScaledVector(side, k * Math.cos(f) * t * w).add(V(0, -Math.sin(f) * t * w - t * t * 0.11, 0));
              q.addScaledVector(o, twist * t * w + crease * Math.max(0, t - 0.5) * w + Math.sin(u * 11 + t * 3 + phase) * 0.03 * t + Math.sin(t * 9 + u * 19 + phase) * 0.008 - t * t * 0.05);
              if (n && r === 0) q.y -= 0.05 * t;
              q.y = Math.max(0.04, q.y);
              const d = Math.hypot(q.x, q.z), min = girth(Math.min(H, q.y)) + 0.035;
              if (d < min) { q.x *= min / (d || 1); q.z *= min / (d || 1); }
              pos.push(q.x, q.y, q.z); uv.push(t, u);
            }
          }
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const v = r * (C + 1) + c, b = v + C + 1; idx.push(v, b, v + 1, v + 1, b, b + 1); }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
          add(g, mat, parent);
        }
      }
    };
    if (full) [[2.6, 0.86, 1.35, 0.32], [4.5, 0.74, 1.4, 0.32], [0.25, 0.64, 1.1, 0.27]]
      .forEach(([a, h, len, width], i) => deadLeaf(a, H * h, len, width, dead[i % 3]));
  };
  plant(grp, 3, true);
  const sucker = new THREE.Group(); sucker.position.set(-0.55, 0, 0.3); grp.add(sucker); plant(sucker, 1.1, false);

  // fruit stalk: arches out of the crown, then hangs straight down
  const FX = 0.08, FZ = 0.7;
  const arch = new THREE.CubicBezierCurve3(V(0, 2.55, 0.03), V(0, 3.35, 0.1), V(FX, 3.3, FZ), V(FX, 2.68, FZ));
  const stalkGreen = std({ color: '#5f8a2a', roughness: 0.4 });
  taper(arch, 0.085, 0.056, stalkGreen);
  taper(new THREE.LineCurve3(V(FX, 2.69, FZ), V(FX, 1.86, FZ)), 0.056, 0.045, stalkGreen);
  // bananas: plump ridged fingers curving upward, packed in tiers
  const fruit = ['#86b52a', '#9cc232', '#769f26'].map((base) => std({ roughness: 0.36, map: tex(256, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#55781f'); gr.addColorStop(0.3, base); gr.addColorStop(0.82, '#bfd23e'); gr.addColorStop(1, '#6b5a1e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 3; y < h; y += 13) { g.fillStyle = 'rgba(60,80,10,.22)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,190,.16)'; g.fillRect(0, y + 3, w, 3); }
    for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(90,58,20,.35)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2); }
  }) }));
  fruit.forEach((m) => { m.emissiveIntensity = 0.13; });
  const tip = std({ color: '#2c1d10', roughness: 0.9 }), cushion = std({ color: '#66822a', roughness: 0.6 });
  const finger = (pts, r, mat) => {
    const c = new THREE.CatmullRomCurve3(pts), N = 18, M = 9, g = new THREE.TubeGeometry(c, N, r, M), p = g.attributes.position;
    for (let i = 0; i <= N; i++) { const u = i / N, m = c.getPointAt(u), k = u < 0.3 ? 0.45 + 0.55 * Math.sin((u / 0.3) * Math.PI / 2) : u > 0.74 ? Math.max(0.24, Math.cos(((u - 0.74) / 0.26) * Math.PI / 2 * 0.86)) : 1;
      for (let j = 0; j <= M; j++) { const x = i * (M + 1) + j; p.setXYZ(x, m.x + (p.getX(x) - m.x) * k, m.y + (p.getY(x) - m.y) * k, m.z + (p.getZ(x) - m.z) * k); } }
    g.computeVertexNormals(); add(g, mat);
    const end = pts[pts.length - 1], dir = c.getTangent(1);
    add(new THREE.SphereGeometry(r * 0.3, 8, 8), tip).position.copy(end);
    tube([end, end.clone().addScaledVector(dir, 0.016), end.clone().addScaledVector(dir, 0.028).add(V((rnd() - 0.5) * 0.015, 0, (rnd() - 0.5) * 0.015))], 0.0032, tip);
  };
  const TIERS = 7;
  for (let h = 0; h < TIERS; h++) {
    const k = h / (TIERS - 1), y = 2.6 - h * 0.12, size = 1 - 0.3 * Math.pow(Math.max(0, k - 0.35) / 0.65, 1.3), count = Math.round(14 - k * 5);
    const pad = add(new THREE.TorusGeometry(0.062, 0.026, 8, 20), cushion); pad.position.set(FX, y, FZ); pad.rotation.x = Math.PI / 2;
    for (let row = 0; row < 2; row++) for (let i = 0; i < count; i++) {
      const a = ((i + row * 0.5) / count) * Math.PI * 2 + h * 0.37 + (rnd() - 0.5) * 0.12, o = V(Math.cos(a), 0, Math.sin(a));
      const c = V(FX, y - row * 0.022, FZ), R = (row ? 0.18 : 0.255) * size * (0.92 + rnd() * 0.16), up = (row ? 0.04 : 0.065) * size + rnd() * 0.025;
      finger([c.clone().addScaledVector(o, 0.05), c.clone().addScaledVector(o, R * 0.62).add(V(0, -0.05, 0)), c.clone().addScaledVector(o, R * 0.93).add(V(0, -0.026, 0)), c.clone().addScaledVector(o, R * 1.04).add(V(0, up, 0))], 0.033 * (0.82 + 0.18 * size), fruit[(i + h + row) % 3]);
    }
  }
  // puso ng saging: ringed stalk, dried florets, layered pointed bracts with two lifted open
  const neckY = 1.24, axis = V(FX, neckY, FZ);
  const rachis = new THREE.CatmullRomCurve3([V(FX, 1.88, FZ), V(FX, 1.66, FZ), V(FX, 1.45, FZ), V(FX, neckY - 0.02, FZ)]);
  add(new THREE.TubeGeometry(rachis, 32, 0.043, 12), std({ color: '#9aa63c', roughness: 0.6 }));
  const scar = [std({ color: '#5b3b22', roughness: 0.9 }), std({ color: '#8a6a2e', roughness: 0.85 })];
  for (let i = 0; i < 17; i++) {
    const u = 0.04 + i * 0.056, q = rachis.getPointAt(u);
    const ring = add(new THREE.TorusGeometry(0.042 + rnd() * 0.008, 0.006 + rnd() * 0.007, 6, 20), scar[i % 3 ? 0 : 1]); ring.position.copy(q);
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), rachis.getTangentAt(u)); ring.rotateX((rnd() - 0.5) * 0.3); ring.rotateY((rnd() - 0.5) * 0.3);
  }
  const husk = std({ color: '#3f2b1b', roughness: 1 });
  for (let i = 0; i < 46; i++) { // shrivelled flowers left under the last hand
    const a = i * 2.4, q = rachis.getPointAt(rnd() * 0.3), o = V(Math.cos(a), 0, Math.sin(a)), L = 0.05 + rnd() * 0.06;
    tube([q.clone().addScaledVector(o, 0.035), q.clone().addScaledVector(o, 0.08).add(V(0, -L * 0.3, 0)), q.clone().addScaledVector(o, 0.07 + rnd() * 0.03).add(V(0, -L, 0))], 0.005 + rnd() * 0.004, husk);
  }

  const skin = (stops, line, glow) => {
    const map = tex(256, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let x = 2; x < w; x += 5) { g.strokeStyle = rnd() > 0.45 ? line : 'rgba(40,5,25,.28)'; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + rnd() * 6 - 3, h / 2, x + rnd() * 4 - 2, h); g.stroke(); }
      for (const [x0, x1] of [[0, 22], [w, w - 22]]) { const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, 'rgba(30,0,18,.55)'); e.addColorStop(1, 'rgba(30,0,18,0)'); g.fillStyle = e; g.fillRect(Math.min(x0, x1), 0, 22, h); }
      for (let i = 0; i < 26; i++) { const x = rnd() * w, y = h * (0.15 + rnd() * 0.6), r = 14 + rnd() * 34, b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, 'rgba(225,215,235,.16)'); b.addColorStop(1, 'rgba(225,215,235,0)'); g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2); }
    });
    return (side) => { const m = std({ map, roughness: 0.5, side }); m.emissiveIntensity = glow; return m; };
  };
  const outer = [
    skin([[0, '#8a2233'], [0.16, '#6d3450'], [0.45, '#80607a'], [0.75, '#66405c'], [1, '#4c1226']], 'rgba(235,215,240,.22)', 0.2),
    skin([[0, '#7e1e30'], [0.2, '#5c2a48'], [0.5, '#6e4f6c'], [0.8, '#593250'], [1, '#430f22']], 'rgba(225,205,235,.2)', 0.2),
  ].map((f) => f(THREE.FrontSide));
  const inner = skin([[0, '#d9a441'], [0.14, '#b0242f'], [0.6, '#8f1426'], [1, '#5e0d1c']], 'rgba(255,150,120,.25)', 0.3)(THREE.BackSide);
  const shape = [[0, 0.052], [0.08, 0.108], [0.2, 0.162], [0.36, 0.186], [0.52, 0.168], [0.68, 0.124], [0.82, 0.074], [0.93, 0.031], [1, 0.002]];
  const radius = (u) => { let k = 1; while (k < shape.length - 1 && shape[k][0] < u) k++; const [a, ra] = shape[k - 1], [b, rb] = shape[k]; return ra + (rb - ra) * Math.min(1, (u - a) / (b - a)); };
  // one bract: a pointed petal wrapped on the bud, optionally peeled open from its base
  const bract = (angle, halfW, length, lift, open, mat) => {
    const U = 26, C = 12, pos = [], uv = [], idx = [], hingeR = radius(0.1) + lift;
    for (let r = 0; r <= U; r++) {
      const u = r / U, w = halfW * Math.pow(Math.max(0, 1 - Math.pow(u, 2.6)), 0.75);
      for (let c = 0; c <= C; c++) {
        const v = (c / C) * 2 - 1, th = angle + v * w;
        const rad = radius(u) + lift * Math.min(1, u * 5) + 0.006 * (1 - v * v), side = Math.sin(v * w) * rad;
        let out = Math.cos(v * w) * rad, y = -u * length;
        if (open && u > 0.1) { // peel back from the base so the red inside faces out, tip curling
          const t = (u - 0.1) / 0.9, a = open * Math.min(1, t * 2.6) + open * 0.3 * t * t * t;
          const dr = out - hingeR, dy = y + 0.1 * length;
          out = hingeR + dr * Math.cos(a) - dy * Math.sin(a); y = -0.1 * length + dr * Math.sin(a) + dy * Math.cos(a);
        }
        const ca = Math.cos(angle), sa = Math.sin(angle);
        pos.push(axis.x + ca * out - sa * side, axis.y + y, axis.z + sa * out + ca * side); uv.push(c / C, 1 - u);
      }
    }
    for (let r = 0; r < U; r++) for (let c = 0; c < C; c++) { const a = r * (C + 1) + c, b = a + C + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    add(g, mat); add(g, inner);
  };
  const core = shape.slice().reverse().map(([u, r]) => new THREE.Vector2(r * 0.93, -u * 0.7));
  add(new THREE.LatheGeometry(core, 32), outer[1]).position.copy(axis);
  for (let i = 0; i < 4; i++) bract(i * Math.PI / 2 + 0.5, 1.05, 0.72, 0.002, 0, outer[1]);
  for (let i = 0; i < 4; i++) bract(i * Math.PI / 2 + 1.3, 0.95, 0.66 - (i % 2) * 0.05, 0.01, 0, outer[0]);
  for (let i = 0; i < 3; i++) bract(i * Math.PI * 2 / 3 + 2.1, 0.82, 0.54 - i * 0.04, 0.018, 0, outer[i % 2]);
  bract(0.45, 0.7, 0.5, 0.028, 0.5, outer[0]);
  bract(2.6, 0.72, 0.36, 0.026, 2.25, outer[1]);
  bract(1.7, 0.6, 0.34, 0.032, 2.3, outer[0]); // front one curled right back, red side showing

  const collar = std({ color: '#b9b23c', roughness: 0.55 });
  add(new THREE.CylinderGeometry(0.047, 0.056, 0.07, 20), collar).position.set(axis.x, neckY + 0.012, axis.z);
  const floret = std({ color: '#f1dc8c', roughness: 0.5 }), floretTip = std({ color: '#c4722c' });
  for (const [center, drop] of [[0.45, 0.1], [2.6, 0.085]]) for (let i = 0; i < 9; i++) { // little flowers tucked under the lifted bracts
    const th = center + (i - 4) * 0.13, o = V(Math.cos(th), 0, Math.sin(th));
    const a = V(axis.x, neckY - drop, axis.z).addScaledVector(o, 0.12), b = a.clone().addScaledVector(o, 0.06).add(V(0, -0.02, 0)), c = a.clone().addScaledVector(o, 0.08).add(V(0, -0.1, 0));
    tube([a, b, c], 0.011, floret); add(new THREE.SphereGeometry(0.013, 8, 8), floretTip).position.copy(c);
  }
  return grp;
}
