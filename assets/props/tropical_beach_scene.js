export const ASSET_META = {
  id: 'tropical_beach_scene',
  label: 'Scene: Tropical Beach & Pier',
  category: 'environment'
};

export function buildAsset(THREE) {
  const grp = new THREE.Group();
  grp.name = 'tropical_beach_root';

  let seed = 5150;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Named Scene Groupings for clean hierarchy & layer toggling
  const skyGroup = new THREE.Group(); skyGroup.name = 'sky_and_clouds';
  const oceanGroup = new THREE.Group(); oceanGroup.name = 'ocean_waves';
  const sandGroup = new THREE.Group(); sandGroup.name = 'sand_and_dunes';
  const pierBoatsGroup = new THREE.Group(); pierBoatsGroup.name = 'pier_and_boats';
  const palmsHutGroup = new THREE.Group(); palmsHutGroup.name = 'palms_and_hut';

  grp.add(skyGroup, oceanGroup, sandGroup, pierBoatsGroup, palmsHutGroup);

  // 1. Procedural GLSL FBM Sky Dome (Day, Sunrise, Sunset, Golden, Rainy, Night + Sun Disk & Stars)
  const skyGeo = new THREE.SphereGeometry(210, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSkyZenith: { value: new THREE.Color(0.29, 0.57, 0.91) },
      uSkyMid: { value: new THREE.Color(0.55, 0.78, 0.96) },
      uSkyHorizon: { value: new THREE.Color(0.88, 0.95, 0.99) },
      uCloudBright: { value: new THREE.Color(1.0, 1.0, 0.99) },
      uCloudDark: { value: new THREE.Color(0.70, 0.79, 0.89) },
      uSunDir: { value: new THREE.Vector3(0.32, 0.52, -0.78).normalize() },
      uSunColor: { value: new THREE.Color(1.0, 0.95, 0.84) },
      uSunStrength: { value: 0.45 },
      uCloudOpacity: { value: 0.95 },
      uStarAmt: { value: 0.0 }
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSkyZenith;
      uniform vec3 uSkyMid;
      uniform vec3 uSkyHorizon;
      uniform vec3 uCloudBright;
      uniform vec3 uCloudDark;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunStrength;
      uniform float uCloudOpacity;
      uniform float uStarAmt;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 6; i++) {
          v += a * noise(p);
          p = rot * p * 2.03 + vec2(17.1, 31.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);

        vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.28, h));
        sky = mix(sky, uSkyZenith, smoothstep(0.22, 0.85, h));

        // Sun / Moon atmospheric glow & solar disk
        vec3 sDir = normalize(uSunDir);
        float sunDot = max(dot(d, sDir), 0.0);
        float sunHalo = pow(sunDot, 7.0) * 0.45 + pow(sunDot, 42.0) * 0.55;
        float sunDisk = smoothstep(0.9986, 0.9995, sunDot);
        sky += uSunColor * (sunHalo * uSunStrength + sunDisk * (0.65 + uSunStrength * 0.85));

        // Twinkling stars at night
        if (uStarAmt > 0.01 && d.y > 0.02) {
          vec2 starUV = floor(d.xz / (d.y + 0.35) * 140.0);
          float sh = hash(starUV);
          if (sh > 0.992) {
            float tw = 0.55 + 0.45 * sin(uTime * 2.4 + sh * 120.0);
            sky += vec3(0.9, 0.94, 1.0) * tw * uStarAmt * smoothstep(0.02, 0.25, d.y);
          }
        }

        // Perspective-correct FBM cumulus clouds with backlit sun rim
        if (d.y > 0.015) {
          vec2 uv = d.xz / (d.y + 0.14) * 1.35;
          uv += vec2(uTime * 0.012, uTime * 0.004);

          vec2 warp = vec2(fbm(uv * 0.8 + 1.3), fbm(uv * 0.8 + 7.9));
          float n = fbm(uv * 1.15 + warp * 0.55);
          float detail = fbm(uv * 3.4 - warp * 0.3);
          float density = smoothstep(0.46, 0.78, n * 0.82 + detail * 0.24);

          float lightSample = fbm(uv * 1.15 + warp * 0.55 + vec2(0.08, 0.08));
          float shade = clamp((n - lightSample) * 3.2 + 0.62, 0.0, 1.0);
          vec3 cloudCol = mix(uCloudDark, uCloudBright, shade);
          // Warm rim glow on clouds near the sun
          cloudCol += uSunColor * pow(sunDot, 5.0) * uSunStrength * 0.42;

          float horFade = smoothstep(0.015, 0.16, d.y);
          sky = mix(sky, cloudCol, density * horFade * uCloudOpacity);
        }

        // Horizon atmospheric mist
        float mist = exp(-abs(d.y) * 11.0);
        sky = mix(sky, uSkyHorizon, mist * 0.52);

        gl_FragColor = vec4(sky, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.position.set(0, 0, 6);
  skyGroup.add(skyDome);

  // 2. Mathematically Sculpted 3D Sand Dunes, Wind-Ripple Normal Map & Organic Shoreline
  const shoreZ = (x) => Math.sin(x * 0.13) * 0.65 + Math.cos(x * 0.29) * 0.30;
  const hash2 = (ix, iz) => {
    const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const vNoise2 = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz), b = hash2(ix + 1, iz);
    const c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  };
  const fbm2 = (x, z) => {
    let v = 0, a = 0.5, fx = x, fz = z;
    for (let i = 0; i < 4; i++) {
      v += a * vNoise2(fx, fz);
      const nx = fx * 0.8 - fz * 0.6, nz = fx * 0.6 + fz * 0.8;
      fx = nx * 2.02 + 11.3; fz = nz * 2.02 + 27.1;
      a *= 0.5;
    }
    return v;
  };
  const getSandY = (x, z) => {
    const sz = shoreZ(x);
    const d = z - sz;
    if (d < 0) return Math.max(-0.55, d * 0.22);
    const stageDist = Math.hypot(x * 0.55, (z - 1.5) * 0.85);
    const stageFlat = Math.min(1, Math.max(0, (stageDist - 2.4) / 4.2));
    const shoreSlope = Math.min(1, d / 3.0) * 0.16;
    const duneBase = Math.max(0, (d - 2.8) * 0.085);
    const ridge1 = 1.0 - Math.abs(Math.sin(x * 0.16 + fbm2(x * 0.08, z * 0.08) * 2.8));
    const ridge2 = 1.0 - Math.abs(Math.cos(z * 0.21 - x * 0.09 + fbm2(x * 0.12 + 4.1, z * 0.12) * 2.2));
    const dunes = (Math.pow(ridge1, 1.45) * 1.15 + Math.pow(ridge2, 1.6) * 0.65) * Math.min(1.8, Math.max(0, (d - 2.0) / 10.0));
    return shoreSlope + (duneBase + dunes) * stageFlat;
  };

  const mapSz = 512;
  const hField = new Float32Array(mapSz * mapSz);
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = mapSz; sandCanvas.height = mapSz;
  const sctx = sandCanvas.getContext('2d');
  const sImg = sctx.createImageData(mapSz, mapSz);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = mapSz; roughCanvas.height = mapSz;
  const rctx = roughCanvas.getContext('2d');
  const rImg = rctx.createImageData(mapSz, mapSz);

  for (let py = 0; py < mapSz; py++) {
    for (let px = 0; px < mapSz; px++) {
      const u = px / mapSz, v = py / mapSz;
      const warp = Math.sin(u * Math.PI * 4 + v * Math.PI * 2) * 0.35 + Math.cos(v * Math.PI * 6) * 0.2;
      const rip1 = 1.0 - Math.abs(Math.sin((u * 14.0 + v * 4.0 + warp) * Math.PI));
      const rip2 = 1.0 - Math.abs(Math.sin((u * 26.0 - v * 6.0 + warp * 1.4) * Math.PI));
      const grain = hash2(px * 1.37, py * 2.13);
      const hVal = Math.pow(rip1, 1.35) * 0.65 + Math.pow(rip2, 1.6) * 0.20 + grain * 0.15;
      const idx = py * mapSz + px;
      hField[idx] = hVal;

      const shade = 216 + Math.floor(hVal * 32 - grain * 14);
      const p4 = idx * 4;
      sImg.data[p4] = Math.min(255, shade + 18);
      sImg.data[p4 + 1] = Math.min(255, shade + 4);
      sImg.data[p4 + 2] = Math.min(255, shade - 22);
      sImg.data[p4 + 3] = 255;

      const rVal = grain > 0.94 ? 110 : Math.floor(205 + (1 - hVal) * 40);
      rImg.data[p4] = rVal; rImg.data[p4 + 1] = rVal; rImg.data[p4 + 2] = rVal; rImg.data[p4 + 3] = 255;
    }
  }
  sctx.putImageData(sImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = mapSz; normCanvas.height = mapSz;
  const nctx = normCanvas.getContext('2d');
  const nImg = nctx.createImageData(mapSz, mapSz);
  const nStrength = 4.2;
  for (let py = 0; py < mapSz; py++) {
    for (let px = 0; px < mapSz; px++) {
      const xm = (px - 1 + mapSz) % mapSz, xp = (px + 1) % mapSz;
      const ym = (py - 1 + mapSz) % mapSz, yp = (py + 1) % mapSz;
      const dx = (hField[py * mapSz + xp] - hField[py * mapSz + xm]) * nStrength;
      const dy = (hField[yp * mapSz + px] - hField[ym * mapSz + px]) * nStrength;
      const len = Math.hypot(dx, dy, 1.0);
      const p4 = (py * mapSz + px) * 4;
      nImg.data[p4] = Math.floor((-dx / len * 0.5 + 0.5) * 255);
      nImg.data[p4 + 1] = Math.floor((-dy / len * 0.5 + 0.5) * 255);
      nImg.data[p4 + 2] = Math.floor((1.0 / len * 0.5 + 0.5) * 255);
      nImg.data[p4 + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);

  const sandTex = new THREE.CanvasTexture(sandCanvas);
  sandTex.wrapS = THREE.RepeatWrapping; sandTex.wrapT = THREE.RepeatWrapping;
  sandTex.repeat.set(22, 8);
  sandTex.colorSpace = THREE.SRGBColorSpace;

  const sandNorm = new THREE.CanvasTexture(normCanvas);
  sandNorm.wrapS = THREE.RepeatWrapping; sandNorm.wrapT = THREE.RepeatWrapping;
  sandNorm.repeat.set(22, 8);

  const sandRough = new THREE.CanvasTexture(roughCanvas);
  sandRough.wrapS = THREE.RepeatWrapping; sandRough.wrapT = THREE.RepeatWrapping;
  sandRough.repeat.set(22, 8);

  const beachGeo = new THREE.PlaneGeometry(140, 30, 160, 56);
  beachGeo.rotateX(-Math.PI / 2);
  const bPos = beachGeo.attributes.position;
  const bCols = new Float32Array(bPos.count * 3);
  const cWet = new THREE.Color('#a88f70');
  const cDry = new THREE.Color('#f2e3cc');
  const cCrest = new THREE.Color('#faf0df');
  const cTrough = new THREE.Color('#d2b792');
  const tmpC = new THREE.Color();

  for (let i = 0; i < bPos.count; i++) {
    const wx = bPos.getX(i);
    const wz = bPos.getZ(i) + 12.5;
    const wy = getSandY(wx, wz);
    bPos.setY(i, wy);

    const dShore = wz - shoreZ(wx);
    const wetBlend = Math.min(1, Math.max(0, dShore / 2.2));
    const duneTone = Math.min(1, Math.max(0, wy / 1.4));
    tmpC.copy(cWet).lerp(cDry, wetBlend);
    if (dShore > 2.0) {
      tmpC.lerp(wy > 0.45 ? cCrest : cTrough, duneTone * 0.55);
    }
    bCols[i * 3] = tmpC.r;
    bCols[i * 3 + 1] = tmpC.g;
    bCols[i * 3 + 2] = tmpC.b;
  }
  beachGeo.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
  beachGeo.computeVertexNormals();

  const sandMat = new THREE.MeshStandardMaterial({
    map: sandTex,
    normalMap: sandNorm,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: sandRough,
    roughness: 0.92,
    metalness: 0.02,
    vertexColors: true
  });
  const beachPlane = new THREE.Mesh(beachGeo, sandMat);
  beachPlane.position.set(0, 0, 12.5);
  beachPlane.receiveShadow = true;
  sandGroup.add(beachPlane);

  // 3. Procedural GLSL Animated 3D Wave Ocean (Dynamic Sun/Moon Glint & Mood Colors)
  const seaMat = new THREE.ShaderMaterial({
    transparent: false,
    uniforms: {
      uTime: { value: 0 },
      uWaterShallow: { value: new THREE.Color('#52c4c7') },
      uWaterMid: { value: new THREE.Color('#2f8fb3') },
      uWaterDeep: { value: new THREE.Color('#246b94') },
      uSkyRefl: { value: new THREE.Color('#9ed2f2') },
      uSunDir: { value: new THREE.Vector3(0.32, 0.52, -0.78).normalize() },
      uSunColor: { value: new THREE.Color(1.0, 0.96, 0.86) },
      uSunSpecStrength: { value: 0.28 },
      uHorFogColor: { value: new THREE.Color('#cde6f7') }
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vWaveNormal;
      varying float vWaveHeight;

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float distFromShore = max(0.0, 3.0 - wp.z);
        float nearFade = smoothstep(0.3, 4.0, distFromShore);
        float farFade = 1.0 - smoothstep(26.0, 72.0, distFromShore);
        float ampScale = nearFade * farFade;

        float p1 = wp.z * 0.55 + wp.x * 0.12 + uTime * 1.45;
        float p2 = wp.z * 0.95 - wp.x * 0.22 + uTime * 1.85;
        float p3 = wp.z * 1.40 + wp.x * 0.35 + uTime * 2.25;
        float p4 = wp.z * 0.32 - wp.x * 0.08 + uTime * 1.05;

        float waveY = (sin(p1) * 0.048 + sin(p2) * 0.026 + sin(p3) * 0.014 + sin(p4) * 0.036) * ampScale;
        wp.y += waveY;

        float dHx = (cos(p1) * 0.048 * 0.12 - cos(p2) * 0.026 * 0.22 + cos(p3) * 0.014 * 0.35 - cos(p4) * 0.036 * 0.08) * ampScale;
        float dHz = (cos(p1) * 0.048 * 0.55 + cos(p2) * 0.026 * 0.95 + cos(p3) * 0.014 * 1.40 + cos(p4) * 0.036 * 0.32) * ampScale;

        vWaveNormal = normalize(vec3(-dHx, 1.0, -dHz));
        vWaveHeight = waveY;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uWaterShallow;
      uniform vec3 uWaterMid;
      uniform vec3 uWaterDeep;
      uniform vec3 uSkyRefl;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunSpecStrength;
      uniform vec3 uHorFogColor;
      varying vec3 vWorldPos;
      varying vec3 vWaveNormal;
      varying float vWaveHeight;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float distFromShore = max(0.0, 3.0 - p.y);

        vec3 waterCol = mix(uWaterShallow, uWaterMid, smoothstep(0.5, 14.0, distFromShore));
        waterCol = mix(waterCol, uWaterDeep, smoothstep(14.0, 62.0, distFromShore));

        float r1 = noise(vec2(p.x * 0.85 + uTime * 0.28, p.y * 1.45 + uTime * 0.55));
        float r2 = noise(vec2(p.x * 1.85 - uTime * 0.22, p.y * 2.80 + uTime * 0.72));
        float distFade = 1.0 - smoothstep(18.0, 68.0, distFromShore);
        vec3 rippleN = vec3((r1 - 0.5) * 0.065, 0.0, (r2 - 0.5) * 0.075) * (0.35 + 0.65 * distFade);
        vec3 N = normalize(vWaveNormal + rippleN);

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 sDir = normalize(uSunDir);

        float crest = smoothstep(-0.06, 0.09, vWaveHeight);
        waterCol = mix(waterCol * 0.90, mix(waterCol, uWaterShallow, 0.38), crest);

        float fresnel = pow(1.0 - max(dot(viewDir, N), 0.0), 3.8);
        waterCol = mix(waterCol, uSkyRefl, clamp(fresnel * 0.48 + 0.08, 0.0, 0.52));

        vec3 halfVec = normalize(sDir + viewDir);
        float spec = pow(max(dot(N, halfVec), 0.0), 110.0);
        float broadGlint = pow(max(dot(N, halfVec), 0.0), 22.0) * 0.10;
        waterCol += uSunColor * (spec * uSunSpecStrength + broadGlint * uSunSpecStrength) * (0.3 + 0.7 * distFade);

        float surfPhase = distFromShore * 0.42 - uTime * 0.45;
        float surfBand = smoothstep(0.76, 0.98, sin(surfPhase * 6.28318)) * smoothstep(6.2, 0.4, distFromShore);
        float edgeFoam = smoothstep(0.45, 0.0, abs(distFromShore - (0.45 + sin(uTime * 1.5 + p.x * 0.32) * 0.22)));
        float foamNoise = smoothstep(0.30, 0.75, r1 * 0.65 + r2 * 0.35);
        float totalSurf = clamp((surfBand * 0.52 + edgeFoam * 0.85) * foamNoise, 0.0, 0.86);
        waterCol = mix(waterCol, mix(vec3(0.95, 0.99, 1.0), uSunColor, 0.14), totalSurf);

        float horFog = smoothstep(45.0, 128.0, distFromShore);
        waterCol = mix(waterCol, uHorFogColor, horFog * 0.55);

        gl_FragColor = vec4(waterCol, 1.0);
      }
    `
  });
  const oceanPlane = new THREE.Mesh(new THREE.PlaneGeometry(320, 140, 180, 96), seaMat);
  oceanPlane.rotation.x = -Math.PI / 2;
  oceanPlane.position.set(0, -0.02, -71);
  oceanGroup.add(oceanPlane);

  // 4. Long White Pier / Jetty with Gazebos + Distant Sailboats + Shore Boats
  const pierGroup = new THREE.Group();
  pierGroup.position.set(0, 0, -22);
  const deckMat = new THREE.MeshStandardMaterial({ color: '#eae6df', roughness: 0.8 });
  const postMat = new THREE.MeshStandardMaterial({ color: '#c4bcb0', roughness: 0.85 });

  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(72, 0.16, 1.3), deckMat);
  pierDeck.position.y = 0.75;
  pierGroup.add(pierDeck);

  for (let x = -34; x <= 34; x += 2.2) {
    for (const pz of [-0.5, 0.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.1, 6), postMat);
      post.position.set(x, 0.35, pz);
      pierGroup.add(post);
    }
  }

  for (const gx of [-16, 15]) {
    const gz = new THREE.Group();
    gz.position.set(gx, 0.82, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.85, 4), new THREE.MeshStandardMaterial({ color: '#f8f9fa', roughness: 0.7 }));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.45;
    gz.add(roof);
    for (const [px, pzz] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), deckMat);
      col.position.set(px, 0.55, pzz);
      gz.add(col);
    }
    pierGroup.add(gz);
  }
  pierBoatsGroup.add(pierGroup);

  const sailboats = [];
  const addSailboat = (x, z, sc = 1) => {
    const sb = new THREE.Group();
    sb.position.set(x, 0, z);
    sb.scale.setScalar(sc);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.48), new THREE.MeshStandardMaterial({ color: '#f4f5f6', roughness: 0.6 }));
    hull.position.y = 0.14;
    sb.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.2, 6), postMat);
    mast.position.y = 1.2;
    sb.add(mast);
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0); sailShape.lineTo(0.95, 0); sailShape.lineTo(0, 1.85); sailShape.closePath();
    const sail = new THREE.Mesh(
      new THREE.ShapeGeometry(sailShape),
      new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.8 })
    );
    sail.position.set(0.03, 0.42, 0);
    sb.add(sail);
    pierBoatsGroup.add(sb);
    sailboats.push({ mesh: sb, baseZ: z });
  };
  addSailboat(-6.5, -19.5, 1.15);
  addSailboat(3.5, -20.2, 0.95);
  addSailboat(-22, -25, 0.85);

  const addShoreBoat = (x, z, rotY, hullCol = '#f2efe9', trimCol = '#4f6d63') => {
    const b = new THREE.Group();
    b.position.set(x, getSandY(x, z), z);
    b.rotation.y = rotY;
    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.35, 2.4, 8, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: hullCol, roughness: 0.75 })
    );
    hull.rotation.z = Math.PI / 2;
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.0, 0.75, 1.2);
    hull.position.y = 0.28;
    hull.castShadow = true; hull.receiveShadow = true;
    b.add(hull);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.08, 0.78), new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.8 }));
    rim.position.y = 0.42;
    rim.castShadow = true;
    b.add(rim);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.72), new THREE.MeshStandardMaterial({ color: '#8a5d3b', roughness: 0.85 }));
    seat.position.set(0, 0.38, 0);
    b.add(seat);
    pierBoatsGroup.add(b);
  };
  addShoreBoat(-4.2, 3.8, 0.25, '#f0ece4', '#3f6359');
  addShoreBoat(5.2, 4.8, -0.35, '#ede7de', '#7c4e2d');

  // 5. Palms & Nipa Hut Grouping
  const hut = new THREE.Group();
  hut.position.set(6.8, getSandY(6.8, 5.2) - 0.05, 5.2);
  const hutRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 1.35, 8),
    new THREE.MeshStandardMaterial({ color: '#7a6248', roughness: 0.96 })
  );
  hutRoof.position.y = 2.45;
  hutRoof.castShadow = true;
  hut.add(hutRoof);
  for (const [px, pz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 6), new THREE.MeshStandardMaterial({ color: '#6b4d34', roughness: 0.9 }));
    pole.position.set(px, 0.95, pz);
    pole.castShadow = true;
    hut.add(pole);
  }
  palmsHutGroup.add(hut);

  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 128; barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d');
  bctx.fillStyle = '#8b7b6b';
  bctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 10) {
    bctx.fillStyle = '#a39382'; bctx.fillRect(0, y, 128, 3);
    bctx.fillStyle = '#4f4135'; bctx.fillRect(0, y + 6, 128, 2.5);
  }
  const barkTex = new THREE.CanvasTexture(barkCanvas);
  barkTex.wrapS = THREE.RepeatWrapping; barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.repeat.set(1, 5);
  barkTex.colorSpace = THREE.SRGBColorSpace;
  const palmBarkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.9 });

  const frondCanvas = document.createElement('canvas');
  frondCanvas.width = 256; frondCanvas.height = 128;
  const fctx = frondCanvas.getContext('2d');
  fctx.clearRect(0, 0, 256, 128);
  fctx.strokeStyle = '#4e7023'; fctx.lineWidth = 3;
  fctx.beginPath(); fctx.moveTo(4, 64); fctx.lineTo(248, 64); fctx.stroke();
  const fCols = ['#2a5215', '#3c6e1e', '#518727', '#6a9c32'];
  for (let i = 0; i < 38; i++) {
    const t = i / 37;
    const x = 8 + t * 236;
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const len = 14 + env * 48;
    for (const side of [-1, 1]) {
      fctx.save();
      fctx.translate(x, 64);
      fctx.rotate(side * (0.68 + t * 0.4));
      fctx.beginPath();
      fctx.moveTo(0, 0);
      fctx.quadraticCurveTo(len * 0.45, -2.5, len, 0);
      fctx.quadraticCurveTo(len * 0.45, 2.5, 0, 0);
      fctx.fillStyle = fCols[i % fCols.length];
      fctx.fill();
      fctx.restore();
    }
  }
  const frondTex = new THREE.CanvasTexture(frondCanvas);
  frondTex.colorSpace = THREE.SRGBColorSpace;
  const frondMat = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.78 });

  const makeFrondGeo = (len, wid, droop) => {
    const g = new THREE.PlaneGeometry(len, wid, 8, 2);
    g.translate(len / 2, 0, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), t = x / len;
      p.setZ(i, Math.sin(t * Math.PI * 0.65) * 0.32 - Math.pow(t, 2.0) * droop - Math.abs(y) * 0.28);
    }
    g.rotateX(-Math.PI / 2);
    g.computeVertexNormals();
    return g;
  };

  const palmCrowns = [];
  const addBeachPalm = (bx, bz, leanX, leanZ, h, sc = 1.0) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(bx, getSandY(bx, bz) - 0.05, bz);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.25, h * 0.35, leanZ * 0.25),
      new THREE.Vector3(leanX * 0.65, h * 0.72, leanZ * 0.65),
      new THREE.Vector3(leanX, h, leanZ)
    ]);
    const tGeo = new THREE.TubeGeometry(curve, 36, 0.14 * sc, 8, false);
    const pos = tGeo.attributes.position;
    const v = new THREE.Vector3(), cPt = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = Math.min(1, Math.max(0, v.y / h));
      curve.getPointAt(t, cPt);
      const ringWave = 1.0 + 0.08 * ((t * 32) % 1);
      v.sub(cPt).multiplyScalar((1.25 - t * 0.65) * ringWave).add(cPt);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    tGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, palmBarkMat);
    tMesh.castShadow = true;
    pGrp.add(tMesh);

    const cr = new THREE.Group();
    cr.position.set(leanX, h, leanZ);
    pGrp.add(cr);
    palmCrowns.push(cr);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.10 * sc, 8, 6), new THREE.MeshStandardMaterial({ color: '#6b912b', roughness: 0.55 }));
      nut.position.set(Math.cos(a) * 0.14 * sc, -0.06, Math.sin(a) * 0.14 * sc);
      cr.add(nut);
    }
    const fGeo1 = makeFrondGeo(2.0 * sc, 1.05 * sc, 0.72 * sc);
    const fGeo2 = makeFrondGeo(2.3 * sc, 1.18 * sc, 1.05 * sc);
    for (let i = 0; i < 18; i++) {
      const fh = new THREE.Group();
      fh.rotation.y = (i / 18) * Math.PI * 2 + rand() * 0.3;
      const fm = new THREE.Mesh(i < 7 ? fGeo1 : fGeo2, frondMat);
      fm.rotation.z = i < 7 ? 0.45 : 0.08;
      fm.castShadow = true;
      fh.add(fm);
      cr.add(fh);
    }
    palmsHutGroup.add(pGrp);
  };

  addBeachPalm(-3.4, 5.8, 0.7, -0.2, 5.4, 1.0);
  addBeachPalm(4.6, 3.2, -0.4, 0.2, 2.7, 0.68);
  addBeachPalm(7.8, 7.5, -0.8, -0.2, 5.0, 0.95);
  addBeachPalm(-7.5, 8.2, 0.9, -0.1, 4.8, 0.9);

  // Mood presets for Sunrise, Sunset, Golden, Rainy, Night, Day
  const MOODS = {
    day: {
      skyZenith: '#4a91e8', skyMid: '#8cc7f5', skyHorizon: '#e0f2fc',
      cloudBright: '#fffffd', cloudDark: '#b3c9e3',
      sunDir: [0.32, 0.52, -0.78], sunColor: '#fff4de', sunStrength: 0.40, cloudOpacity: 0.95, starAmt: 0.0,
      waterShallow: '#52c4c7', waterMid: '#2f8fb3', waterDeep: '#246b94',
      skyRefl: '#9ed2f2', sunSpec: 0.28, horFog: '#cde6f7'
    },
    sunrise: {
      skyZenith: '#4b63a6', skyMid: '#d98ca3', skyHorizon: '#ffc294',
      cloudBright: '#ffe3bd', cloudDark: '#b58ca6',
      sunDir: [0.38, 0.14, -0.91], sunColor: '#ffba73', sunStrength: 1.10, cloudOpacity: 0.92, starAmt: 0.0,
      waterShallow: '#42a3a6', waterMid: '#2d6d8f', waterDeep: '#1f4970',
      skyRefl: '#ebad9d', sunSpec: 0.48, horFog: '#f2bfa6'
    },
    sunset: {
      skyZenith: '#28265c', skyMid: '#a84778', skyHorizon: '#ff7038',
      cloudBright: '#ffb26b', cloudDark: '#6e395d',
      sunDir: [-0.28, 0.11, -0.95], sunColor: '#ff7b3b', sunStrength: 1.25, cloudOpacity: 0.94, starAmt: 0.15,
      waterShallow: '#2f848a', waterMid: '#235275', waterDeep: '#173254',
      skyRefl: '#e38062', sunSpec: 0.55, horFog: '#e88a66'
    },
    golden: {
      skyZenith: '#3b6ca8', skyMid: '#c48f82', skyHorizon: '#ffd194',
      cloudBright: '#ffe5bd', cloudDark: '#9e8287',
      sunDir: [0.18, 0.19, -0.96], sunColor: '#ffca7a', sunStrength: 0.95, cloudOpacity: 0.93, starAmt: 0.0,
      waterShallow: '#45abae', waterMid: '#286f91', waterDeep: '#1c4a6e',
      skyRefl: '#e8c39b', sunSpec: 0.42, horFog: '#edc89d'
    },
    rainy: {
      skyZenith: '#4a5a6e', skyMid: '#728499', skyHorizon: '#9fb0c2',
      cloudBright: '#b8c4d1', cloudDark: '#576578',
      sunDir: [0.2, 0.45, -0.8], sunColor: '#c8d6e6', sunStrength: 0.08, cloudOpacity: 0.98, starAmt: 0.0,
      waterShallow: '#397b82', waterMid: '#255666', waterDeep: '#1b3d4c',
      skyRefl: '#93a4b5', sunSpec: 0.12, horFog: '#9cadbc'
    },
    evening: {
      skyZenith: '#070b1a', skyMid: '#121d3b', skyHorizon: '#23345c',
      cloudBright: '#36486e', cloudDark: '#131b30',
      sunDir: [0.22, 0.28, -0.93], sunColor: '#c7dcff', sunStrength: 0.65, cloudOpacity: 0.72, starAmt: 1.0,
      waterShallow: '#1b5061', waterMid: '#12344f', waterDeep: '#0b2038',
      skyRefl: '#2c4169', sunSpec: 0.36, horFog: '#223154'
    }
  };

  grp.userData.groups = {
    sky: skyGroup,
    ocean: oceanGroup,
    sand: sandGroup,
    pierBoats: pierBoatsGroup,
    palmsHut: palmsHutGroup
  };

  grp.userData.setGroupVisible = (key, visible) => {
    if (grp.userData.groups[key]) grp.userData.groups[key].visible = !!visible;
  };

  grp.userData.setMood = (mode) => {
    const p = MOODS[mode] || MOODS.day;
    skyMat.uniforms.uSkyZenith.value.set(p.skyZenith);
    skyMat.uniforms.uSkyMid.value.set(p.skyMid);
    skyMat.uniforms.uSkyHorizon.value.set(p.skyHorizon);
    skyMat.uniforms.uCloudBright.value.set(p.cloudBright);
    skyMat.uniforms.uCloudDark.value.set(p.cloudDark);
    skyMat.uniforms.uSunDir.value.set(...p.sunDir).normalize();
    skyMat.uniforms.uSunColor.value.set(p.sunColor);
    skyMat.uniforms.uSunStrength.value = p.sunStrength;
    skyMat.uniforms.uCloudOpacity.value = p.cloudOpacity;
    skyMat.uniforms.uStarAmt.value = p.starAmt;

    seaMat.uniforms.uWaterShallow.value.set(p.waterShallow);
    seaMat.uniforms.uWaterMid.value.set(p.waterMid);
    seaMat.uniforms.uWaterDeep.value.set(p.waterDeep);
    seaMat.uniforms.uSkyRefl.value.set(p.skyRefl);
    seaMat.uniforms.uSunDir.value.set(...p.sunDir).normalize();
    seaMat.uniforms.uSunColor.value.set(p.sunColor);
    seaMat.uniforms.uSunSpecStrength.value = p.sunSpec;
    seaMat.uniforms.uHorFogColor.value.set(p.horFog);
  };

  grp.userData.update = (t) => {
    skyMat.uniforms.uTime.value = t;
    seaMat.uniforms.uTime.value = t;
    sailboats.forEach((b, idx) => {
      b.mesh.position.y = Math.sin(t * 1.8 + idx * 1.7) * 0.10;
      b.mesh.rotation.z = Math.sin(t * 1.5 + idx * 2.1) * 0.04;
      b.mesh.rotation.x = Math.cos(t * 1.3 + idx) * 0.025;
    });
    palmCrowns.forEach((c, idx) => {
      c.rotation.z = Math.sin(t * 1.1 + idx) * 0.025;
    });
  };

  return grp;
}
