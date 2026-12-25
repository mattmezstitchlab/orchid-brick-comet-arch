import type { Memory } from "./model.ts";

/** Démonstration nommée. Aucune personne réelle. Remplacée dès la première écriture personnelle. */
export const demonstration: Memory = {
  profile: {
    first: "Camille",
    second: "Gabriel",
    date: "2027-06-26",
    place: "Le jardin de Mont Noir",
    budget: 28000,
    table_size: 8,
    fund_goal: 4000,
    menu: "Tomates anciennes et huile d’olive\nVolaille rôtie, légumes du jardin\nFromages affinés\nFruits rouges",
  },
  identity: {
    palette: "olive",
    dedication: "Nous vous invitons à partager une journée lente, dehors, avec les personnes qui comptent.",
    editorial: { kind: "composition", columns: 12, gap: 8, scale: 100 },
  },
  moments: [
    { id: "preparatifs", title: "Préparatifs", time: "10:00", duration: 90, place: "Maison", lane: "Coulisses", vendor_id: "fleuriste" },
    { id: "accueil", title: "Accueil des proches", time: "14:30", duration: 40, place: "Allée", lane: "Accueil", vendor_id: "" },
    { id: "ceremonie", title: "Cérémonie", time: "15:30", duration: 45, place: "Jardin", lane: "Célébration", vendor_id: "officiant" },
    { id: "photos", title: "Photographies", time: "15:40", duration: 50, place: "Verger", lane: "Coulisses", vendor_id: "photo" },
    { id: "vin", title: "Vin d’honneur", time: "16:30", duration: 90, place: "Terrasse", lane: "Réception", vendor_id: "traiteur" },
    { id: "diner", title: "Dîner", time: "19:30", duration: 120, place: "Orangerie", lane: "Réception", vendor_id: "traiteur" },
    { id: "bal", title: "Ouverture du bal", time: "22:00", duration: 150, place: "Orangerie", lane: "Fête", vendor_id: "musique" },
    { id: "fin", title: "Dernière danse", time: "00:30", duration: 30, place: "Orangerie", lane: "Fête", vendor_id: "musique" },
  ],
  guests: [
    { id: "martin", title: "Famille Martin", count: 8, confirmed: 6, declined: 1, table: 1 },
    { id: "camille", title: "Amis de Camille", count: 6, confirmed: 4, declined: 0, table: 2 },
    { id: "gabriel", title: "Amis de Gabriel", count: 5, confirmed: 5, declined: 0, table: 2 },
    { id: "temoins", title: "Les témoins", count: 4, confirmed: 4, declined: 0, table: 1 },
    { id: "reserve", title: "Invitations à attribuer", count: 6, confirmed: 0, declined: 0, table: 3 },
  ],
  vendors: [
    { id: "traiteur", title: "Table du jardin", category: "Traiteur", amount: 9800, status: "Confirmé" },
    { id: "photo", title: "Atelier Lumière", category: "Photographie", amount: 2400, status: "Confirmé" },
    { id: "fleuriste", title: "Branche vive", category: "Fleurs", amount: 1600, status: "En discussion" },
    { id: "musique", title: "Quartet Nord", category: "Musique", amount: 1800, status: "Confirmé" },
    { id: "officiant", title: "Officiant", category: "Cérémonie", amount: 450, status: "Confirmé" },
    { id: "lieu", title: "Mont Noir", category: "Lieu", amount: 6200, status: "Confirmé" },
  ],
  tasks: [
    { id: "menu", title: "Arrêter le menu", due: "2027-03-12", role: "Mariés", done: true },
    { id: "programme", title: "Relire le programme", due: "2027-05-20", role: "Témoin", done: false },
    { id: "plan", title: "Valider le plan de table", due: "2027-06-10", role: "Mariés", done: false },
    { id: "signal", title: "Poser la signalétique", due: "2027-06-26", role: "Organisateur", done: false },
    { id: "playlist", title: "Confirmer les morceaux", due: "2027-06-01", role: "Témoin", done: false },
  ],
  tracks: [
    { id: "clair", title: "Clair de lune", artist: "Claude Debussy", moment_id: "ceremonie" },
    { id: "entree", title: "La mer", artist: "Charles Trenet", moment_id: "vin" },
    { id: "bal", title: "Le premier pas", artist: "Quartet Nord", moment_id: "bal" },
  ],
  pledges: [
    { id: "p1", title: "Les témoins", amount: 400 },
    { id: "p2", title: "Famille Martin", amount: 800 },
  ],
  documents: [
    { id: "d-invitation", title: "Faire-part", kind: "invitation" },
    { id: "d-site", title: "Site de mariage", kind: "site" },
    { id: "d-menu", title: "Menu", kind: "menu" },
    { id: "d-place", title: "Marque-places", kind: "place" },
    { id: "d-signal", title: "Signalétique", kind: "signaletique" },
    { id: "d-programme", title: "Programme", kind: "programme" },
    { id: "d-tables", title: "Plan de table", kind: "tables" },
    { id: "d-merci", title: "Remerciements", kind: "merci" },
    { id: "d-album", title: "Livre de mariage", kind: "album" },
  ],
  souvenirs: [
    { id: "s1", title: "Le premier dimanche", note: "Un déjeuner trop long, et la certitude que l’on resterait." },
    { id: "s2", title: "Mont Noir, l’hiver", note: "Le lieu choisi sans liste, parce que le silence nous allait." },
  ],
};

export const swatches = [
  { id: "olive", hex: "#8a9474", palette: "olive" },
  { id: "mousse", hex: "#5e6b52", palette: "olive" },
  { id: "sauge", hex: "#9aa58a", palette: "olive" },
  { id: "rose", hex: "#c69d9b", palette: "rose" },
  { id: "argile", hex: "#a56b66", palette: "rose" },
  { id: "poudre", hex: "#e4cfc8", palette: "rose" },
  { id: "encre", hex: "#292f37", palette: "ink" },
  { id: "pierre", hex: "#9e9caa", palette: "ink" },
  { id: "graphite", hex: "#4c5360", palette: "ink" },
] as const;

export const grids = ["composition", "editorial", "modular", "radial", "concentric", "polar", "dots", "isometric"] as const;
