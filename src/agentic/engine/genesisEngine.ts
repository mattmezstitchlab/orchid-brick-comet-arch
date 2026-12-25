import { formatEur } from './calculations';
import {
  createInitialAutopilotState,
  runAutopilotCycle,
} from './autopilotEngine';
import { TwinRosaceSummary } from './consequenceSimulator';
import {
  WeddingBriefInput,
  WeddingProjectRecord,
  createProjectFromBrief,
  parseWeddingIntent,
} from './projectFactory';
import {
  AgentId,
  BudgetLine,
  DecisionPreference,
  PreferenceStrength,
  TablePlan,
  TimelineEvent,
  ValidationItem,
} from './types';

export type GenesisEpistemicStatus = 'confirme' | 'deduit' | 'propose' | 'manquant';
export type GenesisScenarioId = 'economique' | 'equilibre' | 'experience';

export interface GenesisFieldItem {
  key: string;
  label: string;
  value: string;
  status: GenesisEpistemicStatus;
  impactDomains: Array<'budget' | 'echeances' | 'faisabilite' | 'preferences'>;
}

export interface GenesisQuestion {
  id: string;
  fieldKey: string;
  question: string;
  impactDomains: Array<'budget' | 'echeances' | 'faisabilite' | 'preferences'>;
  priorityScore: number;
  unlocksAgents: AgentId[];
  unlocksMissionsCount: number;
  reason: string;
}

export interface GenesisAgentBlueprint {
  agentId: AgentId;
  deliverable: string;
  detail: string;
  status: 'mobilise' | 'en_attente_info';
  epistemic: GenesisEpistemicStatus;
}

export interface GenesisScenario {
  id: GenesisScenarioId;
  label: string;
  tagline: string;
  estimatedTotalEur: number;
  perGuestEstimatedEur: number;
  reserveEur: number;
  budgetCapTargetEur: number;
  budgetStatus: 'conforme' | 'tendu' | 'incompatible';
  feasible: boolean;
  budgetLines: BudgetLine[];
  tables: TablePlan[];
  timeline: TimelineEvent[];
  assumptions: string[];
  tradeoffs: string[];
  constraints: string[];
  missingInfo: string[];
  estimationDisclaimer: string;
}

export interface GenesisProposedPreference {
  id: string;
  domain: DecisionPreference['domain'];
  label: string;
  strength: PreferenceStrength; // NEVER promoted to 'indispensable' unless explicitly stated
  origin: 'confirme' | 'deduit' | 'propose';
  note: string;
}

export interface GenesisComposition {
  parsedBase: ReturnType<typeof parseWeddingIntent>;
  fields: GenesisFieldItem[];
  questions: GenesisQuestion[];
  agentBlueprints: GenesisAgentBlueprint[];
  scenarios: GenesisScenario[];
  proposedPreferences: GenesisProposedPreference[];
  incompatible: boolean;
  incompatibilityReasons: string[];
  rosaceSummary: TwinRosaceSummary;
  aiCallsCount: 0;
}

export interface GenesisBriefInput extends WeddingBriefInput {
  ambiance?: string;
  musicPrefs?: string;
  dietaryPrefs?: string;
  accessibility?: string;
  familyConstraints?: string;
  logisticsNeeds?: string;
  emotionalPriorities?: string;
  nonNegotiables?: string;
  rejectedPreferenceLabels?: string[];
}

function detectKeywordList(text: string, patterns: Array<[RegExp, string]>): string[] {
  const found: string[] = [];
  for (const [re, label] of patterns) {
    if (re.test(text)) found.push(label);
  }
  return Array.from(new Set(found));
}

/**
 * Deterministic natural-language analyzer extracting all 12 AIME Genesis dimensions.
 * Never fabricates missing information and strictly labels status:
 * confirme | deduit | propose | manquant
 */
