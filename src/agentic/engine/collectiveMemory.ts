import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeExpectedCatering,
  computeGuestStats,
  computeTableStats,
  formatEur,
} from './calculations';
import { AimeFormula } from './formulaEngine';
import {
  AgentId,
  DependencyDomain,
  EngineSnapshot,
  ImpactNode,
  ImpactTrace,
  MemoryHistoryEntry,
  MemoryIssue,
  MemoryOrigin,
  MemoryOverrideMetadata,
  MemoryRecord,
  MemoryReport,
  MemoryValidationStatus,
} from './types';

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Guard rule required by AIME Collective Memory:
 * A Gemini assumption must NEVER silently overwrite a validated datum.
 */
export function canOverwriteMemory(
  existingStatus: MemoryValidationStatus,
  incomingOrigin: MemoryOrigin
): { allowed: boolean; reason: string } {
  if (existingStatus === 'validated' && incomingOrigin === 'gemini') {
    return {
      allowed: false,
      reason: 'Donnée validée protégée : une hypothèse Gemini ne peut pas la remplacer silencieusement.',
    };
  }
  return { allowed: true, reason: 'Mise à jour autorisée.' };
}

export function applyMemoryOverride(
  existingMeta: Record<string, MemoryOverrideMetadata> | undefined,
  recordId: string,
  params: {
    origin: MemoryOrigin;
    previousValue: string;
    newValue: string;
    validationStatus: MemoryValidationStatus;
    note: string;
  }
): {
  meta: Record<string, MemoryOverrideMetadata>;
  applied: boolean;
  blockedReason?: string;
} {
  const prev = existingMeta?.[recordId];
  if (prev) {
    const check = canOverwriteMemory(prev.validationStatus, params.origin);
    if (!check.allowed) {
      return {
        meta: existingMeta ?? {},
        applied: false,
        blockedReason: check.reason,
      };
    }
  }

  const entry: MemoryHistoryEntry = {
    at: nowHHMM(),
    origin: params.origin,
    previousValue: params.previousValue,
    newValue: params.newValue,
    note: params.note,
  };

  return {
    applied: true,
    meta: {
      ...(existingMeta ?? {}),
      [recordId]: {
        origin: params.origin,
        updatedAt: entry.at,
        validationStatus: params.validationStatus,
        history: [entry, ...(prev?.history ?? []).slice(0, 7)],
      },
    },
  };
}

/**
 * Domain-to-agent mapping for the real wedding dependency graph.
 */
export const DOMAIN_OWNER_AGENT: Record<DependencyDomain, AgentId> = {
  guests: 'invites',
  tables: 'placement',
  vendors: 'prestataires',
  contracts: 'contrats',
  budget: 'budget',
  contributions: 'cagnotte',
  timeline: 'planning',
  logistics: 'logistique',
  music: 'musique',
  messages: 'communication',
  memories: 'souvenirs',
  missions: 'securite',
};

interface DependencyEdgeSpec {
  to: DependencyDomain;
  reason: string;
}

/**
 * Real dependency graph linking guests, tables, vendors, contracts, budget,
 * contributions, schedule, logistics, music, messages, memories, and missions.
 */
export const DEPENDENCY_GRAPH: Record<DependencyDomain, DependencyEdgeSpec[]> = {
  guests: [
    { to: 'tables', reason: 'Capacité des tables et placement' },
    { to: 'budget', reason: 'Coût traiteur par convive' },
    { to: 'logistics', reason: 'Rotations navettes et accueil' },
    { to: 'messages', reason: 'Notifications et rappels RSVP' },
  ],
  tables: [
    { to: 'guests', reason: 'Assignations des invités confirmés' },
    { to: 'vendors', reason: 'Service traiteur par table' },
  ],
  vendors: [
    { to: 'contracts', reason: 'Avenants et signatures prestataires' },
    { to: 'budget', reason: 'Engagements financiers engagés' },
    { to: 'timeline', reason: 'Disponibilités et créneaux jour J' },
    { to: 'messages', reason: 'Coordination prestataires' },
  ],
  contracts: [
    { to: 'budget', reason: 'Acomptes et restes à payer' },
    { to: 'contributions', reason: 'Couverture par la cagnotte' },
    { to: 'missions', reason: 'Vérifications juridiques et échéances' },
  ],
  budget: [
    { to: 'contributions', reason: 'Besoin de financement complémentaire' },
    { to: 'contracts', reason: 'Validation des échéances' },
    { to: 'missions', reason: 'Contrôle du plafond budgétaire' },
  ],
  contributions: [
    { to: 'budget', reason: 'Capacité de couverture disponible' },
    { to: 'contracts', reason: 'Affectation possible aux acomptes' },
  ],
  timeline: [
    { to: 'logistics', reason: 'Horaires navettes et transferts' },
    { to: 'music', reason: 'Enchaînement des sets musicaux' },
    { to: 'vendors', reason: 'Heures d’intervention prestataires' },
    { to: 'messages', reason: 'Diffusion des horaires ajustés' },
  ],
  logistics: [
    { to: 'timeline', reason: 'Contraintes de trajet et marge horaire' },
    { to: 'messages', reason: 'Consignes envoyées aux témoins' },
  ],
  music: [
    { to: 'timeline', reason: 'Durée des temps forts de la soirée' },
    { to: 'vendors', reason: 'Matériel et horaires DJ/musiciens' },
  ],
  messages: [
    { to: 'missions', reason: 'Validation humaine avant envoi externe' },
  ],
  memories: [
    { to: 'messages', reason: 'Partage et collecte des souvenirs' },
  ],
  missions: [
    { to: 'budget', reason: 'Contrôle des seuils financiers' },
    { to: 'timeline', reason: 'Suivi des séquences critiques' },
  ],
};

