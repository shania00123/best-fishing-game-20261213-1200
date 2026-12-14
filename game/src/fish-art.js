// Drawing the twelve species. One painter, driven by each species' art
// table in species-table.js: body and belly colours, fin colour, a pattern
// (disc, bars, spots, lateral stripe, scales, whiskers, koi patches,
// mirror plates, armour ridges) and a length factor, so a koi, a bass
// and a trout read as themselves even shrunk into a contact sheet.

/** Deterministic pseudo-random from a seed, for stable spot placement. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Draw `species` centred at (x, y), `length` px nose-to-tail, facing
 * `dir` (-1 left, 1 right). Options: tilt (radians), mouthOpen, ghost
 * (pale silhouette for fish still approaching), seed for pattern jitter.
 * Returns the mouth position, where the line ties on.
 */
export function drawFish(ctx, species, x, y, length, dir, opts = {}) {
  const art = opts.silhouette
    ? { ...species.art, body: '#263b47', belly: '#263b47', fin: '#1a2b35', pattern: 'none' }
    : species.art;
  const L = length * art.long;
  const H = length * (art.pattern === 'disc' ? 0.62 : 0.42);
  const tilt = opts.tilt ?? 0;
  const rand = seeded(opts.seed ?? 7);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * dir);
  ctx.scale(dir, 1);
  if (opts.ghost) ctx.globalAlpha = 0.35;

  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0); // nose
    ctx.bezierCurveTo(L * 0.34, -H * 0.52, -L * 0.18, -H * 0.56, -L * 0.42, -H * 0.16);
    ctx.bezierCurveTo(-L * 0.46, -H * 0.05, -L * 0.46, H * 0.05, -L * 0.42, H * 0.16);
    ctx.bezierCurveTo(-L * 0.18, H * 0.56, L * 0.34, H * 0.52, L * 0.5, 0);
    ctx.closePath();
  };

  // Tail fin, forked, behind the body.
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.4, 0);
  ctx.lineTo(-L * 0.62, -H * 0.52);
  ctx.quadraticCurveTo(-L * 0.54, 0, -L * 0.62, H * 0.52);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(L * 0.14, -H * 0.42);
  ctx.quadraticCurveTo(-L * 0.05, -H * 0.78, -L * 0.3, -H * 0.4);
  ctx.quadraticCurveTo(-L * 0.05, -H * 0.34, L * 0.14, -H * 0.42);
  ctx.fill();

  // Body: back colour over a pale belly.
  bodyPath();
  ctx.fillStyle = art.body;
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle = art.belly;
  ctx.beginPath();
  ctx.ellipse(L * 0.02, H * 0.42, L * 0.52, H * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!opts.silhouette) drawPattern(ctx, species, L, H, rand);
  ctx.restore();

  bodyPath();
  ctx.strokeStyle = 'rgba(20,50,60,0.35)';
  ctx.lineWidth = Math.max(1.5, length * 0.012);
  ctx.stroke();

  // Pectoral fin and gill curve.
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.ellipse(L * 0.16, H * 0.22, L * 0.13, H * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,50,60,0.4)';
  ctx.lineWidth = Math.max(1.5, length * 0.014);
  ctx.beginPath();
  ctx.arc(L * 0.24, 0, H * 0.42, -1.1, 1.1);
  ctx.stroke();

  // Eye (a silhouette in the species book has none).
  if (!opts.silhouette) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(L * 0.36, -H * 0.14, H * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14232b';
  ctx.beginPath();
  ctx.arc(L * 0.375, -H * 0.14, H * 0.06, 0, Math.PI * 2);
  ctx.fill();
  }

  // Mouth, open when hooked or biting (never on a silhouette).
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = Math.max(2, length * 0.02);
  if (opts.silhouette) { /* no mouth */ } else if (opts.mouthOpen) {
    ctx.fillStyle = '#8c3b34';
    ctx.beginPath();
    ctx.ellipse(L * 0.47, H * 0.05, L * 0.055, H * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(L * 0.44, H * 0.02, H * 0.1, -0.6, 0.9);
    ctx.stroke();
  }

  if (art.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(30,40,50,0.75)';
    ctx.lineWidth = Math.max(1.5, length * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, H * 0.08 * s);
      ctx.quadraticCurveTo(L * 0.6, H * 0.3 * s, L * 0.52, H * 0.52 * s);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Mouth in world space (undo the local transform by hand).
  const mx = L * 0.5;
  return {
    x: x + dir * (mx * Math.cos(tilt)),
    y: y + mx * Math.sin(tilt) * dir * dir,
  };
}

function drawPattern(ctx, species, L, H, rand) {
  const art = species.art;
  ctx.save();
  if (art.pattern === 'bars') {
    ctx.fillStyle = 'rgba(60,70,30,0.55)';
    for (let i = 0; i < 6; i += 1) {
      const bx = L * (0.3 - i * 0.13);
      ctx.beginPath();
      ctx.ellipse(bx, -H * 0.05, L * 0.035, H * 0.5, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (art.pattern === 'spots' || art.pattern === 'pike-spots') {
    if (art.stripe) {
      ctx.fillStyle = art.stripe;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(-L * 0.45, -H * 0.09, L * 0.95, H * 0.18);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = art.pattern === 'spots' ? 'rgba(40,45,35,0.8)' : 'rgba(240,240,200,0.85)';
    for (let i = 0; i < 46; i += 1) {
      const sx = (rand() - 0.48) * L * 0.92;
      const sy = (rand() - 0.5) * H * 0.82;
      ctx.beginPath();
      ctx.arc(sx, sy, H * (0.035 + rand() * 0.035), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (art.pattern === 'lateral') {
    ctx.fillStyle = 'rgba(30,50,25,0.65)';
    ctx.beginPath();
    ctx.ellipse(0, -H * 0.02, L * 0.48, H * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,50,25,0.35)';
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.ellipse(L * (0.28 - i * 0.11), H * 0.24, L * 0.03, H * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (art.pattern === 'koi-patches') {
    ctx.fillStyle = '#f06423';
    const blobs = [[0.3, -0.18, 0.16], [0.02, 0.1, 0.2], [-0.26, -0.14, 0.15], [-0.4, 0.12, 0.1], [0.42, 0.08, 0.09]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx * L, by * H, br * L * 0.62, br * H * 1.15, bx * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.ellipse(-L * 0.12, -H * 0.3, L * 0.05, H * 0.12, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (art.pattern === 'scales' || art.pattern === 'mirror') {
    ctx.strokeStyle = art.pattern === 'mirror' ? 'rgba(120,90,40,0.8)' : 'rgba(90,65,35,0.45)';
    ctx.lineWidth = Math.max(1.5, L * 0.008);
    const rows = art.pattern === 'mirror' ? 3 : 5;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        const sx = L * (0.36 - c * 0.1) + (r % 2) * L * 0.05;
        const sy = H * (-0.34 + r * (0.68 / Math.max(1, rows - 1)));
        ctx.beginPath();
        ctx.arc(sx, sy, L * (art.pattern === 'mirror' ? 0.055 : 0.045), 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (art.pattern === 'disc') {
    ctx.fillStyle = 'rgba(20,35,55,0.75)';
    ctx.beginPath();
    ctx.ellipse(L * 0.3, -H * 0.2, L * 0.07, H * 0.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = Math.max(1.5, L * 0.01);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(L * (0.18 - i * 0.13), -H * 0.45);
      ctx.quadraticCurveTo(L * (0.1 - i * 0.13), 0, L * (0.18 - i * 0.13), H * 0.45);
      ctx.stroke();
    }
  } else if (art.pattern === 'armour') {
    ctx.fillStyle = 'rgba(230,225,200,0.9)';
    for (let i = 0; i < 8; i += 1) {
      const sx = L * (0.34 - i * 0.11);
      ctx.beginPath();
      ctx.moveTo(sx, -H * 0.16);
      ctx.lineTo(sx + L * 0.045, 0);
      ctx.lineTo(sx, H * 0.16);
      ctx.lineTo(sx - L * 0.045, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
