// Ember Clash — the four deterministic staged scenes for screenshots.
// Reading ?shot=<name>&seed=<n> sets up one exact frozen scene (positions,
// health, pose, sparks) so every screenshot is a real, reproducible render
// of the game's own code.
(function () {
  'use strict';
  var CFG = window.EMBER_CONFIG;
  var FX = window.EMBER_PARTICLES;

  function base(game, seed) {
    FX.seedEmbers(game.fx.p, seed);
    game.fx.p.rng = FX.mulberry32(seed * 7919 + 13);
    game.fx.p.sparks = [];
    game.fx.p.dust = [];
    game.fx.p.numbers = [];
    game.fx.p.shake = 0;
    game.phase = 'fight';
    game.phaseT = 0;
    game.hitstop = 0;
    game.matchOver = false;
    game.roundWinner = null;
    var p1 = game.p1, p2 = game.p2;
    p1.y = p2.y = CFG.groundY;
    p1.vx = p2.vx = 0; p1.vy = p2.vy = 0;
    p1.attack = p2.attack = null;
    p1.flash = p2.flash = 0;
    p1.blocking = p2.blocking = false;
  }

  function contactPoint(att, def) {
    var reach = att.pose === 'kick' ? CFG.kick.reach : CFG.punch.reach;
    return {
      x: att.x + att.facing * (reach * 0.62),
      y: att.pose === 'kick' ? CFG.groundY - 96 : CFG.groundY - 140
    };
  }

  function setupShot(game, name, seed) {
    seed = seed || 7;
    var p1 = game.p1, p2 = game.p2;
    base(game, seed);
    if (name === 'clash') {
      // Round 1, timer ~47, P1 mid-punch landing on P2, hit spark.
      game.round = 1; game.timer = 47;
      p1.wins = 0; p2.wins = 0;
      p1.x = 560; p2.x = 660; p1.facing = 1; p2.facing = -1;
      p1.hp = 100; p2.hp = 85;
      game.shownHp1 = 100; game.shownHp2 = 85;
      p1.pose = 'punch'; p1.poseT = 0.08;
      p1.attack = { kind: 'punch', t: 0.08, spec: CFG.punch };
      p2.pose = 'hurt'; p2.poseT = 0.05; p2.hurtT = 0.25; p2.flash = 0; // no flash in a frozen shot: a fully white fighter reads as a bug
      var c = contactPoint(p1, p2);
      FX.burst(game.fx.p, c.x, c.y, '#ffb347', 1);
      FX.damageNumber(game.fx.p, c.x, c.y - 30, '-15', '#ffffff');
      FX.dust(game.fx.p, p2.x, CFG.groundY, 4);
    } else if (name === 'kick') {
      // Round 2, timer ~33, P2 mid-kick landing on P1, screen shake.
      game.round = 2; game.timer = 33;
      p1.wins = 1; p2.wins = 0;
      p1.x = 620; p2.x = 740; p1.facing = 1; p2.facing = -1;
      p1.hp = 80; p2.hp = 100;
      game.shownHp1 = 80; game.shownHp2 = 100;
      p2.pose = 'kick'; p2.poseT = 0.12;
      p2.attack = { kind: 'kick', t: 0.12, spec: CFG.kick };
      p1.pose = 'hurt'; p1.poseT = 0.05; p1.hurtT = 0.25; p1.flash = 0; // no flash in a frozen shot
      var c2 = contactPoint(p2, p1);
      FX.burst(game.fx.p, c2.x, c2.y, '#7fe8d8', 1.2);
      FX.damageNumber(game.fx.p, c2.x, c2.y - 30, '-20', '#ffffff');
      FX.dust(game.fx.p, p1.x, CFG.groundY, 6);
      FX.addShake(game.fx.p, CFG.kick.shake);
    } else if (name === 'block') {
      // Round 1, timer ~52, P1 punching into P2's block, block spark.
      game.round = 1; game.timer = 52;
      p1.wins = 0; p2.wins = 0;
      p1.x = 570; p2.x = 665; p1.facing = 1; p2.facing = -1;
      p1.hp = 100; p2.hp = 99;
      game.shownHp1 = 100; game.shownHp2 = 99;
      p1.pose = 'punch'; p1.poseT = 0.08;
      p1.attack = { kind: 'punch', t: 0.08, spec: CFG.punch };
      p2.pose = 'block'; p2.poseT = 0.2; p2.blocking = true;
      var c3 = contactPoint(p1, p2);
      FX.burst(game.fx.p, c3.x, c3.y, '#9fd8ff', 0.55);
    } else if (name === 'ko') {
      // Round 3, timer ~12, P2 down at 0 health, P1 in win pose, K.O. banner.
      game.round = 3; game.timer = 12;
      p1.wins = 2; p2.wins = 0;
      p1.x = 600; p2.x = 760; p1.facing = 1; p2.facing = -1;
      p1.hp = 62; p2.hp = 0;
      game.shownHp1 = 62; game.shownHp2 = 0;
      p1.pose = 'win'; p1.poseT = 0.4;
      p2.pose = 'ko'; p2.poseT = 0.8;
      game.phase = 'ko';
      game.phaseT = 1.4;
      game.roundWinner = 'p1';
      game.matchOver = true;
      FX.burst(game.fx.p, p2.x, CFG.groundY - 120, '#ffb347', 1.6);
      FX.dust(game.fx.p, p2.x, CFG.groundY, 8);
    } else {
      // Unknown scene: fall back to the clash.
      setupShot(game, 'clash', seed);
      return;
    }
    game.shot = name;
    game.shotSeed = seed;
  }

  window.EMBER_SHOTS = { setupShot: setupShot };
})();
