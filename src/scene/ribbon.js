import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, getTreeBaseCone } from './tree.js';

const RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Couture royal velvet-crimson satin with DOUBLE molten-gold filigree trim & fine diamond dust
const CRIMSON_RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    if (vUv.x > uProgress) discard;

    float leadDist = uProgress - vUv.x;
    float tipGlow = smoothstep(0.045, 0.0, leadDist) * step(uProgress, 0.998);

    float startFade = smoothstep(0.0, 0.03, vUv.x);
    float endFade = 1.0 - smoothstep(0.935, 1.0, vUv.x);

    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(0.45, 0.65, 0.85));
    float diff = max(dot(N, L), 0.0);
    float rim = pow(1.0 - abs(dot(N, V)), 2.2);

    // Rich royal velvet crimson in linear RGB
    vec3 rubyShadow = vec3(0.12, 0.002, 0.007);
    vec3 rubyMid = vec3(0.45, 0.007, 0.022);
    vec3 rubySheen = vec3(0.75, 0.032, 0.062);
    vec3 bodyCol = mix(rubyShadow, rubyMid, 0.38 + 0.62 * diff);
    bodyCol = mix(bodyCol, rubySheen, rim * 0.45);

    // Ultra-fine diamond-gold micro-glitter woven into velvet
    vec2 glitterCell = floor(vec2(vUv.x * 1650.0, vUv.y * 18.0));
    float h = hash(glitterCell);
    float sparkle = pow(0.5 + 0.5 * sin(uTime * (3.5 + h * 6.0) + h * 42.0), 10.0) * step(0.72, h);
    bodyCol += vec3(0.98, 0.65, 0.18) * sparkle * 0.72;

    // Outer molten-gold piping + delicate inner hairline gold pinstripe!
    float edgeDist = min(vUv.y, 1.0 - vUv.y);
    float outerGold = 1.0 - smoothstep(0.065, 0.125, edgeDist);
    float innerPin = smoothstep(0.16, 0.185, edgeDist) * (1.0 - smoothstep(0.185, 0.215, edgeDist)) * 0.65;
    float goldMask = clamp(outerGold + innerPin, 0.0, 1.0);
    float goldCore = 1.0 - smoothstep(0.015, 0.055, edgeDist);

    vec3 goldCol = vec3(0.95, 0.56, 0.09) * (0.82 + 0.28 * sin(vUv.x * 46.0 - uTime * 2.2));
    goldCol += vec3(0.36, 0.24, 0.06) * goldCore;

    vec3 col = mix(bodyCol, goldCol, goldMask);
    col += vec3(1.18, 0.85, 0.38) * tipGlow;

    float alpha = (0.91 + 0.09 * goldMask) * startFade * endFade;
    gl_FragColor = vec4(col, alpha);
  }
`;

// Sheer champagne-gold silk organza companion ribbon dancing lightly alongside the crimson satin!
const GOSSAMER_RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    if (vUv.x > uProgress) discard;

    float leadDist = uProgress - vUv.x;
    float tipGlow = smoothstep(0.045, 0.0, leadDist) * step(uProgress, 0.998);
    float startFade = smoothstep(0.0, 0.035, vUv.x);
    float endFade = 1.0 - smoothstep(0.92, 1.0, vUv.x);

    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 1.6);

    // Sheer champagne-gold silk organza with bright luminous edges
    float edgeDist = min(vUv.y, 1.0 - vUv.y);
    float edgeGlow = 1.0 - smoothstep(0.06, 0.22, edgeDist);
    float shimmerWave = 0.78 + 0.22 * sin(vUv.x * 55.0 - uTime * 2.6);

    vec2 gCell = floor(vec2(vUv.x * 1400.0, vUv.y * 10.0));
    float h = hash(gCell);
    float sparkle = pow(0.5 + 0.5 * sin(uTime * (4.0 + h * 5.0) + h * 36.0), 9.0) * step(0.70, h);

    vec3 silkCol = vec3(0.88, 0.58, 0.16) * shimmerWave;
    silkCol += vec3(0.45, 0.35, 0.15) * (edgeGlow + fresnel * 0.45);
    silkCol += vec3(1.2, 0.98, 0.62) * (sparkle * 0.8 + tipGlow * 0.9);

    float alpha = (0.16 + 0.44 * edgeGlow + 0.22 * fresnel + sparkle * 0.3) * startFade * endFade;
    gl_FragColor = vec4(silkCol, alpha);
  }
`;