export function composeGenesisPlan(input: GenesisBriefInput): GenesisComposition {
  const parsed = parseWeddingIntent(input);
  const fullText = [
    input.rawIntent ?? '',
    input.preferences ?? '',
    input.ambiance ?? '',
    input.musicPrefs ?? '',
    input.dietaryPrefs ?? '',
    input.accessibility ?? '',
    input.familyConstraints ?? '',
    input.logisticsNeeds ?? '',
    input.emotionalPriorities ?? '',
    input.nonNegotiables ?? '',
  ]
    .join(' ')
    .trim();

  const rejectedSet = new Set(
    (input.rejectedPreferenceLabels ?? []).map((s) => s.toLowerCase().trim())
  );

  // Extract semantic dimensions deterministically (0 € IA cost)
  const ambiances = detectKeywordList(fullText, [
    [/champ[êe]tre/i, 'Champêtre'],
    [/intime|intimiste|petit comit/i, 'Intimiste'],
    [/boh[èe]me/i, 'Bohème'],
    [/chic|[ée]l[ée]gant|gala/i, 'Chic / Élégant'],
    [/plein air|jardin|ext[ée]rieur/i, 'Plein air'],
    [/moderne|minimaliste/i, 'Minimaliste'],
    [/mer|plage|c[ôo]ti[èe]re/i, 'Bord de mer'],
    [/montagne|chalet/i, 'Montagne'],
  ]);
  const musics = detectKeywordList(fullText, [
    [/\bdj\b|club|dansant/i, 'DJ & soirée dansante'],
    [/acoustique|guitare|trio|quatuor/i, 'Musique acoustique'],
    [/jazz|bossa|swing/i, 'Jazz / Cocktail'],
    [/groupe\s*live|orchestre|concert/i, 'Groupe live'],
    [/vinyle/i, 'Set vinyles'],
  ]);
  const diets = detectKeywordList(fullText, [
    [/v[ée]g[ée]tarien/i, 'Végétarien'],
    [/vegan|v[ée]gane/i, 'Vegan'],
    [/sans gluten/i, 'Sans gluten'],
    [/sans lactose/i, 'Sans lactose'],
    [/halal/i, 'Halal'],
    [/casher/i, 'Casher'],
  ]);
  const family = detectKeywordList(fullText, [
    [/enfant|kids|baby[- ]?sitter/i, 'Enfants / garde'],
    [/famille nombreuse/i, 'Famille nombreuse'],
    [/c[ée]r[ée]monie la[ïi]que/i, 'Cérémonie laïque'],
    [/c[ée]r[ée]monie religieuse|[ée]glise/i, 'Cérémonie religieuse'],
  ]);
  const access = detectKeywordList(fullText, [
    [/\bpmr\b|fauteuil|mobilit[ée] r[ée]duite|plain[- ]?pied|accessible/i, 'Accès PMR / plain-pied'],
  ]);
  const logistics = detectKeywordList(fullText, [
    [/navette|bus|transport/i, 'Navettes invités'],
    [/h[ée]bergement|dormir|g[îi]te|chambre/i, 'Hébergements sur place'],
    [/parking/i, 'Parking dédié'],
    [/pluie|plan b|abri|chapiteau/i, 'Plan B météo'],
  ]);
  const emotional = detectKeywordList(fullText, [
    [/convivial|chaleureux|partage/i, 'Convivialité'],
    [/gastronom|repas|menu|vin/i, 'Gastronomie'],
    [/f[êe]te|danser|soir[ée]e/i, 'Fête & danse'],
    [/simplicit[ée]|sobre/i, 'Simplicité'],
    [/photo|film|souvenir/i, 'Souvenirs photo/film'],
  ]);

  const nonNegList: string[] = [];
  if (input.nonNegotiables?.trim()) {
    nonNegList.push(...input.nonNegotiables.split(/[,;]+/).map((s) => s.trim()).filter(Boolean));
  }
  const nonNegMatch = fullText.match(/(?:indispensable|non[- ]n[ée]gociable|obligatoire|imp[ée]ratif)\s*:?\s*([^.,;\n]+)/i);
  if (nonNegMatch && nonNegMatch[1]) {
    nonNegList.push(nonNegMatch[1].trim());
  }

  const fields: GenesisFieldItem[] = [
    {
      key: 'date',
      label: 'Date / période',
      value: parsed.dateProvided ? parsed.dateLabel : 'Non renseignée',
      status: parsed.dateProvided ? 'confirme' : 'manquant',
      impactDomains: ['echeances', 'faisabilite', 'budget'],
    },
    {
      key: 'guests',
      label: 'Nombre d’invités',
      value: parsed.guestsProvided ? `${parsed.guestCount} invités` : `~${parsed.guestCount} (hypothèse temporaire)`,
      status: parsed.guestsProvided ? 'confirme' : 'manquant',
      impactDomains: ['budget', 'faisabilite', 'preferences'],
    },
    {
      key: 'budget',
      label: 'Budget maximal',
      value: parsed.budgetProvided ? formatEur(parsed.budgetCap) : `${formatEur(parsed.budgetCap)} (estimation non confirmée)`,
      status: parsed.budgetProvided ? 'confirme' : 'manquant',
      impactDomains: ['budget', 'faisabilite'],
    },
    {
      key: 'venue',
      label: 'Localisation / lieu',
      value: parsed.venueProvided ? parsed.venue : 'Non précisée',
      status: parsed.venueProvided ? 'confirme' : 'manquant',
      impactDomains: ['faisabilite', 'budget', 'preferences'],
    },
    {
      key: 'ambiance',
      label: 'Ambiance',
      value: ambiances.length > 0 ? ambiances.join(', ') : 'À préciser',
      status: ambiances.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['preferences'],
    },
    {
      key: 'music',
      label: 'Préférences musicales',
      value: musics.length > 0 ? musics.join(', ') : 'À préciser',
      status: musics.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['preferences', 'budget'],
    },
    {
      key: 'emotional',
      label: 'Priorités émotionnelles',
      value: emotional.length > 0 ? emotional.join(', ') : 'À préciser',
      status: emotional.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['preferences'],
    },
    {
      key: 'family',
      label: 'Contraintes familiales',
      value: family.length > 0 ? family.join(', ') : 'Aucune précisée',
      status: family.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['faisabilite', 'preferences'],
    },
    {
      key: 'accessibility',
      label: 'Accessibilité',
      value: access.length > 0 ? access.join(', ') : 'À vérifier',
      status: access.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['faisabilite'],
    },
    {
      key: 'dietary',
      label: 'Préférences alimentaires',
      value: diets.length > 0 ? diets.join(', ') : 'À recenser',
      status: diets.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['preferences', 'budget'],
    },
    {
      key: 'logistics',
      label: 'Exigences logistiques',
      value: logistics.length > 0 ? logistics.join(', ') : 'À définir selon lieu',
      status: logistics.length > 0 ? 'confirme' : 'deduit',
      impactDomains: ['faisabilite', 'budget'],
    },
    {
      key: 'non_negotiables',
      label: 'Non négociables',
      value: nonNegList.length > 0 ? nonNegList.join(', ') : 'Aucun précisé',
      status: nonNegList.length > 0 ? 'confirme' : 'manquant',
      impactDomains: ['preferences', 'faisabilite'],
    },
  ];

  // Feasibility & incompatibility check (strict honest floor: 95 €/guest minimal total floor without inventing quotes)
  const guestCount = parsed.guestCount;
  const budgetCap = parsed.budgetCap;
  const minimalFloorEur = guestCount * 95;
  const comfortableFloorEur = guestCount * 160;
  const incompatible = parsed.budgetProvided && budgetCap < minimalFloorEur;
  const incompatibilityReasons: string[] = [];
  if (incompatible) {
    incompatibilityReasons.push(
      `Budget maximal (${formatEur(budgetCap)}) inférieur au plancher indicatif très serré pour ${guestCount} invités (~${formatEur(minimalFloorEur)}, soit 95 €/convive tout compris hors devis réels).`
    );
  }
  if (parsed.guestsProvided && guestCount >= 120 && !parsed.venueProvided) {
    incompatibilityReasons.push(
      `Format ${guestCount} invités : nécessite un lieu grande capacité à vérifier avant tout engagement.`
    );
  }

  // Helper to build an honest indicative scenario (0 € actual, 0 € paid, ZERO fake vendors!)
  const makeScenario = (
    id: GenesisScenarioId,
    label: string,
    tagline: string,
    targetEur: number,
    cateringShare: number,
    reserveShare: number,
    extraAssumptions: string[],
    tradeoffs: string[]
  ): GenesisScenario => {
    const roundedTarget = Math.max(3000, Math.round(targetEur / 100) * 100);
    const cateringTotal = Math.round(roundedTarget * cateringShare);
    const reserveTotal = Math.round(roundedTarget * reserveShare);
    const rest = Math.max(0, roundedTarget - cateringTotal - reserveTotal);

    const venueAmt = Math.round(rest * (id === 'experience' ? 0.36 : 0.32));
    const photoAmt = Math.round(rest * (id === 'economique' ? 0.16 : 0.22));
    const musicAmt = Math.round(rest * (id === 'economique' ? 0.14 : 0.18));
    const decorAmt = Math.round(rest * (id === 'economique' ? 0.12 : 0.16));
    const logisticsAmt = Math.max(0, rest - venueAmt - photoAmt - musicAmt - decorAmt);

    const lines: BudgetLine[] = [
      { id: `bg-${id}-cat`, category: 'Traiteur & boissons (estimation)', vendor: 'À rechercher (devis réel requis)', planned: cateringTotal, actual: 0, paid: 0, perGuestUnit: true },
      { id: `bg-${id}-venue`, category: 'Lieu de réception (estimation)', vendor: 'À rechercher (devis réel requis)', planned: venueAmt, actual: 0, paid: 0 },
      { id: `bg-${id}-photo`, category: 'Photographie & film (estimation)', vendor: 'À rechercher (devis réel requis)', planned: photoAmt, actual: 0, paid: 0 },
      { id: `bg-${id}-music`, category: 'Musique & ambiance (estimation)', vendor: 'À rechercher (devis réel requis)', planned: musicAmt, actual: 0, paid: 0 },
      { id: `bg-${id}-decor`, category: 'Fleurs & scénographie (estimation)', vendor: 'À rechercher (devis réel requis)', planned: decorAmt, actual: 0, paid: 0 },
      { id: `bg-${id}-log`, category: 'Logistique & imprévus', vendor: 'Réserve indicative', planned: logisticsAmt + reserveTotal, actual: 0, paid: 0 },
    ];

    const tableCount = Math.max(2, Math.ceil(guestCount / 8));
    const tables: TablePlan[] = Array.from({ length: tableCount }, (_, i) => ({
      id: `t-gen-${id}-${i + 1}`,
      name: `Table ${i + 1} (indicative)`,
      capacity: 8,
      angleDeg: -90 + (360 / tableCount) * i,
    }));

    const zone = parsed.venueProvided ? parsed.venue : 'Lieu à définir';
    const timeline: TimelineEvent[] = [
      { id: 'e1', title: 'Installation (proposition)', startMinutes: 600, durationMinutes: 150, zone, ownerAgent: 'logistique', status: 'pending' },
      { id: 'e2', title: 'Accueil invités (proposition)', startMinutes: 870, durationMinutes: 30, zone, ownerAgent: 'invites', status: 'pending' },
      { id: 'e3', title: 'Cérémonie (proposition)', startMinutes: 900, durationMinutes: 45, zone, ownerAgent: 'planning', status: 'pending', fixed: true },
      { id: 'e4', title: 'Cocktail & photos (proposition)', startMinutes: 960, durationMinutes: id === 'economique' ? 90 : 120, zone, ownerAgent: 'musique', status: 'pending' },
      { id: 'e5', title: 'Dîner (proposition)', startMinutes: id === 'economique' ? 1080 : 1110, durationMinutes: 150, zone, ownerAgent: 'placement', status: 'pending' },
      { id: 'e6', title: 'Soirée musicale (proposition)', startMinutes: id === 'economique' ? 1260 : 1290, durationMinutes: id === 'experience' ? 210 : 180, zone, ownerAgent: 'musique', status: 'pending' },
    ];

    const budgetStatus: GenesisScenario['budgetStatus'] =
      roundedTarget < minimalFloorEur
        ? 'incompatible'
        : parsed.budgetProvided && roundedTarget > budgetCap
        ? 'incompatible'
        : roundedTarget < comfortableFloorEur * 0.85
        ? 'tendu'
        : 'conforme';

    const constraints: string[] = [];
    if (budgetStatus === 'incompatible') {
      constraints.push(
        roundedTarget < minimalFloorEur
          ? `Estimation (${formatEur(roundedTarget)}) inférieure au plancher indicatif (~${formatEur(minimalFloorEur)}).`
          : `Dépasse le plafond indiqué de ${formatEur(roundedTarget - budgetCap)}.`
      );
    }
    if (!parsed.dateProvided) constraints.push('Date non confirmée : disponibilité des lieux et prestataires non vérifiable.');
    if (!parsed.venueProvided) constraints.push(`Capacité salle requise : ~${guestCount} personnes (${tableCount} tables de 8).`);

    return {
      id,
      label,
      tagline,
      estimatedTotalEur: roundedTarget,
      perGuestEstimatedEur: Math.round(roundedTarget / Math.max(1, guestCount)),
      reserveEur: reserveTotal,
      budgetCapTargetEur: budgetCap,
      budgetStatus,
      feasible: budgetStatus !== 'incompatible',
      budgetLines: lines,
      tables,
      timeline,
      assumptions: [
        `Base indicative pour ${guestCount} invités (${tableCount} tables de 8).`,
        '0 € engagé, 0 prestataire signé, 0 devis réel collecté à ce stade.',
        ...extraAssumptions,
      ],
      tradeoffs,
      constraints,
      missingInfo: parsed.missingFields,
      estimationDisclaimer: 'Estimation indicative locale — ne constitue jamais un devis réel.',
    };
  };

  const scenarios: GenesisScenario[] = [
    makeScenario(
      'economique',
      'Économique',
      'Maîtrise stricte des coûts et marge de sécurité élevée',
      Math.max(budgetCap * 0.85, minimalFloorEur > budgetCap ? budgetCap : budgetCap * 0.85),
      0.44,
      0.12,
      ['Format resserré sur l’essentiel (cocktail 90 min, scénographie sobre).'],
      ['Marge de sécurité plus haute', 'Moins de prestations annexes / décor plus simple']
    ),
    makeScenario(
      'equilibre',
      'Équilibré',
      'Compromis harmonieux entre enveloppe et expérience invités',
      budgetCap,
      0.46,
      0.08,
      ['Respecte l’enveloppe cible avec réserve de sécurité de 8%.'],
      ['Bon équilibre traiteur / lieu / ambiance', 'Marge modérée en cas de hausse d’invités']
    ),
    makeScenario(
      'experience',
      'Expérience prioritaire',
      'Confort invités, gastronomie, musique live et souvenirs maximisés',
      Math.round(budgetCap * 1.15),
      0.48,
      0.05,
      ['Prolonge la soirée (+30 min) et renforce la part traiteur / musique / photo.'],
      ['Expérience invitée maximale', `Exige +${formatEur(Math.round(budgetCap * 1.15) - budgetCap)} par rapport au plafond cible`]
    ),
  ];

  // Progressive high-impact questions (NEVER ask info already provided!)
  const questions: GenesisQuestion[] = [];
  if (!parsed.budgetProvided) {
    questions.push({
      id: 'q-budget',
      fieldKey: 'budget',
      question: 'Quel est votre budget maximal réaliste tout compris ?',
      impactDomains: ['budget', 'faisabilite'],
      priorityScore: 98,
      unlocksAgents: ['budget', 'prestataires', 'cagnotte', 'contrats'],
      unlocksMissionsCount: 4,
      reason: 'Conditionne la faisabilité des 3 scénarios et la recherche de prestataires.',
    });
  }
  if (!parsed.guestsProvided) {
    questions.push({
      id: 'q-guests',
      fieldKey: 'guests',
      question: 'Combien d’invités estimez-vous accueillir (fourchette) ?',
      impactDomains: ['budget', 'faisabilite'],
      priorityScore: 95,
      unlocksAgents: ['invites', 'placement', 'budget', 'logistique'],
      unlocksMissionsCount: 4,
      reason: 'Impacte directement le traiteur, le nombre de tables et la taille du lieu.',
    });
  }
  if (!parsed.dateProvided) {
    questions.push({
      id: 'q-date',
      fieldKey: 'date',
      question: 'Avez-vous une date exacte ou une saison / année cible ?',
      impactDomains: ['echeances', 'faisabilite'],
      priorityScore: 92,
      unlocksAgents: ['planning', 'contrats', 'prestataires'],
      unlocksMissionsCount: 3,
      reason: 'Permet de caler le rétroplanning, la saisonnalité et les disponibilités.',
    });
  }
  if (!parsed.venueProvided) {
    questions.push({
      id: 'q-venue',
      fieldKey: 'venue',
      question: 'Dans quelle région ou type de lieu souhaitez-vous vous marier ?',
      impactDomains: ['faisabilite', 'budget', 'preferences'],
      priorityScore: 86,
      unlocksAgents: ['logistique', 'placement', 'planning'],
      unlocksMissionsCount: 3,
      reason: 'Définit l’accès, le plan B météo et les besoins en navettes.',
    });
  }
  if (diets.length === 0) {
    questions.push({
      id: 'q-dietary',
      fieldKey: 'dietary',
      question: 'Y a-t-il des contraintes alimentaires ou allergies majeures à anticiper ?',
      impactDomains: ['preferences', 'budget'],
      priorityScore: 64,
      unlocksAgents: ['invites', 'prestataires'],
      unlocksMissionsCount: 2,
      reason: 'Oriente le cahier des charges traiteur avant les demandes de devis.',
    });
  }
  if (access.length === 0 && guestCount >= 50) {
    questions.push({
      id: 'q-access',
      fieldKey: 'accessibility',
      question: 'Des invités ont-ils besoin d’un accès PMR ou plain-pied ?',
      impactDomains: ['faisabilite'],
      priorityScore: 60,
      unlocksAgents: ['logistique', 'placement'],
      unlocksMissionsCount: 2,
      reason: 'Critère éliminatoire dans le choix du lieu de réception.',
    });
  }
  questions.sort((a, b) => b.priorityScore - a.priorityScore);

  // Build proposed preferences (deduced preferences stay 'souhaitable', NEVER 'indispensable')
  const proposedPreferences: GenesisProposedPreference[] = [];
  for (const label of nonNegList) {
    if (!rejectedSet.has(label.toLowerCase())) {
      proposedPreferences.push({
        id: `gp-nn-${label.toLowerCase().replace(/\W+/g, '-')}`,
        domain: 'budget',
        label,
        strength: 'indispensable',
        origin: 'confirme',
        note: 'Exprimé comme non négociable par les mariés.',
      });
    }
  }
  for (const label of ambiances) {
    if (!rejectedSet.has(label.toLowerCase())) {
      proposedPreferences.push({
        id: `gp-amb-${label.toLowerCase().replace(/\W+/g, '-')}`,
        domain: 'logistics',
        label: `Ambiance : ${label}`,
        strength: 'souhaitable',
        origin: 'confirme',
        note: 'Extraite de l’intention exprimée (modifiable).',
      });
    }
  }
  for (const label of musics) {
    if (!rejectedSet.has(label.toLowerCase().replace(/\W+/g, '-') )) {
      proposedPreferences.push({
        id: `gp-mus-${label.toLowerCase().replace(/\W+/g, '-')}`,
        domain: 'music',
        label,
        strength: 'souhaitable',
        origin: 'confirme',
        note: 'Préférence musicale détectée.',
      });
    }
  }
  if (!rejectedSet.has('plan b météo')) {
    proposedPreferences.push({
      id: 'gp-ded-planb',
      domain: 'logistics',
      label: 'Prévoir un Plan B météo couvert',
      strength: 'souhaitable',
      origin: 'deduit',
      note: 'Suggestion déduite (jamais imposée comme obligation).',
    });
  }

  // Collective composition across ALL 12 existing agents (0 fake records!)
  const tableCount = Math.max(2, Math.ceil(guestCount / 8));
  const agentBlueprints: GenesisAgentBlueprint[] = [
    { agentId: 'planning', deliverable: 'Rétroplanning & programme Jour J', detail: parsed.dateProvided ? `Cible : ${parsed.dateLabel}` : 'Période à préciser', status: parsed.dateProvided ? 'mobilise' : 'en_attente_info', epistemic: parsed.dateProvided ? 'propose' : 'manquant' },
    { agentId: 'invites', deliverable: 'Organisation des invitations', detail: `Cible ~${guestCount} invités (0 invité fictif créé)`, status: parsed.guestsProvided ? 'mobilise' : 'en_attente_info', epistemic: parsed.guestsProvided ? 'confirme' : 'manquant' },
    { agentId: 'placement', deliverable: 'Capacité & placement indicatifs', detail: `${tableCount} tables de 8 proposées (${tableCount * 8} places)`, status: 'mobilise', epistemic: 'deduit' },
    { agentId: 'budget', deliverable: 'Architecture budgétaire (3 scénarios)', detail: `Enveloppe cible : ${formatEur(budgetCap)} (0 € engagé)`, status: parsed.budgetProvided ? 'mobilise' : 'en_attente_info', epistemic: parsed.budgetProvided ? 'propose' : 'manquant' },
    { agentId: 'cagnotte', deliverable: 'Stratégie de financement participatif', detail: `Objectif indicatif ~${formatEur(Math.round((budgetCap * 0.25) / 100) * 100)} (0 € encaissé)`, status: 'mobilise', epistemic: 'propose' },
    { agentId: 'prestataires', deliverable: 'Cahier des besoins prestataires', detail: '6 postes types à sourcer (0 faux prestataire)', status: 'mobilise', epistemic: 'propose' },
    { agentId: 'contrats', deliverable: 'Besoins contractuels & garde-fous', detail: 'Liste des clauses à vérifier (0 contrat fictif)', status: 'mobilise', epistemic: 'deduit' },
    { agentId: 'logistique', deliverable: 'Logistique, accès & repli', detail: parsed.venueProvided ? `Lieu : ${parsed.venue}` : 'Lieu, PMR et navettes à préciser', status: parsed.venueProvided ? 'mobilise' : 'en_attente_info', epistemic: parsed.venueProvided ? 'propose' : 'manquant' },
    { agentId: 'musique', deliverable: 'Parcours musical', detail: musics.length > 0 ? musics.join(', ') : 'Séquences cérémonie/cocktail/soirée à définir', status: 'mobilise', epistemic: musics.length > 0 ? 'confirme' : 'propose' },
    { agentId: 'communication', deliverable: 'Plan de communication invités', detail: 'Brouillons Save-the-Date soumis à validation', status: 'mobilise', epistemic: 'propose' },
    { agentId: 'souvenirs', deliverable: 'Conservation des souvenirs', detail: 'Collecte locale photos/audios/vidéos prête', status: 'mobilise', epistemic: 'propose' },
    { agentId: 'securite', deliverable: 'Contrôles & confidentialité', detail: 'Verrous paiements/signatures/données fictives actifs', status: 'mobilise', epistemic: 'confirme' },
  ];

  const rosaceSummary: TwinRosaceSummary = {
    badgeLabel: 'AIME GENESIS',
    headline: `Composition · ${parsed.coupleNames}`,
    primaryValue: incompatible ? 'Conflit' : formatEur(budgetCap),
    subtitle: `${guestCount} inv. · 3 scénarios`,
    positiveAgents: ['planning', 'invites', 'placement', 'souvenirs', 'securite'],
    negativeAgents: incompatible ? ['budget', 'contrats'] : [],
    decisionAgents: questions.slice(0, 4).flatMap((q) => q.unlocksAgents.slice(0, 1)),
    affectedAgents: agentBlueprints.map((b) => b.agentId),
    conflictCount: incompatibilityReasons.length,
  };

  return {
    parsedBase: parsed,
    fields,
    questions,
    agentBlueprints,
    scenarios,
    proposedPreferences,
    incompatible,
    incompatibilityReasons,
    rosaceSummary,
    aiCallsCount: 0,
  };
}

