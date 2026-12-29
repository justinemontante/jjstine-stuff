export const ASSET_META = {
  id: 'coconut_palm_twin',
  label: 'Coconut Palm: Twin Cluster',
  category: 'prop'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();

  let seed = 9913;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // niyog stem: pale fibrous bark, leaf-scar rings, cracks, lichen, black mould low down, swollen foot
  const niyog = (() => {
    let s = 7717;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const W = 512, H = 2048, rings = [];
    for (let y = 8; y < H; y += 30 + r() * 30) rings.push(y);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const base = g.createLinearGradient(0, 0, 0, H);
    [[0, '#b7a488'], [0.35, '#d0c8b9'], [0.75, '#cfccc3'], [1, '#908a80']].forEach(([o, col]) => base.addColorStop(o, col));
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const wrap = (x, draw) => { draw(x); draw(x - W); draw(x + W); }; // no seam around the stem
    const blot = (x, y, rx, ry, rgb, a) => wrap(x, (px) => {
      g.save(); g.translate(px, y); g.scale(rx / 100, ry / 100);
      const b = g.createRadialGradient(0, 0, 0, 0, 0, 100);
      b.addColorStop(0, `rgba(${rgb},${a})`); b.addColorStop(0.6, `rgba(${rgb},${a * 0.7})`); b.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = b; g.fillRect(-100, -100, 200, 200); g.restore();
    });
    const fleck = (x, y, w, h, col) => wrap(x, (px) => { g.fillStyle = col; g.beginPath(); g.ellipse(px + w / 2, y + h / 2, w / 2 + 0.3, h / 2 + 0.3, 0, 0, 7); g.fill(); });
    for (let k = 0; k < 150; k++) blot(r() * W, r() * H, 20 + r() * 90, 14 + r() * 60, ['236,232,222', '150,128,104', '214,204,190'][k % 3], 0.55);
    for (const y0 of rings) { // old leaf scars
      const phase = r() * 7, tall = 4 + r() * 6;
      for (let x = 0; x < W; x += 6) {
        const y = y0 + Math.sin((x / W) * Math.PI * 4 + phase) * 5 + r() * 3;
        g.fillStyle = `rgba(96,76,60,${0.3 + r() * 0.45})`; g.fillRect(x, y, 7, tall * (0.5 + r()));
        g.fillStyle = `rgba(248,242,228,${0.35 + r() * 0.45})`; g.fillRect(x, y - 6 - r() * 4, 7, 4 + r() * 4);
      }
    }
    for (let k = 0; k < 1900; k++) fleck(r() * W, r() * H, 1 + r() * 2.4, 6 + r() * r() * 46, `rgba(48,38,30,${0.3 + r() * 0.55})`); // upright cracks
    for (let k = 0; k < 110; k++) { // lichen colonies
      const x = r() * W, y = r() * H, col = k % 3 ? '186,212,188' : '244,244,236';
      blot(x, y, 8 + r() * 24, 6 + r() * 20, col, 0.6);
      for (let n = 0; n < 26; n++) fleck(x + (r() - 0.5) * 66, y + (r() - 0.5) * 50, 2 + r() * 6, 2 + r() * 5, `rgba(${col},${0.4 + r() * 0.5})`);
    }
    for (let k = 0; k < 170; k++) { // black mould, thickest toward the foot
      const low = k < 130, x = r() * W, y = low ? H * (1 - 0.28 * r() * r()) : H * r();
      blot(x, y, 10 + r() * (low ? 56 : 22), 8 + r() * (low ? 26 : 70), '30,28,22', low ? 0.72 : 0.36);
      for (let n = 0; n < 24; n++) fleck(x + (r() - 0.5) * 80, y + (r() - 0.5) * 70, 1 + r() * 5, 3 + r() * 12, `rgba(26,24,18,${0.4 + r() * 0.5})`);
    }
    for (let k = 0; k < 420; k++) fleck(r() * W, H * (0.76 + 0.24 * r()), 3 + r() * 8, 4 + r() * 10, `rgba(214,210,200,${0.35 + r() * 0.5})`); // pale scars showing through
    const map = new THREE.CanvasTexture(c);
    map.wrapS = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 2.5, roughness: 0.95, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.08 });
    return (curve, radius) => {
      const N = 220, M = 28, len = curve.getLength();
      const geo = new THREE.TubeGeometry(curve, N, 1, M, false), p = geo.attributes.position, uv = geo.attributes.uv;
      const centre = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i <= N; i++) {
        const t = i / N, y = (1 - t) * H;
        curve.getPointAt(t, centre);
        let ridge = 0;
        for (const ry of rings) ridge = Math.max(ridge, 1 - Math.abs(y - ry) / 9);
        const foot = 1 + 1.05 * Math.pow(Math.max(0, 1 - (t * len) / 0.85), 2.2);
        for (let j = 0; j <= M; j++) {
          const k = i * (M + 1) + j, a = (j / M) * Math.PI * 2;
          const rough = 1 + 0.018 * Math.sin(a * 7 + t * 90) + 0.012 * Math.sin(a * 13 - t * 41);
          v.fromBufferAttribute(p, k).sub(centre).multiplyScalar(radius * (0.9 - 0.4 * t) * foot * rough * (1 + 0.035 * ridge)).add(centre);
          p.setXYZ(k, v.x, v.y, v.z);
          uv.setXY(k, j / M, t);
        }
      }
      geo.computeVertexNormals();
      const trunk = new THREE.Mesh(geo, mat);
      trunk.castShadow = true; trunk.receiveShadow = true;
      return trunk;
    };
  })();

  // Dense fibrous root ball
  const rootCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#5c4938', roughness: 0.96 })
  );
  rootCore.scale.set(1.2, 0.68, 1.1);
  rootCore.position.y = 0.14;
  rootCore.castShadow = true; rootCore.receiveShadow = true;
  grp.add(rootCore);
  const rootStrands = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.008, 0.018, 0.38, 4),
    new THREE.MeshStandardMaterial({ color: '#8a7660', roughness: 0.95 }),
    76
  );
  const rd = new THREE.Object3D();
  for (let i = 0; i < 76; i++) {
    const a = rand() * Math.PI * 2;
    const rad = 0.20 + rand() * 0.28;
    rd.position.set(Math.cos(a) * rad, 0.06 + rand() * 0.16, Math.sin(a) * rad);
    rd.rotation.set((rand() - 0.5) * 1.4, a, (rand() - 0.5) * 1.4);
    const sc = 0.7 + rand() * 0.7;
    rd.scale.set(sc, sc, sc);
    rd.updateMatrix();
    rootStrands.setMatrixAt(i, rd.matrix);
  }
  rootStrands.instanceMatrix.needsUpdate = true;
  grp.add(rootStrands);

  const makeFrondTex = (goldenTip = false) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.strokeStyle = goldenTip ? '#707b2e' : '#4a6b22';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(8, 128); ctx.lineTo(498, 128); ctx.stroke();
    const cols = goldenTip
      ? ['#476e1f', '#5e8726', '#7b9c2f', '#9ca836', '#3a5919']
      : ['#254a12', '#35661b', '#488224', '#5d992d', '#73a835'];
    for (let i = 0; i < 46; i++) {
      const t = i / 45;
      const x = 16 + t * 478;
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const len = 26 + env * 94;
      for (const side of [-1, 1]) {
        const ang = side * (0.65 + t * 0.44 + (rand() - 0.5) * 0.12);
        const w = 3.0 + env * 2.2;
        ctx.save();
        ctx.translate(x, 128);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -w, len, (rand() - 0.5) * 7);
        ctx.quadraticCurveTo(len * 0.45, w, 0, 0);
        ctx.closePath();
        ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
        ctx.fill();
        ctx.restore();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const freshMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(false), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({ map: makeFrondTex(true), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.80 });

  const makeArchedFrondGeo = (length, width, droop) => {
    const geo = new THREE.PlaneGeometry(length, width, 12, 2);
    geo.translate(length / 2, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = x / length;
      p.setZ(i, Math.sin(t * Math.PI * 0.62) * 0.40 - Math.pow(t, 2.0) * droop - Math.abs(y) * 0.30);
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  };

  const crowns = [];
  const frondMeshes = [];

  const buildPalmStem = (pts, height, scale) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    grp.add(niyog(curve, 0.14 * scale));

    const top = pts[pts.length - 1];
    const crown = new THREE.Group();
    crown.position.set(top[0], top[1], top[2]);
    grp.add(crown);
    crowns.push(crown);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rand() * 0.4;
      const nut = new THREE.Mesh(
        new THREE.SphereGeometry(0.105 * scale, 9, 7),
        new THREE.MeshStandardMaterial({ color: i % 2 ? '#618727' : '#7ba135', roughness: 0.55 })
      );
      nut.scale.set(0.95, 1.15, 0.95);
      nut.position.set(Math.cos(a) * 0.14 * scale, -0.06, Math.sin(a) * 0.14 * scale);
      nut.castShadow = true;
      crown.add(nut);
    }

    const tiers = [
      { count: 6, pitch: 0.54, len: 1.9 * scale, wid: 1.02 * scale, droop: 0.62, gold: false },
      { count: 9, pitch: 0.12, len: 2.25 * scale, wid: 1.16 * scale, droop: 0.98, gold: false },
      { count: 6, pitch: -0.26, len: 2.05 * scale, wid: 1.08 * scale, droop: 1.28, gold: true }
    ];
    for (const tier of tiers) {
      const fGeo = makeArchedFrondGeo(tier.len, tier.wid, tier.droop);
      for (let i = 0; i < tier.count; i++) {
        const yaw = (i / tier.count) * Math.PI * 2 + rand() * 0.32;
        const fHolder = new THREE.Group();
        fHolder.rotation.y = yaw;
        const fMesh = new THREE.Mesh(fGeo, tier.gold ? goldMat : freshMat);
        fMesh.rotation.z = tier.pitch + (rand() - 0.5) * 0.14;
        fMesh.castShadow = true;
        fHolder.add(fMesh);
        crown.add(fHolder);
        frondMeshes.push({ fMesh, baseZ: fMesh.rotation.z, phase: rand() * Math.PI * 2 });
      }
    }
  };

  buildPalmStem([
    [-0.10, 0.12, 0.02], [-0.28, 1.4, 0.05], [-0.45, 2.8, 0.06], [-0.60, 4.1, 0.04], [-0.68, 5.2, 0]
  ], 5.2, 1.0);

  buildPalmStem([
    [0.10, 0.12, -0.02], [0.32, 1.1, -0.04], [0.58, 2.1, -0.05], [0.78, 3.0, -0.03], [0.90, 3.8, 0]
  ], 3.8, 0.85);

  grp.userData.update = (t) => {
    crowns.forEach((c, idx) => { c.rotation.z = Math.sin(t * 1.1 + idx) * 0.022; });
    for (const fm of frondMeshes) {
      fm.fMesh.rotation.z = fm.baseZ + Math.sin(t * 1.7 + fm.phase) * 0.035;
    }
  };

  return grp;
}
