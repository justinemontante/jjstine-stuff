(function(global){
'use strict';
const ASSET_META = {
  id: 'pinoy_tandang_manok',
  label: 'Pinoy Tandang (Rooster)',
  category: 'animal'
};

function buildAsset(THREE) {
  const root = new THREE.Group();

  const whiteFeather = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.72 });
  const creamFeather = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.78 });
  const redComb = new THREE.MeshStandardMaterial({ color: 0xd92b2b, roughness: 0.45 });
  const beakGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
  const eyeDark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2 });
  const tailTeal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 });
  const tailRust = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 });
  const tailDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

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

  // Katawan (Body)
  addMesh(new THREE.SphereGeometry(0.42, 20, 16), whiteFeather, [0, 0.58, 0], [0.18, 0, 0], [0.85, 0.9, 1.25]);

  // Dibdib (Chest)
  addMesh(new THREE.SphereGeometry(0.32, 16, 14), creamFeather, [0, 0.66, 0.26], [0, 0, 0], [0.9, 1.0, 0.9]);

  // Leeg at Ulo (Neck & Head)
  addMesh(new THREE.CylinderGeometry(0.15, 0.22, 0.36, 14), whiteFeather, [0, 0.92, 0.34], [-0.25, 0, 0]);
  addMesh(new THREE.SphereGeometry(0.21, 18, 16), whiteFeather, [0, 1.13, 0.42]);

  // Palong (Red Comb)
  addMesh(new THREE.SphereGeometry(0.08, 12, 10), redComb, [0, 1.33, 0.40], [0, 0, 0], [0.55, 1.25, 1.1]);
  addMesh(new THREE.SphereGeometry(0.07, 12, 10), redComb, [0, 1.35, 0.48], [0, 0, 0], [0.5, 1.1, 1.0]);
  addMesh(new THREE.SphereGeometry(0.06, 12, 10), redComb, [0, 1.31, 0.32], [0, 0, 0], [0.5, 1.0, 0.9]);

  // Lambitin (Wattle)
  addMesh(new THREE.SphereGeometry(0.055, 10, 10), redComb, [0.03, 0.99, 0.56], [0, 0, 0], [0.6, 1.25, 0.8]);
  addMesh(new THREE.SphereGeometry(0.055, 10, 10), redComb, [-0.03, 0.99, 0.56], [0, 0, 0], [0.6, 1.25, 0.8]);

  // Tuka (Beak)
  addMesh(new THREE.ConeGeometry(0.065, 0.18, 10), beakGold, [0, 1.10, 0.65], [Math.PI / 2 + 0.15, 0, 0]);

  // Mga Mata (Eyes)
  addMesh(new THREE.SphereGeometry(0.032, 10, 10), eyeDark, [0.15, 1.16, 0.53]);
  addMesh(new THREE.SphereGeometry(0.032, 10, 10), eyeDark, [-0.15, 1.16, 0.53]);

  // Mga Pakpak (Wings)
  addMesh(new THREE.SphereGeometry(0.28, 14, 12), creamFeather, [0.33, 0.62, -0.02], [0.15, 0, -0.25], [0.35, 0.72, 1.25]);
  addMesh(new THREE.SphereGeometry(0.28, 14, 12), creamFeather, [-0.33, 0.62, -0.02], [0.15, 0, 0.25], [0.35, 0.72, 1.25]);

  // Buntot (Tail Feathers)
  addMesh(new THREE.BoxGeometry(0.08, 0.55, 0.18), tailDark, [0, 0.92, -0.52], [-0.55, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.07, 0.62, 0.16), tailTeal, [0.08, 0.98, -0.58], [-0.72, 0.18, -0.12]);
  addMesh(new THREE.BoxGeometry(0.07, 0.62, 0.16), tailTeal, [-0.08, 0.98, -0.58], [-0.72, -0.18, 0.12]);
  addMesh(new THREE.BoxGeometry(0.07, 0.48, 0.15), tailRust, [0.13, 0.86, -0.50], [-0.45, 0.28, -0.2]);
  addMesh(new THREE.BoxGeometry(0.07, 0.48, 0.15), tailRust, [-0.13, 0.86, -0.50], [-0.45, -0.28, 0.2]);

  // Mga Binti at Paa (Legs & Feet)
  [-0.14, 0.14].forEach((x) => {
    addMesh(new THREE.CylinderGeometry(0.032, 0.026, 0.34, 10), beakGold, [x, 0.18, 0.02]);
    addMesh(new THREE.BoxGeometry(0.04, 0.025, 0.16), beakGold, [x, 0.015, 0.07]);
    addMesh(new THREE.BoxGeometry(0.03, 0.025, 0.13), beakGold, [x + 0.04, 0.015, 0.06], [0, 0.35, 0]);
    addMesh(new THREE.BoxGeometry(0.03, 0.025, 0.13), beakGold, [x - 0.04, 0.015, 0.06], [0, -0.35, 0]);
  });

  return root;
}
global.ASSET_PINOY_TANDANG_MANOK = { ASSET_META: ASSET_META, buildAsset: buildAsset };
})(window);
