import * as THREE from 'three';

export const TREE_BASE_Y = -2.15;
export const TREE_HEIGHT = 5.35;
export const TREE_TOP_Y = TREE_BASE_Y + TREE_HEIGHT; // 3.20
export const STAR_Y = TREE_TOP_Y + 0.36; // 3.56
export const TREE_BASE_RADIUS = 2.12;

/**
 * Smooth conical envelope with organic pine bough tiers and graceful outward flare.
 */
export function getTreeBaseCone(hNorm) {
  return TREE_BASE_RADIUS * Math.pow(Math.max(0, 1.0 - hNorm), 0.91);
}

export function getTreeRadius(hNorm, theta) {
  const cone = getTreeBaseCone(hNorm);
  const tier = 1.0 + 0.15 * Math.sin(hNorm * Math.PI * 16.0) * (1.0 - 0.4 * hNorm);
  const lobe = 1.0 + 0.095 * Math.sin(theta * 7.0 + hNorm * 13.0) * (1.0 - 0.45 * hNorm);
  return Math.max(0.03, cone * tier * lobe);
}

/**
 * Builds a faceted 3D 5-pointed star geometry (front & back beveled pyramids).
 */
function buildStarGeometry(outerR = 0.47, innerR = 0.19, depth = 0.125) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
  }

  const positions = [];
  const normals = [];
  const addTri = (a, b, c) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    const ab = new THREE.Vector3().subVectors(b, a);
    const ac = new THREE.Vector3().subVectors(c, a);
    const n = new THREE.Vector3().crossVectors(ab, ac).normalize();
    normals.push(n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z);
  };

  const frontApex = new THREE.Vector3(0, 0, depth);
  const backApex = new THREE.Vector3(0, 0, -depth);

  for (let i = 0; i < 10; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 10];
    const v1 = new THREE.Vector3(p1.x, p1.y, 0);
    const v2 = new THREE.Vector3(p2.x, p2.y, 0);
    addTri(frontApex, v1, v2);
    addTri(backApex, v2, v1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

/**
 * Crisp glowing double-outline star edges + delicate royal sunburst filigree rays.
 */
function buildStarWireframeLines(outerR = 0.48, innerR = 0.195, depth = 0.13) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, 0));
  }

  const segs = [];
  const pushSeg = (a, b) => {
    segs.push(a.x, a.y, a.z, b.x, b.y, b.z);
  };

  const frontApex = new THREE.Vector3(0, 0, depth);
  const backApex = new THREE.Vector3(0, 0, -depth);

  for (let i = 0; i < 10; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 10];
    pushSeg(p1, p2);

    const i1 = p1.clone().multiplyScalar(0.72);
    const i2 = p2.clone().multiplyScalar(0.72);
    i1.z = depth * 0.36;
    i2.z = depth * 0.36;
    pushSeg(i1, i2);

    const b1 = i1.clone();
    b1.z = -depth * 0.36;
    const b2 = i2.clone();
    b2.z = -depth * 0.36;
    pushSeg(b1, b2);

    pushSeg(frontApex, p1);
    pushSeg(backApex, p1);

    // Subtle delicate filigree crown spikes extending softly from inner valleys
    if (i % 2 === 1) {
      const tip = p1.clone().normalize().multiplyScalar(outerR * 0.78);
      pushSeg(p1, tip);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
  return geo;
}

/**
 * Helper to create a crisp delicate circular filigree ring line on XZ plane.
 */
function buildFiligreeRing(radius, segments = 128) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

