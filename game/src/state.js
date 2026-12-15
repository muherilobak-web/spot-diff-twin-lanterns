// Game state: progress, timer, score and combo for one level run.

import { LEVELS, HINTS_PER_LEVEL, COMBO_WINDOW_MS } from './config.js';

export function createState(levelIndex) {
  const level = LEVELS[levelIndex];
  return {
    levelIndex,
    level,
    found: new Set(),          // difference ids already found
    foundAt: new Map(),        // id -> timestamp, drives the pop animation
    score: 0,
    combo: 0,
    comboExpiresAt: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    timeLeft: level.timeLimit,
    status: 'playing',         // 'playing' | 'won' | 'lost'
    hintTarget: null,          // difference object the hint ring surrounds
    hintUntil: 0,
    wrongMarks: [],            // {panel, x, y, until}
    shakePanel: -1,
    shakeUntil: 0,
    cursor: { panel: 0, x: 280, y: 210, visible: false },
    lens: { panel: -1, x: 0, y: 0, visible: false },
    frozen: false,             // demo/staging mode: timer does not tick
    startedAt: performance.now(),
  };
}

export function remainingDifferences(state) {
  return state.level.differences.filter((d) => !state.found.has(d.id));
}

export function remainingCount(state) {
  return state.level.differences.length - state.found.size;
}

// Register a correct find. Returns the points awarded.
export function registerFind(state, diff, now) {
  state.found.add(diff.id);
  state.foundAt.set(diff.id, now);
  if (now <= state.comboExpiresAt && state.combo > 0) {
    state.combo += 1;
  } else {
    state.combo = 1;
  }
  state.comboExpiresAt = now + COMBO_WINDOW_MS;
  const points = 100 * state.combo;
  state.score += points;
  if (state.hintTarget && state.hintTarget.id === diff.id) state.hintTarget = null;
  if (remainingCount(state) === 0) state.status = 'won';
  return points;
}

export function registerWrong(state, panel, x, y, now) {
  state.wrongMarks.push({ panel, x, y, until: now + 650 });
  state.shakePanel = panel;
  state.shakeUntil = now + 320;
  state.combo = 0;
  state.comboExpiresAt = 0;
  state.score = Math.max(0, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  if (state.timeLeft <= 0 && state.status === 'playing') state.status = 'lost';
}

// Spend a hint on a random remaining difference. Returns it, or null.
export function useHint(state, now) {
  const left = remainingDifferences(state);
  if (state.hintsLeft <= 0 || left.length === 0 || state.status !== 'playing') return null;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintTarget = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = now + 2500;
  return state.hintTarget;
}

// 1-3 stars from time left and hints spent.
export function starRating(state) {
  const frac = state.timeLeft / state.level.timeLimit;
  let stars = 1;
  if (frac > 0.25) stars = 2;
  if (frac > 0.5 && state.hintsUsed === 0) stars = 3;
  else if (frac > 0.65) stars = 3;
  return stars;
}
