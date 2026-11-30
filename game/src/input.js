// Ember Clash — keyboard input with a small attack buffer so inputs
// come out when the player means them, even mid-animation.
(function () {
  'use strict';

  var P1_KEYS = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', punch: 'KeyF', kick: 'KeyG' };
  var P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', punch: 'KeyK', kick: 'KeyL' };

  function makeInput() {
    var input = {
      keys: {},
      buffer: [], // {player, kind, t} — attacks pressed slightly early still land
      onPress: null, // (code) => void, for Enter / R / M
      attach: function () {
        var self = this;
        window.addEventListener('keydown', function (e) {
          if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
          if (!e.repeat) {
            self.keys[e.code] = true;
            if (e.code === 'Enter' || e.code === 'KeyR' || e.code === 'KeyM') {
              if (self.onPress) self.onPress(e.code);
            }
            if (e.code === P1_KEYS.punch) self.buffer.push({ player: 1, kind: 'punch', t: performance.now() });
            if (e.code === P1_KEYS.kick) self.buffer.push({ player: 1, kind: 'kick', t: performance.now() });
            if (e.code === P2_KEYS.punch) self.buffer.push({ player: 2, kind: 'punch', t: performance.now() });
            if (e.code === P2_KEYS.kick) self.buffer.push({ player: 2, kind: 'kick', t: performance.now() });
          }
        });
        window.addEventListener('keyup', function (e) { self.keys[e.code] = false; });
        window.addEventListener('blur', function () { self.keys = {}; });
      },
      // Read held movement for one player: -1, 0 or 1, plus jump/block flags.
      readPlayer: function (player) {
        var k = player === 1 ? P1_KEYS : P2_KEYS;
        var move = 0;
        if (this.keys[k.left]) move -= 1;
        if (this.keys[k.right]) move += 1;
        return {
          move: move,
          jump: !!this.keys[k.up],
          block: !!this.keys[k.down]
        };
      },
      // Take buffered attacks for a player that are still fresh (< 180 ms).
      takeAttacks: function (player) {
        var now = performance.now();
        var out = [];
        this.buffer = this.buffer.filter(function (b) {
          if (b.player === player && now - b.t < 180) { out.push(b.kind); return false; }
          return now - b.t < 180;
        });
        return out;
      }
    };
    return input;
  }

  window.EMBER_INPUT = { makeInput: makeInput };
})();
