// Vérifie que chaque import relatif de src/ correspond EXACTEMENT (majuscules comprises)
// à un fichier suivi par Git. C'est ce que voit Vercel (Linux, sensible à la casse).
// Usage, depuis le dossier du frontend :  node verifier-imports.mjs
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const tracked = new Set(
  execSync("git ls-files", { encoding: "utf8" }).split("\n").map((l) => l.trim()).filter(Boolean)
);
const EXT = ["", ".js", ".jsx", ".ts", ".tsx", ".css", ".json", ".svg", ".png", ".jpg", ".jpeg", ".webp"];
const IMPORT_RE = /(?:import\s+(?:[^'"]*?\s+from\s+)?|import\(\s*|export\s+[^'"]*?\s+from\s+)["'](\.{1,2}\/[^"']+)["']/g;

let problemes = 0;
for (const file of tracked) {
  if (!/^src\/.*\.(jsx?|tsx?)$/.test(file)) continue;
  const source = readFileSync(file, "utf8");
  for (const m of source.matchAll(IMPORT_RE)) {
    const cible = path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1].split("?")[0]));
    const candidats = EXT.flatMap((e) => [cible + e, `${cible}/index${e}`]);
    if (candidats.some((c) => tracked.has(c))) continue;

    const lower = new Map([...tracked].map((t) => [t.toLowerCase(), t]));
    const proche = candidats.map((c) => lower.get(c.toLowerCase())).find(Boolean);
    problemes += 1;
    console.log(`✗ ${file}\n    import "${m[1]}"`);
    console.log(
      proche
        ? `    → le fichier existe sous le nom « ${proche} » (majuscules différentes)`
        : "    → aucun fichier suivi par Git ne correspond (jamais ajouté avec git add ?)"
    );
  }
}
console.log(problemes ? `\n${problemes} problème(s) trouvé(s).` : "✓ Tous les imports relatifs sont corrects.");
process.exit(problemes ? 1 : 0);
