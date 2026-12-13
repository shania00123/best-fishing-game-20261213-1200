// The angler on the dock: hat, scarf, vest, waders, and a rod that bends
// with line tension. Returns the rod tip so the line can be drawn to it.
export function paintAngler(ctx, x, y, bend, reeling, t) {
  ctx.save();
  ctx.translate(x, y);
  const lean = bend * 7 + (reeling ? Math.sin(t * 9) * 1.6 : 0);
  // shadow and legs in waders
  ctx.fillStyle = 'rgba(10,30,40,.35)';
  ctx.beginPath(); ctx.ellipse(4, 4, 44, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3e5a4c';
  ctx.beginPath(); ctx.moveTo(-13, -58); ctx.lineTo(-4, -58); ctx.lineTo(-7, -4); ctx.lineTo(-18, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(4, -58); ctx.lineTo(15, -58); ctx.lineTo(24, -4); ctx.lineTo(12, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2c30';
  ctx.fillRect(-21, -7, 19, 7); ctx.fillRect(10, -7, 21, 7); // boots
  // coat and fishing vest with pockets
  ctx.fillStyle = '#b3542e';
  ctx.beginPath();
  ctx.moveTo(-19 + lean * 0.3, -116); ctx.quadraticCurveTo(0 + lean * 0.4, -126, 20 + lean * 0.3, -114);
  ctx.lineTo(16, -56); ctx.quadraticCurveTo(0, -50, -16, -56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6a34';
  ctx.fillRect(-17 + lean * 0.3, -104, 34, 42);
  ctx.fillStyle = '#75582a';
  for (const [px, py] of [[-14, -100], [2, -100], [-14, -82], [2, -82]]) {
    ctx.fillRect(px + lean * 0.3, py, 13, 14);
    ctx.fillStyle = '#5f4720'; ctx.fillRect(px + lean * 0.3, py, 13, 4); ctx.fillStyle = '#75582a';
  }
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-2 + lean * 0.3, -104, 4, 42); // zip
  // scarf tails in the breeze
  ctx.fillStyle = '#d9a03c';
  ctx.beginPath();
  ctx.moveTo(-6 + lean * 0.4, -118);
  ctx.quadraticCurveTo(-30, -108 + Math.sin(t * 3) * 4, -38, -88 + Math.sin(t * 3 + 1) * 5);
  ctx.quadraticCurveTo(-22, -92, -10, -104); ctx.closePath(); ctx.fill();
  // head, beard, wide-brim hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(2 + lean * 0.5, -132, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#6e4a2c';
  ctx.beginPath(); ctx.arc(6 + lean * 0.5, -124, 11, 0.15, Math.PI - 0.4); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(11 + lean * 0.5, -134, 2, 0, 7); ctx.fill();
  ctx.fillStyle = '#4c6e4e';
  ctx.beginPath(); ctx.ellipse(2 + lean * 0.5, -144, 27, 7, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(2 + lean * 0.5, -146, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d9a03c'; ctx.fillRect(-13 + lean * 0.5, -149, 30, 5);
  // arms reaching to the rod grip
  const gripX = 44 + lean, gripY = -96;
  ctx.strokeStyle = '#b3542e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12 + lean * 0.4, -110); ctx.quadraticCurveTo(34, -104, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8 + lean * 0.4, -96); ctx.quadraticCurveTo(28, -84, gripX - 12, gripY + 9); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(gripX, gripY, 7, 0, 7); ctx.arc(gripX - 12, gripY + 9, 7, 0, 7); ctx.fill();
  // rod: a bending taper with line guides and a brass reel
  const tipX = 196 + lean - bend * 46, tipY = -196 + bend * 74;
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 22, gripY + 14);
  ctx.quadraticCurveTo(gripX + 78, gripY - 62 - bend * 8, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#8a5f30'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(gripX - 22, gripY + 14);
  ctx.quadraticCurveTo(gripX + 78, gripY - 64 - bend * 8, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 1.8;
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    const gx = (1 - f) * (1 - f) * (gripX - 22) + 2 * (1 - f) * f * (gripX + 78) + f * f * tipX;
    const gy = (1 - f) * (1 - f) * (gripY + 14) + 2 * (1 - f) * f * (gripY - 62 - bend * 8) + f * f * tipY;
    ctx.beginPath(); ctx.arc(gx, gy + 5, 4.4 - i * 0.6, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#c9973c';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 16, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a641f';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 16, 5, 0, 7); ctx.fill();
  ctx.restore();
  return { x: x + tipX, y: y + tipY, gripX: x + gripX, gripY: y + gripY };
}
