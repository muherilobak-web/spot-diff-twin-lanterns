// Greenhouse scene painter. `diffs` holds the active difference ids:
// empty for the Original, all eleven for the Twin.

import { rr, circle, ellipse, poly, line, vGradient, seeded, glow } from './render.js';

const GREENS = ['#3f9e4d', '#57b25e', '#2a7a3c', '#7bc950', '#4a9e6e'];

function leafCluster(ctx, x, y, r, seed) {
  for (let i = 0; i < 14; i++) {
    const a = seeded(seed + i * 3) * Math.PI * 2;
    const d = seeded(seed + i * 3 + 1) * r;
    const lx = x + Math.cos(a) * d;
    const ly = y + Math.sin(a) * d * 0.78;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a + 0.6);
    ellipse(ctx, 0, 0, 11 + seeded(seed + i) * 8, 5.5, GREENS[i % GREENS.length]);
    ctx.restore();
  }
}

function flower(ctx, x, y, petal, centre, s = 1) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 4.4 * s, petal);
  }
  circle(ctx, x, y, 4.4 * s, centre);
}

function potPlant(ctx, x, y, potColour, flowerColour, seed, scale = 1) {
  // y is the base of the pot
  leafCluster(ctx, x, y - 34 * scale, 20 * scale, seed);
  if (flowerColour) {
    flower(ctx, x - 12 * scale, y - 42 * scale, flowerColour, '#ffd94d', 0.8 * scale);
    flower(ctx, x + 11 * scale, y - 48 * scale, flowerColour, '#ffd94d', 0.9 * scale);
    flower(ctx, x + 1 * scale, y - 30 * scale, flowerColour, '#fff3d6', 0.7 * scale);
  }
  poly(ctx, [[x - 17 * scale, y - 24 * scale], [x + 17 * scale, y - 24 * scale],
             [x + 12 * scale, y], [x - 12 * scale, y]], potColour);
  rr(ctx, x - 19 * scale, y - 29 * scale, 38 * scale, 8 * scale, 3);
  ctx.fillStyle = potColour; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x - 19 * scale, y - 24 * scale, 38 * scale, 3 * scale);
}

function butterfly(ctx, x, y, wing, spot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ellipse(ctx, -13, -8, 14, 9, wing);
  ellipse(ctx, 13, -8, 14, 9, wing);
  ellipse(ctx, -11, 8, 11, 8, wing);
  ellipse(ctx, 11, 8, 11, 8, wing);
  circle(ctx, -14, -9, 3.4, spot);
  circle(ctx, 14, -9, 3.4, spot);
  circle(ctx, -10, 8, 2.6, spot);
  circle(ctx, 10, 8, 2.6, spot);
  ellipse(ctx, 0, 0, 3.6, 13, '#33302e');
  circle(ctx, 0, -14, 4.4, '#33302e');
  ctx.strokeStyle = '#33302e'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(-8, -26, -13, -25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(8, -26, 13, -25); ctx.stroke();
  ctx.restore();
}

function bee(ctx, x, y) {
  ellipse(ctx, x - 3, y - 9, 8, 5, 'rgba(220,240,255,0.85)');
  ellipse(ctx, x + 6, y - 9, 8, 5, 'rgba(220,240,255,0.7)');
  ellipse(ctx, x, y, 12, 9, '#f2c93c');
  ctx.fillStyle = '#33302e';
  ctx.fillRect(x - 5, y - 8, 4.5, 16);
  ctx.fillRect(x + 3, y - 8, 4.5, 16);
  circle(ctx, x - 11, y - 2, 2, '#33302e');
  // dotted flight trail
  ctx.fillStyle = 'rgba(90,80,60,0.5)';
  for (let i = 1; i <= 4; i++) circle(ctx, x - 16 - i * 9, y + Math.sin(i * 1.4) * 5, 1.7, 'rgba(90,80,60,0.5)');
}

function hangingPlant(ctx, x, y, seed) {
  line(ctx, x, 18, x, y - 16, '#6e5a3a', 2.4);
  line(ctx, x, y - 16, x - 15, y + 2, '#6e5a3a', 2);
  line(ctx, x, y - 16, x + 15, y + 2, '#6e5a3a', 2);
  leafCluster(ctx, x, y - 6, 22, seed);
  poly(ctx, [[x - 18, y], [x + 18, y], [x + 12, y + 24], [x - 12, y + 24]], '#b5542e');
  rr(ctx, x - 20, y - 4, 40, 8, 3); ctx.fillStyle = '#c9653d'; ctx.fill();
  // trailing vines
  ctx.strokeStyle = '#3f9e4d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-14, -5, 6, 15]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 8);
    ctx.quadraticCurveTo(x + dx * 1.5, y + 34, x + dx * 1.2, y + 52 + Math.abs(dx));
    ctx.stroke();
    ellipse(ctx, x + dx * 1.2, y + 54 + Math.abs(dx), 6, 3.6, '#57b25e');
  }
  flower(ctx, x - 10, y - 14, '#ff8fa3', '#ffd94d', 0.75);
  flower(ctx, x + 12, y - 10, '#ffd94d', '#e08a2e', 0.7);
}

