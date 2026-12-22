(function (global) {
  'use strict';

  function makeRand(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeMoistSoilTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3c2a1d';
    ctx.fillRect(0, 0, 512, 512);
    const rand = makeRand(331);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 1 + rand() * 4.5;
      const shade = Math.floor(rand() * 35);
      ctx.fillStyle = 'rgba(' + (42 + shade) + ',' + (28 + Math.floor(shade * 0.7)) + ',' + (18 + Math.floor(shade * 0.5)) + ',0.65)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Faint organic straw mulch slivers
    for (let i = 0; i < 90; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const ang = rand() * Math.PI;
      ctx.strokeStyle = 'rgba(155, 128, 72, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * 16, y + Math.sin(ang) * 16);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeCrackedClayTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#a4835c';
    ctx.fillRect(0, 0, 512, 512);
    const rand = makeRand(617);
    for (let i = 0; i < 1200; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const shade = Math.floor(rand() * 28);
      ctx.fillStyle = 'rgba(' + (145 + shade) + ',' + (116 + shade) + ',' + (82 + Math.floor(shade * 0.7)) + ',0.5)';
      ctx.fillRect(x, y, 2 + rand() * 5, 2 + rand() * 5);
    }
    // Deep desiccation cracks
    ctx.strokeStyle = '#4e3924';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 36; i++) {
      let cx = rand() * 512;
      let cy = rand() * 512;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (rand() - 0.5) * 65;
        cy += (rand() - 0.5) * 65;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  global.ASSET_SOIL_AND_PESTS = {
    ASSET_META: {
      id: 'soil_and_pests',
      label: 'Soil Mounds, Weeds, Pests & Nitrogen Particles',
      category: 'environment'
    },
    buildMoistMound: function (THREE, radius, height) {
      radius = radius || 1.48;
      height = height || 0.30;
      const grp = new THREE.Group();
      const soilTex = makeMoistSoilTexture(THREE);
      const soilMat = new THREE.MeshStandardMaterial({
        map: soilTex,
        roughness: 0.72, // Subtle damp sheen under squash canopy
        metalness: 0.04
      });
      const geo = new THREE.SphereGeometry(radius, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
      geo.scale(1, height / radius, 1);
      const mound = new THREE.Mesh(geo, soilMat);
      mound.receiveShadow = true;
      mound.castShadow = true;
      grp.add(mound);

      // Soil clumps and small pebbles around rim
      const rand = makeRand(902);
      const clumpMat = new THREE.MeshStandardMaterial({ color: 0x3a281a, roughness: 0.88 });
      const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x7c7469, roughness: 0.82 });
      for (let i = 0; i < 24; i++) {
        const a = rand() * Math.PI * 2;
        const r = radius * (0.4 + rand() * 0.52);
        const y = Math.cos(Math.min(1, r / radius) * Math.PI * 0.48) * height;
        const isPeb = i % 4 === 0;
        const m = new THREE.Mesh(
          new THREE.DodecahedronGeometry(isPeb ? 0.032 : 0.045, 0),
          isPeb ? pebbleMat : clumpMat
        );
        m.position.set(Math.cos(a) * r, Math.max(0.01, y - 0.01), Math.sin(a) * r);
        m.scale.set(1.2, 0.55, 0.9);
        m.rotation.set(rand(), rand(), rand());
        grp.add(m);
      }
      return grp;
    },
    buildDepletedPlot: function (THREE, radius, withWeeds) {
      radius = radius || 0.88;
      const grp = new THREE.Group();
      const clayTex = makeCrackedClayTexture(THREE);
      const clayMat = new THREE.MeshStandardMaterial({ map: clayTex, roughness: 0.96 });
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, 0.14, 24), clayMat);
      patch.position.y = 0.07;
      patch.receiveShadow = true;
      grp.add(patch);

      if (withWeeds) {
        const rand = makeRand(441);
        const weedMat = new THREE.MeshStandardMaterial({ color: 0x8b7e3e, roughness: 0.9, side: THREE.DoubleSide });
        for (let i = 0; i < 16; i++) {
          const a = rand() * Math.PI * 2;
          const r = 0.22 + rand() * (radius * 0.65);
          const tuft = new THREE.Group();
          tuft.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
          for (let b = 0; b < 4; b++) {
            const blade = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.18 + rand() * 0.12, 4), weedMat);
            blade.position.y = 0.08;
            blade.rotation.z = (rand() - 0.5) * 0.9;
            blade.rotation.x = (rand() - 0.5) * 0.9;
            tuft.add(blade);
          }
          grp.add(tuft);
        }
      }
      return grp;
    },
    buildPestSwarm: function (THREE, count) {
      count = count || 8;
      const grp = new THREE.Group();
      const shellMat = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.35, metalness: 0.25 });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1c, roughness: 0.45 });
      const beetles = [];
      for (let i = 0; i < count; i++) {
        const b = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), shellMat);
        body.scale.set(0.85, 0.65, 1.3);
        b.add(body);
        const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), wingMat);
        wingL.scale.set(0.6, 0.3, 1.1);
        wingL.position.set(-0.014, 0.01, -0.004);
        b.add(wingL);
        const wingR = wingL.clone();
        wingR.position.x = 0.014;
        b.add(wingR);
        b.userData = {
          phase: i * 1.17,
          angle: (i / count) * Math.PI * 2,
          radius: 1.05 + (i % 3) * 0.18,
          height: 0.28 + (i % 2) * 0.16
        };
        grp.add(b);
        beetles.push(b);
      }
      grp.userData.beetles = beetles;
      return grp;
    },
    buildNitrogenParticles: function (THREE, count) {
      count = count || 36;
      const positions = new Float32Array(count * 3);
      const phases = [];
      const rand = makeRand(808);
      for (let i = 0; i < count; i++) {
        phases.push({
          t: rand(),
          angle: rand() * Math.PI * 2,
          speed: 0.22 + rand() * 0.28,
          rad: 0.08 + rand() * 0.34
        });
        positions[i * 3] = 0;
        positions[i * 3 + 1] = -0.5;
        positions[i * 3 + 2] = 0;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0x3ef2ff,
        size: 0.055,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const pts = new THREE.Points(geo, mat);
      pts.userData.phases = phases;
      return pts;
    }
  };
})(window);
