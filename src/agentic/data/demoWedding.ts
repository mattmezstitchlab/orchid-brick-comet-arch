import { AIME_COLORS } from '../design/tokens';
import {
  AgentDefinition,
  AgentId,
  EngineEvent,
  EngineSnapshot,
  Guest,
  ScenarioDefinition,
  TablePlan,
  ValidationItem,
  WeddingDataState,
} from '../engine/types';

export const AGENT_ORDER: AgentId[] = [
  'planning',
  'invites',
  'placement',
  'budget',
  'cagnotte',
  'prestataires',
  'contrats',
  'logistique',
  'musique',
  'communication',
  'souvenirs',
  'securite',
];

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'guest_cancels',
    code: 'A',
    title: 'Un invité annule',
    subtitle: 'Invités → Placement → Budget → Prestataires → Communication',
    chain: ['invites', 'placement', 'budget', 'prestataires', 'communication'],
  },
  {
    id: 'vendor_delayed',
    code: 'B',
    title: 'Un prestataire annonce un retard',
    subtitle: 'Planning → Logistique → Musique → Communication',
    chain: ['planning', 'logistique', 'musique', 'communication'],
  },
  {
    id: 'contribution_confirmed',
    code: 'C',
    title: 'Une contribution est confirmée',
    subtitle: 'Cagnotte → Budget → Contrats → Prestataires',
    chain: ['cagnotte', 'budget', 'contrats', 'prestataires'],
  },
];

function createTables(): TablePlan[] {
  return [
    { id: 't1', name: 'Table Olivier', capacity: 8, angleDeg: -90 },
    { id: 't2', name: 'Table Lavande', capacity: 8, angleDeg: -54 },
    { id: 't3', name: 'Table Cyprès', capacity: 8, angleDeg: -18 },
    { id: 't4', name: 'Table Figuier', capacity: 8, angleDeg: 18 },
    { id: 't5', name: 'Table Romarin', capacity: 8, angleDeg: 54 },
    { id: 't6', name: 'Table Amandier', capacity: 8, angleDeg: 90 },
    { id: 't7', name: 'Table Verveine', capacity: 8, angleDeg: 126 },
    { id: 't8', name: 'Table Jasmine', capacity: 8, angleDeg: 162 },
    { id: 't9', name: 'Table Tilleul', capacity: 8, angleDeg: -162 },
    { id: 't10', name: 'Table Laurier', capacity: 8, angleDeg: -126 },
  ];
}

const GUEST_NAMES = [
  'Camille Laurent', 'Gabriel Morel', 'Claire Laurent', 'Marc Laurent',
  'Hélène Morel', 'Philippe Morel', 'Julie Moreau', 'Thomas Bernard',
  'Élodie Petit', 'Julien Roux', 'Sophie Lefèvre', 'Nicolas Girard',
  'Manon Fournier', 'Lucas Mercier', 'Chloé Dupont', 'Antoine Lambert',
  'Inès Fontaine', 'Hugo Chevalier', 'Léa Robin', 'Théo Gauthier',
  'Pauline Chevalier', 'Maxime Bonnet', 'Sarah François', 'Romain Legrand',
  'Mathilde Garnier', 'Baptiste Faure', 'Anaïs André', 'Victor Vincent',
  'Margaux Perrin', 'Quentin Morin', 'Océane Mathieu', 'Arthur Clément',
  'Céline Gauthier', 'Damien Lopez', 'Aurélie Muller', 'Sébastien Henry',
  'Marion Roussel', 'Florian Nicolas', 'Amandine Masson', 'Kévin Chevalier',
  'Nadia Boyer', 'Olivier Denis', 'Bénédicte Lemaire', 'Franck Duval',
  'Béatrice Joly', 'Yannick Gautier', 'Isabelle Roger', 'Stéphane Roche',
  'Valérie Roy', 'Christophe Noël', 'Sandrine Meyer', 'Grégory Lucas',
  'Karine Meunier', 'Pascal Jean', 'Nathalie Perez', 'Laurent Marchand',
  'Delphine Dufour', 'David Blanchard', 'Laetitia Marie', 'Cédric Barbier',
  'Fanny Brun', 'Rémi Arnaud', 'Émilie Martinez', 'Loïc Gerard',
  'Mélanie Brunet', 'Adrien Caron', 'Estelle Picot', 'Guillaume Renard',
  'Aline Colin', 'Benoît Vidal', 'Lucie Gaillard', 'Mickaël Schmitt',
  'Tiphaine Aubert', 'Alexis Charles', 'Noémie Dumas', 'Jérémy Lacroix',
  'Agathe Fabre', 'Bastien Leclerc', 'Solène Lefort', 'Raphaël Guerin',
];

