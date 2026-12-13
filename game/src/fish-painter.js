// Draws a fish that looks like its species: body, fins, gill, eye, and
// the pattern (bands, spots, scales, plates, patches) from the table.
export function drawFish(ctx, sp, x, y, size, flip = 1, bend = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const L = size * (sp.long ? 1.5 : 1.15);       // body length
  const H = size * (sp.long ? 0.34 : 0.52);      // body height
  const sway = Math.sin(bend) * size * 0.08;

  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, sway);
  ctx.quadraticCurveTo(-L * 0.72, -H * 0.85 + sway, -L * 0.78, -H * 0.95 + sway);
  ctx.quadraticCurveTo(-L * 0.62, sway, -L * 0.78, H * 0.95 + sway);
  ctx.quadraticCurveTo(-L * 0.72, H * 0.85 + sway, -L * 0.42, sway);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.22, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.05, L * 0.26, -H * 0.4);
  ctx.quadraticCurveTo(0, -H * 0.55, -L * 0.22, -H * 0.42);
  ctx.fill();

  // body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.55, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.48, sway);
  ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.3, -H * 0.34);
  ctx.quadraticCurveTo(L * 0.52, -H * 0.12, L * 0.54, 0);
  ctx.quadraticCurveTo(L * 0.52, H * 0.16, L * 0.28, H * 0.38);
  ctx.quadraticCurveTo(-L * 0.12, H * 0.62, -L * 0.48, sway);
  ctx.fill();
  ctx.save();
  ctx.clip();

  // pattern
  ctx.fillStyle = sp.mark; ctx.strokeStyle = sp.mark;
  if (sp.pattern === 'bands') {
    ctx.globalAlpha = alpha * 0.75;
    for (let i = 0; i < 5; i++) {
      const bx = -L * 0.34 + i * L * 0.17;
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.6); ctx.quadraticCurveTo(bx + L * 0.05, 0, bx, H * 0.6);
      ctx.lineTo(bx + L * 0.07, H * 0.6); ctx.quadraticCurveTo(bx + L * 0.12, 0, bx + L * 0.07, -H * 0.6);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha = alpha * 0.8;
    for (let i = 0; i < 26; i++) {
      const sx = -L * 0.4 + ((i * 37) % 80) / 80 * L * 0.85;
      const sy = -H * 0.4 + ((i * 53) % 70) / 70 * H * 0.8;
      ctx.beginPath(); ctx.arc(sx, sy, size * 0.028 + (i % 3) * size * 0.012, 0, 7); ctx.fill();
    }
  } else if (sp.pattern === 'scales' || sp.pattern === 'plates') {
    ctx.globalAlpha = alpha * 0.55; ctx.lineWidth = Math.max(1.4, size * 0.016);
    const step = sp.pattern === 'plates' ? size * 0.16 : size * 0.11;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const sx = -L * 0.42 + col * step + (row % 2) * step * 0.5;
        const sy = -H * 0.36 + row * H * 0.24;
        ctx.beginPath(); ctx.arc(sx, sy, step * 0.52, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
  } else if (sp.pattern === 'patches') {
    ctx.globalAlpha = alpha * 0.9;
    const blobs = [[-0.3, -0.18, 0.17], [-0.05, 0.16, 0.2], [0.22, -0.2, 0.15], [0.05, -0.3, 0.12]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath(); ctx.ellipse(bx * L, by * H * 2, br * size, br * size * 0.7, 0.4, 0, 7); ctx.fill();
    }
  } else if (sp.pattern === 'stripe') {
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillRect(-L * 0.48, -H * 0.09, L, H * 0.18);
  }
  ctx.restore();
  ctx.globalAlpha = alpha;

  // pectoral fin, gill curve, lateral line
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.16, H * 0.16);
  ctx.quadraticCurveTo(L * 0.02, H * 0.62, -L * 0.1, H * 0.66);
  ctx.quadraticCurveTo(L * 0.02, H * 0.3, L * 0.16, H * 0.16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,.45)'; ctx.lineWidth = Math.max(1.6, size * 0.02);
  ctx.beginPath();
  ctx.moveTo(L * 0.3, -H * 0.36);
  ctx.quadraticCurveTo(L * 0.2, 0, L * 0.3, H * 0.38);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1.2, size * 0.014);
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, sway * 0.6);
  ctx.quadraticCurveTo(0, -H * 0.04, L * 0.42, -H * 0.02);
  ctx.stroke();

  // mouth, whiskers, eye
  ctx.strokeStyle = 'rgba(20,40,50,.6)'; ctx.lineWidth = Math.max(1.6, size * 0.02);
  ctx.beginPath(); ctx.arc(L * 0.5, H * 0.1, size * 0.05, 0.4, 2.4); ctx.stroke();
  if (sp.whiskers) {
    ctx.lineWidth = Math.max(1.4, size * 0.016);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.5, H * 0.08);
      ctx.quadraticCurveTo(L * 0.72, H * 0.08 + s * H * 0.3, L * 0.8, H * 0.3 + s * H * 0.42);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.14, size * 0.055, 0, 7); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(L * 0.395, -H * 0.14, size * 0.032, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath(); ctx.arc(L * 0.405, -H * 0.17, size * 0.012, 0, 7); ctx.fill();
  ctx.restore();
}

// A dark shape under the surface: the fish you have not hooked yet.
export function drawFishShadow(ctx, x, y, size, flip, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2 + x) * 2);
  ctx.scale(flip, 1);
  ctx.fillStyle = 'rgba(6,34,48,.5)';
  ctx.beginPath();
  ctx.moveTo(-size * 0.55, 0);
  ctx.quadraticCurveTo(-size * 0.1, -size * 0.24, size * 0.42, -size * 0.06);
  ctx.quadraticCurveTo(size * 0.56, 0, size * 0.42, size * 0.08);
  ctx.quadraticCurveTo(-size * 0.1, size * 0.26, -size * 0.55, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, 0);
  ctx.lineTo(-size * 0.78, -size * 0.24);
  ctx.quadraticCurveTo(-size * 0.66, 0, -size * 0.78, size * 0.24);
  ctx.fill();
  ctx.restore();
}
