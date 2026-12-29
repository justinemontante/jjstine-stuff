export const ASSET_META = { id: 'wide_rural_land', label: 'Malawak na Lupa: Damuhan, Graba at Daan', category: 'environment' };

export function buildAsset(THREE) {
  const root = new THREE.Group(); root.name = ASSET_META.id;
  const V = 'wide', S = 20, H = S / 2;
  let seed = 4211;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const noise = (x, z) => Math.sin(x * 2.1 + z * 1.3) * 0.5 + Math.sin(x * 4.7 - z * 3.9) * 0.3 + Math.sin(z * 7.3 + x) * 0.2;
  // how grassy (0..1) each spot is, per photo
  const grass = (x, z) => clamp(Math.max((-x - 4.2 - z * 0.15) * 0.7, (-z - 6) * 0.6, (x - 7.8) * 0.8) + noise(x * 0.8, z * 0.8) * 0.5);
  // darker, packed wheel/foot tracks
  const rut = (x, z) => {
    const band = (c, w) => clamp(1 - Math.abs(x - c - Math.sin(z * 0.22) * 0.9 - noise(z, x) * 0.15) / w);
    return Math.max(band(1.4, 0.95), band(4.4, 0.95));
  };
  const height = (x, z) => noise(x * 0.6, z * 0.6) * 0.035 - rut(x, z) * 0.04;

  // --- ground texture ---
  const cv = document.createElement('canvas'); cv.width = cv.height = 2048;
  const g = cv.getContext('2d');
  const mix = (a, b, t) => a.map((c, i) => Math.round(c + (b[i] - c) * t));
  const rgb = (c, o = 1) => `rgba(${c[0]},${c[1]},${c[2]},${o})`;
  const base = [163, 154, 134];
  for (let py = 0; py < 2048; py += 8) for (let px = 0; px < 2048; px += 8) {
    const x = px / 2048 * S - H, z = py / 2048 * S - H;
    let c = mix(base, [112, 99, 80], clamp(rut(x, z) + noise(x * 1.7, z * 1.7) * 0.35));
    c = mix(c, [58, 48, 36], clamp(grass(x, z) * 1.5));
    g.fillStyle = rgb(c); g.fillRect(px, py, 8, 8);
  }
  const stones = ['#d9d3c2', '#c4bca8', '#ebe7da', '#a99f8a', '#7d735f', '#cdbf9d'];
  for (let i = 0; i < 140000; i++) {
    const px = rnd() * 2048, py = rnd() * 2048, x = px / 2048 * S - H, z = py / 2048 * S - H;
    if (rnd() < grass(x, z) * 0.9) continue;
    const r = 0.8 + rnd() * rnd() * 4.5;
    g.fillStyle = 'rgba(50,42,30,0.35)'; g.beginPath(); g.ellipse(px + 1.5, py + 1.5, r, r * 0.8, 0, 0, 7); g.fill();
    g.fillStyle = stones[(rnd() * stones.length) | 0]; g.beginPath(); g.ellipse(px, py, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(S, S, 200, 200); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)) + 0.12);
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.receiveShadow = true; root.add(ground);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(S, 0.14, S), new THREE.MeshStandardMaterial({ color: '#6b5c46', roughness: 1 }));
  soil.position.y = -0.05; root.add(soil);

  // --- instanced scatter ---
  const o = new THREE.Object3D(), col = new THREE.Color();
  function scatter(geom, mat, count, accept, place, colors) {
    const m = new THREE.InstancedMesh(geom, mat, count);
    let n = 0;
    for (let t = 0; n < count && t < count * 12; t++) {
      const x = (rnd() - 0.5) * (S - 0.15), z = (rnd() - 0.5) * (S - 0.15);
      if (rnd() > accept(x, z)) continue;
      o.position.set(x, height(x, z) + 0.12, z); o.rotation.set(0, rnd() * 6.28, 0); o.scale.setScalar(1);
      place(o); o.updateMatrix(); m.setMatrixAt(n, o.matrix);
      m.setColorAt(n, col.set(colors[(rnd() * colors.length) | 0])); n++;
    }
    m.count = n; m.castShadow = m.receiveShadow = true;
    m.userData.ndSkip = true; m.frustumCulled = false; root.add(m);
  }
  const stoneMat = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
  const loose = (x, z) => clamp(1 - grass(x, z) * 1.1 - rut(x, z) * 0.8);
  const pebble = (min, max) => (d) => {
    const s = min + rnd() * rnd() * (max - min);
    d.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3);
    d.scale.set(s, s * (0.55 + rnd() * 0.35), s * (0.7 + rnd() * 0.6)); d.position.y += s * 0.25;
  };
  const rock = new THREE.DodecahedronGeometry(1, 0);
  scatter(rock, stoneMat, 22000, loose, pebble(0.014, 0.072), stones);
  scatter(rock, stoneMat, 220, loose, pebble(0.07, 0.17), ['#e3dccb', '#d6c9a8', '#c9c2b0']);

  // blades and leaves: flat tapered shapes fanning out from one point
  function fan(n, len, wid, lift) {
    const v = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + rnd(), L = len * (0.65 + rnd() * 0.5), u = lift * (0.5 + rnd());
      const c = Math.cos(a), s = Math.sin(a), mx = c * L * 0.55, mz = s * L * 0.55, my = L * u;
      const lx = -s * wid, lz = c * wid, tip = [c * L, my * 0.85, s * L];
      v.push(0, 0, 0, mx + lx, my, mz + lz, mx - lx, my, mz - lz, mx + lx, my, mz + lz, ...tip, mx - lx, my, mz - lz);
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.computeVertexNormals();
    return b;
  }
  const leafMat = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide });
  const size = (a, b) => (d) => d.scale.setScalar(a + rnd() * (b - a));
  const sprouts = 0.03;
  const green = ['#6f9a3c', '#83ab46', '#567f34', '#94b556'];
  scatter(fan(9, 0.22, 0.014, 0.6), leafMat, 6200, (x, z) => grass(x, z) + sprouts * loose(x, z), size(0.6, 1.25), green);
  scatter(fan(7, 0.13, 0.038, 0.45), leafMat, 1800, (x, z) => grass(x, z) + sprouts * 0.5, size(0.6, 1.3), ['#5e8f3f', '#76a64a', '#8fbf55']);
  scatter(fan(6, 0.2, 0.012, 0.12), leafMat, 900, (x, z) => (grass(x, z) > 0.05 && grass(x, z) < 0.7 ? 1 : 0.04), size(0.7, 1.3), ['#a8946a', '#8f7a52', '#c0ae84']);
  // twigs and fallen dark leaves
  const debris = new THREE.MeshStandardMaterial({ roughness: 1 });
  scatter(new THREE.CylinderGeometry(0.008, 0.012, 1, 5), debris, 240, () => 1, (d) => {
    d.rotation.set(0, rnd() * 6.28, Math.PI / 2); d.scale.set(1, 0.1 + rnd() * rnd() * 0.6, 1); d.position.y += 0.03;
  }, ['#4a3a2a', '#2f261d', '#6a563c']);
  scatter(new THREE.SphereGeometry(1, 7, 5), debris, 300, () => 1, (d) => {
    d.scale.set(0.03 + rnd() * 0.08, 0.008, 0.015 + rnd() * 0.025); d.position.y += 0.02;
  }, ['#3a2c28', '#2b2220', '#57432f']);
  return root;
}
