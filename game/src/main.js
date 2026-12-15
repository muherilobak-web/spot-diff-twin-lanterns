// Twin Lanterns bootstrap: wires the painters, state, input and HUD
// together, runs the frame loop, and applies the deterministic demo
// staging parameters (scene / found / hint / time / score / combo / win)
// used to capture screenshots of the real game.

import { LEVELS, levelByScene } from './config.js';
import { paintMarket } from './paint-market.js';
import { paintHarbor } from './paint-harbor.js';
import { paintGreenhouse } from './paint-greenhouse.js';
import { makeSceneCanvas, drawPanel } from './render.js';
import {
  createState, remainingCount, registerFind, registerWrong,
  useHint, starRating,
} from './state.js';
import { attachInput } from './input.js';
import {
  playFind, playWrong, playHint, playClick, playWin, playLose,
  setMuted, isMuted,
} from './audio.js';

const PAINTERS = { market: paintMarket, harbor: paintHarbor, greenhouse: paintGreenhouse };

const els = {
  levelName: document.getElementById('level-name'),
  counter: document.getElementById('counter'),
  pips: document.getElementById('pips'),
  timerText: document.getElementById('timer-text'),
  timerBar: document.getElementById('timer-bar'),
  status: document.getElementById('status-line'),
  score: document.getElementById('score'),
  combo: document.getElementById('combo'),
  hintBtn: document.getElementById('hint-btn'),
  restartBtn: document.getElementById('restart-btn'),
  muteBtn: document.getElementById('mute-btn'),
  levelBtns: [...document.querySelectorAll('.level-btn')],
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayStars: document.getElementById('overlay-stars'),
  overlayText: document.getElementById('overlay-text'),
  overlayNext: document.getElementById('overlay-next'),
  overlayAgain: document.getElementById('overlay-again'),
};
const canvases = [document.getElementById('panel-0'), document.getElementById('panel-1')];
const contexts = canvases.map((c) => c.getContext('2d'));

let state = null;
let sceneCanvases = [null, null];
let lastFrame = performance.now();
let interacted = false;

function setStatus(text) { els.status.textContent = text; }

function startLevel(levelIndex, staging = null) {
  state = createState(levelIndex);
  const paint = PAINTERS[state.level.scene];
  const allIds = new Set(state.level.differences.map((d) => d.id));
  sceneCanvases = [makeSceneCanvas(paint, new Set()), makeSceneCanvas(paint, allIds)];
  els.overlay.hidden = true;
  els.levelBtns.forEach((btn, i) => btn.classList.toggle('active', i === levelIndex));
  setStatus('Find every change in the Twin.');
  if (staging) applyStaging(staging);
  refreshHud();
}

function applyStaging(staging) {
  // Demo mode: freeze the clock so a staged scene holds still.
  state.frozen = true;
  const diffs = state.level.differences;
  const foundCount = staging.win ? diffs.length : Math.min(staging.found || 0, diffs.length);
  for (let i = 0; i < foundCount; i++) {
    state.found.add(diffs[i].id);
    state.foundAt.set(diffs[i].id, 0); // settled markers, no pop mid-capture
  }
  if (staging.time != null) state.timeLeft = staging.time;
  if (staging.score != null) state.score = staging.score;
  else if (foundCount > 0) state.score = foundCount * 200 + 250;
  if (staging.combo != null) {
    state.combo = staging.combo;
    state.comboExpiresAt = Number.MAX_SAFE_INTEGER;
  }
  if (staging.hint) {
    const next = diffs.find((d) => !state.found.has(d.id));
    if (next) {
      state.hintTarget = next;
      state.hintUntil = Number.MAX_SAFE_INTEGER;
      state.hintsLeft = Math.max(0, state.hintsLeft - 1);
      state.hintsUsed = 1;
    }
  }
  if (staging.lens) {
    // lens=1 uses a sensible default spot; lens=x,y places it exactly
    // (panel coordinates, on the Twin) so captures can show the zoom.
    state.lens = { panel: 1, x: staging.lens.x, y: staging.lens.y, visible: true };
  }
  if (staging.win) {
    state.status = 'won';
    if (staging.time == null) state.timeLeft = 74;
    showOverlay();
  }
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const left = remainingCount(state);
  els.levelName.textContent = `Level ${state.levelIndex + 1} · ${state.level.name}`;
  els.counter.textContent = left === 1 ? '1 difference left' : `${left} differences left`;
  els.pips.innerHTML = state.level.differences
    .map((d) => `<span class="pip${state.found.has(d.id) ? ' found' : ''}"></span>`)
    .join('');
  els.timerText.textContent = formatTime(state.timeLeft);
  const low = state.timeLeft < 30 && state.status === 'playing';
  els.timerText.classList.toggle('low', low);
  els.timerBar.classList.toggle('low', low);
  els.timerBar.style.width = `${Math.max(0, Math.min(100, (state.timeLeft / state.level.timeLimit) * 100))}%`;
  els.score.textContent = String(state.score);
  if (state.combo >= 2) {
    els.combo.textContent = `x${state.combo}`;
    els.combo.classList.remove('idle');
  } else {
    els.combo.textContent = '—';
    els.combo.classList.add('idle');
  }
  els.hintBtn.textContent = `Hint (${state.hintsLeft})`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.status !== 'playing';
}

