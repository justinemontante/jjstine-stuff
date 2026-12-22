export const ASSET_META = {
  id: 'city_street_scene',
  label: 'Metro Pinoy City Highway (Real Props, Roads & Toon)',
  category: 'environment'
};

export const CITY_SCENE_CONFIG = {
  meta: { title: 'Metro Pinoy City Highway', defaultMood: 'sunny' },
  roadTiles: [
    { assetId: 'direction_arrows_road', z: 32 },
    { assetId: 'lane_separation_line_road', z: 16 },
    { assetId: 'bicycle_lane_buffer_road', z: 0 },
    { assetId: 'pedestrian_crossing_road', z: -16 },
    { assetId: 'turn_lane_markings_road', z: -32 },
    { assetId: 'double_solid_lines_road', z: -48 }
  ],
  crossStreets: [
    { z: -12, width: 6.5 },
    { z: -38, width: 5.5 }
  ],
  overpass: {
    z: -24, deckY: 4.6, width: 2.4, span: 15.5, hasRoof: true,
    signText: 'GAMITIN ANG OVERPASS / NO JAYWALKING',
    walkers: [
      { charId: 'pinoy_babae', prop: 'umbrella', motion: 'walk', expression: 'cheerful', speed: 1.1, startX: -4.8, dir: 1 },
      { charId: 'pinoy_bata_m', prop: 'book', motion: 'run', expression: 'excited', speed: 1.8, startX: 3.5, dir: -1 },
      { charId: 'pinoy_plaid', prop: 'phone', motion: 'walk', expression: 'tired', speed: 0.95, startX: -1.0, dir: 1 }
    ]
  },
  trafficLights: {
    intersectionZ: -12,
    cycle: { green: 10.0, yellow: 2.5, red: 10.0 },
    poles: [
      { x: -4.6, z: -15.6, controls: 'southbound', rotY: 0 },
      { x: 4.6, z: -8.4, controls: 'northbound', rotY: Math.PI },
      { x: -4.6, z: -8.4, controls: 'cross_east', rotY: Math.PI / 2 },
      { x: 4.6, z: -15.6, controls: 'cross_west', rotY: -Math.PI / 2 }
    ]
  },
  vehicles: [
    { id: 'v_bus_1', assetId: 'victory_liner_coach_bus', laneX: -1.85, dir: -1, startZ: 30, stopLineZ: -6.5, speed: 5.8, len: 11.0 },
    { id: 'v_shuttle', assetId: 'titan_blue_shuttle', laneX: -1.85, dir: -1, startZ: 8, stopLineZ: -6.5, speed: 6.2, len: 5.0 },
    { id: 'v_bus_2', assetId: 'barney_coach_bus', laneX: 1.85, dir: 1, startZ: -46, stopLineZ: -17.5, speed: 5.6, len: 11.0 },
    { id: 'v_trike', assetId: 'pinoy_tricycle', laneX: 1.85, dir: 1, startZ: -24, stopLineZ: -17.5, speed: 5.2, driver: 'kardo', len: 3.6 },
    { id: 'v_ebike', assetId: 'black_red_ebike', laneX: 2.95, dir: 1, startZ: -38, stopLineZ: -17.5, speed: 4.4, driver: 'pinoy_bata_m', len: 2.5 }
  ],
  terminal: {
    x: 7.4, z: 10, label: 'JEEPNEY & TRICYCLE TERMINAL',
    standbyAssetId: 'green_sport_trike',
    waitingCharacters: [
      { charId: 'pinoy_lalaki', motion: 'idle', expression: 'tired', prop: 'phone', dx: -1.1, dz: -2.0 },
      { charId: 'pinoy_lolo', motion: 'idle', expression: 'happy', prop: 'umbrella', dx: -1.1, dz: 0.4 },
      { charId: 'pinoy_chismosa', motion: 'talk', expression: 'talk', prop: 'basket', dx: -1.1, dz: 2.6 }
    ]
  },
  stores: [
    { assetId: 'tindahan_steel_grill_store', x: -7.6, z: 16, rotY: Math.PI / 2, tender: 'pinoy_tindera', motion: 'wave', expression: 'cheerful' },
    { assetId: 'tindahan_bigasan_at_feeds', x: -7.6, z: 4, rotY: Math.PI / 2, tender: 'pinoy_lola', motion: 'talk', expression: 'happy', parkedAsset: 'red_cargo_trike' },
    { assetId: 'tindahan_aling_corazon_kanto', x: 7.6, z: -20, rotY: -Math.PI / 2, tender: 'pinoy_tindera', motion: 'wave', expression: 'excited' },
    { assetId: 'tindahan_ni_aling_rosa', x: -7.6, z: -30, rotY: Math.PI / 2, tender: 'berto', motion: 'talk', expression: 'happy' }
  ],
  buildings: [
    { x: -12.5, z: 28, w: 6.5, d: 9.5, floors: 3, sign: 'BOTIKA & CLINIC', color: '#e2e8f0' },
    { x: 12.5, z: 26, w: 7.0, d: 10.0, floors: 4, sign: 'METRO MART', color: '#fef3c7' },
    { x: 12.5, z: -2, w: 6.5, d: 9.0, floors: 3, sign: 'PANADERIA', color: '#fed7aa' },
    { x: -12.5, z: -19, w: 6.2, d: 8.0, floors: 2, sign: 'HARDWARE', color: '#cbd5e1' },
    { x: 12.5, z: -31, w: 6.4, d: 8.5, floors: 3, sign: 'PAWNSHOP', color: '#fde68a' },
    { x: -12.5, z: -46, w: 6.6, d: 9.0, floors: 2, sign: 'INTERNET CAFE', color: '#dbeafe' }
  ]
};

