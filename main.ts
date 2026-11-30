// Ember Clash — entry program.
// Copies game/ and screenshots/ into the output directory
// (MAKEFUN_OUTPUT_DIR, or ./out when unset) and writes dossier.json
// there with buildDossier from vendor/makefun-game.ts. It never deletes
// or clears the output directory, and two runs write identical bytes.
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import { cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";

// The scorer's own caps: only text_max_bytes shapes the dossier bytes;
// the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files in all, or a path under game/ over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

await mkdir(outDir, { recursive: true });
await cp("game", join(outDir, "game"), { recursive: true });
await cp("screenshots", join(outDir, "screenshots"), { recursive: true });

try {
  const dossier = buildDossier(outDir, caps);
  await writeFile(join(outDir, "dossier.json"), dossier);
  console.log("wrote " + join(outDir, "dossier.json"));
} catch (err) {
  if (err instanceof DossierError) {
    console.error("main.ts: no dossier.json written: " + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