/**
 * Instantiates an isolated WeddingProjectRecord from a validated Genesis composition
 * and activates AIME AUTOPILOT cleanly (0 fake guests/vendors/contracts/payments, 0 Gemini calls).
 */
export function buildProjectFromGenesis(
  input: GenesisBriefInput,
  scenarioId: GenesisScenarioId = 'equilibre',
  acceptedPreferences?: DecisionPreference[]
): WeddingProjectRecord {
  const composition = composeGenesisPlan(input);
  const chosen =
    composition.scenarios.find((s) => s.id === scenarioId) ?? composition.scenarios[1];
  const baseProject = createProjectFromBrief(input);

  // Merge chosen scenario's indicative budget/tables/timeline (still 0 actual / 0 paid!)
  const prefs: DecisionPreference[] =
    acceptedPreferences ??
    composition.proposedPreferences.map((p) => ({
      id: p.id,
      domain: p.domain,
      label: p.label,
      strength: p.origin === 'confirme' ? p.strength : 'souhaitable',
      note: p.note,
      updatedAt: new Date().toISOString().slice(0, 10),
    }));

  const validations: ValidationItem[] = [...baseProject.snapshot.validations];
  if (chosen.budgetStatus === 'incompatible') {
    validations.unshift({
      id: `val-gen-inc-${baseProject.id}`,
      agentId: 'budget',
      title: 'Incompatibilité budget / nombre d’invités',
      description: chosen.constraints[0] ?? 'Enveloppe insuffisante pour l’effectif envisagé.',
      impact: 'Mobilise Budget, Invités et Prestataires avant toute recherche.',
      severity: 'conflict',
      status: 'pending',
      createdAt: new Date().toTimeString().slice(0, 5),
      simulated: false,
      actionType: 'allocate_funds',
    });
  }

  const withScenario = {
    ...baseProject.snapshot,
    validations,
    autopilot: createInitialAutopilotState(),
    wedding: {
      ...baseProject.snapshot.wedding,
      budget: chosen.budgetLines,
      tables: chosen.tables,
      timeline: chosen.timeline,
      preferences: prefs,
    },
  };

  // Activate AIME AUTOPILOT immediately with 0 Gemini calls (supervised Level 2)
  const apOut = runAutopilotCycle(withScenario, {
    triggerLabel: `Activation Genesis (${chosen.label})`,
    eventKey: `genesis-init-${baseProject.id}-${scenarioId}`,
    formulas: baseProject.formulas,
  });

  return {
    ...baseProject,
    snapshot: apOut.snapshot,
    missingFields: composition.parsedBase.missingFields,
  };
}

