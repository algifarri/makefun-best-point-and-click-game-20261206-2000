// Sound, synthesised with WebAudio — no audio files, nothing to load.
// Soft clicks for steps and pickups, a warm chime when a puzzle step lands,
// a low foghorn the first time the lamp is lit. M toggles mute.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx !== null) return ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, seconds, type, gain, when = 0, slideTo = 0) {
    if (muted) return;
    const ac = ensure();
    if (ac === null) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  return {
    click() { tone(660, 0.07, 'triangle', 0.05); },
    step() { tone(180, 0.05, 'sine', 0.018); },
    pickup() { tone(520, 0.09, 'triangle', 0.06); tone(780, 0.12, 'triangle', 0.05, 0.07); },
    success() { tone(523, 0.14, 'triangle', 0.07); tone(659, 0.14, 'triangle', 0.07, 0.1); tone(784, 0.22, 'triangle', 0.07, 0.2); },
    denied() { tone(196, 0.16, 'square', 0.03); },
    pour() { tone(300, 0.35, 'sine', 0.05, 0, 140); },
    foghorn() { tone(98, 1.4, 'sawtooth', 0.06); tone(147, 1.4, 'triangle', 0.05, 0.05); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
}