function createGuests(): Guest[] {
  const groups: Guest['group'][] = ['Témoins', 'Famille Camille', 'Famille Gabriel', 'Amis'];
  const diets = ['Classique', 'Classique', 'Classique', 'Végétarien', 'Sans gluten', 'Sans lactose', 'Classique'];
  return GUEST_NAMES.map((name, i) => {
    const tableIndex = Math.floor(i / 8);
    let rsvp: Guest['rsvp'] = 'confirmed';
    if (i >= 72 && i < 77) rsvp = 'pending';
    if (i >= 77) rsvp = 'declined';
    return {
      id: `g${i + 1}`,
      name,
      group: i < 8 ? 'Témoins' : groups[(i % 3) + 1],
      rsvp,
      dietary: diets[i % diets.length],
      tableId: rsvp === 'confirmed' ? `t${(tableIndex % 10) + 1}` : null,
    };
  });
}

export function createInitialWeddingData(): WeddingDataState {
  return {
    profile: {
      coupleNames: 'Camille & Gabriel',
      dateISO: '2027-06-26',
      dateLabel: '26 juin 2027',
      venue: 'Domaine du Mont Noir',
      expectedGuests: 80,
      budgetCap: 25000,
      cagnotteTarget: 8000,
      cateringPerGuest: 145,
    },
    timeline: [
      { id: 'e1', title: 'Installation & fleurs', startMinutes: 540, durationMinutes: 180, zone: 'Orangerie', ownerAgent: 'logistique', status: 'confirmed' },
      { id: 'e2', title: 'Préparatifs mariés', startMinutes: 660, durationMinutes: 150, zone: 'Suites Est/Ouest', ownerAgent: 'planning', status: 'confirmed' },
      { id: 'e3', title: 'Accueil des invités', startMinutes: 870, durationMinutes: 30, zone: 'Allée des Cèdres', ownerAgent: 'invites', status: 'confirmed' },
      { id: 'e4', title: 'Cérémonie laïque', startMinutes: 900, durationMinutes: 45, zone: 'Terrasse Panoramique', ownerAgent: 'planning', status: 'confirmed' },
      { id: 'e5', title: 'Cocktail & acoustique', startMinutes: 960, durationMinutes: 120, zone: 'Cour d’Honneur', ownerAgent: 'musique', status: 'confirmed' },
      { id: 'e6', title: 'Séance couple & coucher de soleil', startMinutes: 1080, durationMinutes: 40, zone: 'Vignes Hautes', ownerAgent: 'souvenirs', status: 'confirmed' },
      { id: 'e7', title: 'Dîner de gala', startMinutes: 1140, durationMinutes: 150, zone: 'Grande Salle', ownerAgent: 'placement', status: 'confirmed' },
      { id: 'e8', title: 'Ouverture de bal & DJ', startMinutes: 1320, durationMinutes: 210, zone: 'Pavillon Verrière', ownerAgent: 'musique', status: 'confirmed' },
      { id: 'e9', title: 'Navettes retour hôtels', startMinutes: 1380, durationMinutes: 150, zone: 'Portail Nord', ownerAgent: 'logistique', status: 'pending' },
    ],
    guests: createGuests(),
    tables: createTables(),
    budget: [
      { id: 'b1', category: 'Lieu de réception', vendor: 'Domaine du Mont Noir', planned: 5800, actual: 5800, paid: 2900 },
      { id: 'b2', category: 'Traiteur (par convive)', vendor: 'Maison Verrier', planned: 11600, actual: 10440, paid: 3500, perGuestUnit: true },
      { id: 'b3', category: 'Photographie & film', vendor: 'Atelier Lumière', planned: 2400, actual: 2400, paid: 800 },
      { id: 'b4', category: 'Musique & sonorisation', vendor: 'Trio Horizon & DJ Léa', planned: 1850, actual: 1850, paid: 600 },
      { id: 'b5', category: 'Fleurs & scénographie', vendor: 'Herbier Sauvage', planned: 1950, actual: 2150, paid: 700 },
      { id: 'b6', category: 'Transport & navettes', vendor: 'Monts Mobilité', planned: 750, actual: 750, paid: 0 },
      { id: 'b7', category: 'Papeterie & impressions', vendor: 'Imprimerie du Parc', planned: 650, actual: 590, paid: 590 },
    ],
    contributions: [
      { id: 'c1', contributor: 'Parents de Camille', amount: 2500, purpose: 'Voyage de noces — Kyoto', dateLabel: '14 déc.', status: 'confirmed', simulated: true },
      { id: 'c2', contributor: 'Parents de Gabriel', amount: 2000, purpose: 'Contribution dîner & champagne', dateLabel: '18 déc.', status: 'confirmed', simulated: true },
      { id: 'c3', contributor: 'Oncle & Tante Bernard', amount: 600, purpose: 'Cagnotte libre', dateLabel: '22 déc.', status: 'confirmed', simulated: true },
      { id: 'c4', contributor: 'Cercle des témoins', amount: 750, purpose: 'Concert privé cocktail', dateLabel: 'Attendu', status: 'promised', simulated: true },
    ],
    vendors: [
      { id: 'v1', name: 'Domaine du Mont Noir', specialty: 'Lieu & hébergements', status: 'confirmed', delayMinutes: 0, contact: 'M. Delacroix', amount: 5800 },
      { id: 'v2', name: 'Maison Verrier', specialty: 'Traiteur', status: 'confirmed', delayMinutes: 0, contact: 'Chef Verrier', amount: 10440 },
      { id: 'v3', name: 'Atelier Lumière', specialty: 'Photo & vidéo', status: 'confirmed', delayMinutes: 0, contact: 'Clara N.', amount: 2400 },
      { id: 'v4', name: 'Trio Horizon & DJ Léa', specialty: 'Musique live & soirée', status: 'confirmed', delayMinutes: 0, contact: 'Léa V.', amount: 1850 },
      { id: 'v5', name: 'Herbier Sauvage', specialty: 'Fleuriste', status: 'pending', delayMinutes: 0, contact: 'Amélie P.', amount: 2150 },
      { id: 'v6', name: 'Monts Mobilité', specialty: 'Navettes nuit', status: 'pending', delayMinutes: 0, contact: 'Jean-Luc M.', amount: 750 },
    ],
    contracts: [
      { id: 'k1', title: 'Convention Domaine du Mont Noir', vendorName: 'Domaine du Mont Noir', status: 'signed', dueDate: '15 mai 2027', amountDue: 2900 },
      { id: 'k2', title: 'Devis menu 72-80 convives', vendorName: 'Maison Verrier', status: 'due_soon', dueDate: '26 mars 2027', amountDue: 3480 },
      { id: 'k3', title: 'Prestation photo & film', vendorName: 'Atelier Lumière', status: 'signed', dueDate: '01 juin 2027', amountDue: 1600 },
      { id: 'k4', title: 'Contrat sonorisation & DJ', vendorName: 'Trio Horizon & DJ Léa', status: 'pending_signature', dueDate: '10 fév. 2027', amountDue: 1250 },
      { id: 'k5', title: 'Scénographie florale', vendorName: 'Herbier Sauvage', status: 'pending_signature', dueDate: '15 jan. 2027', amountDue: 1450 },
    ],
    logistics: [
      { id: 'l1', label: 'Livraison mobilier & tables', timeMinutes: 540, from: 'Dépôt Nord', to: 'Orangerie', status: 'ready', dependency: 'Accès camion < 3,5t' },
      { id: 'l2', label: 'Arrivée matériel audio', timeMinutes: 750, from: 'Atelier son', to: 'Terrasse', status: 'ready', dependency: 'Alimentation 32A' },
      { id: 'l3', label: 'Navette gare → domaine', timeMinutes: 840, from: 'Gare TGV', to: 'Mont Noir', status: 'pending', dependency: '14 invités attendus' },
      { id: 'l4', label: 'Rotations retour 23h–01h30', timeMinutes: 1380, from: 'Portail Nord', to: 'Hôtels centre', status: 'ready', dependency: '2 minibus réservés' },
    ],
    music: [
      { id: 'm1', title: 'Entrée des mariés (quatuor)', moment: 'Cérémonie', startMinutes: 900, durationMinutes: 12, energy: 2, performer: 'Trio Horizon' },
      { id: 'm2', title: 'Set jazz & bossa acoustique', moment: 'Cocktail', startMinutes: 960, durationMinutes: 120, energy: 3, performer: 'Trio Horizon' },
      { id: 'm3', title: 'Ambiance dîner feutrée', moment: 'Dîner', startMinutes: 1140, durationMinutes: 150, energy: 2, performer: 'Playlist AIME' },
      { id: 'm4', title: 'Première danse & soirée club', moment: 'Soirée', startMinutes: 1320, durationMinutes: 210, energy: 5, performer: 'DJ Léa' },
    ],
    messages: [
      {
        id: 'msg1',
        recipient: 'Invités confirmés (72)',
        channel: 'email',
        subject: 'Save the Date & infos accès Mont Noir',
        body: 'Le domaine du Mont Noir vous accueille dès 14h30 le 26 juin 2027. Des navettes partiront de la gare à 14h00.',
        status: 'sent',
        simulated: true,
      },
      {
        id: 'msg2',
        recipient: 'Herbier Sauvage',
        channel: 'email',
        subject: 'Validation palette florale nacrée',
        body: 'Pouvez-vous confirmer le maintien des fleurs locales afin de rester sous 1 950 € ?',
        status: 'awaiting_approval',
        simulated: true,
      },
    ],
    memories: [
      { id: 'mem1', title: 'Visite repérage Mont Noir', type: 'photo', author: 'Camille', dateLabel: '04 oct.' },
      { id: 'mem2', title: 'Croquis arches florales', type: 'photo', author: 'Amélie P.', dateLabel: '18 oct.' },
      { id: 'mem3', title: 'Note vocale vœux — ébauche', type: 'audio', author: 'Gabriel', dateLabel: '02 nov.' },
      { id: 'mem4', title: 'Teaser d’ouverture de bal', type: 'video', author: 'DJ Léa', dateLabel: '19 nov.' },
      { id: 'mem5', title: 'Menu dégustation automne', type: 'note', author: 'Maison Verrier', dateLabel: '10 déc.' },
    ],
    securityChecks: [
      { id: 's1', label: 'Aucun paiement sans signature humaine', category: 'paiement', status: 'ok', detail: 'Verrou actif sur Budget & Cagnotte' },
      { id: 's2', label: 'Contrôle anti-doublon événementiel', category: 'doublon', status: 'ok', detail: 'Clés d’idempotence vérifiées' },
      { id: 's3', label: 'Validation avant envoi externe (Email/SMS)', category: 'permission', status: 'attention', detail: '1 message en attente de validation' },
      { id: 's4', label: 'Données invités stockées en local', category: 'rgpd', status: 'ok', detail: 'Synchronisation cloud désactivée' },
      { id: 's5', label: 'Plan B pluie / orage Mont Noir', category: 'urgence', status: 'ok', detail: 'Orangerie réservée en repli' },
    ],
    preferences: [
      {
        id: 'pref-venue',
        domain: 'logistics',
        label: 'Domaine du Mont Noir',
        strength: 'indispensable',
        note: 'Lieu coup de cœur — convention déjà signée.',
        updatedAt: '2026-12-10',
        lockedEntityId: 'v1',
      },
      {
        id: 'pref-photo',
        domain: 'vendors',
        label: 'Atelier Lumière',
        strength: 'indispensable',
        note: 'Souvenirs photo & film prioritaires — contrat signé.',
        updatedAt: '2026-12-12',
        lockedEntityId: 'v3',
      },
      {
        id: 'pref-music',
        domain: 'music',
        label: 'Soirée DJ & trio live',
        strength: 'souhaitable',
        note: 'Ambiance acoustique cocktail puis danse jusqu’à 01h30.',
        updatedAt: '2026-12-15',
      },
      {
        id: 'pref-flowers',
        domain: 'budget',
        label: 'Fleurs & scénographie',
        strength: 'flexible',
        note: 'Palette nacrée locale ajustable pour respecter le plafond.',
        updatedAt: '2026-12-20',
      },
    ],
  };
}

