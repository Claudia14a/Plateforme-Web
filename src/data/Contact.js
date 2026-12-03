import { Mail, Phone, MapPin, Clock } from "lucide-react";

// Coordonnées d'exemple : à remplacer par les vôtres.
export const CONTACT_INFO = [
  {
    icon: Mail,
    title: "E-mail",
    value: "contact@navikx.com",
    href: "mailto:contact@navikx.com",
    hint: "Réponse sous 24 h ouvrées",
  },
  {
    icon: Phone,
    title: "Téléphone",
    value: "+000 00 00 00 00",
    href: "tel:+000000000000",
    hint: "Du lundi au vendredi",
  },
  {
    icon: MapPin,
    title: "Adresse",
    value: "Votre adresse, Ville, Pays",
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