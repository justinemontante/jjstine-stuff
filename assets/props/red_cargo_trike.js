export const ASSET_META = {
  id: 'red_cargo_trike',
  label: 'Red Cargo Trike (BaoBao)',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  const redPaint = new THREE.MeshStandardMaterial({ color: 0x9e1b1e, roughness: 0.38, metalness: 0.25 });
  const darkRed = new THREE.MeshStandardMaterial({ color: 0x731215, roughness: 0.45, metalness: 0.2 });
  const blackMatte = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.78, metalness: 0.1 });
  const blackMetal = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.45, metalness: 0.55 });
  const tireRubber = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
  const silverMetal = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.65,
    roughness: 0.15
  });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, emissive: 0x78350f, emissiveIntensity: 0.25 });

  const addMesh = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  const makeWheel = (x, y, z) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);

    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 12, 24), tireRubber);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wg.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 16), silverMetal);
    rim.rotation.z = Math.PI / 2;
    rim.castShadow = true;
    wg.add(rim);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), blackMetal);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    root.add(wg);
  };

  // 3 Gulong (Wheels) - naka-ground sa y = 0 (radius ~ 0.325)
  makeWheel(0, 0.325, 1.18);       // Front
  makeWheel(-0.62, 0.325, -0.72);  // Rear Left
  makeWheel(0.62, 0.325, -0.72);   // Rear Right

  // Rear Axle
  addMesh(new THREE.CylinderGeometry(0.035, 0.035, 1.24, 10), blackMetal, [0, 0.325, -0.72], [0, 0, Math.PI / 2]);

  // Front Fork & Red Coil Suspension
  [-0.12, 0.12].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 10), silverMetal, [x, 0.56, 1.06], [-0.28, 0, 0]);
    addMesh(new THREE.CylinderGeometry(0.042, 0.042, 0.24, 12), redPaint, [x, 0.72, 1.00], [-0.28, 0, 0]);
  });

  // Front Silver Fender (Tapalodo)
  addMesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 16, 1, true, -0.9, 1.8), silverMetal, [0, 0.35, 1.18], [0, Math.PI / 2, 0]);

  // Headlight & Turn Signals
  addMesh(new THREE.CylinderGeometry(0.10, 0.08, 0.10, 16), blackMetal, [0, 0.96, 1.02], [Math.PI / 2, 0, 0]);
  addMesh(new THREE.SphereGeometry(0.09, 14, 12), headlightMat, [0, 0.96, 1.06], [0, 0, 0], [1, 1, 0.5]);
  addMesh(new THREE.SphereGeometry(0.032, 10, 10), amberMat, [-0.16, 0.96, 1.02]);
  addMesh(new THREE.SphereGeometry(0.032, 10, 10), amberMat, [0.16, 0.96, 1.02]);

  // Handlebars
  addMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.66, 10), blackMetal, [0, 1.08, 0.88], [0, 0, Math.PI / 2]);
  addMesh(new THREE.CylinderGeometry(0.026, 0.026, 0.14, 10), blackMatte, [-0.33, 1.08, 0.88], [0, 0, Math.PI / 2]);
  addMesh(new THREE.CylinderGeometry(0.026, 0.026, 0.14, 10), blackMatte, [0.33, 1.08, 0.88], [0, 0, Math.PI / 2]);

  // Front Cowling & Floorboard
  addMesh(new THREE.BoxGeometry(0.46, 0.42, 0.44), redPaint, [0, 0.64, 0.72], [-0.18, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.86, 0.08, 0.88), redPaint, [0, 0.36, 0.42]);
  addMesh(new THREE.BoxGeometry(0.82, 0.24, 0.50), darkRed, [0, 0.48, 0.18]);

  // Driver Seat & Backrest
  addMesh(new THREE.BoxGeometry(0.68, 0.12, 0.38), blackMatte, [0, 0.68, 0.18]);
  addMesh(new THREE.BoxGeometry(0.70, 0.32, 0.10), blackMatte, [0, 0.96, -0.02]);
  addMesh(new THREE.BoxGeometry(0.76, 0.48, 0.04), redPaint, [0, 0.96, -0.08]);

  // Front Protective Frame Bars
  [-0.41, 0.41].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.74, 8), blackMetal, [x, 0.74, 0.80]);
  });

  // Windshield Frame + Glass
  addMesh(new THREE.BoxGeometry(0.86, 0.72, 0.025), glassMat, [0, 1.44, 0.82], [-0.30, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.90, 0.035, 0.04), blackMetal, [0, 1.12, 0.93], [-0.30, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.90, 0.035, 0.04), blackMetal, [0, 1.76, 0.71], [-0.30, 0, 0]);
  [-0.44, 0.44].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.74, 8), blackMetal, [x, 1.44, 0.82], [-0.30, 0, 0]);
  });

  // Side Mirrors
  [-0.50, 0.50].forEach((x) => {
    addMesh(new THREE.BoxGeometry(0.11, 0.16, 0.04), blackMatte, [x, 1.38, 0.86]);
    addMesh(new THREE.BoxGeometry(0.06, 0.03, 0.045), amberMat, [x, 1.42, 0.86]);
  });

  // Rear Cargo Bed (Red Slatted Box)
  addMesh(new THREE.BoxGeometry(1.16, 0.08, 1.46), redPaint, [0, 0.54, -0.82]);
  // Left & Right Cargo Walls (Slats)
  [-0.56, 0.56].forEach((x) => {
    [0.68, 0.82, 0.96].forEach((y) => {
      addMesh(new THREE.BoxGeometry(0.04, 0.09, 1.46), redPaint, [x, y, -0.82]);
    });
    [-0.12, -0.58, -1.04, -1.52].forEach((z) => {
      addMesh(new THREE.BoxGeometry(0.05, 0.48, 0.05), darkRed, [x, 0.78, z]);
    });
  });
  // Rear Tailgate
  [0.68, 0.82, 0.96].forEach((y) => {
    addMesh(new THREE.BoxGeometry(1.14, 0.09, 0.04), redPaint, [0, y, -1.53]);
  });
  // Rear Mudflaps
  [-0.62, 0.62].forEach((x) => {
    addMesh(new THREE.BoxGeometry(0.18, 0.24, 0.02), blackMatte, [x, 0.30, -1.02], [0.15, 0, 0]);
  });

  // Black Canopy Roof & Support Poles
  addMesh(new THREE.BoxGeometry(1.18, 0.08, 2.24), blackMatte, [0, 1.80, -0.40], [0.03, 0, 0]);
  [-0.54, 0.54].forEach((x) => {
    [-0.12, -0.58, -1.04, -1.52].forEach((z) => {
      addMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.84, 8), blackMetal, [x, 1.38, z]);
    });
  });

  return root;
}
