// Rendering: shared drawing helpers for the painters, plus the per-frame
// panel compositing (scene image, found markers, hint ring, wrong marks,
// keyboard reticle and the magnifying lens).

import { PANEL_W, PANEL_H } from './config.js';

// ---------- small helpers the scene painters share ----------

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function vGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

// Deterministic pseudo-random in [0,1) from an integer seed, so both
// panels scatter stars / cobbles / leaves in exactly the same places.
export function seeded(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- panel compositing ----------

export function makeSceneCanvas(paint, activeDiffs) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  paint(canvas.getContext('2d'), PANEL_W, PANEL_H, activeDiffs);
  return canvas;
}

function drawFoundMarker(ctx, diff, now, foundAt) {
  const age = now - (foundAt || 0);
  const pop = age < 350 ? 1 + 0.55 * (1 - age / 350) : 1;
  const r = 21 * pop;
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffd94d';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 3;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2ee66b';
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r - 5, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  // check mark on a dark disc, offset to the ring's shoulder so the
  // difference inside the ring stays readable
  const cx = diff.x + r - 1;
  const cy = diff.y - r + 1;
  circle(ctx, cx, cy, 9, '#12351f');
  ctx.strokeStyle = '#2ee66b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, cy);
  ctx.lineTo(cx - 1, cy + 3.5);
  ctx.lineTo(cx + 5, cy - 3.5);
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, diff, now) {
  // Deliberately loose and offset: it narrows the search, never pinpoints.
  const cx = diff.x + 16;
  const cy = diff.y - 12;
  const r = 56 + Math.sin(now / 180) * 7;
  ctx.save();
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -now / 40;
  ctx.strokeStyle = '#ffb020';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255,140,0,0.75)';
  ctx.beginPath(); ctx.arc(cx, cy, r - 8, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWrongMark(ctx, mark, now) {
  const left = mark.until - now;
  const alpha = Math.max(0, Math.min(1, left / 400));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const s = 15;
  ctx.beginPath();
  ctx.moveTo(mark.x - s, mark.y - s); ctx.lineTo(mark.x + s, mark.y + s);
  ctx.moveTo(mark.x + s, mark.y - s); ctx.lineTo(mark.x - s, mark.y + s);
  ctx.stroke();
  ctx.restore();
}

function drawLens(ctx, sceneCanvas, x, y) {
  const r = 72;
  const zoom = 1.6;
  const src = (r * 2) / zoom;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(sceneCanvas, x - src / 2, y - src / 2, src, src, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffd94d';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(20,16,40,0.8)';
  ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.stroke();
  // little handle
  line(ctx, x + r * 0.72, y + r * 0.72, x + r * 0.72 + 26, y + r * 0.72 + 26, '#8a5a2b', 9);
  ctx.restore();
}

function drawReticle(ctx, x, y, now) {
  const r = 24 + Math.sin(now / 220) * 2;
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(x - r - 8, y); ctx.lineTo(x - r + 6, y);
  ctx.moveTo(x + r - 6, y); ctx.lineTo(x + r + 8, y);
  ctx.moveTo(x, y - r - 8); ctx.lineTo(x, y - r + 6);
  ctx.moveTo(x, y + r - 6); ctx.lineTo(x, y + r + 8);
  ctx.stroke();
  circle(ctx, x, y, 3, '#ffd94d');
  ctx.restore();
}

// Draw one visible panel: scene, then every overlay that belongs to it.
export function drawPanel(ctx, sceneCanvas, state, panelIndex, now) {
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  if (state.shakePanel === panelIndex && now < state.shakeUntil) {
    const t = (state.shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 18) * 5 * t, 0);
  }
  ctx.drawImage(sceneCanvas, 0, 0);
  ctx.restore();

  ctx.save();
  if (state.shakePanel === panelIndex && now < state.shakeUntil) {
    const t = (state.shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 18) * 5 * t, 0);
  }
  for (const diff of state.level.differences) {
    if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, now, state.foundAt.get(diff.id));
  }
  if (state.hintTarget && now < state.hintUntil && !state.found.has(state.hintTarget.id)) {
    drawHintRing(ctx, state.hintTarget, now);
  }
  for (const mark of state.wrongMarks) {
    if (mark.panel === panelIndex && now < mark.until) drawWrongMark(ctx, mark, now);
  }
  if (state.lens.visible && state.lens.panel === panelIndex && state.status === 'playing') {
    drawLens(ctx, sceneCanvas, state.lens.x, state.lens.y);
  }
  if (state.cursor.visible && state.cursor.panel === panelIndex && state.status === 'playing') {
    drawReticle(ctx, state.cursor.x, state.cursor.y, now);
  }
  ctx.restore();
}
