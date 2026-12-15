// Input: mouse (click to mark, hover for the magnifying lens) and a full
// keyboard scheme (arrow-key reticle, Tab/Q/E to switch panels, Enter or
// Space to mark, H hint, 1/2/3 level, R restart, M mute).

import { PANEL_W, PANEL_H } from './config.js';

function toPanelCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

export function attachInput(handlers) {
  const { canvases, getState, onMark, onHint, onLevel, onRestart, onToggleMute, onInteract } = handlers;

  canvases.forEach((canvas, panelIndex) => {
    canvas.addEventListener('pointermove', (event) => {
      const state = getState();
      const { x, y } = toPanelCoords(canvas, event);
      state.lens = { panel: panelIndex, x, y, visible: true };
      state.cursor.visible = false;
    });
    canvas.addEventListener('pointerleave', () => {
      const state = getState();
      if (state.lens.panel === panelIndex) state.lens.visible = false;
    });
    canvas.addEventListener('pointerdown', (event) => {
      onInteract();
      const { x, y } = toPanelCoords(canvas, event);
      onMark(panelIndex, x, y);
    });
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key;
    const step = event.shiftKey ? 26 : 13;

    if (key === 'Tab' || key === 'q' || key === 'Q' || key === 'e' || key === 'E') {
      event.preventDefault();
      onInteract();
      state.cursor.panel = state.cursor.panel === 0 ? 1 : 0;
      state.cursor.visible = true;
      state.lens.visible = false;
      return;
    }
    if (key.startsWith('Arrow')) {
      event.preventDefault();
      onInteract();
      state.cursor.visible = true;
      state.lens.visible = false;
      if (key === 'ArrowLeft') state.cursor.x -= step;
      if (key === 'ArrowRight') state.cursor.x += step;
      if (key === 'ArrowUp') state.cursor.y -= step;
      if (key === 'ArrowDown') state.cursor.y += step;
      state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, state.cursor.x));
      state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y));
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      onInteract();
      if (state.cursor.visible) onMark(state.cursor.panel, state.cursor.x, state.cursor.y);
      return;
    }
    const lower = key.toLowerCase();
    if (lower === 'h') { onInteract(); onHint(); }
    else if (lower === 'r') { onInteract(); onRestart(); }
    else if (lower === 'm') { onInteract(); onToggleMute(); }
    else if (key === '1' || key === '2' || key === '3') { onInteract(); onLevel(Number(key) - 1); }
  });
}
