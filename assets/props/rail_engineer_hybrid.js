export const ASSET_META = {
  id: 'rail_engineer_hybrid',
  label: 'Railway Engineer (2.5D Hybrid Rig)',
  category: 'characters'
};

function createToonGradient(THREE) {
  const colors = new Uint8Array([
    145, 145, 155, 255,
    210, 210, 215, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

// Tapered rounded-rectangle prism with outward-facing normals and clean wrap UVs (u=0.5 is front +Z)
function createBoxyTorsoGeometry(THREE, topW, topD, botW, botD, height, radialSegs = 44, heightSegs = 8) {
  const geo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const getRoundedRectPoint = (theta, halfW, halfD) => {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const n = 5.2;
    const denom = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), 1 / n);
    return {
      x: (c / denom) * halfW,
      z: (s / denom) * halfD
    };
  };

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const y = v * height;
    // Slight subtle curve at the very bottom hem
    const hemFlare = v < 0.12 ? (1 - v / 0.12) * -0.015 : 0;
    const hw = (botW + (topW - botW) * v) * 0.5 + hemFlare;
    const hd = (botD + (topD - botD) * v) * 0.5 + hemFlare;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      // u=0 -> back (-Z), u=0.25 -> right (+X), u=0.5 -> front (+Z), u=0.75 -> left (-X)
      const theta = (u - 0.5) * Math.PI * 2 + Math.PI / 2;
      const pt = getRoundedRectPoint(theta, hw, hd);
      positions.push(pt.x, y, pt.z);
      uvs.push(u, v);
    }
  }

  const row = radialSegs + 1;
  // Counter-clockwise when viewed from outside (+normal outward)
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = (iy + 1) * row + ix;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  // Top cap (+Y normal)
  const topCenterIdx = positions.length / 3;
  positions.push(0, height, 0);
  uvs.push(0.5, 0.99);
  const topRowStart = heightSegs * row;
  for (let ix = 0; ix < radialSegs; ix++) {
    indices.push(topCenterIdx, topRowStart + ix, topRowStart + ix + 1);
  }

  // Bottom cap (-Y normal)
  const botCenterIdx = positions.length / 3;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0.01);
  for (let ix = 0; ix < radialSegs; ix++) {
    indices.push(botCenterIdx, ix + 1, ix);
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildAsset(THREE) {
  const grp = new THREE.Group();
  grp.userData.noSpin = true;

  const gradientMap = createToonGradient(THREE);
  const inkColor = 0x14161d;
  const outlineMat = new THREE.MeshBasicMaterial({
    color: inkColor,
    side: THREE.BackSide
  });

  const addOutline = (mesh, sx = 1.055, sy = sx, sz = sx) => {
    const outline = new THREE.Mesh(mesh.geometry, outlineMat);
    outline.scale.set(sx, sy, sz);
    outline.castShadow = false;
    mesh.add(outline);
    return outline;
  };

  // --- 1. BOX-COAT + BLUE OVERALLS + GOLD NECKERCHIEF TEXTURE ---
  // Note: u=0.5 (x=256) is front (+Z). Canvas y=0 is TOP of torso (v=1), y=256 is BOTTOM (v=0).
  const torsoCanvas = document.createElement('canvas');
  torsoCanvas.width = 512;
  torsoCanvas.height = 256;
  const tCtx = torsoCanvas.getContext('2d');

  // Base: Dark navy engineer coat (back & sides)
  tCtx.fillStyle = '#253654';
  tCtx.fillRect(0, 0, 512, 256);

  // Subtle back pleat/seam
  tCtx.strokeStyle = '#18243a';
  tCtx.lineWidth = 3;
  tCtx.beginPath();
  tCtx.moveTo(8, 28);
  tCtx.lineTo(8, 256);
  tCtx.moveTo(504, 28);
  tCtx.lineTo(504, 256);
  tCtx.stroke();

  // Front opening: White/cream undershirt (x = 186..326)
  tCtx.fillStyle = '#f3efe6';
  tCtx.fillRect(186, 0, 140, 256);

  // Blue denim overalls bib & pants (center x = 204..308)
  tCtx.fillStyle = '#5c83b0';
  tCtx.fillRect(204, 52, 104, 204);

  // Overall shoulder straps
  tCtx.fillRect(206, 10, 22, 46);
  tCtx.fillRect(284, 10, 22, 46);

  // Chest pocket
  tCtx.fillStyle = '#486c96';
  tCtx.fillRect(232, 76, 48, 34);
  tCtx.strokeStyle = '#14161d';
  tCtx.lineWidth = 2.5;
  tCtx.strokeRect(232, 76, 48, 34);

  // Overall waist seam & center fly
  tCtx.beginPath();
  tCtx.moveTo(204, 136);
  tCtx.lineTo(308, 136);
  tCtx.moveTo(256, 136);
  tCtx.lineTo(256, 256);
  tCtx.stroke();

  // Overall ink border
  tCtx.strokeRect(204, 52, 104, 204);
  tCtx.strokeRect(206, 10, 22, 42);
  tCtx.strokeRect(284, 10, 22, 42);

  // Gold overall & coat buttons
  const drawButton = (bx, by, r = 7.5) => {
    tCtx.fillStyle = '#eab308';
    tCtx.beginPath();
    tCtx.arc(bx, by, r, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.strokeStyle = '#14161d';
    tCtx.lineWidth = 2.2;
    tCtx.stroke();
    tCtx.fillStyle = '#fef08a';
    tCtx.beginPath();
    tCtx.arc(bx - r * 0.28, by - r * 0.28, r * 0.28, 0, Math.PI * 2);
    tCtx.fill();
  };
  drawButton(217, 54, 7.5);
  drawButton(295, 54, 7.5);

  // Gold/mustard neckerchief & top collar trim wrapping shoulders
  tCtx.fillStyle = '#d69e36';
  tCtx.fillRect(0, 0, 512, 24);
  tCtx.beginPath();
  tCtx.moveTo(212, 22);
  tCtx.lineTo(256, 54);
  tCtx.lineTo(300, 22);
  tCtx.closePath();
  tCtx.fill();
  tCtx.strokeStyle = '#14161d';
  tCtx.lineWidth = 3;
  tCtx.beginPath();
  tCtx.moveTo(0, 24);
  tCtx.lineTo(212, 24);
  tCtx.lineTo(256, 54);
  tCtx.lineTo(300, 24);
  tCtx.lineTo(512, 24);
  tCtx.stroke();

  // Open coat lapel edges (on left & right front sides, visible in front & 3/4 side view)
  tCtx.fillStyle = '#253654';
  tCtx.fillRect(136, 24, 56, 232);
  tCtx.fillRect(320, 24, 56, 232);

  // Crisp lapel ink edges
  tCtx.strokeStyle = '#14161d';
  tCtx.lineWidth = 3;
  tCtx.beginPath();
  tCtx.moveTo(192, 24);
  tCtx.lineTo(192, 256);
  tCtx.moveTo(320, 24);
  tCtx.lineTo(320, 256);
  tCtx.stroke();

  // Gold buttons along the coat front lapel (seen clearly in side/3-4 view!)
  drawButton(176, 132, 6.5);
  drawButton(176, 182, 6.5);
  drawButton(336, 132, 6.5);
  drawButton(336, 182, 6.5);

  const torsoTex = new THREE.CanvasTexture(torsoCanvas);
  if ('colorSpace' in torsoTex) torsoTex.colorSpace = THREE.SRGBColorSpace;

  // --- 2. HEAD TEXTURE (Clean white cartoon head + cheek smudge + expressions) ---
  const headCanvas = document.createElement('canvas');
  headCanvas.width = 512;
  headCanvas.height = 256;
  const hCtx = headCanvas.getContext('2d');

  const drawHeadTexture = (blink = 0, expr = 'smug', talkPhase = 0) => {
    hCtx.clearRect(0, 0, 512, 256);

    hCtx.fillStyle = '#faf8f5';
    hCtx.fillRect(0, 0, 512, 256);

    const cx = 256;

    // Subtle grey oil/soot smudge on right cheek (viewer's right)
    hCtx.fillStyle = 'rgba(130, 138, 150, 0.55)';
    hCtx.beginPath();
    hCtx.ellipse(cx + 46, 150, 12, 6.5, -0.15, 0, Math.PI * 2);
    hCtx.fill();

    hCtx.strokeStyle = '#14161d';
    hCtx.lineCap = 'round';
    hCtx.lineJoin = 'round';

    if (blink > 0.5) {
      hCtx.lineWidth = 5.5;
      hCtx.beginPath();
      hCtx.moveTo(cx - 40, 120);
      hCtx.lineTo(cx - 16, 120);
      hCtx.moveTo(cx + 16, 120);
      hCtx.lineTo(cx + 40, 120);
      hCtx.stroke();
    } else if (expr === 'worried') {
      // Wide circular eyes with tiny dot pupils (matches side-view reference)
      hCtx.fillStyle = '#ffffff';
      hCtx.lineWidth = 4.5;
      [cx - 26, cx + 22].forEach((ex) => {
        hCtx.beginPath();
        hCtx.arc(ex, 118, 13.5, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.stroke();
        hCtx.fillStyle = '#14161d';
        hCtx.beginPath();
        hCtx.arc(ex, 118, 3.6, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.fillStyle = '#ffffff';
      });
    } else {
      // Half-lidded smug/cool eyes + flat brows (matches front-3/4 reference)
      hCtx.lineWidth = 5;
      hCtx.beginPath();
      hCtx.moveTo(cx - 38, 97);
      hCtx.lineTo(cx - 16, 97);
      hCtx.moveTo(cx + 12, 97);
      hCtx.lineTo(cx + 34, 97);
      hCtx.stroke();

      [cx - 27, cx + 23].forEach((ex) => {
        hCtx.fillStyle = '#14161d';
        hCtx.beginPath();
        hCtx.arc(ex, 116, 9, 0, Math.PI);
        hCtx.closePath();
        hCtx.fill();

        hCtx.lineWidth = 4.8;
        hCtx.beginPath();
        hCtx.moveTo(ex - 13, 115);
        hCtx.lineTo(ex + 13, 115);
        hCtx.stroke();
      });
    }

    // Mouth
    hCtx.strokeStyle = '#14161d';
    hCtx.lineWidth = 5.2;
    if (expr === 'talk') {
      const openH = 4 + Math.abs(Math.sin(talkPhase)) * 10;
      hCtx.fillStyle = '#7f1d1d';
      hCtx.beginPath();
      hCtx.ellipse(cx - 2, 154, 12, openH, 0, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.stroke();
    } else if (expr === 'worried') {
      hCtx.beginPath();
      hCtx.arc(cx - 2, 162, 11, Math.PI * 1.18, Math.PI * 1.82);
      hCtx.stroke();
    } else {
      hCtx.beginPath();
      hCtx.arc(cx - 2, 146, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      hCtx.stroke();
    }
  };

  drawHeadTexture(0, 'smug', 0);
  const headTex = new THREE.CanvasTexture(headCanvas);
  if ('colorSpace' in headTex) headTex.colorSpace = THREE.SRGBColorSpace;

  // --- 3. STRIPED ENGINEER CAP TEXTURE ---
  const hatCanvas = document.createElement('canvas');
  hatCanvas.width = 512;
  hatCanvas.height = 128;
  const hatCtx = hatCanvas.getContext('2d');
  const stripeCount = 44;
  const stripeW = 512 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    hatCtx.fillStyle = i % 2 === 0 ? '#f1f2f5' : '#2c3442';
    hatCtx.fillRect(i * stripeW, 0, stripeW + 0.5, 128);
  }
  const hatTex = new THREE.CanvasTexture(hatCanvas);
  if ('colorSpace' in hatTex) hatTex.colorSpace = THREE.SRGBColorSpace;

  // --- 4. RIG HIERARCHY ---
  const root = new THREE.Group();
  grp.add(root);

  // Boxy-tapered Torso
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.72;
  root.add(torsoPivot);

  const torsoGeo = createBoxyTorsoGeometry(THREE, 0.46, 0.29, 0.58, 0.35, 0.74, 44, 8);
  const torsoMat = new THREE.MeshToonMaterial({ map: torsoTex, gradientMap });
  const torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
  torsoMesh.castShadow = true;
  addOutline(torsoMesh, 1.055, 1.035, 1.07);
  torsoPivot.add(torsoMesh);

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.77;
  torsoPivot.add(headPivot);

  const headGeo = new THREE.SphereGeometry(0.295, 28, 22);
  headGeo.rotateY(-Math.PI / 2);
  const headMat = new THREE.MeshToonMaterial({ map: headTex, gradientMap });
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.position.y = 0.27;
  headMesh.castShadow = true;
  addOutline(headMesh, 1.05);
  headPivot.add(headMesh);

  // --- 5. ASYMMETRIC HAIR (Back cap + Contoured Right-Side Hair Lock) ---
  const hairGroup = new THREE.Group();
  hairGroup.position.y = 0.27;
  headPivot.add(hairGroup);

  const hairMat = new THREE.MeshToonMaterial({ color: 0x231b17, gradientMap });

  // Back/top hair cap tilted back so forehead stays clean and white
  const backHairGeo = new THREE.SphereGeometry(0.304, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const backHair = new THREE.Mesh(backHairGeo, hairMat);
  backHair.rotation.x = -0.46;
  backHair.position.y = 0.015;
  addOutline(backHair, 1.045);
  hairGroup.add(backHair);

  // Contoured side-bangs / hair lock hugging the right temple/cheek
  const sideLockPivot = new THREE.Group();
  sideLockPivot.position.set(0.175, 0.125, 0.145);
  hairGroup.add(sideLockPivot);

  const sideLockGeo = new THREE.CylinderGeometry(0.088, 0.082, 0.195, 12);
  const sideLock = new THREE.Mesh(sideLockGeo, hairMat);
  sideLock.scale.set(0.85, 1, 1.05);
  sideLock.position.set(0.01, -0.065, 0.0);
  sideLock.rotation.set(0.08, -0.15, -0.08);
  sideLock.castShadow = true;
  addOutline(sideLock, 1.09, 1.06, 1.09);
  sideLockPivot.add(sideLock);

  // --- 6. STRIPED ENGINEER CAP + DARK BAND + BRASS GOGGLES ---
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.405, 0.005);
  hatGroup.rotation.x = -0.06;
  headPivot.add(hatGroup);

  // Puffy pleated striped dome
  const hatDomeMat = new THREE.MeshToonMaterial({ map: hatTex, gradientMap });
  const hatDomeGeo = new THREE.SphereGeometry(0.315, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.54);
  const hatDome = new THREE.Mesh(hatDomeGeo, hatDomeMat);
  hatDome.scale.set(1.13, 0.62, 1.08);
  hatDome.position.y = 0.075;
  hatDome.castShadow = true;
  addOutline(hatDome, 1.05, 1.07, 1.05);
  hatGroup.add(hatDome);

  // Dark navy hat band clearly visible below the striped dome
  const bandMat = new THREE.MeshToonMaterial({ color: 0x1c222e, gradientMap });
  const bandGeo = new THREE.CylinderGeometry(0.326, 0.32, 0.095, 30);
  const hatBand = new THREE.Mesh(bandGeo, bandMat);
  hatBand.scale.set(1.12, 1, 1.08);
  hatBand.position.y = 0.032;
  addOutline(hatBand, 1.045);
  hatGroup.add(hatBand);

  // Thin white/silver stitched trim line at bottom of hat band
  const stitchGeo = new THREE.TorusGeometry(0.324, 0.006, 6, 32);
  const stitchMat = new THREE.MeshBasicMaterial({ color: 0xd1d5db });
  const stitch = new THREE.Mesh(stitchGeo, stitchMat);
  stitch.rotation.x = Math.PI / 2;
  stitch.scale.set(1.12, 1.08, 1);
  stitch.position.y = -0.004;
  hatGroup.add(stitch);

  // Curved dark grey visor/brim
  const brimMat = new THREE.MeshToonMaterial({ color: 0x4b525e, gradientMap });
  const brimGeo = new THREE.CylinderGeometry(0.33, 0.345, 0.024, 24, 1, false, -Math.PI * 0.45, Math.PI * 0.90);
  const brim = new THREE.Mesh(brimGeo, brimMat);
  brim.position.set(0, -0.008, 0.11);
  brim.rotation.x = 0.14;
  brim.scale.set(1.04, 1, 1.15);
  brim.castShadow = true;
  addOutline(brim, 1.05);
  hatGroup.add(brim);

  // Brass/Gold Goggles with olive-green lenses on front of hat band
  const brassMat = new THREE.MeshToonMaterial({ color: 0x7a6b33, gradientMap });
  const lensMat = new THREE.MeshToonMaterial({ color: 0x6b7c42, gradientMap });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xfefce8 });

  [-0.072, 0.072].forEach((gx) => {
    const goggle = new THREE.Group();
    goggle.position.set(gx, 0.048, 0.342);
    goggle.rotation.y = gx * 0.65;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.052, 0.04, 16), brassMat);
    rim.rotation.x = Math.PI / 2;
    addOutline(rim, 1.12);
    goggle.add(rim);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.044, 14), lensMat);
    lens.rotation.x = Math.PI / 2;
    goggle.add(lens);

    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), glintMat);
    glint.position.set(-0.012, 0.012, 0.024);
    goggle.add(glint);

    hatGroup.add(goggle);
  });

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.022, 0.028), brassMat);
  bridge.position.set(0, 0.048, 0.346);
  addOutline(bridge, 1.12);
  hatGroup.add(bridge);

  // --- 7. ARTICULATED STICK LIMBS + FLARED WORK GLOVES + WORK BOOTS ---
  const limbMat = new THREE.MeshToonMaterial({ color: 0x15171c, gradientMap });
  const gloveCuffMat = new THREE.MeshToonMaterial({ color: 0xb8823c, gradientMap });
  const gloveHandMat = new THREE.MeshToonMaterial({ color: 0xd49b4b, gradientMap });
  const bootMat = new THREE.MeshToonMaterial({ color: 0x9e7346, gradientMap });
  const soleMat = new THREE.MeshToonMaterial({ color: 0x453122, gradientMap });

  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    const upperLen = 0.27;
    const foreLen = 0.25;

    const upperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, upperLen, 10), limbMat);
    upperRod.position.y = -upperLen / 2;
    upperRod.castShadow = true;
    shoulder.add(upperRod);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen;
    shoulder.add(elbow);

    const foreRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, foreLen, 10), limbMat);
    foreRod.position.y = -foreLen / 2;
    foreRod.castShadow = true;
    elbow.add(foreRod);

    const gloveGrp = new THREE.Group();
    gloveGrp.position.y = -foreLen + 0.02;
    elbow.add(gloveGrp);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.052, 0.11, 14), gloveCuffMat);
    cuff.position.y = -0.02;
    cuff.castShadow = true;
    addOutline(cuff, 1.09);
    gloveGrp.add(cuff);

    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), gloveHandMat);
    mitten.scale.set(0.95, 1.15, 0.9);
    mitten.position.y = -0.105;
    mitten.castShadow = true;
    addOutline(mitten, 1.09);
    gloveGrp.add(mitten);

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), gloveHandMat);
    thumb.position.set(-side * 0.045, -0.085, 0.032);
    addOutline(thumb, 1.14);
    gloveGrp.add(thumb);

    return { shoulder, elbow, gloveGrp };
  };

  const leftArm = makeArm(-1);
  leftArm.shoulder.position.set(-0.25, 0.64, 0);
  torsoPivot.add(leftArm.shoulder);

  const rightArm = makeArm(1);
  rightArm.shoulder.position.set(0.25, 0.64, 0);
  torsoPivot.add(rightArm.shoulder);

  const makeLeg = () => {
    const hip = new THREE.Group();
    const thighLen = 0.36;
    const shinLen = 0.34;

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.030, thighLen, 10), limbMat);
    thigh.position.y = -thighLen / 2;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.028, shinLen, 10), limbMat);
    shin.position.y = -shinLen / 2;
    shin.castShadow = true;
    knee.add(shin);

    const bootGrp = new THREE.Group();
    bootGrp.position.y = -shinLen;
    knee.add(bootGrp);

    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.09, 12), bootMat);
    ankle.position.set(0, 0.02, -0.01);
    ankle.castShadow = true;
    addOutline(ankle, 1.10);
    bootGrp.add(ankle);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.195), bootMat);
    foot.position.set(0, -0.02, 0.048);
    foot.castShadow = true;
    addOutline(foot, 1.09);
    bootGrp.add(foot);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.022, 0.205), soleMat);
    sole.position.set(0, -0.056, 0.048);
    bootGrp.add(sole);

    return { hip, knee };
  };

  const legsGroup = new THREE.Group();
  root.add(legsGroup);

  const leftLeg = makeLeg();
  leftLeg.hip.position.set(-0.115, 0.75, 0);
  legsGroup.add(leftLeg.hip);

  const rightLeg = makeLeg();
  rightLeg.hip.position.set(0.115, 0.75, 0);
  legsGroup.add(rightLeg.hip);

  // --- 8. SMOOTH STAGGERED TURN & WALK STATE ---
  const state = {
    prevT: 0,
    targetYaw: 0,
    headYaw: 0,
    torsoYaw: 0,
    prevHeadYaw: 0,
    moveSpeed: 0,
    manualControl: false,
    walkPhase: 0,
    hairLagRoll: 0,
    hairLagPitch: 0,
    expr: 'smug',
    lastExpr: 'smug',
    lastBlink: false
  };

  grp.userData.setTargetYaw = (yaw) => { state.manualControl = true; state.targetYaw = yaw; };
  grp.userData.setMoveSpeed = (speed) => { state.manualControl = true; state.moveSpeed = speed; };
  grp.userData.setExpression = (expr) => { state.expr = expr; };
  grp.userData.setHatVisible = (visible) => { hatGroup.visible = visible; };

  const shortestAngleDiff = (from, to) => {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  };

  grp.userData.update = (t = 0) => {
    const dt = Math.min(Math.max(t - state.prevT, 0.001), 0.1);
    state.prevT = t;

    if (!state.manualControl) {
      const cycle = t % 11;
      if (cycle < 3.5) {
        state.targetYaw = -Math.PI * 0.36;
        state.moveSpeed = 1.0;
        state.expr = 'worried';
      } else if (cycle < 6.5) {
        state.targetYaw = 0.18;
        state.moveSpeed = 0;
        state.expr = 'smug';
      } else if (cycle < 9.5) {
        state.targetYaw = Math.PI * 0.38;
        state.moveSpeed = 1.0;
        state.expr = 'worried';
      } else {
        state.targetYaw = 0;
        state.moveSpeed = 0;
        state.expr = 'smug';
      }
    }

    const headEase = 1 - Math.exp(-11.5 * dt);
    const torsoEase = 1 - Math.exp(-6.5 * dt);

    state.headYaw += shortestAngleDiff(state.headYaw, state.targetYaw) * headEase;
    state.torsoYaw += shortestAngleDiff(state.torsoYaw, state.targetYaw) * torsoEase;

    const headAngVel = shortestAngleDiff(state.prevHeadYaw, state.headYaw) / dt;
    state.prevHeadYaw = state.headYaw;

    torsoPivot.rotation.y = state.torsoYaw;
    legsGroup.rotation.y = state.torsoYaw;
    headPivot.rotation.y = shortestAngleDiff(state.torsoYaw, state.headYaw);

    const speed = THREE.MathUtils.clamp(state.moveSpeed, 0, 1.6);
    const cycleRate = speed > 0.05 ? 7.6 * speed : 2.1;
    state.walkPhase += dt * cycleRate;

    if (speed > 0.05) {
      const swing = Math.sin(state.walkPhase) * 0.62 * Math.min(speed, 1.25);
      const bounce = Math.abs(Math.sin(state.walkPhase)) * 0.045 * speed;

      root.position.y = bounce;
      torsoPivot.rotation.x = 0.075 * speed;
      torsoPivot.rotation.z = Math.cos(state.walkPhase) * 0.038 * speed;

      leftLeg.hip.rotation.x = swing;
      rightLeg.hip.rotation.x = -swing;
      leftLeg.knee.rotation.x = Math.max(0, -swing * 0.65);
      rightLeg.knee.rotation.x = Math.max(0, swing * 0.65);

      leftArm.shoulder.rotation.x = -swing * 0.8;
      rightArm.shoulder.rotation.x = swing * 0.8;
      leftArm.shoulder.rotation.z = -0.14;
      rightArm.shoulder.rotation.z = 0.14;
      leftArm.elbow.rotation.z = 0.12;
      rightArm.elbow.rotation.z = -0.12;
      leftArm.elbow.rotation.x = -0.25;
      rightArm.elbow.rotation.x = -0.25;
    } else {
      const breathe = Math.sin(state.walkPhase) * 0.012;
      root.position.y = breathe;
      torsoPivot.rotation.x = THREE.MathUtils.lerp(torsoPivot.rotation.x, 0, 8 * dt);
      torsoPivot.rotation.z = THREE.MathUtils.lerp(torsoPivot.rotation.z, 0, 8 * dt);

      leftLeg.hip.rotation.x = THREE.MathUtils.lerp(leftLeg.hip.rotation.x, 0, 10 * dt);
      rightLeg.hip.rotation.x = THREE.MathUtils.lerp(rightLeg.hip.rotation.x, 0, 10 * dt);
      leftLeg.knee.rotation.x = THREE.MathUtils.lerp(leftLeg.knee.rotation.x, 0, 10 * dt);
      rightLeg.knee.rotation.x = THREE.MathUtils.lerp(rightLeg.knee.rotation.x, 0, 10 * dt);

      leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(leftArm.shoulder.rotation.x, 0.08, 9 * dt);
      rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(rightArm.shoulder.rotation.x, 0.08, 9 * dt);
      leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(leftArm.shoulder.rotation.z, -0.78, 9 * dt);
      rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(rightArm.shoulder.rotation.z, 0.78, 9 * dt);
      leftArm.elbow.rotation.z = THREE.MathUtils.lerp(leftArm.elbow.rotation.z, 1.32, 9 * dt);
      rightArm.elbow.rotation.z = THREE.MathUtils.lerp(rightArm.elbow.rotation.z, -1.32, 9 * dt);
      leftArm.elbow.rotation.x = THREE.MathUtils.lerp(leftArm.elbow.rotation.x, -0.22, 9 * dt);
      rightArm.elbow.rotation.x = THREE.MathUtils.lerp(rightArm.elbow.rotation.x, -0.22, 9 * dt);
    }

    const targetRoll = THREE.MathUtils.clamp(-headAngVel * 0.036, -0.20, 0.20);
    const targetPitch = -Math.cos(state.walkPhase) * (speed > 0.05 ? 0.075 : 0.02);
    const lagEase = 1 - Math.exp(-9.0 * dt);

    state.hairLagRoll += (targetRoll - state.hairLagRoll) * lagEase;
    state.hairLagPitch += (targetPitch - state.hairLagPitch) * lagEase;

    hairGroup.rotation.z = state.hairLagRoll;
    hairGroup.rotation.x = state.hairLagPitch;
    hatGroup.rotation.z = state.hairLagRoll * 0.55;
    hatGroup.rotation.x = state.hairLagPitch * 0.55;
    sideLockPivot.rotation.z = state.hairLagRoll * 1.4;
    sideLockPivot.rotation.x = state.hairLagPitch * 1.2;

    const isBlinking = (t % 3.6) > 3.45;
    if (isBlinking !== state.lastBlink || state.expr !== state.lastExpr || state.expr === 'talk') {
      state.lastBlink = isBlinking;
      state.lastExpr = state.expr;
      drawHeadTexture(isBlinking ? 1 : 0, state.expr, t * 14);
      headTex.needsUpdate = true;
    }
  };

  return grp;
}
