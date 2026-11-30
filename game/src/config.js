// Ember Clash — every tuning number in one place.
// Combat numbers are the spec's fixed values; look and feel live here too.
(function () {
  'use strict';
  window.EMBER_CONFIG = {
    // Canvas and stage
    width: 1280,
    height: 720,
    groundY: 600,
    stageLeft: 80,
    stageRight: 1200,
    fighterHeight: 196,
    fighterHalfWidth: 34,

    // Movement
    walkSpeed: 320,        // px per second, brisk
    jumpVelocity: -880,    // floaty enough to cross up
    gravity: 2100,         // px per second squared

    // Punch: 15 damage, ~105px reach, fast (under 0.25s start to finish)
    punch: { damage: 15, reach: 105, startup: 0.05, active: 0.06, recover: 0.11, hitstop: 0.07, knockback: 170, shake: 4 },
    // Kick: 20 damage, ~130px reach, about twice the recovery of a punch
    kick: { damage: 20, reach: 130, startup: 0.09, active: 0.07, recover: 0.22, hitstop: 0.12, knockback: 320, shake: 9 },
    blockChip: 1,          // chip damage through a block

    // Match
    roundTime: 60,
    roundsToWin: 2,
    introTime: 1.5,        // "ROUND N" callout before FIGHT
    fightCallTime: 0.6,    // "FIGHT!" banner
    koFreeze: 1.1,         // long freeze on K.O. before the winner poses
    koBannerTime: 1.6,

    // Feel
    hurtFlashTime: 0.12,   // white flash on the fighter just hit
    dustOnLand: 6,         // dust puffs when feet land
    emberCount: 26,        // drifting embers over the stage
    shakeDecay: 26,        // shake magnitude lost per second

    // Colours
    p1: { main: '#ff5a2a', dark: '#b3270e', light: '#ffb347', trim: '#ffd166', skin: '#e8b48a', hair: '#2b1a12' },
    p2: { main: '#17b8a6', dark: '#0a6e63', light: '#7fe8d8', trim: '#d6fff6', skin: '#f0c49a', hair: '#14232e' }
  };
})();
