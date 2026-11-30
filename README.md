# Ember Clash

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/heraltmosses54-pixel/ember-clash/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/heraltmosses54-pixel/ember-clash/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A two-player fighting game on a night-market rooftop at dusk. **Raka**
(ember red-orange, headband and trailing ties) faces **Sari** (tide
teal-blue, long ponytail and waist sash) in a best-of-3 match: first to
two round wins takes the night. Both fighters are original characters
drawn as vector art with the canvas 2D API — tapered solid bodies,
real heads with hair and eyes, gloves and boots — over a two-layer
dusk skyline with string lights, hanging lanterns and drifting embers.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). Press **Enter** to start, **R** to fight again after a
match, **M** to mute.

| | Move | Jump | Block | Punch | Kick |
|---|---|---|---|---|---|
| **Player 1 — Raka** | A / D | W | S | F | G |
| **Player 2 — Sari** | Arrow keys | ↑ | ↓ | K | L |

- **Punch:** 15 damage, ~105px reach, fast. **Kick:** 20 damage,
  ~130px reach, slower recovery. Blocking absorbs a hit for 1 chip
  damage. Clean hits freeze the action briefly, knock the victim back,
  burst into sparks and pop a floating damage number; kicks shake the
  screen harder than punches.
- **Rounds:** 60 seconds each. Most health when the timer ends wins the
  round; a K.O. ends it at once with a long freeze, a big "K.O.!"
  banner and an ember burst, then the winner poses.
- **Sound:** synthesized WebAudio only — hit thumps, block ticks, jump
  whooshes, the K.O. boom and the round bell. No audio files.

## Screenshots

The four staged scenes in `screenshots/` are real renders of the
game's own code, frozen with `?shot=<name>&seed=<n>`: `clash` (P1 punch
lands), `kick` (P2 kick lands), `block` (punch into a block) and `ko`
(the final round's knockout).

## Entry

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into `MAKEFUN_OUTPUT_DIR` (or `./out`) and writes
`dossier.json` there with `buildDossier` from `vendor/makefun-game.ts`.
Two runs write byte-identical output.
