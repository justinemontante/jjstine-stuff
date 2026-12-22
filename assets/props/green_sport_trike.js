export const ASSET_META = {
  id: 'green_sport_trike',
  label: 'Green Sport Passenger Trike',
  category: 'vehicle'
};

export function buildAsset(THREE) {
  const root = new THREE.Group();

  const limeGreen = new THREE.MeshStandardMaterial({ color: 0x32cd32, roughness: 0.28, metalness: 0.22 });
  const neonYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.32, metalness: 0.2 });
  const darkBody = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.55, metalness: 0.35 });
  const engineMetal = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.38, metalness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.9 });
  const goldRim = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.75 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.88 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.75 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide
  });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: 0.8,
    roughness: 0.1
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0x9a3412,
    emissiveIntensity: 0.35,
    roughness: 0.25
  });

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

  const makeAlloyWheel = (x, y, z, radius = 0.25) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);

    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.09, 14, 28), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wg.add(tire);

    const rimOuter = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.04, radius - 0.04, 0.13, 20), goldRim);
    rimOuter.rotation.z = Math.PI / 2;
    wg.add(rimOuter);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.15, 18), chromeMat);
    disc.rotation.z = Math.PI / 2;
    wg.add(disc);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.17, 12), darkBody);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    root.add(wg);
  };

  // 3 Alloy Wheels (grounded at y = 0)
  makeAlloyWheel(0, 0.34, 1.32, 0.25);        // Front
  makeAlloyWheel(-0.66, 0.34, -0.82, 0.25);   // Rear Left
  makeAlloyWheel(0.66, 0.34, -0.82, 0.25);    // Rear Right

  // Front Forks & Sport Fender
  [-0.13, 0.13].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.028, 0.024, 0.72, 12), chromeMat, [x, 0.64, 1.18], [-0.34, 0, 0]);
  });
  addMesh(new THREE.CylinderGeometry(0.37, 0.37, 0.22, 18, 1, true, -0.85, 1.75), limeGreen, [0, 0.36, 1.32], [0, Math.PI / 2, 0]);

  // Batwing Front Fairing (Lime Green + Yellow Accent + Vent)
  addMesh(new THREE.BoxGeometry(0.86, 0.44, 0.56), limeGreen, [0, 1.14, 0.96], [-0.22, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.90, 0.09, 0.46), neonYellow, [0, 1.00, 0.94], [-0.22, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.32, 0.08, 0.14), darkBody, [0, 1.24, 1.18], [-0.22, 0, 0]);

  // Triple Headlights + Turn Signals
  addMesh(new THREE.CylinderGeometry(0.11, 0.09, 0.12, 16), darkBody, [0, 0.96, 1.18], [Math.PI / 2, 0, 0]);
  addMesh(new THREE.SphereGeometry(0.095, 14, 12), lampMat, [0, 0.96, 1.23], [0, 0, 0], [1, 1, 0.5]);
  [-0.17, 0.17].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.065, 0.055, 0.10, 14), darkBody, [x, 0.96, 1.15], [Math.PI / 2, 0, 0]);
    addMesh(new THREE.SphereGeometry(0.055, 12, 10), lampMat, [x, 0.96, 1.19], [0, 0, 0], [1, 1, 0.5]);
    addMesh(new THREE.SphereGeometry(0.032, 10, 10), amberMat, [x * 1.1, 0.85, 1.14]);
  });

  // Exposed Engine / Motor Core & Exhaust
  addMesh(new THREE.BoxGeometry(0.46, 0.38, 0.54), engineMetal, [0, 0.44, 0.62]);
  addMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 14), darkBody, [0, 0.42, 0.56], [0, 0, Math.PI / 2]);
  addMesh(new THREE.BoxGeometry(0.74, 0.12, 1.80), darkBody, [0, 0.24, 0.0]);

  // Rear Body & Wheel Arches
  addMesh(new THREE.BoxGeometry(1.26, 0.38, 1.38), limeGreen, [0, 0.50, -0.78]);
  addMesh(new THREE.BoxGeometry(1.30, 0.09, 1.32), neonYellow, [0, 0.68, -0.78]);
  [-0.64, 0.64].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.37, 0.37, 0.24, 18, 1, true, -1.0, 2.0), limeGreen, [x, 0.36, -0.82], [0, Math.PI / 2, 0]);
  });

  // Driver & Passenger Bucket Seats
  const makeSeat = (x, y, z) => {
    addMesh(new THREE.BoxGeometry(0.42, 0.12, 0.42), seatMat, [x, y, z]);
    addMesh(new THREE.BoxGeometry(0.40, 0.48, 0.12), seatMat, [x, y + 0.28, z - 0.16], [-0.14, 0, 0]);
    addMesh(new THREE.BoxGeometry(0.24, 0.16, 0.10), seatMat, [x, y + 0.58, z - 0.20]);
  };
  makeSeat(0, 0.72, 0.24);        // Driver
  makeSeat(-0.34, 0.74, -0.48);   // Rear Left
  makeSeat(0.34, 0.74, -0.48);    // Rear Right
  makeSeat(0, 0.76, -1.08);       // Back Center

  // Curved Panoramic Windshield
  addMesh(new THREE.BoxGeometry(0.92, 0.66, 0.03), glassMat, [0, 1.48, 0.72], [-0.62, 0, 0]);

  // Curved Canopy Roof & Side Arch Rails
  addMesh(new THREE.BoxGeometry(1.18, 0.10, 2.15), limeGreen, [0, 1.82, -0.35], [0.04, 0, 0]);
  addMesh(new THREE.BoxGeometry(1.22, 0.06, 2.10), neonYellow, [0, 1.77, -0.35], [0.04, 0, 0]);

  // Side Pillars & Curved Entry Arch
  [-0.58, 0.58].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.032, 0.032, 1.05, 10), darkBody, [x, 1.24, 0.38], [-0.36, 0, 0]);
    addMesh(new THREE.CylinderGeometry(0.032, 0.032, 1.12, 10), darkBody, [x, 1.22, -0.58]);
    addMesh(new THREE.CylinderGeometry(0.035, 0.035, 1.12, 10), limeGreen, [x, 1.22, -1.32], [0.12, 0, 0]);
    // Yellow curved arch rail
    addMesh(new THREE.TorusGeometry(0.46, 0.032, 10, 22, Math.PI), neonYellow, [x, 1.18, -0.05], [0, Math.PI / 2, Math.PI / 2]);
  });

  // Rear Window Glass
  addMesh(new THREE.BoxGeometry(1.06, 0.52, 0.025), glassMat, [0, 1.44, -1.38], [0.12, 0, 0]);

  return root;
}