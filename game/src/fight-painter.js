// The live action, phase by phase: the aim marker and depth bands,
// the cast arc, the bobber and the giant BITE!, the fight itself
// with its rarity-tagged fish label and run arrow, the landed card,
// and the day-end summary. Scenery is scene-painter.js, the frame's
// edges are hud-painter.js; this file paints what is happening.
import { DEPTHS, SURFACE_Y } from './day-clock.js';
import { FONT, INK, MUTED, distX, fmt } from './paint-kit.js';
import { RARITY_STYLE, speciesById } from './species-table.js';
import { SPOTS } from './spots-table.js';
import { bestCatch } from './ledger-shop.js';
import { drawFish } from './fish-art.js';

export function createFightPainter(kit, angler) {
  const { ctx, text, serif, measure, pill, panel, roundRect } = kit;
  const { drawLine, drawBobber, splashRings } = angler;

  function drawAim(state, t) {
    const x = distX(state.aimDist);
    const depthY = DEPTHS[state.depth].y;
    DEPTHS.forEach((d, i) => {
      ctx.strokeStyle = i === state.depth ? 'rgba(255,216,61,0.95)' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = i === state.depth ? 3.5 : 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(330, d.y); ctx.lineTo(1246, d.y); ctx.stroke();
      ctx.setLineDash([]);
      pill(d.name, 1196, d.y - 16, 15, i === state.depth ? '#c46a08' : 'rgba(16,36,46,0.82)', i === state.depth ? '#ffffff' : '#cfe4dc');
    });
    splashRings(x, SURFACE_Y + 4, t, 0.8);
    ctx.strokeStyle = '#ffd83d';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, SURFACE_Y + 4, 34, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, SURFACE_Y + 6); ctx.lineTo(x, depthY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd83d';
    ctx.beginPath(); ctx.arc(x, depthY, 8, 0, Math.PI * 2); ctx.fill();
    pill(`${state.aimDist.toFixed(0)} m · ${DEPTHS[state.depth].name}`, x, SURFACE_Y - 34, 20, 'rgba(16,36,46,0.92)', '#ffe9b8');
    if (state.charging) {
      const bx = 356; const by = 356; const bw = 420;
      panel(bx - 14, by - 34, bw + 28, 78);
      text('CAST POWER', bx, by - 14, 20, INK);
      ctx.fillStyle = 'rgba(255,244,220,0.18)';
      roundRect(bx, by + 2, bw, 22, 10); ctx.fill();
      ctx.fillStyle = state.charge > 92 ? '#e4572e' : '#f0a832';
      roundRect(bx, by + 2, Math.max(16, (bw * state.charge) / 100), 22, 10); ctx.fill();
    }
  }

  function drawCast(state, tip) {
    const t = Math.min(1, state.castT);
    const x1 = distX(state.lureDist);
    const x = tip.x + (x1 - tip.x) * t;
    const y = tip.y + (SURFACE_Y - tip.y) * t - Math.sin(t * Math.PI) * 90;
    drawLine(tip, x, y, 0.15, 0);
    ctx.fillStyle = '#ffd83d';
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    drawBobber(x, y + 6, 0);
  }

  function drawWait(state, tip, t) {
    const w = state.wait;
    const x = distX(state.lureDist);
    const depthY = DEPTHS[state.depth].y;
    const dip = w.biteLeft > 0 ? 12 : w.nibbleT > 0 ? 7 : Math.sin(t * 2.4) * 2.5;
    drawLine(tip, x, SURFACE_Y + dip, 0.12, t);
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, SURFACE_Y + dip + 8); ctx.lineTo(x, depthY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd83d';
    ctx.beginPath(); ctx.arc(x, depthY, 8, 0, Math.PI * 2); ctx.fill();
    drawBobber(x, SURFACE_Y + dip, 0);

    // The fish closing in under the lure, still only a shape.
    const fishX = x + (1 - w.approach) * 330 + Math.sin(t * 3) * 6;
    const fishY = depthY + 12 + Math.sin(t * 2.2) * 7;
    drawFish(ctx, w.species, fishX, fishY, 205, -1, {
      ghost: w.biteLeft <= 0, mouthOpen: w.biteLeft > 0, seed: 5,
    });

    if (w.biteLeft > 0) {
      splashRings(x, SURFACE_Y + 4, t, 1.5);
      ctx.save();
      ctx.translate(640, 128);
      ctx.rotate(Math.sin(t * 30) * 0.02);
      ctx.font = `900 96px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#c0392b';
      ctx.strokeText('BITE!', 0, 0);
      ctx.fillStyle = '#ffd83d';
      ctx.fillText('BITE!', 0, 0);
      ctx.restore();
      pill('STRIKE NOW — SPACE / CLICK!', 640, 196, 26, '#c0392b');
      ctx.fillStyle = 'rgba(16,36,46,0.88)';
      roundRect(490, 222, 300, 16, 8); ctx.fill();
      ctx.fillStyle = '#ffd83d';
      roundRect(490, 222, Math.max(12, 300 * Math.min(1, w.biteLeft)), 16, 8); ctx.fill();
    } else if (w.nibbleT > 0) {
      pill('tap… tap…', x, SURFACE_Y - 44, 24, 'rgba(16,36,46,0.92)', '#ffe9b8');
    } else {
      pill(`${SPOTS[state.spot].name} · ${DEPTHS[state.depth].name}`, 640, 92, 21, 'rgba(16,36,46,0.9)', '#ffe9b8');
    }
  }

  /** Rarity tag + name pill, centred as one group over the fish. */
  function fishLabel(f, cx, y) {
    const rarity = RARITY_STYLE[f.species.rarity];
    const main = `${f.species.name.toUpperCase()} ${f.kg.toFixed(2)} kg — ON THE LINE!`;
    const tagW = measure(`★ ${f.species.rarity}`, 20) + 30;
    const mainW = measure(main, 23) + 35;
    const left = Math.max(336, Math.min(1280 - 16 - tagW - 10 - mainW, cx - (tagW + 10 + mainW) / 2));
    pill(`★ ${f.species.rarity}`, left + tagW / 2, y, 20, rarity.bg, rarity.fg);
    pill(main, left + tagW + 10 + mainW / 2, y, 23, 'rgba(16,36,46,0.94)', '#ffe9b8');
  }

  function drawFight(world, tip, t) {
    const state = world.state;
    const f = state.fight;
    const x = distX(f.dist);
    const depthY = DEPTHS[state.depth].y;
    const surge = f.mode === 'surge';
    const jumping = f.jumpT > 0;
    // Airborne mid-surge: the fish arcs clear of the surface, then
    // crashes back — the moment holding the reel hurts most.
    const jumpArc = jumping ? Math.sin((1 - f.jumpT / 0.9) * Math.PI) : 0;
    const fishY = jumping
      ? SURFACE_Y - 34 - jumpArc * 52
      : depthY + Math.sin(t * (surge ? 9 : 3.4)) * (surge ? 12 : 6)
        + (f.mode === 'rest' ? -14 : 0);
    const length = Math.min(310, 165 + f.kg * 46);
    const tilt = jumping ? -0.38 + jumpArc * 0.3
      : surge ? -0.16 : f.mode === 'rest' ? 0.12 : Math.sin(t * 3) * 0.05;
    const mouth = drawFish(ctx, f.species, x, fishY, length, -1, {
      mouthOpen: true, tilt, seed: 5,
    });
    if (f.mode === 'warn' || surge) {
      const ax = x + f.runDir * (length * 0.54);
      ctx.fillStyle = surge ? '#e4572e' : '#f0a832';
      ctx.beginPath();
      ctx.moveTo(ax + f.runDir * 30, fishY - 54);
      ctx.lineTo(ax - f.runDir * 16, fishY - 74);
      ctx.lineTo(ax - f.runDir * 16, fishY - 34);
      ctx.closePath(); ctx.fill();
    }
    drawLine(tip, mouth.x, mouth.y, f.tension / world.gear('line').snapAt, t);
    drawBobber(mouth.x + 40, SURFACE_Y + (surge ? 8 : 2), 0);
    if (surge) splashRings(x, SURFACE_Y + 4, t, jumping ? 1.9 : 1.4);
    fishLabel(f, x, Math.max(210, fishY - 86));
    if (f.mode === 'warn') pill('SURGE INCOMING — GIVE LINE!', 640, 132, 26, '#b45f06');
    if (jumping) pill('IT JUMPS — GIVE LINE!', 640, 132, 28, '#b03024');
    else if (surge) pill('SURGE! RELEASE THE REEL!', 640, 132, 28, '#b03024');
    if (f.mode === 'rest') pill('TIRED — REEL IT IN!', 640, 132, 26, '#256b3c');
  }

  function drawLanded(world, t) {
    const state = world.state;
    const c = state.landed;
    const species = speciesById(c.speciesId);
    const x = 330; const y = 62; const w = 620; const h = 258;
    panel(x, y, w, h);
    const head = ctx.createLinearGradient(0, y, 0, y + 52);
    head.addColorStop(0, '#35854f');
    head.addColorStop(1, '#1f5c36');
    ctx.fillStyle = head;
    roundRect(x + 2, y + 2, w - 4, 52, 12); ctx.fill();
    ctx.fillRect(x + 2, y + 38, w - 4, 16);
    serif(`✓ CATCH #${c.n} COUNTED`, x + w / 2, y + 28, 31, '#fff6dc', 'center');
    // A warm halo behind the fish, the hero of the card.
    const halo = ctx.createRadialGradient(x + w / 2, y + 112, 10, x + w / 2, y + 112, 190);
    halo.addColorStop(0, 'rgba(255,206,130,0.34)');
    halo.addColorStop(1, 'rgba(255,206,130,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + 112, 210, 62, 0, 0, Math.PI * 2); ctx.fill();
    drawFish(ctx, species, x + w / 2, y + 102 + Math.sin(t * 5) * 3, 270, 1, { seed: 5 });
    serif(species.name.toUpperCase(), x + w / 2, y + 176, 34, INK, 'center');
    const rarity = RARITY_STYLE[species.rarity];
    pill(`★ ${species.rarity}`, x + w / 2 - 168, y + 204, 19, rarity.bg, rarity.fg);
    text(`${c.kg.toFixed(2)} kg · worth ${c.value} coins`, x + w / 2 + 58, y + 204, 25, '#ffd968', 'center');
    // The counted proof in one line: catches and day worth, before -> after.
    const best = bestCatch(state);
    const crown = best && best.n === c.n ? '★ BEST OF THE DAY · '
      : c.isNewSpecies ? '★ NEW SPECIES! · ' : '';
    pill(`${crown}CATCHES ${c.n - 1} → ${c.n} · DAY WORTH ${fmt(world.dayWorth() - c.value)} → ${fmt(world.dayWorth())}`,
      x + w / 2, y + 236, 21, 'rgba(10,26,34,0.95)', '#7ddb96');
    splashRings(300, SURFACE_Y + 4, t, 1.2);
  }

  function drawDayEnd(world) {
    const state = world.state;
    const x = 340; const y = 84; const w = 600; const h = 300;
    panel(x, y, w, h);
    const head = ctx.createLinearGradient(0, y, 0, y + 58);
    head.addColorStop(0, '#1d5a70'); head.addColorStop(1, '#123c4c');
    ctx.fillStyle = head;
    roundRect(x + 2, y + 2, w - 4, 58, 12); ctx.fill();
    ctx.fillRect(x + 2, y + 42, w - 4, 18);
    serif('THE DAY IS DONE — 19:00', x + w / 2, y + 31, 29, '#ffe9b8', 'center');
    const best = bestCatch(state);
    text(`CATCHES ${state.ledger.length}`, x + w / 2, y + 100, 30, INK, 'center');
    text(`DAY WORTH ${fmt(world.dayWorth())} coins`, x + w / 2, y + 142, 36, '#7ddb96', 'center');
    if (best) {
      const species = speciesById(best.speciesId);
      drawFish(ctx, species, x + w / 2, y + 206, 220, 1, { seed: 5 });
      text(`★ BEST OF THE DAY: ${species.name} ${best.kg.toFixed(2)} kg · ${best.value}`,
        x + w / 2, y + 256, 23, '#ffd968', 'center');
    }
    text('SPACE — FISH A NEW DAY', x + w / 2, y + h - 24, 21, MUTED, 'center');
  }

  return { drawAim, drawCast, drawWait, drawFight, drawLanded, drawDayEnd };
}
