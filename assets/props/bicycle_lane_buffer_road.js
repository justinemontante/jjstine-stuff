export const ASSET_META = {
  id: 'bicycle_lane_buffer_road',
  label: '10 Bicycle Lane Buffer Road',
  category: 'environment',
};

export function buildAsset(THREE) {
  const root = new THREE.Group();
  root.name = ASSET_META.id;

  // --- PROCEDURAL TEXTURES ---
  function makeAsphaltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#343942';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 14000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 40 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const gradL = ctx.createLinearGradient(95, 0, 175, 0);
    gradL.addColorStop(0, 'rgba(18,20,24,0)');
    gradL.addColorStop(0.5, 'rgba(18,20,24,0.22)');
    gradL.addColorStop(1, 'rgba(18,20,24,0)');
    ctx.fillStyle = gradL;
    ctx.fillRect(95, 0, 80, 512);

    const gradR = ctx.createLinearGradient(337, 0, 417, 0);
    gradR.addColorStop(0, 'rgba(18,20,24,0)');
    gradR.addColorStop(0.5, 'rgba(18,20,24,0.22)');
    gradR.addColorStop(1, 'rgba(18,20,24,0)');
    ctx.fillStyle = gradR;
    ctx.fillRect(337, 0, 80, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGrassTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#4d7c3f';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const g = 105 + Math.floor(Math.random() * 45);
      const r = 60 + Math.floor(Math.random() * 25);
      ctx.fillStyle = `rgb(${r},${g},48)`;
      ctx.fillRect(x, y, 2, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 6);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // --- MATERIALS ---
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: makeAsphaltTexture(),
    roughness: 0.88,
    metalness: 0.04,
  });

  const grassMat = new THREE.MeshStandardMaterial({
    map: makeGrassTexture(),
    roughness: 0.92,
    metalness: 0.02,
  });

  const roadBaseMat = new THREE.MeshStandardMaterial({
    color: 0x22262c,
    roughness: 0.9,
    metalness: 0.05,
  });

  const curbMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.78,
    metalness: 0.05,
  });

  const curbJointMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.85,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const yellowLineMat = new THREE.MeshStandardMaterial({
    color: 0xf5b718,
    roughness: 0.48,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const whitePaintMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.5,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const studHousingMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.55,
  });

  const studReflectorMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.2,
  });

  // --- DIMENSIONS (Stacked cleanly with zero overlapping faces) ---
  const roadWidth = 7.2;
  const roadLength = 16.0;
  const subBaseHeight = 0.06;
  const asphaltHeight = 0.08;
  const roadTopY = subBaseHeight + asphaltHeight; // 0.14
  const curbWidth = 0.65;
  const curbHeight = 0.20;
  const curbTopY = subBaseHeight + curbHeight; // 0.26
  const vergeWidth = 1.3;
  const vergeHeight = 0.10;

  // --- ROAD BASE, ASPHALT, CURBS & GRASS VERGE ---
  const roadGroup = new THREE.Group();
  roadGroup.name = 'road_base';

  const totalWidth = roadWidth + curbWidth * 2 + vergeWidth * 2;
  const subBase = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth, subBaseHeight, roadLength),
    roadBaseMat
  );
  subBase.position.set(0, subBaseHeight * 0.5, 0);
  subBase.receiveShadow = true;
  roadGroup.add(subBase);

  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(roadWidth, asphaltHeight, roadLength),
    asphaltMat
  );
  asphalt.position.set(0, subBaseHeight + asphaltHeight * 0.5, 0);
  asphalt.receiveShadow = true;
  roadGroup.add(asphalt);

  for (const side of [-1, 1]) {
    const curbX = side * (roadWidth * 0.5 + curbWidth * 0.5);
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(curbWidth, curbHeight, roadLength),
      curbMat
    );
    curb.position.set(curbX, subBaseHeight + curbHeight * 0.5, 0);
    curb.castShadow = true;
    curb.receiveShadow = true;
    roadGroup.add(curb);

    for (let z = -roadLength * 0.5 + 2; z < roadLength * 0.5; z += 2) {
      const joint = new THREE.Mesh(
        new THREE.BoxGeometry(curbWidth + 0.012, 0.006, 0.045),
        curbJointMat
      );
      joint.position.set(curbX, curbTopY + 0.005, z);
      roadGroup.add(joint);
    }

    const vergeX = side * (roadWidth * 0.5 + curbWidth + vergeWidth * 0.5);
    const verge = new THREE.Mesh(
      new THREE.BoxGeometry(vergeWidth, vergeHeight, roadLength),
      grassMat
    );
    verge.position.set(vergeX, subBaseHeight + vergeHeight * 0.5, 0);
    verge.receiveShadow = true;
    roadGroup.add(verge);
  }
  root.add(roadGroup);

  // --- MARKING HELPERS ---
  const markingsGroup = new THREE.Group();
  markingsGroup.name = 'road_markings';
  const lineThickness = 0.008;
  const markCenterY = roadTopY + 0.003 + lineThickness * 0.5;
  const lineTopY = roadTopY + 0.003 + lineThickness;

  function addSolidLine(x, width, mat, len = roadLength - 0.4, zOffset = 0) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(width, lineThickness, len),
      mat
    );
    m.position.set(x, markCenterY, zOffset);
    m.receiveShadow = true;
    markingsGroup.add(m);
    return m;
  }

  function addDashedLine(x, width, mat, dashLen = 1.4, gapLen = 1.1) {
    const step = dashLen + gapLen;
    for (let z = -roadLength * 0.5 + 1.0; z <= roadLength * 0.5 - 1.0; z += step) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(width, lineThickness, dashLen),
        mat
      );
      m.position.set(x, markCenterY, z);
      m.receiveShadow = true;
      markingsGroup.add(m);
    }
  }

  function addEdgeLines(mat = whitePaintMat, width = 0.15) {
    for (const side of [-1, 1]) {
      addSolidLine(side * (roadWidth * 0.5 - 0.35), width, mat);
    }
  }

  function addStuds(x, zPositions) {
    for (const sz of zPositions) {
      const stud = new THREE.Group();
      stud.position.set(x, lineTopY + 0.001, sz);
      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.022, 0.14),
        studHousingMat
      );
      housing.position.y = 0.011;
      housing.castShadow = true;
      stud.add(housing);
      for (const rz of [-0.072, 0.072]) {
        const reflector = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.014, 0.008),
          studReflectorMat
        );
        reflector.position.set(0, 0.012, rz);
        stud.add(reflector);
      }
      markingsGroup.add(stud);
    }
  }

  function createStraightArrow(scale = 1.0) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.14, -0.75);
    shape.lineTo(0.14, -0.75);
    shape.lineTo(0.14, 0.18);
    shape.lineTo(0.42, 0.18);
    shape.lineTo(0, 0.82);
    shape.lineTo(-0.42, 0.18);
    shape.lineTo(-0.14, 0.18);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: lineThickness, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, whitePaintMat);
    mesh.scale.setScalar(scale);
    mesh.receiveShadow = true;
    return mesh;
  }

  function createTurnArrow(dir = 1) {
    // dir: -1 = left turn, 1 = right turn (when facing -Z)
    const shape = new THREE.Shape();
    shape.moveTo(-0.14 * dir, -0.75);
    shape.lineTo(0.14 * dir, -0.75);
    shape.lineTo(0.14 * dir, 0.05);
    shape.lineTo(0.48 * dir, 0.35);
    shape.lineTo(0.48 * dir, 0.62);
    shape.lineTo(0.85 * dir, 0.20);
    shape.lineTo(0.48 * dir, -0.22);
    shape.lineTo(0.48 * dir, 0.05);
    shape.lineTo(-0.14 * dir, -0.25);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: lineThickness, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, whitePaintMat);
    mesh.receiveShadow = true;
    return mesh;
  }


  addEdgeLines(whitePaintMat);
  // Thick solid white buffer line separating bike lane (left) from car lane (right)
  addSolidLine(-1.05, 0.28, whitePaintMat);
  // Dashed divider splitting two bike sub-lanes
  addDashedLine(-2.25, 0.10, whitePaintMat, 1.2, 1.0);

  // Bike lane directional arrows
  for (const bx of [-2.85, -1.65]) {
    const bArrow = createStraightArrow(0.65);
    bArrow.position.set(bx, roadTopY + 0.003, -2.5);
    markingsGroup.add(bArrow);
  }

  // Procedural bicycle stencil decal
  function makeBikeStencilTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Wheels
    ctx.beginPath();
    ctx.arc(72, 168, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(184, 168, 38, 0, Math.PI * 2);
    ctx.stroke();
    // Frame
    ctx.beginPath();
    ctx.moveTo(72, 168);
    ctx.lineTo(122, 110);
    ctx.lineTo(170, 110);
    ctx.lineTo(184, 168);
    ctx.moveTo(122, 110);
    ctx.lineTo(128, 168);
    ctx.lineTo(72, 168);
    ctx.stroke();
    // Handlebars & seat
    ctx.beginPath();
    ctx.moveTo(164, 92);
    ctx.lineTo(184, 92);
    ctx.moveTo(110, 96);
    ctx.lineTo(132, 96);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const bikeDecalMat = new THREE.MeshStandardMaterial({
    map: makeBikeStencilTexture(),
    transparent: true,
    alphaTest: 0.25,
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  for (const bx of [-2.85, -1.65]) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), bikeDecalMat);
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(bx, roadTopY + 0.008, 3.2);
    markingsGroup.add(decal);
  }


  root.add(markingsGroup);
  root.userData.parts = { roadGroup, markingsGroup };

  return root;
}