export function createChristmasTree(textures) {
  const rootGroup = new THREE.Group();
  const spinGroup = new THREE.Group();
  rootGroup.add(spinGroup);

  // =========================================================================
  // 1. NATURAL SMALL WOODEN TRUNK & ELEGANT GOLD-TRIMMED PEDESTAL SUPPORT
  // =========================================================================
  const trunkGroup = new THREE.Group();
  spinGroup.add(trunkGroup);

  // Short, graceful tapered natural cedar-walnut trunk tucked beneath the lowest boughs
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.27, 0.72, 20, 4);
  trunkGeo.translate(0, TREE_BASE_Y + 0.34, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b2214'),
    emissive: new THREE.Color('#140a05'),
    emissiveIntensity: 0.35,
    roughness: 0.86,
    metalness: 0.08,
    transparent: true,
    opacity: 0,
  });
  const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
  trunkGroup.add(trunkMesh);

  // Subtle sculpted obsidian-bronze circular tree stand base resting on the mandala floor
  const standGeo = new THREE.CylinderGeometry(0.36, 0.48, 0.11, 32);
  standGeo.translate(0, TREE_BASE_Y + 0.03, 0);
  const standMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#221612'),
    emissive: new THREE.Color('#120a06'),
    emissiveIntensity: 0.25,
    roughness: 0.38,
    metalness: 0.72,
    transparent: true,
    opacity: 0,
  });
  const standMesh = new THREE.Mesh(standGeo, standMat);
  trunkGroup.add(standMesh);

  // Delicate brushed-gold collar ring accent around the top rim of the stand
  const collarGeo = new THREE.TorusGeometry(0.37, 0.018, 12, 48);
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.translate(0, TREE_BASE_Y + 0.085, 0);
  const collarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f0c25c'),
    emissive: new THREE.Color('#a66e18'),
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.9,
    transparent: true,
    opacity: 0,
  });
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  trunkGroup.add(collarMesh);

  // =========================================================================
  // 2A. RICH DEEP EVERGREEN CHRISTMAS PINE FOLIAGE (22,000 NormalBlending particles)
  //     Renders authentic lush dark-to-medium Christmas spruce green without washing to white!
  // =========================================================================
  const foliageStartY = TREE_BASE_Y + 0.36;
  const foliageHeight = TREE_HEIGHT - 0.36;

  const pineCount = 22000;
  const pinePos = new Float32Array(pineCount * 3);
  const pineCol = new Float32Array(pineCount * 3);
  const pineSizes = new Float32Array(pineCount);
  const pinePhases = new Float32Array(pineCount);
  const pineHeights = new Float32Array(pineCount);
  const pineRandoms = new Float32Array(pineCount * 3);

  const deepSpruce   = new THREE.Color('#06361c');
  const forestPine   = new THREE.Color('#0c5c2e');
  const classicXmas  = new THREE.Color('#147d3f');
  const freshNeedle  = new THREE.Color('#1f9952');
  const winterTeal   = new THREE.Color('#0e6b4f');

  for (let i = 0; i < pineCount; i++) {
    const hNorm = 1.0 - Math.sqrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const maxR = getTreeRadius(hNorm, theta);

    // Dense interior spruce core + feathery cascading outer bough tips
    const shellBias =
      Math.random() < 0.72 ? 0.52 + Math.pow(Math.random(), 0.58) * 0.50 : Math.random() * 0.58;
    const r = maxR * shellBias;
    const droop = Math.max(0, shellBias - 0.72) * 0.32 * (1.0 - hNorm * 0.55);
    const y = foliageStartY + hNorm * foliageHeight - droop + (Math.random() - 0.5) * 0.13;

    pinePos[i * 3] = Math.cos(theta) * r;
    pinePos[i * 3 + 1] = y;
    pinePos[i * 3 + 2] = Math.sin(theta) * r;

    // Deeper forest spruce inside, richer vibrant Christmas pine green on outer bough tips
    const roll = Math.random();
    let col;
    if (shellBias < 0.55) {
      col = deepSpruce.clone().lerp(forestPine, Math.random());
    } else if (roll < 0.52) {
      col = forestPine.clone().lerp(classicXmas, Math.random());
    } else if (roll < 0.84) {
      col = classicXmas.clone().lerp(freshNeedle, Math.random() * 0.85);
    } else {
      col = winterTeal.clone().lerp(classicXmas, Math.random() * 0.6);
    }

    const shade = 0.52 + 0.58 * Math.min(1.0, shellBias);
    pineCol[i * 3] = col.r * shade;
    pineCol[i * 3 + 1] = col.g * shade;
    pineCol[i * 3 + 2] = col.b * shade;

    pineSizes[i] = 1.45 + Math.pow(Math.random(), 1.9) * 2.45;
    pinePhases[i] = Math.random() * Math.PI * 2;
    pineHeights[i] = hNorm;
    pineRandoms[i * 3] = (Math.random() - 0.5) * 2.0;
    pineRandoms[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
    pineRandoms[i * 3 + 2] = Math.random();
  }

  const pineGeo = new THREE.BufferGeometry();
  pineGeo.setAttribute('position', new THREE.BufferAttribute(pinePos, 3));
  pineGeo.setAttribute('aColor', new THREE.BufferAttribute(pineCol, 3));
  pineGeo.setAttribute('aSize', new THREE.BufferAttribute(pineSizes, 1));
  pineGeo.setAttribute('aPhase', new THREE.BufferAttribute(pinePhases, 1));
  pineGeo.setAttribute('aHeight', new THREE.BufferAttribute(pineHeights, 1));
  pineGeo.setAttribute('aRandom', new THREE.BufferAttribute(pineRandoms, 3));

  const pineUniforms = {
    uTime: { value: 0 },
    uAppear: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };

  const pineMat = new THREE.ShaderMaterial({
    uniforms: pineUniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aHeight;
      attribute vec3 aRandom;
      uniform float uTime;
      uniform float uAppear;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float localAppear = clamp((uAppear * 1.48) - aHeight * 0.48, 0.0, 1.0);
        float eased = 1.0 - pow(1.0 - localAppear, 3.0);

        float inv = 1.0 - eased;
        float swirlAng = inv * (2.6 + aRandom.z * 1.8);
        float c = cos(swirlAng);
        float s = sin(swirlAng);
        vec3 pos = position;
        pos.x = position.x * c - position.z * s;
        pos.z = position.x * s + position.z * c;
        pos += vec3(aRandom.x * 0.75, -inv * 0.95 + aRandom.y * 0.35, aRandom.z * 0.7 - 0.35) * inv;

        pos.x += sin(uTime * 1.15 + aPhase + position.y * 2.0) * 0.009 * eased;

        float shimmer = 0.88 + 0.12 * sin(uTime * (1.8 + aRandom.z * 2.4) + aPhase * 6.28);
        vColor = aColor * shimmer;
        vAlpha = eased * 0.86;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * uPixelRatio * (16.5 / max(-mvPosition.z, 1.5)) * (0.4 + 0.6 * eased);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float mask = smoothstep(0.5, 0.12, d);
        gl_FragColor = vec4(vColor, mask * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const pinePoints = new THREE.Points(pineGeo, pineMat);
  spinGroup.add(pinePoints);

  // =========================================================================
  // 2B. SHIMMERING FAIRY-LIGHT, EMERALD-FROST & STARDUST SPARKLES (10,000 Additive points)
  // =========================================================================
  const particleCount = 10000;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const phases = new Float32Array(particleCount);
  const hNorms = new Float32Array(particleCount);
  const randoms = new Float32Array(particleCount * 3);

  const emeraldGlow  = new THREE.Color('#19b86c');
  const goldBright   = new THREE.Color('#ffda72');
  const goldDeep     = new THREE.Color('#d98d24');
  const diamondWhite = new THREE.Color('#fff9ee');
  const rubyBerry    = new THREE.Color('#e82048');
  const roseGold     = new THREE.Color('#f498a6');

  for (let i = 0; i < particleCount; i++) {
    const hNorm = 1.0 - Math.sqrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const maxR = getTreeRadius(hNorm, theta);

    // Concentrated along outer evergreen bough tips so sparkles dance on top of deep pine foliage
    const shellBias = 0.76 + Math.pow(Math.random(), 0.62) * 0.30;
    const r = maxR * shellBias;
    const droop = Math.max(0, shellBias - 0.76) * 0.28 * (1.0 - hNorm * 0.55);
    const y = foliageStartY + hNorm * foliageHeight - droop + (Math.random() - 0.5) * 0.11;

    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * r;

    const roll = Math.random();
    let col;
    if (roll < 0.34) {
      col = emeraldGlow.clone();
    } else if (roll < 0.68) {
      col = goldBright.clone().lerp(goldDeep, Math.random());
    } else if (roll < 0.86) {
      col = diamondWhite.clone().lerp(goldBright, Math.random() * 0.3);
    } else {
      col = rubyBerry.clone().lerp(roseGold, Math.random() * 0.45);
    }

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    sizes[i] = 0.72 + Math.pow(Math.random(), 2.35) * 2.85;
    phases[i] = Math.random() * Math.PI * 2;
    hNorms[i] = hNorm;
    randoms[i * 3] = (Math.random() - 0.5) * 2.0;
    randoms[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
    randoms[i * 3 + 2] = Math.random();
  }

  const treeGeo = new THREE.BufferGeometry();
  treeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  treeGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  treeGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  treeGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  treeGeo.setAttribute('aHeight', new THREE.BufferAttribute(hNorms, 1));
  treeGeo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

  const treeUniforms = {
    uTime: { value: 0 },
    uAppear: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };

  const treeMat = new THREE.ShaderMaterial({
    uniforms: treeUniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aHeight;
      attribute vec3 aRandom;
      uniform float uTime;
      uniform float uAppear;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      varying float vAlpha;

      void main() {
        // Bottom-to-top stardust bloom rising cleanly inside the fairy star's golden spiral!
        float localAppear = clamp((uAppear * 1.48) - aHeight * 0.48, 0.0, 1.0);
        float eased = 1.0 - pow(1.0 - localAppear, 3.0);

        // Gentle swirling rise from just beneath each particle's final bough position
        float inv = 1.0 - eased;
        float swirlAng = inv * (2.6 + aRandom.z * 1.8);
        float c = cos(swirlAng);
        float s = sin(swirlAng);
        vec3 pos = position;
        pos.x = position.x * c - position.z * s;
        pos.z = position.x * s + position.z * c;
        pos += vec3(aRandom.x * 0.75, -inv * 0.95 + aRandom.y * 0.35, aRandom.z * 0.7 - 0.35) * inv;

        pos.x += sin(uTime * 1.15 + aPhase + position.y * 2.0) * 0.011 * eased;

        vColor = aColor;
        float tw = sin(uTime * (2.2 + aRandom.z * 3.8) + aPhase * 6.28);
        vTwinkle = 0.52 + 0.48 * tw;
        float burst = pow(max(0.0, tw), 6.0);
        vAlpha = eased * (0.58 + 0.42 * vTwinkle);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * uPixelRatio * (15.5 / max(-mvPosition.z, 1.5)) * (0.76 + 0.48 * burst) * (0.35 + 0.65 * eased);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        float core = exp(-d * d * 26.0);
        float crossGlint = exp(-abs(uv.x) * 32.0) * exp(-abs(uv.y) * 6.0)
                         + exp(-abs(uv.y) * 32.0) * exp(-abs(uv.x) * 6.0);
        float lum = clamp(core + crossGlint * 0.32 * vTwinkle, 0.0, 1.0);
        // Preserve pure emerald pine hue without washing additive overlaps out to white!
        vec3 finalCol = vColor * (0.92 + core * 0.48);
        gl_FragColor = vec4(finalCol, lum * vAlpha * 0.54);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const treePoints = new THREE.Points(treeGeo, treeMat);
  spinGroup.add(treePoints);

  // =========================================================================
  // 3. DRAPED SCALLOPED CHAMPAGNE-PEARL & FAIRY-LIGHT GARLANDS
  // =========================================================================
  const garlandPts = [];
  const garlandPhases = [];
  const garlandSizes = [];
  const TIERS = [
    { h: 0.14, swags: 7, sag: 0.24, count: 210 },
    { h: 0.31, swags: 6, sag: 0.21, count: 180 },
    { h: 0.49, swags: 5, sag: 0.18, count: 150 },
    { h: 0.66, swags: 4, sag: 0.14, count: 120 },
    { h: 0.81, swags: 4, sag: 0.10, count: 90 },
  ];

  for (const tier of TIERS) {
    for (let i = 0; i < tier.count; i++) {
      const frac = i / tier.count;
      const theta = frac * Math.PI * 2 + tier.h * 2.1;
      // Smooth catenary-like scallop sag between boughs
      const swagPhase = (frac * tier.swags) % 1.0;
      const sagAmount = Math.sin(swagPhase * Math.PI) * tier.sag;
      const hCur = Math.max(0.02, tier.h - sagAmount * 0.18);
      const r = getTreeBaseCone(hCur) * 1.03 + 0.05 + Math.sin(swagPhase * Math.PI) * 0.06;
      const y = TREE_BASE_Y + tier.h * TREE_HEIGHT - sagAmount;

      garlandPts.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
      garlandPhases.push(frac * 18.0 + tier.h * 7.0);
      garlandSizes.push(i % 5 === 0 ? 3.2 : 1.75);
    }
  }

  const garlandGeo = new THREE.BufferGeometry();
  garlandGeo.setAttribute('position', new THREE.Float32BufferAttribute(garlandPts, 3));
  garlandGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(garlandPhases, 1));
  garlandGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(garlandSizes, 1));

  const garlandUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const garlandMat = new THREE.ShaderMaterial({
    uniforms: garlandUniforms,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vGlow;
      void main() {
        // Gentle travelling wave of warm chandelier light along the pearl swags
        vGlow = 0.58 + 0.42 * sin(uTime * 2.8 - aPhase);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (15.0 / max(-mv.z, 1.5)) * (0.85 + 0.3 * vGlow);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vGlow;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float pearl = exp(-d * d * 24.0);
        vec3 col = mix(vec3(0.95, 0.72, 0.28), vec3(1.18, 1.06, 0.85), pearl * 0.65);
        gl_FragColor = vec4(col, pearl * vGlow * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const garlandPoints = new THREE.Points(garlandGeo, garlandMat);
  spinGroup.add(garlandPoints);

  // =========================================================================
  // 4. HERO DIAMOND-STAR GLINTS ON OUTER BRANCHES (380 crisp 4-point glints)
  // =========================================================================
  const glintCount = 380;
  const glintPos = new Float32Array(glintCount * 3);
  const glintCol = new Float32Array(glintCount * 3);
  const glintSizes = new Float32Array(glintCount);
  const glintPhases = new Float32Array(glintCount);

  for (let i = 0; i < glintCount; i++) {
    const hNorm = 1.0 - Math.sqrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const r = getTreeRadius(hNorm, theta) * (0.93 + Math.random() * 0.14);
    glintPos[i * 3] = Math.cos(theta) * r;
    glintPos[i * 3 + 1] = TREE_BASE_Y + hNorm * TREE_HEIGHT;
    glintPos[i * 3 + 2] = Math.sin(theta) * r;

    const c =
      Math.random() < 0.55
        ? new THREE.Color('#fff8e6')
        : Math.random() < 0.82
          ? new THREE.Color('#ffd070')
          : new THREE.Color('#ffbfd0');
    glintCol[i * 3] = c.r;
    glintCol[i * 3 + 1] = c.g;
    glintCol[i * 3 + 2] = c.b;

    glintSizes[i] = 3.8 + Math.random() * 5.2;
    glintPhases[i] = Math.random() * Math.PI * 2;
  }

  const glintGeo = new THREE.BufferGeometry();
  glintGeo.setAttribute('position', new THREE.BufferAttribute(glintPos, 3));
  glintGeo.setAttribute('aColor', new THREE.BufferAttribute(glintCol, 3));
  glintGeo.setAttribute('aSize', new THREE.BufferAttribute(glintSizes, 1));
  glintGeo.setAttribute('aPhase', new THREE.BufferAttribute(glintPhases, 1));

  const glintUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uMap: { value: textures.starFlare },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const glintMat = new THREE.ShaderMaterial({
    uniforms: glintUniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vSpark;
      void main() {
        vColor = aColor;
        float s = 0.5 + 0.5 * sin(uTime * (2.5 + fract(aPhase) * 3.0) + aPhase * 12.0);
        vSpark = pow(s, 4.5);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (15.5 / max(-mv.z, 1.5)) * (0.35 + 1.15 * vSpark);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vSpark;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(vColor * 1.18, tex.a * (0.14 + 0.86 * vSpark) * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glintPoints = new THREE.Points(glintGeo, glintMat);
  spinGroup.add(glintPoints);

  // =========================================================================
  // 5. GLOSSY 3D METALLIC ORNAMENT BAUBLES (185 instanced spheres)
  // =========================================================================
  const ornamentCount = 185;
  const sphereGeo = new THREE.SphereGeometry(1, 22, 22);
  const ornamentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.12,
    metalness: 0.84,
    emissive: new THREE.Color('#280c08'),
    emissiveIntensity: 0.22,
  });
  const ornamentMesh = new THREE.InstancedMesh(sphereGeo, ornamentMat, ornamentCount);
  const ornamentData = [];
  const ornamentPalette = [
    new THREE.Color('#d61030'), // Cartier ruby red
    new THREE.Color('#f7c852'), // Molten 24K gold
    new THREE.Color('#f6ece2'), // Champagne pearl
    new THREE.Color('#eb8290'), // Blush rose gold
    new THREE.Color('#a40a24'), // Velvet burgundy
  ];

  const dummy = new THREE.Object3D();
  for (let i = 0; i < ornamentCount; i++) {
    const hNorm = 0.03 + Math.pow(i / ornamentCount, 0.85) * 0.9;
    const theta = i * 2.399963229728653 + (Math.random() - 0.5) * 0.3;
    const r = getTreeRadius(hNorm, theta) * (0.86 + Math.random() * 0.15);
    const y = TREE_BASE_Y + hNorm * TREE_HEIGHT;
    const radius = (0.048 + Math.random() * 0.064) * (1.15 - 0.45 * hNorm);

    ornamentData.push({
      pos: new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r),
      radius,
      delay: hNorm * 0.45,
    });

    dummy.position.copy(ornamentData[i].pos);
    dummy.scale.setScalar(0.0001);
    dummy.updateMatrix();
    ornamentMesh.setMatrixAt(i, dummy.matrix);

    ornamentMesh.setColorAt(i, ornamentPalette[i % ornamentPalette.length]);
  }
  ornamentMesh.instanceMatrix.needsUpdate = true;
  if (ornamentMesh.instanceColor) ornamentMesh.instanceColor.needsUpdate = true;
  spinGroup.add(ornamentMesh);

  // =========================================================================
  // 6. FACETED CRYSTAL TEARDROP PENDANTS (72 Swarovski-style hanging diamonds)
  // =========================================================================
  const crystalCount = 72;
  const crystalGeo = new THREE.OctahedronGeometry(1, 0);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff5e6'),
    emissive: new THREE.Color('#ffe0a8'),
    emissiveIntensity: 0.48,
    roughness: 0.08,
    metalness: 0.92,
    flatShading: true,
  });
  const crystalMesh = new THREE.InstancedMesh(crystalGeo, crystalMat, crystalCount);
  const crystalData = [];
  const crystalPalette = [
    new THREE.Color('#fff7eb'),
    new THREE.Color('#ffe09e'),
    new THREE.Color('#ffd6e4'),
    new THREE.Color('#e0f2ff'),
  ];

  for (let i = 0; i < crystalCount; i++) {
    const hNorm = 0.06 + (i / crystalCount) * 0.84;
    const theta = i * 2.399963229728653 + 1.15;
    const r = getTreeRadius(hNorm, theta) * (0.98 + Math.random() * 0.09);
    const y = TREE_BASE_Y + hNorm * TREE_HEIGHT - 0.05;
    const s = (0.042 + Math.random() * 0.032) * (1.1 - 0.35 * hNorm);

    crystalData.push({
      pos: new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r),
      scaleX: s * 0.65,
      scaleY: s * 1.48,
      rotY: Math.random() * Math.PI,
      delay: hNorm * 0.5,
    });

    dummy.position.copy(crystalData[i].pos);
    dummy.scale.setScalar(0.0001);
    dummy.updateMatrix();
    crystalMesh.setMatrixAt(i, dummy.matrix);
    crystalMesh.setColorAt(i, crystalPalette[i % crystalPalette.length]);
  }
  crystalMesh.instanceMatrix.needsUpdate = true;
  if (crystalMesh.instanceColor) crystalMesh.instanceColor.needsUpdate = true;
  spinGroup.add(crystalMesh);

  // =========================================================================
  // 7. IMPERIAL CROWN STAR TOPPER + CELESTIAL FILIGREE ORBITAL HALO
  // =========================================================================
  const starGroup = new THREE.Group();
  starGroup.position.set(0, STAR_Y, 0);
  spinGroup.add(starGroup);

  const starGeo = buildStarGeometry(0.47, 0.19, 0.125);
  const starCoreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ebac36'),
    emissive: new THREE.Color('#d9881c'),
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.9,
    transparent: true,
    opacity: 0.66,
  });
  const starMesh = new THREE.Mesh(starGeo, starCoreMat);
  starGroup.add(starMesh);

  const starWireGeo = buildStarWireframeLines(0.48, 0.195, 0.13);
  const starWireMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ffeca8'),
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const starWire = new THREE.LineSegments(starWireGeo, starWireMat);
  starGroup.add(starWire);

  // Delicate tilted celestial filigree ring with diamond beads revolving around the crown star
  const haloRingGroup = new THREE.Group();
  haloRingGroup.rotation.x = 1.18;
  haloRingGroup.rotation.z = 0.24;
  starGroup.add(haloRingGroup);

  const orbitalGeo = buildFiligreeRing(0.64, 96);
  const orbitalMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ffd882'),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  haloRingGroup.add(new THREE.Line(orbitalGeo, orbitalMat));

  // 20 tiny diamond beads studded along the filigree halo ring
  const beadCount = 20;
  const beadPos = new Float32Array(beadCount * 3);
  for (let i = 0; i < beadCount; i++) {
    const a = (i / beadCount) * Math.PI * 2;
    beadPos[i * 3] = Math.cos(a) * 0.64;
    beadPos[i * 3 + 1] = 0;
    beadPos[i * 3 + 2] = Math.sin(a) * 0.64;
  }
  const beadGeo = new THREE.BufferGeometry();
  beadGeo.setAttribute('position', new THREE.BufferAttribute(beadPos, 3));
  const beadUniforms = { uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }, uOpacity: { value: 0.85 } };
  const beadMat = new THREE.ShaderMaterial({
    uniforms: beadUniforms,
    vertexShader: /* glsl */ `
      uniform float uPixelRatio;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 2.4 * uPixelRatio * (14.0 / max(-mv.z, 1.5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        gl_FragColor = vec4(1.0, 0.92, 0.68, exp(-d * d * 24.0) * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  haloRingGroup.add(new THREE.Points(beadGeo, beadMat));

  const starHaloMat = new THREE.SpriteMaterial({
    map: textures.glow,
    color: new THREE.Color('#e89b30'),
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const starHalo = new THREE.Sprite(starHaloMat);
  starHalo.scale.set(1.55, 1.55, 1);
  starGroup.add(starHalo);

  const starCrossMat = new THREE.SpriteMaterial({
    map: textures.starFlare,
    color: new THREE.Color('#ffe8a8'),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const starCross = new THREE.Sprite(starCrossMat);
  starCross.scale.set(1.3, 1.3, 1);
  starGroup.add(starCross);

  // Orbiting golden fairy dust around the star topper (260 crisp particles)
  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSizes = new Float32Array(dustCount);
  const dustSeeds = [];
  for (let i = 0; i < dustCount; i++) {
    const r = 0.28 + Math.pow(Math.random(), 0.75) * 0.95;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * Math.PI * 0.85;
    dustSeeds.push({
      r,
      theta,
      phi,
      speed: 0.32 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    });
    dustSizes[i] = 0.85 + Math.random() * 1.95;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
  const dustUniforms = {
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const dustMat = new THREE.ShaderMaterial({
    uniforms: dustUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      uniform float uPixelRatio;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (14.5 / max(-mv.z, 1.5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float a = exp(-d * d * 24.0) * uOpacity;
        gl_FragColor = vec4(0.96, 0.70, 0.24, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starDust = new THREE.Points(dustGeo, dustMat);
  starGroup.add(starDust);

  // =========================================================================
  // 8. OPULENT GOLDEN FILIGREE MANDALA FLOOR & STARDUST RING
  // =========================================================================
  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, TREE_BASE_Y - 0.04, 0);
  rootGroup.add(ringGroup);

  // Three whisper-thin luminous golden geometric rings framing the base
  const floorRings = [
    { r: 2.15, opacity: 0.26 },
    { r: 2.62, opacity: 0.22 },
    { r: 3.12, opacity: 0.14 },
  ].map((cfg) => {
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ffd880'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(buildFiligreeRing(cfg.r, 140), mat);
    ringGroup.add(line);
    return { mat, maxOpacity: cfg.opacity };
  });

  const ringCount = 3200;
  const ringPos = new Float32Array(ringCount * 3);
  const ringCol = new Float32Array(ringCount * 3);
  const ringSizes = new Float32Array(ringCount);
  const ringPhases = new Float32Array(ringCount);

  for (let i = 0; i < ringCount; i++) {
    const band = Math.random();
    let r;
    if (band < 0.30) {
      r = 2.05 + (Math.random() - 0.5) * 0.36;
    } else if (band < 0.62) {
      r = 2.62 + (Math.random() - 0.5) * 0.44;
    } else if (band < 0.80) {
      r = 3.12 + (Math.random() - 0.5) * 0.38;
    } else {
      r = 0.45 + Math.random() * 2.95;
    }
    const theta = Math.random() * Math.PI * 2;
    ringPos[i * 3] = Math.cos(theta) * r;
    ringPos[i * 3 + 1] = (Math.random() - 0.5) * 0.035;
    ringPos[i * 3 + 2] = Math.sin(theta) * r;

    const c =
      Math.random() < 0.64
        ? goldBright.clone().lerp(goldDeep, Math.random())
        : roseGold.clone().lerp(diamondWhite, Math.random() * 0.45);
    const fadeEdge = 1.0 - THREE.MathUtils.smoothstep(r, 2.75, 3.45) * 0.76;
    ringCol[i * 3] = c.r * fadeEdge;
    ringCol[i * 3 + 1] = c.g * fadeEdge;
    ringCol[i * 3 + 2] = c.b * fadeEdge;

    ringSizes[i] = 0.72 + Math.pow(Math.random(), 2.35) * 2.2;
    ringPhases[i] = Math.random() * Math.PI * 2;
  }

  const ringGeo = new THREE.BufferGeometry();
  ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
  ringGeo.setAttribute('aColor', new THREE.BufferAttribute(ringCol, 3));
  ringGeo.setAttribute('aSize', new THREE.BufferAttribute(ringSizes, 1));
  ringGeo.setAttribute('aPhase', new THREE.BufferAttribute(ringPhases, 1));

  const ringUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const ringMat = new THREE.ShaderMaterial({
    uniforms: ringUniforms,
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
        vTwinkle = 0.45 + 0.55 * sin(uTime * 2.6 + aPhase * 6.28);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (14.5 / max(-mv.z, 1.5));
        gl_Position = projectionMatrix * mv;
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
        float a = exp(-d * d * 22.0) * vTwinkle * uOpacity;
        gl_FragColor = vec4(vColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ringPoints = new THREE.Points(ringGeo, ringMat);
  ringGroup.add(ringPoints);

  const discGeo = new THREE.CircleGeometry(3.35, 48);
  discGeo.rotateX(-Math.PI / 2);
  const discMat = new THREE.MeshBasicMaterial({
    map: textures.glow,
    color: new THREE.Color('#c87028'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const floorGlowDisc = new THREE.Mesh(discGeo, discMat);
  floorGlowDisc.position.y = -0.02;
  ringGroup.add(floorGlowDisc);

  let starPulse = 0;

  function triggerStarPulse(amount = 1.0) {
    starPulse = Math.max(starPulse, amount);
  }

  function update(dt, elapsed, t) {
    // Ground golden galaxy mandala ring is ALWAYS gracefully glowing right from t = 0 under the gift box!
    rootGroup.visible = true;
    const ringIntro = THREE.MathUtils.smoothstep(t, 0.0, 0.75);
    const ringRipple = THREE.MathUtils.smoothstep(t, 0.85, 1.35) * (1.0 - THREE.MathUtils.smoothstep(t, 1.55, 2.35));
    ringUniforms.uTime.value = elapsed;
    ringUniforms.uOpacity.value = ringIntro * (0.62 + 0.32 * THREE.MathUtils.smoothstep(t, 2.2, 4.2) + ringRipple * 0.25);
    discMat.opacity = ringIntro * (0.16 + 0.10 * THREE.MathUtils.smoothstep(t, 2.4, 4.5) + ringRipple * 0.14);
    for (const fr of floorRings) {
      fr.mat.opacity = ringIntro * fr.maxOpacity * (0.55 + 0.45 * THREE.MathUtils.smoothstep(t, 2.4, 4.5));
    }
    ringGroup.rotation.y = -elapsed * 0.12;

    // Tree particles bloom bottom-to-top during t = 2.55s -> 4.70s (frames 00:02.5 -> 00:04.5!)
    const appear = THREE.MathUtils.smoothstep(t, 2.55, 4.70);
    spinGroup.visible = appear > 0.001;
    if (!spinGroup.visible) return;

    pineUniforms.uTime.value = elapsed;
    pineUniforms.uAppear.value = appear;
    treeUniforms.uTime.value = elapsed;
    treeUniforms.uAppear.value = appear;

    // Small natural wooden trunk & gold-trimmed stand base fade smoothly in right at the bottom of the tree
    const trunkAppear = THREE.MathUtils.smoothstep(t, 2.55, 3.65);
    trunkGroup.visible = trunkAppear > 0.005;
    trunkMat.opacity = trunkAppear;
    standMat.opacity = trunkAppear;
    collarMat.opacity = trunkAppear;

    spinGroup.rotation.y = Math.max(0, t - 2.6) * 0.21;

    // Draped pearl garlands shimmer in as the ascending golden stream wraps the tree
    garlandUniforms.uTime.value = elapsed;
    garlandUniforms.uOpacity.value = THREE.MathUtils.smoothstep(t, 4.65, 6.45) * 0.88;

    glintUniforms.uTime.value = elapsed;
    glintUniforms.uOpacity.value = THREE.MathUtils.smoothstep(t, 3.85, 5.45) * 0.92;

    // Glossy metallic baubles pop in gracefully along the rising golden light wave (4.8s -> 6.9s)
    const ornAppear = THREE.MathUtils.smoothstep(t, 4.75, 6.85);
    if (ornAppear > 0 && ornAppear <= 1.01) {
      for (let i = 0; i < ornamentCount; i++) {
        const d = ornamentData[i];
        const p = THREE.MathUtils.clamp((ornAppear - d.delay * 0.5) / (1.0 - d.delay * 0.5), 0, 1);
        const s = p * p * (3 - 2 * p);
        dummy.position.copy(d.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(Math.max(0.0001, d.radius * s));
        dummy.updateMatrix();
        ornamentMesh.setMatrixAt(i, dummy.matrix);
      }
      ornamentMesh.instanceMatrix.needsUpdate = true;
    }

    // Faceted crystal teardrop pendants gently appear alongside ornaments
    const cryAppear = THREE.MathUtils.smoothstep(t, 5.1, 7.05);
    if (cryAppear > 0) {
      for (let i = 0; i < crystalCount; i++) {
        const d = crystalData[i];
        const p = THREE.MathUtils.clamp((cryAppear - d.delay * 0.45) / (1.0 - d.delay * 0.45), 0, 1);
        const s = p * p * (3 - 2 * p);
        dummy.position.copy(d.pos);
        dummy.rotation.set(0, d.rotY + elapsed * 0.45, 0);
        dummy.scale.set(
          Math.max(0.0001, d.scaleX * s),
          Math.max(0.0001, d.scaleY * s),
          Math.max(0.0001, d.scaleX * s)
        );
        dummy.updateMatrix();
        crystalMesh.setMatrixAt(i, dummy.matrix);
      }
      crystalMesh.instanceMatrix.needsUpdate = true;
    }

    // Imperial Crown Star Topper ignites right as the ascending golden ribbon hits the apex (6.58s -> 7.12s!)
    const starAppear = THREE.MathUtils.smoothstep(t, 6.55, 7.05);
    starPulse = Math.max(0, starPulse - dt * 0.85);
    const crownIgniteBoost =
      THREE.MathUtils.smoothstep(t, 6.68, 6.95) * (1.0 - THREE.MathUtils.smoothstep(t, 7.0, 7.85));
    const totalPulse = starPulse + crownIgniteBoost * 1.15;
    const starBreath = 1.0 + 0.05 * Math.sin(elapsed * 2.8) + totalPulse * 0.22;
    starGroup.visible = starAppear > 0.005;
    starGroup.scale.setScalar(Math.max(0.001, starAppear * starBreath));
    starGroup.rotation.y = Math.sin(elapsed * 0.85) * 0.2 - spinGroup.rotation.y;

    haloRingGroup.rotation.y = elapsed * 0.55;
    orbitalMat.opacity = starAppear * (0.36 + totalPulse * 0.25);
    beadUniforms.uOpacity.value = starAppear * 0.88;

    starCoreMat.emissiveIntensity = 0.72 + totalPulse * 0.95;
    starHaloMat.opacity = starAppear * (0.36 + 0.08 * Math.sin(elapsed * 3.1) + totalPulse * 0.25);
    starCrossMat.opacity = starAppear * (0.44 + totalPulse * 0.32);
    const crossScale = 1.3 + 0.16 * Math.sin(elapsed * 3.8) + totalPulse * 0.65;
    starCross.scale.set(crossScale, crossScale, 1);

    dustUniforms.uOpacity.value = starAppear * (0.84 + totalPulse * 0.2);
    const dArr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const ds = dustSeeds[i];
      const ang = ds.theta + elapsed * ds.speed;
      const rr = ds.r * (0.9 + 0.14 * Math.sin(elapsed * 1.8 + ds.phase));
      dArr[i * 3] = Math.cos(ang) * Math.cos(ds.phi) * rr;
      dArr[i * 3 + 1] = Math.sin(ds.phi) * rr * 0.72 + Math.sin(elapsed * 1.3 + ds.phase) * 0.08;
      dArr[i * 3 + 2] = Math.sin(ang) * Math.cos(ds.phi) * rr;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }

  function setPixelRatio(pr) {
    pineUniforms.uPixelRatio.value = pr;
    treeUniforms.uPixelRatio.value = pr;
    garlandUniforms.uPixelRatio.value = pr;
    glintUniforms.uPixelRatio.value = pr;
    beadUniforms.uPixelRatio.value = pr;
    dustUniforms.uPixelRatio.value = pr;
    ringUniforms.uPixelRatio.value = pr;
  }

  return {
    group: rootGroup,
    spinGroup,
    update,
    setPixelRatio,
    triggerStarPulse,
  };
}
