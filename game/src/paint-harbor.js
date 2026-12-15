// Harbor Dawn scene painter. `diffs` holds the active difference ids:
// empty for the Original, all nine for the Twin.

import { rr, circle, ellipse, poly, line, vGradient, seeded, glow } from './render.js';

function cloud(ctx, x, y, s, colour) {
  ctx.fillStyle = colour;
  ellipse(ctx, x, y, 34 * s, 15 * s, colour);
  ellipse(ctx, x - 24 * s, y + 4 * s, 24 * s, 11 * s, colour);
  ellipse(ctx, x + 26 * s, y + 4 * s, 26 * s, 12 * s, colour);
  ellipse(ctx, x + 2 * s, y - 10 * s, 24 * s, 14 * s, colour);
}

function bird(ctx, x, y, s, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function barrel(ctx, x, y, body) {
  rr(ctx, x - 16, y - 38, 32, 40, 8); ctx.fillStyle = body; ctx.fill();
  ctx.fillStyle = 'rgba(40,26,14,0.85)';
  ctx.fillRect(x - 16, y - 30, 32, 4);
  ctx.fillRect(x - 16, y - 12, 32, 4);
  ellipse(ctx, x, y - 38, 16, 5, '#b0824f');
  ctx.strokeStyle = 'rgba(60,36,16,0.6)'; ctx.lineWidth = 1.6;
  line(ctx, x - 7, y - 36, x - 7, y, 'rgba(60,36,16,0.5)', 1.6);
  line(ctx, x + 7, y - 36, x + 7, y, 'rgba(60,36,16,0.5)', 1.6);
}

function house(ctx, x, y, w, h, wall, roof, litWindows, darkSpot) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  poly(ctx, [[x - 6, y], [x + w / 2, y - 34], [x + w + 6, y]], roof);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(x, y + h - 10, w, 10);
  // chimney with a curl of smoke
  ctx.fillStyle = '#8a5a4a';
  ctx.fillRect(x + w - 20, y - 38, 11, 24);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + w - 12, y - 48, 6, Math.PI * 0.2, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w - 6, y - 60, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  // windows
  const cols = Math.max(2, Math.round(w / 24));
  const rows = Math.max(2, Math.round(h / 36));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 12 + c * ((w - 24) / Math.max(1, cols - 1)) - 7;
      const wy = y + 22 + r * ((h - 76) / Math.max(1, rows - 1));
      const isDarkSpot = darkSpot && Math.abs(wx + 7 - darkSpot[0]) < 4 && Math.abs(wy + 9 - darkSpot[1]) < 6;
      const lit = litWindows && !isDarkSpot && seeded(x + r * 13 + c * 7) > 0.3;
      rr(ctx, wx, wy, 14, 18, 2);
      ctx.fillStyle = lit ? '#ffd166' : '#33415e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      line(ctx, wx + 7, wy, wx + 7, wy + 18, 'rgba(255,255,255,0.6)', 1.2);
    }
  }
  // door
  rr(ctx, x + w / 2 - 9, y + h - 34, 18, 34, 8);
  ctx.fillStyle = '#5d3b1e'; ctx.fill();
  circle(ctx, x + w / 2 + 5, y + h - 17, 2, '#ffd94d');
}

function anchorShape(ctx, x, y, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - 30, 9, 0, Math.PI * 2); ctx.stroke();
  line(ctx, x, y - 21, x, y + 26, colour, 7);
  line(ctx, x - 18, y - 8, x + 18, y - 8, colour, 6);
  ctx.beginPath();
  ctx.arc(x, y + 2, 26, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  poly(ctx, [[x - 30, y + 8], [x - 16, y + 2], [x - 22, y + 18]], colour);
  poly(ctx, [[x + 30, y + 8], [x + 16, y + 2], [x + 22, y + 18]], colour);
}

