/* Ember Clash — combat.js
 * Hit detection by range, damage, hit-stop, knockback, and the
 * round / timer / KO flow: best of 3, 60-second rounds. */
const Combat = {
  isAttacking: function isAttacking(fighter) {
    return fighter.state === 'punch' || fighter.state === 'kick';
  },

  resolveAttack: function resolveAttack(attacker, defender, game) {
    if (!Combat.isAttacking(attacker)) return;
    if (attackPhase(attacker) !== 'active') return;
    if (attacker.hasHit) return;
    const spec = CFG[attacker.attack];
    const dx = defender.x - attacker.x;
    const facingToward = Math.sign(dx) === attacker.facing || Math.abs(dx) < 4;
    if (!facingToward) return;
    const verticalGap = Math.abs(defender.y - attacker.y);
    if (verticalGap > 120) return;
    const reach = spec.range + CFG.fighterHalfWidth;
    if (Math.abs(dx) > reach) return;

    attacker.hasHit = true;
    const heavy = attacker.attack === 'kick';
    const impactX = attacker.x + attacker.facing * (spec.range * 0.72);
    const impactY = attacker.y - 108;

    const defenderBlocking =
      defender.state === 'block' &&
      defender.facing === -attacker.facing &&
      defender.onGround;

    if (defenderBlocking) {
      defender.health = Math.max(0, defender.health - CFG.blockChip);
      defender.blockStun = CFG.blockStun;
      defender.vx = attacker.facing * 60;
      Particles.spawnBlockSpark(impactX, impactY);
      Particles.addShake(2);
      AudioSys.playBlock();
      return;
    }

    defender.health = Math.max(0, defender.health - spec.damage);
    hurtFighter(defender, spec.knockback, attacker.facing);
    Particles.spawnHitSpark(impactX, impactY, heavy, attacker.def.main);
    Particles.addShake(heavy ? 9 : 4);
    AudioSys.playHit(heavy);
    game.hitStopFrames = spec.hitStopFrames;

    if (defender.health <= 0) {
      Combat.endRoundByKo(game, attacker, defender);
    }
  },

  separateFighters: function separateFighters(a, b) {
    const minGap = CFG.fighterHalfWidth * 2 + 4;
    const dx = b.x - a.x;
    if (Math.abs(dx) >= minGap) return;
    const push = (minGap - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x = Math.max(CFG.stageLeft, a.x - dir * push);
    b.x = Math.min(CFG.stageRight, b.x + dir * push);
  },

  endRoundByKo: function endRoundByKo(game, winner, loser) {
    if (game.phase !== 'fight') return;
    game.phase = 'roundEnd';
    game.phaseTime = 0;
    game.banner = 'K.O.!';
    game.bannerKind = 'ko';
    dropFighter(loser);
    winPose(winner);
    winner.roundsWon += 1;
    game.roundWinner = winner;
    AudioSys.playKo();
    Particles.addShake(12);
  },

  endRoundByTimeout: function endRoundByTimeout(game) {
    if (game.phase !== 'fight') return;
    const a = game.fighters[0];
    const b = game.fighters[1];
    game.phase = 'roundEnd';
    game.phaseTime = 0;
    if (a.health === b.health) {
      game.banner = 'DRAW';
      game.bannerKind = 'draw';
      game.roundWinner = null;
      return;
    }
    const winner = a.health > b.health ? a : b;
    const loser = winner === a ? b : a;
    game.banner = 'TIME!';
    game.bannerKind = 'time';
    dropFighter(loser);
    winPose(winner);
    winner.roundsWon += 1;
    game.roundWinner = winner;
    AudioSys.playBell();
  },

  advanceAfterRound: function advanceAfterRound(game) {
    const a = game.fighters[0];
    const b = game.fighters[1];
    if (a.roundsWon >= CFG.roundsToWin || b.roundsWon >= CFG.roundsToWin) {
      game.matchWinner = a.roundsWon >= CFG.roundsToWin ? a : b;
      game.phase = 'matchEnd';
      game.phaseTime = 0;
      game.banner = game.matchWinner.name + ' WINS';
      game.bannerKind = 'match';
      AudioSys.playBell();
      return;
    }
    game.round += 1;
    resetFighter(a);
    resetFighter(b);
    game.timer = CFG.roundTime;
    game.phase = 'intro';
    game.phaseTime = 0;
    game.banner = 'ROUND ' + game.round;
    game.bannerKind = 'round';
    AudioSys.playBell();
  }
};
