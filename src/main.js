import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import {
  createGlowTexture,
  createStarFlareTexture,
  createAnamorphicFlareTexture,
  createBokehTexture,
  createSnowflakeTexture,
} from './utils/textures.js';
import { createAuroraSky } from './scene/auroraSky.js';
import { createIntroSequence } from './scene/intro.js';
import { createChristmasTree } from './scene/tree.js';
import { createTreeRibbon } from './scene/ribbon.js';
import { createAscendingWisps } from './scene/wisps.js';
import { createFireworks } from './scene/fireworks.js';
import { createGreetingController } from './scene/greeting.js';
import { createAudioEngine } from './audio.js';

// =========================================================================
// 1. RENDERER, SCENE, CAMERA & CINEMATIC BLOOM PIPELINE
// =========================================================================
const canvas = document.getElementById('scene-canvas');
const transitionVeil = document.getElementById('transition-veil');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#020510');

const camera = new THREE.PerspectiveCamera(
  42,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
const BASE_CAM_DIST = 12.6;
const currentLookTarget = new THREE.Vector3(0, 0.65, 0);
camera.position.set(0, 1.15, BASE_CAM_DIST);
camera.lookAt(currentLookTarget);

// Post-processing with crisp high-threshold UnrealBloomPass for jewel-like sparkle
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.46,
  0.42,
  0.58
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// =========================================================================
// 2. LUXURY STUDIO & AURORA LIGHTING (For mirror baubles & crystal pendants)
// =========================================================================
const ambientLight = new THREE.AmbientLight('#4a5588', 0.92);
scene.add(ambientLight);

const warmKeyLight = new THREE.DirectionalLight('#ffe4b5', 2.7);
warmKeyLight.position.set(4.5, 6.5, 7.5);
scene.add(warmKeyLight);

const champagneFill = new THREE.DirectionalLight('#ffd096', 1.25);
champagneFill.position.set(-4.5, 2.2, 6.0);
scene.add(champagneFill);

const auroraRimLeft = new THREE.DirectionalLight('#6b88ff', 1.15);
auroraRimLeft.position.set(-7, 4, -3);
scene.add(auroraRimLeft);

const auroraRimRight = new THREE.DirectionalLight('#b27cff', 1.15);
auroraRimRight.position.set(7, 3, -3);
scene.add(auroraRimRight);

const treeCoreLight = new THREE.PointLight('#ffbf60', 2.8, 12, 1.45);
treeCoreLight.position.set(0, 0.7, 2.0);
scene.add(treeCoreLight);

// =========================================================================
// 3. BUILD ALL SCENE LAYERS
// =========================================================================
const textures = {
  glow: createGlowTexture(128),
  starFlare: createStarFlareTexture(256),
  anamorphicFlare: createAnamorphicFlareTexture(1024, 512),
  bokeh: createBokehTexture(128),
  snowflake: createSnowflakeTexture(128),
};

const audio = createAudioEngine();
const auroraSky = createAuroraSky(textures);
const introSeq = createIntroSequence(textures);
const tree = createChristmasTree(textures);
const ribbon = createTreeRibbon(textures);
const wisps = createAscendingWisps(textures, () => tree.triggerStarPulse(1.2));
const fireworks = createFireworks(textures, () => audio.playFireworkPop());
const greeting = createGreetingController();

scene.add(auroraSky.group);
scene.add(introSeq.group);
scene.add(tree.group);
tree.spinGroup.add(ribbon.group);
scene.add(wisps.group);
scene.add(fireworks.group);

// Smooth opening veil dissolve
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    transitionVeil?.classList.add('revealed');
  });
});

// =========================================================================
// 4. CINEMATIC CHOREOGRAPHED CAMERA RIG + SEAMLESS USER ORBIT OVERRIDE
// =========================================================================
// User interactive offsets layered cleanly on top of the choreographed rail
let userAzimuth = 0;
let userElevation = 0;
let userZoomOffset = 0;
let smoothUserAzimuth = 0;
let smoothUserElevation = 0;
let smoothUserZoom = 0;

// Smoothed camera state for buttery transitions
let curCamAzimuth = 0.0;
let curCamElevation = 0.05;
let curCamDist = 12.8;
let curCamFov = 42;
let curViewShiftX = 0; // Desktop: shifts tree smoothly to right half
let curViewShiftY = 0; // Mobile portrait: lifts tree cleanly into upper half above text!

let isDragging = false;
let pointerDownPos = { x: 0, y: 0 };
let lastPointerPos = { x: 0, y: 0 };