/**
 * Breadth-first dependency trace with strict visited-set cycle guard.
 * Prevents infinite loops and identifies direct vs indirect impacts
 * plus existing reusable Formules AIME covering those domains.
 */
export function traceImpacts(
  sourceDomain: DependencyDomain,
  formulas: AimeFormula[] = [],
  maxDepth = 2
): ImpactTrace {
  const visited = new Set<DependencyDomain>([sourceDomain]);
  const queue: Array<{ domain: DependencyDomain; depth: number }> = [
    { domain: sourceDomain, depth: 0 },
  ];
  const direct: ImpactNode[] = [];
  const indirect: ImpactNode[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= maxDepth) continue;
    const edges = DEPENDENCY_GRAPH[current.domain] ?? [];
    for (const edge of edges) {
      if (visited.has(edge.to)) continue;
      visited.add(edge.to);
      const node: ImpactNode = {
        domain: edge.to,
        agentId: DOMAIN_OWNER_AGENT[edge.to],
        depth: current.depth + 1,
        reason: edge.reason,
      };
      if (node.depth === 1) direct.push(node);
      else indirect.push(node);
      queue.push({ domain: edge.to, depth: node.depth });
    }
  }

  const sourceAgent = DOMAIN_OWNER_AGENT[sourceDomain];
  const affectedAgents = Array.from(
    new Set([sourceAgent, ...direct.map((d) => d.agentId), ...indirect.map((i) => i.agentId)])
  );

  const affectedSet = new Set(affectedAgents);
  const linkedFormulaIds = formulas
    .filter((f) => f.enabled && f.agents.some((a) => affectedSet.has(a)) && f.agents.includes(sourceAgent))
    .slice(0, 3)
    .map((f) => f.id);

  return {
    sourceDomain,
    sourceAgent,
    direct,
    indirect,
    affectedAgents,
    linkedFormulaIds,
    guardNote: 'Parcours borné sans boucle (ensemble visité + profondeur max 2).',
  };
}

/**
 * Builds the live Collective Memory projection straight from the single source of truth
 * (EngineSnapshot.wedding) with origin, timestamp, validation status, history,
 * and automatic detection of contradictions, missing info, and obsolete records.
 */