export function createInitialAgents(): Record<AgentId, AgentDefinition> {
  return {
    planning: {
      id: 'planning',
      index: 0,
      name: 'Planning',
      shortName: 'Planning',
      role: 'Chef d’orchestre horloger du jour J',
      pillar: 'architecture',
      color: AIME_COLORS.architecture,
      accentTo: AIME_COLORS.intelligente,
      dependencies: ['logistique', 'musique', 'prestataires', 'souvenirs'],
      state: 'ready',
      progress: 82,
      summaryMetric: '9',
      summaryLabel: 'séquences',
      missions: [
        { id: 'mp1', title: 'Verrouiller l’horaire de cérémonie (15h00)', progress: 100, status: 'done' },
        { id: 'mp2', title: 'Synchroniser les temps morts avec DJ & photo', progress: 70, status: 'active' },
      ],
      tools: [
        { id: 'tp1', name: 'Calculateur de décalage horaire', kind: 'calcul', status: 'operationnel' },
        { id: 'tp2', name: 'Export Google Calendar', kind: 'connecteur', status: 'a_connecter' },
      ],
      memory: ['Cérémonie fixée à 15h00 sur la terrasse.', 'Coucher de soleil estimé vers 21h45 le 26 juin.'],
      permissions: [
        { id: 'pp1', action: 'Recalculer les créneaux internes', mode: 'auto', reason: 'Sans impact externe' },
        { id: 'pp2', action: 'Décaler une heure officielle annoncée', mode: 'validation', reason: 'Implique invités & prestataires' },
      ],
      activity: [
        { id: 'ap1', timestamp: '09:12', message: 'Cadran 24h synchronisé sur 144 graduations.', phase: 'SYNCHRONISER', kind: 'info' },
      ],
    },
    invites: {
      id: 'invites',
      index: 1,
      name: 'Invités',
      shortName: 'Invités',
      role: 'Suivi des présences, régimes et affinités',
      pillar: 'ensemble',
      color: AIME_COLORS.ensemble,
      accentTo: AIME_COLORS.memoire,
      dependencies: ['placement', 'budget', 'communication'],
      state: 'in_progress',
      progress: 90,
      summaryMetric: '72/80',
      summaryLabel: 'confirmés',
      missions: [
        { id: 'mi1', title: 'Relancer les 5 réponses en attente', progress: 60, status: 'active' },
        { id: 'mi2', title: 'Consolider les régimes alimentaires', progress: 100, status: 'done' },
      ],
      tools: [
        { id: 'ti1', name: 'Compteur RSVP déterministe', kind: 'calcul', status: 'operationnel' },
        { id: 'ti2', name: 'Import CSV / Carnet d’adresses', kind: 'orchestration', status: 'operationnel' },
      ],
      memory: ['72 invités confirmés, 5 en attente, 3 déclinés.', '14 invités arrivent par la gare TGV.'],
      permissions: [
        { id: 'pi1', action: 'Mettre à jour le statut RSVP', mode: 'auto', reason: 'État interne réversible' },
        { id: 'pi2', action: 'Envoyer une relance individuelle', mode: 'validation', reason: 'Communication externe' },
      ],
      activity: [
        { id: 'ai1', timestamp: '09:18', message: 'Base de 80 fiches invités vérifiée (démo).', phase: 'VÉRIFIER', kind: 'info', simulated: true },
      ],
    },
    placement: {
      id: 'placement',
      index: 2,
      name: 'Placement',
      shortName: 'Placement',
      role: 'Harmonie des tables circulaires et capacités',
      pillar: 'architecture',
      color: AIME_COLORS.architecture,
      accentTo: AIME_COLORS.memoire,
      dependencies: ['invites', 'budget', 'planning'],
      state: 'ready',
      progress: 88,
      summaryMetric: '10',
      summaryLabel: 'tables',
      missions: [
        { id: 'mpl1', title: 'Équilibrer les 10 tables de 8 convives', progress: 90, status: 'active' },
        { id: 'mpl2', title: 'Placer les témoins près de la table mariés', progress: 100, status: 'done' },
      ],
      tools: [
        { id: 'tpl1', name: 'Optimiseur de capacité circulaire', kind: 'calcul', status: 'operationnel' },
      ],
      memory: ['Capacité maximale de la Grande Salle : 80 places.', 'Table Olivier réservée aux témoins.'],
      permissions: [
        { id: 'ppl1', action: 'Réorganiser une place libre', mode: 'auto', reason: 'Suggestion réversible' },
      ],
      activity: [
        { id: 'apl1', timestamp: '09:20', message: 'Aucune surcharge détectée sur les 10 tables.', phase: 'VÉRIFIER', kind: 'info' },
      ],
    },
    budget: {
      id: 'budget',
      index: 3,
      name: 'Budget',
      shortName: 'Budget',
      role: 'Équilibre financier déterministe et prévisions',
      pillar: 'intelligente',
      color: AIME_COLORS.intelligente,
      accentTo: AIME_COLORS.architecture,
      dependencies: ['cagnotte', 'invites', 'prestataires', 'contrats'],
      state: 'ready',
      progress: 78,
      summaryMetric: '23 980 €',
      summaryLabel: 'engagés',
      missions: [
        { id: 'mb1', title: 'Maintenir l’enveloppe sous 25 000 €', progress: 100, status: 'done' },
        { id: 'mb2', title: 'Surveiller le poste fleurs (+200 €)', progress: 55, status: 'active' },
      ],
      tools: [
        { id: 'tb1', name: 'Moteur de calcul budgétaire exact', kind: 'calcul', status: 'operationnel' },
        { id: 'tb2', name: 'Agrégateur bancaire', kind: 'connecteur', status: 'a_connecter' },
      ],
      memory: ['Coût traiteur : 145 € par convive confirmé.', 'Plafond strict : 25 000 €.'],
      permissions: [
        { id: 'pb1', action: 'Recalculer les totaux et marges', mode: 'auto', reason: 'Lecture et mathématique pure' },
        { id: 'pb2', action: 'Déclencher un virement ou paiement', mode: 'bloque', reason: 'Sécurité financière absolue' },
      ],
      activity: [
        { id: 'ab1', timestamp: '09:25', message: 'Marge disponible recalculée : 1 020 €.', phase: 'VÉRIFIER', kind: 'info' },
      ],
    },
    cagnotte: {
      id: 'cagnotte',
      index: 4,
      name: 'Cagnotte',
      shortName: 'Cagnotte',
      role: 'Contributions des proches et affectations',
      pillar: 'ensemble',
      color: AIME_COLORS.ensemble,
      accentTo: AIME_COLORS.intelligente,
      dependencies: ['budget', 'contrats', 'communication'],
      state: 'in_progress',
      progress: 64,
      summaryMetric: '5 100 €',
      summaryLabel: 'confirmés',
      missions: [
        { id: 'mc1', title: 'Atteindre l’objectif de 8 000 €', progress: 64, status: 'active' },
      ],
      tools: [
        { id: 'tc1', name: 'Suivi des promesses et virements', kind: 'calcul', status: 'operationnel' },
        { id: 'tc2', name: 'Passerelle de paiement Stripe', kind: 'connecteur', status: 'a_connecter' },
      ],
      memory: ['5 100 € confirmés (démo), 750 € promis.', 'Cible principale : voyage à Kyoto.'],
      permissions: [
        { id: 'pc1', action: 'Enregistrer une promesse simulée', mode: 'auto', reason: 'Mode démonstration' },
        { id: 'pc2', action: 'Encaisser un paiement réel', mode: 'bloque', reason: 'Connecteur non activé' },
      ],
      activity: [
        { id: 'ac1', timestamp: '09:30', message: '3 contributions simulées enregistrées.', phase: 'SYNCHRONISER', kind: 'info', simulated: true },
      ],
    },
    prestataires: {
      id: 'prestataires',
      index: 5,
      name: 'Prestataires',
      shortName: 'Prestataires',
      role: 'Coordination des artisans et confirmations',
      pillar: 'intelligente',
      color: AIME_COLORS.intelligente,
      accentTo: AIME_COLORS.memoire,
      dependencies: ['contrats', 'planning', 'budget', 'logistique', 'communication'],
      state: 'ready',
      progress: 72,
      summaryMetric: '4/6',
      summaryLabel: 'confirmés',
      missions: [
        { id: 'mpr1', title: 'Confirmer le devis final fleuriste', progress: 45, status: 'waiting_human' },
        { id: 'mpr2', title: 'Valider le nombre de couverts traiteur', progress: 80, status: 'active' },
      ],
      tools: [
        { id: 'tpr1', name: 'Graphe de dépendances prestataires', kind: 'orchestration', status: 'operationnel' },
      ],
      memory: ['4 prestataires majeurs validés.', 'Herbier Sauvage en attente de réponse finale.'],
      permissions: [
        { id: 'ppr1', action: 'Préparer une mise à jour prestataire', mode: 'auto', reason: 'Brouillon uniquement' },
        { id: 'ppr2', action: 'Valider une commande ou modification payante', mode: 'validation', reason: 'Engagement contractuel' },
      ],
      activity: [
        { id: 'apr1', timestamp: '09:32', message: 'Maison Verrier prêt pour l’ajustement effectif.', phase: 'OBSERVER', kind: 'info' },
      ],
    },
    contrats: {
      id: 'contrats',
      index: 6,
      name: 'Contrats',
      shortName: 'Contrats',
      role: 'Échéances documentaires et signatures',
      pillar: 'memoire',
      color: AIME_COLORS.memoire,
      accentTo: AIME_COLORS.intelligente,
      dependencies: ['prestataires', 'budget', 'securite'],
      state: 'needs_human',
      progress: 56,
      summaryMetric: '2/5',
      summaryLabel: 'signés',
      missions: [
        { id: 'mco1', title: 'Signer le contrat DJ Léa avant le 10 fév.', progress: 30, status: 'waiting_human' },
        { id: 'mco2', title: 'Vérifier l’acompte traiteur du 26 mars', progress: 65, status: 'active' },
      ],
      tools: [
        { id: 'tco1', name: 'Calendrier d’échéances contractuelles', kind: 'calcul', status: 'operationnel' },
        { id: 'tco2', name: 'Signature électronique eIDAS', kind: 'connecteur', status: 'a_connecter' },
      ],
      memory: ['2 contrats en attente de signature humaine.', '10 680 € d’échéances restantes cumulées.'],
      permissions: [
        { id: 'pco1', action: 'Signer un contrat', mode: 'bloque', reason: 'Signature humaine obligatoire' },
      ],
      activity: [
        { id: 'aco1', timestamp: '09:40', message: 'Échéance fleuriste proche (15 jan. 2027).', phase: 'OBSERVER', kind: 'validation' },
      ],
    },
    logistique: {
      id: 'logistique',
      index: 7,
      name: 'Logistique',
      shortName: 'Logistique',
      role: 'Flux matériels, navettes et dépendances terrain',
      pillar: 'architecture',
      color: AIME_COLORS.architecture,
      accentTo: AIME_COLORS.ensemble,
      dependencies: ['planning', 'prestataires', 'securite'],
      state: 'ready',
      progress: 75,
      summaryMetric: '4',
      summaryLabel: 'trajets',
      missions: [
        { id: 'ml1', title: 'Confirmer les horaires de navettes gare', progress: 60, status: 'active' },
      ],
      tools: [
        { id: 'tl1', name: 'Analyseur de dépendances horaires', kind: 'calcul', status: 'operationnel' },
      ],
      memory: ['Accès camion limité à 3,5 tonnes.', 'Orangerie prête en solution de repli météo.'],
      permissions: [
        { id: 'pl1', action: 'Ajuster les créneaux logistiques internes', mode: 'auto', reason: 'Simulation terrain' },
      ],
      activity: [
        { id: 'al1', timestamp: '09:41', message: 'Fenêtre d’installation validée (09h–12h).', phase: 'VÉRIFIER', kind: 'info' },
      ],
    },
    musique: {
      id: 'musique',
      index: 8,
      name: 'Musique',
      shortName: 'Musique',
      role: 'Séquences sonores, transitions et rythme',
      pillar: 'ensemble',
      color: AIME_COLORS.ensemble,
      accentTo: AIME_COLORS.architecture,
      dependencies: ['planning', 'prestataires', 'souvenirs'],
      state: 'completed',
      progress: 100,
      summaryMetric: '4',
      summaryLabel: 'séquences',
      missions: [
        { id: 'mmu1', title: 'Programmer les 4 séquences de la journée', progress: 100, status: 'done' },
      ],
      tools: [
        { id: 'tmu1', name: 'Séquenceur horaire énergétique', kind: 'calcul', status: 'operationnel' },
      ],
      memory: ['Trio Horizon assure cérémonie & cocktail.', 'DJ Léa prend le relais à 22h00.'],
      permissions: [
        { id: 'pmu1', action: 'Proposer une extension musicale', mode: 'auto', reason: 'Proposition sans frais engagés' },
      ],
      activity: [
        { id: 'amu1', timestamp: '09:44', message: 'Transitions acoustiques alignées sur le cadran.', phase: 'SYNCHRONISER', kind: 'info' },
      ],
    },
    communication: {
      id: 'communication',
      index: 9,
      name: 'Communication',
      shortName: 'Comms',
      role: 'Flux de messages soumis à validation humaine',
      pillar: 'intelligente',
      color: AIME_COLORS.intelligente,
      accentTo: AIME_COLORS.ensemble,
      dependencies: ['invites', 'prestataires', 'planning', 'cagnotte'],
      state: 'needs_human',
      progress: 68,
      summaryMetric: '1',
      summaryLabel: 'à valider',
      missions: [
        { id: 'mcm1', title: 'Valider l’email adressé au fleuriste', progress: 50, status: 'waiting_human' },
      ],
      tools: [
        { id: 'tcm1', name: 'Rédacteur de brouillons contextualisés', kind: 'orchestration', status: 'operationnel' },
        { id: 'tcm2', name: 'Passerelle Email / SMS (Resend)', kind: 'connecteur', status: 'a_connecter' },
      ],
      memory: ['Aucun message externe n’est envoyé sans accord humain.'],
      permissions: [
        { id: 'pcm1', action: 'Préparer un brouillon', mode: 'auto', reason: 'Aucune diffusion externe' },
        { id: 'pcm2', action: 'Envoyer email ou SMS réel', mode: 'validation', reason: 'Validation obligatoire' },
      ],
      activity: [
        { id: 'acm1', timestamp: '09:46', message: '1 brouillon en attente de validation humaine.', phase: 'PLANIFIER', kind: 'validation' },
      ],
    },
    souvenirs: {
      id: 'souvenirs',
      index: 10,
      name: 'Souvenirs',
      shortName: 'Souvenirs',
      role: 'Constellation des médias, vœux et récits',
      pillar: 'memoire',
      color: AIME_COLORS.memoire,
      accentTo: AIME_COLORS.ensemble,
      dependencies: ['planning', 'musique', 'invites'],
      state: 'ready',
      progress: 48,
      summaryMetric: '5',
      summaryLabel: 'médias',
      missions: [
        { id: 'ms1', title: 'Collecter les notes vocales des témoins', progress: 40, status: 'active' },
      ],
      tools: [
        { id: 'ts1', name: 'Index mémoire locale', kind: 'orchestration', status: 'operationnel' },
        { id: 'ts2', name: 'Stockage média Supabase', kind: 'connecteur', status: 'a_connecter' },
      ],
      memory: ['Album privé prévu pour les 80 invités après le jour J.'],
      permissions: [
        { id: 'ps1', action: 'Archiver un média localement', mode: 'auto', reason: 'Stockage interne' },
      ],
      activity: [
        { id: 'as1', timestamp: '09:50', message: '5 éléments classés dans la constellation mémoire.', phase: 'SYNCHRONISER', kind: 'info' },
      ],
    },
    securite: {
      id: 'securite',
      index: 11,
      name: 'Sécurité',
      shortName: 'Sécurité',
      role: 'Garde-fous, permissions et intégrité système',
      pillar: 'memoire',
      color: AIME_COLORS.memoire,
      accentTo: AIME_COLORS.architecture,
      dependencies: ['contrats', 'budget', 'communication', 'logistique'],
      state: 'ready',
      progress: 94,
      summaryMetric: '4/5',
      summaryLabel: 'conformes',
      missions: [
        { id: 'mse1', title: 'Superviser les validations humaines en file', progress: 94, status: 'active' },
      ],
      tools: [
        { id: 'tse1', name: 'Contrôle d’idempotence & coûts', kind: 'calcul', status: 'operationnel' },
      ],
      memory: ['Paiements et signatures verrouillés en validation humaine stricte.'],
      permissions: [
        { id: 'pse1', action: 'Bloquer une action dupliquée', mode: 'auto', reason: 'Intégrité du moteur' },
      ],
      activity: [
        { id: 'ase1', timestamp: '09:52', message: 'Tous les garde-fous financiers sont actifs.', phase: 'VÉRIFIER', kind: 'info' },
      ],
    },
  };
}

