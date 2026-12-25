import { createInitialAgents, createInitialSnapshot } from '../data/demoWedding';
import { createInitialFormulas } from '../data/initialFormulas';
import { AimeFormula } from './formulaEngine';
import { recomputeAgentMetrics } from './orchestrator';
import {
  AgentId,
  EngineSnapshot,
  MemoryOverrideMetadata,
  TablePlan,
  TimelineEvent,
  ValidationItem,
} from './types';

export interface WeddingBriefInput {
  rawIntent?: string;
  coupleNames?: string;
  dateLabel?: string;
  venue?: string;
  guestCount?: number | null;
  budgetCap?: number | null;
  preferences?: string;
}

export interface ParsedWeddingBrief {
  coupleNames: string;
  coupleProvided: boolean;
  dateLabel: string;
  dateProvided: boolean;
  venue: string;
  venueProvided: boolean;
  guestCount: number;
  guestsProvided: boolean;
  budgetCap: number;
  budgetProvided: boolean;
  preferences: string;
  missingFields: string[];
  epistemicSummary: {
    real: string[];
    proposed: string[];
    missing: string[];
  };
}

export interface WeddingProjectRecord {
  id: string;
  name: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  missingFields: string[];
  preferences: string;
  snapshot: EngineSnapshot;
  formulas: AimeFormula[];
}

export const DEMO_PROJECT_ID = 'demo-camille-gabriel';

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function nowISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Deterministic natural-language parser for wedding creation from a single sentence,
 * partial details, or complete details. Never fabricates fake vendors/payments.
 */
