/* Ember Clash — audio.js
 * Synthesised sound only, through WebAudio: short beeps and noise bursts
 * for hits, blocks, bells and the KO. No audio files, nothing downloaded.
 * The context is created on the first user gesture, so autoplay rules
 * never block the game. */
const AudioSys = {
  ctx: null,
  muted: false,

  ensure: function ensureAudio() {
    if (AudioSys.ctx) {
      if (AudioSys.ctx.state === 'suspended') AudioSys.ctx.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      AudioSys.ctx = new Ctor();
    } catch (err) {
      AudioSys.ctx = null;
    }
  },

  toggleMute: function toggleMute() {
    AudioSys.muted = !AudioSys.muted;
    return AudioSys.muted;
  },

  tone: function tone(freq, dur, type, vol, slideTo) {
    if (AudioSys.muted || !AudioSys.ctx) return;
    try {
      const t0 = AudioSys.ctx.currentTime;
      const osc = AudioSys.ctx.createOscillator();
      const gain = AudioSys.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(vol || 0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(AudioSys.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (err) {
      /* Sound is garnish; a failure here must never stop the fight. */
    }
  },

  noiseBurst: function noiseBurst(dur, vol) {
    if (AudioSys.muted || !AudioSys.ctx) return;
    try {
      const t0 = AudioSys.ctx.currentTime;
      const len = Math.floor(AudioSys.ctx.sampleRate * dur);
      const buffer = AudioSys.ctx.createBuffer(1, len, AudioSys.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = AudioSys.ctx.createBufferSource();
      src.buffer = buffer;
      const gain = AudioSys.ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.18, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(gain);
      gain.connect(AudioSys.ctx.destination);
      src.start(t0);
    } catch (err) {
      /* See tone(): sound never blocks play. */
    }
  },

  playHit: function playHit(heavy) {
    AudioSys.noiseBurst(heavy ? 0.16 : 0.08, heavy ? 0.28 : 0.18);
    AudioSys.tone(heavy ? 160 : 220, heavy ? 0.18 : 0.09, 'square', 0.12, 70);
  },

  playBlock: function playBlock() {
    AudioSys.tone(880, 0.07, 'triangle', 0.14, 620);
    AudioSys.noiseBurst(0.05, 0.08);
  },

  playBell: function playBell() {
    AudioSys.tone(1244, 0.5, 'sine', 0.16);
    AudioSys.tone(1866, 0.4, 'sine', 0.08);
  },

  playKo: function playKo() {
    AudioSys.noiseBurst(0.4, 0.3);
    AudioSys.tone(110, 0.5, 'sawtooth', 0.16, 40);
    AudioSys.tone(55, 0.6, 'square', 0.12, 30);
  },

  playJump: function playJump() {
    AudioSys.tone(300, 0.12, 'sine', 0.07, 520);
  },

  playLand: function playLand() {
    AudioSys.noiseBurst(0.05, 0.05);
  }
};
