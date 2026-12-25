import * as THREE from 'three';

const PALETTES = [
  // Rose Gold & Champagne
  [new THREE.Color('#fff5db'), new THREE.Color('#ffd078'), new THREE.Color('#ff6e8e')],
  // Champagne Gold & Ice Blue
  [new THREE.Color('#ffffff'), new THREE.Color('#ffe08c'), new THREE.Color('#7cd0ff')],
  // Pure Golden Willow
  [new THREE.Color('#fff8e0'), new THREE.Color('#ffc44d'), new THREE.Color('#e08424')],
  // Ruby Pink & Pearl
  [new THREE.Color('#fff2f6'), new THREE.Color('#ff5e84'), new THREE.Color('#ffb87a')],
  // Aurora Mint & Gold
  [new THREE.Color('#f4fffb'), new THREE.Color('#70f5cf'), new THREE.Color('#ffda7a')],
];

/**
 * Choreographed initial fireworks matching frames 00:10.5 - 00:17.5:
 * Left and right sky bursts framing the Christmas tree cleanly!
 */
const CHOREO_EVENTS = [
  // Gentle prelude fireworks framing the right-shifted tree & open upper sky
  { t: 11.2, startX: -4.2, targetX: -3.55, targetY: 2.85, targetZ: -3.2, style: 'chrysanthemum', palette: 0, scale: 1.0 },
  { t: 12.9, startX: 3.1, targetX: 2.85, targetY: 2.75, targetZ: -3.4, style: 'chrysanthemum', palette: 1, scale: 1.08 },
  // Grand symmetrical crescendo right as Merry Christmas & Dear Wang Jing bloom!
  { t: 16.0, startX: -3.8, targetX: -3.35, targetY: 3.05, targetZ: -3.0, style: 'willow', palette: 2, scale: 1.15 },
  { t: 16.35, startX: 3.0, targetX: 2.75, targetY: 2.95, targetZ: -3.2, style: 'willow', palette: 1, scale: 1.16 },
  { t: 17.4, startX: -4.6, targetX: -4.15, targetY: 2.75, targetZ: -2.8, style: 'chrysanthemum', palette: 0, scale: 1.1 },
  { t: 17.75, startX: 3.2, targetX: 2.9, targetY: 2.35, targetZ: -2.9, style: 'heart', palette: 3, scale: 1.08 },
];

