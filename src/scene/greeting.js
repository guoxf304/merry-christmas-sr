/**
 * Choreographs the left-stage poetic W & J prelude sequence and grand Wang Jing reveal:
 *  - 6.75s+:          Soft radial velvet scrim activates on left side as tree glides right
 *  - 6.80s - 8.35s:   Warmth ✦ Joy
 *  - 8.40s - 9.95s:   Wonder ✦ Jubilee
 *  - 10.00s - 11.55s: Wishes ✦ Journey
 *  - 11.60s - 13.15s: Winter ✦ Jewel
 *  - 13.20s - 14.72s: W ✦ J luminous monogram bridge
 *  - 14.75s - 16.47s: Handwritten "Merry Christmas" with golden star pen & falling stardust
 *  - 16.25s - 17.50s: "Dear Wang Jing" couture dedication reveal
 *  - 16.90s - 18.25s: Poetic English winter wish
 */
export function createGreetingController() {
  const scrimEl = document.getElementById('editorial-scrim');
  const pairEls = [
    document.getElementById('wj-pair-0'),
    document.getElementById('wj-pair-1'),
    document.getElementById('wj-pair-2'),
    document.getElementById('wj-pair-3'),
  ];
  const monogramEl = document.getElementById('wj-monogram');
  const preludeLayer = document.getElementById('wj-prelude-layer');

  const layerEl = document.getElementById('greeting-layer');
  const crestEl = document.getElementById('greeting-crest');
  const maskEl = document.getElementById('greeting-mask');
  const dedicationEl = document.getElementById('dedication-row');
  const blessingEl = document.getElementById('blessing-line');
  const signatureEl = document.getElementById('signature-row');
  const sparkCanvas = document.getElementById('greeting-spark-canvas');
  const ctx = sparkCanvas ? sparkCanvas.getContext('2d') : null;

  const sparks = [];
  let lastWidth = 0;
  let lastHeight = 0;

  const PAIR_WINDOWS = [
    { start: 7.8, end: 9.35 },
    { start: 9.4, end: 10.95 },
    { start: 11.0, end: 12.55 },
    { start: 12.6, end: 14.15 },
  ];
  const MONO_START = 14.2;
  const MONO_END = 15.72;
  const GREETING_START = 15.75;
  const GREETING_DUR = 1.72;

  function syncCanvasSize() {
    if (!sparkCanvas) return;
    const rect = sparkCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (w !== lastWidth || h !== lastHeight) {
      sparkCanvas.width = w;
      sparkCanvas.height = h;
      lastWidth = w;
      lastHeight = h;
    }
  }

  function smooth01(x) {
    const c = Math.min(1, Math.max(0, x));
    return c * c * (3 - 2 * c);
  }

  function applyPreludeAnim(el, t, start, end, isMonogram = false) {
    if (!el) return;
    if (t < start || t > end) {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
      return;
    }
    el.style.visibility = 'visible';
    const dur = end - start;
    const p = (t - start) / dur;

    const fadeIn = smooth01(p / 0.28);
    const fadeOut = 1.0 - smooth01((p - 0.72) / 0.28);
    const alpha = fadeIn * fadeOut;

    const yOffset = (1 - fadeIn) * 16 - (1 - fadeOut) * 12;
    const scale = isMonogram
      ? 0.94 + fadeIn * 0.06 + (1 - fadeOut) * 0.08
      : 0.96 + fadeIn * 0.04 + (1 - fadeOut) * 0.03;
    const blurPx = (1 - fadeIn) * 6.0 + (1 - fadeOut) * 5.0;

    el.style.opacity = alpha.toFixed(3);
    el.style.transform = `translateY(${yOffset.toFixed(2)}px) scale(${scale.toFixed(4)})`;
    el.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
  }

  function reset() {
    sparks.length = 0;
    scrimEl?.classList.remove('active');
    for (const el of pairEls) {
      if (el) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
      }
    }
    if (monogramEl) {
      monogramEl.style.opacity = '0';
      monogramEl.style.visibility = 'hidden';
    }
    if (preludeLayer) preludeLayer.style.display = 'none';
    if (layerEl) {
      layerEl.classList.remove('visible');
      layerEl.style.display = 'none';
    }
    if (crestEl) crestEl.style.opacity = '0';
    if (maskEl) maskEl.style.clipPath = 'inset(-20% 100% -20% -5%)';
    if (dedicationEl) {
      dedicationEl.style.opacity = '0';
      dedicationEl.style.transform = 'translateY(10px)';
    }
    if (blessingEl) {
      blessingEl.style.opacity = '0';
      blessingEl.style.transform = 'translateY(8px)';
    }
    if (signatureEl) {
      signatureEl.style.opacity = '0';
      signatureEl.style.transform = 'translateY(8px)';
    }
    if (ctx && sparkCanvas) ctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
  }

  function update(dt, elapsed, t) {
    // Activate whisper-soft left scrim smoothly as the tree glides right after the Crown Star burst
    if (scrimEl) {
      scrimEl.classList.toggle('active', t >= 7.5);
    }

    // 1. Animate the 4 poetic W & J word pairs + W ✦ J monogram bridge
    const inPrelude = t >= 7.75 && t <= 15.75;
    if (preludeLayer) {
      preludeLayer.style.display = inPrelude ? 'flex' : 'none';
    }
    if (inPrelude) {
      for (let i = 0; i < pairEls.length; i++) {
        applyPreludeAnim(pairEls[i], t, PAIR_WINDOWS[i].start, PAIR_WINDOWS[i].end, false);
      }
      applyPreludeAnim(monogramEl, t, MONO_START, MONO_END, true);
    }

    // 2. Grand "Merry Christmas — Dear Wang Jing" Dedication Reveal
    if (!layerEl || !maskEl) return;

    if (t < GREETING_START) {
      layerEl.classList.remove('visible');
      layerEl.style.display = 'none';
      maskEl.style.clipPath = 'inset(-20% 100% -20% -5%)';
      if (crestEl) crestEl.style.opacity = '0';
      if (dedicationEl) dedicationEl.style.opacity = '0';
      if (blessingEl) blessingEl.style.opacity = '0';
      if (signatureEl) signatureEl.style.opacity = '0';
      return;
    }

    layerEl.style.display = 'flex';
    layerEl.classList.add('visible');

    const raw = Math.min(1, Math.max(0, (t - GREETING_START) / GREETING_DUR));
    if (raw >= 0.998) {
      maskEl.style.clipPath = 'none';
    } else {
      const progress = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const rightClip = Math.max(-12, (1 - progress) * 100);
      maskEl.style.clipPath = `inset(-45% ${rightClip.toFixed(2)}% -45% -20%)`;
    }
    const progress = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

    // Subtle W ✦ J crest fades in gracefully right above Merry Christmas
    if (crestEl) {
      const crP = smooth01((t - GREETING_START) / 1.1);
      crestEl.style.opacity = crP.toFixed(3);
      crestEl.style.transform = `translateY(${((1 - crP) * -6).toFixed(2)}px)`;
    }

    // "Dear Wang Jing" rises smoothly right as Merry Christmas completes
    if (dedicationEl) {
      const dedP = smooth01((t - (GREETING_START + 1.45)) / 1.25);
      dedicationEl.style.opacity = dedP.toFixed(3);
      dedicationEl.style.transform = `translateY(${((1 - dedP) * 10).toFixed(2)}px)`;
    }

    // Poetic English winter wish glides in gently beneath
    if (blessingEl) {
      const blP = smooth01((t - (GREETING_START + 2.1)) / 1.35);
      blessingEl.style.opacity = blP.toFixed(3);
      blessingEl.style.transform = `translateY(${((1 - blP) * 8).toFixed(2)}px)`;
    }

    // "from gxf ✦ 2026.12.25" signature & date gracefully settles at the bottom
    if (signatureEl) {
      const sigP = smooth01((t - (GREETING_START + 2.75)) / 1.25);
      signatureEl.style.opacity = sigP.toFixed(3);
      signatureEl.style.transform = `translateY(${((1 - sigP) * 8).toFixed(2)}px)`;
    }

    if (!ctx || !sparkCanvas) return;
    syncCanvasSize();
    const w = sparkCanvas.width;
    const h = sparkCanvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, w, h);

    const padX = 28 * dpr;
    const usableW = Math.max(10, w - padX * 2);
    const penX = padX + usableW * progress;
    const penY = h * 0.5 + Math.sin(progress * Math.PI * 15) * (h * 0.14);

    if (raw > 0.01 && raw < 0.995) {
      for (let i = 0; i < 3; i++) {
        sparks.push({
          x: penX + (Math.random() - 0.5) * 6 * dpr,
          y: penY + (Math.random() - 0.5) * 10 * dpr,
          vx: (-18 - Math.random() * 36) * dpr,
          vy: (-12 + Math.random() * 44) * dpr,
          life: 0.45 + Math.random() * 0.48,
          maxLife: 0.93,
          size: (1.2 + Math.random() * 2.2) * dpr,
        });
      }

      const flareR = (16 + 5 * Math.sin(elapsed * 26)) * dpr;
      const g = ctx.createRadialGradient(penX, penY, 0, penX, penY, flareR);
      g.addColorStop(0, 'rgba(255, 255, 245, 1)');
      g.addColorStop(0.28, 'rgba(255, 224, 140, 0.85)');
      g.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(penX, penY, flareR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 246, 210, 0.92)';
      ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath();
      ctx.moveTo(penX - flareR * 1.15, penY);
      ctx.lineTo(penX + flareR * 1.15, penY);
      ctx.moveTo(penX, penY - flareR * 0.95);
      ctx.lineTo(penX, penY + flareR * 0.95);
      ctx.stroke();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 30 * dpr * dt;
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = `rgba(255, 232, 165, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return { update, reset };
}