export class CitySceneBuilder {
  constructor(THREE, config = CITY_SCENE_CONFIG) {
    this.THREE = THREE;
    this.cfg = config;
    this.root = new THREE.Group();
    this.root.name = 'city_street_scene';
    this.animatedVehicles = [];
    this.overpassWalkers = [];
    this.trafficPoles = [];
    this.toonActors = [];
    this.embeddedProps = (typeof window !== 'undefined' && window.__EMBEDDED_CUSTOM_PROPS__) || [];
  }

  getPropBuilder(assetId) {
    const found = this.embeddedProps.find((p) => p.id === assetId);
    return found && typeof found.buildAsset === 'function' ? found.buildAsset : null;
  }

  makeTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new this.THREE.CanvasTexture(c);
    tex.colorSpace = this.THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  makeSignMesh(text, w, h, bg = '#1e293b', fg = '#fde047', border = '#ffffff') {
    const tex = this.makeTex(512, 160, (ctx, cw, ch) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = border;
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, cw - 12, ch - 12);
      ctx.fillStyle = fg;
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cw / 2, ch / 2);
    });
    return new this.THREE.Mesh(
      new this.THREE.PlaneGeometry(w, h),
      new this.THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
    );
  }

  spawnToonActor(charId, opts = {}) {
    if (typeof window !== 'undefined' && window.__STUDIO_TOON_FACTORY__) {
      const actor = window.__STUDIO_TOON_FACTORY__.createActor(charId, opts);
      this.toonActors.push(actor);
      return actor.mesh;
    }
    // Lightweight fallback if run outside studio.html
    const THREE = this.THREE;
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.7 })
    );
    body.position.y = 0.55;
    g.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#d49a6a', roughness: 0.65 })
    );
    head.position.y = 1.18;
    g.add(head);
    return g;
  }

  addLeafyTree(x, z, scale = 1.0) {
    const THREE = this.THREE;
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.1, 8), new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.9 }));
    trunk.position.y = 1.05;
    g.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#2f855a', roughness: 0.8 });
    [[0, 2.4, 0, 1.0], [-0.5, 2.1, 0.25, 0.7], [0.5, 2.1, -0.25, 0.7]].forEach(([lx, ly, lz, r]) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), leafMat);
      c.position.set(lx, ly, lz);
      g.add(c);
    });
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    this.root.add(g);
  }

  addCoconutTree(x, z, scale = 1.0) {
    const THREE = this.THREE;
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 4.2, 8), new THREE.MeshStandardMaterial({ color: '#7c5338', roughness: 0.9 }));
    trunk.position.y = 2.1;
    trunk.rotation.z = 0.08;
    g.add(trunk);
    const frondMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.75 });
    for (let i = 0; i < 6; i++) {
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 1.6), frondMat);
      const a = (i / 6) * Math.PI * 2;
      frond.position.set(-0.18 + Math.sin(a) * 0.65, 4.15, Math.cos(a) * 0.65);
      frond.rotation.set(0.32, a, 0);
      g.add(frond);
    }
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    this.root.add(g);
  }

  buildRoads() {
    const THREE = this.THREE;
    const asphaltMat = new THREE.MeshStandardMaterial({ color: '#2b2f36', roughness: 0.88 });

    // Base ground pad (also hosts onBeforeRender animation hook)
    const ground = new THREE.Mesh(new THREE.BoxGeometry(36, 0.06, 104), new THREE.MeshStandardMaterial({ color: '#3b4238', roughness: 0.95 }));
    ground.position.set(0, -0.02, -8);
    ground.receiveShadow = true;
    this.root.add(ground);
    this.mainRoadMesh = ground;

    // Assemble REAL jj-stine-stuff road modules end-to-end along Z!
    for (const tile of this.cfg.roadTiles) {
      const builder = this.getPropBuilder(tile.assetId);
      if (builder) {
        const seg = builder(THREE);
        seg.position.set(0, 0, tile.z);
        this.root.add(seg);
      } else {
        const fallback = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 16), asphaltMat);
        fallback.position.set(0, 0.07, tile.z);
        this.root.add(fallback);
      }
    }

    // Cross Streets
    for (const cs of this.cfg.crossStreets) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(34, 0.13, cs.width), asphaltMat);
      cross.position.set(0, 0.065, cs.z);
      cross.receiveShadow = true;
      this.root.add(cross);
    }

    // Streetlamps & Meralco Poles with Wires
    const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6, roughness: 0.4 });
    const wireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });
    let prevZ = null;
    for (let z = 32; z >= -48; z -= 16) {
      [-4.2, 4.2].forEach((px) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6.0, 8), poleMat);
        pole.position.set(px, 3.0, z);
        this.root.add(pole);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.07, 0.07), poleMat);
        arm.position.set(px - Math.sign(px) * 0.55, 5.85, z);
        this.root.add(arm);

        const bulb = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.08, 0.18),
          new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fbbf24', emissiveIntensity: 0.35 })
        );
        bulb.position.set(px - Math.sign(px) * 1.0, 5.78, z);
        this.root.add(bulb);

        if (prevZ !== null) {
          const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, Math.abs(prevZ - z), 6), wireMat);
          wire.rotation.x = Math.PI / 2;
          wire.position.set(px, 5.3, (prevZ + z) * 0.5);
          this.root.add(wire);
        }
      });
      prevZ = z;
    }
  }

  buildOverpass() {
    const THREE = this.THREE;
    const op = this.cfg.overpass;
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.4 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.45, metalness: 0.35 });

    const g = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(op.span, 0.28, op.width), deckMat);
    deck.position.set(0, op.deckY, op.z);
    g.add(deck);

    [-op.span * 0.5 + 0.4, op.span * 0.5 - 0.4].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, op.deckY, 0.4), steelMat);
      col.position.set(px, op.deckY * 0.5, op.z);
      g.add(col);
      const stair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 5.4), deckMat);
      stair.position.set(px, op.deckY * 0.5, op.z + 2.9);
      stair.rotation.x = 0.72;
      g.add(stair);
    });

    [-op.width * 0.5 + 0.05, op.width * 0.5 - 0.05].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(op.span, 0.9, 0.06), steelMat);
      rail.position.set(0, op.deckY + 0.52, op.z + rz);
      g.add(rail);
    });

    if (op.hasRoof) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(op.span + 0.3, 0.14, op.width + 0.4), roofMat);
      roof.position.set(0, op.deckY + 2.35, op.z);
      g.add(roof);
    }

    const sign = this.makeSignMesh(op.signText, 5.4, 0.82, '#1e3a8a', '#fde047', '#ffffff');
    sign.position.set(0, op.deckY + 1.55, op.z + op.width * 0.5 + 0.06);
    g.add(sign);

    for (const w of op.walkers) {
      const mesh = this.spawnToonActor(w.charId, {
        motion: w.motion, expression: w.expression, prop: w.prop, width: 1.35, height: 1.75
      });
      mesh.position.set(w.startX, op.deckY + 0.14, op.z);
      mesh.rotation.y = 0;
      g.add(mesh);
      this.overpassWalkers.push({ mesh, speed: w.speed, dir: w.dir, minX: -op.span * 0.4, maxX: op.span * 0.4 });
    }

    this.root.add(g);
  }

  buildTrafficLights() {
    const THREE = this.THREE;
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.35 });
    for (const p of this.cfg.trafficLights.poles) {
      const g = new THREE.Group();
      g.position.set(p.x, 0, p.z);
      g.rotation.y = p.rotY || 0;

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.0, 8), poleMat);
      post.position.y = 2.5;
      g.add(post);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.1), poleMat);
      arm.position.set(0.95, 4.85, 0);
      g.add(arm);

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.96, 0.28), poleMat);
      box.position.set(1.75, 4.55, 0);
      g.add(box);

      const makeLens = (y, col) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 10, 10),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.15 })
        );
        m.position.set(1.75, y, 0.14);
        g.add(m);
        return m;
      };
      const red = makeLens(4.84, '#ef4444');
      const yellow = makeLens(4.55, '#facc15');
      const green = makeLens(4.26, '#22c55e');

      this.root.add(g);
      this.trafficPoles.push({ controls: p.controls, red, yellow, green });
    }
  }

  buildVehicles() {
    const THREE = this.THREE;
    for (const vCfg of this.cfg.vehicles) {
      const builder = this.getPropBuilder(vCfg.assetId);
      let mesh;
      if (builder) {
        mesh = builder(THREE);
      } else {
        mesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 1.4, 3.2),
          new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
        );
        mesh.position.y = 0.7;
      }
      const wrapper = new THREE.Group();
      wrapper.add(mesh);
      wrapper.position.set(vCfg.laneX, 0.14, vCfg.startZ);
      wrapper.rotation.y = vCfg.dir > 0 ? 0 : Math.PI;

      if (vCfg.driver) {
        const drv = this.spawnToonActor(vCfg.driver, {
          motion: 'idle', expression: 'happy', seated: true, width: 0.72, height: 0.95
        });
        drv.position.set(-0.22, 0.42, 0.15);
        wrapper.add(drv);
      }

      this.root.add(wrapper);
      this.animatedVehicles.push({ cfg: vCfg, mesh: wrapper, asset: mesh, z: vCfg.startZ, curSpeed: vCfg.speed, wheelTime: 0 });
    }
  }

  buildTerminal() {
    const THREE = this.THREE;
    const term = this.cfg.terminal;
    const g = new THREE.Group();
    g.position.set(term.x, 0.14, term.z);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 7.6), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.5 }));
    roof.position.set(0, 2.75, 0);
    g.add(roof);

    [-3.2, 0, 3.2].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 8), new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6 }));
      post.position.set(0.8, 1.375, pz);
      g.add(post);
    });

    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 5.8), new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.7 }));
    bench.position.set(0.2, 0.21, 0);
    g.add(bench);

    const sign = this.makeSignMesh(term.label, 4.2, 0.62, '#14532d', '#fde047', '#ffffff');
    sign.position.set(-1.32, 2.48, 0);
    sign.rotation.y = -Math.PI / 2;
    g.add(sign);

    const trikeBuilder = this.getPropBuilder(term.standbyAssetId);
    if (trikeBuilder) {
      const standby = trikeBuilder(THREE);
      standby.position.set(-1.9, 0, -1.6);
      standby.rotation.y = -Math.PI / 2;
      g.add(standby);
    }

    for (const wc of term.waitingCharacters) {
      const mesh = this.spawnToonActor(wc.charId, {
        motion: wc.motion, expression: wc.expression, prop: wc.prop, width: 1.3, height: 1.7
      });
      mesh.position.set(wc.dx, 0.0, wc.dz);
      mesh.rotation.y = -Math.PI / 2;
      g.add(mesh);
    }

    this.root.add(g);
  }

  buildStores() {
    const THREE = this.THREE;
    for (const st of this.cfg.stores) {
      const builder = this.getPropBuilder(st.assetId);
      let storeMesh = builder ? builder(THREE) : new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 2.0), new THREE.MeshStandardMaterial({ color: '#f59e0b' }));
      storeMesh.position.set(st.x, 0.14, st.z);
      storeMesh.rotation.y = st.rotY || 0;
      this.root.add(storeMesh);

      if (st.tender) {
        const tender = this.spawnToonActor(st.tender, {
          motion: st.motion || 'wave', expression: st.expression || 'cheerful', width: 1.35, height: 1.75
        });
        const offset = st.rotY > 0 ? 1.85 : -1.85;
        tender.position.set(st.x + offset, 0.14, st.z + 0.9);
        tender.rotation.y = st.rotY;
        this.root.add(tender);
      }

      if (st.parkedAsset) {
        const pb = this.getPropBuilder(st.parkedAsset);
        if (pb) {
          const pm = pb(THREE);
          pm.position.set(st.x + 2.3, 0.14, st.z - 1.5);
          this.root.add(pm);
        }
      }
    }
  }

  buildBuildings() {
    const THREE = this.THREE;
    for (const b of this.cfg.buildings) {
      const h = b.floors * 3.0;
      const g = new THREE.Group();
      g.position.set(b.x, 0, b.z);

      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, h, b.d), new THREE.MeshStandardMaterial({ color: b.color || '#e2e8f0', roughness: 0.82 }));
      body.position.y = h * 0.5;
      g.add(body);

      const faceX = b.x < 0 ? b.w * 0.5 + 0.04 : -b.w * 0.5 - 0.04;
      const rotY = b.x < 0 ? Math.PI / 2 : -Math.PI / 2;
      const sign = this.makeSignMesh(b.sign, b.d * 0.65, 0.95, '#0f172a', '#fde047', '#f59e0b');
      sign.position.set(faceX, 3.1, 0);
      sign.rotation.y = rotY;
      g.add(sign);

      const winMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#fef08a', emissiveIntensity: 0.2, roughness: 0.2 });
      for (let fl = 1; fl < b.floors; fl++) {
        for (let wz = -b.d * 0.3; wz <= b.d * 0.3; wz += 2.2) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), winMat);
          win.position.set(faceX, fl * 3.0 + 1.3, wz);
          win.rotation.y = rotY;
          g.add(win);
        }
      }

      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 10), new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.5 }));
      tank.position.set(0, h + 0.6, 0);
      g.add(tank);
      this.root.add(g);
    }
  }

  buildAll() {
    this.buildRoads();
    this.buildOverpass();
    this.buildTrafficLights();
    this.buildVehicles();
    this.buildTerminal();
    this.buildStores();
    this.buildBuildings();

    [22, 8, -6, -42, -52].forEach((tz) => {
      this.addLeafyTree(-6.2, tz, 0.9);
      this.addCoconutTree(6.2, tz - 3, 0.9);
    });

    let lastMs = null;
    let elapsed = 0;
    this.mainRoadMesh.onBeforeRender = () => {
      const now = performance.now();
      if (lastMs === null) { lastMs = now; return; }
      const dt = Math.min(0.05, (now - lastMs) / 1000);
      if (dt <= 0.0001) return;
      lastMs = now;
      elapsed += dt;
      this.update(elapsed, dt);
    };

    return this.root;
  }

  update(t, dt) {
    const cyc = this.cfg.trafficLights.cycle;
    const total = cyc.green + cyc.yellow + cyc.red;
    const phase = t % total;
    let nsState = 'green';
    if (phase >= cyc.green && phase < cyc.green + cyc.yellow) nsState = 'yellow';
    else if (phase >= cyc.green + cyc.yellow) nsState = 'red';

    for (const tp of this.trafficPoles) {
      const isNS = tp.controls === 'northbound' || tp.controls === 'southbound';
      const st = isNS ? nsState : (nsState === 'red' ? 'green' : 'red');
      tp.red.material.emissiveIntensity = st === 'red' ? 1.8 : 0.1;
      tp.yellow.material.emissiveIntensity = st === 'yellow' ? 1.8 : 0.1;
      tp.green.material.emissiveIntensity = st === 'green' ? 1.8 : 0.1;
    }

    for (const v of this.animatedVehicles) {
      const dir = v.cfg.dir;
      const distToStop = (v.cfg.stopLineZ - v.z) * dir;
      let mustStop = (nsState === 'red' || nsState === 'yellow') && distToStop > 0.2 && distToStop < 9.5;

      // Safe following distance from any vehicle ahead in the same lane
      for (const other of this.animatedVehicles) {
        if (other === v || other.cfg.dir !== dir || Math.abs(other.cfg.laneX - v.cfg.laneX) > 0.8) continue;
        const gap = (other.z - v.z) * dir;
        const minGap = ((v.cfg.len || 5) + (other.cfg.len || 5)) * 0.5 + 3.0;
        if (gap > 0 && gap < minGap) {
          mustStop = true;
          break;
        }
      }

      const targetSpeed = mustStop ? 0 : v.cfg.speed;
      v.curSpeed += (targetSpeed - v.curSpeed) * Math.min(1, dt * 4.0);
      v.z += dir * v.curSpeed * dt;
      if (dir > 0 && v.z > 40) v.z = -56;
      if (dir < 0 && v.z < -56) v.z = 40;
      v.mesh.position.z = v.z;
      if (v.asset && v.asset.userData && typeof v.asset.userData.update === 'function') {
        const speedRatio = v.cfg.speed > 0 ? (v.curSpeed / v.cfg.speed) : 0;
        v.wheelTime += dt * speedRatio;
        if (speedRatio > 0.01) {
          v.asset.userData.update(v.wheelTime, dt);
        }
      }
    }

    for (const w of this.overpassWalkers) {
      w.mesh.position.x += w.dir * w.speed * dt;
      if (w.mesh.position.x > w.maxX) w.dir = -1;
      if (w.mesh.position.x < w.minX) w.dir = 1;
    }

    for (const actor of this.toonActors) {
      if (actor && typeof actor.update === 'function') actor.update(t);
    }
  }
}

export function buildAsset(THREE) {
  const builder = new CitySceneBuilder(THREE, CITY_SCENE_CONFIG);
  return builder.buildAll();
}