import { Megaphone, Star, Mail, Building2, ClipboardList, Upload, BarChart3 } from "lucide-react";

// Chiffres d'exemple : à remplacer par vos vraies statistiques.
export const STATS = [
  { value: "50K+", label: "Visiteurs par mois" },
  { value: "10K+", label: "Étudiants inscrits" },
  { value: "85 %", label: "Public de 18 à 26 ans" },
  { value: "500+", label: "Entreprises partenaires" },
];

export const FORMATS = [
  {
    icon: Megaphone,
    title: "Bannière à la une",
    text: "Une visibilité maximale sur la page d'accueil, vue par tous les visiteurs.",
  },
  {
    icon: Star,
    title: "Offre sponsorisée",
    text: "Vos offres de stage mises en avant en tête des résultats de recherche.",
  },
  {
    icon: Mail,
    title: "Encart newsletter",
    text: "Un message direct dans la boîte mail de milliers d'étudiants abonnés.",
  },
  {
    icon: Building2,
    title: "Page entreprise premium",
    text: "Une page dédiée pour présenter votre marque, vos valeurs et vos offres.",
  },
];

export const PACKAGES = [
  {
    id: "essentiel",
    name: "Essentiel",
    price: "149 €",
    period: "/ mois",
    description: "Pour démarrer et se faire connaître.",
    features: [
      "Bannière dans la liste des offres",
      "10 000 impressions garanties",
      "Rapport de performance mensuel",
    ],
    popular: false,
  },
  {
    id: "premium",
    name: "Premium",
    price: "399 €",
    period: "/ mois",
    description: "Le meilleur rapport visibilité / budget.",
    features: [
      "Bannière à la une sur l'accueil",
      "Offre de stage sponsorisée",
      "Encart dans la newsletter",
      "50 000 impressions garanties",
      "Rapport hebdomadaire détaillé",
    ],
    popular: true,
  },
  {
    id: "sur-mesure",
    name: "Sur mesure",
    price: "Sur devis",
    period: "",
    description: "Une campagne conçue pour vos objectifs.",
    features: [
      "Campagne multi-formats personnalisée",
      "Page entreprise premium",
      "Accompagnement dédié",
      "Budget et durée adaptés",
    ],
    popular: false,
  },
];

export const STEPS = [
  {
    icon: ClipboardList,
    title: "Choisissez votre formule",
    text: "Sélectionnez le format et la durée qui correspondent à votre budget.",
  },
  {
    icon: Upload,
    title: "Envoyez vos visuels",
    text: "Transmettez votre logo, votre message et vos visuels : nous nous occupons du reste.",
  },
  {
    icon: BarChart3,
    title: "Suivez vos résultats",
    text: "Consultez les statistiques de votre campagne et ajustez-la si besoin.",
  },
];

export const FAQ = [
  {
    question: "Quels formats de publicité proposez-vous ?",
    answer:
      "Nous proposons des bannières à la une, des offres de stage sponsorisées, des encarts dans la newsletter et des pages entreprise premium. Ils peuvent être combinés dans une même campagne.",
  },
  {
    question: "Combien de temps dure une campagne ?",
    answer:
      "Les formules Essentiel et Premium sont mensuelles et renouvelables. Pour une campagne sur mesure, la durée est définie avec vous selon vos objectifs.",
  },
  {
    question: "Puis-je cibler un public précis ?",
    answer:
      "Oui. Vous pouvez cibler par domaine d'études, niveau et ville afin que votre message touche les étudiants les plus pertinents.",
  },
  {
    question: "Comment suivre les résultats de ma campagne ?",
    answer:
      "Vous recevez un rapport de performance avec les impressions, les clics et les candidatures générées. Il est mensuel ou hebdomadaire selon votre formule.",
  },
  {
    question: "Sous quel délai ma publicité est-elle mise en ligne ?",
    answer:
      "Une fois votre demande validée et vos visuels reçus, votre campagne est généralement en ligne sous 48 heures ouvrées.",
  },
];