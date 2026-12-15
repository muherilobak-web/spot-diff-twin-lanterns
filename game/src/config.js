// Twin Lanterns — level definitions.
// Every difference is data: a stable id, a centre in panel coordinates
// (the panel is always 560x420), a generous click radius, and a short
// description. The scene painters receive the set of active difference
// ids for the Twin panel and draw the variant for each one, so the two
// panels are identical except for exactly these registered changes.

export const PANEL_W = 560;
export const PANEL_H = 420;
export const HINTS_PER_LEVEL = 3;
export const WRONG_TIME_PENALTY = 5;
export const COMBO_WINDOW_MS = 8000;

export const LEVELS = [
  {
    id: 'market',
    name: 'Night Market',
    scene: 'market',
    timeLimit: 180,
    differences: [
      { id: 'm-lantern', x: 112, y: 102, r: 34, desc: 'A red lantern is missing' },
      { id: 'm-awning', x: 105, y: 178, r: 38, desc: 'The left awning changed colour' },
      { id: 'm-sign', x: 282, y: 122, r: 32, desc: 'The stall number changed' },
      { id: 'm-bulb', x: 392, y: 72, r: 30, desc: 'A string-light bulb is missing' },
      { id: 'm-fruit', x: 182, y: 302, r: 34, desc: 'The melons are gone' },
      { id: 'm-crate', x: 367, y: 352, r: 36, desc: 'A crate moved sideways' },
      { id: 'm-cat', x: 468, y: 348, r: 34, desc: 'The cat changed colour' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    scene: 'harbor',
    timeLimit: 210,
    differences: [
      { id: 'h-lighthouse', x: 82, y: 150, r: 36, desc: 'A lighthouse stripe changed colour' },
      { id: 'h-cloud', x: 468, y: 88, r: 36, desc: 'An extra cloud covers the sun' },
      { id: 'h-birds', x: 372, y: 64, r: 32, desc: 'An extra bird joined the flock' },
      { id: 'h-flag', x: 306, y: 138, r: 30, desc: 'The mast flag changed colour' },
      { id: 'h-sail', x: 258, y: 218, r: 34, desc: 'The sail patch changed colour' },
      { id: 'h-window', x: 438, y: 246, r: 30, desc: 'A lit window went dark' },
      { id: 'h-hull', x: 330, y: 322, r: 36, desc: 'The hull stripe changed colour' },
      { id: 'h-anchor', x: 168, y: 362, r: 32, desc: 'The anchor changed colour' },
      { id: 'h-barrel', x: 502, y: 352, r: 32, desc: 'A barrel is missing' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'Greenhouse',
    scene: 'greenhouse',
    timeLimit: 240,
    differences: [
      { id: 'g-butterfly', x: 148, y: 118, r: 32, desc: 'A butterfly changed colour' },
      { id: 'g-hanging', x: 302, y: 82, r: 34, desc: 'A hanging plant is missing' },
      { id: 'g-pane', x: 452, y: 108, r: 34, desc: 'A glass pane is tinted' },
      { id: 'g-bee', x: 424, y: 158, r: 30, desc: 'An extra bee is buzzing' },
      { id: 'g-sunflower', x: 62, y: 218, r: 32, desc: 'A sunflower changed colour' },
      { id: 'g-apples', x: 282, y: 196, r: 36, desc: 'Apples vanished from the tree' },
      { id: 'g-flowerpot', x: 96, y: 336, r: 32, desc: 'Potted flowers changed colour' },
      { id: 'g-potstripe', x: 188, y: 362, r: 32, desc: 'A pot lost its stripes' },
      { id: 'g-bench', x: 388, y: 332, r: 36, desc: 'The bench cushion changed colour' },
      { id: 'g-can', x: 476, y: 356, r: 32, desc: 'The watering can changed colour' },
      { id: 'g-snail', x: 248, y: 386, r: 30, desc: 'The snail moved along the path' },
    ],
  },
];

export function levelByScene(scene) {
  const i = LEVELS.findIndex((l) => l.scene === scene || l.id === scene);
  return i >= 0 ? i : 0;
}
