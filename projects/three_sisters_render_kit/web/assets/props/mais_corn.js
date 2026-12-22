(function (global) {
  'use strict';

  function makeRand(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeCornLeafTexture(THREE, depleted) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    if (depleted) {
      grad.addColorStop(0.0, '#8d8c45');
      grad.addColorStop(0.42, '#a9a24f');
      grad.addColorStop(0.48, '#d4ca7a');
      grad.addColorStop(0.52, '#d4ca7a');
      grad.addColorStop(0.58, '#a9a24f');
      grad.addColorStop(1.0, '#7c7838');
    } else {
      grad.addColorStop(0.0, '#2e6b29');
      grad.addColorStop(0.35, '#438e36');
      grad.addColorStop(0.47, '#58a344');
      grad.addColorStop(0.5, '#b8d98c');
      grad.addColorStop(0.53, '#58a344');
      grad.addColorStop(0.65, '#438e36');
      grad.addColorStop(1.0, '#2a6125');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Parallel monocot veins
    for (let x = 6; x < 256; x += 6) {
      const dist = Math.abs(x - 128) / 128;
      ctx.strokeStyle = depleted
        ? 'rgba(220,210,140,' + (0.14 + 0.12 * (1 - dist)) + ')'
        : 'rgba(180,225,130,' + (0.12 + 0.16 * (1 - dist)) + ')';
      ctx.lineWidth = (x % 18 === 0) ? 1.8 : 0.9;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    // Subtle tip yellowing on older leaves
    const tipGrad = ctx.createLinearGradient(0, 0, 0, 512);
    tipGrad.addColorStop(0, 'rgba(0,0,0,0.08)');
    tipGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
    tipGrad.addColorStop(1, depleted ? 'rgba(165,120,45,0.55)' : 'rgba(180,175,65,0.22)');
    ctx.fillStyle = tipGrad;
    ctx.fillRect(0, 0, 256, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function makeCornKernelTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c88d18';
    ctx.fillRect(0, 0, 256, 256);

    const cols = 14;
    const rows = 18;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const ox = (r % 2) * (cw * 0.15);
        const x = col * cw + ox;
        const y = r * rh;
        const kg = ctx.createRadialGradient(x + cw * 0.45, y + rh * 0.4, 1, x + cw * 0.5, y + rh * 0.5, cw * 0.65);
        const shade = ((r * 7 + col * 13) % 5) * 6;
        kg.addColorStop(0, 'rgb(255,' + (225 + Math.min(25, shade)) + ',95)');
        kg.addColorStop(0.65, 'rgb(245,' + (186 + shade) + ',34)');
        kg.addColorStop(1, 'rgb(185,125,14)');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x + 1, y + 1, cw - 2, rh - 2, 4) : ctx.rect(x + 1, y + 1, cw - 2, rh - 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeCornStalkTexture(THREE, depleted) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = depleted ? '#9a964c' : '#588c38';
    ctx.fillRect(0, 0, 128, 512);
    for (let x = 0; x < 128; x += 4) {
      ctx.fillStyle = (x % 8 === 0) ? 'rgba(255,255,220,0.08)' : 'rgba(20,45,15,0.07)';
      ctx.fillRect(x, 0, 2, 512);
    }
    // Horizontal node bands
    for (let y = 48; y < 512; y += 64) {
      ctx.fillStyle = depleted ? 'rgba(130,115,52,0.45)' : 'rgba(182,204,116,0.42)';
      ctx.fillRect(0, y - 5, 128, 10);
      ctx.fillStyle = 'rgba(40,60,20,0.28)';
      ctx.fillRect(0, y + 4, 128, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createArchedCornLeaf(THREE, length, width, droop, twist, mat) {
    const segL = 12;
    const segW = 4;
    const geo = new THREE.PlaneGeometry(width, length, segW, segL);
    geo.translate(0, length * 0.5, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const t = y / length;
      // Taper base and tip smoothly
      const taper = Math.sin(Math.pow(t, 0.65) * Math.PI);
      x *= 0.25 + 0.95 * taper;
      // Wavy leaf margin
      const wave = Math.sin(t * Math.PI * 5.0) * 0.018 * (Math.abs(x) / Math.max(0.01, width * 0.5));
      // V-channel midrib curvature
      const vCup = Math.abs(x) * 0.22;
      // Arch outward and droop at tip
      const z = Math.sin(t * Math.PI * 0.62) * length * 0.42 + Math.pow(t, 2.2) * length * droop;
      const newY = Math.sin(t * Math.PI * 0.85) * length * 0.42 - Math.pow(t, 2.4) * length * (droop * 0.95) + wave;
      // Twist around Y
      const ang = twist * t;
      const rx = x * Math.cos(ang) - (z + vCup) * Math.sin(ang);
      const rz = x * Math.sin(ang) + (z + vCup) * Math.cos(ang);
      pos.setXYZ(i, rx, newY, rz);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function createCornEar(THREE, peeled, huskMat, kernelMat, silkMat) {
    const ear = new THREE.Group();
    const cobLen = peeled ? 0.30 : 0.27;
    const cobGeo = new THREE.CylinderGeometry(0.022, 0.042, cobLen, 14, 4);
    cobGeo.translate(0, cobLen * 0.5, 0);
    // Slight plump bulge
    const p = cobGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const t = y / cobLen;
      const bulge = 1 + 0.14 * Math.sin(t * Math.PI);
      p.setX(i, p.getX(i) * bulge);
      p.setZ(i, p.getZ(i) * bulge);
    }
    cobGeo.computeVertexNormals();

    if (peeled) {
      const cob = new THREE.Mesh(cobGeo, kernelMat);
      cob.castShadow = true;
      ear.add(cob);
      // Partially peeled back husks
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.3;
        const peelOut = (i < 2) ? 0.72 : 0.25;
        const hGeo = new THREE.PlaneGeometry(0.085, cobLen * 1.15, 3, 8);
        hGeo.translate(0, cobLen * 0.55, 0);
        const hp = hGeo.attributes.position;
        for (let j = 0; j < hp.count; j++) {
          const hy = hp.getY(j) / (cobLen * 1.15);
          const hx = hp.getX(j);
          const flare = Math.pow(Math.max(0, hy - 0.1), 1.8) * peelOut * 0.22;
          hp.setX(j, hx * (1 - 0.55 * hy));
          hp.setZ(j, 0.046 + flare - Math.abs(hx) * 0.18);
        }
        hGeo.computeVertexNormals();
        const hm = new THREE.Mesh(hGeo, huskMat);
        hm.rotation.y = ang;
        ear.add(hm);
      }
    } else {
      const huskBody = new THREE.Mesh(cobGeo, huskMat);
      huskBody.scale.set(1.12, 1.05, 1.12);
      huskBody.castShadow = true;
      ear.add(huskBody);
    }

    // Golden-brown silk threads at tip
    for (let s = 0; s < 10; s++) {
      const ang = (s / 10) * Math.PI * 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ang) * 0.014, cobLen * 0.94, Math.sin(ang) * 0.014),
        new THREE.Vector3(Math.cos(ang) * 0.032, cobLen + 0.03, Math.sin(ang) * 0.032),
        new THREE.Vector3(Math.cos(ang) * 0.045, cobLen + 0.065 + (s % 3) * 0.012, Math.sin(ang) * 0.045)
      ]);
      const silk = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.0028, 4, false), silkMat);
      ear.add(silk);
    }
    return ear;
  }

  global.ASSET_MAIS_CORN = {
    ASSET_META: {
      id: 'mais_corn',
      label: 'Mais (Philippine Sweet Corn)',
      category: 'crop'
    },
    buildAsset: function (THREE, opts) {
      opts = opts || {};
      const stage = (typeof opts.stage === 'number') ? Math.max(0.15, Math.min(1.0, opts.stage)) : 1.0;
      const depleted = !!opts.depleted;
      const peeledHarvest = !!opts.peeledHarvest;
      const seed = opts.seed || 1041;
      const rand = makeRand(seed);

      const grp = new THREE.Group();
      const totalH = 0.52 + (1.52 * stage); // 0.52m knee-high at stage ~0, 2.04m mature at stage 1.0

      const stalkTex = makeCornStalkTexture(THREE, depleted);
      const leafTex = makeCornLeafTexture(THREE, depleted);
      const kernelTex = makeCornKernelTexture(THREE);

      const stalkMat = new THREE.MeshStandardMaterial({
        map: stalkTex,
        roughness: 0.78,
        metalness: 0.02
      });
      const nodeMat = new THREE.MeshStandardMaterial({
        color: depleted ? 0x998e46 : 0x7ea644,
        roughness: 0.82
      });
      const leafMat = new THREE.MeshStandardMaterial({
        map: leafTex,
        roughness: 0.62,
        side: THREE.DoubleSide
      });
      const huskMat = new THREE.MeshStandardMaterial({
        color: depleted ? 0x9f9952 : 0x5c9b3e,
        roughness: 0.68,
        side: THREE.DoubleSide
      });
      const kernelMat = new THREE.MeshStandardMaterial({
        map: kernelTex,
        roughness: 0.36,
        metalness: 0.04
      });
      const silkMat = new THREE.MeshStandardMaterial({
        color: 0xa66a2e,
        roughness: 0.88
      });
      const tasselMat = new THREE.MeshStandardMaterial({
        color: depleted ? 0xb5a468 : 0xcab060,
        roughness: 0.85
      });

      // Segmented cylindrical stalk with slight organic bend
      const baseR = 0.024 + 0.016 * stage;
      const topR = 0.010 + 0.008 * stage;
      const leanX = (rand() - 0.5) * 0.08 * stage;
      const leanZ = (rand() - 0.5) * 0.08 * stage;
      const stalkGeo = new THREE.CylinderGeometry(topR, baseR, totalH, 10, 8);
      stalkGeo.translate(0, totalH * 0.5, 0);
      const sp = stalkGeo.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        const y = sp.getY(i) / totalH;
        sp.setX(i, sp.getX(i) + leanX * y * y);
        sp.setZ(i, sp.getZ(i) + leanZ * y * y);
      }
      stalkGeo.computeVertexNormals();
      const stalk = new THREE.Mesh(stalkGeo, stalkMat);
      stalk.castShadow = true;
      stalk.receiveShadow = true;
      grp.add(stalk);

      // Visible swollen nodes
      const numNodes = Math.max(4, Math.floor(4 + stage * 6));
      for (let i = 1; i <= numNodes; i++) {
        const t = i / (numNodes + 0.6);
        const ny = t * totalH;
        const nr = baseR * (1 - t) + topR * t;
        const node = new THREE.Mesh(new THREE.TorusGeometry(nr * 1.05, nr * 0.22, 6, 12), nodeMat);
        node.rotation.x = Math.PI * 0.5;
        node.position.set(leanX * t * t, ny, leanZ * t * t);
        grp.add(node);
      }

      // Brace roots at soil level
      const braceCount = Math.floor(4 + stage * 4);
      for (let b = 0; b < braceCount; b++) {
        const ang = (b / braceCount) * Math.PI * 2 + rand() * 0.3;
        const bh = 0.09 + stage * 0.07;
        const br = 0.09 + stage * 0.06;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ang) * baseR * 0.85, bh, Math.sin(ang) * baseR * 0.85),
          new THREE.Vector3(Math.cos(ang) * (br * 0.65), bh * 0.55, Math.sin(ang) * (br * 0.65)),
          new THREE.Vector3(Math.cos(ang) * br, -0.02, Math.sin(ang) * br)
        ]);
        const brace = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.0065, 5, false), nodeMat);
        grp.add(brace);
      }

      // Long arching ribbon leaves alternating along nodes
      const leafCount = Math.floor(5 + stage * 7);
      for (let l = 0; l < leafCount; l++) {
        const t = 0.16 + (l / leafCount) * 0.72;
        const ly = t * totalH;
        const lLen = (0.36 + 0.42 * stage) * (0.72 + 0.36 * Math.sin(t * Math.PI));
        const lWid = (0.065 + 0.042 * stage) * (0.78 + 0.25 * Math.sin(t * Math.PI));
        const leaf = createArchedCornLeaf(THREE, lLen, lWid, 0.32 + rand() * 0.18, (rand() - 0.5) * 0.28, leafMat);
        leaf.position.set(leanX * t * t, ly, leanZ * t * t);
        leaf.rotation.y = l * Math.PI * 0.92 + (rand() - 0.5) * 0.4;
        grp.add(leaf);
      }

      // Angled ears/cobs in leaf axils (when stage >= 0.55)
      if (stage >= 0.55) {
        const earCount = peeledHarvest ? 2 : (depleted ? 1 : 2);
        for (let e = 0; e < earCount; e++) {
          const et = 0.46 + e * 0.15;
          const ey = et * totalH;
          const ang = e * 2.3 + rand() * 0.8;
          const ear = createCornEar(THREE, peeledHarvest && e === 0, huskMat, kernelMat, silkMat);
          ear.position.set(leanX * et * et + Math.cos(ang) * baseR, ey, leanZ * et * et + Math.sin(ang) * baseR);
          ear.rotation.y = ang;
          ear.rotation.z = -0.38 - rand() * 0.12;
          ear.scale.setScalar(0.85 + 0.22 * stage);
          grp.add(ear);
        }
      }

      // Feathery branching tassel at the crown (when stage >= 0.65)
      if (stage >= 0.65) {
        const tassel = new THREE.Group();
        tassel.position.set(leanX, totalH - 0.02, leanZ);
        const mainSpike = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.008, 0.26 * stage, 6), tasselMat);
        mainSpike.position.y = 0.13 * stage;
        tassel.add(mainSpike);
        for (let tb = 0; tb < 7; tb++) {
          const tang = (tb / 7) * Math.PI * 2 + rand() * 0.3;
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.02 + tb * 0.016, 0),
            new THREE.Vector3(Math.cos(tang) * 0.06, 0.12 + tb * 0.018, Math.sin(tang) * 0.06),
            new THREE.Vector3(Math.cos(tang) * 0.12, 0.09 + tb * 0.015, Math.sin(tang) * 0.12)
          ]);
          const branch = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.0038, 4, false), tasselMat);
          tassel.add(branch);
        }
        grp.add(tassel);
      }

      grp.userData.height = totalH;
      grp.userData.stalkTop = new THREE.Vector3(leanX, totalH, leanZ);
      return grp;
    },
    createCornEar: createCornEar,
    makeCornKernelTexture: makeCornKernelTexture
  };
})(window);
