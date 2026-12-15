// Night Market scene painter. `diffs` is the set of active difference ids
// for this panel: empty for the Original, all seven for the Twin.

import { rr, circle, ellipse, poly, line, vGradient, seeded, glow } from './render.js';

function lantern(ctx, x, y, colour, dark) {
  glow(ctx, x, y, 42, 'rgba(255,190,90,0.35)');
  line(ctx, x, y - 46, x, y - 20, 'rgba(20,16,40,0.8)', 2);
  ellipse(ctx, x, y, 19, 23, colour);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (const dx of [-12, -6, 0, 6, 12]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(3, 19 - Math.abs(dx)), 23, 0, -Math.PI / 2 + dx * 0.02, Math.PI / 2 + dx * 0.02);
    ctx.stroke();
  }
  rr(ctx, x - 8, y - 27, 16, 7, 2); ctx.fillStyle = '#3a2a18'; ctx.fill();
  rr(ctx, x - 8, y + 20, 16, 7, 2); ctx.fillStyle = '#3a2a18'; ctx.fill();
  line(ctx, x, y + 27, x, y + 40, '#e8b13c', 3);
  circle(ctx, x, y, 6, 'rgba(255,240,190,0.9)');
}

function awning(ctx, x, y, w, colourA, colourB) {
  // striped trapezoid canopy with a scalloped front edge
  ctx.save();
  poly(ctx, [[x, y + 34], [x + 14, y], [x + w - 14, y], [x + w, y + 34]], colourA);
  ctx.clip();
  ctx.fillStyle = colourB;
  for (let sx = x + 12; sx < x + w; sx += 36) ctx.fillRect(sx, y - 4, 18, 44);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x, y + 26, w, 10);
  ctx.restore();
  for (let sx = x + 11; sx < x + w; sx += 22) {
    ctx.beginPath();
    ctx.arc(sx, y + 34, 11, 0, Math.PI);
    ctx.fillStyle = (Math.round((sx - x) / 22) % 2 === 0) ? colourA : colourB;
    ctx.fill();
  }
  line(ctx, x + 8, y + 34, x + 8, y + 128, '#4a3220', 6);
  line(ctx, x + w - 8, y + 34, x + w - 8, y + 128, '#4a3220', 6);
}

function crate(ctx, x, y, w, h, fill) {
  rr(ctx, x, y, w, h, 3); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,16,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x + 2, y + h / 2, x + w - 2, y + h / 2, 'rgba(60,36,16,0.7)', 2);
  line(ctx, x + 2, y + 2, x + w - 2, y + h - 2, 'rgba(60,36,16,0.45)', 2);
  line(ctx, x + w - 2, y + 2, x + 2, y + h - 2, 'rgba(60,36,16,0.45)', 2);
}

function fruitPile(ctx, x, y, colour, dark, n = 7) {
  const spots = [[-22, 4], [-8, 6], [7, 6], [21, 4], [-15, -6], [0, -8], [15, -6], [0, -18]];
  for (let i = 0; i < Math.min(n, spots.length); i++) {
    circle(ctx, x + spots[i][0], y + spots[i][1], 10, colour);
    circle(ctx, x + spots[i][0] - 3, y + spots[i][1] - 3, 3, 'rgba(255,255,255,0.45)');
    line(ctx, x + spots[i][0], y + spots[i][1] - 9, x + spots[i][0] + 3, y + spots[i][1] - 13, dark, 2);
  }
}

function jar(ctx, x, y, colour) {
  rr(ctx, x - 9, y - 22, 18, 24, 5); ctx.fillStyle = colour; ctx.fill();
  rr(ctx, x - 6, y - 27, 12, 6, 2); ctx.fillStyle = '#caa15a'; ctx.fill();
  rr(ctx, x - 5, y - 16, 4, 12, 2); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
}

function cat(ctx, x, y, fur, dark) {
  // sitting cat, tail curled around its feet
  ctx.strokeStyle = fur; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 16, y + 16, 20, -0.4, 2.4); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 16, y + 16, 20, 1.7, 2.4); ctx.stroke();
  ellipse(ctx, x, y + 8, 20, 26, fur);
  ellipse(ctx, x, y + 16, 12, 17, 'rgba(255,255,255,0.35)');
  circle(ctx, x, y - 24, 16, fur);
  poly(ctx, [[x - 14, y - 32], [x - 12, y - 48], [x - 3, y - 37]], fur);
  poly(ctx, [[x + 14, y - 32], [x + 12, y - 48], [x + 3, y - 37]], fur);
  poly(ctx, [[x - 11, y - 35], [x - 10, y - 43], [x - 5, y - 36]], '#f2a7b8');
  poly(ctx, [[x + 11, y - 35], [x + 10, y - 43], [x + 5, y - 36]], '#f2a7b8');
  circle(ctx, x - 6, y - 25, 2.4, '#1c2430');
  circle(ctx, x + 6, y - 25, 2.4, '#1c2430');
  poly(ctx, [[x - 2, y - 19], [x + 2, y - 19], [x, y - 16]], '#e56b8c');
  ctx.strokeStyle = dark; ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    line(ctx, x + s * 8, y - 18, x + s * 20, y - 20, dark, 1.4);
    line(ctx, x + s * 8, y - 15, x + s * 19, y - 13, dark, 1.4);
  }
  ellipse(ctx, x - 12, y + 32, 9, 5, fur);
  ellipse(ctx, x + 12, y + 32, 9, 5, fur);
  // collar with a bell
  ctx.strokeStyle = '#c93b4a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y - 10, 13, 0.35, Math.PI - 0.35); ctx.stroke();
  circle(ctx, x, y + 2, 4, '#ffd94d');
}

