// Twin Lanterns entrypoint: copies the game and its screenshots into the
// output directory and writes the dossier the grader reads.
import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(entryDir, folder), join(outputDir, folder), { recursive: true });
}

const dossier = buildDossier(entryDir, { text_max_bytes: 1_572_864 });
writeFileSync(join(outputDir, 'dossier.json'), dossier);

// The grader may read the output as a different user: make every file
// world-readable regardless of the umask this process ran with.
function chmodTree(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) chmodTree(path);
    else chmodSync(path, 0o644);
  }
}
chmodTree(outputDir);
console.log(`Twin Lanterns: wrote game, screenshots and dossier.json (${dossier.length} bytes) to ${outputDir}`);
