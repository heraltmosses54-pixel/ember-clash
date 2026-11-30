// Ember Clash — game loop, phases and wiring.
(function () {
  'use strict';
  var CFG = window.EMBER_CONFIG;
  var FIGHTERS = window.EMBER_FIGHTERS;
  var COMBAT = window.EMBER_COMBAT;
  var RENDER = window.EMBER_RENDER;
  var FX = window.EMBER_PARTICLES;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var game = {
    p1: FIGHTERS.makeFighter('raka', 440, 1),
    p2: FIGHTERS.makeFighter('sari', 840, -1),
    round: 0,
    timer: CFG.roundTime,
    phase: 'title', // title | intro | fightcall | fight | ko
    phaseT: 0,
    hitstop: 0,
    roundWinner: null,
    matchOver: false,
    shownHp1: 100,
    shownHp2: 100,
    audio: window.EMBER_AUDIO.makeAudio(),
    input: window.EMBER_INPUT.makeInput(),
    fx: { p: FX.makeParticles() },
    shot: null,
    shotSeed: 7,
    time: 0
  };

  // Staged screenshot mode: ?shot=<name>&seed=<n> freezes one exact scene.
  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  if (shotName) {
    var seed = parseInt(params.get('seed') || '7', 10) || 7;
    window.EMBER_SHOTS.setupShot(game, shotName, seed);
    game.time = 1.7; // fixed clock so bob, embers and lanterns never move
  } else {
    FX.seedEmbers(game.fx.p, 20261130);
  }

  function startMatch() {
    game.p1.wins = 0; game.p2.wins = 0;
    game.matchOver = false;
    game.round = 0;
    COMBAT.newRound(game);
  }

  game.input.onPress = function (code) {
    game.audio.ensure();
    if (code === 'KeyM') { game.audio.toggleMute(); return; }
    if (game.shot) return; // staged scenes ignore keys
    if (code === 'Enter') {
      if (game.phase === 'title' || game.matchOver) startMatch();
    }
    if (code === 'KeyR') {
      if (game.matchOver || game.phase === 'ko') startMatch();
    }
  };
  game.input.attach();

  function update(dt) {
    game.time += dt;
    // White trailing edge drains toward real health.
    game.shownHp1 += (game.p1.hp - game.shownHp1) * Math.min(1, dt * 4);
    game.shownHp2 += (game.p2.hp - game.shownHp2) * Math.min(1, dt * 4);

    if (game.phase === 'title') { FX.update(game.fx.p, dt, false); return; }

    if (game.phase === 'intro') {
      game.phaseT += dt;
      FX.update(game.fx.p, dt, false);
      if (game.phaseT >= CFG.introTime) { game.phase = 'fightcall'; game.phaseT = 0; }
      return;
    }
    if (game.phase === 'fightcall') {
      game.phaseT += dt;
      FX.update(game.fx.p, dt, false);
      if (game.phaseT >= CFG.fightCallTime) { game.phase = 'fight'; game.phaseT = 0; }
      return;
    }
    if (game.phase === 'ko') {
      game.phaseT += dt;
      FX.update(game.fx.p, dt, false);
      if (game.hitstop > 0) { game.hitstop -= dt; return; }
      if (game.phaseT >= CFG.koBannerTime + 0.4) {
        if (game.matchOver) return; // wait for R
        if (game.p1.wins >= CFG.roundsToWin || game.p2.wins >= CFG.roundsToWin) {
          game.matchOver = true;
        } else {
          COMBAT.newRound(game);
        }
      }
      return;
    }

    // phase === 'fight'
    if (game.hitstop > 0) { game.hitstop -= dt; return; }
    game.timer -= dt;

    // Read held keys and buffered attacks for both players.
    var r1 = game.input.readPlayer(1);
    var r2 = game.input.readPlayer(2);
    game.p1.move = r1.move; game.p2.move = r2.move;
    game.p1.blockHeld = r1.block; game.p2.blockHeld = r2.block;
    if (r1.jump && game.p1.onGround && !game.p1.attack) game.p1.jumpQueued = true;
    if (r2.jump && game.p2.onGround && !game.p2.attack) game.p2.jumpQueued = true;
    var a1 = game.input.takeAttacks(1);
    var a2 = game.input.takeAttacks(2);
    for (var i = 0; i < a1.length; i++) COMBAT.startAttack(game.p1, a1[i]);
    for (var j = 0; j < a2.length; j++) COMBAT.startAttack(game.p2, a2[j]);

    COMBAT.updateFighter(game.p1, game.p2, dt, game);
    COMBAT.updateFighter(game.p2, game.p1, dt, game);
    FX.update(game.fx.p, dt, false);

    var winner = COMBAT.checkRoundEnd(game);
    if (winner) {
      if (winner === 'draw') {
        game.phase = 'ko'; game.phaseT = 0; game.roundWinner = 'draw';
        game.audio.ko();
      } else {
        COMBAT.endRound(game, winner);
        if (game.p1.wins >= CFG.roundsToWin || game.p2.wins >= CFG.roundsToWin) {
          game.matchOver = true;
        }
      }
    }
  }

  function render() {
    ctx.save();
    // Screen shake scaled to the move; frozen shots use a fixed offset.
    var s = game.fx.p.shake;
    if (s > 0.1) {
      if (game.shot) ctx.translate(s * 0.6, -s * 0.35);
      else ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
    }
    RENDER.drawStage(ctx, game.time);
    FX.draw(game.fx.p, ctx, game.time);
    // Draw the farther fighter first so the nearer one overlaps correctly.
    var first = game.p1.x < game.p2.x ? game.p1 : game.p2;
    var second = first === game.p1 ? game.p2 : game.p1;
    FIGHTERS.drawFighter(ctx, first, game.time);
    FIGHTERS.drawFighter(ctx, second, game.time);
    ctx.restore();
    RENDER.drawHUD(ctx, game);
    RENDER.drawBanners(ctx, game);
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!game.shot) update(dt);
    render();
    requestAnimationFrame(loop);
  }
  render();
  requestAnimationFrame(loop);
})();
