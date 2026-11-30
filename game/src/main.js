/* Ember Clash — main.js
 * Game loop, title screen, round flow and menu keys. Owns the single
 * Game state object every other module reads and writes. */
const Game = {
  phase: 'title',
  phaseTime: 0,
  time: 0,
  round: 1,
  timer: CFG.roundTime,
  fighters: [createFighter(FIGHTER_DEFS.raka), createFighter(FIGHTER_DEFS.sari)],
  hitStopFrames: 0,
  banner: '',
  bannerKind: '',
  roundWinner: null,
  matchWinner: null,
  canvas: null,
  ctx: null
};

function startMatch() {
  Game.round = 1;
  Game.timer = CFG.roundTime;
  Game.matchWinner = null;
  Game.roundWinner = null;
  resetFighter(Game.fighters[0]);
  resetFighter(Game.fighters[1]);
  Game.fighters[0].roundsWon = 0;
  Game.fighters[1].roundsWon = 0;
  Game.phase = 'intro';
  Game.phaseTime = 0;
  Game.banner = 'ROUND 1';
  Game.bannerKind = 'round';
  AudioSys.ensure();
  AudioSys.playBell();
}

function updateGame(dt) {
  Game.time += dt;
  Game.phaseTime += dt;
  const a = Game.fighters[0];
  const b = Game.fighters[1];
  const nowSecs = performance.now() / 1000;

  if (Game.phase === 'intro') {
    if (Game.phaseTime < CFG.introSecs) {
      Game.banner = 'ROUND ' + Game.round;
      Game.bannerKind = 'round';
    } else if (Game.phaseTime < CFG.introSecs + CFG.fightCallSecs) {
      Game.banner = 'FIGHT!';
      Game.bannerKind = 'fight';
    } else {
      Game.banner = '';
      Game.bannerKind = '';
      Game.phase = 'fight';
      Game.phaseTime = 0;
      AudioSys.playBell();
    }
    return;
  }

  if (Game.phase === 'fight') {
    Game.timer -= dt;
    if (Game.timer <= 0) {
      Game.timer = 0;
      Combat.endRoundByTimeout(Game);
      return;
    }
    updateFighter(a, b, nowSecs, dt);
    updateFighter(b, a, nowSecs, dt);
    Combat.separateFighters(a, b);
    Combat.resolveAttack(a, b, Game);
    Combat.resolveAttack(b, a, Game);
    Particles.update(dt);
    return;
  }

  if (Game.phase === 'roundEnd') {
    Particles.update(dt);
    if (Game.phaseTime >= CFG.koPauseSecs) {
      Game.banner = '';
      Game.bannerKind = '';
      Combat.advanceAfterRound(Game);
    }
    return;
  }

  if (Game.phase === 'matchEnd' || Game.phase === 'title') {
    Particles.update(dt);
    return;
  }
}

function frameLoop(timestamp) {
  requestAnimationFrame(frameLoop);
  if (Game.phase === 'shot') {
    Render.draw(Game.ctx, Game);
    return;
  }
  const dt = 1 / 60;
  if (Game.hitStopFrames > 0) {
    Game.hitStopFrames -= 1;
    Render.draw(Game.ctx, Game);
    return;
  }
  updateGame(dt);
  Render.draw(Game.ctx, Game);
}

function installMenuKeys() {
  window.addEventListener('keydown', function onMenuKey(event) {
    if (event.code === 'KeyM') {
      AudioSys.ensure();
      AudioSys.toggleMute();
      return;
    }
    if (event.code === 'Enter' && Game.phase === 'title') {
      startMatch();
      return;
    }
    if (event.code === 'KeyR' && (Game.phase === 'matchEnd' || Game.phase === 'roundEnd')) {
      startMatch();
    }
  });
  Game.canvas.addEventListener('click', function onCanvasClick() {
    AudioSys.ensure();
    if (Game.phase === 'title') startMatch();
  });
}

function bootGame() {
  Game.canvas = document.getElementById('game');
  Game.ctx = Game.canvas.getContext('2d');
  Input.install();
  installMenuKeys();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && Shots.names.indexOf(shot) !== -1) {
    const seed = parseInt(params.get('seed') || '7', 10) || 7;
    Shots.applyShot(Game, shot, seed);
  }
  requestAnimationFrame(frameLoop);
}

document.addEventListener('DOMContentLoaded', bootGame);
