/* Ember Clash — config.js
 * Every tuning number the fight runs on lives here, in one place,
 * so the match-up can be learned and re-balanced without touching logic. */
const CFG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  groundY: 600,
  stageLeft: 80,
  stageRight: 1200,

  walkSpeed: 260,
  jumpVelocity: 780,
  gravity: 2300,
  fighterHalfWidth: 30,
  fighterHeight: 168,

  punch: {
    damage: 15, range: 105,
    startup: 0.05, active: 0.07, recovery: 0.19,
    hitStopFrames: 3, knockback: 170, lunge: 60
  },
  kick: {
    damage: 20, range: 130,
    startup: 0.11, active: 0.09, recovery: 0.40,
    hitStopFrames: 10, knockback: 280, lunge: 40
  },
  blockChip: 1,
  blockStun: 0.14,
  hurtTime: 0.30,
  inputBufferSecs: 0.15,

  roundTime: 60,
  roundsToWin: 2,
  introSecs: 1.5,
  fightCallSecs: 0.6,
  koPauseSecs: 1.9,

  colors: {
    raka: '#ff5a26', rakaDark: '#b3270e', rakaTrim: '#ffc46b',
    sari: '#17b8b8', sariDark: '#0a6d7a', sariTrim: '#a5f2e4',
    skyTop: '#1b1740', skyMid: '#4a2a63', skyLow: '#c65a3c',
    roof: '#241d33', roofEdge: '#3a2f4d', stall: '#5a3a52',
    hudBar: '#20222e', hudFrame: '#f5e9d0'
  }
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