export function paintHarbor(ctx, W, H, diffs) {
  const has = (id) => diffs.has(id);

  // dawn sky
  ctx.fillStyle = vGradient(ctx, 0, 270, [[0, '#7fb2dd'], [0.45, '#c9d9e8'], [0.78, '#f6cf9a'], [1, '#f9b57e']]);
  ctx.fillRect(0, 0, W, 272);
  // sun low on the right (an extra cloud is a difference)
  glow(ctx, 482, 92, 86, 'rgba(255,205,110,0.75)');
  circle(ctx, 482, 92, 30, '#ffd98a');
  circle(ctx, 482, 92, 24, '#ffe9b0');
  cloud(ctx, 150, 52, 0.9, 'rgba(255,244,230,0.92)');
  cloud(ctx, 300, 38, 0.7, 'rgba(255,244,230,0.85)');
  cloud(ctx, 70, 118, 0.62, 'rgba(255,238,224,0.8)');
  if (has('h-cloud')) cloud(ctx, 468, 88, 1.05, 'rgba(255,250,240,0.97)');

  // birds (one extra is a difference)
  const flock = [[318, 84, 0.9], [344, 70, 1.0], [400, 78, 0.95], [424, 58, 0.8], [296, 62, 0.75]];
  for (const [bx, by, bs] of flock) bird(ctx, bx, by, bs, '#33506e');
  if (has('h-birds')) bird(ctx, 372, 64, 1.15, '#33506e');

  // distant headland
  poly(ctx, [[0, 262], [120, 224], [250, 248], [360, 262]], 'rgba(90,120,150,0.55)');
  poly(ctx, [[360, 262], [470, 232], [560, 252], [560, 262]], 'rgba(90,120,150,0.45)');

  // sea
  ctx.fillStyle = vGradient(ctx, 262, H, [[0, '#4a90b8'], [0.5, '#35719c'], [1, '#26587e']]);
  ctx.fillRect(0, 262, W, H - 262);
  // sun glitter path
  for (let i = 0; i < 42; i++) {
    const gy = 268 + seeded(i * 5 + 2) * 92;
    const spread = 14 + (gy - 262) * 0.55;
    const gx = 482 + (seeded(i * 5 + 3) - 0.5) * 2 * spread;
    const len = 8 + seeded(i * 5 + 4) * 22;
    line(ctx, gx - len / 2, gy, gx + len / 2, gy, `rgba(255,214,140,${0.35 + seeded(i) * 0.45})`, 2.4);
  }
  // wave strokes
  for (let i = 0; i < 56; i++) {
    const wx = seeded(i * 9 + 1) * W;
    const wy = 272 + seeded(i * 9 + 2) * 86;
    const len = 14 + seeded(i * 9 + 3) * 26;
    ctx.strokeStyle = `rgba(255,255,255,${0.16 + seeded(i * 9) * 0.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, len / 2, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }

  // harbour houses on the right shore (one dark window is a difference)
  ctx.fillStyle = '#6e7f8a';
  poly(ctx, [[392, 330], [560, 330], [560, 262], [430, 262]], '#7d8b93');
  house(ctx, 404, 212, 68, 104, '#e8d9b8', '#b5542e', true, has('h-window') ? [438, 246] : null);
  house(ctx, 478, 196, 76, 120, '#d9e4ec', '#4a6a8a', true, null);
  house(ctx, 424, 150, 52, 66, '#f0c8a8', '#8a4a5e', true, null);
  // washing line between the houses
  ctx.strokeStyle = 'rgba(60,50,40,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(472, 226); ctx.quadraticCurveTo(496, 238, 520, 224); ctx.stroke();
  const laundry = ['#e5484d', '#f6ead2', '#2fb3a6', '#ffd94d'];
  laundry.forEach((colour, i) => {
    const lx = 478 + i * 11;
    const ly = 229 + Math.sin(i * 1.2) * 2;
    ctx.fillStyle = colour;
    ctx.fillRect(lx, ly, 9, 13);
  });

  // lighthouse on its rocks (one stripe's colour is a difference)
  poly(ctx, [[18, 330], [52, 292], [96, 288], [140, 322], [146, 344], [14, 344]], '#5d6a72');
  poly(ctx, [[40, 318], [76, 296], [112, 314], [120, 340], [34, 340]], '#6e7d85');
  ellipse(ctx, 80, 344, 66, 9, 'rgba(255,255,255,0.35)');
  // tapered tower with bands; the band centred near y=150 is the difference
  const bands = [
    [252, 292, '#e8e2d4'], [218, 252, '#d63a42'], [186, 218, '#e8e2d4'],
    [150, 186, has('h-lighthouse') ? '#1f8a80' : '#d63a42'],
    [118, 150, '#e8e2d4'],
  ];
  for (const [top, bottom, colour] of bands) {
    const tHalf = 17 + (292 - top) * -0.045 + 8;
    const bHalf = 17 + (292 - bottom) * -0.045 + 8;
    poly(ctx, [[82 - tHalf, top], [82 + tHalf, top], [82 + bHalf, bottom], [82 - bHalf, bottom]], colour);
  }
  ctx.strokeStyle = 'rgba(60,50,50,0.35)'; ctx.lineWidth = 1.6;
  line(ctx, 60, 292, 66, 118, 'rgba(60,50,50,0.35)', 1.6);
  line(ctx, 104, 292, 98, 118, 'rgba(60,50,50,0.35)', 1.6);
  // tower windows and door
  for (const wy of [136, 202, 268]) {
    rr(ctx, 76, wy, 12, 16, 5); ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#5d4a3a'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  rr(ctx, 74, 292, 16, 26, 7); ctx.fillStyle = '#5d3b1e'; ctx.fill();
  // gallery and lamp
  ctx.fillStyle = '#33415e';
  ctx.fillRect(58, 108, 48, 9);
  for (let gx = 60; gx < 104; gx += 7) line(ctx, gx, 108, gx, 98, '#33415e', 2);
  line(ctx, 58, 98, 106, 98, '#33415e', 2.4);
  glow(ctx, 82, 90, 40, 'rgba(255,230,150,0.8)');
  rr(ctx, 68, 78, 28, 24, 3); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 2.4; ctx.stroke();
  line(ctx, 82, 78, 82, 102, '#33415e', 2);
  poly(ctx, [[62, 78], [82, 58], [102, 78]], '#b5542e');
  circle(ctx, 82, 56, 3.5, '#33415e');
  // faint light beam
  poly(ctx, [[96, 84], [250, 58], [252, 96], [96, 98]], 'rgba(255,236,170,0.20)');

  // small fishing boat, left of centre
  line(ctx, 196, 240, 196, 308, '#5d3b1e', 4);
  poly(ctx, [[196, 246], [196, 300], [162, 300]], '#f6ead2');
  poly(ctx, [[196, 252], [196, 300], [226, 300]], '#e8d9b8');
  poly(ctx, [[150, 306], [242, 306], [228, 326], [164, 326]], '#4a7a5e');
  ctx.fillStyle = '#f2d13c';
  ctx.fillRect(156, 310, 80, 5);
  ellipse(ctx, 196, 330, 52, 6, 'rgba(255,255,255,0.3)');

  // main sailboat (flag, sail patch and hull stripe are differences)
  line(ctx, 306, 126, 306, 318, '#5d3b1e', 5);
  // flag at the masthead, centred near (306, 138)
  poly(ctx, [[306, 128], [338, 136], [306, 148]], has('h-flag') ? '#2fb3a6' : '#e5484d');
  line(ctx, 306, 128, 306, 148, '#5d3b1e', 3);
  // rigging
  line(ctx, 306, 132, 244, 308, 'rgba(50,40,30,0.55)', 1.6);
  line(ctx, 306, 132, 378, 308, 'rgba(50,40,30,0.55)', 1.6);
  // mainsail (left of mast) with its patch
  poly(ctx, [[300, 150], [300, 302], [232, 302]], '#fdf6e3');
  ctx.strokeStyle = 'rgba(150,130,100,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(300, 150); ctx.lineTo(300, 302); ctx.lineTo(232, 302); ctx.closePath(); ctx.stroke();
  for (let i = 1; i <= 3; i++) {
    const sy = 150 + i * 38;
    line(ctx, 300, sy, 300 - (sy - 150) * 0.45, sy, 'rgba(190,170,140,0.55)', 1.6);
  }
  rr(ctx, 244, 204, 28, 28, 4);
  ctx.fillStyle = has('h-sail') ? '#7a4a9e' : '#e08a2e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.7)'; ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]); ctx.strokeRect(244, 204, 28, 28); ctx.setLineDash([]);
  // jib (right of mast)
  poly(ctx, [[313, 158], [313, 302], [372, 302]], '#f3e6c8');
  ctx.strokeStyle = 'rgba(150,130,100,0.6)';
  ctx.beginPath(); ctx.moveTo(313, 158); ctx.lineTo(313, 302); ctx.lineTo(372, 302); ctx.closePath(); ctx.stroke();
  circle(ctx, 338, 252, 11, '#e5484d');
  circle(ctx, 338, 252, 6, '#fdf6e3');
  // boom and hull
  line(ctx, 228, 304, 376, 304, '#5d3b1e', 5);
  poly(ctx, [[238, 308], [384, 308], [362, 340], [262, 340]], '#8a4a3a');
  poly(ctx, [[246, 316], [376, 316], [368, 328], [254, 328]], has('h-hull') ? '#2fb3a6' : '#f2d13c');
  for (let i = 0; i < 4; i++) circle(ctx, 282 + i * 22, 322, 4.5, '#33415e');
  ellipse(ctx, 310, 344, 78, 7, 'rgba(255,255,255,0.35)');
  // sailor silhouette
  circle(ctx, 352, 288, 7, '#e8b48a');
  poly(ctx, [[344, 284], [360, 284], [356, 276], [348, 276]], '#f2d13c');
  rr(ctx, 345, 294, 14, 16, 4); ctx.fillStyle = '#33506e'; ctx.fill();

  // buoys
  for (const [bx, by, colour] of [[128, 338, '#e5484d'], [420, 342, '#f2a93b']]) {
    poly(ctx, [[bx - 10, by], [bx + 10, by], [bx + 6, by - 16], [bx - 6, by - 16]], colour);
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(bx - 8, by - 9, 16, 4);
    ellipse(ctx, bx, by + 3, 16, 4, 'rgba(255,255,255,0.4)');
  }

  // pier deck across the foreground
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(0, 356, W, H - 356);
  ctx.fillStyle = '#8a683f';
  ctx.fillRect(0, 356, W, 10);
  for (let px = 6; px < W; px += 34) line(ctx, px, 358, px - 8, H, 'rgba(60,40,20,0.55)', 2.4);
  line(ctx, 0, 382, W, 382, 'rgba(60,40,20,0.4)', 2);
  line(ctx, 0, 404, W, 404, 'rgba(60,40,20,0.4)', 2);
  // pier posts with rope
  for (const px of [36, 140, 244, 348, 452]) {
    rr(ctx, px - 6, 330, 12, 34, 3); ctx.fillStyle = '#5d3b1e'; ctx.fill();
    ellipse(ctx, px, 330, 7, 3.5, '#7a4f28');
  }
  ctx.strokeStyle = 'rgba(220,200,160,0.85)'; ctx.lineWidth = 3;
  for (const px of [36, 140, 244, 348]) {
    ctx.beginPath();
    ctx.moveTo(px + 6, 338);
    ctx.quadraticCurveTo(px + 52, 356, px + 98, 338);
    ctx.stroke();
  }
  // lamp posts on the pier
  for (const lx of [92, 404]) {
    line(ctx, lx, 356, lx, 300, '#33415e', 4);
    glow(ctx, lx, 292, 26, 'rgba(255,220,150,0.55)');
    circle(ctx, lx, 292, 8, '#ffe9a8');
    poly(ctx, [[lx - 11, 286], [lx, 276], [lx + 11, 286]], '#33415e');
  }
  // crates of fish and a coiled rope
  rr(ctx, 250, 368, 52, 34, 3); ctx.fillStyle = '#96683a'; ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,16,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(252, 370, 48, 30);
  for (let i = 0; i < 3; i++) {
    const fx = 264 + i * 14;
    ellipse(ctx, fx, 366, 9, 4.5, '#b8cdd8');
    poly(ctx, [[fx + 8, 366], [fx + 14, 361], [fx + 14, 371]], '#8fb0c0');
    circle(ctx, fx - 5, 365, 1.6, '#22303c');
  }
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 4;
  for (const r of [16, 11, 6]) { ctx.beginPath(); ctx.ellipse(330, 392, r + 6, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
  // crab on the deck
  ellipse(ctx, 60, 396, 13, 8, '#d6543a');
  circle(ctx, 44, 388, 6, '#d6543a');
  circle(ctx, 76, 388, 6, '#d6543a');
  circle(ctx, 55, 390, 2, '#22303c');
  circle(ctx, 65, 390, 2, '#22303c');
  ctx.strokeStyle = '#b5542e'; ctx.lineWidth = 2.6;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    line(ctx, 60 + s * 11, 398 + i * 2, 60 + s * (20 + i * 3), 404 + i * 3, '#b5542e', 2.6);
  }

  // the anchor leaning on the pier (its colour is a difference)
  ellipse(ctx, 168, 398, 36, 6, 'rgba(0,0,0,0.22)');
  anchorShape(ctx, 168, 362, has('h-anchor') ? '#a05038' : '#c93b4a'); // crimson dulled to brick

  // barrels at the right end of the pier (one missing is a difference)
  if (!has('h-barrel')) barrel(ctx, 502, 390, '#8a5a2b');
  barrel(ctx, 538, 392, '#7a4f28');
  barrel(ctx, 520, 356, '#96683a');

  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(30,40,70,0.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
