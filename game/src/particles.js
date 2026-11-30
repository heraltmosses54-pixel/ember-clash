/* Ember Clash — particles.js
 * Hit sparks, block sparks, landing dust, and the screen shake that sells
 * a heavy hit. All particles are plain canvas shapes, no images. */
const Particles = {
  list: [],
  shakeTime: 0,
  shakeMag: 0,

  spawnHitSpark: function spawnHitSpark(x, y, heavy, color) {
    const count = heavy ? 22 : 12;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = heavy ? 260 + Math.random() * 320 : 160 + Math.random() * 220;
      Particles.list.push({
        kind: 'spark', x: x, y: y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
        life: heavy ? 0.38 : 0.26, maxLife: heavy ? 0.38 : 0.26,
        size: heavy ? 5 + Math.random() * 4 : 3 + Math.random() * 3,
        color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? color : '#ffd23e')
      });
    }
    Particles.list.push({
      kind: 'flash', x: x, y: y, vx: 0, vy: 0,
      life: 0.12, maxLife: 0.12, size: heavy ? 26 : 18, color: '#fff7d6'
    });
  },

  spawnBlockSpark: function spawnBlockSpark(x, y) {
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 140 + Math.random() * 180;
      Particles.list.push({
        kind: 'spark', x: x, y: y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 0.22, maxLife: 0.22, size: 3 + Math.random() * 2,
        color: i % 2 === 0 ? '#bfefff' : '#ffffff'
      });
    }
    Particles.list.push({
      kind: 'ring', x: x, y: y, vx: 0, vy: 0,
      life: 0.22, maxLife: 0.22, size: 10, color: '#9fe8ff'
    });
  },

  spawnDust: function spawnDust(x, y) {
    for (let i = 0; i < 7; i++) {
      Particles.list.push({
        kind: 'dust', x: x + (Math.random() - 0.5) * 46, y: y - 4,
        vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 40,
        life: 0.45, maxLife: 0.45, size: 6 + Math.random() * 7,
        color: '#8d7f9e'
      });
    }
  },

  addShake: function addShake(mag) {
    Particles.shakeMag = Math.max(Particles.shakeMag, mag);
    Particles.shakeTime = 0.22;
  },

  update: function updateParticles(dt) {
    if (Particles.shakeTime > 0) Particles.shakeTime -= dt;
    else Particles.shakeMag = 0;
    for (let i = Particles.list.length - 1; i >= 0; i--) {
      const p = Particles.list[i];
      p.life -= dt;
      if (p.life <= 0) {
        Particles.list.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark') p.vy += 500 * dt;
      if (p.kind === 'dust') { p.vy -= 30 * dt; p.vx *= 0.96; }
    }
  },

  shakeOffset: function shakeOffset() {
    if (Particles.shakeTime <= 0) return { x: 0, y: 0 };
    const m = Particles.shakeMag * (Particles.shakeTime / 0.22);
    return {
      x: (Math.random() - 0.5) * m * 2,
      y: (Math.random() - 0.5) * m * 2
    };
  },

  draw: function drawParticles(ctx) {
    for (let i = 0; i < Particles.list.length; i++) {
      const p = Particles.list[i];
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size * 0.5);
      } else if (p.kind === 'flash') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.25 - alpha * 0.25), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + (1 - alpha) * 42, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'dust') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + (1 - alpha) * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
};
