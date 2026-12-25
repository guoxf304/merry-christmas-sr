import * as THREE from 'three';

const COSMOS_DOME_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Seamless 360-degree Dreamy Starry Cosmos & Violet-Sapphire Milky Way Nebula Dome (LINEAR RGB)
const COSMOS_DOME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uNebulaIntensity;
  uniform float uGroundGlow;
  varying vec3 vDir;

  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash3(i + vec3(0, 0, 0)), hash3(i + vec3(1, 0, 0)), f.x),
        mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
        mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p = p * 2.04 + vec3(2.3, 7.1, 3.7);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float elev = dir.y;

    // Deep velvety obsidian-indigo cosmic night base (LINEAR RGB)
    vec3 zenithCol = vec3(0.0014, 0.0018, 0.0095);
    vec3 midCol    = vec3(0.0034, 0.0042, 0.0195);
    vec3 horizCol  = vec3(0.0058, 0.0064, 0.0285);
    vec3 nadirCol  = vec3(0.0016, 0.0020, 0.0105);

    vec3 col = mix(midCol, zenithCol, smoothstep(0.15, 0.85, elev));
    col = mix(horizCol, col, smoothstep(-0.08, 0.25, elev));
    col = mix(nadirCol, col, smoothstep(-0.38, -0.02, elev));

    // Tilted 360-degree galactic Milky Way plane wrapping smoothly around the entire universe
    vec3 galNormal = normalize(vec3(0.28, 0.88, -0.38));
    float galDist = abs(dot(dir, galNormal));
    float milkyBand = exp(-galDist * galDist * 7.5);

    // Slow drifting 3D volumetric interstellar nebula clouds (domain-warped FBM — 100% seamless!)
    vec3 drift = vec3(uTime * 0.006, -uTime * 0.004, uTime * 0.005);
    vec3 q = dir * 2.4 + drift;
    float warp = fbm3(q);
    float cloudMain = fbm3(dir * 3.1 + vec3(warp * 1.45) - drift * 0.6);
    float cloudFine = fbm3(dir * 6.2 - vec3(warp * 1.1) + drift * 0.9);

    // Soft sculpted nebula wisps concentrated along the galactic sweep & mid-sky
    float wispA = smoothstep(0.38, 0.82, cloudMain) * (0.45 + 0.85 * milkyBand);
    float wispB = smoothstep(0.46, 0.86, cloudFine) * (0.32 + 0.72 * milkyBand);
    float horizonMist = exp(-pow((elev - 0.02) * 3.8, 2.0)) * smoothstep(0.32, 0.78, cloudMain);

    // Dreamy royal-violet, twilight-sapphire & delicate rose-amethyst cosmic nebula palette
    vec3 royalViolet  = vec3(0.068, 0.022, 0.185);
    vec3 sapphireBlue = vec3(0.018, 0.048, 0.175);
    vec3 softAmethyst = vec3(0.115, 0.032, 0.165);
    vec3 stardustMist = vec3(0.045, 0.062, 0.145);

    vec3 nebula = mix(sapphireBlue, royalViolet, smoothstep(0.35, 0.75, warp)) * wispA * 0.65
                + softAmethyst * wispB * 0.42
                + stardustMist * horizonMist * 0.36;

    // Gentle compression so nebula stays velvety dreamy & never blows out bloom
    nebula = nebula / (1.0 + nebula * 1.6);
    col += nebula * uNebulaIntensity;

    // Subtle cosmic stardust floor warmth right beneath the tree galaxy ring
    float floorWarm = exp(-pow((elev + 0.22) * 5.2, 2.0)) * 0.020 * uGroundGlow;
    col += vec3(0.75, 0.42, 0.22) * floorWarm;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createAuroraSky(textures) {
  const group = new THREE.Group();

  // 1. Seamless 360-Degree Dreamy Starry Nebula Cosmos Dome
  const cosmosUniforms = {
    uTime: { value: 0 },
    uNebulaIntensity: { value: 0.88 },
    uGroundGlow: { value: 0.0 },
  };
  const skyGeo = new THREE.SphereGeometry(56, 72, 44);
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: COSMOS_DOME_VERT,
    fragmentShader: COSMOS_DOME_FRAG,
    uniforms: cosmosUniforms,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyMesh);

  // 1b. Dreamy Distant Ringed Celestial Planet (Saturn-style lavender jewel in upper-right sky)
  const planetGroup = new THREE.Group();
  planetGroup.position.set(6.8, 4.15, -16.5);
  planetGroup.rotation.set(0.32, -0.25, 0.34);
  group.add(planetGroup);

  const planetGeo = new THREE.SphereGeometry(0.76, 32, 32);
  const planetMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        vec3 L = normalize(vec3(-0.65, 0.55, 0.52));
        float diff = smoothstep(-0.25, 0.9, dot(N, L));
        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
        vec3 shadowCol = vec3(0.032, 0.018, 0.078);
        vec3 litCol = vec3(0.24, 0.14, 0.42);
        vec3 rimCol = vec3(0.55, 0.38, 0.78);
        vec3 col = mix(shadowCol, litCol, diff) + rimCol * rim * 0.55;
        gl_FragColor = vec4(col, 0.96);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
  planetGroup.add(new THREE.Mesh(planetGeo, planetMat));

  const pRingGeo = new THREE.RingGeometry(1.02, 1.78, 96);
  pRingGeo.rotateX(Math.PI / 2);
  const pRingMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      void main() {
        float r = length(vPos.xz);
        float innerBand = exp(-pow((r - 1.24) * 14.0, 2.0)) * 0.85;
        float outerBand = exp(-pow((r - 1.56) * 16.0, 2.0)) * 0.65;
        float fineRing = exp(-pow((r - 1.72) * 32.0, 2.0)) * 0.45;
        float alpha = clamp(innerBand + outerBand + fineRing, 0.0, 1.0) * 0.65;
        vec3 col = mix(vec3(0.32, 0.24, 0.58), vec3(0.68, 0.54, 0.88), innerBand);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  planetGroup.add(new THREE.Mesh(pRingGeo, pRingMat));

  const planetGlowMat = new THREE.SpriteMaterial({
    map: textures.glow,
    color: new THREE.Color('#7c5ad8'),
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const planetGlow = new THREE.Sprite(planetGlowMat);
  planetGlow.scale.set(4.2, 4.2, 1);
  planetGroup.add(planetGlow);

  // 2. Ultra-Rich 360-Degree Spherical Diamond Starfield (5,200 twinkling cosmic stars!)
  const starCount = 5200;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);

  const starPalette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#d2e8ff'),
    new THREE.Color('#ffeac2'),
    new THREE.Color('#c8d4ff'),
    new THREE.Color('#ffdce8'),
    new THREE.Color('#b8f0ff'),
  ];

  for (let i = 0; i < starCount; i++) {
    // Full 360 sphere with extra galactic density around mid-sky & upper dome
    const u = Math.random() * 1.65 - 0.65; // -0.65 .. +1.0
    const theta = Math.random() * Math.PI * 2;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 32 + Math.random() * 19;

    starPos[i * 3] = sinPhi * Math.cos(theta) * r;
    starPos[i * 3 + 1] = u * r;
    starPos[i * 3 + 2] = sinPhi * Math.sin(theta) * r;

    const c = starPalette[Math.floor(Math.random() * starPalette.length)];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;

    starSizes[i] = 0.55 + Math.pow(Math.random(), 2.9) * 2.8;
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

  const starUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uOpacity: { value: 0.94 },
  };

  const starMat = new THREE.ShaderMaterial({
    uniforms: starUniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = aColor;
        vTwinkle = 0.38 + 0.62 * sin(uTime * (1.2 + fract(aPhase) * 2.6) + aPhase * 6.28);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (24.0 / max(-mvPosition.z, 4.0)) * (0.72 + 0.38 * vTwinkle);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 26.0);
        float halo = smoothstep(0.5, 0.0, d) * 0.22;
        float alpha = (core + halo) * vTwinkle * uOpacity;
        gl_FragColor = vec4(vColor * 0.85, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const starPoints = new THREE.Points(starGeo, starMat);
  group.add(starPoints);

  // 2b. Crisp 4-Point Sparkling Hero Stars dotted around the 360° cosmos (like the reference video!)
  const heroStarCount = 160;
  const heroPos = new Float32Array(heroStarCount * 3);
  const heroCol = new Float32Array(heroStarCount * 3);
  const heroSizes = new Float32Array(heroStarCount);
  const heroPhases = new Float32Array(heroStarCount);

  for (let i = 0; i < heroStarCount; i++) {
    const u = Math.random() * 1.15 - 0.15; // mostly upper sky & horizon
    const theta = Math.random() * Math.PI * 2;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 30 + Math.random() * 16;

    heroPos[i * 3] = sinPhi * Math.cos(theta) * r;
    heroPos[i * 3 + 1] = u * r;
    heroPos[i * 3 + 2] = sinPhi * Math.sin(theta) * r;

    const c =
      Math.random() < 0.55
        ? new THREE.Color('#eef6ff')
        : Math.random() < 0.85
          ? new THREE.Color('#ffe8bc')
          : new THREE.Color('#dcd0ff');
    heroCol[i * 3] = c.r;
    heroCol[i * 3 + 1] = c.g;
    heroCol[i * 3 + 2] = c.b;
    heroSizes[i] = 7.5 + Math.random() * 8.5;
    heroPhases[i] = Math.random() * Math.PI * 2;
  }

  const heroGeo = new THREE.BufferGeometry();
  heroGeo.setAttribute('position', new THREE.BufferAttribute(heroPos, 3));
  heroGeo.setAttribute('aColor', new THREE.BufferAttribute(heroCol, 3));
  heroGeo.setAttribute('aSize', new THREE.BufferAttribute(heroSizes, 1));
  heroGeo.setAttribute('aPhase', new THREE.BufferAttribute(heroPhases, 1));

  const heroUniforms = {
    uTime: { value: 0 },
    uMap: { value: textures.starFlare },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const heroMat = new THREE.ShaderMaterial({
    uniforms: heroUniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTw;
      void main() {
        vColor = aColor;
        vTw = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.4 + fract(aPhase) * 2.2) + aPhase * 8.0), 2.5);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (22.0 / max(-mv.z, 4.0)) * (0.65 + 0.55 * vTw);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying vec3 vColor;
      varying float vTw;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(vColor, tex.a * vTw * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  group.add(new THREE.Points(heroGeo, heroMat));

  // 3. Delicate 6-Pointed Crystalline Snowflakes (360 volume around tree)
  const crystalCount = 260;
  const crystalPos = new Float32Array(crystalCount * 3);
  const crystalSpeeds = new Float32Array(crystalCount);
  const crystalSizes = new Float32Array(crystalCount);
  const crystalPhases = new Float32Array(crystalCount);

  for (let i = 0; i < crystalCount; i++) {
    const r = 1.8 + Math.random() * 14.5;
    const ang = Math.random() * Math.PI * 2;
    crystalPos[i * 3] = Math.cos(ang) * r;
    crystalPos[i * 3 + 1] = (Math.random() - 0.5) * 15 + 1.0;
    crystalPos[i * 3 + 2] = Math.sin(ang) * r;
    crystalSpeeds[i] = 0.24 + Math.random() * 0.38;
    crystalSizes[i] = 2.4 + Math.pow(Math.random(), 1.8) * 4.8;
    crystalPhases[i] = Math.random() * Math.PI * 2;
  }

  const crystalGeo = new THREE.BufferGeometry();
  crystalGeo.setAttribute('position', new THREE.BufferAttribute(crystalPos, 3));
  crystalGeo.setAttribute('aSize', new THREE.BufferAttribute(crystalSizes, 1));
  crystalGeo.setAttribute('aPhase', new THREE.BufferAttribute(crystalPhases, 1));

  const crystalUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: textures.snowflake },
    uOpacity: { value: 0.0 },
  };

  const crystalMat = new THREE.ShaderMaterial({
    uniforms: crystalUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vAngle;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vAlpha = 0.32 + 0.28 * sin(uTime * 1.5 + aPhase);
        vAngle = uTime * (0.25 + fract(aPhase) * 0.35) + aPhase;
        gl_PointSize = aSize * uPixelRatio * (11.5 / max(-mv.z, 2.0));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vAlpha;
      varying float vAngle;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float c = cos(vAngle);
        float s = sin(vAngle);
        vec2 rUv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c) + 0.5;
        if (rUv.x < 0.0 || rUv.x > 1.0 || rUv.y < 0.0 || rUv.y > 1.0) discard;
        vec4 tex = texture2D(uMap, rUv);
        gl_FragColor = vec4(vec3(0.78, 0.88, 1.0), tex.a * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const crystalPoints = new THREE.Points(crystalGeo, crystalMat);
  group.add(crystalPoints);

  // 4. Dreamy Soft Bokeh Snow & Warm Champagne Stardust Orbs (360 volume)
  const snowCount = 660;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowSizes = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  const snowWarm = new Float32Array(snowCount);

  for (let i = 0; i < snowCount; i++) {
    const r = 1.8 + Math.random() * 17.5;
    const ang = Math.random() * Math.PI * 2;
    snowPos[i * 3] = Math.cos(ang) * r;
    snowPos[i * 3 + 1] = (Math.random() - 0.5) * 16 + 1.0;
    snowPos[i * 3 + 2] = Math.sin(ang) * r;

    const isBokeh = Math.random() < 0.1;
    snowSpeeds[i] = isBokeh ? 0.16 + Math.random() * 0.2 : 0.28 + Math.random() * 0.44;
    snowSizes[i] = isBokeh ? 8.0 + Math.random() * 11.0 : 1.0 + Math.random() * 2.1;
    snowPhases[i] = Math.random() * Math.PI * 2;
    snowWarm[i] = Math.random() < 0.3 ? 1.0 : 0.0;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  snowGeo.setAttribute('aSize', new THREE.BufferAttribute(snowSizes, 1));
  snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(snowPhases, 1));
  snowGeo.setAttribute('aWarm', new THREE.BufferAttribute(snowWarm, 1));

  const snowUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: textures.bokeh },
    uOpacity: { value: 0.0 },
  };

  const snowMat = new THREE.ShaderMaterial({
    uniforms: snowUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute float aWarm;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vWarm;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float isLarge = step(6.5, aSize);
        vWarm = aWarm;
        vAlpha = mix(0.40, 0.065, isLarge) * (0.68 + 0.32 * sin(uTime * 1.4 + aPhase));
        gl_PointSize = aSize * uPixelRatio * (10.5 / max(-mvPosition.z, 2.0));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vAlpha;
      varying float vWarm;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        vec3 col = mix(vec3(0.62, 0.72, 0.94), vec3(0.95, 0.74, 0.36), vWarm);
        gl_FragColor = vec4(col, tex.a * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const snowPoints = new THREE.Points(snowGeo, snowMat);
  group.add(snowPoints);

  // 5. Gently Rising Golden Firefly Embers (360 around the tree)
  const emberCount = 170;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  const emberSizes = new Float32Array(emberCount);

  for (let i = 0; i < emberCount; i++) {
    const r = 1.4 + Math.pow(Math.random(), 0.75) * 4.8;
    const ang = Math.random() * Math.PI * 2;
    const y = -2.2 + Math.random() * 6.8;
    emberPos[i * 3] = Math.cos(ang) * r;
    emberPos[i * 3 + 1] = y;
    emberPos[i * 3 + 2] = Math.sin(ang) * r;
    emberSeeds.push({
      r,
      ang,
      speedY: 0.16 + Math.random() * 0.26,
      sway: 0.25 + Math.random() * 0.52,
      phase: Math.random() * Math.PI * 2,
    });
    emberSizes[i] = 1.3 + Math.random() * 2.5;
  }

  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  emberGeo.setAttribute('aSize', new THREE.BufferAttribute(emberSizes, 1));
  const emberUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const emberMat = new THREE.ShaderMaterial({
    uniforms: emberUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vFade;
      void main() {
        float hFade = smoothstep(-2.3, -1.0, position.y) * (1.0 - smoothstep(2.6, 4.8, position.y));
        float pulse = 0.55 + 0.45 * sin(uTime * 3.2 + position.x * 4.0 + position.y * 3.0);
        vFade = hFade * pulse;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (14.0 / max(-mv.z, 1.5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vFade;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 22.0);
        gl_FragColor = vec4(vec3(1.15, 0.78, 0.28), core * vFade * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const emberPoints = new THREE.Points(emberGeo, emberMat);
  group.add(emberPoints);

  // 6. 360-Degree Shooting Stars / Meteors across the cosmos dome
  const meteors = [];
  for (let i = 0; i < 4; i++) {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(6);
    const colors = new Float32Array([0.98, 0.96, 0.92, 0.28, 0.52, 0.92]);
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(geom, mat);
    group.add(line);

    meteors.push({
      line,
      active: false,
      age: 0,
      duration: 0.75,
      cooldown: 1.2 + i * 1.8 + Math.random() * 1.8,
      start: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      speed: 18,
      tailLen: 2.8,
    });
  }

  function spawnMeteor(m) {
    const az = Math.random() * Math.PI * 2;
    const r = 24 + Math.random() * 8;
    const y = 6.0 + Math.random() * 8.0;
    m.start.set(Math.cos(az) * r, y, Math.sin(az) * r);
    const tangX = -Math.sin(az) * (Math.random() < 0.5 ? 1 : -1);
    const tangZ = Math.cos(az) * (Math.random() < 0.5 ? 1 : -1);
    m.dir.set(tangX, -0.42 - Math.random() * 0.25, tangZ).normalize();
    m.speed = 15 + Math.random() * 9;
    m.tailLen = 2.4 + Math.random() * 2.0;
    m.duration = 0.55 + Math.random() * 0.42;
    m.age = 0;
    m.active = true;
  }

  function update(dt, elapsed, timelineT) {
    cosmosUniforms.uTime.value = elapsed;
    starUniforms.uTime.value = elapsed;
    heroUniforms.uTime.value = elapsed;
    snowUniforms.uTime.value = elapsed;
    crystalUniforms.uTime.value = elapsed;
    emberUniforms.uTime.value = elapsed;

    planetGroup.rotation.y = elapsed * 0.05;
    cosmosUniforms.uNebulaIntensity.value = 0.85 + 0.15 * THREE.MathUtils.smoothstep(timelineT, 2.5, 6.5);
    cosmosUniforms.uGroundGlow.value = 0.35 + 0.65 * THREE.MathUtils.smoothstep(timelineT, 2.4, 5.2);

    const snowFade = 0.45 + 0.55 * THREE.MathUtils.smoothstep(timelineT, 1.8, 5.2);
    snowUniforms.uOpacity.value = snowFade;
    crystalUniforms.uOpacity.value = snowFade * 0.92;
    emberUniforms.uOpacity.value = THREE.MathUtils.smoothstep(timelineT, 3.0, 6.2) * 0.85;

    const posAttr = snowGeo.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < snowCount; i++) {
      arr[i * 3 + 1] -= snowSpeeds[i] * dt;
      arr[i * 3] += Math.sin(elapsed * 0.65 + snowPhases[i]) * 0.16 * dt;
      if (arr[i * 3 + 1] < -6.5) arr[i * 3 + 1] = 8.8;
    }
    posAttr.needsUpdate = true;

    const cArr = crystalGeo.attributes.position.array;
    for (let i = 0; i < crystalCount; i++) {
      cArr[i * 3 + 1] -= crystalSpeeds[i] * dt;
      cArr[i * 3] += Math.sin(elapsed * 0.55 + crystalPhases[i]) * 0.22 * dt;
      if (cArr[i * 3 + 1] < -5.8) cArr[i * 3 + 1] = 8.2;
    }
    crystalGeo.attributes.position.needsUpdate = true;

    const eArr = emberGeo.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      const s = emberSeeds[i];
      eArr[i * 3 + 1] += s.speedY * dt;
      const driftAng = s.ang + elapsed * 0.12 + Math.sin(elapsed * s.sway + s.phase) * 0.25;
      eArr[i * 3] = Math.cos(driftAng) * s.r;
      eArr[i * 3 + 2] = Math.sin(driftAng) * s.r;
      if (eArr[i * 3 + 1] > 4.8) eArr[i * 3 + 1] = -2.25;
    }
    emberGeo.attributes.position.needsUpdate = true;

    const allowMeteors = timelineT > 1.0;
    for (const m of meteors) {
      if (!m.active) {
        if (allowMeteors) {
          m.cooldown -= dt;
          if (m.cooldown <= 0) spawnMeteor(m);
        }
        continue;
      }
      m.age += dt;
      const p = m.age / m.duration;
      if (p >= 1) {
        m.active = false;
        m.line.material.opacity = 0;
        m.cooldown = 2.0 + Math.random() * 3.8;
        continue;
      }
      const head = m.start.clone().addScaledVector(m.dir, m.speed * m.age);
      const tail = head.clone().addScaledVector(m.dir, -m.tailLen * Math.sin(p * Math.PI));
      const pAttr = m.line.geometry.attributes.position;
      pAttr.setXYZ(0, head.x, head.y, head.z);
      pAttr.setXYZ(1, tail.x, tail.y, tail.z);
      pAttr.needsUpdate = true;
      m.line.material.opacity = Math.sin(p * Math.PI) * 0.9;
    }
  }

  function setPixelRatio(pr) {
    starUniforms.uPixelRatio.value = pr;
    heroUniforms.uPixelRatio.value = pr;
    snowUniforms.uPixelRatio.value = pr;
    crystalUniforms.uPixelRatio.value = pr;
    emberUniforms.uPixelRatio.value = pr;
  }

  return { group, update, setPixelRatio };
}
