// The place itself, painted as a golden-morning alpine lake: a
// layered warm-to-blue sky, snow peaks with lit and shadowed facets
// behind three depths of pine shore, mist ribbons on the water, the
// mountains and sun reflected in it, and lanterns glowing on a dark
// wooden pier — a specific place, not a generic shore.
import { DAY_END, DAY_START, SURFACE_Y, VIEW, dayPhaseAt } from './day-clock.js';
import { SPECIES } from './species-table.js';
import { drawFish } from './fish-art.js';

// Four-stop skies per day phase: blue overhead melting through warm
// gold at the horizon, so even midday keeps the morning's warmth.
const SKIES = [ // morning, midday, afternoon, golden hour
  ['#2f6395', '#6fa8c8', '#f2c078', '#ffedb4'],
  ['#2c76b8', '#69b4de', '#b9e2ec', '#fdf0c0'],
  ['#38729f', '#83b8d2', '#f0d096', '#ffe7b2'],
  ['#4d5f9e', '#c4836f', '#f5a65b', '#ffd98c'],
];

const FAR = [[0, 198], [120, 102], [235, 168], [365, 80], [505, 164], [645, 92],
  [790, 176], [925, 84], [1065, 166], [1185, 104], [1280, 172]];
const NEAR = [[0, 216], [185, 146], [345, 206], [545, 138], [725, 208],
  [905, 144], [1105, 204], [1280, 156]];

