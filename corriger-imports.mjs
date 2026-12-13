// Corrige d'un coup les imports signalés par verifier-imports.mjs.
// Usage, depuis le dossier du frontend :  node corriger-imports.mjs
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const CORRECTIONS = [
  ["src/components/Sectioncategories.jsx", '"../styles/SectionCategories.css"', '"../styles/Sectioncategories.css"'],
  ["src/components/Sectioncourses.jsx", '"../styles/SectionCourses.css"', '"../styles/Sectioncourses.css"'],
  ["src/components/Sectionfeatures.jsx", '"../styles/SectionFeatures.css"', '"../styles/Sectionfeatures.css"'],
  ["src/pages/Contact.jsx", '"../data/contact"', '"../data/Contact"'],
];

for (const [fichier, avant, apres] of CORRECTIONS) {
  if (!existsSync(fichier)) {
    console.log(`? ${fichier} : introuvable (ignoré)`);
    continue;
  }
  const contenu = readFileSync(fichier, "utf8");
  if (!contenu.includes(avant)) {
    console.log(`- ${fichier} : déjà correct`);
    continue;
  }
  writeFileSync(fichier, contenu.split(avant).join(apres), "utf8");
  console.log(`✓ ${fichier} : ${avant} → ${apres}`);
}

// Pagination.css : jamais envoyé à Git
const css = "src/styles/Pagination.css";
if (existsSync(css)) {
  try {
    execSync(`git add "${css}"`, { stdio: "pipe" });
    console.log(`✓ ${css} ajouté à Git`);
  } catch (e) {
    console.log(`✗ ${css} n'a pas pu être ajouté (probablement exclu par un .gitignore) :`);
    console.log("  " + String(e.stderr || e.message).trim());
  }
} else {
  console.log(`✗ ${css} n'existe pas sur ton disque : à créer, ou corrige l'import dans src/components/nosprofil/Pagination.jsx`);
}