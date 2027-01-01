// Sound effects and haptics. Sounds are made in code, there is no music, and the player's own music keeps playing.
import { isNative, call } from './native.js';
const WEB = { select: 4, light: 8, medium: 16, heavy: 26, success: [12, 50, 20], error: [22, 40, 22] };
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // a run of boxes climbs this scale

export class Feel {
  constructor(settings) { this.settings = settings; this.ctx = null; this.sleep = 0;
    // iOS can leave sound dead after a trip out of the app while it still says it is running. Starting it again on return brings it back.
    if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => { if (!document.hidden) this.renew(); }); addEventListener('appactive', () => this.renew()); }
  }
  renew() { const old = this.ctx; this.ctx = null; clearTimeout(this.sleep); try { old?.close().catch(() => {}); } catch { /* already closed */ } }
  // Haptics: the iPhone's own engine in the app, vibration on Android browsers, nothing where neither exists.
  touch(kind) {
    if (!this.settings().haptics) return;
    if (isNative()) {
      if (kind === 'select') { call('Haptics', 'selectionStart'); call('Haptics', 'selectionChanged'); call('Haptics', 'selectionEnd'); }
      else if (kind === 'success' || kind === 'error') call('Haptics', 'notification', { type: kind.toUpperCase() });
      else call('Haptics', 'impact', { style: kind.toUpperCase() });
    } else if (navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(WEB[kind]); } catch { /* not supported */ }
  }
  wake() {
    if (!this.settings().sound) return null;
    try {
      if (!this.ctx) {
        try { navigator.audioSession.type = 'auto'; } catch { /* older systems */ } // follows the silent switch and never stops music
        this.setup(new (globalThis.AudioContext || globalThis.webkitAudioContext)({ latencyHint: 'interactive' }));
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      clearTimeout(this.sleep); this.sleep = setTimeout(() => this.ctx?.suspend().catch(() => {}), 3000);
      return this.ctx;
    } catch { return null; }
  }
  setup(ctx) {
    this.ctx = ctx; this.out = ctx.createGain(); this.out.gain.value = 2;
    const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -8; limit.ratio.value = 8; limit.attack.value = 0.002; this.out.connect(limit).connect(ctx.destination);
    const n = Math.ceil(ctx.sampleRate * 0.06), b = (this.noise = ctx.createBuffer(1, n, ctx.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  env(node, t, len, gain) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0008, t + len); node.connect(g).connect(this.out); node.start(t); node.stop(t + len + 0.01); }
  tone(from, at, len, gain, type = 'sine', to = from) { const c = this.ctx, o = c.createOscillator(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7); this.env(o, t, len, gain); }
  click(pitch, at, len, gain) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), t = c.currentTime + at; s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = pitch; f.Q.value = 1.4; s.connect(f); const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); f.connect(g).connect(this.out); s.start(t); s.stop(t + len); }
  bell(f, at, len, gain) { this.tone(f, at, len, gain); this.tone(f * 2, at, len * 0.5, gain * 0.28); this.tone(f * 3.01, at, len * 0.22, gain * 0.1); }
  // The set -------------------------------------------------------------------
  select() { this.touch('select'); }
  tap() { if (this.wake()) this.click(2600, 0, 0.022, 1.3); this.touch('select'); }
  line(mine = true) { if (this.wake()) { this.click(mine ? 1700 : 1150, 0, 0.03, mine ? 0.9 : 0.55); this.tone(mine ? 230 : 180, 0, 0.075, mine ? 0.9 : 0.55, 'sine', mine ? 150 : 125); } if (mine) this.touch('light'); }
  box(run = 1, mine = true) { if (this.wake()) this.bell((mine ? 523.25 : 329.63) * 2 ** (STEPS[Math.min(run - 1, 10)] / 12), 0.03, mine ? 0.42 : 0.3, mine ? 0.34 : 0.18); if (mine) this.touch(run > 3 ? 'heavy' : 'medium'); }
  undo() { if (this.wake()) { this.click(1300, 0, 0.03, 0.5); this.tone(150, 0, 0.09, 0.7, 'sine', 240); } this.touch('light'); }
  hint() { if (this.wake()) { this.bell(784, 0, 0.25, 0.14); this.bell(1046.5, 0.07, 0.3, 0.12); } this.touch('light'); }
  no() { if (this.wake()) { this.tone(165, 0, 0.09, 0.36, 'triangle'); this.tone(139, 0.1, 0.13, 0.36, 'triangle'); } this.touch('error'); }
  win() { if (this.wake()) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.bell(f, 0.16 + i * 0.085, i === 3 ? 0.9 : 0.4, 0.26)); this.touch('success'); }
  draw() { if (this.wake()) { this.bell(523.25, 0.16, 0.35, 0.2); this.bell(523.25, 0.3, 0.5, 0.2); } this.touch('medium'); }
  lose() { if (this.wake()) { this.bell(392, 0.16, 0.4, 0.18); this.bell(311.13, 0.32, 0.6, 0.18); } this.touch('light'); }
}