export function createInitialValidations(): ValidationItem[] {
  return [
    {
      id: 'val-init-1',
      agentId: 'communication',
      title: 'Valider l’email à Herbier Sauvage',
      description: 'Demande de confirmation sur le maintien des fleurs locales pour maîtriser les +200 € d’écart.',
      impact: 'Aucun envoi réel tant que le connecteur email n’est pas activé (simulation).',
      severity: 'approval',
      status: 'pending',
      createdAt: '09:46',
      simulated: true,
      actionType: 'notify_vendor',
    },
    {
      id: 'val-init-2',
      agentId: 'contrats',
      title: 'Signature humaine : contrat DJ Léa',
      description: 'Échéance de signature fixée au 10 février 2027 (acompte de 1 250 €).',
      impact: 'Action strictement manuelle — aucune signature automatique autorisée.',
      severity: 'approval',
      status: 'pending',
      createdAt: '09:40',
      simulated: true,
      actionType: 'allocate_funds',
    },
  ];
}

export function createInitialEvents(): EngineEvent[] {
  return [
    {
      id: 'evt-init-1',
      idempotencyKey: 'boot-sync-v1',
      timestamp: '09:10',
      source: 'planning',
      targets: ['invites', 'placement', 'budget'],
      phase: 'SYNCHRONISER',
      message: 'État central Camille & Gabriel initialisé en mémoire locale (données de démonstration).',
      simulated: true,
      costEstimateEur: 0,
      status: 'ok',
    },
  ];
}

export function createInitialSnapshot(): EngineSnapshot {
  return {
    agents: createInitialAgents(),
    wedding: createInitialWeddingData(),
    validations: createInitialValidations(),
    events: createInitialEvents(),
    pulses: [],
    activePhase: null,
    activeScenario: null,
    automationLevel: 2,
    seenKeys: ['boot-sync-v1'],
    totalSimulatedCostEur: 0,
    aiCallsCount: 0,
    localRuleRuns: 0,
  };
}