export function parseWeddingIntent(input: WeddingBriefInput): ParsedWeddingBrief {
  const text = (input.rawIntent ?? '').trim();

  // 1. Couple names
  let coupleNames = (input.coupleNames ?? '').trim();
  let coupleProvided = Boolean(coupleNames);
  if (!coupleProvided && text) {
    const coupleMatch = text.match(/([A-ZÀ-Ÿ][a-zà-ÿ]+)\s*(?:&|et)\s*([A-ZÀ-Ÿ][a-zà-ÿ]+)/);
    if (coupleMatch) {
      coupleNames = `${coupleMatch[1]} & ${coupleMatch[2]}`;
      coupleProvided = true;
    }
  }
  if (!coupleNames) coupleNames = 'Nouveau couple';

  // 2. Guest count
  let guestCount: number | null =
    typeof input.guestCount === 'number' && input.guestCount > 0 ? Math.round(input.guestCount) : null;
  let guestsProvided = guestCount !== null;
  if (!guestsProvided && text) {
    const guestMatch = text.match(/(\d{1,4})\s*(?:invit[ée]s?|personnes?|convives?)/i);
    if (guestMatch) {
      const n = Number(guestMatch[1]);
      if (n >= 2 && n <= 1000) {
        guestCount = n;
        guestsProvided = true;
      }
    }
  }
  const effectiveGuests = guestCount ?? 60;

  // 3. Budget cap
  let budgetCap: number | null =
    typeof input.budgetCap === 'number' && input.budgetCap > 0 ? Math.round(input.budgetCap) : null;
  let budgetProvided = budgetCap !== null;
  if (!budgetProvided && text) {
    const kMatch = text.match(/(\d{1,3})\s*k\s*(?:€|euros?)/i);
    const numMatch = text.match(/(\d[\d\s]{2,7})\s*(?:€|euros?)/i);
    if (kMatch) {
      budgetCap = Number(kMatch[1]) * 1000;
      budgetProvided = true;
    } else if (numMatch) {
      const clean = Number(numMatch[1].replace(/\s+/g, ''));
      if (clean >= 1000) {
        budgetCap = clean;
        budgetProvided = true;
      }
    }
  }
  // Indicative budget estimate scaled honestly by guest count (clearly tagged as hypothesis)
  const effectiveBudget = budgetCap ?? Math.max(6000, Math.round((effectiveGuests * 280) / 500) * 500);

  // 4. Date / Period
  let dateLabel = (input.dateLabel ?? '').trim();
  let dateProvided = Boolean(dateLabel);
  if (!dateProvided && text) {
    const monthMatch = text.match(
      /(?:en\s+)?((?:\d{1,2}\s+)?(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|été|ete|automne|printemps|hiver)(?:\s+20\d{2})?)/i
    );
    if (monthMatch) {
      dateLabel = monthMatch[1].trim();
      dateProvided = true;
    } else {
      const yearMatch = text.match(/\b(202[5-9]|203\d)\b/);
      if (yearMatch) {
        dateLabel = `Période ${yearMatch[1]}`;
        dateProvided = true;
      }
    }
  }
  if (!dateLabel) dateLabel = 'Date à définir';

  // 5. Venue
  let venue = (input.venue ?? '').trim();
  let venueProvided = Boolean(venue);
  if (!venueProvided && text) {
    const venueMatch = text.match(/(?:à|au|en)\s+([A-ZÀ-Ÿ][a-zà-ÿA-ZÀ-Ÿ'’-]+(?:\s+[A-ZÀ-Ÿa-zà-ÿ'’-]+){0,3})/);
    if (venueMatch && !/^(invités|personnes|euros|mariage|juin|juillet|septembre|octobre)/i.test(venueMatch[1])) {
      venue = venueMatch[1].trim();
      venueProvided = true;
    }
  }
  if (!venue) venue = 'Lieu à rechercher';

  const preferences = (input.preferences ?? '').trim() || (text ? text : 'À préciser');

  const missingFields: string[] = [];
  if (!coupleProvided) missingFields.push('Prénoms des mariés');
  if (!dateProvided) missingFields.push('Date ou période souhaitée');
  if (!venueProvided) missingFields.push('Lieu de réception');
  if (!guestsProvided) missingFields.push('Nombre d’invités');
  if (!budgetProvided) missingFields.push('Enveloppe budgétaire');

  const real: string[] = [];
  const proposed: string[] = [];
  if (coupleProvided) real.push(`Couple : ${coupleNames}`);
  if (dateProvided) real.push(`Date : ${dateLabel}`);
  if (venueProvided) real.push(`Lieu : ${venue}`);
  if (guestsProvided) real.push(`Invités cibles : ${effectiveGuests}`);
  if (budgetProvided) real.push(`Budget : ${effectiveBudget.toLocaleString('fr-FR')} €`);

  if (!guestsProvided) proposed.push(`Hypothèse temporaire de ${effectiveGuests} invités`);
  if (!budgetProvided) proposed.push(`Budget indicatif proposé : ${effectiveBudget.toLocaleString('fr-FR')} €`);
  proposed.push('Répartition budgétaire indicative (0 € engagé)');
  proposed.push('Proposition de programme Jour J modifiable');

  return {
    coupleNames,
    coupleProvided,
    dateLabel,
    dateProvided,
    venue,
    venueProvided,
    guestCount: effectiveGuests,
    guestsProvided,
    budgetCap: effectiveBudget,
    budgetProvided,
    preferences,
    missingFields,
    epistemicSummary: {
      real,
      proposed,
      missing: missingFields,
    },
  };
}

/**
 * Generates an indicative, coherent budget allocation strictly marked as PROPOSED
 * (actual: 0, paid: 0, NO fake vendors or payments).
 */
