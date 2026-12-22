(function (global) {
  'use strict';

  function makeRand(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeSquashLeafTexture(THREE, dry) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = dry ? '#7f7841' : '#2d6e2c';
    ctx.fillRect(0, 0, 256, 256);

    // Mottled silver-green Cucurbita moschata markings along vein junctions
    if (!dry) {
      const mottle = [
        [128, 152, 26], [90, 128, 22], [166, 128, 22],
        [72, 92, 18], [184, 92, 18], [128, 96, 24], [128, 60, 16]
      ];
      mottle.forEach(function (m) {
        const g = ctx.createRadialGradient(m[0], m[1], 2, m[0], m[1], m[2]);
        g.addColorStop(0, 'rgba(205, 224, 198, 0.58)');
        g.addColorStop(1, 'rgba(205, 224, 198, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m[0], m[1], m[2], 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Palmate radiating main veins
    ctx.strokeStyle = dry ? 'rgba(185,172,110,0.6)' : 'rgba(176, 212, 156, 0.72)';
    ctx.lineWidth = 3.2;
    const angles = [-1.2, -0.6, 0, 0.6, 1.2];
    angles.forEach(function (a) {
      ctx.beginPath();
      ctx.moveTo(128, 224);
      ctx.lineTo(128 + Math.sin(a) * 115, 224 - Math.cos(a) * 175);
      ctx.stroke();
    });

    return new THREE.CanvasTexture(c);
  }

  function makeKalabasaFruitTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#3e5428');
    bg.addColorStop(0.5, '#4b662e');
    bg.addColorStop(1, '#31421e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Warm orange-ochre ripening patches (Philippine kalabasa)
    const rand = makeRand(919);
    for (let i = 0; i < 18; i++) {
      const px = rand() * 512;
      const py = 36 + rand() * 184;
      const pr = 28 + rand() * 52;
      const g = ctx.createRadialGradient(px, py, 4, px, py, pr);
      g.addColorStop(0, 'rgba(218, 134, 42, 0.72)');
      g.addColorStop(0.6, 'rgba(186, 122, 46, 0.35)');
      g.addColorStop(1, 'rgba(186, 122, 46, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pale speckles & vertical rib crease shading
    for (let x = 0; x < 512; x += 42.66) {
      ctx.fillStyle = 'rgba(20, 28, 12, 0.25)';
      ctx.fillRect(x, 0, 5, 256);
    }
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = 'rgba(232, 218, 170, 0.32)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 256, 1.2 + rand() * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function createPalmateSquashLeaf(THREE, scale, leafMat, hairMat) {
    const grp = new THREE.Group();
    const shape = new THREE.Shape();
    // Broad 5-lobed Cucurbita moschata silhouette
    shape.moveTo(0, -0.05 * scale);
    shape.bezierCurveTo(-0.08 * scale, -0.09 * scale, -0.18 * scale, -0.02 * scale, -0.19 * scale, 0.08 * scale);
    shape.bezierCurveTo(-0.14 * scale, 0.11 * scale, -0.15 * scale, 0.18 * scale, -0.10 * scale, 0.24 * scale);
    shape.bezierCurveTo(-0.05 * scale, 0.22 * scale, -0.04 * scale, 0.28 * scale, 0, 0.31 * scale);
    shape.bezierCurveTo(0.04 * scale, 0.28 * scale, 0.05 * scale, 0.22 * scale, 0.10 * scale, 0.24 * scale);
    shape.bezierCurveTo(0.15 * scale, 0.18 * scale, 0.14 * scale, 0.11 * scale, 0.19 * scale, 0.08 * scale);
    shape.bezierCurveTo(0.18 * scale, -0.02 * scale, 0.08 * scale, -0.09 * scale, 0, -0.05 * scale);

    const geo = new THREE.ShapeGeometry(shape, 10);
    // Normalize UVs roughly to 0..1
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, x / (0.4 * scale) + 0.5, (y + 0.09 * scale) / (0.42 * scale));
      // Natural slightly cupped organic contour
      const r = Math.sqrt(x * x + y * y) / (0.28 * scale);
      pos.setZ(i, 0.022 * scale * Math.sin(r * Math.PI));
    }
    geo.computeVertexNormals();
    const blade = new THREE.Mesh(geo, leafMat);
    blade.rotation.x = -Math.PI * 0.5;
    blade.castShadow = true;
    blade.receiveShadow = true;
    grp.add(blade);

    // Visible fine prickly trichomes/hairs along leaf rim to deter pests
    const hairGeo = new THREE.ConeGeometry(0.004 * scale, 0.028 * scale, 4);
    for (let h = 0; h < 12; h++) {
      const ang = (h / 12) * Math.PI * 1.8 - Math.PI * 0.9;
      const hx = Math.sin(ang) * 0.15 * scale;
      const hz = -(0.11 * scale + Math.cos(ang) * 0.11 * scale);
      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.position.set(hx, 0.012 * scale, hz);
      hair.rotation.z = -Math.sin(ang) * 0.9;
      hair.rotation.x = -Math.cos(ang) * 0.9;
      grp.add(hair);
    }

    return grp;
  }

  function createTrumpetBlossom(THREE, petalMat, centerMat) {
    const fl = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.018, 0.085, 10, 1, true),
      petalMat
    );
    cup.position.y = 0.042;
    fl.add(cup);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.055, 6), petalMat);
      lobe.position.set(Math.sin(a) * 0.068, 0.085, Math.cos(a) * 0.068);
      lobe.rotation.z = -Math.sin(a) * 1.05;
      lobe.rotation.x = Math.cos(a) * 1.05;
      fl.add(lobe);
    }
    const stamen = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.048, 8), centerMat);
    stamen.position.y = 0.032;
    fl.add(stamen);
    return fl;
  }

  function createRibbedKalabasa(THREE, radius, fruitMat, peduncleMat) {
    const grp = new THREE.Group();
    const segU = 36;
    const segV = 18;
    const geo = new THREE.SphereGeometry(radius, segU, segV);
    const p = geo.attributes.position;
    const ribs = 11;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const ang = Math.atan2(z, x);
      const horizR = Math.sqrt(x * x + z * z) / radius;
      const ribMod = 1.0 + 0.11 * Math.cos(ang * ribs) * Math.pow(horizR, 0.7);
      // Oblate squat squash shape with indented top & bottom
      const yNorm = y / radius;
      const indent = (1 - horizR * horizR) * 0.18 * (yNorm > 0 ? 1 : 0.7);
      p.setXYZ(i, x * ribMod, (y * 0.62) - indent * radius * (yNorm > 0 ? 1 : -1), z * ribMod);
    }
    geo.computeVertexNormals();
    const fruit = new THREE.Mesh(geo, fruitMat);
    fruit.position.y = radius * 0.56;
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    grp.add(fruit);

    // Thick woody curved peduncle stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, radius * 0.96, 0),
      new THREE.Vector3(0.02, radius * 1.18, 0.01),
      new THREE.Vector3(0.06, radius * 1.24, 0.03)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, radius * 0.12, 6, false), peduncleMat);
    stem.castShadow = true;
    grp.add(stem);

    return grp;
  }

  global.ASSET_KALABASA_SQUASH = {
    ASSET_META: {
      id: 'kalabasa_squash',
      label: 'Kalabasa (Philippine Squash)',
      category: 'crop'
    },
    buildAsset: function (THREE, opts) {
      opts = opts || {};
      const dry = !!opts.dry;
      const withFruit = opts.withFruit !== false;
      const radius = opts.spreadRadius || 1.05;
      const seed = opts.seed || 5153;
      const rand = makeRand(seed);

      const grp = new THREE.Group();
      const leafTex = makeSquashLeafTexture(THREE, dry);
      const fruitTex = makeKalabasaFruitTexture(THREE);

      const vineMat = new THREE.MeshStandardMaterial({ color: dry ? 0x7c7242 : 0x457d2f, roughness: 0.8 });
      const leafMat = new THREE.MeshStandardMaterial({
        map: leafTex,
        roughness: 0.64,
        side: THREE.DoubleSide
      });
      const hairMat = new THREE.MeshStandardMaterial({ color: dry ? 0xbcae72 : 0xcfe0b6, roughness: 0.9 });
      const petalMat = new THREE.MeshStandardMaterial({
        color: 0xffb61c,
        roughness: 0.45,
        side: THREE.DoubleSide
      });
      const centerMat = new THREE.MeshStandardMaterial({ color: 0xe87b12, roughness: 0.6 });
      const fruitMat = new THREE.MeshStandardMaterial({ map: fruitTex, roughness: 0.56 });
      const peduncleMat = new THREE.MeshStandardMaterial({ color: 0x6b5a34, roughness: 0.92 });

      const runners = dry ? 2 : 3;
      const leafPositions = [];

      for (let r = 0; r < runners; r++) {
        const baseAng = (r / runners) * Math.PI * 2 + rand() * 0.4;
        const pts = [];
        const steps = 10;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const a = baseAng + Math.sin(t * Math.PI * 1.4) * 0.42;
          const d = 0.25 + t * radius;
          const y = 0.045 + Math.sin(t * Math.PI * 3) * 0.018;
          pts.push(new THREE.Vector3(Math.sin(a) * d, y, Math.cos(a) * d));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.020, 6, false), vineMat);
        vine.castShadow = true;
        grp.add(vine);

        // Broad prickly palmate leaves arching over mound edge
        const lCount = dry ? 3 : 6;
        for (let l = 1; l <= lCount; l++) {
          const t = l / (lCount + 0.3);
          const p = curve.getPointAt(t);
          const petioleH = dry ? 0.08 : (0.16 + rand() * 0.14);
          const petiole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, petioleH, 6), vineMat);
          petiole.position.set(p.x, p.y + petioleH * 0.5, p.z);
          petiole.castShadow = true;
          grp.add(petiole);

          const lf = createPalmateSquashLeaf(THREE, dry ? 0.72 : (1.1 + rand() * 0.35), leafMat, hairMat);
          lf.position.set(p.x, p.y + petioleH, p.z);
          lf.rotation.y = baseAng + (l % 2 === 0 ? 0.65 : -0.65) + (rand() - 0.5) * 0.3;
          lf.rotation.x = dry ? 0.38 : 0.08 + rand() * 0.16;
          grp.add(lf);
          leafPositions.push(lf.position.clone());
        }

        // Trumpet-shaped yellow-orange blossoms
        if (!dry && r < 2) {
          const bp = curve.getPointAt(0.55 + rand() * 0.2);
          const fl = createTrumpetBlossom(THREE, petalMat, centerMat);
          fl.position.set(bp.x, bp.y + 0.11, bp.z);
          fl.rotation.x = 0.22;
          fl.rotation.z = (rand() - 0.5) * 0.35;
          grp.add(fl);
        }
      }

      // Mature deeply ribbed oblate kalabasa fruits resting on mound rim
      if (withFruit && !dry) {
        const fruitSpots = [
          { x: -0.58, z: 0.72, r: 0.22 },
          { x: 0.66, z: 0.56, r: 0.19 }
        ];
        fruitSpots.forEach(function (fs) {
          const f = createRibbedKalabasa(THREE, fs.r, fruitMat, peduncleMat);
          f.position.set(fs.x, 0.02, fs.z);
          f.rotation.y = rand() * Math.PI * 2;
          grp.add(f);
        });
      }

      grp.userData.leafPositions = leafPositions;
      return grp;
    },
    createRibbedKalabasa: createRibbedKalabasa,
    makeKalabasaFruitTexture: makeKalabasaFruitTexture
  };
})(window);
