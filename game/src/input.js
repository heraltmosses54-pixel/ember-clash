/* Ember Clash — input.js
 * Keyboard state, the per-player key maps, and a short input buffer so an
 * attack pressed just before recovery ends still comes out. */
const Input = {
  keysDown: new Set(),
  buffers: { p1: null, p2: null },

  maps: {
    p1: {
      left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
      punch: 'KeyF', kick: 'KeyG'
    },
    p2: {
      left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp',
      block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL'
    }
  },

  handledCodes: [
    'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'KeyK', 'KeyL', 'Enter', 'KeyR', 'KeyM', 'Space'
  ],

  install: function installInput() {
    window.addEventListener('keydown', function onKeyDown(event) {
      if (Input.handledCodes.indexOf(event.code) !== -1) event.preventDefault();
      if (event.repeat) return;
      Input.keysDown.add(event.code);
      Input.recordPress(event.code);
    });
    window.addEventListener('keyup', function onKeyUp(event) {
      Input.keysDown.delete(event.code);
    });
    window.addEventListener('blur', function onBlur() {
      Input.keysDown.clear();
      Input.buffers.p1 = null;
      Input.buffers.p2 = null;
    });
  },

  recordPress: function recordPress(code) {
    const now = performance.now() / 1000;
    const owners = ['p1', 'p2'];
    for (let i = 0; i < owners.length; i++) {
      const owner = owners[i];
      const map = Input.maps[owner];
      if (code === map.punch) Input.buffers[owner] = { action: 'punch', at: now };
      if (code === map.kick) Input.buffers[owner] = { action: 'kick', at: now };
    }
  },

  isDown: function isDown(code) {
    return Input.keysDown.has(code);
  },

  heldDirection: function heldDirection(playerKey) {
    const map = Input.maps[playerKey];
    let dir = 0;
    if (Input.isDown(map.left)) dir -= 1;
    if (Input.isDown(map.right)) dir += 1;
    return dir;
  },

  isBlocking: function isBlocking(playerKey) {
    return Input.isDown(Input.maps[playerKey].block);
  },

  wantsJump: function wantsJump(playerKey) {
    return Input.isDown(Input.maps[playerKey].jump);
  },

  takeBufferedAttack: function takeBufferedAttack(playerKey, nowSecs) {
    const buffered = Input.buffers[playerKey];
    if (!buffered) return null;
    if (nowSecs - buffered.at > CFG.inputBufferSecs) {
      Input.buffers[playerKey] = null;
      return null;
    }
    Input.buffers[playerKey] = null;
    return buffered.action;
  }
};