function buildIndicativeBudget(budgetCap: number, guestCount: number) {
  const cateringPerGuest = Math.max(
    80,
    Math.min(180, Math.round((budgetCap * 0.42) / Math.max(10, guestCount)))
  );
  const cateringPlanned = Math.min(Math.round(budgetCap * 0.48), cateringPerGuest * guestCount);
  const remaining = Math.max(0, budgetCap - cateringPlanned);

  const lines = [
    {
      id: 'b-cat',
      category: 'Traiteur & boissons (indicatif)',
      vendor: 'À rechercher (proposition)',
      planned: cateringPlanned,
      actual: 0,
      paid: 0,
      perGuestUnit: true,
    },
    {
      id: 'b-venue',
      category: 'Lieu de réception (indicatif)',
      vendor: 'À rechercher (proposition)',
      planned: Math.round(remaining * 0.36),
      actual: 0,
      paid: 0,
    },
    {
      id: 'b-photo',
      category: 'Photographie & film (indicatif)',
      vendor: 'À rechercher (proposition)',
      planned: Math.round(remaining * 0.2),
      actual: 0,
      paid: 0,
    },
    {
      id: 'b-music',
      category: 'Musique & ambiance (indicatif)',
      vendor: 'À rechercher (proposition)',
      planned: Math.round(remaining * 0.14),
      actual: 0,
      paid: 0,
    },
    {
      id: 'b-decor',
      category: 'Fleurs & scénographie (indicatif)',
      vendor: 'À rechercher (proposition)',
      planned: Math.round(remaining * 0.14),
      actual: 0,
      paid: 0,
    },
    {
      id: 'b-buffer',
      category: 'Marge imprévus & logistique',
      vendor: 'Réserve de sécurité',
      planned: 0,
      actual: 0,
      paid: 0,
    },
  ];

  // Ensure exact mathematical sum == budgetCap
  const assigned = lines.reduce((sum, l) => sum + l.planned, 0);
  lines[lines.length - 1].planned = Math.max(0, budgetCap - assigned);

  return { lines, cateringPerGuest };
}

function buildIndicativeTables(guestCount: number): TablePlan[] {
  const tableCount = Math.max(2, Math.ceil(guestCount / 8));
  return Array.from({ length: tableCount }, (_, i) => ({
    id: `t-prop-${i + 1}`,
    name: `Table ${i + 1} (proposition)`,
    capacity: 8,
    angleDeg: -90 + (360 / tableCount) * i,
  }));
}

function buildIndicativeTimeline(venueLabel: string): TimelineEvent[] {
  const zone = venueLabel === 'Lieu à rechercher' ? 'Lieu à définir' : venueLabel;
  return [
    { id: 'e1', title: 'Installation (proposition)', startMinutes: 600, durationMinutes: 150, zone, ownerAgent: 'logistique', status: 'pending' },
    { id: 'e2', title: 'Accueil des invités (proposition)', startMinutes: 870, durationMinutes: 30, zone, ownerAgent: 'invites', status: 'pending' },
    { id: 'e3', title: 'Cérémonie (proposition)', startMinutes: 900, durationMinutes: 45, zone, ownerAgent: 'planning', status: 'pending', fixed: true },
    { id: 'e4', title: 'Cocktail & photos (proposition)', startMinutes: 960, durationMinutes: 120, zone, ownerAgent: 'musique', status: 'pending' },
    { id: 'e5', title: 'Dîner (proposition)', startMinutes: 1110, durationMinutes: 150, zone, ownerAgent: 'placement', status: 'pending' },
    { id: 'e6', title: 'Soirée & musique (proposition)', startMinutes: 1290, durationMinutes: 180, zone, ownerAgent: 'musique', status: 'pending' },
  ];
}

/**
 * Builds a complete, strictly isolated wedding project from user input.
 * ZERO fake vendors, ZERO fake confirmations, ZERO fake contracts, ZERO fake payments.
 */
