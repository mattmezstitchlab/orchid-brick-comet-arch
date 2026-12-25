export type InstrumentCode =
  | "jour-j"
  | "compte-a-rebours"
  | "budget"
  | "invites"
  | "confirmations"
  | "cagnotte"
  | "organisation"
  | "prestataires"
  | "musique"
  | "placement"
  | "documents"
  | "souvenirs";

export type Instrument = {
  code: InstrumentCode;
  title: string;
  icon: string;
  heading: string;
  description: string;
  list: string;
  add: string;
  journey: "organiser" | "vivre" | "transmettre";
};

export const instruments: Instrument[] = [
  { code: "jour-j", title: "Jour J", icon: "i-clock", heading: "Vingt-quatre heures, cent quarante-quatre pas.", description: "Le cadran lit les moments, leurs durées, leurs chevauchements et leurs responsables. Un pas fait dix minutes.", list: "Les moments", add: "Ajouter un moment", journey: "vivre" },
  { code: "compte-a-rebours", title: "Compte à rebours", icon: "i-calendar", heading: "Le temps qui reste, sans le déplacer.", description: "Les jours avant le mariage et les actions encore ouvertes. Changer la date ne décale pas les échéances.", list: "Les échéances", add: "Ajouter une action", journey: "vivre" },
  { code: "budget", title: "Budget", icon: "u-budget", heading: "Une enveloppe, des montants déclarés.", description: "Somme des prestataires, reste prévisionnel, coût par invité. Aucun paiement n’est exécuté.", list: "Les postes", add: "Ajouter un prestataire", journey: "organiser" },
  { code: "invites", title: "Invités", icon: "u-association", heading: "Chaque foyer, une seule fois.", description: "Les places invitées nourrissent les confirmations, le placement, les quantités et les accès.", list: "Les foyers", add: "Ajouter un foyer", journey: "organiser" },
  { code: "confirmations", title: "Confirmations", icon: "i-mail", heading: "Présents, absents, en attente.", description: "Une réponse n’est jamais déduite du silence. Elle met à jour les places et le papier.", list: "Les réponses", add: "Ajouter un foyer", journey: "organiser" },
  { code: "cagnotte", title: "Cagnotte", icon: "u-aides", heading: "Des promesses, pas des encaissements.", description: "Le registre additionne les promesses déclarées et les compare à l’objectif. Aucun paiement.", list: "Les promesses", add: "Ajouter une promesse", journey: "vivre" },
  { code: "organisation", title: "Organisation", icon: "i-list", heading: "Qui fait quoi, avant quel jour.", description: "Les actions portent une échéance et un responsable. Le témoin ne voit que les siennes.", list: "Les actions", add: "Ajouter une action", journey: "organiser" },
  { code: "prestataires", title: "Prestataires", icon: "u-activite-pro", heading: "Les maisons, et les moments qu’elles tiennent.", description: "Un prestataire relié à un moment apparaît sur le Jour J. Le montant reste invisible hors des mariés.", list: "Les maisons", add: "Ajouter une maison", journey: "organiser" },
  { code: "musique", title: "Musique", icon: "i-music", heading: "Les morceaux, attachés à un moment.", description: "Une feuille de conduite. Pas de lecteur, pas de playlist distante.", list: "Les morceaux", add: "Ajouter un morceau", journey: "vivre" },
  { code: "placement", title: "Placement", icon: "i-grid", heading: "Une place confirmée, une seule table.", description: "La répartition suit la capacité et la table souhaitée. Elle ne devine pas les affinités.", list: "Les tablées", add: "Régler la capacité", journey: "vivre" },
  { code: "documents", title: "Documents", icon: "i-folder", heading: "Neuf expressions, une signature.", description: "Chaque support est composé depuis la mémoire. Le fichier téléchargé est un instantané.", list: "Les supports", add: "Ouvrir le studio", journey: "organiser" },
  { code: "souvenirs", title: "Souvenirs", icon: "i-image", heading: "Ce que vous choisissez de garder.", description: "Des fragments de texte, repris dans le livre. Aucun envoi automatique.", list: "Les fragments", add: "Ajouter un fragment", journey: "transmettre" },
];

export const instrumentBy = (code: string) => instruments.find((i) => i.code === code);

