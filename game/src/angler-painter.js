// The angler on the pier and the tackle in their hands: a rod that
// bends with the load, a line that sags when slack and shivers red
// near the snap point, the bobber, and splash rings where a fish
// breaks the surface.
import { SURFACE_Y } from './day-clock.js';
import { DARK } from './paint-kit.js';

export function createAnglerPainter(kit) {
  const { ctx, roundRect } = kit;

  // ---- angler, rod and line -------------------------------------------

  function rodTip(state, t) {
    const fight = state.fight;
    const bend = fight ? Math.min(1, fight.tension / 110) : state.charging ? state.charge / 160 : 0.12;
    return {
      x: 318 - bend * 46 + Math.sin(t * 7) * (fight && fight.tension > 80 ? 2.5 : 0),
      y: 118 + bend * 52,
      bend,
    };
  }

  function drawAngler(state, t) {
    const feetY = SURFACE_Y - 6;
    const hipX = 196;
    const lean = state.fight ? Math.min(1, state.fight.tension / 110) * 10 : 0;
    ctx.strokeStyle = '#274b43';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hipX, feetY - 58); ctx.lineTo(hipX - 16, feetY - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hipX, feetY - 58); ctx.lineTo(hipX + 22, feetY - 4); ctx.stroke();
    ctx.fillStyle = '#5b3a29';
    ctx.fillRect(hipX - 30, feetY - 10, 28, 10);
    ctx.fillRect(hipX + 10, feetY - 10, 28, 10);
    // Torso: a deep-teal jacket with an amber scarf stripe.
    ctx.fillStyle = '#14586b';
    roundRect(hipX - 20 + lean * 0.4, feetY - 116, 42, 62, 12); ctx.fill();
    ctx.fillStyle = '#e08a2e';
    roundRect(hipX - 20 + lean * 0.4, feetY - 116, 42, 40, 12); ctx.fill();
    ctx.fillStyle = '#ffb43c';
    ctx.fillRect(hipX - 20 + lean * 0.4, feetY - 92, 42, 7);
    // Head and sun hat.
    const headX = hipX + 4 + lean * 0.6;
    const headY = feetY - 134;
    ctx.fillStyle = '#f2b880';
    ctx.beginPath(); ctx.arc(headX, headY, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath(); ctx.ellipse(headX, headY - 10, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(headX, headY - 12, 16, Math.PI, 0); ctx.fill();
    ctx.fillStyle = DARK;
    ctx.beginPath(); ctx.arc(headX + 9, headY - 2, 2.6, 0, Math.PI * 2); ctx.fill();
    // Arms reaching to the rod handle, rod bent by the load.
    const tip = rodTip(state, t);
    const handX = 252 + lean;
    const handY = feetY - 88;
    ctx.strokeStyle = '#14586b';
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(hipX + 14 + lean * 0.4, feetY - 104); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.fillStyle = '#f2b880';
    ctx.beginPath(); ctx.arc(handX, handY, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5b3a29';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(handX - 26, handY + 16);
    ctx.quadraticCurveTo(300, 150 - tip.bend * 10, tip.x, tip.y);
    ctx.stroke();
    ctx.fillStyle = '#c0c8ce';
    ctx.strokeStyle = DARK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(handX + 4, handY + 16, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return tip;
  }

  function drawLine(tip, toX, toY, tensionRatio, t) {
    const sag = 26 * (1 - Math.min(1, tensionRatio)) + 4;
    const vib = tensionRatio > 0.75 ? Math.sin(t * 46) * 2.2 : 0;
    ctx.strokeStyle = tensionRatio > 0.85 ? '#e4572e' : tensionRatio > 0.6 ? '#f0a832' : '#ffffff';
    ctx.lineWidth = 2.4 + tensionRatio * 2.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + toX) / 2, (tip.y + toY) / 2 + sag + vib, toX, toY);
    ctx.stroke();
  }

  function drawBobber(x, y, dip) {
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(x, y + dip, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y + dip, 11, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = DARK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y + dip, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd83d';
    ctx.fillRect(x - 2, y + dip - 20, 4, 10);
  }

  function splashRings(x, y, t, strength = 1) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 3; i += 1) {
      const r = ((t * 46 + i * 22) % 66) * strength;
      ctx.globalAlpha = Math.max(0, 0.85 - r / 80);
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  return { drawAngler, drawLine, drawBobber, splashRings };
}
