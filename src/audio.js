/**
 * Pure Web Audio API ethereal Christmas celesta & harp arpeggio music-box engine
 * with crystalline sparkle harmonics and soft distant firework chimes.
 * Enabled by default: starts immediately when permitted by browser autoplay policy,
 * or unlocks seamlessly on the first user touch/click/key gesture anywhere on the page.
 */
export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let enabled = true;
  let melodyTimer = null;
  let melodyRunning = false;
  let noteIndex = 0;

  // Delicate music-box arrangement of "We Wish You a Merry Christmas" (MIDI, beats, optional chord root)
  const MELODY = [
    [62, 1, 55], [67, 1, 55], [67, 0.5, 0], [69, 0.5, 0], [67, 0.5, 0], [66, 0.5, 0],
    [64, 1, 52], [64, 1, 0], [64, 1, 0],
    [69, 1, 57], [69, 0.5, 0], [71, 0.5, 0], [69, 0.5, 0], [67, 0.5, 0],
    [66, 1, 50], [62, 1, 0], [62, 1, 0],
    [71, 1, 59], [71, 0.5, 0], [72, 0.5, 0], [71, 0.5, 0], [69, 0.5, 0],
    [67, 1, 52], [64, 1, 0], [62, 0.5, 0], [62, 0.5, 0],
    [64, 1, 48], [69, 1, 50], [66, 1, 50], [67, 2.5, 55],
    [0, 1.5, 0],
  ];

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.26;
      masterGain.connect(ctx.destination);
    }
    return ctx;
  }

  function playBell(midi, gainScale = 1.0, duration = 2.6, delay = 0) {
    if (!enabled || !ctx || ctx.state !== 'running' || midi === 0) return;
    const now = ctx.currentTime + delay;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc3.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc3.frequency.setValueAtTime(freq * 3, now);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();

    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.exponentialRampToValueAtTime(0.22 * gainScale, now + 0.018);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.exponentialRampToValueAtTime(0.055 * gainScale, now + 0.012);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    g3.gain.setValueAtTime(0.0001, now);
    g3.gain.exponentialRampToValueAtTime(0.018 * gainScale, now + 0.01);
    g3.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.35);

    osc1.connect(g1).connect(masterGain);
    osc2.connect(g2).connect(masterGain);
    osc3.connect(g3).connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.6 + 0.05);
    osc3.stop(now + duration * 0.4 + 0.05);
  }

  function scheduleNextNote() {
    if (!enabled || !ctx || ctx.state !== 'running') {
      melodyRunning = false;
      return;
    }
    melodyRunning = true;
    const [midi, beats, root] = MELODY[noteIndex];
    noteIndex = (noteIndex + 1) % MELODY.length;

    if (midi > 0) {
      playBell(midi + 12, 0.82, 2.5, 0);
      if (root > 0) {
        playBell(root, 0.28, 3.2, 0.0);
        playBell(root + 7, 0.22, 2.8, 0.07);
        playBell(root + 12, 0.18, 2.4, 0.14);
      }
    }

    const ms = beats * 440;
    melodyTimer = setTimeout(scheduleNextNote, ms);
  }

  function kickMelodyIfRunning() {
    if (enabled && ctx && ctx.state === 'running' && !melodyRunning) {
      scheduleNextNote();
    }
  }

  function unlockOnGesture() {
    if (!enabled) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume()
        .then(() => {
          kickMelodyIfRunning();
          if (c.state === 'running') removeUnlockListeners();
        })
        .catch(() => {});
    } else if (c.state === 'running') {
      kickMelodyIfRunning();
      removeUnlockListeners();
    }
  }

  const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'click', 'keydown'];
  function addUnlockListeners() {
    for (const ev of UNLOCK_EVENTS) {
      window.addEventListener(ev, unlockOnGesture, { passive: true });
    }
  }
  function removeUnlockListeners() {
    for (const ev of UNLOCK_EVENTS) {
      window.removeEventListener(ev, unlockOnGesture);
    }
  }

  function start() {
    enabled = true;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'running') {
      kickMelodyIfRunning();
      return;
    }
    addUnlockListeners();
    c.resume()
      .then(() => {
        if (c.state === 'running') {
          kickMelodyIfRunning();
          removeUnlockListeners();
        }
      })
      .catch(() => {});
  }

  function playFireworkPop() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(100, now + 0.32);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    noise.connect(filter).connect(g).connect(masterGain);
    noise.start(now);

    const chimeNotes = [86, 91, 93, 95, 98];
    const n = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
    playBell(n, 0.2, 1.5, 0.02);
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) {
      const c = ensureContext();
      clearTimeout(melodyTimer);
      melodyRunning = false;
      if (c) {
        c.resume()
          .then(() => {
            kickMelodyIfRunning();
            if (c.state === 'running') removeUnlockListeners();
          })
          .catch(() => {});
      }
    } else {
      clearTimeout(melodyTimer);
      melodyRunning = false;
      removeUnlockListeners();
    }
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  return { start, toggle, isEnabled, playFireworkPop };
}