export function createProjectFromBrief(input: WeddingBriefInput): WeddingProjectRecord {
  const parsed = parseWeddingIntent(input);
  const ts = nowHHMM();
  const id = `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const { lines: budgetLines, cateringPerGuest } = buildIndicativeBudget(
    parsed.budgetCap,
    parsed.guestCount
  );

  // Build targeted human validation requests ONLY for genuinely missing info
  const validations: ValidationItem[] = [];
  if (!parsed.dateProvided) {
    validations.push({
      id: `val-date-${id}`,
      agentId: 'planning',
      title: 'Préciser la date ou période du mariage',
      description: 'Aucune date exacte fournie. Indispensable pour verrouiller les disponibilités.',
      impact: 'Mobilise Planning, Prestataires et Contrats.',
      severity: 'approval',
      status: 'pending',
      createdAt: ts,
      simulated: false,
      actionType: 'update_schedule',
    });
  }
  if (!parsed.venueProvided) {
    validations.push({
      id: `val-venue-${id}`,
      agentId: 'logistique',
      title: 'Rechercher et valider le lieu de réception',
      description: `Capacité cible : ~${parsed.guestCount} invités. Aucun lieu confirmé pour le moment.`,
      impact: 'Conditionne la capacité des tables, les navettes et le plan B météo.',
      severity: 'approval',
      status: 'pending',
      createdAt: ts,
      simulated: false,
      actionType: 'notify_vendor',
    });
  }
  if (!parsed.guestsProvided) {
    validations.push({
      id: `val-guests-${id}`,
      agentId: 'invites',
      title: 'Confirmer le nombre approximatif d’invités',
      description: `Base temporaire de ${parsed.guestCount} invités utilisée pour la répartition indicative.`,
      impact: 'Impacte directement le traiteur et le nombre de tables.',
      severity: 'approval',
      status: 'pending',
      createdAt: ts,
      simulated: false,
      actionType: 'rebalance_table',
    });
  }
  if (!parsed.budgetProvided) {
    validations.push({
      id: `val-budget-${id}`,
      agentId: 'budget',
      title: 'Valider l’enveloppe budgétaire globale',
      description: `Estimation indicative actuelle : ${parsed.budgetCap.toLocaleString('fr-FR')} € (0 € engagé).`,
      impact: 'Détermine la répartition des postes avant de contacter des prestataires.',
      severity: 'approval',
      status: 'pending',
      createdAt: ts,
      simulated: false,
      actionType: 'allocate_funds',
    });
  }

  // Collective Memory metadata strictly distinguishing validated user data vs assumptions
  const memoryMeta: Record<string, MemoryOverrideMetadata> = {
    'mem:profile.couple': {
      origin: parsed.coupleProvided ? 'user' : 'system',
      updatedAt: ts,
      validationStatus: parsed.coupleProvided ? 'validated' : 'pending',
      history: [],
    },
    'mem:profile.venue': {
      origin: parsed.venueProvided ? 'user' : 'system',
      updatedAt: ts,
      validationStatus: parsed.venueProvided ? 'validated' : 'pending',
      history: [],
    },
    'mem:profile.budgetCap': {
      origin: parsed.budgetProvided ? 'user' : 'system',
      updatedAt: ts,
      validationStatus: parsed.budgetProvided ? 'validated' : 'assumed',
      history: [],
    },
  };

  // Initialize all 12 agents cleanly — zero fabricated progress or fake records!
  const baseAgents = createInitialAgents();
  const initializedAgents = { ...baseAgents };
  for (const agentId of Object.keys(initializedAgents) as AgentId[]) {
    const a = initializedAgents[agentId];
    initializedAgents[agentId] = {
      ...a,
      progress: 0,
      state: 'ready',
      memory: [
        `Projet : ${parsed.coupleNames} (${parsed.dateLabel}).`,
        parsed.preferences !== 'À préciser' ? `Préférences : ${parsed.preferences}.` : 'En attente de précisions du couple.',
      ],
      missions:
        agentId === 'planning'
          ? [{ id: `m-${id}-p`, title: parsed.dateProvided ? 'Valider les horaires proposés' : 'Définir la date ou période', progress: parsed.dateProvided ? 30 : 0, status: parsed.dateProvided ? 'active' : 'waiting_human' }]
          : agentId === 'invites'
          ? [{ id: `m-${id}-i`, title: `Préparer la liste (~${parsed.guestCount} invités cibles)`, progress: parsed.guestsProvided ? 25 : 0, status: parsed.guestsProvided ? 'active' : 'waiting_human' }]
          : agentId === 'budget'
          ? [{ id: `m-${id}-b`, title: parsed.budgetProvided ? 'Valider la répartition indicative' : 'Confirmer le plafond budgétaire', progress: parsed.budgetProvided ? 25 : 0, status: parsed.budgetProvided ? 'active' : 'waiting_human' }]
          : agentId === 'logistique'
          ? [{ id: `m-${id}-l`, title: parsed.venueProvided ? `Organiser l’accès (${parsed.venue})` : 'Rechercher un lieu adapté', progress: parsed.venueProvided ? 25 : 0, status: parsed.venueProvided ? 'active' : 'waiting_human' }]
          : [{ id: `m-${id}-${agentId}`, title: 'En attente des premières données validées', progress: 0, status: 'todo' }],
      activity: [
        {
          id: `act-${id}-${agentId}`,
          timestamp: ts,
          message: `Agent initialisé pour « ${parsed.coupleNames} » (aucune donnée fictive générée).`,
          phase: 'OBSERVER',
          kind: 'info',
          simulated: false,
        },
      ],
    };
  }

  const snapshot: EngineSnapshot = recomputeAgentMetrics({
    agents: initializedAgents,
    wedding: {
      profile: {
        coupleNames: parsed.coupleNames,
        dateISO: '',
        dateLabel: parsed.dateLabel,
        venue: parsed.venue,
        expectedGuests: parsed.guestCount,
        budgetCap: parsed.budgetCap,
        cagnotteTarget: Math.round((parsed.budgetCap * 0.25) / 100) * 100,
        cateringPerGuest,
      },
      timeline: buildIndicativeTimeline(parsed.venue),
      guests: [], // ZERO fake guests!
      tables: buildIndicativeTables(parsed.guestCount),
      budget: budgetLines,
      contributions: [], // ZERO fake contributions!
      vendors: [], // ZERO fake vendors!
      contracts: [], // ZERO fake contracts!
      logistics: [],
      music: [],
      messages: [], // ZERO fake sent messages!
      memories: [],
      securityChecks: [
        { id: 's1', label: 'Aucun paiement sans signature humaine', category: 'paiement', status: 'ok', detail: 'Verrou actif' },
        { id: 's2', label: 'Aucune donnée fictive injectée', category: 'rgpd', status: 'ok', detail: 'Projet réel initialisé proprement' },
        { id: 's3', label: 'Validation avant envoi externe', category: 'permission', status: 'ok', detail: 'Aucun message externe autorisé' },
      ],
    },
    validations,
    events: [
      {
        id: `evt-create-${id}`,
        idempotencyKey: `create-${id}`,
        timestamp: ts,
        source: 'user',
        targets: ['planning', 'invites', 'budget', 'logistique'],
        phase: 'PLANIFIER',
        message: `Projet « ${parsed.coupleNames} » créé (${parsed.missingFields.length} info(s) à préciser, 0 faux prestataire).`,
        simulated: false,
        costEstimateEur: 0,
        status: 'ok',
      },
    ],
    pulses: [],
    activePhase: null,
    activeScenario: null,
    automationLevel: 2,
    seenKeys: [`create-${id}`],
    totalSimulatedCostEur: 0,
    aiCallsCount: 0,
    localRuleRuns: 0,
    memoryMeta,
  });

  const dateStr = nowISODate();
  return {
    id,
    name: parsed.coupleNames,
    isDemo: false,
    createdAt: dateStr,
    updatedAt: dateStr,
    missingFields: parsed.missingFields,
    preferences: parsed.preferences,
    snapshot,
    formulas: createInitialFormulas(),
  };
}

/**
 * Wraps the Camille & Gabriel demo wedding as a strictly isolated demo project.
 */
export function createDemoProject(): WeddingProjectRecord {
  const snapshot = recomputeAgentMetrics(createInitialSnapshot());
  return {
    id: DEMO_PROJECT_ID,
    name: 'Camille & Gabriel (Démo)',
    isDemo: true,
    createdAt: '2026-12-01',
    updatedAt: nowISODate(),
    missingFields: [],
    preferences: 'Démonstration pilote — Mont Noir, 80 invités, 25 000 €',
    snapshot,
    formulas: createInitialFormulas(),
  };
}

export function exportProjectAsJSON(project: WeddingProjectRecord): string {
  return JSON.stringify(project, null, 2);
}