export function paintMarket(ctx, W, H, diffs) {
  const has = (id) => diffs.has(id);

  // night sky
  ctx.fillStyle = vGradient(ctx, 0, H, [[0, '#171a3d'], [0.45, '#2b2350'], [0.75, '#4a2c52'], [1, '#33233d']]);
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const sx = seeded(i * 3 + 1) * W;
    const sy = seeded(i * 3 + 2) * 190;
    const r = 0.8 + seeded(i * 3 + 3) * 1.6;
    circle(ctx, sx, sy, r, `rgba(255,246,214,${0.35 + seeded(i) * 0.6})`);
  }
  // crescent moon
  glow(ctx, 505, 52, 52, 'rgba(255,240,190,0.4)');
  circle(ctx, 505, 52, 24, '#f7e8b8');
  circle(ctx, 516, 45, 21, '#1d1f45');

  // rooftop silhouettes with lit windows
  ctx.fillStyle = '#241b3d';
  const roofs = [[0, 168, 92], [78, 148, 84], [150, 176, 96], [238, 142, 88], [318, 170, 92], [402, 150, 84], [478, 174, 82]];
  for (const [rx, ry, rw] of roofs) {
    ctx.fillRect(rx, ry, rw, 240 - ry);
    poly(ctx, [[rx - 4, ry], [rx + rw / 2, ry - 26], [rx + rw + 4, ry]], '#1c1533');
  }
  for (let i = 0; i < 46; i++) {
    const wx = 8 + seeded(i * 7 + 40) * (W - 20);
    const wy = 150 + seeded(i * 7 + 41) * 78;
    ctx.fillStyle = seeded(i * 7 + 42) > 0.35 ? 'rgba(255,196,92,0.9)' : 'rgba(120,130,180,0.5)';
    ctx.fillRect(wx, wy, 7, 10);
  }

  // string lights: two swags of bulbs (one bulb is a difference)
  const bulbColours = ['#ffd94d', '#ff8fa3', '#7be0d3', '#ffb35c', '#c3a6ff'];
  const swag = (x0, y0, cx, cy, x1, y1, bulbs, skipIndex) => {
    ctx.strokeStyle = 'rgba(15,12,30,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    bulbs.forEach(([bx, by], i) => {
      line(ctx, bx, by - 9, bx, by - 3, 'rgba(15,12,30,0.9)', 2);
      if (i === skipIndex) return; // empty socket stays behind
      glow(ctx, bx, by + 3, 17, 'rgba(255,210,120,0.45)');
      circle(ctx, bx, by + 3, 5.5, bulbColours[i % bulbColours.length]);
      circle(ctx, bx - 2, by + 1, 1.8, 'rgba(255,255,255,0.85)');
    });
  };
  // the bulb at (392, 69) sits on the first swag; its centre is the
  // registered difference point (392, 72)
  swag(-6, 34, 150, 104, 300, 44,
    [[28, 52], [70, 66], [112, 75], [154, 78], [196, 74], [238, 64], [272, 54]], -1);
  swag(300, 44, 432, 112, 566, 30,
    [[330, 56], [362, 64], [392, 69], [424, 68], [458, 60], [494, 48], [528, 38]],
    has('m-bulb') ? 2 : -1);
  swag(-6, 118, 140, 168, 286, 124,
    [[36, 134], [82, 146], [128, 150], [174, 146], [220, 136]], -1);
  swag(286, 124, 424, 172, 566, 112,
    [[330, 138], [376, 148], [422, 148], [468, 140], [514, 126]], -1);

  // hanging lanterns over the left and right stalls
  lantern(ctx, 44, 96, '#2fb3a6', '#1c7a70');
  if (!has('m-lantern')) lantern(ctx, 112, 102, '#e5484d', '#9c2b30');
  else line(ctx, 112, 56, 112, 78, 'rgba(20,16,40,0.8)', 2); // bare hook
  lantern(ctx, 180, 96, '#f2a93b', '#b5761f');
  lantern(ctx, 448, 92, '#c86dd7', '#8e4a9e');
  lantern(ctx, 518, 100, '#e5484d', '#9c2b30');

  // bunting flags between the stalls
  const flagColours = ['#e5484d', '#f2a93b', '#2fb3a6', '#c86dd7', '#ffd94d'];
  ctx.strokeStyle = 'rgba(15,12,30,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(196, 150); ctx.quadraticCurveTo(280, 182, 364, 150); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const fx = 196 + (364 - 196) * t;
    const fy = 150 + 2 * (1 - t) * t * 32;
    poly(ctx, [[fx - 8, fy], [fx + 8, fy], [fx, fy + 17]], flagColours[i % flagColours.length]);
  }

  // ---- stalls ----
  // back boards
  ctx.fillStyle = '#3d2a4a';
  ctx.fillRect(18, 196, 178, 118);
  ctx.fillRect(212, 196, 152, 118);
  ctx.fillRect(386, 196, 158, 118);
  ctx.fillStyle = 'rgba(255,190,110,0.14)';
  ctx.fillRect(18, 196, 178, 118);
  ctx.fillRect(212, 196, 152, 118);
  ctx.fillRect(386, 196, 158, 118);

  // shelves of jars in the centre stall
  for (const shelfY of [238, 276]) {
    line(ctx, 222, shelfY, 354, shelfY, '#5a3d22', 5);
  }
  const jarColours = ['#e5484d', '#f2a93b', '#2fb3a6', '#c86dd7', '#ffd94d', '#7bc950'];
  for (let i = 0; i < 6; i++) jar(ctx, 238 + i * 21, 238, jarColours[i]);
  for (let i = 0; i < 6; i++) jar(ctx, 238 + i * 21, 276, jarColours[(i + 3) % 6]);

  // folded fabrics in the right stall
  const fabric = ['#e5484d', '#2fb3a6', '#f2a93b', '#c86dd7', '#4a7dd7', '#7bc950'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const fx = 402 + col * 46;
      const fy = 214 + row * 30;
      rr(ctx, fx, fy, 40, 24, 4);
      ctx.fillStyle = fabric[(row * 3 + col) % 6]; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(fx + 4, fy + 5, 32, 4);
      ctx.fillRect(fx + 4, fy + 14, 32, 4);
    }
  }
  // hanging scarves
  for (let i = 0; i < 4; i++) {
    const sx = 404 + i * 36;
    poly(ctx, [[sx, 196], [sx + 16, 196], [sx + 13, 232], [sx + 3, 232]], fabric[(i + 2) % 6]);
  }

  // awnings (the left one's colour is a difference)
  awning(ctx, 14, 150, 186, has('m-awning') ? '#1f8a80' : '#d63a42', '#f6ead2');
  awning(ctx, 208, 156, 160, '#7a4a9e', '#f6ead2');
  awning(ctx, 382, 150, 166, '#e08a2e', '#f6ead2');

  // centre hanging sign with the stall number (a difference)
  line(ctx, 252, 96, 252, 104, '#2a1e14', 3);
  line(ctx, 312, 96, 312, 104, '#2a1e14', 3);
  rr(ctx, 238, 104, 88, 40, 7); ctx.fillStyle = '#f6ead2'; ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, 256, 124, 10, '#e5484d');
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★', 256, 125);
  ctx.fillStyle = '#4a2c14';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(has('m-sign') ? 'No. 8' : 'No. 3', 294, 125);

  // small side signs with symbols
  const sideSign = (x, y, symbol, bg) => {
    rr(ctx, x - 17, y - 15, 34, 30, 5); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,10,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(symbol, x, y + 1);
  };
  sideSign(52, 224, '✿', '#2f8a5a');
  sideSign(500, 224, '☾', '#4a5aa8');

  // counters
  for (const [cx, cw] of [[14, 186], [208, 160], [382, 166]]) {
    rr(ctx, cx, 310, cw, 14, 3); ctx.fillStyle = '#7a4f28'; ctx.fill();
    ctx.fillStyle = '#5d3b1e';
    ctx.fillRect(cx + 4, 324, cw - 8, 44);
    ctx.fillStyle = 'rgba(255,220,170,0.18)';
    for (let px = cx + 18; px < cx + cw - 8; px += 26) ctx.fillRect(px, 328, 3, 36);
    // striped cloth hanging on the counter front
    for (let px = cx + 10; px < cx + cw - 14; px += 22) {
      poly(ctx, [[px, 324], [px + 18, 324], [px + 9, 340]], (Math.round(px / 22) % 2) ? '#c93b4a' : '#f6ead2');
    }
  }

  // goods on the left counter: oranges, apples, and the melons (a difference)
  crate(ctx, 28, 288, 62, 24, '#8a5a2b');
  fruitPile(ctx, 59, 288, '#f28c28', '#7a4a12', 8);
  crate(ctx, 98, 288, 56, 24, '#8a5a2b');
  fruitPile(ctx, 126, 288, '#d63a42', '#6e1f24', 7);
  if (!has('m-fruit')) {
    // a pyramid of striped melons centred on (182, 302)
    const melons = [[162, 306], [182, 308], [202, 306], [172, 292], [192, 292], [182, 278]];
    for (const [mx, my] of melons) {
      ellipse(ctx, mx, my, 13, 10, '#3f9e4d');
      ctx.strokeStyle = '#2a6e35'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(mx, my, 6, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(mx, my, 11, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    // empty cloth where the melons were
    rr(ctx, 156, 300, 54, 12, 4); ctx.fillStyle = '#7a6a9e'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(162, 304, 42, 3);
  }

  // centre counter: bowls of spices
  const spices = ['#e0a32e', '#c93b4a', '#7bc950', '#e56b2e'];
  spices.forEach((colour, i) => {
    const bx = 238 + i * 34;
    poly(ctx, [[bx - 15, 310], [bx + 15, 310], [bx + 9, 296], [bx - 9, 296]], '#caa15a');
    ellipse(ctx, bx, 297, 13, 5, colour);
    circle(ctx, bx, 292, 5, colour);
  });
  // right counter: teapots and cups
  for (let i = 0; i < 3; i++) {
    const tx = 420 + i * 44;
    ellipse(ctx, tx, 300, 15, 11, ['#2fb3a6', '#e5484d', '#f2a93b'][i]);
    circle(ctx, tx, 288, 4, '#3a2a18');
    line(ctx, tx + 13, 296, tx + 22, 290, ['#2fb3a6', '#e5484d', '#f2a93b'][i], 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx - 4, 284, 5, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  }

  // ground: cobbles catching the lantern light
  ctx.fillStyle = vGradient(ctx, 368, H, [[0, '#3d2b47'], [1, '#241832']]);
  ctx.fillRect(0, 368, W, H - 368);
  for (let i = 0; i < 70; i++) {
    const gx = seeded(i * 11 + 7) * W;
    const gy = 374 + seeded(i * 11 + 8) * 40;
    ellipse(ctx, gx, gy, 13 + seeded(i) * 10, 4.5, `rgba(190,160,220,${0.1 + seeded(i * 3) * 0.14})`);
  }
  glow(ctx, 110, 392, 120, 'rgba(255,180,90,0.16)');
  glow(ctx, 460, 392, 120, 'rgba(255,150,120,0.14)');

  // barrels and stools
  const barrel = (x, y) => {
    rr(ctx, x - 15, y - 34, 30, 36, 7); ctx.fillStyle = '#7a4f28'; ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(x - 15, y - 27, 30, 4);
    ctx.fillRect(x - 15, y - 10, 30, 4);
    ellipse(ctx, x, y - 34, 15, 5, '#96683a');
  };
  barrel(222, 404);
  barrel(540, 406);
  crate(ctx, 24, 372, 46, 34, '#96683a');
  fruitPile(ctx, 47, 374, '#f2d13c', '#7a6410', 5);

  // the travelling crate (a difference: it shifts right in the Twin)
  const crateX = has('m-crate') ? 382 : 352;
  crate(ctx, crateX - 26, 330, 52, 44, '#a8743c');
  jar(ctx, crateX - 13, 332, '#2fb3a6');
  jar(ctx, crateX + 2, 330, '#e5484d');
  jar(ctx, crateX + 16, 332, '#f2a93b');

  // potted plant by the right stall
  poly(ctx, [[392, 368], [418, 368], [413, 394], [397, 394]], '#b5542e');
  ctx.strokeStyle = '#3f9e4d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(405, 368);
    ctx.quadraticCurveTo(405 + Math.sin(a) * 22, 368 - 24, 405 + Math.sin(a) * 32, 368 - 34 + Math.abs(a) * 14);
    ctx.stroke();
  }
  circle(ctx, 405, 338, 5, '#ff8fa3');
  circle(ctx, 386, 350, 4, '#ffd94d');
  circle(ctx, 424, 350, 4, '#ff8fa3');

  // the cat (its colour is a difference)
  ellipse(ctx, 468, 384, 34, 7, 'rgba(0,0,0,0.3)');
  if (has('m-cat')) cat(ctx, 468, 348, '#cf7434', '#9c5222'); // same ginger, a shade deeper
  else cat(ctx, 468, 348, '#f28c3c', '#b35f1e');

  // warm vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,6,24,0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