export function createScenePainter(kit) {
  const { ctx, roundRect } = kit;

  function sunPos(state) {
    const dayT = (state.clock - DAY_START) / (DAY_END - DAY_START);
    return { x: 180 + dayT * 920, y: 196 - Math.sin(dayT * Math.PI) * 116 };
  }

  function ridge(points, top, bottom) {
    const grad = ctx.createLinearGradient(0, 60, 0, SURFACE_Y);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, SURFACE_Y);
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineTo(VIEW.width, SURFACE_Y);
    ctx.closePath();
    ctx.fill();
  }

  /** Sun-lit facet on one face of a summit, shadow on the other. */
  function facets(points, peaks, lit, shade) {
    for (const i of peaks) {
      const [x, y] = points[i];
      const [lx, ly] = points[i - 1];
      const [rx, ry] = points[i + 1];
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(rx, ry); ctx.lineTo(x + 14, SURFACE_Y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(lx, ly); ctx.lineTo(x - 18, SURFACE_Y);
      ctx.closePath(); ctx.fill();
    }
  }

  function snowCap(x, y, w, drop) {
    const grad = ctx.createLinearGradient(x - w, y, x + w, y + drop);
    grad.addColorStop(0, '#fff6e2');
    grad.addColorStop(0.55, '#ffffff');
    grad.addColorStop(1, '#f3cf9e');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + drop);
    ctx.lineTo(x + w * 0.45, y + drop * 0.7);
    ctx.lineTo(x + w * 0.1, y + drop * 1.08);
    ctx.lineTo(x - w * 0.32, y + drop * 0.68);
    ctx.lineTo(x - w, y + drop);
    ctx.closePath();
    ctx.fill();
  }

  function pine(x, baseY, h, color) {
    ctx.fillStyle = 'rgba(52,34,22,0.9)';
    ctx.fillRect(x - 2.5, baseY - h * 0.16, 5, h * 0.16);
    ctx.fillStyle = color;
    for (let tier = 0; tier < 3; tier += 1) {
      const w = h * (0.52 - tier * 0.13);
      const yBase = baseY - h * (0.12 + tier * 0.26);
      ctx.beginPath();
      ctx.moveTo(x - w / 2, yBase);
      ctx.lineTo(x, yBase - h * 0.42);
      ctx.lineTo(x + w / 2, yBase);
      ctx.closePath();
      ctx.fill();
    }
    // A thread of morning light down the sunward edge.
    ctx.strokeStyle = 'rgba(255,196,96,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY - h * 0.98);
    ctx.lineTo(x + h * 0.2, baseY - h * 0.18);
    ctx.stroke();
  }

  function drawSky(state, t) {
    const stops = SKIES[dayPhaseAt(state.clock)];
    const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.38, stops[1]);
    grad.addColorStop(0.72, stops[2]);
    grad.addColorStop(1, stops[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, SURFACE_Y);

    // The sun with a wide warm halo, low and golden at the day's ends.
    const sun = sunPos(state);
    const halo = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 195);
    halo.addColorStop(0, 'rgba(255,226,140,0.95)');
    halo.addColorStop(0.35, 'rgba(255,196,96,0.45)');
    halo.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(sun.x, sun.y, 195, 0, Math.PI * 2); ctx.fill();
    const disc = ctx.createRadialGradient(sun.x - 8, sun.y - 8, 4, sun.x, sun.y, 34);
    disc.addColorStop(0, '#fff8dc');
    disc.addColorStop(0.7, '#ffd968');
    disc.addColorStop(1, '#ffb43c');
    ctx.fillStyle = disc;
    ctx.beginPath(); ctx.arc(sun.x, sun.y, 31, 0, Math.PI * 2); ctx.fill();

    // Painterly cloud banks: long warm ellipses, peach underneath.
    for (const [cx, cy, s] of [[210, 82, 0.85], [720, 68, 1], [1110, 90, 0.75]]) {
      const x = ((cx + t * 5) % 1460) - 90;
      ctx.fillStyle = 'rgba(255,205,150,0.55)';
      ctx.beginPath(); ctx.ellipse(x, cy + 9 * s, 72 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,238,0.92)';
      for (const [dx, dy, rx, ry] of [[0, 0, 58, 17], [-40, 6, 36, 13], [42, 5, 40, 14], [4, -13, 38, 16], [-14, -8, 30, 13]]) {
        ctx.beginPath();
        ctx.ellipse(x + dx * s, cy + dy * s, rx * s, ry * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(24,44,58,0.7)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const [bx, by, s] of [[880, 96, 1], [930, 112, 0.75]]) {
      const flap = Math.sin(t * 3 + bx) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - 13 * s, by + flap);
      ctx.quadraticCurveTo(bx - 4 * s, by - 6 * s, bx, by);
      ctx.quadraticCurveTo(bx + 4 * s, by - 6 * s, bx + 13 * s, by + flap);
      ctx.stroke();
    }

    // Far range, snow on every summit, warm face to the sun.
    ridge(FAR, '#8fb4cc', '#b9cdd2');
    facets(FAR, [1, 3, 5, 7, 9], 'rgba(255,214,150,0.44)', 'rgba(38,74,104,0.34)');
    for (const [x, y] of [[120, 102], [365, 80], [645, 92], [925, 84], [1185, 104]]) snowCap(x, y, 44, 36);
    // Near blue-green range, darker and closer.
    ridge(NEAR, '#406f74', '#5d8a76');
    facets(NEAR, [1, 3, 5], 'rgba(255,206,130,0.36)', 'rgba(16,48,52,0.36)');
    for (const [x, y] of [[185, 146], [545, 138], [905, 144]]) snowCap(x, y, 31, 25);

    // Pine shore in three depths: hazy far row, mid row, dark near row.
    for (let i = 0; i < 34; i += 1) {
      const x = 8 + i * 39 + ((i * 29) % 17);
      pine(x, SURFACE_Y - 4, 40 + ((i * 17) % 22), 'rgba(93,138,122,0.85)');
    }
    for (let i = 0; i < 28; i += 1) {
      const x = 18 + i * 47 + ((i * 37) % 21);
      pine(x, SURFACE_Y + 1, 50 + ((i * 13) % 24), '#2c6248');
    }
    for (let i = 0; i < 20; i += 1) {
      const x = 34 + i * 66 + ((i * 41) % 27);
      pine(x, SURFACE_Y + 5, 38 + ((i * 19) % 20), '#163d2e');
    }

    // Mist ribbons drifting on the water, three soft bands.
    for (const [bandY, alpha, rx] of [[-28, 0.2, 170], [-15, 0.32, 130], [-5, 0.42, 100]]) {
      ctx.fillStyle = `rgba(255,246,226,${alpha})`;
      for (let i = 0; i < 8; i += 1) {
        const x = 70 + i * 165 + Math.sin(t * 0.3 + i * 1.9 + bandY) * 18;
        ctx.beginPath();
        ctx.ellipse(x, SURFACE_Y + bandY, rx, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawWater(state, t) {
    const deep = state.spot === 2;
    const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW.height);
    grad.addColorStop(0, deep ? '#1b8aa6' : '#2aa8bc');
    grad.addColorStop(0.35, deep ? '#126b8c' : '#17809e');
    grad.addColorStop(1, deep ? '#073d5c' : '#0c5878');
    ctx.fillStyle = grad;
    ctx.fillRect(0, SURFACE_Y, VIEW.width, VIEW.height - SURFACE_Y);

    // The far range reflected, broken into shimmering slices.
    ctx.fillStyle = 'rgba(24,66,92,0.30)';
    for (const [x, y] of [[120, 102], [365, 80], [645, 92], [925, 84], [1185, 104]]) {
      const depth = (SURFACE_Y - y) * 0.62;
      for (let i = 0; i < 7; i += 1) {
        const w = 92 * (1 - i / 8) + Math.sin(t * 2 + i * 2.1 + x) * 10;
        ctx.beginPath();
        ctx.ellipse(x + Math.sin(t * 1.6 + i + x) * 7,
          SURFACE_Y + 8 + (depth / 7) * i, w / 2, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Pine-shore reflection: a dark green fringe under the waterline.
    const fringe = ctx.createLinearGradient(0, SURFACE_Y, 0, SURFACE_Y + 34);
    fringe.addColorStop(0, 'rgba(18,58,44,0.42)');
    fringe.addColorStop(1, 'rgba(18,58,44,0)');
    ctx.fillStyle = fringe;
    ctx.fillRect(0, SURFACE_Y, VIEW.width, 34);

    // The sun's glitter path.
    const sun = sunPos(state);
    for (let i = 0; i < 16; i += 1) {
      const y = SURFACE_Y + 10 + i * 12.5;
      const w = 104 - i * 4.6 + Math.sin(t * 2.6 + i * 1.7) * 16;
      const x = sun.x + Math.sin(t * 1.8 + i * 2.3) * 13;
      ctx.fillStyle = `rgba(255,208,92,${0.55 - i * 0.028})`;
      roundRect(x - w / 2, y, w, 5.5, 3);
      ctx.fill();
    }

    // Soft god-rays slanting through the water.
    ctx.fillStyle = 'rgba(255,240,196,0.09)';
    for (let i = 0; i < 6; i += 1) {
      const x = 260 + i * 180 + Math.sin(t * 0.4 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(x, SURFACE_Y);
      ctx.lineTo(x + 48, SURFACE_Y);
      ctx.lineTo(x + 136, 430);
      ctx.lineTo(x + 62, 430);
      ctx.closePath(); ctx.fill();
    }

    // Bed, rocks, weed — darker now, so the fish carry the frame.
    const bed = ctx.createLinearGradient(0, 420, 0, 480);
    bed.addColorStop(0, '#c9b078');
    bed.addColorStop(1, '#8a744a');
    ctx.fillStyle = bed;
    ctx.beginPath();
    ctx.moveTo(0, 450);
    ctx.quadraticCurveTo(420, 426, 820, 444);
    ctx.quadraticCurveTo(1100, 432, 1280, 446);
    ctx.lineTo(1280, 480); ctx.lineTo(0, 480);
    ctx.closePath(); ctx.fill();
    for (const [x, y, r] of [[520, 440, 26], [880, 446, 34], [1150, 438, 24], [300, 448, 20]]) {
      ctx.fillStyle = '#5d6d74';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,226,170,0.35)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.5, r * 0.22, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#1e6b44';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i += 1) {
      const x = 330 + i * 44 + ((i * 31) % 17);
      const sway = Math.sin(t * 1.3 + i * 1.7) * 7;
      ctx.beginPath();
      ctx.moveTo(x, 450);
      ctx.quadraticCurveTo(x + sway, 410, x + sway * 1.6, 374 + ((i * 19) % 26));
      ctx.stroke();
    }

    // Drifting fish and bubbles.
    [SPECIES[2], SPECIES[0], SPECIES[4]].forEach((species, i) => {
      const x = ((t * (16 + i * 7) + i * 470) % 1500) - 110;
      const y = 322 + i * 40 + Math.sin(t + i * 2) * 6;
      drawFish(ctx, species, x, y, 74, 1, { ghost: true, seed: 11 + i });
    });
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 14; i += 1) {
      const x = 360 + ((i * 173) % 860);
      const y = 440 - ((t * 26 + i * 61) % 190);
      ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }

    // Surface sparkle and the bright waterline.
    ctx.strokeStyle = 'rgba(255,244,210,0.85)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 26; i += 1) {
      const x = 320 + i * 38 + Math.sin(t * 2 + i * 2.3) * 8;
      ctx.beginPath();
      ctx.moveTo(x, SURFACE_Y + 3 + (i % 3) * 4);
      ctx.lineTo(x + 20, SURFACE_Y + 3 + (i % 3) * 4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,246,220,0.95)';
    ctx.fillRect(0, SURFACE_Y - 2, VIEW.width, 4);
  }

  function lantern(x, deckY, t) {
    // A pier lantern, lit amber even by day, glow breathing slowly.
    ctx.strokeStyle = '#3c2a1c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x, deckY - 74); ctx.stroke();
    const glow = 0.4 + Math.sin(t * 2.2 + x) * 0.08;
    const halo = ctx.createRadialGradient(x, deckY - 86, 4, x, deckY - 86, 58);
    halo.addColorStop(0, `rgba(255,196,92,${glow + 0.25})`);
    halo.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, deckY - 86, 58, 0, Math.PI * 2); ctx.fill();
    const glass = ctx.createLinearGradient(x - 11, deckY - 100, x + 11, deckY - 72);
    glass.addColorStop(0, '#ffe9a8');
    glass.addColorStop(1, '#f59a2e');
    ctx.fillStyle = glass;
    ctx.strokeStyle = '#3c2a1c';
    ctx.lineWidth = 3;
    roundRect(x - 11, deckY - 100, 22, 28, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3c2a1c';
    ctx.beginPath();
    ctx.moveTo(x - 16, deckY - 100); ctx.lineTo(x, deckY - 113); ctx.lineTo(x + 16, deckY - 100);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath(); ctx.arc(x, deckY - 86, 6, 0, Math.PI * 2); ctx.fill();
    // Its reflection, a wavering amber streak on the water.
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = `rgba(255,180,80,${0.4 - i * 0.07})`;
      const w = 26 - i * 3.4;
      roundRect(x - w / 2 + Math.sin(t * 2.4 + i * 1.8 + x) * 4,
        SURFACE_Y + 12 + i * 13, w, 4.5, 2.5);
      ctx.fill();
    }
  }

  function lilyPads(pads, flowerX) {
    for (const [x, r] of pads) {
      ctx.fillStyle = '#2c7a44';
      ctx.beginPath(); ctx.ellipse(x, SURFACE_Y + 5, r, 8.5, 0, 0.25, Math.PI * 2 - 0.25); ctx.fill();
      ctx.fillStyle = '#4da35e';
      ctx.beginPath(); ctx.ellipse(x - r * 0.25, SURFACE_Y + 3, r * 0.55, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (flowerX) {
      ctx.fillStyle = '#f7a8c4';
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(flowerX + Math.cos(a) * 7, SURFACE_Y - 5 + Math.sin(a) * 4, 7, 4.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd83d';
      ctx.beginPath(); ctx.arc(flowerX, SURFACE_Y - 5, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function pierDeck(x0, x1, t) {
    // Dark weathered planks with a sunlit top edge; posts reflect.
    const wood = ctx.createLinearGradient(0, SURFACE_Y - 8, 0, SURFACE_Y + 10);
    wood.addColorStop(0, '#7c5638');
    wood.addColorStop(0.4, '#5d3f28');
    wood.addColorStop(1, '#402b1a');
    ctx.fillStyle = wood;
    ctx.fillRect(x0, SURFACE_Y - 6, x1 - x0, 15);
    ctx.fillStyle = 'rgba(255,206,130,0.8)';
    ctx.fillRect(x0, SURFACE_Y - 6, x1 - x0, 2.5);
    ctx.fillStyle = 'rgba(24,16,10,0.55)';
    for (let x = x0 + 8; x < x1; x += 42) ctx.fillRect(x, SURFACE_Y - 6, 4, 15);
    for (const x of [x0 + 36, (x0 + x1) / 2, x1 - 32]) {
      ctx.fillStyle = '#4a3320';
      ctx.fillRect(x, SURFACE_Y + 6, 16, 118);
      ctx.fillStyle = 'rgba(255,206,130,0.28)';
      ctx.fillRect(x, SURFACE_Y + 6, 3, 118);
      ctx.fillStyle = 'rgba(30,50,44,0.35)';
      for (let i = 0; i < 4; i += 1) {
        roundRect(x - 3 + Math.sin(t * 1.8 + i + x) * 3, SURFACE_Y + 128 + i * 12, 22, 4, 2);
        ctx.fill();
      }
    }
    lantern(x0 + 24, SURFACE_Y - 6, t);
    lantern(x1 - 14, SURFACE_Y - 6, t);
  }

  function drawSpotDressing(state, t) {
    if (state.spot === 0) {
      pierDeck(0, 300, t);
      ctx.fillStyle = '#8a5f3a';
      ctx.fillRect(44, SURFACE_Y - 44, 52, 38);
      ctx.strokeStyle = '#54381f'; ctx.lineWidth = 3;
      ctx.strokeRect(44, SURFACE_Y - 44, 52, 38);
      ctx.beginPath();
      ctx.moveTo(44, SURFACE_Y - 44); ctx.lineTo(96, SURFACE_Y - 6);
      ctx.moveTo(96, SURFACE_Y - 44); ctx.lineTo(44, SURFACE_Y - 6);
      ctx.stroke();
      ctx.fillStyle = '#d9502c';
      ctx.beginPath();
      ctx.moveTo(112, SURFACE_Y - 34); ctx.lineTo(148, SURFACE_Y - 34);
      ctx.lineTo(142, SURFACE_Y - 6); ctx.lineTo(118, SURFACE_Y - 6);
      ctx.closePath(); ctx.fill();
      lilyPads([[428, 30], [1188, 34], [1252, 24]], 1188);
    } else if (state.spot === 1) {
      ctx.strokeStyle = '#2f6b34';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 12; i += 1) {
        const x = 26 + i * 24;
        const sway = Math.sin(t * 1.1 + i) * 5;
        ctx.beginPath();
        ctx.moveTo(x, SURFACE_Y + 26);
        ctx.quadraticCurveTo(x + sway, SURFACE_Y - 60, x + sway * 1.8, SURFACE_Y - 118 - (i % 4) * 14);
        ctx.stroke();
        ctx.fillStyle = '#6b4630';
        ctx.beginPath(); ctx.ellipse(x + sway * 1.8, SURFACE_Y - 126 - (i % 4) * 14, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
      }
      pierDeck(120, 330, t);
      lilyPads([[430, 32], [650, 25], [985, 36], [1165, 27], [1248, 22]], 985);
    } else {
      // Marker buoy and rocky point.
      const bobY = SURFACE_Y - 6 + Math.sin(t * 1.8) * 4;
      ctx.fillStyle = '#d9502c';
      ctx.beginPath();
      ctx.moveTo(1052, bobY); ctx.lineTo(1108, bobY); ctx.lineTo(1096, bobY + 30); ctx.lineTo(1064, bobY + 30);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fdf6ec';
      ctx.fillRect(1062, bobY + 8, 36, 9);
      ctx.fillStyle = '#5d6d74';
      ctx.beginPath();
      ctx.moveTo(0, SURFACE_Y + 4);
      ctx.lineTo(90, SURFACE_Y - 52); ctx.lineTo(210, SURFACE_Y - 30);
      ctx.lineTo(320, SURFACE_Y + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,226,170,0.3)';
      ctx.beginPath();
      ctx.moveTo(90, SURFACE_Y - 52); ctx.lineTo(210, SURFACE_Y - 30); ctx.lineTo(320, SURFACE_Y + 4);
      ctx.lineTo(150, SURFACE_Y + 4);
      ctx.closePath(); ctx.fill();
      pierDeck(120, 330, t);
      lilyPads([[1210, 26]], null);
    }
  }

  return {
    drawBackdrop(state, t) { drawSky(state, t); drawWater(state, t); },
    drawSpotDressing,
  };
}
