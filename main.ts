/* Ember Clash — main.ts
 * Entry program: copies game/ and screenshots/ into the output directory
 * and writes dossier.json there with buildDossier from
 * vendor/makefun-game.ts. Node 22 standard library only.
 * Deterministic: running it twice writes byte-identical output, and it
 * never deletes or clears the output directory. */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(repoRoot, 'out');

function copyTreeSorted(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir).sort();
  for (const name of entries) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const st = statSync(src);
    if (st.isDirectory()) {
      copyTreeSorted(src, dest);
    } else if (st.isFile()) {
      cpSync(src, dest);
    }
  }
}

function main(): void {
  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc)) throw new Error('game/ is missing from the repository');
  if (!existsSync(shotsSrc)) throw new Error('screenshots/ is missing from the repository');

  mkdirSync(outputDir, { recursive: true });
  copyTreeSorted(gameSrc, join(outputDir, 'game'));
  copyTreeSorted(shotsSrc, join(outputDir, 'screenshots'));

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 }
  });
  writeFileSync(join(outputDir, 'dossier.json'), Buffer.from(dossier));
}

main();