export const journeys: { id: string; title: string; links: { href: string; title: string; text: string; icon: string }[] }[] = [
  {
    id: "imaginer",
    title: "Imaginer",
    links: [
      { href: "/manifeste", title: "Le manifeste", text: "Une philosophie du mariage, et du temps rendu.", icon: "u-mariage" },
      { href: "/imaginer", title: "Le carnet", text: "Trois atmosphères, une seule mémoire.", icon: "i-image" },
    ],
  },
  {
    id: "composer",
    title: "Composer",
    links: [
      { href: "/studio", title: "Studio", text: "Une signature, neuf expressions.", icon: "i-pencil" },
      { href: "/studio/invitation", title: "Le faire-part", text: "Les mots, la date, le lieu.", icon: "i-mail" },
      { href: "/studio/site", title: "Le site", text: "La journée, sans les coulisses.", icon: "i-globe" },
    ],
  },
  {
    id: "organiser",
    title: "Organiser",
    links: [
      { href: "/instrument/invites", title: "Invités", text: "Les foyers et les places.", icon: "u-association" },
      { href: "/instrument/budget", title: "Budget", text: "L’enveloppe et les montants prévus.", icon: "u-budget" },
      { href: "/instrument/prestataires", title: "Prestataires", text: "Les maisons et leurs moments.", icon: "u-activite-pro" },
      { href: "/instrument/organisation", title: "Préparatifs", text: "Échéances et responsables.", icon: "i-list" },
      { href: "/instrument/documents", title: "Documents", text: "Les neuf supports reliés.", icon: "i-folder" },
    ],
  },
  {
    id: "vivre",
    title: "Vivre",
    links: [
      { href: "/instrument/jour-j", title: "Le Jour J", text: "24 heures, 144 graduations.", icon: "i-clock" },
      { href: "/instrument/compte-a-rebours", title: "Compte à rebours", text: "Les jours, sans déplacer les tâches.", icon: "i-calendar" },
      { href: "/instrument/musique", title: "Musique", text: "Les morceaux et leurs moments.", icon: "i-music" },
      { href: "/instrument/placement", title: "Placement", text: "Une place, une table.", icon: "i-grid" },
      { href: "/instrument/cagnotte", title: "Cagnotte", text: "Promesses déclarées, sans paiement.", icon: "u-aides" },
    ],
  },
  {
    id: "transmettre",
    title: "Transmettre",
    links: [
      { href: "/transmettre", title: "Accès", text: "Invité, témoin, prestataire, organisateur.", icon: "i-link" },
      { href: "/transmettre#memoire", title: "Mémoire", text: "Sauvegarde, phrase secrète, retour à la démonstration.", icon: "i-lock" },
      { href: "/instrument/souvenirs", title: "Souvenirs", text: "Les fragments du livre.", icon: "i-image" },
      { href: "/studio/album", title: "Livre", text: "Le récit composé.", icon: "u-etudes" },
    ],
  },
];

/** Règles locales. Ce n’est pas un modèle distant. */
export function interpret(raw: string): { href: string; title: string; note: string }[] {
  const q = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (q.trim().length < 2) return [];
  const hits: { href: string; title: string; note: string; keys: string[] }[] = [
    { href: "/instrument/jour-j", title: "Ouvrir le Jour J", note: "Les moments et le cadran.", keys: ["jour", "heure", "ceremonie", "planning", "deroule"] },
    { href: "/instrument/invites", title: "Les invités", note: "Ajouter un foyer met à jour les places.", keys: ["invite", "famille", "guest", "personne"] },
    { href: "/instrument/budget", title: "Le budget", note: "Montants déclaratifs, aucun paiement.", keys: ["budget", "euro", "cout", "enveloppe"] },
    { href: "/instrument/musique", title: "La musique", note: "Associer un morceau à un moment.", keys: ["musique", "chanson", "morceau", "bal"] },
    { href: "/instrument/placement", title: "Le placement", note: "Les présences confirmées remplissent les tables.", keys: ["table", "placement", "plan"] },
    { href: "/studio", title: "Le studio", note: "Faire-part, menu, site, à partir de la même signature.", keys: ["faire-part", "fairepart", "invitation", "menu", "couleur", "studio", "papeterie"] },
    { href: "/manifeste", title: "Le manifeste", note: "La philosophie, avant les outils.", keys: ["manifeste", "pourquoi", "philosophie"] },
    { href: "/transmettre", title: "Transmettre", note: "Préparer un accès, sans exposer le budget.", keys: ["lien", "acces", "temoin", "souvenir"] },
  ];
  const found = hits.filter((h) => h.keys.some((k) => q.includes(k)));
  return (found.length ? found : [{ href: "/mariage", title: "Le pupitre", note: "Aucune règle précise. Le pupitre réunit les douze instruments.", keys: [] }]).map(({ href, title, note }) => ({ href, title, note }));
}
