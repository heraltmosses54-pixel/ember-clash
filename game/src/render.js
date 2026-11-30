// Ember Clash — stage, skyline, lights, HUD and banners.
(function () {
  'use strict';
  var CFG = window.EMBER_CONFIG;

  // Two skyline layers, built once from a seeded layout so every frame
  // (and every staged screenshot) draws the same city.
  function buildSkyline(seed, count, minH, maxH, wMin, wMax) {
    var rng = window.EMBER_PARTICLES.mulberry32(seed);
    var out = [];
    var x = -20;
    while (x < CFG.width + 40) {
      var w = wMin + rng() * (wMax - wMin);
      var h = minH + rng() * (maxH - minH);
      var windows = [];
      var rows = Math.floor(h / 26);
      var cols = Math.floor(w / 20);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          if (rng() < 0.42) windows.push({ dx: 6 + c * 20, dy: 10 + r * 26 });
        }
      }
      out.push({ x: x, w: w, h: h, windows: windows, antenna: rng() < 0.3 });
      x += w + 2 + rng() * 8;
    }
    return out;
  }

  var farSkyline = buildSkyline(101, 0, 90, 190, 60, 110);
  var nearSkyline = buildSkyline(202, 0, 150, 300, 70, 130);

  function drawSkylineLayer(ctx, layer, baseY, color, windowColor, windowAlpha) {
    ctx.fillStyle = color;
    for (var i = 0; i < layer.length; i++) {
      var b = layer[i];
      ctx.fillRect(b.x, baseY - b.h, b.w, b.h);
      if (b.antenna) {
        ctx.fillRect(b.x + b.w / 2 - 1, baseY - b.h - 22, 2, 22);
        ctx.fillStyle = '#ff5a4a';
        ctx.beginPath(); ctx.arc(b.x + b.w / 2, baseY - b.h - 24, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = color;
      }
    }
    ctx.fillStyle = windowColor;
    ctx.globalAlpha = windowAlpha;
    for (var j = 0; j < layer.length; j++) {
      var b2 = layer[j];
      for (var k = 0; k < b2.windows.length; k++) {
        var wn = b2.windows[k];
        ctx.fillRect(b2.x + wn.dx, baseY - b2.h + wn.dy, 8, 11);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawStage(ctx, time) {
    var W = CFG.width, H = CFG.height;
    // Dusk gradient sky: deep violet up top, ember orange at the horizon.
    var sky = ctx.createLinearGradient(0, 0, 0, CFG.groundY);
    sky.addColorStop(0, '#1b1035');
    sky.addColorStop(0.45, '#4b2358');
    sky.addColorStop(0.75, '#a34a3c');
    sky.addColorStop(1, '#e07b3f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, CFG.groundY + 2);
    // Low glowing sun sinking behind the rooftops.
    var sunX = 640, sunY = 470, sunR = 64;
    var glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 190);
    glow.addColorStop(0, 'rgba(255,214,140,0.95)');
    glow.addColorStop(0.35, 'rgba(255,150,70,0.55)');
    glow.addColorStop(1, 'rgba(255,120,50,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    ctx.fillStyle = '#ffe6a8';
    ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
    // Far, paler skyline, then the near skyline with glowing windows.
    drawSkylineLayer(ctx, farSkyline, CFG.groundY, '#5b3a63', '#ffd9a0', 0.35);
    drawSkylineLayer(ctx, nearSkyline, CFG.groundY, '#2c1830', '#ffc978', 0.9);
    // String lights sagging across the top of the frame.
    ctx.strokeStyle = 'rgba(20,10,25,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 96);
    ctx.quadraticCurveTo(320, 150, 640, 110);
    ctx.quadraticCurveTo(960, 150, 1280, 96);
    ctx.stroke();
    // Bulbs follow the same sagging curve as the wire above.
    for (var i = 0; i <= 24; i++) {
      var t = i / 24;
      var x = t * W;
      var y;
      if (t < 0.5) {
        var u = t * 2; // first span: (0,96) control (320,150) to (640,110)
        y = (1 - u) * (1 - u) * 96 + 2 * (1 - u) * u * 150 + u * u * 110;
      } else {
        var v = (t - 0.5) * 2; // second span: (640,110) control (960,150) to (1280,96)
        y = (1 - v) * (1 - v) * 110 + 2 * (1 - v) * v * 150 + v * v * 96;
      }
      var colors = ['#ffd166', '#ff7a5c', '#7fe8d8', '#ff9ecf'];
      ctx.fillStyle = colors[i % 4];
      ctx.beginPath(); ctx.arc(x, y + 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,140,0.25)';
      ctx.beginPath(); ctx.arc(x, y + 8, 10, 0, Math.PI * 2); ctx.fill();
    }
    // Hanging paper lanterns at the roof edges.
    drawLantern(ctx, 150, 150, '#ff6b4a', time);
    drawLantern(ctx, 1130, 150, '#ff8c42', time + 2);
    drawLantern(ctx, 60, 210, '#ffd166', time + 4);
    drawLantern(ctx, 1220, 210, '#ff6b4a', time + 1);
    // Rooftop floor: warm tiles fading into a dark foreground roof edge.
    var floor = ctx.createLinearGradient(0, CFG.groundY, 0, H);
    floor.addColorStop(0, '#6b3a2e');
    floor.addColorStop(0.35, '#4a2620');
    floor.addColorStop(1, '#1d1016');
    ctx.fillStyle = floor;
    ctx.fillRect(0, CFG.groundY, W, H - CFG.groundY);
    ctx.strokeStyle = 'rgba(255,180,120,0.16)';
    ctx.lineWidth = 1;
    for (var gx = 0; gx < W; gx += 64) {
      ctx.beginPath(); ctx.moveTo(gx, CFG.groundY); ctx.lineTo(gx - 18, H); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, CFG.groundY + 42); ctx.lineTo(W, CFG.groundY + 42); ctx.stroke();
    // Dark foreground roof edge along the very bottom.
    ctx.fillStyle = '#120a10';
    ctx.beginPath();
    ctx.moveTo(0, H); ctx.lineTo(0, H - 26);
    ctx.lineTo(220, H - 14); ctx.lineTo(520, H - 24);
    ctx.lineTo(860, H - 12); ctx.lineTo(1280, H - 22); ctx.lineTo(1280, H);
    ctx.closePath(); ctx.fill();
  }

  function drawLantern(ctx, x, y, color, time) {
    var sway = Math.sin(time * 0.9 + x) * 4;
    ctx.strokeStyle = 'rgba(20,10,25,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + sway, y - 8); ctx.stroke();
    var glow = ctx.createRadialGradient(x + sway, y + 8, 2, x + sway, y + 8, 34);
    glow.addColorStop(0, 'rgba(255,190,90,0.5)');
    glow.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + sway - 36, y - 28, 72, 72);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x + sway, y + 8, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(x + sway - 4, y + 2, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + sway - 6, y - 12, 12, 4);
    ctx.fillRect(x + sway - 6, y + 22, 12, 4);
  }

  // Health bar with a white trailing edge that drains after the red.
  function drawHealthBar(ctx, x, y, w, hp, shownHp, alignRight) {
    ctx.fillStyle = 'rgba(8,4,12,0.72)';
    ctx.fillRect(x - 3, y - 3, w + 6, 22);
    ctx.fillStyle = '#3a1020';
    ctx.fillRect(x, y, w, 16);
    var shownW = w * Math.max(0, shownHp) / 100;
    var hpW = w * Math.max(0, hp) / 100;
    ctx.fillStyle = '#ffffff';
    if (alignRight) ctx.fillRect(x + w - shownW, y, shownW, 16);
    else ctx.fillRect(x, y, shownW, 16);
    var grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ffcf3f'); grad.addColorStop(0.55, '#ff7a2a'); grad.addColorStop(1, '#e5382e');
    ctx.fillStyle = grad;
    if (alignRight) ctx.fillRect(x + w - hpW, y, hpW, 16);
    else ctx.fillRect(x, y, hpW, 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, 17);
  }

  function drawPips(ctx, cx, y, wins, color) {
    for (var i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.arc(cx + (i - 0.5) * 26, y, 8, 0, Math.PI * 2);
      if (i < wins) { ctx.fillStyle = color; ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
  }

  function drawHUD(ctx, game) {
    var W = CFG.width;
    ctx.textBaseline = 'alphabetic';
    // Names + P1/P2 labels.
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('P1  RAKA', 48, 44);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7fe8d8';
    ctx.fillText('SARI  P2', W - 48, 44);
    // Health bars.
    drawHealthBar(ctx, 48, 56, 470, game.p1.hp, game.shownHp1, false);
    drawHealthBar(ctx, W - 48 - 470, 56, 470, game.p2.hp, game.shownHp2, true);
    // Round pips under each bar.
    drawPips(ctx, 110, 96, game.p1.wins, '#ffb347');
    drawPips(ctx, W - 110, 96, game.p2.wins, '#7fe8d8');
    // Big round timer in a circle.
    ctx.fillStyle = 'rgba(8,4,12,0.78)';
    ctx.beginPath(); ctx.arc(W / 2, 62, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(game.timer))), W / 2, 73);
    // Controls footer.
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick      P2: Arrows move · K punch · L kick      Enter start · R rematch · M mute', W / 2, 706);
  }

  function banner(ctx, text, sub, color) {
    ctx.textAlign = 'center';
    ctx.font = '900 84px system-ui, sans-serif';
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(20,8,4,0.85)';
    ctx.strokeText(text, CFG.width / 2, 300);
    ctx.fillStyle = color;
    ctx.fillText(text, CFG.width / 2, 300);
    if (sub) {
      ctx.font = '700 30px system-ui, sans-serif';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,8,4,0.85)';
      ctx.strokeText(sub, CFG.width / 2, 348);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(sub, CFG.width / 2, 348);
    }
  }

  function drawBanners(ctx, game) {
    if (game.phase === 'intro') {
      banner(ctx, 'ROUND ' + game.round, game.round === 1 ? 'RAKA  vs  SARI' : '', '#ffd166');
    } else if (game.phase === 'fightcall') {
      banner(ctx, 'FIGHT!', '', '#ff5a2a');
    } else if (game.phase === 'ko') {
      if (game.roundWinner === 'draw') {
        banner(ctx, 'DRAW', 'press R to fight again', '#ffffff');
      } else {
        banner(ctx, 'K.O.!', (game.roundWinner === 'p1' ? 'RAKA' : 'SARI') + ' takes the round', '#ff5a2a');
        if (game.matchOver) {
          ctx.textAlign = 'center';
          ctx.font = '700 30px system-ui, sans-serif';
          ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,8,4,0.85)';
          ctx.strokeText('press R to fight again', CFG.width / 2, 400);
          ctx.fillStyle = '#ffffff';
          ctx.fillText('press R to fight again', CFG.width / 2, 400);
        }
      }
    } else if (game.phase === 'title') {
      ctx.textAlign = 'center';
      ctx.font = '900 96px system-ui, sans-serif';
      ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(20,8,4,0.9)';
      ctx.strokeText('EMBER CLASH', CFG.width / 2, 250);
      var grad = ctx.createLinearGradient(0, 170, 0, 260);
      grad.addColorStop(0, '#ffd166'); grad.addColorStop(0.5, '#ff7a2a'); grad.addColorStop(1, '#ff4a2a');
      ctx.fillStyle = grad;
      ctx.fillText('EMBER CLASH', CFG.width / 2, 250);
      ctx.font = '700 28px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,8,4,0.85)';
      ctx.strokeText('RAKA  vs  SARI  —  a two-player rooftop fight', CFG.width / 2, 306);
      ctx.fillText('RAKA  vs  SARI  —  a two-player rooftop fight', CFG.width / 2, 306);
      ctx.font = '700 24px system-ui, sans-serif';
      ctx.fillStyle = '#ffd166';
      ctx.fillText('Press ENTER to start', CFG.width / 2, 360);
    }
  }

  window.EMBER_RENDER = {
    drawStage: drawStage, drawHUD: drawHUD, drawBanners: drawBanners, banner: banner
  };
})();
