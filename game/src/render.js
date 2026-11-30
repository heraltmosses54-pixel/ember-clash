/* Ember Clash — render.js
 * Canvas drawing: the night-market rooftop stage, the two fighters as
 * distinct vector silhouettes (broad ember Raka, slim tide Sari), the HUD
 * with health bars and round pips, and every banner. No images anywhere. */
const Render = {
  draw: function drawScene(ctx, game) {
    ctx.save();
    const shake = Particles.shakeOffset();
    ctx.translate(shake.x, shake.y);
    Render.drawStage(ctx, game.time);
    const fighters = game.fighters;
    // The fighter further back (higher y) draws first.
    const ordered = fighters.slice().sort(function (a, b) { return a.y - b.y; });
    for (let i = 0; i < ordered.length; i++) Render.drawFighter(ctx, ordered[i], game.time);
    Particles.draw(ctx);
    ctx.restore();
    Render.drawHud(ctx, game);
    Render.drawBanner(ctx, game);
    if (game.phase === 'title') Render.drawTitle(ctx, game);
    if (game.phase === 'matchEnd') Render.drawMatchResult(ctx, game);
    if (game.phase === 'shot' && game.matchWinner) Render.drawMatchResult(ctx, game);
  },

  drawStage: function drawStage(ctx, time) {
    const W = CFG.canvasWidth;
    const H = CFG.canvasHeight;
    const sky = ctx.createLinearGradient(0, 0, 0, CFG.groundY);
    sky.addColorStop(0, CFG.colors.skyTop);
    sky.addColorStop(0.55, CFG.colors.skyMid);
    sky.addColorStop(1, CFG.colors.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, CFG.groundY + 4);

    // Low sun sinking behind the skyline.
    const sun = ctx.createRadialGradient(880, 470, 8, 880, 470, 190);
    sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
    sun.addColorStop(0.35, 'rgba(255, 150, 80, 0.55)');
    sun.addColorStop(1, 'rgba(255, 150, 80, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(640, 240, 480, 360);

    // Distant skyline, muted so it never fights the sprites.
    ctx.fillStyle = '#2c2350';
    const skyline = [
      [0, 430, 90, 170], [80, 380, 70, 220], [150, 450, 110, 150],
      [260, 400, 60, 200], [320, 460, 120, 140], [990, 410, 80, 190],
      [1070, 450, 90, 150], [1160, 390, 120, 210]
    ];
    for (let i = 0; i < skyline.length; i++) {
      const b = skyline[i];
      ctx.fillRect(b[0], b[1], b[2], b[3]);
    }
    // A few lit windows in the skyline.
    ctx.fillStyle = 'rgba(255, 205, 110, 0.75)';
    const windows = [
      [95, 410, 10, 12], [168, 470, 10, 12], [335, 430, 10, 12],
      [1010, 440, 10, 12], [1185, 420, 10, 12], [280, 430, 10, 12]
    ];
    for (let i = 0; i < windows.length; i++) {
      const w = windows[i];
      ctx.fillRect(w[0], w[1], w[2], w[3]);
    }

    // Festival string lights across the top.
    ctx.strokeStyle = 'rgba(20, 14, 34, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 60);
    ctx.quadraticCurveTo(W / 2, 150, W, 60);
    ctx.stroke();
    const bulbColors = ['#ffd23e', '#ff8a5c', '#7fe7e0', '#ff5a7a'];
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      const bx = t * W;
      const by = 60 + Math.sin(t * Math.PI) * 78;
      const glow = 0.75 + 0.25 * Math.sin(time * 2 + i * 1.7);
      ctx.globalAlpha = glow;
      ctx.fillStyle = bulbColors[i % bulbColors.length];
      ctx.beginPath();
      ctx.arc(bx, by + 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Rooftop floor and parapet.
    ctx.fillStyle = CFG.colors.roof;
    ctx.fillRect(0, CFG.groundY, W, H - CFG.groundY);
    ctx.fillStyle = CFG.colors.roofEdge;
    ctx.fillRect(0, CFG.groundY, W, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let x = 40; x < W; x += 90) ctx.fillRect(x, CFG.groundY + 34, 52, 4);

    // Market stalls at the edges, kept dark and out of the way.
    Render.drawStall(ctx, 28, CFG.groundY - 96, '#5a3a52', '#d95f43');
    Render.drawStall(ctx, W - 168, CFG.groundY - 96, '#3a4a5a', '#17b8b8');

    // Paper lanterns hanging by the stalls.
    Render.drawLantern(ctx, 210, 470, '#ff7a4d', time);
    Render.drawLantern(ctx, W - 210, 470, '#ff5a7a', time + 2);
  },

  drawStall: function drawStall(ctx, x, y, body, awning) {
    ctx.fillStyle = body;
    ctx.fillRect(x, y + 34, 140, 62);
    ctx.fillStyle = awning;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 36);
    ctx.lineTo(x + 148, y + 36);
    ctx.lineTo(x + 132, y);
    ctx.lineTo(x + 8, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 140, 0.85)';
    ctx.fillRect(x + 18, y + 52, 34, 22);
    ctx.fillRect(x + 88, y + 52, 34, 22);
  },

  drawLantern: function drawLantern(ctx, x, y, color, time) {
    const sway = Math.sin(time * 1.2) * 4;
    ctx.strokeStyle = 'rgba(20, 14, 34, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 42);
    ctx.lineTo(x + sway, y - 10);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x + sway, y + 8, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 180, 0.9)';
    ctx.fillRect(x + sway - 2, y - 4, 4, 24);
  },

  drawFighter: function drawFighter(ctx, f, time) {
    const def = f.def;
    const bob = f.state === 'idle' ? Math.sin(time * 3 + (f.playerKey === 'p1' ? 0 : 2)) * 2 : 0;
    const lean = f.state === 'hurt' ? -0.22 * f.facing : (f.state === 'walk' ? 0.08 * f.facing : 0);
    ctx.save();
    ctx.translate(f.x, f.y + bob);
    ctx.rotate(lean);

    // Ground shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.state === 'down') {
      Render.drawDownFighter(ctx, f);
      ctx.restore();
      return;
    }

    ctx.scale(f.facing, 1);
    const main = def.main;
    const dark = def.dark;
    const trim = def.trim;
    const broad = def.build === 'broad';
    const hipY = -78;
    const shoulderY = -138;

    // Legs.
    ctx.strokeStyle = dark;
    ctx.lineCap = 'round';
    if (f.state === 'kick') {
      // Long leg sweep: the move that reads at full range.
      ctx.lineWidth = broad ? 15 : 12;
      ctx.beginPath();
      ctx.moveTo(-6, hipY);
      ctx.lineTo(-30, -6);
      ctx.stroke();
      ctx.strokeStyle = main;
      ctx.lineWidth = broad ? 15 : 12;
      ctx.beginPath();
      ctx.moveTo(4, hipY);
      ctx.lineTo(96, -52);
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(100, -52, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.state === 'jump') {
      ctx.lineWidth = broad ? 14 : 11;
      ctx.beginPath();
      ctx.moveTo(-4, hipY);
      ctx.lineTo(-26, -18);
      ctx.moveTo(6, hipY);
      ctx.lineTo(24, -30);
      ctx.stroke();
    } else if (f.state === 'walk') {
      const swing = Math.sin(f.walkCycle) * 16;
      ctx.lineWidth = broad ? 14 : 11;
      ctx.beginPath();
      ctx.moveTo(-4, hipY);
      ctx.lineTo(-12 + swing, -4);
      ctx.moveTo(6, hipY);
      ctx.lineTo(12 - swing, -4);
      ctx.stroke();
    } else {
      ctx.lineWidth = broad ? 14 : 11;
      ctx.beginPath();
      ctx.moveTo(-6, hipY);
      ctx.lineTo(-16, -4);
      ctx.moveTo(6, hipY);
      ctx.lineTo(16, -4);
      ctx.stroke();
    }

    // Torso.
    ctx.fillStyle = main;
    const torsoW = broad ? 62 : 44;
    ctx.beginPath();
    ctx.moveTo(-torsoW / 2, hipY);
    ctx.lineTo(-torsoW / 2 - 4, shoulderY);
    ctx.lineTo(torsoW / 2 + 4, shoulderY);
    ctx.lineTo(torsoW / 2, hipY);
    ctx.closePath();
    ctx.fill();
    // Belt / sash band.
    ctx.fillStyle = trim;
    ctx.fillRect(-torsoW / 2, hipY - 12, torsoW, 8);
    if (def.motif === 'flame') {
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(0, shoulderY + 34);
      ctx.quadraticCurveTo(-12, shoulderY + 18, -4, shoulderY + 6);
      ctx.quadraticCurveTo(0, shoulderY + 14, 4, shoulderY + 6);
      ctx.quadraticCurveTo(12, shoulderY + 18, 0, shoulderY + 34);
      ctx.fill();
    }

    // Arms.
    ctx.strokeStyle = main;
    ctx.lineCap = 'round';
    if (f.state === 'punch') {
      const ext = attackPhase(f) === 'active' ? 74 : (attackPhase(f) === 'startup' ? 26 : 44);
      ctx.lineWidth = broad ? 13 : 10;
      ctx.beginPath();
      ctx.moveTo(6, shoulderY + 12);
      ctx.lineTo(6 + ext, shoulderY + 2);
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(6 + ext + 6, shoulderY + 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = broad ? 12 : 9;
      ctx.beginPath();
      ctx.moveTo(-6, shoulderY + 12);
      ctx.lineTo(-16, shoulderY + 34);
      ctx.stroke();
    } else if (f.state === 'block') {
      // Clear guard pose: both forearms crossed in front of the face.
      ctx.lineWidth = broad ? 13 : 10;
      ctx.beginPath();
      ctx.moveTo(8, shoulderY + 10);
      ctx.lineTo(30, shoulderY - 26);
      ctx.moveTo(-4, shoulderY + 14);
      ctx.lineTo(22, shoulderY - 8);
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(28, shoulderY - 28);
      ctx.lineTo(34, shoulderY + 2);
      ctx.stroke();
    } else if (f.state === 'win') {
      ctx.lineWidth = broad ? 13 : 10;
      ctx.beginPath();
      ctx.moveTo(10, shoulderY + 10);
      ctx.lineTo(34, shoulderY - 52);
      ctx.moveTo(-8, shoulderY + 10);
      ctx.lineTo(-26, shoulderY + 30);
      ctx.stroke();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.arc(36, shoulderY - 56, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.state === 'hurt') {
      ctx.lineWidth = broad ? 12 : 9;
      ctx.beginPath();
      ctx.moveTo(8, shoulderY + 10);
      ctx.lineTo(30, shoulderY + 2);
      ctx.moveTo(-6, shoulderY + 10);
      ctx.lineTo(-28, shoulderY - 6);
      ctx.stroke();
    } else {
      const swing = f.state === 'walk' ? Math.sin(f.walkCycle) * 7 : Math.sin(time * 3) * 2;
      ctx.lineWidth = broad ? 12 : 9;
      ctx.beginPath();
      ctx.moveTo(8, shoulderY + 10);
      ctx.lineTo(18 + swing, shoulderY + 38);
      ctx.moveTo(-8, shoulderY + 10);
      ctx.lineTo(-18 - swing, shoulderY + 38);
      ctx.stroke();
    }

    // Head.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(2, shoulderY - 16, 15, 0, Math.PI * 2);
    ctx.fill();
    if (def.motif === 'flame') {
      // Headband with flowing tails.
      ctx.fillStyle = trim;
      ctx.fillRect(-13, shoulderY - 30, 32, 7);
      const wave = Math.sin(time * 4) * 5;
      ctx.beginPath();
      ctx.moveTo(-12, shoulderY - 26);
      ctx.quadraticCurveTo(-34, shoulderY - 18 + wave, -46, shoulderY - 4 + wave);
      ctx.quadraticCurveTo(-30, shoulderY - 8, -14, shoulderY - 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2b1c12';
      ctx.beginPath();
      ctx.arc(2, shoulderY - 24, 15, Math.PI, Math.PI * 2);
      ctx.fill();
    } else {
      // Hair bun and flowing sash.
      ctx.fillStyle = '#1d2b33';
      ctx.beginPath();
      ctx.arc(0, shoulderY - 26, 14, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-10, shoulderY - 34, 7, 0, Math.PI * 2);
      ctx.fill();
      const wave = Math.sin(time * 3 + 1) * 6;
      ctx.strokeStyle = trim;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-14, hipY - 6);
      ctx.quadraticCurveTo(-44, hipY - 30 + wave, -58, hipY - 58 + wave);
      ctx.stroke();
    }

    // Damage flash.
    if (f.flash > 0) {
      ctx.globalAlpha = Math.min(0.45, f.flash * 2);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, -80, 34, 70, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },

  drawDownFighter: function drawDownFighter(ctx, f) {
    const def = f.def;
    ctx.fillStyle = def.dark;
    ctx.fillRect(-58, -16, 116, 20);
    ctx.fillStyle = def.main;
    ctx.fillRect(-58, -26, 70, 22);
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(66, -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-58, -30);
    ctx.lineTo(-30, -44);
    ctx.stroke();
  },

  drawHud: function drawHud(ctx, game) {
    const a = game.fighters[0];
    const b = game.fighters[1];
    Render.drawHealthBar(ctx, 40, 26, 460, 26, a, false);
    Render.drawHealthBar(ctx, 780, 26, 460, 26, b, true);
    // Timer.
    ctx.fillStyle = CFG.colors.hudBar;
    ctx.strokeStyle = CFG.colors.hudFrame;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 46, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, Math.ceil(game.timer))), 640, 48);
    // Controls hint along the bottom.
    ctx.font = '15px Arial, sans-serif';
    ctx.fillStyle = 'rgba(245, 233, 208, 0.85)';
    ctx.fillText(
      'P1  A/D move · W jump · S block · F punch · G kick        P2  ←/→ move · ↑ jump · ↓ block · K punch · L kick        M mute · R restart',
      640, 700
    );
  },

  drawHealthBar: function drawHealthBar(ctx, x, y, w, h, fighter, mirrored) {
    const def = fighter.def;
    ctx.textAlign = mirrored ? 'right' : 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      fighter.name + '   ·   P' + (fighter.playerKey === 'p1' ? '1' : '2'),
      mirrored ? x + w : x, y - 6
    );
    ctx.fillStyle = CFG.colors.hudBar;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = CFG.colors.hudFrame;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // Lagging white damage trail, then the live bar on top.
    const trailW = (fighter.displayHealth / 100) * w;
    const liveW = (fighter.health / 100) * w;
    ctx.fillStyle = '#ffffff';
    if (mirrored) ctx.fillRect(x + w - trailW, y, trailW, h);
    else ctx.fillRect(x, y, trailW, h);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    if (mirrored) {
      grad.addColorStop(0, def.dark);
      grad.addColorStop(1, def.main);
    } else {
      grad.addColorStop(0, def.main);
      grad.addColorStop(1, def.dark);
    }
    ctx.fillStyle = grad;
    if (mirrored) ctx.fillRect(x + w - liveW, y, liveW, h);
    else ctx.fillRect(x, y, liveW, h);
    // Round-win pips under the bar.
    for (let i = 0; i < CFG.roundsToWin; i++) {
      const px = mirrored ? x + w - 14 - i * 26 : x + 14 + i * 26;
      ctx.beginPath();
      ctx.arc(px, y + h + 16, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < fighter.roundsWon ? '#ffd23e' : 'rgba(245, 233, 208, 0.25)';
      ctx.fill();
      ctx.strokeStyle = CFG.colors.hudFrame;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  },

  drawBanner: function drawBanner(ctx, game) {
    if (!game.banner) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let size = 64;
    let color = '#ffffff';
    if (game.bannerKind === 'ko') { size = 120; color = '#ffd23e'; }
    if (game.bannerKind === 'match') { size = 92; color = '#ffd23e'; }
    if (game.bannerKind === 'time') { size = 100; color = '#ffffff'; }
    if (game.bannerKind === 'round') size = 84;
    ctx.font = 'bold ' + size + 'px Arial, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(20, 10, 30, 0.9)';
    ctx.strokeText(game.banner, 640, 300);
    ctx.fillStyle = color;
    ctx.fillText(game.banner, 640, 300);
    if (game.bannerKind === 'fight') {
      ctx.font = 'bold 88px Arial, sans-serif';
      ctx.lineWidth = 10;
      ctx.strokeText(game.banner, 640, 300);
      ctx.fillStyle = '#ff8a5c';
      ctx.fillText(game.banner, 640, 300);
    }
    ctx.restore();
  },

  drawTitle: function drawTitle(ctx, game) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 8, 26, 0.72)';
    ctx.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const grad = ctx.createLinearGradient(340, 0, 940, 0);
    grad.addColorStop(0, '#ff5a26');
    grad.addColorStop(0.5, '#ffc46b');
    grad.addColorStop(1, '#17b8b8');
    ctx.font = 'bold 96px Arial, sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(20, 10, 30, 0.95)';
    ctx.strokeText('EMBER CLASH', 640, 170);
    ctx.fillStyle = grad;
    ctx.fillText('EMBER CLASH', 640, 170);
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('A two-player rooftop duel — Raka vs Sari', 640, 240);
    ctx.font = '20px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Best of 3 rounds · 60 seconds · first to 2 round wins', 640, 282);
    // Controls panel.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(300, 320, 680, 170);
    ctx.strokeStyle = CFG.colors.hudFrame;
    ctx.lineWidth = 2;
    ctx.strokeRect(300, 320, 680, 170);
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillStyle = '#ffc46b';
    ctx.fillText('PLAYER 1 — RAKA', 470, 352);
    ctx.fillStyle = '#a5f2e4';
    ctx.fillText('PLAYER 2 — SARI', 810, 352);
    ctx.font = '19px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    const p1 = ['A / D — walk', 'W — jump', 'S — block', 'F — punch', 'G — kick'];
    const p2 = ['← / → — walk', '↑ — jump', '↓ — block', 'K — punch', 'L — kick'];
    for (let i = 0; i < p1.length; i++) {
      ctx.fillText(p1[i], 470, 384 + i * 22);
      ctx.fillText(p2[i], 810, 384 + i * 22);
    }
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillStyle = '#ffd23e';
    const pulse = 0.7 + 0.3 * Math.sin(game.time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 540);
    ctx.globalAlpha = 1;
    ctx.font = '16px Arial, sans-serif';
    ctx.fillStyle = 'rgba(245, 233, 208, 0.8)';
    ctx.fillText('M mute · R restart a finished match', 640, 580);
    ctx.restore();
  },

  drawMatchResult: function drawMatchResult(ctx, game) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(20, 10, 30, 0.9)';
    const line = game.matchWinner.name + ' takes the rooftop — press R to fight again';
    ctx.strokeText(line, 640, 420);
    ctx.fillText(line, 640, 420);
    ctx.restore();
  }
};
