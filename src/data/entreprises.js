// Données d'exemple : à remplacer plus tard par un appel à votre API.
export const COMPANIES = [
  {
    id: 1,
    name: "TechNova",
    sector: "Technologie",
    city: "Lyon",
    offers: 12,
    description:
      "Éditeur de logiciels spécialisé dans les applications web et mobiles pour les PME.",
    colors: ["#222468", "#0f766e"],
  },
  {
    id: 2,
    name: "BlueWave",
    sector: "Marketing",
    city: "Paris",
    offers: 8,
    description:
      "Agence de marketing digital : réseaux sociaux, référencement et campagnes publicitaires.",
    colors: ["#12304a", "#6d28d9"],
  },
  {
    id: 3,
    name: "Nexa Group",
    sector: "Finance",
    city: "Bordeaux",
    offers: 5,
    description:
      "Cabinet de conseil en finance d'entreprise, audit et gestion des risques.",
    colors: ["#7c2d12", "#222468"],
  },
  {
    id: 4,
    name: "Altéa Design",
    sector: "Design",
    city: "Nantes",
    offers: 6,
    description:
      "Studio de création graphique et d'identité visuelle pour marques innovantes.",
    colors: ["#0f766e", "#12304a"],
  },
  {
    id: 5,
    name: "Digitalis Santé",
    sector: "Santé",
    city: "Toulouse",
    offers: 4,
    description:
      "Solutions numériques pour le suivi des patients et la gestion des établissements de santé.",
    colors: ["#222468", "#6d28d9"],
  },
  {
    id: 6,
    name: "Orion Labs",
    sector: "Technologie",
    city: "Lille",
    offers: 9,
    description:
      "Laboratoire d'innovation en intelligence artificielle et analyse de données.",
    colors: ["#12304a", "#0f766e"],
  },
  {
    id: 7,
    name: "EduPlus",
    sector: "Éducation",
    city: "Marseille",
    offers: 3,
    description:
      "Plateforme de formation en ligne pour étudiants et jeunes diplômés.",
    colors: ["#7c2d12", "#6d28d9"],
  },
  {
    id: 8,
    name: "Maison Verte",
    sector: "Commerce",
    city: "Lyon",
    offers: 7,
    description:
      "Réseau de boutiques et e-commerce de produits écoresponsables.",
    colors: ["#0f766e", "#222468"],
  },
  {
    id: 9,
    name: "Industria",
    sector: "Industrie",
    city: "Lille",
    offers: 10,
    description:
      "Fabricant de composants industriels et acteur de la transition énergétique.",
    colors: ["#222468", "#7c2d12"],
  },
  {
    id: 10,
    name: "Pixel & Co",
    sector: "Design",
    city: "Paris",
    offers: 5,
    description:
      "Agence de design d'interface et d'expérience utilisateur pour applications mobiles.",
    colors: ["#6d28d9", "#12304a"],
  },
  {
    id: 11,
    name: "FinPulse",
    sector: "Finance",
    city: "Paris",
    offers: 6,
    description:
      "Fintech proposant des outils de paiement et de gestion budgétaire.",
    colors: ["#12304a", "#222468"],
  },
  {
    id: 12,
    name: "Horizon Médias",
    sector: "Marketing",
    city: "Nantes",
    offers: 4,
    description:
      "Société de production de contenus, communication et relations presse.",
    colors: ["#7c2d12", "#0f766e"],
  },
  {
    id: 13,
    name: "Cloudify",
    sector: "Technologie",
    city: "Bordeaux",
    offers: 7,
    description:
      "Hébergement cloud et solutions d'infrastructure pour les entreprises en croissance.",
    colors: ["#222468", "#0f766e"],
  },
  {
    id: 14,
    name: "Studio Lumen",
    sector: "Design",
    city: "Lyon",
    offers: 3,
    description:
      "Studio de motion design et de création visuelle pour le web et la vidéo.",
    colors: ["#6d28d9", "#222468"],
  },
  {
    id: 15,
    name: "Médialia",
    sector: "Marketing",
    city: "Toulouse",
    offers: 5,
    description:
      "Agence de communication spécialisée dans les stratégies de contenu et d'influence.",
    colors: ["#12304a", "#7c2d12"],
  },
  {
    id: 16,
    name: "BioSanté Plus",
    sector: "Santé",
    city: "Lille",
    offers: 6,
    description:
      "Laboratoire de recherche et de développement de dispositifs médicaux innovants.",
    colors: ["#0f766e", "#12304a"],
  },
  {
    id: 17,
    name: "Capital Ouest",
    sector: "Finance",
    city: "Nantes",
    offers: 4,
    description:
      "Société d'investissement accompagnant les start-ups et les PME de l'Ouest.",
    colors: ["#222468", "#12304a"],
  },
  {
    id: 18,
    name: "Savoir Digital",
    sector: "Éducation",
    city: "Paris",
    offers: 8,
    description:
      "Éditeur de solutions numériques pour la formation et l'enseignement supérieur.",
    colors: ["#7c2d12", "#222468"],
  },
  {
    id: 19,
    name: "MécaPro",
    sector: "Industrie",
    city: "Marseille",
    offers: 9,
    description:
      "Bureau d'études et fabricant de pièces mécaniques de précision.",
    colors: ["#12304a", "#0f766e"],
  },
  {
    id: 20,
    name: "Les Halles Connect",
    sector: "Commerce",
    city: "Bordeaux",
    offers: 5,
    description:
      "Marketplace de produits locaux reliant artisans, producteurs et consommateurs.",
    colors: ["#6d28d9", "#0f766e"],
  },
  {
    id: 21,
    name: "CodeFactory",
    sector: "Technologie",
    city: "Nantes",
    offers: 11,
    description:
      "Société de services numériques spécialisée en développement sur mesure.",
    colors: ["#222468", "#6d28d9"],
  },
  {
    id: 22,
    name: "Vision Créative",
    sector: "Design",
    city: "Marseille",
    offers: 3,
    description:
      "Agence de branding et de design d'espaces pour les marques et les événements.",
    colors: ["#7c2d12", "#6d28d9"],
  },
  {
    id: 23,
    name: "AdBoost",
    sector: "Marketing",
    city: "Lille",
    offers: 6,
    description:
      "Régie publicitaire en ligne et outils d'analyse de performance des campagnes.",
    colors: ["#0f766e", "#222468"],
  },
  {
    id: 24,
    name: "MediCare Lab",
    sector: "Santé",
    city: "Paris",
    offers: 7,
    description:
      "Plateforme de télémédecine et de suivi à distance des patients chroniques.",
    colors: ["#12304a", "#6d28d9"],
  },
  {
    id: 25,
    name: "Banque Atlas",
    sector: "Finance",
    city: "Lyon",
    offers: 8,
    description:
      "Banque régionale proposant des services aux particuliers et aux entreprises.",
    colors: ["#222468", "#7c2d12"],
  },
  {
    id: 26,
    name: "GreenFab",
    sector: "Industrie",
    city: "Toulouse",
    offers: 4,
    description:
      "Usine connectée produisant des matériaux recyclés pour le bâtiment.",
    colors: ["#0f766e", "#12304a"],
  },
];

export const SECTORS = [...new Set(COMPANIES.map((c) => c.sector))].sort(
  (a, b) => a.localeCompare(b, "fr"),
);