const raycaster = new THREE.Raycaster();
const skyPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.0);

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  pointerDownPos = { x: e.clientX, y: e.clientY };
  lastPointerPos = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastPointerPos.x;
  const dy = e.clientY - lastPointerPos.y;
  lastPointerPos = { x: e.clientX, y: e.clientY };

  userAzimuth -= dx * 0.0055;
  userElevation = THREE.MathUtils.clamp(userElevation + dy * 0.004, -0.26, 0.42);
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;

  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moveDist < 7 && timelineT > 5.8) {
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(skyPlane, hit)) {
      const targetX = THREE.MathUtils.clamp(hit.x, -7.2, 7.2);
      const targetY = THREE.MathUtils.clamp(hit.y, 0.5, 4.4);
      const styles = ['chrysanthemum', 'willow', 'heart'];
      fireworks.launch({
        targetX,
        targetY,
        targetZ: -3.0,
        style: styles[Math.floor(Math.random() * styles.length)],
        scale: 1.05 + Math.random() * 0.25,
      });
    }
  }
});

canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    userZoomOffset = THREE.MathUtils.clamp(userZoomOffset + e.deltaY * 0.008, -4.5, 4.8);
  },
  { passive: false }
);

/**
 * Computes silky, movie-grade camera choreography across every act:
 *  Act 1 (0.0 - 3.3s): Gentle cosmic dolly-in & subtle arc tracking the 3 spiraling comets
 *  Act 2 (3.3 - 4.7s): Magnetic anticipation pull -> explosive supernova shockwave dolly-out + FOV breath
 *  Act 3 (4.7 - 6.6s): Low-to-hero rising crane sweep as the triple-helix builds the Christmas tree
 *  Act 4 (6.6 - 9.4s): Graceful panoramic glide following the cascading crimson & gold organza ribbons
 *  Act 5 (9.4s+):      Regal centered gala framing with whisper-soft figure-8 cinematic parallax drift
 */
/**
 * Silky fairytale camera choreography synced to the 3D Gift-Box Opening:
 *  Act 1 (0.0 - 1.1s): Intimate centered dolly-in toward the hovering crimson-gold gift box
 *  Act 2 (1.1 - 3.4s): Graceful pull-back & upward tilt following the golden star drawing the tree cone
 *  Act 3 (3.4 - 7.1s): Gentle panoramic arc admiring the bottom-to-top tree bloom, ascending golden ribbon & crown star burst
 *  Act 4 (7.3 - 9.6s): Silky editorial right-shift placing the finished tree on the right opposite the W & J stage
 *  Act 5 (9.6s+):      Regal gala poise with whisper-soft perpetual figure-8 parallax drift
 */
function evalChoreoCamera(t, elapsed) {
  const s = THREE.MathUtils.smoothstep;

  const isWide = window.innerWidth > 820;
  // Pull slightly farther back on narrow mobile portrait so the full tree & mandala rings fit comfortably
  const portraitScale = isWide ? 1.0 : 1.38;

  // 1. Distance trajectory: intimate box approach -> open pull-back -> grand gala settle
  let dist = 12.8 * portraitScale;
  dist = THREE.MathUtils.lerp(dist, 11.4 * portraitScale, s(t, 0.0, 0.95));
  dist = THREE.MathUtils.lerp(dist, 13.6 * portraitScale, s(t, 1.15, 3.35));
  dist = THREE.MathUtils.lerp(dist, BASE_CAM_DIST * (isWide ? 1.0 : 1.44), s(t, 4.8, 7.6));

  // 2. Azimuth: centered symmetrical gift box -> graceful gentle arc as tree blooms -> quiet figure-8 drift
  let az = 0.0;
  az += 0.22 * s(t, 2.8, 5.4) * (1.0 - s(t, 5.6, 8.2));
  const settle = s(t, 8.5, 10.8);
  az += Math.sin(elapsed * 0.22) * 0.055 * settle;

  // 3. Elevation: slight charming downward glance at box -> heroic upward reveal -> balanced gala eye-level
  let el = THREE.MathUtils.lerp(0.06, 0.02, s(t, 0.0, 1.4));
  el = THREE.MathUtils.lerp(el, -0.025, s(t, 2.4, 4.4));
  el = THREE.MathUtils.lerp(el, 0.036, s(t, 4.8, 7.8));
  el += Math.sin(elapsed * 0.31) * 0.01 * settle;

  // 4. Look-target Y: gently tracks gift box -> rising star apex -> full balanced tree height
  let lookY = 0.15;
  lookY = THREE.MathUtils.lerp(lookY, 0.85, s(t, 1.25, 3.4));
  lookY = THREE.MathUtils.lerp(lookY, 0.68, s(t, 4.6, 7.4));

  // 5. Silky editorial framing shift right after Crown Star ignition (7.35s -> 9.65s):
  //    Desktop: glides tree smoothly to the RIGHT half; Mobile portrait: lifts tree into UPPER half!
  const shiftEase = s(t, 7.35, 9.65);
  const viewShiftX = isWide ? 0.19 * shiftEase : 0.0;
  const viewShiftY = isWide ? 0.0 : 0.175 * shiftEase;

  // 6. Subtle luminous FOV breath right on the Crown Star radial sparkler burst (6.65s -> 7.85s)
  const fovKick = s(t, 6.65, 6.95) * (1.0 - s(t, 7.05, 7.95)) * 2.4;
  const fov = 42 + fovKick;

  return { dist, az, el, lookY, fov, viewShiftX, viewShiftY };
}

