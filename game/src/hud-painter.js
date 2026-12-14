// The interface at the frame's edges, in dark wood and slate with
// amber trim so the lake stays the hero: the top bar (serif title,
// spot, clock, catches, day worth, coins), the ledger strip along
// the bottom, the tension-and-stamina meter during a fight, the spot
// picker cards while aiming, the slim spot strip under the landed
// card, and the one-line control hint.
import {
  DAY_PHASES, PHASE_AIM, PHASE_CAST, PHASE_DAYEND, PHASE_FIGHT,
  PHASE_LANDED, PHASE_WAIT, VIEW, clockText, dayPhaseAt,
} from './day-clock.js';
import { AMBER, INK, MUTED, fmt } from './paint-kit.js';
import { speciesById } from './species-table.js';
import { SPOT_CARDS, SPOT_STRIP, SPOTS } from './spots-table.js';
import { GEAR } from './tackle-shop.js';
import { BAIT_NAMES, biteForecast } from './forecast.js';
import { questRows, speciesCollected } from './quests.js';
import { DEPTHS } from './day-clock.js';

export function createHudPainter(kit) {
  const { ctx, text, serif, measure, pill, panel, roundRect, meter } = kit;

  /** A dark wood/slate bar with grain lines and an amber rule. */
  function bar(y, h, ruleAtBottom) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#1d3540');
    grad.addColorStop(0.5, '#14262f');
    grad.addColorStop(1, '#0d1c24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, VIEW.width, h);
    ctx.strokeStyle = 'rgba(255,214,140,0.10)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 26; i += 1) {
      const gy = y + 8 + ((i * 37) % (h - 14));
      ctx.beginPath();
      ctx.moveTo((i * 173) % VIEW.width, gy);
      ctx.lineTo(((i * 173) % VIEW.width) + 90 + (i % 5) * 26, gy);
      ctx.stroke();
    }
    ctx.fillStyle = AMBER;
    ctx.fillRect(0, ruleAtBottom ? y + h - 3 : y, VIEW.width, 3);
  }

  function drawTopBar(world) {
    const state = world.state;
    bar(0, 56, true);
    // A small rising sun beside the serif title.
    const sunGrad = ctx.createRadialGradient(30, 24, 2, 34, 28, 16);
    sunGrad.addColorStop(0, '#fff3c4');
    sunGrad.addColorStop(1, '#f59a2e');
    ctx.fillStyle = sunGrad;
    ctx.beginPath(); ctx.arc(34, 28, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,180,60,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(34, 28, 18, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    serif('SUNHOOK', 60, 29, 31, '#ffe9b8');
    text(SPOTS[state.spot].name, 268, 29, 22, '#a8d8e8');
    const phase = DAY_PHASES[dayPhaseAt(state.clock)].name;
    text(`${clockText(state.clock)} ${phase}`, 540, 29, 23, '#ffffff', 'center');
    text(`CATCHES ${state.ledger.length}`, 736, 29, 23, '#ffffff', 'center');
    text(`DAY WORTH ${fmt(world.dayWorth())}`, 936, 29, 25, '#ffd968', 'center');
    text(`COINS ${fmt(state.coins)}`, 1256, 29, 23, '#ffffff', 'right');
  }

  function drawLedgerStrip(world) {
    const state = world.state;
    bar(426, 54, false);
    // The counted chip: proof the last catch scored, kept in the strip
    // instead of a banner across the sky.
    let x = 24;
    if (state.banner) {
      const w = measure(state.banner, 20) + 34;
      const grad = ctx.createLinearGradient(0, 435, 0, 471);
      grad.addColorStop(0, '#35854f');
      grad.addColorStop(1, '#1f5c36');
      ctx.fillStyle = grad;
      roundRect(14, 426 + 9, w, 36, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,140,0.6)';
      ctx.lineWidth = 1.6;
      roundRect(14, 426 + 9, w, 36, 18);
      ctx.stroke();
      text(state.banner, 14 + w / 2, 454, 20, '#ffffff', 'center');
      x = 14 + w + 18;
    }
    const last = state.ledger.slice(-2)
      .map((c) => `#${c.n} ${speciesById(c.speciesId).name} ${c.value}`)
      .join('  ·  ');
    const nextGear = GEAR
      .filter((g) => state.gearTier[g.id] < g.tiers.length - 1)
      .map((g) => {
        const next = g.tiers[state.gearTier[g.id] + 1];
        return `${next.name} ${next.price}`;
      })
      .slice(0, 2)
      .join('  ·  ');
    const head = `LEDGER  ${last || 'no catches yet'}   ·   DAY WORTH ${fmt(world.dayWorth())}`;
    const variants = [
      head + (nextGear ? `   ·   SHOP [B]: ${nextGear}` : '   ·   SHOP [B]: best gear fitted'),
      head + (nextGear ? `   ·   SHOP [B]: ${nextGear.split('  ·  ')[0]}` : ''),
      head,
    ];
    const room = VIEW.width - x - 16;
    const line = variants.find((v) => measure(v, 20) <= room) ?? head;
    text(line, x, 454, 20, '#f7ecd4');
  }

  function drawTensionMeter(world) {
    const state = world.state;
    const f = state.fight;
    if (!f) return;
    const snapAt = world.gear('line').snapAt;
    const x = 884; const y = 66; const w = 372; const h = 134;
    panel(x, y, w, h);
    text('TENSION', x + 16, y + 21, 22, INK);
    text(`FISH ${Math.max(0, f.dist).toFixed(0)} m`, x + w - 16, y + 21, 22, INK, 'right');
    const barX = x + 16; const barY = y + 34; const barW = w - 32; const barH = 19;
    const ratio = Math.min(1, f.tension / snapAt);
    meter(barX, barY, barW, barH, ratio,
      ratio > 0.85 ? '#ff6b4a' : ratio > 0.62 ? '#ffb43c' : '#5ec97d',
      18 / snapAt, 80 / snapAt);
    ctx.fillStyle = '#ff5a3c';
    ctx.fillRect(barX + barW - 4, barY - 4, 4, barH + 8);
    text('SNAP', barX + barW - 8, barY + barH / 2 + 1, 14, '#ff8a70', 'right');
    const status = f.jumpT > 0 ? 'IT JUMPS! GIVE LINE!'
      : f.mode === 'surge' ? 'SURGE! RELEASE!'
      : f.mode === 'warn' ? `SURGE INCOMING — STEER ${f.runDir < 0 ? '→' : '←'}`
        : f.mode === 'rest' ? 'TIRED — REEL NOW!'
          : f.tension < 8 ? 'TOO SLACK — REEL!' : 'SAFE — KEEP REELING';
    const color = f.mode === 'surge' ? '#ff8a70' : f.mode === 'warn' ? '#ffb43c' : '#7ddb96';
    text(status, x + 16, y + 68, 19, color);
    // Fish stamina: drains as it is worked, its surges weaken with it.
    text('FISH STAMINA', x + 16, y + 96, 18, INK);
    const stam = Math.round(f.stamina);
    meter(x + 158, y + 88, 146, 16, f.stamina / 100,
      f.stamina < 35 ? '#ff6b4a' : f.stamina < 65 ? '#ffb43c' : '#c99aff');
    text(`${stam}%`, x + w - 16, y + 96, 19, INK, 'right');
    // Fight phase track: where the fish is in calm→warn→surge→rest.
    const phases = [['calm', 'CALM'], ['warn', 'WARN'], ['surge', 'SURGE/JUMP'], ['rest', 'REST']];
    const segW = (w - 32 - 18) / 4;
    phases.forEach(([mode, label], i) => {
      const sx = x + 16 + i * (segW + 6);
      const active = f.mode === mode;
      ctx.fillStyle = active
        ? (mode === 'surge' ? '#b03024' : mode === 'warn' ? '#b45f06' : mode === 'rest' ? '#256b3c' : '#1d5a70')
        : 'rgba(255,244,220,0.14)';
      roundRect(sx, y + 106, segW, 20, 10); ctx.fill();
      text(label, sx + segW / 2, y + 117, 13.5, active ? '#ffffff' : MUTED, 'center');
    });
  }

  /** Bait/depth and quest chips flanking the fight hint. */
  function drawFightChips(world) {
    const state = world.state;
    const bait = BAIT_NAMES[state.gearTier.bait];
    const fav = state.fight && state.fight.species.favBait === state.gearTier.bait;
    pill(`BAIT ${bait}${fav ? ' ♥' : ''} · ${DEPTHS[state.depth].name}`,
      176, 404, 17, 'rgba(16,36,46,0.92)', '#ffe9b8');
    const rows = questRows(state);
    const done = rows.filter((q) => q.claimed).length;
    const paid = rows.filter((q) => q.claimed).reduce((s, q) => s + q.reward, 0);
    pill(`★ QUESTS ${done}/3${paid ? ` (+${paid})` : ''} · BOOK ${speciesCollected(state)}/12`,
      1104, 404, 17, 'rgba(16,36,46,0.92)', '#ffd968');
  }

  /** One dark spot card; `compact` is the landed strip's slim form. */
  function spotCard(world, i, cx, y, w, h, compact) {
    const state = world.state;
    const spot = SPOTS[i];
    const unlocked = world.spotUnlocked(i);
    const here = state.spot === i;
    panel(cx, y, w, h);
    const headH = compact ? 34 : 38;
    const head = ctx.createLinearGradient(0, y, 0, y + headH);
    if (here) { head.addColorStop(0, '#35854f'); head.addColorStop(1, '#1f5c36'); }
    else if (unlocked) { head.addColorStop(0, '#1d5a70'); head.addColorStop(1, '#123c4c'); }
    else { head.addColorStop(0, '#5c574a'); head.addColorStop(1, '#403c33'); }
    ctx.fillStyle = head;
    roundRect(cx + 2, y + 2, w - 4, headH, 12);
    ctx.fill();
    ctx.fillRect(cx + 2, y + headH - 12, w - 4, 14);
    if (here) {
      ctx.strokeStyle = '#ffd968';
      ctx.lineWidth = 3.5;
      roundRect(cx + 2, y + 2, w - 4, h - 4, 13);
      ctx.stroke();
    }
    text(`${i + 1} · ${spot.name}`, cx + 14, y + headH / 2 + 1, compact ? 19 : 20, '#ffffff');
    const tag = here ? '● HERE' : unlocked ? 'OPEN' : 'LOCKED';
    text(tag, cx + w - 14, y + headH / 2 + 1, 16, here ? '#ffe9a8' : '#ffffff', 'right');
    if (!compact) text(spot.blurb, cx + 14, y + 56, 17.5, INK);
    const subY = compact ? y + headH + 22 : y + 79;
    const fc = biteForecast(state, i);
    if (unlocked) {
      text(`${spot.prize} ${fc.weather.icon}${fc.pct}%`,
        cx + 14, subY, compact ? 16 : 15.5, '#8fd8e8');
    } else {
      text(`Unlocks ${spot.unlockCatches} catches (${state.ledger.length}/${spot.unlockCatches}) ${fc.weather.icon}${fc.pct}%`,
        cx + 14, subY, compact ? 16 : 15.5, '#ffab8a');
    }
  }

  /** The three spot cards shown while aiming; click or press 1/2/3. */
  function drawSpotCards(world) {
    const { x, y, w, h, gap } = SPOT_CARDS;
    SPOTS.forEach((spot, i) => spotCard(world, i, x + i * (w + gap), y, w, h, false));
  }

  /** The slim spot strip under the landed card: fish next, or move. */
  function drawSpotStrip(world) {
    const { x, y, w, h, gap } = SPOT_STRIP;
    SPOTS.forEach((spot, i) => spotCard(world, i, x + i * (w + gap), y, w, h, true));
  }

  function drawHint(state) {
    if (state.panel || state.phase === PHASE_LANDED) return;
    const hints = {
      [PHASE_AIM]: '←→ AIM · ↑↓ DEPTH · HOLD SPACE TO CAST · 1/2/3 SPOT · F MAP · C BOOK · B SHOP',
      [PHASE_CAST]: 'CAST AWAY…',
      [PHASE_WAIT]: 'WATCH THE BOBBER — STRIKE ONLY ON BITE!',
      [PHASE_FIGHT]: 'HOLD = REEL · RELEASE ON SURGE · ←→ STEER',
      [PHASE_LANDED]: 'SPACE TO CAST AGAIN',
      [PHASE_DAYEND]: 'SPACE FOR A NEW DAY',
    };
    pill(hints[state.phase], 640, 404, 19, 'rgba(16,36,46,0.92)', '#ffe9b8');
  }

  return {
    drawTopBar, drawLedgerStrip, drawTensionMeter, drawFightChips, drawSpotCards, drawSpotStrip, drawHint,
  };
}