function buildSpiralRibbonGeo({ segments, turns, startAngle, radiusScale, radiusPad, minHalfW, maxHalfW }) {
  // Bottom-to-top spiral (u = 0 at base -> u = 1 at apex), matching frames 00:04.5 -> 00:06.8!
  function evalPt(u, target) {
    // Start gracefully right above the small exposed trunk (~0.065) up to the apex
    const hNorm = THREE.MathUtils.lerp(0.068, 0.968, u);
    const y = TREE_BASE_Y + hNorm * TREE_HEIGHT;
    const baseCone = getTreeBaseCone(hNorm);
    const bottomFlare = Math.pow(Math.max(0, (0.14 - u) / 0.14), 1.5) * 0.22;
    const r = baseCone * radiusScale + radiusPad + bottomFlare;
    const angle = startAngle + u * Math.PI * 2 * turns;
    target.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    return target;
  }

  const positions = new Float32Array((segments + 1) * 2 * 3);
  const normals = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices = [];

  const p = new THREE.Vector3();
  const pPrev = new THREE.Vector3();
  const pNext = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const outward = new THREE.Vector3();
  const widthDir = new THREE.Vector3();
  const surfNormal = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    evalPt(u, p);
    evalPt(Math.max(0, u - 0.002), pPrev);
    evalPt(Math.min(1, u + 0.002), pNext);

    tangent.subVectors(pNext, pPrev).normalize();
    outward.set(p.x, 0, p.z).normalize();
    outward.y = 0.28;
    outward.normalize();

    widthDir.crossVectors(tangent, outward).normalize();
    surfNormal.crossVectors(widthDir, tangent).normalize();

    // Graceful bottom-to-top taper: lush satin at bottom tapering slenderly toward the crown star
    const baseTailTaper = 1.0 - 0.6 * Math.pow(Math.max(0, (0.07 - u) / 0.07), 1.6);
    const halfWidth = THREE.MathUtils.lerp(maxHalfW, minHalfW, Math.pow(u, 0.82)) * baseTailTaper;

    const vTop = p.clone().addScaledVector(widthDir, halfWidth);
    const vBot = p.clone().addScaledVector(widthDir, -halfWidth);

    const idx = i * 2;
    positions[idx * 3] = vTop.x;
    positions[idx * 3 + 1] = vTop.y;
    positions[idx * 3 + 2] = vTop.z;

    positions[(idx + 1) * 3] = vBot.x;
    positions[(idx + 1) * 3 + 1] = vBot.y;
    positions[(idx + 1) * 3 + 2] = vBot.z;

    normals[idx * 3] = surfNormal.x;
    normals[idx * 3 + 1] = surfNormal.y;
    normals[idx * 3 + 2] = surfNormal.z;

    normals[(idx + 1) * 3] = surfNormal.x;
    normals[(idx + 1) * 3 + 1] = surfNormal.y;
    normals[(idx + 1) * 3 + 2] = surfNormal.z;

    uvs[idx * 2] = u;
    uvs[idx * 2 + 1] = 1;
    uvs[(idx + 1) * 2] = u;
    uvs[(idx + 1) * 2 + 1] = 0;

    if (i < segments) {
      const a = idx;
      const b = idx + 1;
      const c = idx + 2;
      const d = idx + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return { geo, evalPt };
}

/**
 * Dual couture ribbons spiraling downward around the tree:
 *  1) Royal crimson velvet satin with double gold filigree trim
 *  2) Sheer champagne-gold silk organza gossamer ribbon dancing in counter-phase
 */
export function createTreeRibbon(textures) {
  const group = new THREE.Group();

  // 1. Primary Crimson Velvet & Double-Gold Ribbon
  const primary = buildSpiralRibbonGeo({
    segments: 440,
    turns: 4.35,
    startAngle: Math.PI * 0.35,
    radiusScale: 1.11,
    radiusPad: 0.08,
    minHalfW: 0.03,
    maxHalfW: 0.132,
  });

  const primaryUniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
  };
  const primaryMat = new THREE.ShaderMaterial({
    uniforms: primaryUniforms,
    vertexShader: RIBBON_VERT,
    fragmentShader: CRIMSON_RIBBON_FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const primaryMesh = new THREE.Mesh(primary.geo, primaryMat);
  primaryMesh.renderOrder = 2;
  group.add(primaryMesh);

  // 2. Secondary Sheer Champagne-Gold Silk Organza Ribbon (intertwining elegantly)
  const gossamer = buildSpiralRibbonGeo({
    segments: 380,
    turns: 4.2,
    startAngle: Math.PI * 1.32,
    radiusScale: 1.16,
    radiusPad: 0.12,
    minHalfW: 0.015,
    maxHalfW: 0.058,
  });

  const gossamerUniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
  };
  const gossamerMat = new THREE.ShaderMaterial({
    uniforms: gossamerUniforms,
    vertexShader: RIBBON_VERT,
    fragmentShader: GOSSAMER_RIBBON_FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const gossamerMesh = new THREE.Mesh(gossamer.geo, gossamerMat);
  gossamerMesh.renderOrder = 3;
  group.add(gossamerMesh);

  // Leading golden star flare riding at the crimson ribbon tip while drawing down
  const tipSpriteMat = new THREE.SpriteMaterial({
    map: textures.starFlare,
    color: new THREE.Color('#ffecba'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tipSprite = new THREE.Sprite(tipSpriteMat);
  tipSprite.scale.set(1.05, 1.05, 1);
  group.add(tipSprite);

  const sparkCount = 96;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkAlpha = new Float32Array(sparkCount);
  const sparkVel = Array.from({ length: sparkCount }, () => new THREE.Vector3());
  const sparkLife = new Float32Array(sparkCount);
  let sparkCursor = 0;

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('aAlpha', new THREE.BufferAttribute(sparkAlpha, 1));
  const sparkUniforms = {
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const sparkMat = new THREE.ShaderMaterial({
    uniforms: sparkUniforms,
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 2.6 * uPixelRatio * (14.0 / max(-mv.z, 1.5)) * aAlpha;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        gl_FragColor = vec4(1.0, 0.74, 0.26, exp(-d * d * 22.0) * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparkPoints);

  const tipPos = new THREE.Vector3();

  function reset() {
    sparkLife.fill(0);
    sparkAlpha.fill(0);
    sparkGeo.attributes.aAlpha.needsUpdate = true;
  }

  function update(dt, elapsed, t) {
    primaryUniforms.uTime.value = elapsed;
    gossamerUniforms.uTime.value = elapsed;

    // Luminous champagne-gold stardust ribbon sweeps UPWARD first (4.45s -> 6.72s, matching 00:04.5 -> 00:06.7!)
    const rawG = THREE.MathUtils.clamp((t - 4.45) / 2.25, 0, 1);
    const progG = rawG < 0.5 ? 2 * rawG * rawG : 1 - Math.pow(-2 * rawG + 2, 2) / 2;
    gossamerUniforms.uProgress.value = progG;
    gossamerMesh.visible = progG > 0.001;

    // Couture crimson-velvet & double-gold ribbon glides upward right alongside (4.85s -> 7.05s)
    const raw = THREE.MathUtils.clamp((t - 4.85) / 2.2, 0, 1);
    const progress = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
    primaryUniforms.uProgress.value = progress;
    primaryMesh.visible = progress > 0.001;

    // Bright comet tip rides the ascending golden ribbon all the way to the crown star!
    const isDrawing = progG > 0.002 && progG < 0.999;
    if (isDrawing) {
      gossamer.evalPt(progG, tipPos);
      tipSprite.visible = true;
      tipSprite.position.copy(tipPos);
      const s = 0.95 + 0.35 * Math.sin(elapsed * 22.0);
      tipSprite.scale.set(s, s, 1);
      tipSpriteMat.opacity = Math.min(1, progG * 12) * Math.min(1, (1 - progG) * 10);

      for (let k = 0; k < 2; k++) {
        const idx = sparkCursor;
        sparkCursor = (sparkCursor + 1) % sparkCount;
        sparkPos[idx * 3] = tipPos.x + (Math.random() - 0.5) * 0.1;
        sparkPos[idx * 3 + 1] = tipPos.y + (Math.random() - 0.5) * 0.1;
        sparkPos[idx * 3 + 2] = tipPos.z + (Math.random() - 0.5) * 0.1;
        sparkVel[idx].set(
          (Math.random() - 0.5) * 0.45,
          -0.18 - Math.random() * 0.35,
          (Math.random() - 0.5) * 0.45
        );
        sparkLife[idx] = 0.75 + Math.random() * 0.45;
      }
    } else {
      tipSprite.visible = false;
    }

    let anyAlive = false;
    for (let i = 0; i < sparkCount; i++) {
      if (sparkLife[i] > 0) {
        anyAlive = true;
        sparkLife[i] = Math.max(0, sparkLife[i] - dt);
        sparkPos[i * 3] += sparkVel[i].x * dt;
        sparkPos[i * 3 + 1] += sparkVel[i].y * dt;
        sparkPos[i * 3 + 2] += sparkVel[i].z * dt;
        sparkAlpha[i] = Math.min(1, sparkLife[i] * 1.3);
      } else {
        sparkAlpha[i] = 0;
      }
    }
    sparkPoints.visible = anyAlive;
    if (anyAlive) {
      sparkGeo.attributes.position.needsUpdate = true;
      sparkGeo.attributes.aAlpha.needsUpdate = true;
    }
  }

  function setPixelRatio(pr) {
    sparkUniforms.uPixelRatio.value = pr;
  }

  return { group, update, reset, setPixelRatio };
}
