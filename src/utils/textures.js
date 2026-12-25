import * as THREE from 'three';

/**
 * Soft circular radial glow texture for particles, embers, and halos.
 */
export function createGlowTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.18, 'rgba(255, 252, 240, 0.88)');
  grad.addColorStop(0.45, 'rgba(255, 235, 200, 0.28)');
  grad.addColorStop(0.75, 'rgba(255, 210, 160, 0.06)');
  grad.addColorStop(1.0, 'rgba(255, 200, 140, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crisp 4-point diamond star flare texture for comet heads, sparkles, and glints.
 */
export function createStarFlareTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  const halo = ctx.createRadialGradient(c, c, 0, c, c, c * 0.85);
  halo.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  halo.addColorStop(0.14, 'rgba(255, 244, 210, 0.72)');
  halo.addColorStop(0.38, 'rgba(255, 210, 140, 0.16)');
  halo.addColorStop(1.0, 'rgba(255, 180, 100, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const drawRay = (angle, len, width, alpha) => {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.42, `rgba(255,248,230,${alpha * 0.45})`);
    g.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.58, `rgba(255,248,230,${alpha * 0.45})`);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, width, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawRay(0, c * 0.98, size * 0.015, 0.98);
  drawRay(Math.PI / 2, c * 0.98, size * 0.015, 0.98);
  drawRay(Math.PI / 4, c * 0.42, size * 0.011, 0.42);
  drawRay(-Math.PI / 4, c * 0.42, size * 0.011, 0.42);

  const core = ctx.createRadialGradient(c, c, 0, c, c, c * 0.14);
  core.addColorStop(0, 'rgba(255,255,255,1)');
  core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.14, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Wide anamorphic lens flare texture for the supernova convergence flash.
 */
export function createAnamorphicFlareTexture(width = 512, height = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const cx = width / 2;
  const cy = height / 2;

  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, height * 0.48);
  core.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  core.addColorStop(0.15, 'rgba(255, 240, 200, 0.88)');
  core.addColorStop(0.4, 'rgba(255, 195, 110, 0.25)');
  core.addColorStop(1.0, 'rgba(255, 160, 70, 0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, width, height);

  const hGrad = ctx.createLinearGradient(0, cy, width, cy);
  hGrad.addColorStop(0.0, 'rgba(255, 230, 180, 0)');
  hGrad.addColorStop(0.32, 'rgba(255, 236, 196, 0.35)');
  hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.68, 'rgba(255, 236, 196, 0.35)');
  hGrad.addColorStop(1.0, 'rgba(255, 230, 180, 0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.49, height * 0.022, 0, 0, Math.PI * 2);
  ctx.fill();

  const vGrad = ctx.createLinearGradient(cx, 0, cx, height);
  vGrad.addColorStop(0.0, 'rgba(255, 230, 180, 0)');
  vGrad.addColorStop(0.35, 'rgba(255, 236, 196, 0.32)');
  vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
  vGrad.addColorStop(0.65, 'rgba(255, 236, 196, 0.32)');
  vGrad.addColorStop(1.0, 'rgba(255, 230, 180, 0)');
  ctx.fillStyle = vGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.012, height * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft out-of-focus luminous bokeh circle with subtle bright rim.
 */
export function createBokehTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c * 0.9);
  grad.addColorStop(0.0, 'rgba(255, 252, 245, 0.55)');
  grad.addColorStop(0.58, 'rgba(235, 242, 255, 0.38)');
  grad.addColorStop(0.82, 'rgba(255, 245, 225, 0.46)');
  grad.addColorStop(0.92, 'rgba(220, 235, 255, 0.14)');
  grad.addColorStop(1.0, 'rgba(200, 225, 255, 0.0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.9, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Delicate 6-pointed crystalline winter snowflake sprite texture.
 */
export function createSnowflakeTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;
  const r = size * 0.42;

  ctx.clearRect(0, 0, size, size);

  // Soft icy core glow
  const glow = ctx.createRadialGradient(c, c, 0, c, c, r);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  glow.addColorStop(0.45, 'rgba(220, 240, 255, 0.25)');
  glow.addColorStop(1, 'rgba(200, 230, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(c, c);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.lineWidth = size * 0.024;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    // Two pairs of crystalline side branches
    ctx.lineWidth = size * 0.017;
    const drawBranch = (dist, len) => {
      ctx.beginPath();
      ctx.moveTo(0, -dist);
      ctx.lineTo(-len * 0.72, -dist - len * 0.72);
      ctx.moveTo(0, -dist);
      ctx.lineTo(len * 0.72, -dist - len * 0.72);
      ctx.stroke();
    };
    drawBranch(r * 0.46, r * 0.26);
    drawBranch(r * 0.72, r * 0.18);
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
