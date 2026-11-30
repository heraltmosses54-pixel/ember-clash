/* Ember Clash — shots.js
 * Deterministic staged scenes for screenshots. Reading the URL query
 * ?shot=<name>&seed=<n> sets up one exact frozen scene — positions,
 * health, pose, sparks — and freezes it, so every screenshot is a real,
 * reproducible render of the game's own code. */
const Shots = {
  names: ['clash', 'kick', 'block', 'ko'],

  applyShot: function applyShot(game, name, seed) {
    const rng = mulberry32(seed || 7);
    const a = game.fighters[0];
    const b = game.fighters[1];
    Particles.list.length = 0;
    Particles.shakeMag = 0;
    Particles.shakeTime = 0;
    game.phase = 'shot';
    game.phaseTime = 0;
    game.hitStopFrames = 0;
    game.matchWinner = null;
    game.roundWinner = null;
    game.banner = '';
    game.bannerKind = '';
    resetFighter(a);
    resetFighter(b);

    if (name === 'clash') {
      game.round = 1;
      game.timer = 47;
      a.x = 560;
      b.x = 668;
      a.facing = 1;
      b.facing = -1;
      startAttack(a, 'punch');
      a.attackTime = CFG.punch.startup + 0.01;
      b.state = 'hurt';
      b.stateTime = 0.1;
      b.health = 62;
      b.displayHealth = 78;
      b.flash = 0.2;
      Particles.spawnHitSpark(640, 492, false, a.def.main);
      for (let i = 0; i < 3; i++) Particles.spawnDust(560 + rng() * 40, CFG.groundY);
    } else if (name === 'kick') {
      game.round = 2;
      game.timer = 33;
      a.roundsWon = 1;
      b.roundsWon = 0;
      b.x = 560;
      a.x = 692;
      b.facing = 1;
      a.facing = -1;
      startAttack(b, 'kick');
      b.attackTime = CFG.kick.startup + 0.02;
      a.state = 'hurt';
      a.stateTime = 0.12;
      a.health = 55;
      a.displayHealth = 71;
      a.flash = 0.2;
      Particles.spawnHitSpark(622, 520, true, b.def.main);
      Particles.addShake(6);
    } else if (name === 'block') {
      game.round = 1;
      game.timer = 52;
      a.x = 560;
      b.x = 668;
      a.facing = 1;
      b.facing = -1;
      startAttack(a, 'punch');
      a.attackTime = CFG.punch.startup + 0.01;
      b.state = 'block';
      b.stateTime = 0.2;
      b.health = 81;
      b.displayHealth = 81;
      a.health = 78;
      a.displayHealth = 78;
      Particles.spawnBlockSpark(634, 478);
    } else if (name === 'ko') {
      game.round = 3;
      game.timer = 12;
      a.roundsWon = 1;
      b.roundsWon = 1;
      a.x = 600;
      b.x = 760;
      a.facing = 1;
      b.facing = -1;
      a.health = 34;
      a.displayHealth = 34;
      b.health = 0;
      b.displayHealth = 0;
      dropFighter(b);
      winPose(a);
      game.banner = 'K.O.!';
      game.bannerKind = 'ko';
      game.matchWinner = a;
      game.roundWinner = a;
      a.roundsWon = 2;
      Particles.spawnHitSpark(700, 500, false, a.def.main);
      Particles.spawnHitSpark(790, 490, false, a.def.main);
      Particles.spawnHitSpark(830, 520, false, b.def.main);
    }
  }
};