/**
 * Targeted post-validation re-evaluation: updates indicative planning/budget/goals
 * WITHOUT erasing validated user preferences, guests, vendors, or signed contracts.
 */
export function reevaluateGenesisProject(
  project: WeddingProjectRecord,
  patch: Partial<GenesisBriefInput>
): WeddingProjectRecord {
  const prevWedding = project.snapshot.wedding;
  const nextGuests =
    typeof patch.guestCount === 'number' && patch.guestCount > 0
      ? Math.round(patch.guestCount)
      : prevWedding.profile.expectedGuests;
  const nextCap =
    typeof patch.budgetCap === 'number' && patch.budgetCap > 0
      ? Math.round(patch.budgetCap)
      : prevWedding.profile.budgetCap;
  const nextDate = patch.dateLabel?.trim() || prevWedding.profile.dateLabel;
  const nextVenue = patch.venue?.trim() || prevWedding.profile.venue;

  // Keep existing signed/paid lines untouched; only scale unengaged indicative budget lines
  const nextBudget = prevWedding.budget.map((l) => {
    if (l.actual > 0 || l.paid > 0) return l;
    const ratio = prevWedding.profile.budgetCap > 0 ? nextCap / prevWedding.profile.budgetCap : 1;
    return { ...l, planned: Math.round(l.planned * ratio) };
  });

  const updatedSnapshot = {
    ...project.snapshot,
    wedding: {
      ...prevWedding,
      profile: {
        ...prevWedding.profile,
        expectedGuests: nextGuests,
        budgetCap: nextCap,
        dateLabel: nextDate,
        venue: nextVenue,
      },
      budget: nextBudget,
    },
  };

  const apOut = runAutopilotCycle(updatedSnapshot, {
    triggerLabel: 'Réévaluation ciblée post-validation',
    eventKey: `genesis-reeval-${project.id}-${nextGuests}-${nextCap}-${nextDate}`,
    formulas: project.formulas,
  });

  return {
    ...project,
    updatedAt: new Date().toISOString().slice(0, 10),
    snapshot: apOut.snapshot,
  };
}