export function buildCollectiveMemoryReport(snapshot: EngineSnapshot): MemoryReport {
  const { wedding, memoryMeta } = snapshot;
  const gStats = computeGuestStats(wedding);
  const tStats = computeTableStats(wedding);
  const bStats = computeBudgetTotals(wedding);
  const cStats = computeCagnotteTotals(wedding);
  const kStats = computeContractTotals(wedding);
  const catering = computeExpectedCatering(wedding);
  const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
  const ts = nowHHMM();

  const resolveMeta = (
    id: string,
    defaultOrigin: MemoryOrigin,
    defaultStatus: MemoryValidationStatus
  ) => {
    const o = memoryMeta?.[id];
    return {
      origin: o?.origin ?? defaultOrigin,
      updatedAt: o?.updatedAt ?? 'Initial',
      validationStatus: o?.validationStatus ?? defaultStatus,
      history: o?.history ?? [],
    };
  };

  const makeRecord = (
    id: string,
    domain: DependencyDomain,
    label: string,
    value: string,
    ownerAgent: AgentId,
    defaultOrigin: MemoryOrigin,
    defaultStatus: MemoryValidationStatus
  ): MemoryRecord => ({
    id,
    domain,
    label,
    value,
    ownerAgent,
    ...resolveMeta(id, defaultOrigin, defaultStatus),
  });

  const cateringLine = wedding.budget.find((l) => l.perGuestUnit);
  const delayedVendors = wedding.vendors.filter((v) => v.status === 'delayed');
  const shiftedEvents = wedding.timeline.filter((e) => e.status === 'shifted');
  const awaitingMessages = wedding.messages.filter((m) => m.status === 'awaiting_approval');
  const hasSimulatedContrib = wedding.contributions.some((c) => c.simulated);

  const records: MemoryRecord[] = [
    makeRecord(
      'mem:profile.couple',
      'missions',
      'Couple & date du mariage',
      `${wedding.profile.coupleNames} · ${wedding.profile.dateLabel}`,
      'planning',
      'user',
      'validated'
    ),
    makeRecord(
      'mem:profile.venue',
      'logistics',
      'Lieu de réception',
      wedding.profile.venue,
      'logistique',
      'user',
      'validated'
    ),
    makeRecord(
      'mem:profile.budgetCap',
      'budget',
      'Plafond budgétaire',
      formatEur(wedding.profile.budgetCap),
      'budget',
      'user',
      'validated'
    ),
    makeRecord(
      'mem:guests.confirmed',
      'guests',
      'Invités confirmés / total',
      `${gStats.confirmed} confirmés · ${gStats.pending} en attente / ${gStats.total}`,
      'invites',
      'system',
      gStats.pending > 0 ? 'pending' : 'validated'
    ),
    makeRecord(
      'mem:tables.capacity',
      'tables',
      'Capacité des tables',
      `${gStats.seated} assis / ${totalSeats} places`,
      'placement',
      'system',
      gStats.unseated > 0 ? 'pending' : 'validated'
    ),
    makeRecord(
      'mem:budget.catering',
      'budget',
      'Ligne traiteur calculée',
      `${formatEur(cateringLine?.actual ?? catering.expectedActual)} (${catering.confirmedCount} × ${catering.unitCost} €)`,
      'budget',
      'system',
      cateringLine && cateringLine.actual === catering.expectedActual ? 'validated' : 'pending'
    ),
    makeRecord(
      'mem:cagnotte.confirmed',
      'contributions',
      'Cagnotte confirmée',
      `${formatEur(cStats.confirmed)} / ${formatEur(cStats.target)}`,
      'cagnotte',
      hasSimulatedContrib ? 'simulation' : 'user',
      hasSimulatedContrib ? 'assumed' : 'validated'
    ),
    makeRecord(
      'mem:contracts.status',
      'contracts',
      'Contrats signés & restants',
      `${kStats.signed}/${kStats.total} signés · ${formatEur(kStats.amountDue)} dus`,
      'contrats',
      'system',
      kStats.dueSoon > 0 || kStats.pendingSignature > 0 ? 'pending' : 'validated'
    ),
    makeRecord(
      'mem:timeline.schedule',
      'timeline',
      'Séquences du jour J',
      `${wedding.timeline.length} séquences (${shiftedEvents.length} décalée${shiftedEvents.length > 1 ? 's' : ''})`,
      'planning',
      'system',
      shiftedEvents.length > 0 ? 'obsolete' : 'validated'
    ),
    makeRecord(
      'mem:messages.queue',
      'messages',
      'Communications en attente',
      awaitingMessages.length > 0 ? `${awaitingMessages.length} brouillon(s) à valider` : 'Aucune en attente',
      'communication',
      awaitingMessages.some((m) => m.simulated) ? 'simulation' : 'system',
      awaitingMessages.length > 0 ? 'pending' : 'validated'
    ),
  ];

  // --- Automatic Detection: Contradictions, Missing Info, Obsolete Data ---
  const issues: MemoryIssue[] = [];

  // 1. Contradiction: Catering line != confirmed guests * unitCost
  if (cateringLine && cateringLine.actual !== catering.expectedActual) {
    issues.push({
      id: 'issue-catering-drift',
      kind: 'contradiction',
      severity: 'critical',
      domain: 'budget',
      agentId: 'budget',
      relatedAgents: ['invites', 'prestataires'],
      title: 'Écart traiteur vs invités confirmés',
      detail: `Ligne traiteur (${formatEur(cateringLine.actual)}) différente du calcul exact (${formatEur(catering.expectedActual)}).`,
      epistemic: 'fact',
    });
  }

  // 2. Contradiction: Confirmed guests exceed total table capacity
  if (gStats.confirmed > totalSeats) {
    issues.push({
      id: 'issue-capacity-contradiction',
      kind: 'contradiction',
      severity: 'critical',
      domain: 'tables',
      agentId: 'placement',
      relatedAgents: ['invites', 'planning'],
      title: 'Invités confirmés > places disponibles',
      detail: `${gStats.confirmed} confirmés pour seulement ${totalSeats} places assises.`,
      epistemic: 'fact',
    });
  }

  // 3. Contradiction: Budget committed exceeds validated cap
  if (bStats.overBudget) {
    issues.push({
      id: 'issue-budget-cap-exceeded',
      kind: 'contradiction',
      severity: 'critical',
      domain: 'budget',
      agentId: 'budget',
      relatedAgents: ['cagnotte', 'prestataires', 'securite'],
      title: 'Engagements supérieurs au plafond validé',
      detail: `${formatEur(bStats.actual)} engagés contre un plafond validé de ${formatEur(bStats.cap)}.`,
      epistemic: 'fact',
    });
  }

  // 4. Contradiction: Overbooked table(s)
  const overbooked = tStats.filter((t) => t.overbooked);
  if (overbooked.length > 0) {
    issues.push({
      id: 'issue-table-overbooked',
      kind: 'contradiction',
      severity: 'critical',
      domain: 'tables',
      agentId: 'placement',
      relatedAgents: ['invites'],
      title: `${overbooked.length} table(s) dépassent leur capacité`,
      detail: overbooked.map((t) => `${t.name} (${t.occupied}/${t.capacity})`).join(', '),
      epistemic: 'fact',
    });
  }

  // 5. Missing essential info: confirmed guests without assigned table
  if (gStats.unseated > 0) {
    issues.push({
      id: 'issue-missing-seats',
      kind: 'missing',
      severity: 'attention',
      domain: 'tables',
      agentId: 'placement',
      relatedAgents: ['invites'],
      title: `${gStats.unseated} invité(s) confirmé(s) sans table`,
      detail: 'Des places existent encore ; le placement doit être complété.',
      epistemic: 'fact',
    });
  }

  // 6. Missing essential info: pending dietary details on confirmed guests
  const missingDietary = wedding.guests.filter(
    (g) => g.rsvp === 'confirmed' && (!g.dietary || g.dietary.trim() === '')
  );
  if (missingDietary.length > 0) {
    issues.push({
      id: 'issue-missing-dietary',
      kind: 'missing',
      severity: 'attention',
      domain: 'guests',
      agentId: 'invites',
      relatedAgents: ['prestataires'],
      title: `${missingDietary.length} régime(s) alimentaire(s) manquant(s)`,
      detail: 'Information requise par le traiteur avant le verrouillage du menu.',
      epistemic: 'fact',
    });
  }

  // 7. Missing essential info: unconfirmed RSVP responses
  if (gStats.pending > 0) {
    issues.push({
      id: 'issue-missing-rsvp',
      kind: 'missing',
      severity: 'attention',
      domain: 'guests',
      agentId: 'invites',
      relatedAgents: ['budget', 'placement', 'communication'],
      title: `${gStats.pending} réponse(s) RSVP manquante(s)`,
      detail: `Impact potentiel sur le traiteur : jusqu’à +${formatEur(gStats.pending * catering.unitCost)}.`,
      epistemic: 'forecast',
    });
  }

  // 8. Missing essential info: contracts unsigned / due soon
  if (kStats.pendingSignature > 0 || kStats.dueSoon > 0) {
    issues.push({
      id: 'issue-missing-signatures',
      kind: 'missing',
      severity: 'attention',
      domain: 'contracts',
      agentId: 'contrats',
      relatedAgents: ['prestataires', 'securite'],
      title: `${kStats.pendingSignature + kStats.dueSoon} contrat(s) à finaliser`,
      detail: `${formatEur(kStats.amountDue)} d’engagements restant à sécuriser.`,
      epistemic: 'fact',
    });
  }

  // 9. Obsolete data: delayed vendor with unshifted downstream logistics / music
  if (delayedVendors.length > 0 && wedding.logistics.every((l) => l.status === 'ready')) {
    issues.push({
      id: 'issue-obsolete-logistics',
      kind: 'obsolete',
      severity: 'attention',
      domain: 'logistics',
      agentId: 'logistique',
      relatedAgents: ['planning', 'prestataires'],
      title: 'Horaires logistiques potentiellement obsolètes',
      detail: `${delayedVendors[0].name} affiche +${delayedVendors[0].delayMinutes} min de retard sans alerte navette.`,
      epistemic: 'hypothesis',
    });
  }

  // 10. Obsolete data: shifted timeline events with pending notification drafts
  if (shiftedEvents.length > 0) {
    issues.push({
      id: 'issue-obsolete-schedule',
      kind: 'obsolete',
      severity: 'attention',
      domain: 'timeline',
      agentId: 'planning',
      relatedAgents: ['communication', 'logistique', 'musique'],
      title: `${shiftedEvents.length} horaire(s) décalé(s) à resynchroniser`,
      detail: 'Vérifiez que les prestataires et invités disposent de la dernière version.',
      epistemic: 'fact',
    });
  }

  return {
    records,
    issues,
    contradictionsCount: issues.filter((i) => i.kind === 'contradiction').length,
    missingCount: issues.filter((i) => i.kind === 'missing').length,
    obsoleteCount: issues.filter((i) => i.kind === 'obsolete').length,
    protectedCount: records.filter((r) => r.validationStatus === 'validated').length,
    lastSyncedAt: ts,
  };
}
