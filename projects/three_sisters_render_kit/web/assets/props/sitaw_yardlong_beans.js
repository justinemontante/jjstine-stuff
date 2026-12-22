(function (global) {
  'use strict';

  function makeRand(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeBeanLeafTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 130, 12, 128, 128, 130);
    g.addColorStop(0, '#53a33f');
    g.addColorStop(0.65, '#3b822d');
    g.addColorStop(1, '#265c1d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Midrib and lateral veins
    ctx.strokeStyle = 'rgba(182, 224, 132, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(128, 252);
    ctx.lineTo(128, 14);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const y = 215 - i * 32;
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(80, y - 14, 24, y - 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(176, y - 14, 232, y - 40);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function createLeafletGeo(THREE, scale, asymmetric) {
    const shape = new THREE.Shape();
    const w = 0.068 * scale;
    const h = 0.115 * scale;
    shape.moveTo(0, 0);
    shape.bezierCurveTo(-w * (asymmetric ? 1.15 : 0.95), h * 0.18, -w * 0.85, h * 0.68, 0, h);
    shape.bezierCurveTo(w * (asymmetric ? 0.65 : 0.85), h * 0.68, w * (asymmetric ? 0.78 : 0.95), h * 0.18, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 8);
    // Gentle arch along length
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const x = p.getX(i);
      const t = y / h;
      p.setZ(i, -Math.sin(t * Math.PI) * 0.015 * scale + Math.abs(x) * 0.12);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function createTrifoliateLeaf(THREE, mat, stemMat, scale) {
    const grp = new THREE.Group();
    const petiole = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.055 * scale, 5), stemMat);
    petiole.rotation.x = Math.PI * 0.5;
    petiole.position.z = 0.028 * scale;
    grp.add(petiole);

    const term = new THREE.Mesh(createLeafletGeo(THREE, scale, false), mat);
    term.position.set(0, 0, 0.055 * scale);
    term.rotation.x = Math.PI * 0.5 + 0.18;
    term.castShadow = true;
    grp.add(term);

    const left = new THREE.Mesh(createLeafletGeo(THREE, scale * 0.86, true), mat);
    left.position.set(-0.012 * scale, 0.002, 0.044 * scale);
    left.rotation.set(Math.PI * 0.5 + 0.24, 0, 1.05);
    left.castShadow = true;
    grp.add(left);

    const right = new THREE.Mesh(createLeafletGeo(THREE, scale * 0.86, true), mat);
    right.scale.x = -1;
    right.position.set(0.012 * scale, 0.002, 0.044 * scale);
    right.rotation.set(Math.PI * 0.5 + 0.24, 0, -1.05);
    right.castShadow = true;
    grp.add(right);

    return grp;
  }

  function createPeaBlossom(THREE, petalMat, wingMat) {
    const fl = new THREE.Group();
    // Banner petal (pale violet/lavender)
    const banner = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), petalMat);
    banner.position.set(0, 0.012, 0);
    banner.scale.set(1.15, 0.9, 1);
    fl.add(banner);
    // Two cream wings/keel
    const keel = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), wingMat);
    keel.scale.set(0.85, 0.65, 1.3);
    keel.position.set(0, -0.002, 0.01);
    fl.add(keel);
    return fl;
  }

  function createHangingPod(THREE, len, mat, rand) {
    const bend = (rand() - 0.5) * 0.06;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(bend * 0.5, -len * 0.35, 0.015),
      new THREE.Vector3(bend, -len * 0.72, -0.008),
      new THREE.Vector3(bend * 0.6 + (rand() - 0.5) * 0.02, -len, 0.01)
    ]);
    const pod = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0068, 6, false), mat);
    pod.castShadow = true;
    return pod;
  }

  global.ASSET_SITAW_BEANS = {
    ASSET_META: {
      id: 'sitaw_yardlong_beans',
      label: 'Sitaw (Yardlong String Beans)',
      category: 'crop'
    },
    buildAsset: function (THREE, opts) {
      opts = opts || {};
      const climbHeight = opts.climbHeight || 1.65;
      const climbRadius = opts.climbRadius || 0.055;
      const floppy = !!opts.floppy; // For failing mono-crop comparison in Scene 4
      const withPods = opts.withPods !== false;
      const seed = opts.seed || 2291;
      const rand = makeRand(seed);

      const grp = new THREE.Group();
      const leafTex = makeBeanLeafTexture(THREE);
      const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b7629, roughness: 0.76 });
      const leafMat = new THREE.MeshStandardMaterial({
        map: leafTex,
        roughness: 0.58,
        side: THREE.DoubleSide
      });
      const podMat = new THREE.MeshStandardMaterial({ color: 0x4b9935, roughness: 0.45 });
      const petalMat = new THREE.MeshStandardMaterial({ color: 0xb998e3, roughness: 0.52, side: THREE.DoubleSide });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd6, roughness: 0.55 });

      const pts = [];
      const steps = 28;
      if (floppy) {
        // Sprawling unsupported tangle for Scene 4 mono-crop
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const ang = t * Math.PI * 2.5 + seed * 0.1;
          const r = 0.06 + t * 0.42;
          const y = 0.04 + Math.sin(t * Math.PI) * 0.22 + Math.sin(t * Math.PI * 5) * 0.05;
          pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
        }
      } else {
        // Coiled spiraling vine up the corn stalk
        const turns = 3.2;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const ang = t * Math.PI * 2 * turns;
          const r = climbRadius + 0.012 * Math.sin(t * Math.PI * 6);
          const y = 0.02 + t * climbHeight;
          pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
        }
      }

      const vineCurve = new THREE.CatmullRomCurve3(pts);
      const vineMesh = new THREE.Mesh(new THREE.TubeGeometry(vineCurve, 56, 0.009, 6, false), vineMat);
      vineMesh.castShadow = true;
      grp.add(vineMesh);

      // Trifoliate leaves, curling tendrils, violet/cream flowers, and paired long hanging pods
      const nodeCount = floppy ? 7 : 12;
      for (let i = 1; i < nodeCount; i++) {
        const t = i / nodeCount;
        const p = vineCurve.getPointAt(t);
        const outDir = new THREE.Vector3(p.x, 0, p.z).normalize();
        const outAng = Math.atan2(outDir.x, outDir.z);

        const lf = createTrifoliateLeaf(THREE, leafMat, vineMat, 0.92 + rand() * 0.32);
        lf.position.copy(p);
        lf.rotation.y = outAng + (rand() - 0.5) * 0.7;
        grp.add(lf);

        // Curling green tendril gripping the stalk
        if (!floppy && i % 2 === 0) {
          const tendrilPts = [];
          for (let k = 0; k <= 8; k++) {
            const kt = k / 8;
            const ka = outAng + kt * Math.PI * 2.2;
            const kr = climbRadius * (0.85 + 0.25 * (1 - kt));
            tendrilPts.push(new THREE.Vector3(Math.sin(ka) * kr, p.y + 0.03 * kt, Math.cos(ka) * kr));
          }
          const tMesh = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tendrilPts), 14, 0.0026, 4, false),
            vineMat
          );
          grp.add(tMesh);
        }

        // Pale violet/cream pea blossoms
        if (t > 0.28 && i % 3 === 0) {
          const blossom = createPeaBlossom(THREE, petalMat, wingMat);
          blossom.position.copy(p).addScaledVector(outDir, 0.065);
          blossom.rotation.y = outAng;
          grp.add(blossom);
        }

        // Paired slender hanging yardlong pods (40cm - 58cm visual scale)
        if (withPods && !floppy && t > 0.30 && i % 2 === 1) {
          for (let pr = 0; pr < 2; pr++) {
            const podLen = 0.42 + rand() * 0.16;
            const pod = createHangingPod(THREE, podLen, podMat, rand);
            pod.position.copy(p).addScaledVector(outDir, 0.055 + pr * 0.025);
            pod.position.x += (pr - 0.5) * 0.03;
            grp.add(pod);
          }
        }
      }

      return grp;
    },
    buildRoots: function (THREE, opts) {
      opts = opts || {};
      const seed = opts.seed || 7711;
      const rand = makeRand(seed);
      const grp = new THREE.Group();

      const rootMat = new THREE.MeshStandardMaterial({ color: 0xc29e6c, roughness: 0.85 });
      const noduleMat = new THREE.MeshStandardMaterial({
        color: 0xe6a59e, // Distinct pale pink/tan nitrogen-fixing nodules
        roughness: 0.48,
        emissive: 0x3b1a16,
        emissiveIntensity: 0.18
      });

      // Taproot going downward into soil cutaway
      const tapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.03, -0.22, 0.01),
        new THREE.Vector3(-0.02, -0.48, -0.02),
        new THREE.Vector3(0.04, -0.78, 0.01)
      ]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(tapCurve, 18, 0.016, 7, false), rootMat));

      const nodulePositions = [];
      for (let i = 0; i < 8; i++) {
        const t = 0.12 + (i / 8) * 0.72;
        const origin = tapCurve.getPointAt(t);
        const side = (i % 2 === 0 ? 1 : -1) * (0.14 + rand() * 0.16);
        const zOff = (rand() - 0.5) * 0.14;
        const latCurve = new THREE.CatmullRomCurve3([
          origin,
          new THREE.Vector3(origin.x + side * 0.5, origin.y - 0.06, origin.z + zOff * 0.5),
          new THREE.Vector3(origin.x + side, origin.y - 0.16 - rand() * 0.08, origin.z + zOff)
        ]);
        grp.add(new THREE.Mesh(new THREE.TubeGeometry(latCurve, 10, 0.007, 5, false), rootMat));

        // 2-3 pale pink/tan nitrogen-fixing nodules per lateral root
        for (let n = 0; n < 3; n++) {
          const nt = 0.25 + n * 0.30;
          const np = latCurve.getPointAt(nt);
          const nod = new THREE.Mesh(new THREE.SphereGeometry(0.017 + rand() * 0.008, 10, 8), noduleMat);
          nod.position.copy(np);
          nod.scale.set(1.2, 0.9, 1.0);
          grp.add(nod);
          nodulePositions.push(np.clone());
        }
      }
      grp.userData.nodulePositions = nodulePositions;
      return grp;
    }
  };
})(window);
