// Procedural WebAudio: no audio files, every sound synthesized. A soft
// gamelan-ish pluck scale for beacons, a bell for the scooter, chimes for
// fireflies, and a low night pad under everything.

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];

export function createAudio() {
  let ctx = null;
  let master = null;
  let padStarted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type = 'sine', gain = 0.2, when = 0) {
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function startPad() {
    if (!ctx || padStarted) return;
    padStarted = true;
    for (const freq of [131, 196, 262]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.035;
      lfo.frequency.value = 0.07 + freq / 4000;
      lfoGain.gain.value = 0.018;
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(master);
      osc.start();
      lfo.start();
    }
  }

  return {
    unlock() {
      if (ensure()) startPad();
    },
    lit(index) {
      if (!ensure()) return;
      const base = SCALE[index % SCALE.length];
      tone(base, 1.6, 'sine', 0.32);
      tone(base * 2, 1.1, 'sine', 0.14, 0.06);
      tone(base * 3, 0.7, 'triangle', 0.07, 0.12);
    },
    district() {
      if (!ensure()) return;
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 1.4, 'triangle', 0.2, i * 0.13));
    },
    firefly() {
      if (!ensure()) return;
      tone(1568, 0.5, 'sine', 0.12);
      tone(2093, 0.4, 'sine', 0.07, 0.07);
    },
    bell() {
      if (!ensure()) return;
      tone(1760, 0.45, 'sine', 0.16);
      tone(2349, 0.35, 'sine', 0.09, 0.03);
    },
    mount() {
      if (!ensure()) return;
      tone(196, 0.35, 'sawtooth', 0.06);
      tone(294, 0.3, 'sawtooth', 0.05, 0.1);
    },
    win() {
      if (!ensure()) return;
      SCALE.forEach((f, i) => tone(f, 1.8, 'triangle', 0.16, i * 0.11));
    },
  };
}