// =========================================================================
// 5. CONTROLS, SILKY REPLAY TRANSITION & KEYBOARD SHORTCUTS
// =========================================================================
const controlsEl = document.getElementById('controls');
const btnSkipIntro = document.getElementById('btn-skip-intro');
const btnReplay = document.getElementById('btn-replay');
const btnFirework = document.getElementById('btn-firework');
const btnAudio = document.getElementById('btn-audio');
const btnFullscreen = document.getElementById('btn-fullscreen');
const iconAudioOff = document.getElementById('icon-audio-off');
const iconAudioOn = document.getElementById('icon-audio-on');

let controlsTimer = null;
function wakeControls() {
  if (!controlsEl) return;
  controlsEl.classList.add('active');
  clearTimeout(controlsTimer);
  controlsTimer = setTimeout(() => controlsEl.classList.remove('active'), 2800);
}
window.addEventListener('pointermove', wakeControls);

let timelineT = 0;
let elapsed = 0;
let manualPaused = false;
let isReplaying = false;

function resetSceneImmediate() {
  timelineT = 0;
  manualPaused = false;
  userAzimuth = 0;
  userElevation = 0;
  userZoomOffset = 0;
  smoothUserAzimuth = 0;
  smoothUserElevation = 0;
  smoothUserZoom = 0;
  curCamAzimuth = 0.0;
  curCamElevation = 0.05;
  curCamDist = 12.8;
  curCamFov = 42;
  curViewShiftX = 0;
  curViewShiftY = 0;
  camera.clearViewOffset();
  currentLookTarget.set(0, 0.15, 0);
  btnSkipIntro?.classList.remove('fade-out');
  ribbon.reset();
  wisps.reset();
  fireworks.reset();
  greeting.reset();
}

function replayTimeline() {
  if (isReplaying) return;
  isReplaying = true;
  // Silky velvet crossfade transition into replay
  transitionVeil?.classList.remove('revealed');
  setTimeout(() => {
    resetSceneImmediate();
    requestAnimationFrame(() => {
      transitionVeil?.classList.add('revealed');
      isReplaying = false;
    });
  }, 420);
}

btnReplay?.addEventListener('click', replayTimeline);
btnSkipIntro?.addEventListener('click', () => {
  if (timelineT >= 7.6) return;
  transitionVeil?.classList.remove('revealed');
  setTimeout(() => {
    timelineT = 7.6;
    curCamAzimuth = 0.0;
    curCamElevation = 0.036;
    curCamDist = BASE_CAM_DIST;
    currentLookTarget.set(0, 0.68, 0);
    btnSkipIntro.classList.add('fade-out');
    requestAnimationFrame(() => transitionVeil?.classList.add('revealed'));
  }, 320);
});
btnFirework?.addEventListener('click', () => fireworks.launchRandom());

// Start music box enabled by default (plays immediately or unlocks seamlessly on first gesture)
btnAudio?.classList.add('is-on');
iconAudioOff?.classList.add('hidden');
iconAudioOn?.classList.remove('hidden');
audio.start();

btnAudio?.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.classList.toggle('is-on', on);
  iconAudioOff?.classList.toggle('hidden', on);
  iconAudioOn?.classList.toggle('hidden', !on);
});