export function createFireworks(textures, onBurstAudio) {
  const group = new THREE.Group();

  const rockets = [];
  const bursts = [];
  let firedChoreo = new Set();
  let nextAmbientTime = 20.5;
  let pixelRatio = Math.min(window.devicePixelRatio, 2);

  /**
   * Launches a rocket from the bottom sky up to (targetX, targetY, targetZ),
   * where it explodes into the chosen firework style!
   */
  function launch({
    startX,
    targetX,
    targetY,
    targetZ = -3.0,
    style = 'chrysanthemum',
    palette = Math.floor(Math.random() * PALETTES.length),
    scale = 1.0,
    instant = false,
  }) {
    if (instant) {
      spawnBurst(new THREE.Vector3(targetX, targetY, targetZ), style, palette, scale);
      return;
    }

    const sx = startX !== undefined ? startX : targetX + (Math.random() - 0.5) * 1.4;
    const startPos = new THREE.Vector3(sx, -2.5, targetZ);
    const targetPos = new THREE.Vector3(targetX, targetY, targetZ);
    const duration = 0.72 + Math.random() * 0.22;

    // Rocket glowing trail line (18 trailing samples)
    const TRAIL_LEN = 18;
    const trailPositions = new Float32Array(TRAIL_LEN * 3);
    const trailColors = new Float32Array(TRAIL_LEN * 3);
    for (let i = 0; i < TRAIL_LEN; i++) {
      trailPositions[i * 3] = startPos.x;
      trailPositions[i * 3 + 1] = startPos.y;
      trailPositions[i * 3 + 2] = startPos.z;
      const f = 1.0 - i / (TRAIL_LEN - 1);
      trailColors[i * 3] = 1.0 * f;
      trailColors[i * 3 + 1] = 0.86 * f;
      trailColors[i * 3 + 2] = 0.52 * f;
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    group.add(line);

    const headMat = new THREE.SpriteMaterial({
      map: textures.starFlare,
      color: new THREE.Color('#fff2cc'),
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const head = new THREE.Sprite(headMat);
    head.scale.set(0.48, 0.48, 1);
    head.position.copy(startPos);
    group.add(head);

    rockets.push({
      startPos,
      targetPos,
      ctrlOffset: (Math.random() - 0.5) * 0.55,
      age: 0,
      duration,
      style,
      palette,
      scale,
      line,
      head,
      history: Array.from({ length: TRAIL_LEN }, () => startPos.clone()),
    });
  }

  function spawnBurst(origin, style, paletteIdx, scale) {
    if (onBurstAudio) onBurstAudio();

    const pal = PALETTES[paletteIdx % PALETTES.length];
    const isWillow = style === 'willow';
    const isHeart = style === 'heart';
    const count = isHeart ? 140 : isWillow ? 165 : 155;
    const trailSteps = isWillow ? 9 : 6;

    const velocities = [];
    const baseColors = [];
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      let vx;
      let vy;
      let vz;
      if (isHeart) {
        // Parametric heart curve + inner sparkle ring
        const t = (i / count) * Math.PI * 2;
        const layer = i % 3 === 0 ? 0.62 : 1.0;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy =
          13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const norm = 0.165 * scale * layer * (0.92 + Math.random() * 0.16);
        vx = hx * norm;
        vy = hy * norm;
        vz = (Math.random() - 0.5) * 0.65 * scale;
      } else {
        // Spherical burst (uniform Fibonacci-ish with organic jitter)
        const u = Math.random() * 2 - 1;
        const phi = Math.random() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        // Inner core ring + outer chrysanthemum shell
        const shell = Math.random() < 0.25 ? 0.52 + Math.random() * 0.22 : 0.84 + Math.random() * 0.26;
        const speed = (isWillow ? 3.55 : 3.25) * scale * shell;
        vx = s * Math.cos(phi) * speed;
        vy = s * Math.sin(phi) * speed;
        vz = u * speed * 0.6;
      }
      velocities.push(new THREE.Vector3(vx, vy, vz));
      const c = pal[i % pal.length].clone();
      baseColors.push(c);
      phases[i] = Math.random() * Math.PI * 2;
    }

    // Streak lines (count * (trailSteps - 1) segments)
    const segCount = count * (trailSteps - 1);
    const linePos = new Float32Array(segCount * 2 * 3);
    const lineCol = new Float32Array(segCount * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const streakMesh = new THREE.LineSegments(lineGeo, lineMat);
    group.add(streakMesh);

    // Bright glittering tip points
    const tipPos = new Float32Array(count * 3);
    const tipCol = new Float32Array(count * 3);
    const tipSizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      tipPos[i * 3] = origin.x;
      tipPos[i * 3 + 1] = origin.y;
      tipPos[i * 3 + 2] = origin.z;
      tipCol[i * 3] = baseColors[i].r;
      tipCol[i * 3 + 1] = baseColors[i].g;
      tipCol[i * 3 + 2] = baseColors[i].b;
      tipSizes[i] = (isWillow ? 2.4 : 2.9) + Math.random() * 1.8;
    }
    const tipGeo = new THREE.BufferGeometry();
    tipGeo.setAttribute('position', new THREE.BufferAttribute(tipPos, 3));
    tipGeo.setAttribute('aColor', new THREE.BufferAttribute(tipCol, 3));
    tipGeo.setAttribute('aSize', new THREE.BufferAttribute(tipSizes, 1));
    tipGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const tipUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uPixelRatio: { value: pixelRatio },
    };
    const tipMat = new THREE.ShaderMaterial({
      uniforms: tipUniforms,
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
          vTwinkle = 0.5 + 0.5 * sin(uTime * 16.0 + aPhase * 6.28);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (15.5 / max(-mv.z, 1.5)) * (0.7 + 0.55 * vTwinkle);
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
          float core = exp(-d * d * 20.0);
          gl_FragColor = vec4(mix(vColor * 1.45, vec3(1.25), core * 0.45), core * (0.65 + 0.35 * vTwinkle) * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const tipPoints = new THREE.Points(tipGeo, tipMat);
    group.add(tipPoints);

    // Brief central burst flash glow
    const flashMat = new THREE.SpriteMaterial({
      map: textures.glow,
      color: pal[0],
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flash = new THREE.Sprite(flashMat);
    flash.position.copy(origin);
    flash.scale.setScalar(1.4 * scale);
    group.add(flash);

    const histories = Array.from({ length: count }, () =>
      Array.from({ length: trailSteps }, () => origin.clone())
    );
    const curPositions = Array.from({ length: count }, () => origin.clone());

    bursts.push({
      age: 0,
      duration: isWillow ? 2.85 : isHeart ? 2.45 : 2.15,
      drag: isWillow ? 1.55 : 1.95,
      gravity: isWillow ? 1.22 : 0.92,
      count,
      trailSteps,
      curPositions,
      velocities,
      baseColors,
      histories,
      streakMesh,
      tipPoints,
      tipUniforms,
      flash,
      scale,
      sampleAcc: 0,
    });
  }

  function launchRandom() {
    const side = Math.random() < 0.55 ? -1 : 1;
    const targetX = side < 0 ? -(2.8 + Math.random() * 2.6) : 2.2 + Math.random() * 1.4;
    const targetY = 1.95 + Math.random() * 1.65;
    const targetZ = -2.4 - Math.random() * 2.4;
    const roll = Math.random();
    const style = roll < 0.52 ? 'chrysanthemum' : roll < 0.84 ? 'willow' : 'heart';
    launch({
      startX: targetX + (Math.random() - 0.5) * 1.4,
      targetX,
      targetY,
      targetZ,
      style,
      palette: Math.floor(Math.random() * PALETTES.length),
      scale: 0.92 + Math.random() * 0.36,
    });
  }

  function clearAll() {
    for (const r of rockets) {
      group.remove(r.line);
      group.remove(r.head);
      r.line.geometry.dispose();
      r.line.material.dispose();
      r.head.material.dispose();
    }
    rockets.length = 0;

    for (const b of bursts) {
      group.remove(b.streakMesh);
      group.remove(b.tipPoints);
      group.remove(b.flash);
      b.streakMesh.geometry.dispose();
      b.streakMesh.material.dispose();
      b.tipPoints.geometry.dispose();
      b.tipPoints.material.dispose();
      b.flash.material.dispose();
    }
    bursts.length = 0;
  }

  function reset() {
    clearAll();
    firedChoreo.clear();
    nextAmbientTime = 20.5;
  }

  function update(dt, elapsed, t) {
    // 1. Trigger choreographed fireworks matching the video
    for (let i = 0; i < CHOREO_EVENTS.length; i++) {
      const ev = CHOREO_EVENTS[i];
      if (!firedChoreo.has(i) && t >= ev.t && t < ev.t + 1.5) {
        firedChoreo.add(i);
        launch(ev);
      }
    }

    // 2. Gentle periodic ambient fireworks after 20.5s
    if (t >= nextAmbientTime) {
      launchRandom();
      nextAmbientTime = t + 3.2 + Math.random() * 2.8;
    }

    // 3. Update ascending rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.age += dt;
      const p = Math.min(1, r.age / r.duration);
      const eased = 1.0 - Math.pow(1.0 - p, 2.2);

      const pos = new THREE.Vector3().lerpVectors(r.startPos, r.targetPos, eased);
      pos.x += Math.sin(p * Math.PI) * r.ctrlOffset;

      r.head.position.copy(pos);
      r.history.pop();
      r.history.unshift(pos.clone());

      const pAttr = r.line.geometry.attributes.position;
      for (let k = 0; k < r.history.length; k++) {
        pAttr.setXYZ(k, r.history[k].x, r.history[k].y, r.history[k].z);
      }
      pAttr.needsUpdate = true;

      if (p >= 1) {
        spawnBurst(r.targetPos, r.style, r.palette, r.scale);
        group.remove(r.line);
        group.remove(r.head);
        r.line.geometry.dispose();
        r.line.material.dispose();
        r.head.material.dispose();
        rockets.splice(i, 1);
      }
    }

    // 4. Update active firework bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const lifeRatio = b.age / b.duration;
      if (lifeRatio >= 1) {
        group.remove(b.streakMesh);
        group.remove(b.tipPoints);
        group.remove(b.flash);
        b.streakMesh.geometry.dispose();
        b.streakMesh.material.dispose();
        b.tipPoints.geometry.dispose();
        b.tipPoints.material.dispose();
        b.flash.material.dispose();
        bursts.splice(i, 1);
        continue;
      }

      // Flash fades quickly in the first 0.3s
      const flashAlpha = Math.max(0, 1.0 - b.age * 3.6);
      b.flash.material.opacity = flashAlpha * 0.85;
      b.flash.scale.setScalar((1.2 + b.age * 3.8) * b.scale);

      const dragFactor = Math.exp(-b.drag * dt);
      b.sampleAcc += dt;
      const shiftHistory = b.sampleAcc >= 0.022;
      if (shiftHistory) b.sampleAcc = 0;

      const tipArr = b.tipPoints.geometry.attributes.position.array;
      const linePosArr = b.streakMesh.geometry.attributes.position.array;
      const lineColArr = b.streakMesh.geometry.attributes.color.array;

      const overallFade = 1.0 - THREE.MathUtils.smoothstep(lifeRatio, 0.45, 1.0);
      let segIdx = 0;

      for (let p = 0; p < b.count; p++) {
        const vel = b.velocities[p];
        vel.multiplyScalar(dragFactor);
        vel.y -= b.gravity * dt;

        const cur = b.curPositions[p];
        cur.addScaledVector(vel, dt);

        tipArr[p * 3] = cur.x;
        tipArr[p * 3 + 1] = cur.y;
        tipArr[p * 3 + 2] = cur.z;

        const hist = b.histories[p];
        if (shiftHistory) {
          hist.pop();
          hist.unshift(cur.clone());
        } else {
          hist[0].copy(cur);
        }

        const c = b.baseColors[p];
        for (let s = 0; s < b.trailSteps - 1; s++) {
          const a = hist[s];
          const next = hist[s + 1];
          const f0 = Math.pow(1.0 - s / (b.trailSteps - 1), 1.35) * overallFade;
          const f1 = Math.pow(1.0 - (s + 1) / (b.trailSteps - 1), 1.35) * overallFade;

          const base = segIdx * 6;
          linePosArr[base + 0] = a.x;
          linePosArr[base + 1] = a.y;
          linePosArr[base + 2] = a.z;
          linePosArr[base + 3] = next.x;
          linePosArr[base + 4] = next.y;
          linePosArr[base + 5] = next.z;

          lineColArr[base + 0] = c.r * f0;
          lineColArr[base + 1] = c.g * f0;
          lineColArr[base + 2] = c.b * f0;
          lineColArr[base + 3] = c.r * f1;
          lineColArr[base + 4] = c.g * f1;
          lineColArr[base + 5] = c.b * f1;
          segIdx++;
        }
      }

      b.tipPoints.geometry.attributes.position.needsUpdate = true;
      b.streakMesh.geometry.attributes.position.needsUpdate = true;
      b.streakMesh.geometry.attributes.color.needsUpdate = true;
      b.tipUniforms.uTime.value = elapsed;
      b.tipUniforms.uOpacity.value = overallFade;
      b.streakMesh.material.opacity = overallFade * 0.92;
    }
  }

  function setPixelRatio(pr) {
    pixelRatio = pr;
    for (const b of bursts) {
      b.tipUniforms.uPixelRatio.value = pr;
    }
  }

  return { group, update, launch, launchRandom, reset, setPixelRatio };
}
