import * as THREE from 'three';
import { TREE_BASE_Y, STAR_Y } from './tree.js';

/**
 * Twin fairy-light comets that emerge at the ground ring at t = 10.0s,
 * orbit wide around the base, spiral gracefully UPWARD outside the tree
 * leaving delicate glittering stardust trails, and circle the golden star topper at t = 13.0s!
 */
export function createAscendingWisps(textures, onReachStar) {
  const group = new THREE.Group();

  const TRAIL_POINTS = 260;

  function makeWisp(phaseOffset, tintHex) {
    // Sparkling head sprite
    const headMat = new THREE.SpriteMaterial({
      map: textures.starFlare,
      color: new THREE.Color('#fff9e6'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const headSprite = new THREE.Sprite(headMat);
    headSprite.scale.set(0.85, 0.85, 1);
    group.add(headSprite);

    const haloMat = new THREE.SpriteMaterial({
      map: textures.glow,
      color: new THREE.Color(tintHex),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(0.75, 0.75, 1);
    group.add(haloSprite);

    // Delicate glittering stardust trail
    const positions = new Float32Array(TRAIL_POINTS * 3);
    const sizes = new Float32Array(TRAIL_POINTS);
    const alphas = new Float32Array(TRAIL_POINTS);
    const seeds = [];
    for (let i = 0; i < TRAIL_POINTS; i++) {
      const frac = i / (TRAIL_POINTS - 1);
      seeds.push({
        lag: frac * 0.92,
        jx: (Math.random() - 0.5) * 0.14,
        jy: (Math.random() - 0.5) * 0.12,
        jz: (Math.random() - 0.5) * 0.14,
        baseSize: (1.0 - frac * 0.65) * (0.9 + Math.random() * 1.9),
      });
      sizes[i] = seeds[i].baseSize;
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    trailGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const trailUniforms = {
      uColor: { value: new THREE.Color(tintHex) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    };

    const trailMat = new THREE.ShaderMaterial({
      uniforms: trailUniforms,
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (15.0 / max(-mv.z, 1.5));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float a = exp(-d * d * 22.0) * vAlpha;
          gl_FragColor = vec4(mix(uColor, vec3(1.0, 0.98, 0.92), 0.55), a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const trailPoints = new THREE.Points(trailGeo, trailMat);
    group.add(trailPoints);

    return { phaseOffset, headSprite, haloSprite, trailPoints, trailGeo, seeds, trailUniforms };
  }

  const wisps = [makeWisp(0, '#ffe4a8'), makeWisp(Math.PI, '#ffd4b8')];

  /**
   * Evaluates a wisp's 3D path for local cycle time `lt` in [0, 3.65]:
   *  - 0.0..0.95s: sweeps wide around the ground ring (r ~ 2.7 -> 3.45)
   *  - 0.95..2.85s: spirals gracefully upward outside the tree (r ~ 3.45 -> 0.72, y ~ base -> STAR_Y)
   *  - 2.85..3.55s: circles right around the golden star topper & converges!
   */
  function evalWispPos(lt, phaseOffset, target) {
    const p = THREE.MathUtils.clamp(lt / 3.45, 0, 1);

    let y;
    let r;
    if (p < 0.24) {
      // Wide ground orbit sweep
      const k = p / 0.24;
      y = TREE_BASE_Y + 0.06 + k * 0.24;
      r = THREE.MathUtils.lerp(2.65, 3.48, Math.sin(k * Math.PI * 0.5));
    } else if (p < 0.84) {
      // Ascending conical spiral outside the tree
      const k = (p - 0.24) / 0.6;
      const eased = k * k * (3 - 2 * k);
      y = THREE.MathUtils.lerp(TREE_BASE_Y + 0.3, STAR_Y - 0.05, eased);
      r = THREE.MathUtils.lerp(3.48, 0.72, Math.pow(k, 0.88));
    } else {
      // Tight radiant halo circle around the Star Topper!
      const k = (p - 0.84) / 0.16;
      y = STAR_Y - 0.05 + Math.sin(k * Math.PI) * 0.22;
      r = THREE.MathUtils.lerp(0.72, 0.12, k * k);
    }

    const angle = phaseOffset + p * Math.PI * 5.2;
    target.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    return target;
  }

  let pulsedCycle = -1;
  const tmp = new THREE.Vector3();

  function reset() {
    pulsedCycle = -1;
  }

  function update(dt, elapsed, t) {
    // Launch twin fairy wisps right as the W & J monogram bridges into the grand Wang Jing reveal!
    const FIRST_START = 14.55;
    const CYCLE_INTERVAL = 24.0;
    const ACTIVE_DUR = 4.35;

    if (t < FIRST_START) {
      group.visible = false;
      return;
    }

    const sinceStart = t - FIRST_START;
    const cycleIdx = Math.floor(sinceStart / CYCLE_INTERVAL);
    const lt = sinceStart - cycleIdx * CYCLE_INTERVAL;

    if (lt > ACTIVE_DUR) {
      group.visible = false;
      return;
    }

    group.visible = true;

    // Trigger golden star topper pulse right as wisps reach the star (~3.05s into cycle)
    if (lt >= 2.95 && pulsedCycle !== cycleIdx) {
      pulsedCycle = cycleIdx;
      if (onReachStar) onReachStar();
    }

    const headVis =
      THREE.MathUtils.smoothstep(lt, 0.0, 0.28) *
      (1.0 - THREE.MathUtils.smoothstep(lt, 3.22, 3.55));

    for (const w of wisps) {
      evalWispPos(lt, w.phaseOffset, tmp);
      w.headSprite.position.copy(tmp);
      w.haloSprite.position.copy(tmp);

      const pulse = 0.88 + 0.18 * Math.sin(elapsed * 20.0 + w.phaseOffset);
      w.headSprite.scale.setScalar(0.88 * pulse);
      w.haloSprite.scale.setScalar(0.72 * pulse);
      w.headSprite.material.opacity = headVis;
      w.haloSprite.material.opacity = headVis * 0.72;

      const pAttr = w.trailGeo.attributes.position;
      const aAttr = w.trailGeo.attributes.aAlpha;
      for (let i = 0; i < TRAIL_POINTS; i++) {
        const sd = w.seeds[i];
        const sampleT = lt - sd.lag;
        if (sampleT < 0 || sampleT > 3.55) {
          aAttr.setX(i, 0);
          continue;
        }
        evalWispPos(sampleT, w.phaseOffset, tmp);
        const scatter = sd.lag * 0.95;
        pAttr.setXYZ(
          i,
          tmp.x + sd.jx * scatter,
          tmp.y + sd.jy * scatter,
          tmp.z + sd.jz * scatter
        );
        const ageFade = Math.pow(1.0 - sd.lag / 0.92, 1.45);
        const endFade = 1.0 - THREE.MathUtils.smoothstep(lt, 3.25, ACTIVE_DUR);
        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 14.0 + i * 0.9);
        aAttr.setX(i, ageFade * endFade * twinkle * 0.92);
      }
      pAttr.needsUpdate = true;
      aAttr.needsUpdate = true;
    }
  }

  function setPixelRatio(pr) {
    for (const w of wisps) {
      w.trailUniforms.uPixelRatio.value = pr;
    }
  }

  return { group, update, reset, setPixelRatio };
}
