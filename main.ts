// Verdant Reach 3D — hand-in program.
// Copies the game and its screenshots into the output directory and
// writes the dossier the judge reads, using the kit's own builder.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(rootDir, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(rootDir, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

// buildDossier reads game/ and screenshots/ from the entry directory
// itself, so it takes the output root rather than the two subfolders.
const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("Verdant Reach 3D handed in: dossier written.");