export function paintGreenhouse(ctx, W, H, diffs) {
  const has = (id) => diffs.has(id);

  // bright sky seen through the glass
  ctx.fillStyle = vGradient(ctx, 0, H, [[0, '#bfe6f2'], [0.5, '#dff2dc'], [1, '#cfe8c8']]);
  ctx.fillRect(0, 0, W, H);
  glow(ctx, 84, 62, 78, 'rgba(255,240,170,0.85)');
  circle(ctx, 84, 62, 26, '#ffec9e');
  for (const [cx, cy, s] of [[220, 48, 1], [420, 40, 0.8], [520, 84, 0.7]]) {
    ellipse(ctx, cx, cy, 36 * s, 13 * s, 'rgba(255,255,255,0.9)');
    ellipse(ctx, cx + 24 * s, cy + 4 * s, 26 * s, 10 * s, 'rgba(255,255,255,0.85)');
    ellipse(ctx, cx - 26 * s, cy + 5 * s, 24 * s, 9 * s, 'rgba(255,255,255,0.85)');
  }
  // trees outside the glass
  for (let i = 0; i < 9; i++) {
    const tx = 24 + i * 66 + seeded(i * 4) * 18;
    leafCluster(ctx, tx, 238 + seeded(i * 4 + 1) * 26, 34, 500 + i * 17);
  }
  ctx.fillStyle = 'rgba(140,190,140,0.5)';
  ctx.fillRect(0, 258, W, 60);

  // one tinted pane (a difference) — drawn under the mullions
  if (has('g-pane')) {
    ctx.fillStyle = 'rgba(150,90,200,0.42)';
    ctx.fillRect(420, 74, 64, 68);
    poly(ctx, [[420, 142], [452, 74], [472, 74], [440, 142]], 'rgba(255,255,255,0.25)');
  }

  // glasshouse frame: arched roof and mullions
  ctx.strokeStyle = 'rgba(70,110,90,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, H);
  ctx.lineTo(8, 150);
  ctx.quadraticCurveTo(8, 16, W / 2, 12);
  ctx.quadraticCurveTo(W - 8, 16, W - 8, 150);
  ctx.lineTo(W - 8, H);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const mx of [78, 148, 218, 288, 358, 420, 484]) {
    ctx.beginPath();
    ctx.moveTo(mx, H);
    ctx.lineTo(mx, 74 + Math.abs(mx - W / 2) * 0.22);
    ctx.stroke();
  }
  for (const my of [74, 142, 214, 292]) {
    line(ctx, 8, my, W - 8, my, 'rgba(70,110,90,0.55)', 3);
  }
  // sun rays slanting through the panes
  ctx.fillStyle = 'rgba(255,246,190,0.20)';
  poly(ctx, [[60, 0], [150, 0], [300, 330], [190, 330]], 'rgba(255,246,190,0.20)');
  poly(ctx, [[210, 0], [262, 0], [420, 330], [350, 330]], 'rgba(255,246,190,0.15)');

  // floor: terracotta tiles and a stone path
  ctx.fillStyle = vGradient(ctx, 330, H, [[0, '#d9a06a'], [1, '#b97e4a']]);
  ctx.fillRect(0, 330, W, H - 330);
  ctx.strokeStyle = 'rgba(120,72,36,0.45)'; ctx.lineWidth = 2;
  for (let tx = 0; tx <= W; tx += 56) line(ctx, tx, 330, tx - 14, H, 'rgba(120,72,36,0.4)', 2);
  line(ctx, 0, 362, W, 362, 'rgba(120,72,36,0.4)', 2);
  line(ctx, 0, 394, W, 394, 'rgba(120,72,36,0.4)', 2);
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 238 + (i % 2) * 34, 346 + i * 17, 30 - i * 2, 8, '#cbb79a');
    ellipse(ctx, 238 + (i % 2) * 34, 344 + i * 17, 26 - i * 2, 6.5, '#e2d2b2');
  }

  // hanging plants (the middle one missing is a difference)
  hangingPlant(ctx, 176, 78, 61);
  if (!has('g-hanging')) hangingPlant(ctx, 302, 82, 97);
  else line(ctx, 302, 18, 302, 62, '#6e5a3a', 2.4); // bare hook and cord
  hangingPlant(ctx, 424, 78, 131);

  // shelves of small pots, left and right
  const shelf = (x, y, w, seed) => {
    line(ctx, x, y, x + w, y, '#7a4f28', 6);
    line(ctx, x + 8, y, x + 8, y + 26, '#5d3b1e', 5);
    line(ctx, x + w - 8, y, x + w - 8, y + 26, '#5d3b1e', 5);
    const cols = ['#e5484d', '#f2a93b', '#c86dd7', '#2fb3a6', '#ff8fa3'];
    const n = Math.floor(w / 44);
    for (let i = 0; i < n; i++) {
      potPlant(ctx, x + 26 + i * 44, y - 2, ['#b5542e', '#4a7a8a', '#c9653d'][i % 3],
        cols[(i + seed) % cols.length], seed * 31 + i * 13, 0.72);
    }
  };
  shelf(16, 292, 150, 3);
  shelf(408, 268, 140, 7);
  shelf(20, 196, 104, 11);

  // the little apple tree in the middle (vanishing apples are a difference)
  poly(ctx, [[274, 336], [290, 336], [286, 246], [278, 246]], '#7a4f28');
  ctx.strokeStyle = '#7a4f28'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(282, 262); ctx.quadraticCurveTo(248, 232, 232, 206); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(282, 256); ctx.quadraticCurveTo(316, 228, 332, 202); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(282, 250); ctx.quadraticCurveTo(282, 218, 284, 196); ctx.stroke();
  leafCluster(ctx, 282, 196, 62, 211);
  leafCluster(ctx, 238, 216, 38, 223);
  leafCluster(ctx, 328, 214, 38, 239);
  leafCluster(ctx, 282, 158, 40, 251);
  const apples = [[252, 182], [282, 168], [312, 184], [264, 212], [300, 214], [282, 196], [238, 204], [326, 204]];
  apples.forEach(([ax, ay], i) => {
    if (has('g-apples') && i % 2 === 0) return; // half the apples vanish
    circle(ctx, ax, ay, 8, '#d63a42');
    circle(ctx, ax - 2.5, ay - 2.5, 2.4, 'rgba(255,255,255,0.55)');
    line(ctx, ax, ay - 7, ax + 2, ay - 12, '#5d3b1e', 2);
    ellipse(ctx, ax + 6, ay - 11, 5, 2.8, '#57b25e');
  });
  // tree tub
  poly(ctx, [[246, 336], [318, 336], [308, 376], [256, 376]], '#8a5a2b');
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(244, 330, 76, 10);
  ctx.fillRect(252, 354, 60, 5);

  // tall sunflower on the left (its colour is a difference)
  ctx.strokeStyle = '#3f7a34'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(62, 336); ctx.quadraticCurveTo(56, 278, 62, 238); ctx.stroke();
  ellipse(ctx, 44, 292, 16, 7, '#57b25e');
  ellipse(ctx, 82, 272, 16, 7, '#3f9e4d');
  const petal = has('g-sunflower') ? '#e56b8c' : '#f2c93c';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(62 + Math.cos(a) * 19, 218 + Math.sin(a) * 19);
    ctx.rotate(a);
    ellipse(ctx, 0, 0, 11, 5, petal);
    ctx.restore();
  }
  circle(ctx, 62, 218, 15, '#7a4a1e');
  for (let i = 0; i < 12; i++) {
    circle(ctx, 62 + (seeded(i * 3 + 9) - 0.5) * 20, 218 + (seeded(i * 3 + 10) - 0.5) * 20, 1.8, '#54320f');
  }
  potPlant(ctx, 62, 368, '#b5542e', null, 307, 0.9);
  // a second, smaller sunflower beside it
  ctx.strokeStyle = '#3f7a34'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(116, 330); ctx.quadraticCurveTo(112, 292, 118, 268); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ellipse(ctx, 118 + Math.cos(a) * 12, 256 + Math.sin(a) * 12, 7.5, 3.6, '#f2c93c');
  }
  circle(ctx, 118, 256, 9.5, '#7a4a1e');

  // butterflies (one's colour is a difference) and bees (an extra is one)
  if (has('g-butterfly')) butterfly(ctx, 148, 118, '#f28c3c', '#7a3a10');
  else butterfly(ctx, 148, 118, '#4a7dd7', '#dbeafe');
  butterfly(ctx, 486, 206, '#c86dd7', '#f3e2ff');
  bee(ctx, 386, 122);
  bee(ctx, 462, 196);
  if (has('g-bee')) bee(ctx, 424, 158);

  // flower beds along the back
  for (let i = 0; i < 16; i++) {
    const fx = 26 + i * 34 + seeded(i * 6) * 12;
    if (fx > 220 && fx < 350) continue;
    leafCluster(ctx, fx, 330, 15, 400 + i * 7);
    flower(ctx, fx, 318, ['#ff8fa3', '#ffd94d', '#c86dd7', '#f28c3c'][i % 4], '#fff3d6', 0.8);
  }

  // potted flowers bottom-left (their colour is a difference)
  potPlant(ctx, 96, 372, '#4a7a8a', has('g-flowerpot') ? '#9b5de5' : '#ff6b9d', 331, 1.25);
  // the striped pot (losing its stripes is a difference)
  leafCluster(ctx, 188, 318, 26, 347);
  flower(ctx, 172, 306, '#ffd94d', '#e08a2e', 0.9);
  flower(ctx, 204, 302, '#ff8fa3', '#ffd94d', 0.85);
  poly(ctx, [[162, 338], [214, 338], [205, 384], [171, 384]], '#c9653d');
  rr(ctx, 158, 330, 60, 11, 4); ctx.fillStyle = '#b5542e'; ctx.fill();
  if (!has('g-potstripe')) {
    ctx.save();
    poly(ctx, [[162, 338], [214, 338], [205, 384], [171, 384]], '#c9653d');
    ctx.clip();
    ctx.fillStyle = '#f6ead2';
    ctx.fillRect(160, 350, 56, 7);
    ctx.fillRect(160, 366, 56, 7);
    ctx.restore();
  }

  // mushrooms by the tree tub
  for (const [mx, my, s] of [[336, 378, 1], [352, 386, 0.7], [226, 384, 0.8]]) {
    rr(ctx, mx - 4 * s, my - 12 * s, 8 * s, 13 * s, 3);
    ctx.fillStyle = '#f6ead2'; ctx.fill();
    ctx.beginPath();
    ctx.arc(mx, my - 11 * s, 13 * s, Math.PI, 0);
    ctx.fillStyle = '#d6543a'; ctx.fill();
    circle(ctx, mx - 5 * s, my - 17 * s, 2.4 * s, '#fff3d6');
    circle(ctx, mx + 4 * s, my - 20 * s, 2 * s, '#fff3d6');
  }

  // bench with a cushion (the cushion's colour is a difference)
  line(ctx, 338, 352, 338, 386, '#5d3b1e', 7);
  line(ctx, 438, 352, 438, 386, '#5d3b1e', 7);
  rr(ctx, 330, 340, 116, 13, 5); ctx.fillStyle = '#8a5a2b'; ctx.fill();
  for (const by of [302, 318]) {
    rr(ctx, 330, by, 116, 10, 5); ctx.fillStyle = '#96683a'; ctx.fill();
  }
  line(ctx, 336, 296, 336, 344, '#5d3b1e', 6);
  line(ctx, 440, 296, 440, 344, '#5d3b1e', 6);
  rr(ctx, 352, 322, 72, 20, 9);
  ctx.fillStyle = has('g-bench') ? '#5b9e8f' : '#2fb3a6'; // teal softened toward sage
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  for (let bx = 362; bx < 420; bx += 14) circle(ctx, bx, 332, 2.6, 'rgba(255,255,255,0.5)');
  // a book and a cup left on the bench
  rr(ctx, 428, 330, 20, 6, 2); ctx.fillStyle = '#c93b4a'; ctx.fill();
  ctx.fillStyle = '#f6ead2'; ctx.fillRect(430, 331.5, 16, 3);
  rr(ctx, 334, 328, 11, 12, 2); ctx.fillStyle = '#f6ead2'; ctx.fill();
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(347, 334, 4, -Math.PI / 2, Math.PI / 2); ctx.stroke();

  // watering can (its colour is a difference)
  const can = has('g-can') ? '#8a8a52' : '#5e8a6e'; // sage warmed toward olive
  ellipse(ctx, 476, 388, 30, 6, 'rgba(0,0,0,0.18)');
  rr(ctx, 456, 338, 42, 44, 9); ctx.fillStyle = can; ctx.fill();
  ellipse(ctx, 477, 338, 21, 7, can);
  ellipse(ctx, 477, 337, 13, 4.5, 'rgba(0,0,0,0.3)');
  ctx.strokeStyle = can; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(458, 366); ctx.lineTo(428, 344); ctx.stroke();
  ellipse(ctx, 424, 342, 9, 6, can);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(500, 358, 15, -Math.PI / 2.4, Math.PI / 1.8); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(464, 346, 6, 30);
  flower(ctx, 477, 362, 'rgba(255,255,255,0.85)', '#ffd94d', 0.8);
  // droplets from the rose
  ctx.fillStyle = 'rgba(120,190,230,0.85)';
  for (const [dx, dy] of [[414, 356], [408, 368], [418, 374], [404, 382]]) {
    ellipse(ctx, dx, dy, 2.6, 4, 'rgba(120,190,230,0.85)');
  }
  potPlant(ctx, 528, 392, '#b5542e', '#c86dd7', 359, 0.95);

  // the snail on the path (it moves along in the Twin)
  const snailX = has('g-snail') ? 266 : 230;
  ellipse(ctx, snailX, 398, 24, 4.5, 'rgba(0,0,0,0.16)');
  ellipse(ctx, snailX + 4, 392, 20, 7, '#a8c686');
  circle(ctx, snailX + 22, 386, 7, '#a8c686');
  ctx.strokeStyle = '#7a9e5a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  line(ctx, snailX + 24, 380, snailX + 28, 368, '#7a9e5a', 2.4);
  line(ctx, snailX + 19, 380, snailX + 18, 367, '#7a9e5a', 2.4);
  circle(ctx, snailX + 28, 367, 3, '#33302e');
  circle(ctx, snailX + 18, 366, 3, '#33302e');
  circle(ctx, snailX - 6, 380, 15, '#e08a2e');
  ctx.strokeStyle = '#b35f1e'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(snailX - 6, 380, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(snailX - 6, 380, 5, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, snailX - 12, 372, 2.6, '#f6ead2');

  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(40,70,40,0.18)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
