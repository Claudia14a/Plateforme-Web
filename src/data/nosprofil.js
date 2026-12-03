// Données d'exemple (profils fictifs) : à remplacer plus tard par votre API.
const PALETTE = [
  ["#222468", "#0f766e"],
  ["#12304a", "#6d28d9"],
  ["#7c2d12", "#222468"],
  ["#0f766e", "#12304a"],
  ["#6d28d9", "#222468"],
];

const RAW = [
  { firstName: "Léa", lastName: "Dubois", field: "Développement web", level: "Licence 3", school: "Université de Lyon", city: "Lyon", skills: ["React", "JavaScript", "Node.js", "Git"], availability: "Dès juin" },
  { firstName: "Karim", lastName: "Benali", field: "Data & Analyse", level: "Master 1", school: "Université de Lille", city: "Lille", skills: ["Python", "SQL", "Power BI"], availability: "Dès juillet" },
  { firstName: "Sofia", lastName: "Alami", field: "Marketing digital", level: "Master 2", school: "Université de Bordeaux", city: "Bordeaux", skills: ["SEO", "Google Ads", "Canva"], availability: "Immédiate" },
  { firstName: "Thomas", lastName: "Girard", field: "Design graphique", level: "Licence 3", school: "École des Arts de Nantes", city: "Nantes", skills: ["Figma", "Illustrator", "Photoshop"], availability: "Dès septembre" },
  { firstName: "Aïcha", lastName: "Diallo", field: "Finance", level: "Master 1", school: "Université Paris-Dauphine", city: "Paris", skills: ["Excel", "Comptabilité", "Analyse financière"], availability: "Dès juin" },
  { firstName: "Hugo", lastName: "Martin", field: "Développement web", level: "Master 2", school: "INSA Toulouse", city: "Toulouse", skills: ["Vue.js", "TypeScript", "Docker", "CI/CD"], availability: "Immédiate" },
  { firstName: "Camille", lastName: "Roux", field: "Ressources humaines", level: "Licence 3", school: "Aix-Marseille Université", city: "Marseille", skills: ["Recrutement", "Droit du travail", "Communication"], availability: "Dès juillet" },
  { firstName: "Yanis", lastName: "Haddad", field: "Data & Analyse", level: "Licence 3", school: "Université de Lyon", city: "Lyon", skills: ["Python", "Pandas", "Tableau"], availability: "Dès juin" },
  { firstName: "Inès", lastName: "Moreau", field: "Marketing digital", level: "Licence 2", school: "Université de Nantes", city: "Nantes", skills: ["Réseaux sociaux", "Rédaction", "Canva"], availability: "Dès septembre" },
  { firstName: "Lucas", lastName: "Petit", field: "Développement web", level: "Licence 2", school: "Université de Lille", city: "Lille", skills: ["HTML", "CSS", "JavaScript"], availability: "Dès juillet" },
  { firstName: "Nadia", lastName: "Cherif", field: "Finance", level: "Master 2", school: "KEDGE Bordeaux", city: "Bordeaux", skills: ["Audit", "Excel", "Contrôle de gestion"], availability: "Immédiate" },
  { firstName: "Paul", lastName: "Lambert", field: "Design graphique", level: "Master 1", school: "Université de Toulouse", city: "Toulouse", skills: ["UI/UX", "Figma", "Motion design"], availability: "Dès juin" },
  { firstName: "Mariam", lastName: "Traoré", field: "Ressources humaines", level: "Master 1", school: "Université Paris Nanterre", city: "Paris", skills: ["Paie", "Recrutement", "SIRH"], availability: "Dès juillet" },
  { firstName: "Antoine", lastName: "Fabre", field: "Data & Analyse", level: "Master 2", school: "Université de Bordeaux", city: "Bordeaux", skills: ["Machine learning", "Python", "SQL"], availability: "Immédiate" },
  { firstName: "Eva", lastName: "Lefèvre", field: "Marketing digital", level: "Master 1", school: "Université de Lille", city: "Lille", skills: ["E-mailing", "Analytics", "Contenu"], availability: "Dès juin" },
  { firstName: "Samir", lastName: "Khelifi", field: "Développement web", level: "Master 1", school: "Aix-Marseille Université", city: "Marseille", skills: ["Angular", "Java", "SQL"], availability: "Dès septembre" },
  { firstName: "Clara", lastName: "Blanc", field: "Design graphique", level: "Licence 2", school: "École des Arts de Nantes", city: "Nantes", skills: ["Photoshop", "Branding", "Illustration"], availability: "Dès juillet" },
  { firstName: "Omar", lastName: "Diop", field: "Finance", level: "Licence 3", school: "Université de Lyon", city: "Lyon", skills: ["Comptabilité", "Excel", "Fiscalité"], availability: "Dès juin" },
  { firstName: "Lina", lastName: "Bouchard", field: "Ressources humaines", level: "Licence 2", school: "Université de Toulouse", city: "Toulouse", skills: ["Communication", "Organisation", "Recrutement"], availability: "Dès septembre" },
  { firstName: "Maxime", lastName: "Rey", field: "Développement web", level: "Licence 3", school: "INSA Toulouse", city: "Toulouse", skills: ["React", "Next.js", "Tailwind"], availability: "Immédiate" },
  { firstName: "Julie", lastName: "Henry", field: "Data & Analyse", level: "Licence 3", school: "Université de Nantes", city: "Nantes", skills: ["Excel", "SQL", "Power BI"], availability: "Dès juillet" },
  { firstName: "Adam", lastName: "Mansouri", field: "Marketing digital", level: "Licence 3", school: "Université de Lyon", city: "Lyon", skills: ["SEO", "Social Ads", "Analytics"], availability: "Dès juin" },
  { firstName: "Océane", lastName: "Faure", field: "Design graphique", level: "Master 2", school: "Université Paris 8", city: "Paris", skills: ["UX research", "Figma", "Prototypage"], availability: "Immédiate" },
  { firstName: "Idriss", lastName: "Camara", field: "Finance", level: "Master 1", school: "Université de Lille", city: "Lille", skills: ["Modélisation", "Excel", "Marchés"], availability: "Dès septembre" },
];

export const PROFILES = RAW.map((profile, index) => ({
  id: index + 1,
  colors: PALETTE[index % PALETTE.length],
  ...profile,
}));

export const FIELDS = [...new Set(PROFILES.map((p) => p.field))].sort((a, b) =>
  a.localeCompare(b, "fr")
);

export const LEVELS = ["Licence 2", "Licence 3", "Master 1", "Master 2"];