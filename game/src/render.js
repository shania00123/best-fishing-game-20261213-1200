// Painting SUNHOOK, orchestrated: the scene painter lays the lake,
// the angler painter stands the fisher on the pier, the fight painter
// paints the live phase, the HUD painter frames the edges, and the
// panels painter draws the ledger and shop. This file only decides
// the order — each painter owns its own job.
import {
  PHASE_AIM, PHASE_CAST, PHASE_DAYEND, PHASE_FIGHT, PHASE_LANDED,
  PHASE_WAIT, VIEW,
} from './day-clock.js';
import { createPaintKit } from './paint-kit.js';
import { createScenePainter } from './scene-painter.js';
import { createAnglerPainter } from './angler-painter.js';
import { createFightPainter } from './fight-painter.js';
import { createHudPainter } from './hud-painter.js';
import { createPanelsPainter } from './panels-painter.js';
import { createAtlasPainter } from './atlas-painter.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const kit = createPaintKit(ctx);
  const scene = createScenePainter(kit);
  const angler = createAnglerPainter(kit);
  const fight = createFightPainter(kit, angler);
  const hud = createHudPainter(kit);
  const panels = createPanelsPainter(kit);
  const atlas = createAtlasPainter(kit);

  function draw(world, t) {
    const state = world.state;
    scene.drawBackdrop(state, t);
    scene.drawSpotDressing(state, t);
    const tip = angler.drawAngler(state, t);

    if (state.phase === PHASE_AIM) fight.drawAim(state, t);
    else if (state.phase === PHASE_CAST) fight.drawCast(state, tip);
    else if (state.phase === PHASE_WAIT) fight.drawWait(state, tip, t);
    else if (state.phase === PHASE_FIGHT) fight.drawFight(world, tip, t);
    else if (state.phase === PHASE_LANDED) fight.drawLanded(world, t);
    else if (state.phase === PHASE_DAYEND) fight.drawDayEnd(world);

    hud.drawTopBar(world);
    hud.drawLedgerStrip(world);
    hud.drawTensionMeter(world);
    if (state.phase === PHASE_AIM && state.panel !== 'shop' && state.panel !== 'book') hud.drawSpotCards(world);
    if (state.phase === PHASE_LANDED && !state.panel) {
      hud.drawSpotStrip(world);
      atlas.drawQuestTracker(world);
    }
    if (state.phase === PHASE_FIGHT) hud.drawFightChips(world);
    hud.drawHint(state);

    // Transient messages sit below the spot cards, clear of the action.
    // The counted proof is a chip in the ledger strip, not a banner.
    if (state.messageT > 0 && state.message && !state.panel && state.phase !== PHASE_FIGHT) {
      kit.pill(state.message, 640, 186, 23, 'rgba(16,36,46,0.94)', '#ffe9b8');
    }

    if (state.panel === 'shop' || state.panel === 'book') {
      ctx.fillStyle = 'rgba(8,24,32,0.45)';
      ctx.fillRect(0, 56, VIEW.width, 370);
      if (state.panel === 'book') atlas.drawBookPanel(world);
      else panels.drawLedgerPanel(world);
      panels.drawShopPanel(world);
    } else if (state.panel === 'map') {
      atlas.drawMapPanel(world);
      atlas.drawQuestPanel(world);
    }
    if (state.paused) {
      ctx.fillStyle = 'rgba(10,40,55,0.45)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      kit.pill('PAUSED — P TO RESUME · R RESTART · M MUTE', 640, 240, 30, 'rgba(16,36,46,0.95)', '#ffe9b8');
    }
  }

  return { draw };
}
