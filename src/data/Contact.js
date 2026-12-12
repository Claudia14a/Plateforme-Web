import { Mail, Phone, MapPin, Clock } from "lucide-react";

// Coordonnées d'exemple : à remplacer par les vôtres.
export const CONTACT_INFO = [
  {
    icon: Mail,
    title: "E-mail",
    value: "marieclaudiarabaosoa@gmail.com",
    href: "marieclaudiarabaosoa@gmail.com",
    hint: "Réponse sous 24 h ouvrées",
  },
  {
    icon: Phone,
    title: "Téléphone",
    value: "+261349876711",
    href: "tel:+261349876711",
    hint: "Du lundi au vendredi",
  },
  {
    icon: MapPin,
    title: "Adresse",
    value: "Lot 0204BH0021, Mahajannga, MADAGASCAR",
    hint: "Sur rendez-vous",
  },
  {
    icon: Clock,
    title: "Horaires",
    value: "Lun – Ven : 9 h – 18 h",
    hint: "Fermé le week-end",
  },
];

export const SUBJECTS = [
  "Question générale",
  "Recherche de stage",
  "Recrutement (entreprise)",
  "Publicité",
  "Support technique",
  "Autre",
];