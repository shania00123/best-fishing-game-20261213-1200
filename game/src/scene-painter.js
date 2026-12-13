// Glasswater Lake at dawn: layered sky, sun, mountains, pine shore,
// mist, reflective water, lily pads, reeds and the wooden dock.
// Deterministic per seed so screenshots are stable renders.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function paintScene(ctx, spot, weather, t, seed = 7) {
  const W = 1280, H = 480, horizon = 238;
  const rand = rng(seed * 977 + spot.sunX);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 40);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(0.62, spot.sky[1]); sky.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 2);
  // sun and glow
  const glow = ctx.createRadialGradient(spot.sunX, 196, 8, spot.sunX, 196, 210);
  glow.addColorStop(0, 'rgba(255,240,190,.95)'); glow.addColorStop(0.25, 'rgba(255,205,130,.45)');
  glow.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = glow; ctx.fillRect(spot.sunX - 220, 0, 440, horizon);
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(spot.sunX, 198, 34, 0, 7); ctx.fill();
  // clouds: layered dawn-lit puffs
  for (let i = 0; i < 7; i++) {
    const cx = rand() * W, cy = 22 + rand() * 64, cw = 70 + rand() * 130;
    ctx.fillStyle = i % 2 ? 'rgba(255,214,178,.42)' : 'rgba(90,110,150,.3)';
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      ctx.ellipse(cx + (p - 2) * cw * 0.22, cy + Math.sin(p * 2.1) * 5, cw * 0.24, 11 + rand() * 9, 0, 0, 7);
      ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(30,45,70,.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const bx = 140 + i * 150 + Math.sin(t * 0.4 + i) * 8, by = 58 + (i % 3) * 22;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by); ctx.quadraticCurveTo(bx - 3, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 9, by); ctx.stroke();
  }
  // far mountains with snow
  ctx.fillStyle = spot.far;
  ctx.beginPath(); ctx.moveTo(0, horizon);
  const peaks = [[0, 196], [150, 108], [300, 182], [470, 88], [640, 176], [810, 104], [980, 186], [1130, 122], [1280, 190]];
  for (const [px, py] of peaks) ctx.lineTo(px, py);
  ctx.lineTo(W, horizon); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,235,.85)';
  for (const [px, py] of peaks.slice(1, -1)) {
    if (py > 150) continue;
    ctx.beginPath();
    ctx.moveTo(px - 26, py + 34); ctx.lineTo(px, py); ctx.lineTo(px + 26, py + 34);
    ctx.lineTo(px + 10, py + 26); ctx.lineTo(px, py + 36); ctx.lineTo(px - 12, py + 25);
    ctx.closePath(); ctx.fill();
  }
  // pine shore: two rows of detailed conifers
  for (const [rowY, scale, colour] of [[horizon - 6, 0.72, 'rgba(38,66,58,.8)'], [horizon + 4, 1.0, spot.near]]) {
    ctx.fillStyle = colour;
    for (let x = -20; x < W + 20; x += 17 + rand() * 16) {
      const h = (44 + rand() * 58) * scale, w = h * 0.42;
      ctx.fillRect(x - 2, rowY - h * 0.16, 4, h * 0.16);
      for (let tier = 0; tier < 3; tier++) {
        const tw = w * (1 - tier * 0.26), ty = rowY - h * (0.14 + tier * 0.3);
        ctx.beginPath();
        ctx.moveTo(x - tw / 2, ty); ctx.lineTo(x, ty - h * 0.42); ctx.lineTo(x + tw / 2, ty);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  // waterfall at Mistfall Mouth
  if (spot.name.startsWith('Mistfall')) {
    const grad = ctx.createLinearGradient(0, 120, 0, horizon + 26);
    grad.addColorStop(0, 'rgba(240,250,255,.9)'); grad.addColorStop(1, 'rgba(200,230,240,.25)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(1064, 118); ctx.lineTo(1112, 118); ctx.lineTo(1132, horizon + 24); ctx.lineTo(1044, horizon + 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(1088, horizon + 26, 74, 12, 0, 0, 7); ctx.fill();
  }
  // water
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, spot.water[0]); water.addColorStop(0.45, spot.water[1]); water.addColorStop(1, spot.water[2]);
  ctx.fillStyle = water; ctx.fillRect(0, horizon, W, H - horizon);
  // sun reflection path
  for (let i = 0; i < 46; i++) {
    const y = horizon + 6 + i * 5.2;
    const spread = 26 + i * 3.4;
    const x = spot.sunX + Math.sin(t * 1.7 + i * 1.9) * spread * 0.4 + (rand() - 0.5) * spread;
    ctx.fillStyle = `rgba(255,214,140,${0.5 - i * 0.009})`;
    ctx.fillRect(x, y, 18 + rand() * 42, 2.6);
  }
  // wavelets
  ctx.strokeStyle = 'rgba(220,245,255,.28)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 70; i++) {
    const x = rand() * W, y = horizon + 10 + rand() * (H - horizon - 24);
    const len = 14 + rand() * 44, ph = Math.sin(t * 1.3 + i * 2.7) * 5;
    ctx.beginPath(); ctx.moveTo(x + ph, y); ctx.lineTo(x + ph + len, y); ctx.stroke();
  }
  // lily pads with flowers
  for (let i = 0; i < 15; i++) {
    const x = 330 + rand() * 900, y = horizon + 56 + rand() * 150, r = 13 + rand() * 22;
    ctx.fillStyle = i % 2 ? '#2e7a4c' : '#3a8a56';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.fill();
    if (i % 4 === 0) {
      ctx.fillStyle = '#f6a8c8';
      for (let p = 0; p < 5; p++) {
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(p * 1.26) * 6, y - 4 + Math.sin(p * 1.26) * 3, 6, 3.6, p * 1.26, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd94e';
      ctx.beginPath(); ctx.arc(x, y - 4, 3.4, 0, 7); ctx.fill();
    }
  }
  // mist bands
  if (weather.id === 'mist' || spot.name.startsWith('Mistfall')) {
    for (let i = 0; i < 4; i++) {
      const y = horizon - 26 + i * 30;
      const grad = ctx.createLinearGradient(0, y - 16, 0, y + 16);
      grad.addColorStop(0, 'rgba(240,248,252,0)'); grad.addColorStop(0.5, 'rgba(240,248,252,.42)');
      grad.addColorStop(1, 'rgba(240,248,252,0)');
      ctx.fillStyle = grad; ctx.fillRect(0, y - 16, W, 32);
    }
  }
  // rain rings and streaks
  if (weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(225,242,255,.5)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 60; i++) {
      const x = rand() * W, y = horizon + rand() * (H - horizon);
      ctx.beginPath(); ctx.ellipse(x, y, 5 + rand() * 8, 2 + rand() * 2.4, 0, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(210,235,255,.35)';
    for (let i = 0; i < 90; i++) {
      const x = rand() * W, y = rand() * horizon;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 15); ctx.stroke();
    }
  }
  paintDock(ctx, spot, t);
  paintReeds(ctx, spot, t, seed);
}

function paintDock(ctx, spot, t) {
  // wooden dock from the left bank, posts, lantern, crate and bucket
  ctx.fillStyle = 'rgba(8,30,44,.4)';
  ctx.beginPath(); ctx.ellipse(150, 404, 210, 17, 0, 0, 7); ctx.fill();
  for (const px of [36, 128, 222, 306]) {
    ctx.fillStyle = '#4e3820'; ctx.fillRect(px, 356, 15, 62);
    ctx.fillStyle = '#63482a'; ctx.fillRect(px, 356, 5, 62);
    ctx.strokeStyle = 'rgba(220,245,255,.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(px + 7, 414 + Math.sin(t * 2 + px) * 1.6, 17, 4, 0, 0, 7); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 6 + i * 38;
    ctx.fillStyle = i % 2 ? spot.dock : '#8a6a42';
    ctx.beginPath();
    ctx.moveTo(x, 356); ctx.lineTo(x + 34, 356); ctx.lineTo(x + 28, 378); ctx.lineTo(x - 4, 378);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,18,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(40,26,12,.8)';
    ctx.beginPath(); ctx.arc(x + 8, 362, 1.8, 0, 7); ctx.arc(x + 25, 362, 1.8, 0, 7); ctx.fill();
  }
  // crate, bucket, lantern
  ctx.fillStyle = '#9a743f'; ctx.fillRect(24, 318, 46, 38);
  ctx.strokeStyle = '#6a4c22'; ctx.lineWidth = 3; ctx.strokeRect(24, 318, 46, 38);
  ctx.beginPath(); ctx.moveTo(24, 318); ctx.lineTo(70, 356); ctx.moveTo(70, 318); ctx.lineTo(24, 356); ctx.stroke();
  ctx.fillStyle = '#7e8b96';
  ctx.beginPath(); ctx.moveTo(282, 330); ctx.lineTo(316, 330); ctx.lineTo(311, 356); ctx.lineTo(287, 356); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aebac4'; ctx.fillRect(280, 325, 38, 7);
  const lampGlow = ctx.createRadialGradient(96, 300, 4, 96, 300, 64);
  lampGlow.addColorStop(0, 'rgba(255,206,110,.8)'); lampGlow.addColorStop(1, 'rgba(255,206,110,0)');
  ctx.fillStyle = lampGlow; ctx.fillRect(28, 232, 136, 136);
  ctx.fillStyle = '#3a3f46'; ctx.fillRect(92, 272, 7, 84);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(84, 288, 23, 27);
  ctx.strokeStyle = '#2c3036'; ctx.lineWidth = 3; ctx.strokeRect(84, 288, 23, 27);
  ctx.fillStyle = '#2c3036';
  ctx.beginPath(); ctx.moveTo(79, 288); ctx.lineTo(96, 274); ctx.lineTo(112, 288); ctx.closePath(); ctx.fill();
}

function paintReeds(ctx, spot, t, seed) {
  const rand = rng(seed * 31 + 5);
  for (const [baseX, count] of [[8, 26], [1180, 30], [420, 9], [1010, 8]]) {
    for (let i = 0; i < count; i++) {
      const x = baseX + rand() * 92;
      const h = 74 + rand() * 92;
      const sway = Math.sin(t * 1.2 + i * 1.7 + baseX) * 6;
      ctx.strokeStyle = i % 3 ? spot.reed : '#5c9a58';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x, 482);
      ctx.quadraticCurveTo(x + sway * 0.4, 482 - h * 0.6, x + sway, 482 - h);
      ctx.stroke();
      if (i % 4 === 0) { // cattail head
        ctx.fillStyle = '#6e4520';
        ctx.beginPath(); ctx.ellipse(x + sway, 482 - h + 14, 4.6, 15, sway * 0.01, 0, 7); ctx.fill();
      }
    }
  }
}

export function splash(ctx, x, y, scale, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(235,250,255,.85)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y, (16 + i * 15) * scale, (4.5 + i * 4) * scale, 0, 0, 7);
    ctx.globalAlpha = 0.85 - i * 0.24; ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(240,252,255,.95)';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI - Math.PI;
    const d = (14 + (i % 5) * 9) * scale;
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.85 - Math.abs(Math.sin(t * 6 + i)) * 9 * scale;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.2 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.restore();
}
