export const ASSET_META = { id: 'banana_tree_saging', label: 'Saging V2: Puno na may Suwi', category: 'prop' };

export function buildAsset(THREE) {
  const grp = new THREE.Group();
  let seed = 9127;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const std = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, ...o }); if (m.map) { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.28; } else { m.emissive.copy(m.color); m.emissiveIntensity = 0.16; } return m; };
  const add = (geo, mat, parent = grp) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  const trunkMat = std({ map: tex(256, 512, (g, w, h) => {
    g.fillStyle = '#7f8f35'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = ['#a7a640', '#5d6b25', '#c4ad62'][i % 3]; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 9, 60 + rnd() * 160); }
    for (let i = 0; i < 28; i++) { g.fillStyle = ['rgba(60,32,22,.45)', 'rgba(120,80,40,.4)', 'rgba(45,22,34,.4)'][i % 3]; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 16, 14 + rnd() * 50, 0, 0, 7); g.fill(); }
  }) });
  const leafTex = (base, vein, edge) => tex(256, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = -100; y < h; y += 5) { g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,200,.13)' : 'rgba(0,40,0,.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, y + 60); g.lineTo(0, y); g.moveTo(w / 2, y + 60); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = edge; for (let y = 0; y < h; y += 7) { g.fillRect(0, y, rnd() * 9, 7); g.fillRect(w - rnd() * 9, y, 9, 7); }
    g.fillStyle = vein; g.fillRect(w / 2 - 5, 0, 10, h);
  });
  const greens = [leafTex('#3f8f2a', '#cbd98a', '#6f8a22'), leafTex('#57a632', '#dbe39a', '#8a9a28'), leafTex('#35761f', '#b9cc7a', '#8a7a25')].map((map) => std({ map, roughness: 0.55 }));
  const dry = std({ map: leafTex('#8d6a3c', '#b79a64', '#5a3d22'), roughness: 0.95 });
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

  const plant = (parent, H, full) => {
    const s = H / 3;
    add(new THREE.CylinderGeometry(0.11 * s, 0.2 * s, H, 20, 8), trunkMat, parent).position.y = H / 2;
    for (let i = 0; i < 7; i++) { // layered leaf sheaths
      const y = H * (0.04 + i * 0.12), r = (0.2 - (y / H) * 0.09) * s;
      const sh = add(new THREE.CylinderGeometry(r * 1.02, r * 1.12, H * 0.17, 18, 1, true, i * 2.1, 4.2), trunkMat, parent); sh.position.y = y + H * 0.07;
      const rim = add(new THREE.TorusGeometry(r * 1.03, 0.008 * s, 5, 24, 4.2), dry, parent); rim.rotation.set(-Math.PI / 2, 0, i * 2.1 - Math.PI / 2); rim.position.y = y + H * 0.155;
    }
    for (let i = 0; i < 12; i++) { // peeling sheaths
      const a = i * 2.4, y = 0.12 + rnd() * H * 0.75, r = 0.19 * s - (y / H) * 0.07 * s;
      const c = new THREE.CatmullRomCurve3([V(Math.cos(a) * r, y + 0.45 * s, Math.sin(a) * r), V(Math.cos(a) * (r + 0.04), y + 0.15, Math.sin(a) * (r + 0.04)), V(Math.cos(a) * (r + 0.14 * s), y - 0.12 * s, Math.sin(a) * (r + 0.14 * s))]);
      blade(c, 0.045 * s, dry, V(-Math.sin(a), 0, Math.cos(a)), parent, 0);
    }
    const n = full ? 11 : 6;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, tier = i / n, out = V(Math.cos(a), 0, Math.sin(a)), side = V(-out.z, 0, out.x);
      const base = V(out.x * 0.05, H - 0.35 * s + tier * 0.35 * s, out.z * 0.05);
      const neck = base.clone().addScaledVector(out, (0.55 - tier * 0.25) * s).add(V(0, (0.45 + tier * 0.6) * s, 0));
      tube([base, base.clone().lerp(neck, 0.5).add(V(0, 0.14 * s, 0)), neck], 0.035 * s, stalkMat, parent);
      const reach = (1.9 - tier * 0.85) * s, rise = (-0.55 + tier * 1.8) * s;
      const c = new THREE.QuadraticBezierCurve3(neck, neck.clone().addScaledVector(out, reach * 0.55).add(V(0, 0.55 * s + rise * 0.5, 0)), neck.clone().addScaledVector(out, reach).add(V(0, rise, 0)));
      blade(c, (0.54 + rnd() * 0.08) * s, greens[i % 3], side, parent, 2 + (i % 3));
    }
    blade(new THREE.QuadraticBezierCurve3(V(0, H, 0), V(0.05, H + 0.9 * s, 0), V(0.14, H + 1.7 * s, 0.04)), 0.16 * s, greens[1], V(0, 0, 1), parent, 0);
    if (full) for (let i = 0; i < 4; i++) { // dead leaves hanging
      const a = i * 1.7 + 0.6, o = V(Math.cos(a), 0, Math.sin(a));
      blade(new THREE.QuadraticBezierCurve3(V(o.x * 0.1, H - 0.4, o.z * 0.1), V(o.x * 0.6, H - 0.35, o.z * 0.6), V(o.x * 0.55, H - 1.6 - rnd() * 0.4, o.z * 0.55)), 0.14, dry, V(-o.z, 0, o.x), parent, 4);
    }
  };
  plant(grp, 3, true);
  const sucker = new THREE.Group(); sucker.position.set(-0.55, 0, 0.3); grp.add(sucker); plant(sucker, 1.1, false);

  // fruit: hands of bananas around a hanging stem, ending in the purple heart
  const stem = new THREE.CatmullRomCurve3([V(0, 2.95, 0.05), V(0.05, 3.05, 0.5), V(0.08, 2.6, 0.75), V(0.08, 1.45, 0.8)]);
  add(new THREE.TubeGeometry(stem, 40, 0.035, 10), std({ color: '#5f7a2c' }));
  const fruit = [std({ color: '#7faa2e', roughness: 0.5 }), std({ color: '#96bd3a', roughness: 0.5 })], tip = std({ color: '#4a3518' });
  // solid, tapered, curved fingers packed in overlapping hands
  const finger = (pts, r, mat) => {
    const c = new THREE.CatmullRomCurve3(pts), N = 14, g = new THREE.TubeGeometry(c, N, r, 7), p = g.attributes.position;
    for (let i = 0; i <= N; i++) { const u = i / N, m = c.getPointAt(u), k = Math.max(0.12, Math.pow(Math.sin(Math.PI * (0.12 + u * 0.82)), 0.55));
      for (let j = 0; j <= 7; j++) { const x = i * 8 + j; p.setXYZ(x, m.x + (p.getX(x) - m.x) * k, m.y + (p.getY(x) - m.y) * k, m.z + (p.getZ(x) - m.z) * k); } }
    g.computeVertexNormals(); add(g, mat);
    add(new THREE.SphereGeometry(r * 0.3, 6, 6), tip).position.copy(pts[pts.length - 1]);
  };
  for (let h = 0; h < 6; h++) {
    const c = stem.getPoint(0.52 + h * 0.055), count = 15 - h, reach = 0.2 - h * 0.012;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + h * 0.21, o = V(Math.cos(a), 0, Math.sin(a));
      finger([c.clone().addScaledVector(o, 0.03), c.clone().addScaledVector(o, reach * 0.75).add(V(0, -0.02, 0)), c.clone().addScaledVector(o, reach).add(V(0, 0.07, 0)), c.clone().addScaledVector(o, reach * 0.98).add(V(0, 0.18 - h * 0.012, 0))], 0.036 - h * 0.002, fruit[(i + h) % 2]);
    }
  }
  // puso ng saging: ringed stalk, dried florets, layered pointed bracts with two lifted open
  const neckY = 1.24, axis = V(0.08, neckY, 0.8);
  const rachis = new THREE.CatmullRomCurve3([stem.getPoint(0.8), stem.getPoint(0.9), V(0.08, 1.45, 0.8), V(0.08, neckY - 0.02, 0.8)]);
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
