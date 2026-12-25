/** Visible words. Engine identifiers stay unchanged. */
const WORDS: Record<string, string> = {
  Planning: "Calendrier",
  Placement: "Plan de table",
  Communication: "Messages",
  Comms: "Messages",
  RSVP: "Réponses des invités",
  Autopilot: "Suivi automatique",
  Convergence: "Trouver une solution",
  Genesis: "Créer mon projet",
  "Jumeau numérique": "Et si…",
  Vault: "Ma sauvegarde",
  "Agents liés": "Voir aussi",
  "Décisions requises": "À vous de choisir",
  "Décisions en attente": "À vous de choisir",
};

export function humanName(value: string): string {
  return WORDS[value] ?? value;
}

export const INSTRUMENT_WORDS = [
  ["Calendrier", "Où en est la journée."],
  ["Invités", "Qui vient, qui hésite."],
  ["Plan de table", "Qui s’assoit avec qui."],
  ["Budget", "Ce qui est prévu, ce qui est engagé."],
  ["Cagnotte", "Ce que les proches offrent."],
  ["Prestataires", "Qui travaille avec vous."],
  ["Contrats", "Ce qui est signé, ce qui attend."],
  ["Logistique", "Les trajets, les horaires, les lieux."],
  ["Musique", "Ce qui se joue, et quand."],
  ["Messages", "Ce que vous dites, à qui."],
  ["Souvenirs", "Ce que vous gardez."],
  ["Sécurité", "Qui peut voir, qui peut modifier."],
] as const;
