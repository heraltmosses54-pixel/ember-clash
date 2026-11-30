// Ember Clash — attacks, hits, blocking, knockback, rounds.
(function () {
  'use strict';
  var CFG = window.EMBER_CONFIG;

  function startAttack(f, kind) {
    if (f.attack || f.pose === 'hurt' || f.pose === 'ko' || !f.onGround) return false;
    var spec = kind === 'punch' ? CFG.punch : CFG.kick;
    f.attack = { kind: kind, t: 0, spec: spec };
    f.attackHit = false;
    f.pose = kind;
    f.poseT = 0;
    return true;
  }

  function attackTotal(spec) {
    return spec.startup + spec.active + spec.recover;
  }

  // Resolve one attack's active window against the opponent.
  function resolveAttack(att, def, fx, game) {
    var spec = att.spec;
    var reach = spec.reach;
    var gap = Math.abs(def.x - att.x);
    var facingRight = att.x < def.x;
    var facingOk = (facingRight && att.facing === 1) || (!facingRight && att.facing === -1);
    if (!facingOk || gap > reach + CFG.fighterHalfWidth) return;
    if (def.pose === 'ko') return;
    var blocked = def.blocking && def.onGround &&
      ((def.x < att.x && def.facing === 1) || (def.x > att.x && def.facing === -1));
    var contactX = att.x + att.facing * (reach * 0.62);
    var contactY = att.pose === 'kick' ? CFG.groundY - 96 : CFG.groundY - 140;
    if (blocked) {
      def.hp = Math.max(0, def.hp - CFG.blockChip);
      fx.burst(fx.p, contactX, contactY, '#9fd8ff', 0.55);
      fx.addShake(fx.p, 2);
      game.audio.block();
      def.vx = att.facing * 60;
    } else {
      def.hp = Math.max(0, def.hp - spec.damage);
      def.pose = 'hurt'; def.poseT = 0; def.hurtT = 0.3;
      def.flash = CFG.hurtFlashTime;
      def.vx = att.facing * spec.knockback;
      def.vy = -40;
      fx.burst(fx.p, contactX, contactY, att.kind === 'raka' ? '#ffb347' : '#7fe8d8', 1);
      fx.damageNumber(fx.p, contactX, contactY - 30, '-' + spec.damage, '#ffffff');
      fx.dust(fx.p, def.x, CFG.groundY, 5);
      fx.addShake(fx.p, spec.shake);
      game.audio.hit(att.kind);
      game.hitstop = spec.hitstop;
    }
    att.attackHit = true;
  }

  function updateFighter(f, other, dt, game) {
    f.poseT += dt;
    if (f.flash > 0) f.flash -= dt;
    if (f.hurtT > 0) f.hurtT -= dt;

    // Attack timeline.
    if (f.attack) {
      var a = f.attack;
      a.t += dt;
      var spec = a.spec;
      if (!a.attackHit && a.t >= spec.startup && a.t <= spec.startup + spec.active) {
        resolveAttack(f, other, game.fx, game);
      }
      if (a.t >= attackTotal(spec)) {
        f.attack = null;
        if (f.pose === 'punch' || f.pose === 'kick') { f.pose = 'idle'; f.poseT = 0; }
      }
    } else if (f.hurtT <= 0 && f.pose === 'hurt') {
      f.pose = 'idle'; f.poseT = 0;
    }

    // Movement (no control while attacking, hurt or down).
    var busy = f.attack || f.hurtT > 0 || f.pose === 'ko' || f.pose === 'win';
    if (!busy) {
      var move = f.move || 0;
      f.vx = move * CFG.walkSpeed;
      if (f.move) {
        f.walkPhase += dt * 11;
        if (f.pose !== 'walk' && f.onGround) { f.pose = 'walk'; f.poseT = 0; }
      } else if (f.pose === 'walk') {
        f.pose = 'idle'; f.poseT = 0;
      }
      if (f.jumpQueued && f.onGround) {
        f.vy = CFG.jumpVelocity;
        f.onGround = false;
        f.pose = 'jump'; f.poseT = 0;
        game.audio.jump();
      }
      f.jumpQueued = false;
      f.blocking = !!f.blockHeld && f.onGround;
      if (f.blocking && f.pose !== 'block') { f.pose = 'block'; f.poseT = 0; }
      if (!f.blocking && f.pose === 'block') { f.pose = 'idle'; f.poseT = 0; }
    } else {
      f.blocking = false;
    }

    // Physics: gravity, ground, stage bounds, separation.
    if (!f.onGround || f.vy !== 0) {
      f.vy += CFG.gravity * dt;
      f.y += f.vy * dt;
      if (f.y >= CFG.groundY) {
        if (!f.onGround) { game.fx.dust(game.fx.p, f.x, CFG.groundY, CFG.dustOnLand); }
        f.y = CFG.groundY; f.vy = 0; f.onGround = true;
        if (f.pose === 'jump') { f.pose = 'idle'; f.poseT = 0; }
      }
    }
    f.x += f.vx * dt;
    if (!busy) f.vx *= 0.6; // friction when free; knockback decays slower
    else f.vx *= Math.pow(0.02, dt);
    if (f.x < CFG.stageLeft) f.x = CFG.stageLeft;
    if (f.x > CFG.stageRight) f.x = CFG.stageRight;
    // Face the opponent while standing.
    if (f.onGround && !f.attack && f.hurtT <= 0 && f.pose !== 'ko' && f.pose !== 'win') {
      f.facing = other.x >= f.x ? 1 : -1;
    }
    // Keep bodies from overlapping.
    if (Math.abs(f.x - other.x) < CFG.fighterHalfWidth * 2 && f.y === other.y) {
      var push = (CFG.fighterHalfWidth * 2 - Math.abs(f.x - other.x)) / 2;
      var dir = f.x < other.x ? -1 : 1;
      f.x += dir * push; other.x -= dir * push;
    }
    return gap;
  }

  function newRound(game) {
    game.round += 1;
    game.timer = CFG.roundTime;
    game.phase = 'intro';
    game.phaseT = 0;
    game.hitstop = 0;
    var p1 = game.p1, p2 = game.p2;
    p1.x = 440; p2.x = 840;
    p1.y = p2.y = CFG.groundY;
    p1.vx = p2.vx = 0; p1.vy = p2.vy = 0;
    p1.hp = p2.hp = 100;
    p1.pose = p2.pose = 'idle'; p1.poseT = p2.poseT = 0;
    p1.attack = p2.attack = null;
    p1.facing = 1; p2.facing = -1;
    p1.blocking = p2.blocking = false;
    game.audio.bell();
  }

  // Returns the round winner ('p1' | 'p2' | 'draw') or null while fighting.
  function checkRoundEnd(game) {
    if (game.p1.hp <= 0 && game.p2.hp <= 0) return 'draw';
    if (game.p1.hp <= 0) return 'p2';
    if (game.p2.hp <= 0) return 'p1';
    if (game.timer <= 0) {
      if (game.p1.hp === game.p2.hp) return 'draw';
      return game.p1.hp > game.p2.hp ? 'p1' : 'p2';
    }
    return null;
  }

  function endRound(game, winner) {
    game.phase = 'ko';
    game.phaseT = 0;
    game.roundWinner = winner;
    if (winner === 'p1' || winner === 'p2') {
      var w = winner === 'p1' ? game.p1 : game.p2;
      var l = winner === 'p1' ? game.p2 : game.p1;
      w.wins += 1;
      l.pose = 'ko'; l.poseT = 0; l.attack = null; l.vx = 0;
      w.pose = 'win'; w.poseT = 0; w.attack = null; w.vx = 0;
      game.fx.burst(game.fx.p, l.x, CFG.groundY - 120, '#ffb347', 1.6);
      game.fx.addShake(game.fx.p, 12);
      game.audio.ko();
      game.hitstop = CFG.koFreeze;
    }
  }

  window.EMBER_COMBAT = {
    startAttack: startAttack, updateFighter: updateFighter,
    newRound: newRound, checkRoundEnd: checkRoundEnd, endRound: endRound
  };
})();
