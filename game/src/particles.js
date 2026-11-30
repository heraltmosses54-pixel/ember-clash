// Ember Clash — sparks, dust, embers, screen shake, damage numbers.
(function () {
  'use strict';
  var CFG = window.EMBER_CONFIG;

  // Seeded RNG so staged screenshots are byte-for-byte reproducible.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeParticles() {
    return {
      sparks: [],   // {x,y,vx,vy,life,maxLife,color,size}
      dust: [],     // {x,y,vx,vy,life,maxLife,size}
      numbers: [],  // {x,y,vy,life,text,color}
      embers: [],   // ambient drifting embers {x,y,vy,vx,size,phase}
      shake: 0,
      rng: mulberry32(1337)
    };
  }

  function seedEmbers(p, seed) {
    var rng = mulberry32(seed);
    p.embers = [];
    for (var i = 0; i < CFG.emberCount; i++) {
      p.embers.push({
        x: rng() * CFG.width, y: rng() * CFG.height,
        vy: -(8 + rng() * 22), vx: (rng() - 0.5) * 12,
        size: 1.5 + rng() * 2.5, phase: rng() * Math.PI * 2
      });
    }
  }

  // Big starburst impact spark with radiating lines at the contact point.
  function burst(p, x, y, color, power) {
    var n = 10 + Math.floor(power * 10);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + p.rng() * 0.5;
      var sp = (140 + p.rng() * 260) * power;
      p.sparks.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.28 + p.rng() * 0.2, maxLife: 0.48,
        color: color, size: 2 + p.rng() * 3
      });
    }
    p.sparks.push({ x: x, y: y, vx: 0, vy: 0, life: 0.16, maxLife: 0.16, color: '#ffffff', size: 14 * power, core: true });
  }

  function dust(p, x, y, count) {
    for (var i = 0; i < count; i++) {
      p.dust.push({
        x: x + (p.rng() - 0.5) * 30, y: y - p.rng() * 4,
        vx: (p.rng() - 0.5) * 90, vy: -(10 + p.rng() * 40),
        life: 0.4 + p.rng() * 0.3, maxLife: 0.7, size: 5 + p.rng() * 8
      });
    }
  }

  function damageNumber(p, x, y, text, color) {
    p.numbers.push({ x: x, y: y, vy: -70, life: 0.8, maxLife: 0.8, text: text, color: color });
  }

  function addShake(p, amount) {
    p.shake = Math.min(16, Math.max(p.shake, amount));
  }

  function update(p, dt, frozen) {
    if (!frozen) {
      p.shake = Math.max(0, p.shake - CFG.shakeDecay * dt);
      for (var i = p.sparks.length - 1; i >= 0; i--) {
        var s = p.sparks[i];
        s.life -= dt;
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 300 * dt;
        if (s.life <= 0) p.sparks.splice(i, 1);
      }
      for (var j = p.dust.length - 1; j >= 0; j--) {
        var d = p.dust[j];
        d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy -= 20 * dt;
        if (d.life <= 0) p.dust.splice(j, 1);
      }
      for (var k = p.numbers.length - 1; k >= 0; k--) {
        var n = p.numbers[k];
        n.life -= dt; n.y += n.vy * dt;
        if (n.life <= 0) p.numbers.splice(k, 1);
      }
      for (var e = 0; e < p.embers.length; e++) {
        var em = p.embers[e];
        em.y += em.vy * dt; em.x += em.vx * dt + Math.sin(em.phase + em.y * 0.02) * 8 * dt;
        if (em.y < -10) { em.y = CFG.height + 10; em.x = p.rng() * CFG.width; }
      }
    }
  }

  function draw(p, ctx, time) {
    // Ambient embers drift over the stage.
    for (var e = 0; e < p.embers.length; e++) {
      var em = p.embers[e];
      var tw = 0.35 + 0.35 * Math.sin(time * 2 + em.phase);
      ctx.fillStyle = 'rgba(255,150,60,' + tw.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2); ctx.fill();
    }
    // Dust puffs.
    for (var j = 0; j < p.dust.length; j++) {
      var d = p.dust[j];
      var a = Math.max(0, d.life / d.maxLife) * 0.4;
      ctx.fillStyle = 'rgba(214,196,170,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.size * (1.6 - d.life / d.maxLife * 0.6), 0, Math.PI * 2); ctx.fill();
    }
    // Sparks with radiating lines.
    for (var i = 0; i < p.sparks.length; i++) {
      var s = p.sparks[i];
      var frac = Math.max(0, s.life / s.maxLife);
      if (s.core) {
        ctx.fillStyle = 'rgba(255,255,255,' + frac.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size * frac, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = frac;
      ctx.lineWidth = s.size * 0.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Floating damage numbers.
    ctx.textAlign = 'center';
    for (var k = 0; k < p.numbers.length; k++) {
      var n = p.numbers[k];
      var na = Math.max(0, n.life / n.maxLife);
      ctx.globalAlpha = na;
      ctx.font = '900 26px system-ui, sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = '#1c0f08';
      ctx.strokeText(n.text, n.x, n.y);
      ctx.fillStyle = n.color;
      ctx.fillText(n.text, n.x, n.y);
      ctx.globalAlpha = 1;
    }
  }

  window.EMBER_PARTICLES = {
    mulberry32: mulberry32, makeParticles: makeParticles, seedEmbers: seedEmbers,
    burst: burst, dust: dust, damageNumber: damageNumber, addShake: addShake,
    update: update, draw: draw
  };
})();
