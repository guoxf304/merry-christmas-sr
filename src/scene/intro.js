import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, STAR_Y, TREE_BASE_RADIUS } from './tree.js';

/**
 * Fairytale 3D Gift-Box Opening Choreography (0.0s - 7.8s):
 *  1. 0.00s - 0.88s: Couture 3D Crimson-Velvet & Molten-Gold Bow Gift Box hovers above the golden floor ring.
 *  2. 0.85s - 1.50s: Box lid & sculpted golden bow tilt, lift off, and dissolve in a shower of golden starlight
 *                    as a blazing 4-point diamond starlight flash erupts from inside the box!
 *  3. 1.15s - 3.30s: A single luminous 4-point Star Fairy springs from the box and spirals gracefully UPWARD
 *                    in 3.5 conical turns, tracing a delicate dotted golden starlight filament to the tree apex!
 *  4. 2.40s - 3.45s: The open gift box descends gently into the glowing center of the base ring and dissolves
 *                    into a shimmering golden fountain feeding the bottom-to-top tree bloom!
 *  5. 6.72s - 7.75s: Right when the ascending golden ribbon reaches the apex, a celebratory radial starburst
 *                    sparkler ring explodes gracefully around the Crown Star Topper!
 */
export function createIntroSequence(textures) {
  const group = new THREE.Group();

  // =========================================================================
  // 1. COUTURE 3D CRIMSON VELVET & MOLTEN GOLD GIFT BOX
  // =========================================================================
  const giftRoot = new THREE.Group();
  giftRoot.position.set(0, 0.35, 0);
  group.add(giftRoot);

  // Materials (deep luxury crimson satin + gleaming 24K gold ribbon)
  const boxVelvetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b80e34'),
    emissive: new THREE.Color('#4a0618'),
    emissiveIntensity: 0.55,
    roughness: 0.32,
    metalness: 0.25,
    transparent: true,
    opacity: 1,
  });

  const goldRibbonMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffd36b'),
    emissive: new THREE.Color('#c87c18'),
    emissiveIntensity: 0.52,
    roughness: 0.18,
    metalness: 0.88,
    transparent: true,
    opacity: 1,
  });

  const innerGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fff4d0'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // --- Box Base ---
  const baseGroup = new THREE.Group();
  giftRoot.add(baseGroup);

  const boxSize = 1.08;
  const baseH = 0.82;
  const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(boxSize, baseH, boxSize), boxVelvetMat);
  baseGroup.add(baseMesh);

  // Crossed vertical golden satin ribbons wrapping the base
  const ribW = 0.19;
  const ribZ = new THREE.Mesh(
    new THREE.BoxGeometry(ribW, baseH + 0.015, boxSize + 0.025),
    goldRibbonMat
  );
  const ribX = new THREE.Mesh(
    new THREE.BoxGeometry(boxSize + 0.025, baseH + 0.015, ribW),
    goldRibbonMat
  );
  baseGroup.add(ribZ, ribX);

  // Glowing golden light plane tucked right inside the open top of the box
  const innerLightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(boxSize * 0.92, boxSize * 0.92),
    innerGlowMat
  );
  innerLightPlane.rotation.x = -Math.PI / 2;
  innerLightPlane.position.y = baseH * 0.5 + 0.01;
  baseGroup.add(innerLightPlane);

  // --- Box Lid + Sculpted Couture Bow ---
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, baseH * 0.5 + 0.12, 0);
  giftRoot.add(lidGroup);

  const lidW = boxSize + 0.09;
  const lidH = 0.24;
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, lidW), boxVelvetMat.clone());
  lidGroup.add(lidMesh);

  const lidGoldMat = goldRibbonMat.clone();
  const lidRibZ = new THREE.Mesh(
    new THREE.BoxGeometry(ribW, lidH + 0.015, lidW + 0.025),
    lidGoldMat
  );
  const lidRibX = new THREE.Mesh(
    new THREE.BoxGeometry(lidW + 0.025, lidH + 0.015, ribW),
    lidGoldMat
  );
  lidGroup.add(lidRibZ, lidRibX);

  // Sculpted 3D satin bow atop the lid (4 graceful ribbon loops + golden pearl center knot + two tails)
  const bowGroup = new THREE.Group();
  bowGroup.position.y = lidH * 0.5 + 0.05;
  lidGroup.add(bowGroup);

  const bowVelvetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d91844'),
    emissive: new THREE.Color('#5a081e'),
    emissiveIntensity: 0.48,
    roughness: 0.28,
    metalness: 0.35,
    transparent: true,
    opacity: 1,
  });

  const loopGeo = new THREE.TorusGeometry(0.21, 0.068, 14, 28);
  const loopOffsets = [
    { x: -0.22, z: 0.02, ry: 0.22, rz: 0.36 },
    { x: 0.22, z: 0.02, ry: -0.22, rz: -0.36 },
    { x: -0.15, z: -0.14, ry: -0.5, rz: 0.22 },
    { x: 0.15, z: -0.14, ry: 0.5, rz: -0.22 },
  ];
  for (const l of loopOffsets) {
    const m = new THREE.Mesh(loopGeo, bowVelvetMat);
    m.position.set(l.x, 0.14, l.z);
    m.rotation.set(0.28, l.ry, l.rz);
    m.scale.set(1.22, 0.78, 0.62);
    bowGroup.add(m);
  }
  // Golden pearl center knot
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), lidGoldMat);
  knot.position.set(0, 0.11, 0.04);
  bowGroup.add(knot);

  // Two draped ribbon tails on the front of the bow
  const tailGeo = new THREE.BoxGeometry(0.11, 0.42, 0.025);
  const tailL = new THREE.Mesh(tailGeo, lidGoldMat);
  tailL.position.set(-0.14, -0.05, 0.12);
  tailL.rotation.z = -0.32;
  const tailR = new THREE.Mesh(tailGeo, lidGoldMat);
  tailR.position.set(0.14, -0.05, 0.12);
  tailR.rotation.z = 0.32;
  bowGroup.add(tailL, tailR);

  // Soft warm golden glow behind the gift box + blazing burst sprite when it opens!
  const boxAuraMat = new THREE.SpriteMaterial({
    map: textures.glow,
    color: new THREE.Color('#ff8ea0'),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const boxAura = new THREE.Sprite(boxAuraMat);
  boxAura.scale.set(3.4, 3.4, 1);
  giftRoot.add(boxAura);

  const openFlashMat = new THREE.SpriteMaterial({
    map: textures.starFlare,
    color: new THREE.Color('#fff9e6'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const openFlash = new THREE.Sprite(openFlashMat);
  openFlash.position.set(0, 0.48, 0.45);
  giftRoot.add(openFlash);

  // Sparkle fountain popping out of the box when it unwraps (160 golden stars)
  const popCount = 160;
  const popPos = new Float32Array(popCount * 3);
  const popSizes = new Float32Array(popCount);
  const popSeeds = [];
  for (let i = 0; i < popCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.55 + Math.random() * 1.9;
    popSeeds.push({
      vx: Math.cos(ang) * spd,
      vy: 1.2 + Math.random() * 2.6,
      vz: Math.sin(ang) * spd,
      delay: Math.random() * 0.35,
    });
    popSizes[i] = 1.2 + Math.random() * 2.6;
  }
  const popGeo = new THREE.BufferGeometry();
  popGeo.setAttribute('position', new THREE.BufferAttribute(popPos, 3));
  popGeo.setAttribute('aSize', new THREE.BufferAttribute(popSizes, 1));
  const popUniforms = {
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const popMat = new THREE.ShaderMaterial({
    uniforms: popUniforms,
    vertexShader: /* glsl */ `
      attribute float aSize;
      uniform float uPixelRatio;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (15.0 / max(-mv.z, 1.5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 24.0);
        gl_FragColor = vec4(1.15, 0.88, 0.42, core * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const popPoints = new THREE.Points(popGeo, popMat);
  giftRoot.add(popPoints);

  // =========================================================================
  // 2. RISING STAR FAIRY & DELICATE GOLDEN CONICAL SPIRAL THREAD (1.15s - 4.75s)
  //    (Matches frames 00:01.5 -> 00:02.0 -> 00:02.5 -> 00:03.0 -> 00:03.5!)
  // =========================================================================
  const SPIRAL_SEGS = 280;
  const SPIRAL_TURNS = 3.55;

  function evalFairySpiral(u, target) {
    // u = 0 at open box mouth -> u = 1 right at STAR_Y apex
    const y = THREE.MathUtils.lerp(TREE_BASE_Y + 0.32, STAR_Y, Math.pow(u, 0.94));
    // Smooth wide sweep out of box into conical outline tapering gracefully to 0 at apex
    const launchOut = THREE.MathUtils.smoothstep(u, 0.0, 0.14);
    const coneR = (TREE_BASE_RADIUS * 1.12) * Math.pow(Math.max(0, 1.0 - u), 0.88) * launchOut;
    const angle = -Math.PI * 0.45 + u * Math.PI * 2 * SPIRAL_TURNS;
    target.set(Math.cos(angle) * coneR, y, Math.sin(angle) * coneR);
    return target;
  }

  // Fine continuous glowing golden filament line
  const threadPositions = new Float32Array(SPIRAL_SEGS * 3);
  const threadColors = new Float32Array(SPIRAL_SEGS * 3);
  const tmpV = new THREE.Vector3();
  for (let i = 0; i < SPIRAL_SEGS; i++) {
    const u = i / (SPIRAL_SEGS - 1);
    evalFairySpiral(u, tmpV);
    threadPositions[i * 3] = tmpV.x;
    threadPositions[i * 3 + 1] = tmpV.y;
    threadPositions[i * 3 + 2] = tmpV.z;
    threadColors[i * 3] = 1.0;
    threadColors[i * 3 + 1] = 0.84;
    threadColors[i * 3 + 2] = 0.48;
  }
  const threadGeo = new THREE.BufferGeometry();
  threadGeo.setAttribute('position', new THREE.BufferAttribute(threadPositions, 3));
  threadGeo.setAttribute('color', new THREE.BufferAttribute(threadColors, 3));
  threadGeo.setDrawRange(0, 0);
  const threadMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const threadLine = new THREE.Line(threadGeo, threadMat);
  group.add(threadLine);

  // Sparkling golden star-beads dotted gracefully along the delicate spiral thread!
  const beadCount = 260;
  const beadPos = new Float32Array(beadCount * 3);
  const beadU = new Float32Array(beadCount);
  const beadSizes = new Float32Array(beadCount);
  const beadPhases = new Float32Array(beadCount);
  for (let i = 0; i < beadCount; i++) {
    const u = i / (beadCount - 1);
    evalFairySpiral(u, tmpV);
    const jitter = (Math.random() - 0.5) * 0.06;
    beadPos[i * 3] = tmpV.x + jitter;
    beadPos[i * 3 + 1] = tmpV.y + jitter;
    beadPos[i * 3 + 2] = tmpV.z + jitter;
    beadU[i] = u;
    beadSizes[i] = i % 6 === 0 ? 3.2 : 1.35 + Math.random() * 1.1;
    beadPhases[i] = Math.random() * Math.PI * 2;
  }
  const beadGeo = new THREE.BufferGeometry();
  beadGeo.setAttribute('position', new THREE.BufferAttribute(beadPos, 3));
  beadGeo.setAttribute('aU', new THREE.BufferAttribute(beadU, 1));
  beadGeo.setAttribute('aSize', new THREE.BufferAttribute(beadSizes, 1));
  beadGeo.setAttribute('aPhase', new THREE.BufferAttribute(beadPhases, 1));

  const beadUniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const beadMat = new THREE.ShaderMaterial({
    uniforms: beadUniforms,
    vertexShader: /* glsl */ `
      attribute float aU;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uProgress;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        float vis = step(aU, uProgress);
        float tw = 0.55 + 0.45 * sin(uTime * 8.0 + aPhase * 6.28);
        // Subtle glow boost near advancing head
        float headBoost = smoothstep(0.08, 0.0, max(0.0, uProgress - aU));
        vAlpha = vis * (0.65 + 0.35 * tw + headBoost * 0.5);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (15.0 / max(-mv.z, 1.5)) * (0.85 + 0.45 * headBoost);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 24.0);
        gl_FragColor = vec4(1.18, 0.94, 0.52, core * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beadPoints = new THREE.Points(beadGeo, beadMat);
  group.add(beadPoints);

  // Leading radiant 4-point Diamond Star Fairy tracing the upward conical spiral!
  const fairyStarMat = new THREE.SpriteMaterial({
    map: textures.starFlare,
    color: new THREE.Color('#fff9e6'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fairyStar = new THREE.Sprite(fairyStarMat);
  group.add(fairyStar);

  const fairyHaloMat = new THREE.SpriteMaterial({
    map: textures.glow,
    color: new THREE.Color('#ffc45c'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fairyHalo = new THREE.Sprite(fairyHaloMat);
  group.add(fairyHalo);

  // =========================================================================
  // 3. CROWN STAR RADIAL SPARKLER BURST AT TREE APEX (6.68s - 7.95s — Frame 00:07.0!)
  // =========================================================================
  const burstCount = 240;
  const burstPos = new Float32Array(burstCount * 3);
  const burstCol = new Float32Array(burstCount * 3);
  const burstSizes = new Float32Array(burstCount);
  const burstDirs = [];
  for (let i = 0; i < burstCount; i++) {
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const spd = 0.95 + Math.pow(Math.random(), 0.7) * 1.95;
    burstDirs.push({
      dx: s * Math.cos(phi) * spd,
      dy: s * Math.sin(phi) * spd,
      dz: u * spd * 0.55,
    });
    const warm = Math.random();
    const c =
      warm < 0.65
        ? new THREE.Color('#ffe08c')
        : warm < 0.88
          ? new THREE.Color('#fff9ee')
          : new THREE.Color('#ff9ab0');
    burstCol[i * 3] = c.r;
    burstCol[i * 3 + 1] = c.g;
    burstCol[i * 3 + 2] = c.b;
    burstSizes[i] = 1.4 + Math.random() * 2.6;
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('aColor', new THREE.BufferAttribute(burstCol, 3));
  burstGeo.setAttribute('aSize', new THREE.BufferAttribute(burstSizes, 1));
  const burstUniforms = {
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  const burstMat = new THREE.ShaderMaterial({
    uniforms: burstUniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      uniform float uPixelRatio;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (15.5 / max(-mv.z, 1.5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 24.0);
        gl_FragColor = vec4(vColor * 1.25, core * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const crownBurstPoints = new THREE.Points(burstGeo, burstMat);
  crownBurstPoints.position.set(0, STAR_Y, 0);
  group.add(crownBurstPoints);

  const crownFlashMat = new THREE.SpriteMaterial({
    map: textures.starFlare,
    color: new THREE.Color('#fff7dc'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const crownFlash = new THREE.Sprite(crownFlashMat);
  crownFlash.position.set(0, STAR_Y, 0.25);
  group.add(crownFlash);

  const fairyPos = new THREE.Vector3();

  function update(dt, elapsed, t) {
    if (t > 8.2) {
      group.visible = false;
      return;
    }
    group.visible = true;

    // --- 1. 3D Gift Box Hover, Unwrap & Dissolve into Base Ring (0.0s - 3.35s) ---
    if (t < 3.45) {
      giftRoot.visible = true;

      // Hover gracefully at center (0..0.85s), then descend smoothly into the golden base ring (1.1s..2.5s)!
      const descend = THREE.MathUtils.smoothstep(t, 1.05, 2.35);
      const hoverY = Math.sin(elapsed * 3.0) * 0.08 * (1 - descend);
      giftRoot.position.y = THREE.MathUtils.lerp(0.32, TREE_BASE_Y + 0.16, descend) + hoverY;

      // Gentle charming rotation + playful anticipatory wiggle right before popping open (0.45s..0.85s)
      const wigglePhase = THREE.MathUtils.smoothstep(t, 0.42, 0.72) * (1 - THREE.MathUtils.smoothstep(t, 0.85, 1.05));
      giftRoot.rotation.y = 0.42 + Math.sin(elapsed * 0.9) * 0.16 + descend * 0.4;
      giftRoot.rotation.z = Math.sin(t * 28.0) * 0.065 * wigglePhase;

      // Scale shrinks delicately as it settles & melts into the tree base fountain (1.6s..3.25s)
      const shrinkIntoBase = THREE.MathUtils.lerp(1.0, 0.42, THREE.MathUtils.smoothstep(t, 1.15, 2.55));
      const baseFade = 1.0 - THREE.MathUtils.smoothstep(t, 2.45, 3.25);
      giftRoot.scale.setScalar(Math.max(0.001, shrinkIntoBase * (0.4 + 0.6 * baseFade)));

      boxVelvetMat.opacity = baseFade;
      goldRibbonMat.opacity = baseFade;
      boxAuraMat.opacity = (0.52 + 0.2 * Math.sin(elapsed * 4.0)) * baseFade;

      // Inner golden light glows intensely as lid opens
      const openP = THREE.MathUtils.smoothstep(t, 0.78, 1.15);
      innerGlowMat.opacity = openP * baseFade * 0.95;

      // Lid tilts & floats gracefully upward & dissolves (0.76s -> 1.55s)
      const lidLift = THREE.MathUtils.smoothstep(t, 0.76, 1.52);
      const lidFade = 1.0 - THREE.MathUtils.smoothstep(t, 1.02, 1.52);
      lidGroup.visible = lidFade > 0.01;
      lidGroup.position.set(
        lidLift * 0.34,
        baseH * 0.5 + 0.12 + lidLift * 1.15,
        -lidLift * 0.12
      );
      lidGroup.rotation.set(-lidLift * 0.32, lidLift * 0.45, -lidLift * 0.58);
      lidMesh.material.opacity = lidFade;
      lidGoldMat.opacity = lidFade;
      bowVelvetMat.opacity = lidFade;

      // Blazing 4-point starlight flash bursting from open box (0.85s -> 2.75s)
      const flashRise = THREE.MathUtils.smoothstep(t, 0.84, 1.12);
      const flashSettle = 1.0 - THREE.MathUtils.smoothstep(t, 2.35, 3.15);
      const flashPulse = 0.88 + 0.18 * Math.sin(elapsed * 16.0);
      openFlash.visible = flashRise * flashSettle > 0.01;
      openFlashMat.opacity = flashRise * flashSettle * 1.05;
      const flashScale = (1.1 + 1.6 * (1 - THREE.MathUtils.smoothstep(t, 1.15, 1.75))) * flashPulse;
      openFlash.scale.set(flashScale, flashScale, 1);

      // Golden sparkle fountain popping out of the box when it opens (0.88s -> 2.4s)
      const pt = t - 0.88;
      if (pt > 0 && pt < 1.65) {
        popPoints.visible = true;
        const pArr = popGeo.attributes.position.array;
        for (let i = 0; i < popCount; i++) {
          const sd = popSeeds[i];
          const lt = Math.max(0, pt - sd.delay);
          pArr[i * 3] = sd.vx * lt;
          pArr[i * 3 + 1] = 0.4 + sd.vy * lt - 1.55 * lt * lt;
          pArr[i * 3 + 2] = sd.vz * lt;
        }
        popGeo.attributes.position.needsUpdate = true;
        popUniforms.uOpacity.value =
          THREE.MathUtils.smoothstep(pt, 0.0, 0.15) * (1.0 - THREE.MathUtils.smoothstep(pt, 0.7, 1.6));
      } else {
        popPoints.visible = false;
      }
    } else {
      giftRoot.visible = false;
    }

    // --- 2. Rising Star Fairy & Conical Golden Spiral Thread (1.12s - 4.85s) ---
    if (t >= 1.1 && t <= 4.9) {
      const rawProg = THREE.MathUtils.clamp((t - 1.15) / 2.15, 0, 1);
      // Graceful ease-in-out acceleration along the 3.5-turn conical spiral
      const prog = rawProg < 0.5 ? 2 * rawProg * rawProg : 1 - Math.pow(-2 * rawProg + 2, 2) / 2;
      const threadFadeOut = 1.0 - THREE.MathUtils.smoothstep(t, 3.65, 4.78);

      threadLine.visible = prog > 0.005 && threadFadeOut > 0.01;
      beadPoints.visible = threadLine.visible;
      threadGeo.setDrawRange(0, Math.floor(prog * SPIRAL_SEGS));
      threadMat.opacity = 0.78 * threadFadeOut;

      beadUniforms.uTime.value = elapsed;
      beadUniforms.uProgress.value = prog;
      beadUniforms.uOpacity.value = 0.96 * threadFadeOut;

      // Radiant 4-point Diamond Star Fairy riding the tip & perching briefly at apex
      const starFade =
        THREE.MathUtils.smoothstep(t, 1.12, 1.32) *
        (1.0 - THREE.MathUtils.smoothstep(t, 3.85, 4.55));
      fairyStar.visible = starFade > 0.01;
      fairyHalo.visible = starFade > 0.01;
      if (fairyStar.visible) {
        evalFairySpiral(prog, fairyPos);
        fairyStar.position.copy(fairyPos);
        fairyHalo.position.copy(fairyPos);
        const pulse = 0.92 + 0.14 * Math.sin(elapsed * 16.0);
        const s = (1.55 + 0.35 * THREE.MathUtils.smoothstep(prog, 0.85, 1.0)) * pulse;
        fairyStar.scale.set(s, s, 1);
        fairyHalo.scale.set(s * 0.72, s * 0.72, 1);
        fairyStarMat.opacity = starFade;
        fairyHaloMat.opacity = starFade * 0.7;
      }
    } else {
      threadLine.visible = false;
      beadPoints.visible = false;
      fairyStar.visible = false;
      fairyHalo.visible = false;
    }

    // --- 3. Crown Star Radial Sparkler Burst at Apex (6.68s - 8.05s — Frame 00:07.0!) ---
    if (t >= 6.68 && t <= 8.05) {
      crownBurstPoints.visible = true;
      crownFlash.visible = true;
      const bt = t - 6.68; // 0 .. 1.37
      const expand = 1.0 - Math.exp(-bt * 3.2);
      const pArr = burstGeo.attributes.position.array;
      for (let i = 0; i < burstCount; i++) {
        const d = burstDirs[i];
        pArr[i * 3] = d.dx * expand;
        pArr[i * 3 + 1] = d.dy * expand - bt * bt * 0.25;
        pArr[i * 3 + 2] = d.dz * expand;
      }
      burstGeo.attributes.position.needsUpdate = true;
      burstUniforms.uOpacity.value =
        THREE.MathUtils.smoothstep(bt, 0.0, 0.12) * (1.0 - THREE.MathUtils.smoothstep(bt, 0.55, 1.32));

      const fGlow =
        THREE.MathUtils.smoothstep(bt, 0.0, 0.14) * (1.0 - THREE.MathUtils.smoothstep(bt, 0.22, 0.78));
      crownFlashMat.opacity = fGlow * 1.15;
      const fs = 0.8 + fGlow * 2.8;
      crownFlash.scale.set(fs, fs, 1);
    } else {
      crownBurstPoints.visible = false;
      crownFlash.visible = false;
    }
  }

  function setPixelRatio(pr) {
    popUniforms.uPixelRatio.value = pr;
    beadUniforms.uPixelRatio.value = pr;
    burstUniforms.uPixelRatio.value = pr;
  }

  return { group, update, setPixelRatio };
}
