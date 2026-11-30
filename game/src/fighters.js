// Ember Clash — fighter definitions, poses and vector body drawing.
// Raka (ember red-orange) and Sari (tide teal-blue) are original characters
// drawn entirely with canvas 2D filled shapes: tapered limbs, real heads
// with hair and eyes, gloves, boots and distinct silhouettes.
(function () {
  'use strict';
  var CFG = window.EMBER_CONFIG;

  // Tapered limb: a filled quad from (ax,ay) width wa to (bx,by) width wb,
  // with round caps so joints read as solid volume, never line strokes.
  function taper(ctx, ax, ay, bx, by, wa, wb, color) {
    var dx = bx - ax, dy = by - ay;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(ax + nx * wa / 2, ay + ny * wa / 2);
    ctx.lineTo(bx + nx * wb / 2, by + ny * wb / 2);
    ctx.lineTo(bx - nx * wb / 2, by - ny * wb / 2);
    ctx.lineTo(ax - nx * wa / 2, ay - ny * wa / 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(ax, ay, wa / 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by, wb / 2, 0, Math.PI * 2); ctx.fill();
  }

  function circle(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  function roundedRect(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  // Joint layout for one pose. Local space: feet at (0,0), up is -y,
  // facing +x. Returns hips, head, shoulders, knees, feet, elbows, hands.
  function poseJoints(f, time) {
    var slim = f.kind === 'sari';
    var bob = Math.sin(time * 3.2 + f.bobPhase) * 2.2;
    var j = {
      hip: { x: 0, y: -88 + bob * 0.4 },
      head: { x: 3, y: -176 + bob },
      shoulderF: { x: 11, y: -140 + bob },
      shoulderB: { x: -11, y: -140 + bob },
      kneeF: { x: 12, y: -46 }, kneeB: { x: -10, y: -46 },
      footF: { x: 16, y: 0 }, footB: { x: -16, y: 0 },
      elbowF: { x: 18, y: -118 + bob }, elbowB: { x: -10, y: -114 + bob },
      handF: { x: 26, y: -128 + bob }, handB: { x: 0, y: -118 + bob },
      lean: 0
    };
    var p = f.pose;
    if (p === 'walk') {
      var s = Math.sin(f.walkPhase) * 22;
      var s2 = Math.sin(f.walkPhase + Math.PI) * 22;
      j.footF.x = s; j.footB.x = s2;
      j.kneeF.x = s * 0.5 + 6; j.kneeB.x = s2 * 0.5 - 4;
      j.footF.y = -Math.max(0, Math.cos(f.walkPhase)) * 7;
      j.footB.y = -Math.max(0, Math.cos(f.walkPhase + Math.PI)) * 7;
      j.handF.x = 24 - s * 0.25; j.handB.x = -2 - s2 * 0.25;
      j.head.y -= 2;
    } else if (p === 'jump') {
      j.kneeF = { x: 20, y: -52 }; j.kneeB = { x: -14, y: -58 };
      j.footF = { x: 26, y: -26 }; j.footB = { x: -22, y: -34 };
      j.handF = { x: 30, y: -132 }; j.handB = { x: -6, y: -124 };
      j.head.y -= 3;
    } else if (p === 'punch') {
      // Front arm fully extended, glove forward; torso drives into it.
      j.lean = 10;
      j.head.x += 8; j.shoulderF.x += 8;
      j.handF = { x: 82, y: -140 + bob };
      j.elbowF = { x: 48, y: -140 + bob };
      j.handB = { x: 6, y: -122 + bob };
      j.footF.x = 26; j.footB.x = -22;
      j.kneeF.x = 18;
    } else if (p === 'kick') {
      // Front leg fully extended, foot forward; body leans back to balance.
      j.lean = -12;
      j.head.x -= 6; j.shoulderF.x -= 4;
      j.footF = { x: 92, y: -98 }; j.kneeF = { x: 48, y: -112 };
      j.footB = { x: -18, y: 0 }; j.kneeB = { x: -12, y: -46 };
      j.handF = { x: -6, y: -136 }; j.elbowF = { x: 2, y: -124 };
      j.handB = { x: -20, y: -128 }; j.elbowB = { x: -14, y: -116 };
    } else if (p === 'block') {
      // Both forearms crossed in front of the chest and face.
      j.handF = { x: 30, y: -134 + bob }; j.elbowF = { x: 14, y: -118 + bob };
      j.handB = { x: 26, y: -116 + bob }; j.elbowB = { x: 6, y: -128 + bob };
      j.head.x -= 2; j.footF.x = 20; j.footB.x = -20;
    } else if (p === 'hurt') {
      // Flinch: leaning away, arms thrown up.
      j.lean = -14;
      j.head.x -= 8; j.head.y -= 4;
      j.handF = { x: 30, y: -156 }; j.elbowF = { x: 20, y: -136 };
      j.handB = { x: -14, y: -150 }; j.elbowB = { x: -12, y: -130 };
      j.footF.x = 22; j.footB.x = -10;
    } else if (p === 'win') {
      // Winner's pose: front fist raised high, chest out.
      j.lean = 6;
      j.handF = { x: 26, y: -196 + bob }; j.elbowF = { x: 22, y: -158 + bob };
      j.handB = { x: 2, y: -118 + bob };
      j.head.y -= 3;
    }
    if (slim) { // Sari stands a touch slimmer: narrower shoulders, lighter step
      j.shoulderF.x *= 0.85; j.shoulderB.x *= 0.85;
      j.handF.y += 2; j.handB.y += 2;
    }
    return j;
  }

  function drawHead(ctx, f, j, C) {
    var hx = j.head.x, hy = j.head.y;
    if (f.kind === 'raka') {
      // Spiky dark hair swept back, yellow headband, two trailing ties.
      ctx.fillStyle = C.hair;
      ctx.beginPath();
      ctx.moveTo(hx - 15, hy - 6);
      ctx.lineTo(hx - 18, hy - 20); ctx.lineTo(hx - 8, hy - 16);
      ctx.lineTo(hx - 4, hy - 26); ctx.lineTo(hx + 4, hy - 18);
      ctx.lineTo(hx + 12, hy - 24); ctx.lineTo(hx + 14, hy - 14);
      ctx.lineTo(hx + 16, hy - 4); ctx.lineTo(hx + 8, hy - 8);
      ctx.closePath(); ctx.fill();
      // Headband ties fluttering behind.
      var wave = Math.sin(f.bobPhase * 2 + 1) * 3;
      ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx - 12, hy - 12);
      ctx.quadraticCurveTo(hx - 26, hy - 8 + wave, hx - 34, hy - 2 + wave * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 12, hy - 10);
      ctx.quadraticCurveTo(hx - 24, hy - 2 + wave, hx - 30, hy + 6 + wave); ctx.stroke();
    } else {
      // Sari: long ponytail streaming behind, hair tied high.
      var sway = Math.sin(f.bobPhase * 2) * 4;
      ctx.fillStyle = C.hair;
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy - 18);
      ctx.quadraticCurveTo(hx - 30, hy - 6 + sway, hx - 44, hy + 26 + sway * 2);
      ctx.quadraticCurveTo(hx - 30, hy + 30 + sway, hx - 22, hy + 6);
      ctx.quadraticCurveTo(hx - 16, hy - 6, hx - 4, hy - 18);
      ctx.closePath(); ctx.fill();
      circle(ctx, hx - 2, hy - 16, 5, C.trim); // hair tie
    }
    // Face: skin circle, eye, brow, small mouth — reads at small size.
    circle(ctx, hx, hy, 16, C.skin);
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.arc(hx, hy - 4, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    circle(ctx, hx + 7, hy - 2, 2.6, '#ffffff');
    circle(ctx, hx + 8, hy - 2, 1.4, '#1c1c22');
    ctx.strokeStyle = C.hair; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + 3, hy - 8); ctx.lineTo(hx + 11, hy - 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 6, hy + 7); ctx.lineTo(hx + 11, hy + 7); ctx.stroke();
    // Headband across the forehead (Raka) / slim circlet (Sari).
    if (f.kind === 'raka') {
      ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hx - 14, hy - 10); ctx.lineTo(hx + 14, hy - 11); ctx.stroke();
    } else {
      ctx.strokeStyle = C.trim; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx - 13, hy - 9); ctx.lineTo(hx + 13, hy - 10); ctx.stroke();
    }
  }

  function drawBody(ctx, f, j, C) {
    var slim = f.kind === 'sari';
    var shoulderW = slim ? 15 : 19;
    var hipW = slim ? 13 : 16;
    // Back leg (darker), then back arm, torso, front leg, front arm.
    taper(ctx, j.hip.x - 4, j.hip.y, j.kneeB.x, j.kneeB.y, hipW, 11, C.dark);
    taper(ctx, j.kneeB.x, j.kneeB.y, j.footB.x, j.footB.y, 11, 9, C.dark);
    taper(ctx, j.shoulderB.x, j.shoulderB.y, j.elbowB.x, j.elbowB.y, 13, 10, C.dark);
    taper(ctx, j.elbowB.x, j.elbowB.y, j.handB.x, j.handB.y, 10, 8, C.dark);
    // Torso: tapered solid shape, shoulders to hips, with a darker
    // underside shade and a bright trim highlight along the chest.
    ctx.fillStyle = C.main;
    ctx.beginPath();
    ctx.moveTo(j.shoulderB.x, j.shoulderB.y - 4);
    ctx.lineTo(j.shoulderF.x, j.shoulderF.y - 4);
    ctx.lineTo(j.hip.x + hipW, j.hip.y + 4);
    ctx.lineTo(j.hip.x - hipW, j.hip.y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.dark;
    ctx.beginPath();
    ctx.moveTo(j.shoulderB.x + 2, j.shoulderB.y + 2);
    ctx.lineTo(j.hip.x - hipW + 2, j.hip.y + 4);
    ctx.lineTo(j.hip.x - hipW, j.hip.y + 4);
    ctx.lineTo(j.shoulderB.x - 2, j.shoulderB.y + 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.trim; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(j.shoulderF.x - 2, j.shoulderF.y - 2);
    ctx.lineTo(j.hip.x + hipW - 3, j.hip.y + 2);
    ctx.stroke();
    // Belt / sash at the waist: Raka a dark belt, Sari a trim sash with knot.
    ctx.strokeStyle = f.kind === 'raka' ? '#3a1c10' : C.trim;
    ctx.lineWidth = f.kind === 'raka' ? 7 : 8;
    ctx.beginPath();
    ctx.moveTo(j.hip.x - hipW, j.hip.y - 2);
    ctx.lineTo(j.hip.x + hipW, j.hip.y - 2);
    ctx.stroke();
    if (f.kind === 'sari') {
      circle(ctx, j.hip.x - hipW - 2, j.hip.y - 2, 4, C.trim);
      ctx.strokeStyle = C.trim; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(j.hip.x - hipW - 2, j.hip.y + 1);
      ctx.lineTo(j.hip.x - hipW - 8, j.hip.y + 14); ctx.stroke();
    }
    // Front leg with boot, front arm with glove.
    taper(ctx, j.hip.x + 3, j.hip.y, j.kneeF.x, j.kneeF.y, hipW + 1, 12, C.main);
    taper(ctx, j.kneeF.x, j.kneeF.y, j.footF.x, j.footF.y, 12, 10, C.main);
    taper(ctx, j.shoulderF.x, j.shoulderF.y, j.elbowF.x, j.elbowF.y, 14, 11, C.main);
    taper(ctx, j.elbowF.x, j.elbowF.y, j.handF.x, j.handF.y, 11, 9, C.main);
    // Boots: dark, chunky, pointing forward.
    roundedRect(ctx, j.footF.x - 6, j.footF.y - 9, 26, 10, 4, '#241a14');
    roundedRect(ctx, j.footB.x - 6, j.footB.y - 9, 24, 10, 4, '#241a14');
    // Gloves: big round fists with a trim cuff.
    circle(ctx, j.handF.x, j.handF.y, 12, C.light);
    ctx.strokeStyle = C.trim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(j.handF.x, j.handF.y, 12, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, j.handB.x, j.handB.y, 11, C.light);
    ctx.strokeStyle = C.trim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(j.handB.x, j.handB.y, 11, 0, Math.PI * 2); ctx.stroke();
  }

  // K.O. fall: the fighter lies flat on the ground, arms slack.
  function drawKO(ctx, f, C) {
    var dir = f.facing;
    ctx.save();
    ctx.translate(0, -6);
    ctx.scale(dir, 1);
    // Legs stretched out, torso flat, head tipped back.
    taper(ctx, -58, -8, -10, -10, 15, 12, C.dark);
    taper(ctx, -56, -14, -8, -14, 14, 11, C.main);
    ctx.fillStyle = C.main;
    ctx.beginPath();
    ctx.moveTo(-12, -22); ctx.lineTo(38, -22); ctx.lineTo(44, -6); ctx.lineTo(-8, -4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.dark;
    ctx.fillRect(-10, -8, 50, 5);
    circle(ctx, 52, -14, 15, C.skin);
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.arc(52, -18, 15, Math.PI, Math.PI * 2); ctx.fill();
    if (f.kind === 'raka') {
      ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(38, -20); ctx.lineTo(64, -22); ctx.stroke();
    } else {
      ctx.fillStyle = C.hair;
      ctx.beginPath();
      ctx.moveTo(40, -16); ctx.quadraticCurveTo(18, -8, 8, 6);
      ctx.quadraticCurveTo(26, 4, 40, -8); ctx.closePath(); ctx.fill();
    }
    taper(ctx, 30, -18, 52, -30, 11, 8, C.main);
    circle(ctx, 54, -32, 10, C.light);
    roundedRect(ctx, -66, -14, 22, 9, 4, '#241a14');
    roundedRect(ctx, -62, -20, 22, 9, 4, '#241a14');
    ctx.restore();
  }

  function makeFighter(kind, x, facing) {
    var pal = kind === 'raka' ? CFG.p1 : CFG.p2;
    return {
      kind: kind, name: kind === 'raka' ? 'RAKA' : 'SARI',
      label: kind === 'raka' ? 'P1' : 'P2',
      palette: pal,
      x: x, y: CFG.groundY, vx: 0, vy: 0,
      facing: facing,
      hp: 100, wins: 0,
      pose: 'idle', poseT: 0,
      walkPhase: 0, bobPhase: Math.random() * 6,
      blocking: false, onGround: true,
      attack: null, attackHit: false,
      flash: 0, hurtT: 0, koT: 0
    };
  }

  // Draw one fighter. When flash > 0 the whole body renders white.
  function drawFighter(ctx, f, time) {
    var pal = f.palette;
    var C = f.flash > 0
      ? { main: '#ffffff', dark: '#ffffff', light: '#ffffff', trim: '#ffffff', skin: '#ffffff', hair: '#ffffff' }
      : pal;
    // Soft ground shadow.
    ctx.fillStyle = 'rgba(10,6,20,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, CFG.groundY + 8, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    if (f.pose === 'ko') { drawKO(ctx, f, C); ctx.restore(); return; }
    var j = poseJoints(f, time);
    if (j.lean) { ctx.rotate(j.lean * Math.PI / 180 * 0.4); }
    drawBody(ctx, f, j, C);
    drawHead(ctx, f, j, C);
    ctx.restore();
  }

  window.EMBER_FIGHTERS = { makeFighter: makeFighter, drawFighter: drawFighter };
})();