btnFullscreen?.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR') replayTimeline();
  if (e.code === 'Space') {
    e.preventDefault();
    fireworks.launchRandom();
  }
  if (e.code === 'KeyM') btnAudio?.click();
  if (e.code === 'KeyF') btnFullscreen?.click();
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const pr = Math.min(window.devicePixelRatio, 2);

  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(pr);
  renderer.setSize(w, h);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);

  auroraSky.setPixelRatio(pr);
  introSeq.setPixelRatio(pr);
  tree.setPixelRatio(pr);
  ribbon.setPixelRatio(pr);
  wisps.setPixelRatio(pr);
  fireworks.setPixelRatio(pr);
});

// =========================================================================
// 6. MAIN ANIMATION LOOP
// =========================================================================
let lastFrameTime = performance.now();

function stepScene(dt) {
  elapsed += dt;
  if (!manualPaused) {
    timelineT += dt;
  }

  // Smooth exponential damping for both user controls and choreographed camera rail
  const damp = 1.0 - Math.exp(-dt * 4.2);
  const userDamp = 1.0 - Math.exp(-dt * 6.0);

  smoothUserAzimuth += (userAzimuth - smoothUserAzimuth) * userDamp;
  smoothUserElevation += (userElevation - smoothUserElevation) * userDamp;
  smoothUserZoom += (userZoomOffset - smoothUserZoom) * userDamp;

  const choreo = evalChoreoCamera(timelineT, elapsed);
  curCamAzimuth += (choreo.az - curCamAzimuth) * damp;
  curCamElevation += (choreo.el - curCamElevation) * damp;
  curCamDist += (choreo.dist - curCamDist) * damp;
  curCamFov += (choreo.fov - curCamFov) * damp;
  curViewShiftX += (choreo.viewShiftX - curViewShiftX) * damp;
  curViewShiftY += (choreo.viewShiftY - curViewShiftY) * damp;
  currentLookTarget.y += (choreo.lookY - currentLookTarget.y) * damp;

  // Apply silky frustum shift (horizontal on desktop, vertical lift on mobile portrait)
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (curViewShiftX > 0.0005 || curViewShiftY > 0.0005) {
    camera.fov = curCamFov;
    camera.setViewOffset(w, h, -w * curViewShiftX, h * curViewShiftY, w, h);
  } else {
    camera.clearViewOffset();
    if (Math.abs(camera.fov - curCamFov) > 0.01) {
      camera.fov = curCamFov;
      camera.updateProjectionMatrix();
    }
  }

  const finalAz = curCamAzimuth + smoothUserAzimuth;
  const finalEl = THREE.MathUtils.clamp(curCamElevation + smoothUserElevation, -0.32, 0.5);
  const finalDist = THREE.MathUtils.clamp(curCamDist + smoothUserZoom, 8.8, 24.0);

  const horizontalR = Math.cos(finalEl) * finalDist;
  camera.position.set(
    Math.sin(finalAz) * horizontalR,
    currentLookTarget.y + Math.sin(finalEl) * finalDist + 0.42,
    Math.cos(finalAz) * horizontalR
  );
  camera.lookAt(currentLookTarget);

  // Hide Skip Intro pill gracefully once the gift-box opening finishes
  if (btnSkipIntro) {
    btnSkipIntro.classList.toggle('fade-out', timelineT >= 7.35);
  }

  // Subtle radiant bloom pulse on box unwrap flash (0.9s) and Crown Star radial sparkler burst (6.8s)
  const boxFlashBoost =
    THREE.MathUtils.smoothstep(timelineT, 0.82, 1.1) *
    (1.0 - THREE.MathUtils.smoothstep(timelineT, 1.18, 1.85));
  const crownFlashBoost =
    THREE.MathUtils.smoothstep(timelineT, 6.62, 6.95) *
    (1.0 - THREE.MathUtils.smoothstep(timelineT, 7.05, 7.85));
  bloomPass.strength = 0.46 + boxFlashBoost * 0.34 + crownFlashBoost * 0.42;

  auroraSky.update(dt, elapsed, timelineT);
  introSeq.update(dt, elapsed, timelineT);
  tree.update(dt, elapsed, timelineT);
  ribbon.update(dt, elapsed, timelineT);
  wisps.update(dt, elapsed, timelineT);
  fireworks.update(dt, elapsed, timelineT);
  greeting.update(dt, elapsed, timelineT);

  composer.render();
}

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  stepScene(dt);
}

requestAnimationFrame(animate);

window.__SCENE_DEBUG__ = {
  setTime(t, pause = false) {
    timelineT = t;
    manualPaused = pause;
    stepScene(0.016);
  },
  getTime() {
    return timelineT;
  },
  replay: replayTimeline,
  launchFirework(opts) {
    if (opts) fireworks.launch(opts);
    else fireworks.launchRandom();
  },
};
