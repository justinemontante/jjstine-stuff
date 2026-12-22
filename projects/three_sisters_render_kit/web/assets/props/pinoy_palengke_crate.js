(function(global){
'use strict';
const ASSET_META = {
  id: 'pinoy_palengke_crate',
  label: 'Palengke Crate (Custom)',
  category: 'furniture'
};

function buildAsset(THREE) {
  const grp = new THREE.Group();
  const mat = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.85), mat('#b57c47'));
  body.position.y = 0.36; body.castShadow = true; grp.add(body);
  const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat('#f4c542', 0.5));
  fruit.position.set(0, 0.85, 0); fruit.castShadow = true; grp.add(fruit);
  return grp;
}
global.ASSET_PINOY_PALENGKE_CRATE = { ASSET_META: ASSET_META, buildAsset: buildAsset };
})(window);
