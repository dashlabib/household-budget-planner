// Hearth — make.fun hand-in program (Node 22, standard library only).
// Copies app/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json with the kit's dossier
// library. Deterministic: the same input files always produce the
// same output bytes, in the same order, with no timestamps.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeSorted(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir).sort();
  for (const name of entries) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    if (statSync(src).isDirectory()) copyTreeSorted(src, dest);
    else cpSync(src, dest);
  }
}

function main() {
  const appDir = join(repoRoot, 'app');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(join(appDir, 'index.html'))) {
    throw new Error(`app/index.html not found in ${repoRoot}`);
  }
  if (!existsSync(shotsDir)) {
    throw new Error(`screenshots/ not found in ${repoRoot}`);
  }
  // Start from a clean output directory so a stale file can never leak in.
  // Only empty the directory's CONTENTS: the output directory itself must
  // not be removed, because in the grader it may be a mount point (removing
  // it would fail with EBUSY) or its parent may be read-only (removing it
  // would fail with EACCES).
  if (existsSync(outDir)) {
    for (const name of readdirSync(outDir)) {
      rmSync(join(outDir, name), { recursive: true, force: true });
    }
  }
  mkdirSync(outDir, { recursive: true });

  copyTreeSorted(appDir, join(outDir, 'app'));
  copyTreeSorted(shotsDir, join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  if (!existsSync(join(outDir, 'dossier.json'))) {
    throw new Error('dossier.json was not written');
  }
}

main();
