// The two panels behind B: the catch ledger — every row with its
// fish, rarity tag, weight and value, crowned by the best catch of
// the day — and the tackle shop, seven ladders each showing the next
// tier, its numeric effect and its price. The numbers printed here
// are the numbers the rules use; nothing is decoration.
import { INK, MUTED, fmt } from './paint-kit.js';
import { RARITY_STYLE, speciesById } from './species-table.js';
import { GEAR, LEDGER_BOX, SHOP_BOX } from './tackle-shop.js';
import { bestCatch } from './ledger-shop.js';
import { drawFish } from './fish-art.js';

export function createPanelsPainter(kit) {
  const { ctx, text, serif, pill, panel, roundRect } = kit;

  function drawLedgerPanel(world) {
    const state = world.state;
    const { x, y, w, rowH, headH } = LEDGER_BOX;
    const rows = state.ledger.slice(-7);
    const best = bestCatch(state);
    const h = headH + Math.max(1, rows.length) * rowH + 74;
    panel(x, y, w, h);
    const headGrad = ctx.createLinearGradient(0, y, 0, y + headH);
    headGrad.addColorStop(0, '#1d5a70'); headGrad.addColorStop(1, '#123c4c');
    ctx.fillStyle = headGrad;
    roundRect(x + 2, y + 2, w - 4, headH, 12); ctx.fill();
    ctx.fillRect(x + 2, y + headH - 14, w - 4, 16);
    serif('CATCH LEDGER', x + 20, y + headH / 2, 25, '#ffe9b8');
    text(`DAY WORTH ${fmt(world.dayWorth())}`, x + w - 20, y + headH / 2, 26, '#ffd968', 'right');
    if (rows.length === 0) text('No catches yet — cast a line!', x + 20, y + headH + 26, 22, INK);
    rows.forEach((c, i) => {
      const ry = y + headH + i * rowH + rowH / 2;
      const isBest = best && c.n === best.n;
      if (isBest) {
        ctx.fillStyle = 'rgba(255,180,60,0.30)';
        roundRect(x + 8, ry - rowH / 2 + 1, w - 16, rowH - 2, 8);
        ctx.fill();
      } else if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255,244,220,0.07)';
        ctx.fillRect(x + 8, ry - rowH / 2, w - 16, rowH);
      }
      const species = speciesById(c.speciesId);
      drawFish(ctx, species, x + 56, ry, 54, 1, { seed: 3 });
      text(`#${c.n} ${species.name}`, x + 96, ry, 21, INK);
      const rarity = RARITY_STYLE[species.rarity];
      pill(species.rarity, x + 372, ry, 14, rarity.bg, rarity.fg);
      text(`${c.kg.toFixed(2)} kg`, x + 448, ry, 20, MUTED);
      text(`${c.value}`, x + w - 24, ry, 22, '#7ddb96', 'right');
    });
    const footY = y + headH + Math.max(1, rows.length) * rowH;
    if (best) {
      const species = speciesById(best.speciesId);
      ctx.fillStyle = '#6b4a12';
      roundRect(x + 10, footY + 6, w - 20, 34, 9);
      ctx.fill();
      text(`★ BEST OF THE DAY  #${best.n} ${species.name} ${best.kg.toFixed(2)} kg · ${best.value}`,
        x + w / 2, footY + 24, 20, '#ffe9a8', 'center');
    }
    text(`CATCHES ${state.ledger.length} · COINS TO SPEND ${fmt(state.coins)}`,
      x + 20, y + h - 17, 20, '#8fd8e8');
  }

  function drawShopPanel(world) {
    const state = world.state;
    const { x, y, w, rowH, headH } = SHOP_BOX;
    const h = headH + GEAR.length * rowH + 32;
    panel(x, y, w, h);
    const shopGrad = ctx.createLinearGradient(0, y, 0, y + headH);
    shopGrad.addColorStop(0, '#8a5f16'); shopGrad.addColorStop(1, '#5f410e');
    ctx.fillStyle = shopGrad;
    roundRect(x + 2, y + 2, w - 4, headH, 12); ctx.fill();
    ctx.fillRect(x + 2, y + headH - 14, w - 4, 16);
    serif('TACKLE SHOP', x + 20, y + headH / 2, 25, '#ffe9b8');
    text(`COINS ${fmt(state.coins)}`, x + w - 20, y + headH / 2, 26, '#ffd968', 'right');
    GEAR.forEach((ladder, i) => {
      const ry = y + headH + i * rowH;
      const tier = state.gearTier[ladder.id];
      const current = ladder.tiers[tier];
      const next = ladder.tiers[tier + 1];
      if (i === state.shopCursor) {
        ctx.fillStyle = 'rgba(255,180,60,0.28)';
        roundRect(x + 8, ry + 2, w - 16, rowH - 4, 10); ctx.fill();
        ctx.strokeStyle = '#ffb43c'; ctx.lineWidth = 3;
        roundRect(x + 8, ry + 2, w - 16, rowH - 4, 10); ctx.stroke();
      }
      text(`${ladder.name} · ${current.name}`, x + 20, ry + 13, 19, INK);
      if (next) {
        text(`→ ${next.name} — ${next.effect}`, x + 20, ry + 30, 16.5, MUTED);
        const afford = state.coins >= next.price;
        pill(`${next.price}`, x + w - 58, ry + rowH / 2, 19, afford ? '#2e7d46' : '#5c6a70');
      } else {
        text('best fitted ✓', x + 20, ry + 30, 16.5, '#7ddb96');
      }
    });
    text('↑↓ CHOOSE · ENTER / CLICK BUY · B LEDGER · C BOOK', x + 20, y + h - 16, 17, '#8fd8e8');
  }

  return { drawLedgerPanel, drawShopPanel };
}