function showOverlay() {
  const total = state.level.differences.length;
  if (state.status === 'won') {
    const stars = starRating(state);
    els.overlayTitle.textContent = 'Scene complete!';
    els.overlayStars.innerHTML = '★'.repeat(stars) + '<span class="dim">' + '★'.repeat(3 - stars) + '</span>';
    els.overlayStars.style.display = '';
    els.overlayText.textContent =
      `All ${total} differences found in ${state.level.name} with ${formatTime(state.timeLeft)} to spare. ` +
      `Final score: ${state.score}.`;
    els.overlayNext.style.display = state.levelIndex < LEVELS.length - 1 ? '' : 'none';
    els.overlayAgain.textContent = 'Play again';
  } else {
    els.overlayTitle.textContent = "Time's up!";
    els.overlayStars.style.display = 'none';
    els.overlayText.textContent =
      `You found ${state.found.size} of ${total} differences in ${state.level.name}. ` +
      `Score: ${state.score}. The lanterns are still lit — try again!`;
    els.overlayNext.style.display = 'none';
    els.overlayAgain.textContent = 'Try again';
  }
  els.overlay.hidden = false;
}

function mark(panel, x, y) {
  if (!state || state.status !== 'playing') return;
  const now = performance.now();
  // nearest unfound difference within its click radius (plus a little grace)
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.level.differences) {
    if (state.found.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r + 6 && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best) {
    const points = registerFind(state, best, now);
    playFind(state.combo);
    setStatus(`Found: ${best.desc}. +${points}${state.combo >= 2 ? ` (combo x${state.combo})` : ''}`);
    if (state.status === 'won') { playWin(); showOverlay(); }
  } else {
    // clicking an already-found difference is not a mistake
    const already = state.level.differences.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6,
    );
    if (already) { setStatus('Already found that one.'); refreshHud(); return; }
    registerWrong(state, panel, x, y, now);
    playWrong();
    setStatus('Not a difference — minus 5 seconds.');
    if (state.status === 'lost') { playLose(); showOverlay(); }
  }
  refreshHud();
}

function requestHint() {
  if (!state) return;
  const target = useHint(state, performance.now());
  if (target) {
    playHint();
    setStatus('The amber ring narrows it down…');
  } else if (state.hintsLeft <= 0) {
    setStatus('No hints left on this level.');
  }
  refreshHud();
}

function toggleMute() {
  setMuted(!isMuted());
  els.muteBtn.textContent = isMuted() ? 'Sound: Off' : 'Sound: On';
  if (!isMuted()) playClick();
}

els.hintBtn.addEventListener('click', () => { interacted = true; requestHint(); });
els.restartBtn.addEventListener('click', () => { interacted = true; playClick(); startLevel(state.levelIndex); });
els.muteBtn.addEventListener('click', () => { interacted = true; toggleMute(); });
els.levelBtns.forEach((btn) => {
  btn.addEventListener('click', () => { interacted = true; playClick(); startLevel(Number(btn.dataset.level)); });
});
els.overlayAgain.addEventListener('click', () => { playClick(); startLevel(state.levelIndex); });
els.overlayNext.addEventListener('click', () => {
  playClick();
  startLevel(Math.min(LEVELS.length - 1, state.levelIndex + 1));
});

attachInput({
  canvases,
  getState: () => state,
  onMark: mark,
  onHint: requestHint,
  onLevel: (i) => startLevel(i),
  onRestart: () => startLevel(state.levelIndex),
  onToggleMute: toggleMute,
  onInteract: () => { interacted = true; },
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state) {
    if (state.status === 'playing' && !state.frozen) {
      state.timeLeft -= dt;
      if (state.combo > 0 && now > state.comboExpiresAt) state.combo = 0;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.status = 'lost';
        playLose();
        showOverlay();
      }
      refreshHud();
    }
    state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
    drawPanel(contexts[0], sceneCanvases[0], state, 0, now);
    drawPanel(contexts[1], sceneCanvases[1], state, 1, now);
  }
  requestAnimationFrame(frame);
}

// ---- boot, honouring the demo staging parameters when present ----
const params = new URLSearchParams(window.location.search);
const stagingKeys = ['scene', 'found', 'hint', 'time', 'score', 'combo', 'win', 'lens'];
if (stagingKeys.some((k) => params.has(k))) {
  const num = (k) => (params.has(k) ? Number(params.get(k)) : null);
  const lensParam = params.get('lens');
  let lens = null;
  if (lensParam === '1') lens = { x: 440, y: 240 };
  else if (lensParam && lensParam.includes(',')) {
    const [lx, ly] = lensParam.split(',').map(Number);
    if (Number.isFinite(lx) && Number.isFinite(ly)) lens = { x: lx, y: ly };
  }
  startLevel(levelByScene(params.get('scene') || 'market'), {
    found: num('found') || 0,
    hint: params.get('hint') === '1',
    lens,
    time: num('time'),
    score: num('score'),
    combo: num('combo'),
    win: params.get('win') === '1',
  });
} else {
  startLevel(0);
}
requestAnimationFrame(frame);
