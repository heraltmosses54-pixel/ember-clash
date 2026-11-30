/* Ember Clash — fighters.js
 * Fighter state machine: idle, walk, jump, punch, kick, block, hurt, down,
 * win. Each fighter carries its own timers; attacks run through
 * startup -> active -> recovery so reach and recovery stay readable. */
const FIGHTER_DEFS = {
  raka: {
    name: 'RAKA', key: 'raka', playerKey: 'p1',
    main: '#ff5a26', dark: '#b3270e', trim: '#ffc46b',
    build: 'broad', motif: 'flame', startX: 430
  },
  sari: {
    name: 'SARI', key: 'sari', playerKey: 'p2',
    main: '#17b8b8', dark: '#0a6d7a', trim: '#a5f2e4',
    build: 'slim', motif: 'sash', startX: 850
  }
};

function createFighter(def) {
  return {
    def: def,
    name: def.name,
    playerKey: def.playerKey,
    x: def.startX,
    y: CFG.groundY,
    vx: 0,
    vy: 0,
    facing: def.playerKey === 'p1' ? 1 : -1,
    state: 'idle',
    stateTime: 0,
    attack: null,
    attackTime: 0,
    hasHit: false,
    health: 100,
    displayHealth: 100,
    roundsWon: 0,
    onGround: true,
    flash: 0,
    blockStun: 0,
    walkCycle: 0
  };
}

function startAttack(fighter, kind) {
  const spec = CFG[kind];
  fighter.state = kind;
  fighter.stateTime = 0;
  fighter.attack = kind;
  fighter.attackTime = 0;
  fighter.hasHit = false;
  fighter.vx = fighter.facing * spec.lunge;
}

function attackPhase(fighter) {
  const spec = CFG[fighter.attack];
  const t = fighter.attackTime;
  if (t < spec.startup) return 'startup';
  if (t < spec.startup + spec.active) return 'active';
  return 'recovery';
}

function hurtFighter(fighter, knockback, facingAway) {
  fighter.state = 'hurt';
  fighter.stateTime = 0;
  fighter.attack = null;
  fighter.vx = facingAway * knockback;
  fighter.flash = 0.22;
}

function dropFighter(fighter) {
  fighter.state = 'down';
  fighter.stateTime = 0;
  fighter.attack = null;
  fighter.vx = 0;
  fighter.vy = 0;
}

function winPose(fighter) {
  fighter.state = 'win';
  fighter.stateTime = 0;
  fighter.attack = null;
  fighter.vx = 0;
}

function resetFighter(fighter) {
  fighter.x = fighter.def.startX;
  fighter.y = CFG.groundY;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.facing = fighter.playerKey === 'p1' ? 1 : -1;
  fighter.state = 'idle';
  fighter.stateTime = 0;
  fighter.attack = null;
  fighter.attackTime = 0;
  fighter.hasHit = false;
  fighter.health = 100;
  fighter.displayHealth = 100;
  fighter.onGround = true;
  fighter.flash = 0;
  fighter.blockStun = 0;
}

function updateFighter(fighter, foe, nowSecs, dt) {
  fighter.stateTime += dt;
  if (fighter.flash > 0) fighter.flash -= dt;
  if (fighter.blockStun > 0) fighter.blockStun -= dt;

  // Lagging white damage trail on the health bar chases real health.
  if (fighter.displayHealth > fighter.health) {
    fighter.displayHealth = Math.max(
      fighter.health, fighter.displayHealth - dt * 55
    );
  } else {
    fighter.displayHealth = fighter.health;
  }

  const frozen = fighter.state === 'down' || fighter.state === 'win';
  if (frozen) {
    fighter.vx = 0;
    return;
  }

  // Face the opponent while standing on the ground.
  if (fighter.onGround && fighter.state !== 'hurt') {
    fighter.facing = foe.x >= fighter.x ? 1 : -1;
  }

  if (fighter.state === 'hurt') {
    if (fighter.stateTime >= CFG.hurtTime) {
      fighter.state = 'idle';
      fighter.stateTime = 0;
      fighter.vx = 0;
    }
  } else if (fighter.state === 'punch' || fighter.state === 'kick') {
    fighter.attackTime += dt;
    const spec = CFG[fighter.attack];
    const total = spec.startup + spec.active + spec.recovery;
    if (attackPhase(fighter) !== 'active') fighter.vx *= 0.8;
    if (fighter.attackTime >= total) {
      fighter.state = 'idle';
      fighter.stateTime = 0;
      fighter.attack = null;
      fighter.vx = 0;
    }
  } else if (fighter.blockStun > 0) {
    fighter.state = 'block';
    fighter.vx = 0;
  } else if (Input.isBlocking(fighter.playerKey) && fighter.onGround) {
    fighter.state = 'block';
    fighter.vx = 0;
  } else {
    const dir = Input.heldDirection(fighter.playerKey);
    if (dir !== 0 && fighter.onGround) {
      fighter.state = 'walk';
      fighter.vx = dir * CFG.walkSpeed;
      fighter.walkCycle += dt * 11;
    } else if (fighter.onGround) {
      fighter.state = 'idle';
      fighter.vx = 0;
    }
    if (Input.wantsJump(fighter.playerKey) && fighter.onGround) {
      fighter.vy = -CFG.jumpVelocity;
      fighter.onGround = false;
      fighter.state = 'jump';
      fighter.stateTime = 0;
    }
    if (fighter.state === 'idle' || fighter.state === 'walk' || fighter.state === 'jump') {
      const buffered = Input.takeBufferedAttack(fighter.playerKey, nowSecs);
      if (buffered) startAttack(fighter, buffered);
    }
  }

  // Gravity and ground.
  if (!fighter.onGround) {
    fighter.vy += CFG.gravity * dt;
    fighter.state = fighter.attack ? fighter.state : 'jump';
  }
  fighter.x += fighter.vx * dt;
  fighter.y += fighter.vy * dt;
  if (fighter.y >= CFG.groundY) {
    if (!fighter.onGround && fighter.vy > 300) {
      Particles.spawnDust(fighter.x, CFG.groundY);
      AudioSys.playLand();
    }
    fighter.y = CFG.groundY;
    fighter.vy = 0;
    fighter.onGround = true;
    if (fighter.state === 'jump') {
      fighter.state = 'idle';
      fighter.stateTime = 0;
    }
  }
  if (fighter.x < CFG.stageLeft) fighter.x = CFG.stageLeft;
  if (fighter.x > CFG.stageRight) fighter.x = CFG.stageRight;
}
