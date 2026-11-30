// Ember Clash — WebAudio synth sounds only. No audio files.
(function () {
  'use strict';

  function makeAudio() {
    var api = {
      ctx: null, muted: false,
      ensure: function () {
        if (!this.ctx) {
          try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      },
      toggleMute: function () { this.muted = !this.muted; return this.muted; },
      tone: function (freq, dur, type, vol, slideTo) {
        if (!this.ctx || this.muted) return;
        var t = this.ctx.currentTime;
        var osc = this.ctx.createOscillator();
        var gain = this.ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
        gain.gain.setValueAtTime(vol || 0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + dur + 0.02);
      },
      noise: function (dur, vol, filterFreq, slideTo) {
        if (!this.ctx || this.muted) return;
        var t = this.ctx.currentTime;
        var len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
        var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        var src = this.ctx.createBufferSource();
        src.buffer = buf;
        var filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq || 800, t);
        if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        var gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol || 0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        src.connect(filter); filter.connect(gain); gain.connect(this.ctx.destination);
        src.start(t);
      },
      hit: function (kind) {
        // Hit thump: low body + noise crack; kick is deeper and longer.
        if (kind === 'kick') { this.tone(120, 0.16, 'sine', 0.5, 45); this.noise(0.12, 0.35, 900, 300); }
        else { this.tone(160, 0.1, 'sine', 0.4, 60); this.noise(0.08, 0.25, 1400, 500); }
      },
      block: function () { this.tone(880, 0.05, 'square', 0.12); this.noise(0.05, 0.12, 2400); },
      jump: function () { this.noise(0.22, 0.14, 500, 1800); },
      ko: function () {
        // K.O. boom: deep drop plus a long noise wash.
        this.tone(90, 0.7, 'sine', 0.6, 30);
        this.noise(0.6, 0.4, 400, 120);
        this.tone(55, 0.9, 'triangle', 0.4, 28);
      },
      bell: function () {
        // Round bell: bright struck metal, two partials.
        this.tone(1244, 0.9, 'sine', 0.22);
        this.tone(1866, 0.6, 'sine', 0.1);
      }
    };
    return api;
  }

  window.EMBER_AUDIO = { makeAudio: makeAudio };
})();
