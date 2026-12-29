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
  const bark = (stops, bruises, dry) => {
    const m = std({ roughness: 0.4, map: tex(512, 1024, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const oval = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
      const soft = (x, y, rx, ry, rgb, a) => { g.save(); g.translate(x, y); g.scale(rx / 100, ry / 100); const b = g.createRadialGradient(0, 0, 0, 0, 0, 100); b.addColorStop(0, `rgba(${rgb},${a})`); b.addColorStop(0.6, `rgba(${rgb},${a * 0.7})`); b.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = b; g.fillRect(-100, -100, 200, 200); g.restore(); };
      for (let k = 0; k < 26; k++) soft(tr() * w, tr() * h, 12 + tr() * 36, 130 + tr() * 300, k % 2 ? '196,206,46' : '66,104,22', 0.6); // broad glossy bands
      for (let k = 0; k < 460; k++) { g.fillStyle = tr() > 0.5 ? 'rgba(240,244,120,.11)' : 'rgba(34,58,6,.13)'; g.fillRect(tr() * w, tr() * h, 1 + tr() * 2.5, 40 + tr() * 220); }
      for (let k = 0; k < 9; k++) soft(tr() * w, h * (0.3 + tr() * 0.7), 6 + tr() * 16, 90 + tr() * 240, '164,74,20', 0.75); // rust streaks
      for (let k = 0; k < bruises; k++) {
        const x = tr() * w, y = h * (0.3 + 0.7 * tr()); soft(x, y, 16 + tr() * 30, 50 + tr() * 130, '66,30,12', 0.85);
        for (let n = 0; n < 60; n++) oval(x + (tr() - 0.5) * 90, y + (tr() - 0.5) * 250, 1 + tr() * 5, 2 + tr() * 13, `rgba(${tr() > 0.5 ? '34,18,10' : '108,52,18'},${0.45 + tr() * 0.5})`);
      }
      for (let k = 0; k < 3; k++) { const x = tr() * w, y = h * (0.55 + 0.4 * tr()); soft(x, y, 26 + tr() * 34, 120 + tr() * 170, '40,18,8', 0.9); soft(x + 22, y - 40, 12 + tr() * 16, 150, '128,58,18', 0.7); }
      for (let k = 0; k < 900; k++) oval(tr() * w, h * (0.2 + 0.8 * tr()), 0.8 + tr() * 2.4, 1 + tr() * 4, `rgba(74,34,12,${0.35 + tr() * 0.55})`);
      for (const [x0, x1] of [[0, 84], [w, w - 84]]) { // dark red-brown sheath margins
        const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, 'rgba(48,20,10,.95)'); e.addColorStop(0.4, 'rgba(120,52,20,.7)'); e.addColorStop(1, 'rgba(150,80,24,0)'); g.fillStyle = e; g.fillRect(Math.min(x0, x1), h * 0.24, 84, h);
        for (let n = 0; n < 130; n++) oval(x0 + (x1 - x0) * tr() * 1.1, h * (0.24 + 0.76 * tr()), 1 + tr() * 6, 3 + tr() * 18, `rgba(42,18,8,${0.3 + tr() * 0.5})`);
      }
      const foot = g.createLinearGradient(0, h * 0.82, 0, h); foot.addColorStop(0, 'rgba(34,18,10,0)'); foot.addColorStop(1, 'rgba(34,18,10,.92)'); g.fillStyle = foot; g.fillRect(0, h * 0.82, w, h * 0.18);
      if (dry) { // the tip of an old sheath dries to torn brown paper
        for (let x = 0; x < w; x += 5) { const len = 30 + tr() * 90; g.fillStyle = tr() > 0.5 ? '#7a5630' : '#5c3c20'; g.fillRect(x, 0, 6, len); g.fillStyle = 'rgba(206,176,126,.7)'; g.fillRect(x + tr() * 4, 0, 1 + tr() * 2, len * tr()); }
      } else {
        const tipG = g.createLinearGradient(0, 0, 0, 360); tipG.addColorStop(0, 'rgba(154,168,112,1)'); tipG.addColorStop(0.35, 'rgba(152,166,96,.8)'); tipG.addColorStop(1, 'rgba(146,166,52,0)'); g.fillStyle = tipG; g.fillRect(0, 0, w, 360); // fades into the leaf stalks
      }
    }) });
    m.emissiveIntensity = 0.18; return m;
  };
  const skins = [ // glossy yellow-green, sage only where it meets the leaf stalks
    bark([[0, '#97a764'], [0.22, '#8fa628'], [0.6, '#a2ae1e'], [0.84, '#8e861c'], [1, '#4a2c14']], 5),
    bark([[0, '#95a662'], [0.22, '#7f9a24'], [0.6, '#95a41c'], [0.84, '#857a1a'], [1, '#452812']], 6),
    bark([[0, '#9aa866'], [0.22, '#a0ae2a'], [0.6, '#b0b624'], [0.84, '#96881e'], [1, '#503016']], 4),
  ];
  const oldSkins = [ // outer sheaths, dry at the tip
    bark([[0, '#8a7a2c'], [0.25, '#8ea024'], [0.65, '#9aa21c'], [1, '#452812']], 7, true),
    bark([[0, '#8a6a28'], [0.25, '#a4ac24'], [0.65, '#8c961c'], [1, '#402410']], 8, true),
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
  const greens = [leafTex('#4c7c3e', '#a9b882', '#6c7c38'), leafTex('#5c8c48', '#b4c28c', '#7e8a44'), leafTex('#426e38', '#9eae78', '#746e38')].map((map) => std({ map, roughness: 0.55 }));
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
    if (mat === petiole) { const t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setX(i, 0.8 + 0.2 * t.getX(i)); }
    return add(g, mat, parent);
  };
  const petiole = std({ roughness: 0.62, map: tex(1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#93a63c'); gr.addColorStop(0.24, '#95a74a'); gr.addColorStop(0.46, '#9ca880'); gr.addColorStop(0.65, '#8e9e70'); gr.addColorStop(1, '#8c9c60'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const soft = (x, y, rx, ry, rgb, a) => { g.save(); g.translate(x, y); g.scale(rx / 100, ry / 100); const b = g.createRadialGradient(0, 0, 0, 0, 0, 100); b.addColorStop(0, `rgba(${rgb},${a})`); b.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = b; g.fillRect(-100, -100, 200, 200); g.restore(); };
    for (let k = 0; k < 90; k++) soft(rnd() * w, rnd() * h, 50 + rnd() * 150, 8 + rnd() * 30, k % 3 ? '214,222,204' : '82,98,52', k % 3 ? 0.42 : 0.3); // powdery bloom
    for (let y = 2; y < h; y += 5) { g.fillStyle = rnd() > 0.5 ? 'rgba(228,234,205,.13)' : 'rgba(58,72,32,.13)'; g.fillRect(0, y + rnd() * 2, w, 1 + rnd()); }
    for (let k = 0; k < 16; k++) soft(w * 0.2 + rnd() * rnd() * w * 0.4, rnd() * h, 30 + rnd() * 80, 10 + rnd() * 24, '104,70,66', 0.55);
    for (let k = 0; k < 150; k++) { g.fillStyle = `rgba(78,40,16,${0.25 + rnd() * 0.4})`; g.fillRect(w * (0.02 + rnd() * rnd() * 0.3), rnd() * h, 2 + rnd() * 6, 1 + rnd() * 3); } // freckles carried up from the stem
    for (const edge of [0.25, 0.75]) { // margins of the clasping base
      for (let x = 0; x < w * 0.72; x += 3) { const f = 1 - x / (w * 0.72), fade = Math.min(1, Math.max(0, x / w - 0.12) / 0.18); g.fillStyle = `rgba(62,34,32,${0.9 * fade * Math.min(1, f * 1.6)})`; g.fillRect(x, h * edge - (3 + 7 * f) + (rnd() - 0.5) * 3, 4, 6 + 14 * f);
        if (rnd() > 0.7) soft(x, h * edge + (rnd() - 0.5) * 34, 8 + rnd() * 18, 4 + rnd() * 9, '96,58,50', 0.6 * f * fade); }
    }
  }) });
  petiole.emissiveIntensity = 0.2;
  const stalkShape = (stalk, mid, s, out, parent, H, girth) => { // wide crescent where it hugs the stem, rounder higher up
    const N = 96, M = 28, pos = [], uv = [], idx = [];
    const curve = new THREE.CurvePath(); curve.add(stalk); curve.add(mid);
    const split = stalk.getLength() / (stalk.getLength() + mid.getLength()), across = V(out.z, 0, -out.x);
    for (let i = 0; i <= N; i++) {
      const at = i / N, p = curve.getPointAt(at), t = curve.getTangentAt(at);
      const back = new THREE.Vector3().crossVectors(across, t).normalize();
      const u = Math.min(1, at / split), m = Math.max(0, (at - split) / (1 - split));
      const sink = u < 0.34 ? 0.12 + 0.88 * Math.sin((u / 0.34) * Math.PI / 2) : 1, thin = 1 - 0.9 * m;
      const w = s * (0.038 + 0.135 * Math.pow(1 - u, 2.2)) * sink * thin, d = s * (0.038 + 0.05 * (1 - u)) * sink * thin, groove = 0.62 - 1.5 * Math.min(1, u * 1.15);
      for (let j = 0; j <= M; j++) {
        const f = (j / M) * Math.PI * 2, x = Math.sin(f) * w, cs = Math.cos(f);
        const z = (cs >= 0 ? d * cs : -d * groove * cs) - (x * x) / (0.34 * s) * (1 - u) * (1 - u);
        const q = p.clone().addScaledVector(across, x).addScaledVector(back, z);
        // low down, only a little of the stalk stands proud of the stem, so its edges melt into it
        const r = Math.hypot(q.x, q.z), g0 = girth(Math.min(q.y, H)) * 0.97, k = Math.min(1, Math.max(0, (u - 0.1) / 0.42));
        if (q.y < H + 0.1 && r > g0) { const f2 = (g0 + (r - g0) * k * k * (3 - 2 * k)) / r; q.x *= f2; q.z *= f2; }
        pos.push(q.x, q.y, q.z); uv.push(at < split ? 0.8 * u : 0.8 + 0.2 * m, j / M);
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return add(g, petiole, parent);
  };

  const plant = (parent, H, full, s = H / 3) => {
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
      sheath(a, 1.3 + tr() * 0.4, H * (0.45 + 0.52 * u), s * (0.002 + (1 - u) * 0.011), 0, u < 0.55 ? oldSkins[i % 2] : skins[i % 3], false);
    }
    for (let i = 0; i < (full ? 5 : 1); i++) { // papery dead sheaths peeling off the lower stem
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
      const tier = i / n, a = (i % 2 ? Math.PI : 0) + (i - (n - 1) / 2) * 0.3 + 0.12, out = V(Math.cos(a), 0, Math.sin(a)), side = V(-out.z, 0, out.x);
      const at = (r, y) => V(out.x * r * s, H + y * s, out.z * r * s);
      const neck = at(0.82 - tier * 0.6, 0.32 + tier * 0.78);
      const stalk = new THREE.CubicBezierCurve3(at(0.015, -1.05 + tier * 0.8), at(0.14 - tier * 0.05, -0.42 + tier * 0.74), at(0.34 - tier * 0.22, -0.1 + tier * 0.75), neck);
      const reach = (1.7 - tier * 0.8) * s, rise = (-0.5 + tier * 1.55) * s;
      const c = new THREE.CubicBezierCurve3(neck, neck.clone().addScaledVector(stalk.getTangent(1), reach * 0.42), neck.clone().addScaledVector(out, reach * 0.72).add(V(0, rise * 0.55 + 0.38 * s, 0)), neck.clone().addScaledVector(out, reach).add(V(0, rise, 0)));
      blade(c, (0.52 + rnd() * 0.08) * s, greens[i % 3], side, parent, 2 + (i % 3));
      stalkShape(stalk, c, s, out, parent, H, girth);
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
  plant(grp, 3.8, true, 1.04);
  const sucker = new THREE.Group(); sucker.position.set(-0.55, 0, 0.3); grp.add(sucker); plant(sucker, 1.1, false);

  const lift = 0.8, firstFruit = grp.children.length; // the bunch rises with the taller stem
  // fruit stalk: arches out of the crown, then hangs straight down
  const FX = 0.08, FZ = 0.7;
  const arch = new THREE.CubicBezierCurve3(V(0, 2.55, 0.03), V(0, 3.35, 0.1), V(FX, 3.3, FZ), V(FX, 2.68, FZ));
  const hang = new THREE.CurvePath(); hang.add(arch); hang.add(new THREE.LineCurve3(V(FX, 2.68, FZ), V(FX, 1.86, FZ))); // one piece, no seam
  taper(hang, 0.085, 0.046, petiole);
  // saging na saba: short, fat, five-angled fingers in open hands, all one fresh green
  const fruit = ['#8abf45', '#99ca50', '#7eb23f'].map((base) => std({ roughness: 0.42, map: tex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#649434'); gr.addColorStop(0.28, base); gr.addColorStop(0.75, '#aad262'); gr.addColorStop(0.92, '#8fae46'); gr.addColorStop(1, '#4c4a22'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(214,236,150,.28)'; g.fillRect(0, (k / 5) * h, w, 3); g.fillStyle = 'rgba(40,70,20,.18)'; g.fillRect(0, ((k + 0.5) / 5) * h - 2, w, 4); }
    for (let k = 0; k < 90; k++) { g.fillStyle = rnd() > 0.5 ? 'rgba(70,74,28,.3)' : 'rgba(225,240,175,.22)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  }) }));
  fruit.forEach((m) => { m.emissiveIntensity = 0.22; });
  const tip = std({ color: '#33261a', roughness: 0.9 }), cushion = std({ color: '#5f8a34', roughness: 0.6 });
  const finger = (pts, r, mat) => {
    const c = new THREE.CatmullRomCurve3(pts), N = 18, M = 20, g = new THREE.TubeGeometry(c, N, r, M), p = g.attributes.position;
    for (let i = 0; i <= N; i++) { const u = i / N, m = c.getPointAt(u), k = u < 0.34 ? 0.34 + 0.66 * Math.sin((u / 0.34) * Math.PI / 2) : u > 0.7 ? Math.max(0.2, Math.cos(((u - 0.7) / 0.3) * Math.PI / 2 * 0.9)) : 1;
      for (let j = 0; j <= M; j++) { const x = i * (M + 1) + j, e = k * (1 + 0.075 * Math.cos((j / M) * Math.PI * 10)); p.setXYZ(x, m.x + (p.getX(x) - m.x) * e, m.y + (p.getY(x) - m.y) * e, m.z + (p.getZ(x) - m.z) * e); } }
    g.computeVertexNormals(); add(g, mat);
    const end = pts[pts.length - 1], dir = c.getTangent(1);
    add(new THREE.SphereGeometry(r * 0.24, 8, 6), tip).position.copy(end);
    for (let n = 0; n < 3; n++) { // dried flower wisps at the nose
      const bend = V(rnd() - 0.5, rnd() - 0.6, rnd() - 0.5).multiplyScalar(0.045);
      add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(end, end.clone().addScaledVector(dir, 0.026), end.clone().addScaledVector(dir, 0.022).add(bend)), 6, 0.0026, 4), tip);
    }
  };
  const TIERS = 6;
  for (let h = 0; h < TIERS; h++) {
    const y = 2.6 - h * 0.14, size = [0.93, 1.07, 1.04, 0.93, 0.8, 0.64][h], count = [9, 11, 10, 9, 8, 6][h]; // cone of hands, fullest near the top
    const pad = add(new THREE.TorusGeometry(0.062, 0.028, 8, 20), cushion); pad.position.set(FX, y, FZ); pad.rotation.x = Math.PI / 2;
    for (let row = 0; row < 2; row++) for (let i = 0; i < count; i++) {
      const a = ((i + row * 0.5) / count) * Math.PI * 2 + h * 0.41 + (rnd() - 0.5) * 0.14, o = V(Math.cos(a), 0, Math.sin(a));
      const c = V(FX, y - row * 0.035 + (rnd() - 0.5) * 0.028, FZ), R = (row ? 0.2 : 0.31) * size * (0.9 + rnd() * 0.18), up = (row ? 0.07 : 0.058) * size + rnd() * 0.035;
      finger([c.clone().addScaledVector(o, 0.05), c.clone().addScaledVector(o, R * 0.6).add(V(0, -0.05, 0)), c.clone().addScaledVector(o, R * 0.94).add(V(0, -0.018, 0)), c.clone().addScaledVector(o, R * 1.13).add(V(0, up, 0))], 0.044 * (0.6 + 0.4 * size), fruit[(i + h + row) % 3]);
    }
  }
  // puso ng saging: ringed stalk, dried florets, layered pointed bracts with two lifted open
  const neckY = 1.24, axis = V(FX, neckY, FZ);
  const rachis = new THREE.CatmullRomCurve3([V(FX, 1.88, FZ), V(FX, 1.66, FZ), V(FX, 1.45, FZ), V(FX, neckY - 0.02, FZ)]);
  add(new THREE.TubeGeometry(rachis, 32, 0.043, 12), std({ color: '#929c60', roughness: 0.6 }));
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

  const firstHeart = grp.children.length;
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
  const neck = V(FX, neckY, FZ), small = 0.76;
  for (const m of grp.children.slice(firstHeart)) { m.position.sub(neck).multiplyScalar(small).add(neck); m.scale.multiplyScalar(small); }
  for (const m of grp.children.slice(firstFruit)) m.position.y += lift;
  return grp;
}
