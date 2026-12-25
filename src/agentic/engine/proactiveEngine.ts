import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  formatEur,
  recalculateCateringLine,
} from './calculations';
import { buildCollectiveMemoryReport } from './collectiveMemory';
import { computePredictiveAlerts } from './consequenceSimulator';
import {
  AgentId,
  AutomationLevel,
  ConvergenceSummary,
  EngineSnapshot,
  PriorityItem,
  ValidationItem,
} from './types';

export const AUTOMATION_LEVEL_META: Record<
  AutomationLevel,
  { label: string; short: string; description: string }
> = {
  1: {
    label: 'Observer et conseiller',
    short: 'Conseiller',
    description: 'Détecte les priorités et émet des recommandations sans rien modifier.',
  },
  2: {
    label: 'Préparer et demander validation',
    short: 'Préparer',
    description: 'Prépare les brouillons et ajustements internes puis demande votre accord.',
  },
  3: {
    label: 'Exécuter automatiquement (interne)',
    short: 'Auto interne',
    description:
      'Exécute les équilibrages internes autorisés. Paiements, signatures et envois externes restent bloqués.',
  },
};

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function computePriorityScore(params: {
  kind: PriorityItem['kind'];
  urgency: number;
  financialImpactEur: number;
  dependenciesCount: number;
  hasDeadline: boolean;
}): number {
  const kindBonus =
    params.kind === 'conflict' ? 40 : params.kind === 'decision' ? 28 : params.kind === 'deadline' ? 16 : 6;
  const financeBonus = Math.min(25, Math.round(params.financialImpactEur / 250));
  const depBonus = Math.min(15, params.dependenciesCount * 4);
  const deadlineBonus = params.hasDeadline ? 10 : 0;
  return Math.round(params.urgency + kindBonus + financeBonus + depBonus + deadlineBonus);
}

/**
 * Pure deterministic proactive evaluator (zero Gemini cost).
 * Observes live wedding state, detects anomalies/deadlines/opportunities,
 * ranks priorities by urgency + financial impact + dependencies + deadline,
 * and safely auto-applies pre-authorized internal actions at AutomationLevel 3.
 */
export function runProactiveCycle(snapshot: EngineSnapshot): {
  snapshot: EngineSnapshot;
  summary: ConvergenceSummary;
  newConvergingPulses: Array<{ from: AgentId; to: AgentId; label: string }>;
} {
  const wedding = snapshot.wedding;
  const level = snapshot.automationLevel ?? 2;
  const MAX_AUTO_ACTIONS = 3;

  let nextGuests = wedding.guests;
  let nextBudget = wedding.budget;
  let nextValidations = [...snapshot.validations];
  let nextSeenKeys = [...snapshot.seenKeys];
  let nextEvents = [...snapshot.events];
  const autoAppliedLabels: string[] = [];
  const pulses: Array<{ from: AgentId; to: AgentId; label: string }> = [];

  const gStats = computeGuestStats(wedding);
  const tStats = computeTableStats(wedding);
  const bStats = computeBudgetTotals(wedding);
  const cStats = computeCagnotteTotals(wedding);
  const kStats = computeContractTotals(wedding);

  // --- Safe internal auto-execution when Level 3 is enabled ---
  let autoCount = 0;

  // 1. Auto-seat unseated confirmed guests onto free table seats (internal & reversible)
  if (level === 3 && gStats.unseated > 0 && autoCount < MAX_AUTO_ACTIONS) {
    const freeTables = tStats.filter((t) => t.free > 0);
    if (freeTables.length > 0) {
      let tableCursor = 0;
      const seatedMap = new Map(freeTables.map((t) => [t.id, t.free]));
      let newlySeated = 0;
      nextGuests = nextGuests.map((g) => {
        if (g.rsvp === 'confirmed' && g.tableId === null) {
          while (tableCursor < freeTables.length) {
            const candidate = freeTables[tableCursor];
            const rem = seatedMap.get(candidate.id) ?? 0;
            if (rem > 0) {
              seatedMap.set(candidate.id, rem - 1);
              newlySeated++;
              return { ...g, tableId: candidate.id };
            }
            tableCursor++;
          }
        }
        return g;
      });
      if (newlySeated > 0) {
        autoCount++;
        const key = `auto-seat-${newlySeated}-${gStats.confirmed}`;
        if (!nextSeenKeys.includes(key)) {
          nextSeenKeys.push(key);
          autoAppliedLabels.push(`${newlySeated} invité(s) replacé(s) automatiquement`);
          pulses.push({ from: 'invites', to: 'placement', label: 'Placement auto' });
          nextEvents = [
            {
              id: `evt-auto-${Date.now()}`,
              idempotencyKey: key,
              timestamp: nowHHMM(),
              source: 'placement',
              targets: ['invites'],
              phase: 'EXÉCUTER',
              message: `Action interne auto (Niveau 3) : ${newlySeated} invité(s) confirmé(s) placé(s) sur des sièges libres.`,
              simulated: false,
              costEstimateEur: 0,
              status: 'ok',
            },
            ...nextEvents.slice(0, 49),
          ];
        }
      }
    }
  }

  // 2. Auto-sync catering line to confirmed guest count at Level 2 or 3 (canonical helper)
  const cateringSync = recalculateCateringLine({ ...wedding, guests: nextGuests, budget: nextBudget });
  if (level >= 2 && cateringSync.changed && autoCount < MAX_AUTO_ACTIONS) {
    autoCount++;
    nextBudget = cateringSync.budget;
    const key = `auto-cat-${cateringSync.expectedActual}`;
    if (!nextSeenKeys.includes(key)) {
      nextSeenKeys.push(key);
      pulses.push({ from: 'invites', to: 'budget', label: 'Sync traiteur' });
      nextEvents = [
        {
          id: `evt-cat-${Date.now()}`,
          idempotencyKey: key,
          timestamp: nowHHMM(),
          source: 'budget',
          targets: ['prestataires'],
          phase: 'SYNCHRONISER',
          message: `Recalcul déterministe traiteur : ${formatEur(cateringSync.expectedActual)} (sans appel IA).`,
          simulated: false,
          costEstimateEur: 0,
          status: 'ok',
        },
        ...nextEvents.slice(0, 49),
      ];
    }
  }

  // 3. Proactive validation creation for budget overrun (Level >= 2, deduplicated)
  const updatedBudgetStats = computeBudgetTotals({ ...wedding, budget: nextBudget });
  if (updatedBudgetStats.overBudget && level >= 2) {
    const key = `proactive-overbudget-${updatedBudgetStats.actual}`;
    const alreadyExists = nextValidations.some((v) => v.status === 'pending' && v.agentId === 'budget');
    if (!alreadyExists && !nextSeenKeys.includes(key)) {
      nextSeenKeys.push(key);
      const val: ValidationItem = {
        id: `val-proactive-budget-${Date.now()}`,
        agentId: 'budget',
        title: `Dépassement détecté : ${formatEur(Math.abs(updatedBudgetStats.remaining))}`,
        description: 'Le total engagé dépasse votre enveloppe de 25 000 €. Souhaitez-vous explorer un plan d’économie ?',
        impact: 'Mobilise Budget, Prestataires et Cagnotte.',
        severity: 'conflict',
        status: 'pending',
        createdAt: nowHHMM(),
        simulated: false,
        actionType: 'allocate_funds',
      };
      nextValidations = [val, ...nextValidations];
      pulses.push({ from: 'budget', to: 'securite', label: 'Alerte plafond' });
    }
  }

  // 4. Proactive detection of newly delayed vendors -> propose comms check (deduplicated)
  const delayedVendors = wedding.vendors.filter((v) => v.status === 'delayed');
  if (delayedVendors.length > 0 && level >= 2) {
    const v = delayedVendors[0];
    const key = `proactive-delay-${v.id}-${v.delayMinutes}`;
    const hasPending = nextValidations.some(
      (val) => val.status === 'pending' && val.title.includes(v.name)
    );
    if (!hasPending && !nextSeenKeys.includes(key)) {
      nextSeenKeys.push(key);
      nextValidations = [
        {
          id: `val-delay-${Date.now()}`,
          agentId: 'planning',
          title: `Retard détecté : ${v.name} (+${v.delayMinutes} min)`,
          description: 'Vérifiez l’impact sur les séquences du jour J, la musique et les navettes.',
          impact: 'Mobilise Planning, Logistique, Musique et Communication.',
          severity: 'conflict',
          status: 'pending',
          createdAt: nowHHMM(),
          simulated: true,
          actionType: 'update_schedule',
        },
        ...nextValidations,
      ];
      pulses.push({ from: 'prestataires', to: 'planning', label: 'Retard détecté' });
    }
  }

  // --- Build Ranked Convergence Priority Queue ---
  const priorities: PriorityItem[] = [];

  // A. Pending human validations (highest priority items converging to center)
  for (const val of nextValidations) {
    if (val.status !== 'pending') continue;
    const isConflict = val.severity === 'conflict';
    const related = snapshot.agents[val.agentId]?.dependencies ?? [];
    const financialImpactEur =
      val.agentId === 'budget'
        ? Math.max(200, Math.abs(updatedBudgetStats.remaining))
        : val.agentId === 'contrats'
        ? kStats.amountDue
        : val.agentId === 'prestataires'
        ? 1450
        : 0;
    const kind = isConflict ? 'conflict' : 'decision';
    priorities.push({
      id: `prio-val-${val.id}`,
      key: `val-${val.id}`,
      kind,
      agentId: val.agentId,
      relatedAgents: related.slice(0, 3),
      title: val.title,
      description: val.description,
      urgency: isConflict ? 92 : 76,
      financialImpactEur,
      deadlineLabel: val.createdAt,
      score: computePriorityScore({
        kind,
        urgency: isConflict ? 92 : 76,
        financialImpactEur,
        dependenciesCount: related.length,
        hasDeadline: true,
      }),
      requiresHumanValidation: true,
      simulated: Boolean(val.simulated),
      validationId: val.id,
    });
  }

  // B. Overbooked tables anomaly
  const overbookedTables = computeTableStats({ ...wedding, guests: nextGuests }).filter((t) => t.overbooked);
  if (overbookedTables.length > 0) {
    priorities.push({
      id: 'prio-overbook',
      key: 'overbooked-tables',
      kind: 'conflict',
      agentId: 'placement',
      relatedAgents: ['invites', 'planning'],
      title: `${overbookedTables.length} table(s) en surcharge`,
      description: `${overbookedTables.map((t) => t.name).join(', ')} dépasse la capacité prévue.`,
      urgency: 88,
      financialImpactEur: 0,
      score: computePriorityScore({
        kind: 'conflict',
        urgency: 88,
        financialImpactEur: 0,
        dependenciesCount: 2,
        hasDeadline: false,
      }),
      requiresHumanValidation: false,
      simulated: false,
    });
  }

  // C. Floral line slight variance (deterministic observation)
  const flowerLine = nextBudget.find((l) => l.id === 'b5' && l.actual > l.planned);
  if (flowerLine && !updatedBudgetStats.overBudget) {
    const diff = flowerLine.actual - flowerLine.planned;
    priorities.push({
      id: 'prio-flower-var',
      key: 'flower-variance',
      kind: 'mission',
      agentId: 'budget',
      relatedAgents: ['prestataires', 'contrats'],
      title: `Écart floral de +${formatEur(diff)}`,
      description: `${flowerLine.vendor} dépasse le prévisionnel (${formatEur(flowerLine.planned)}).`,
      urgency: 48,
      financialImpactEur: diff,
      score: computePriorityScore({
        kind: 'mission',
        urgency: 48,
        financialImpactEur: diff,
        dependenciesCount: 2,
        hasDeadline: false,
      }),
      requiresHumanValidation: false,
      simulated: false,
    });
  }

  // D. Unseated confirmed guests (when Level 1 or 2 hasn't auto-seated them)
  const updatedGuestStats = computeGuestStats({ ...wedding, guests: nextGuests });
  if (updatedGuestStats.unseated > 0) {
    priorities.push({
      id: 'prio-unseated',
      key: 'unseated-guests',
      kind: 'mission',
      agentId: 'placement',
      relatedAgents: ['invites'],
      title: `${updatedGuestStats.unseated} invité(s) confirmé(s) à placer`,
      description: 'Des places libres existent sur les tables circulaires.',
      urgency: 62,
      financialImpactEur: 0,
      score: computePriorityScore({
        kind: 'mission',
        urgency: 62,
        financialImpactEur: 0,
        dependenciesCount: 1,
        hasDeadline: false,
      }),
      requiresHumanValidation: false,
      simulated: false,
      autoExecutable: true,
    });
  }

  // E. Upcoming contract deadlines
  const nextContracts = wedding.contracts.filter((c) => c.status !== 'signed');
  if (nextContracts.length > 0) {
    const first = nextContracts[0];
    priorities.push({
      id: `prio-contract-${first.id}`,
      key: `contract-${first.id}`,
      kind: 'deadline',
      agentId: 'contrats',
      relatedAgents: ['prestataires', 'budget', 'securite'],
      title: `Échéance : ${first.title}`,
      description: `À signer / régler avant le ${first.dueDate} (${formatEur(first.amountDue)}).`,
      urgency: 56,
      financialImpactEur: first.amountDue,
      deadlineLabel: first.dueDate,
      score: computePriorityScore({
        kind: 'deadline',
        urgency: 56,
        financialImpactEur: first.amountDue,
        dependenciesCount: 3,
        hasDeadline: true,
      }),
      requiresHumanValidation: true,
      simulated: true,
    });
  }

  // F. Opportunity: Cagnotte can cover upcoming installment
  if (cStats.confirmed >= 1450 && nextContracts.length > 0) {
    priorities.push({
      id: 'prio-cagnotte-opp',
      key: 'cagnotte-opportunity',
      kind: 'mission',
      agentId: 'cagnotte',
      relatedAgents: ['budget', 'contrats'],
      title: 'Fonds disponibles pour couvrir un acompte',
      description: `${formatEur(cStats.confirmed)} confirmés dans la cagnotte (données simulées).`,
      urgency: 38,
      financialImpactEur: cStats.confirmed,
      score: computePriorityScore({
        kind: 'mission',
        urgency: 38,
        financialImpactEur: cStats.confirmed,
        dependenciesCount: 2,
        hasDeadline: false,
      }),
      requiresHumanValidation: false,
      simulated: true,
    });
  }

  // Sort strictly by composite score descending
  priorities.sort((a, b) => b.score - a.score);

  const decisionsCount = priorities.filter((p) => p.kind === 'decision').length;
  const conflictsCount = priorities.filter((p) => p.kind === 'conflict').length;
  const missionsCount = priorities.filter((p) => p.kind === 'mission').length;
  const deadlinesCount = priorities.filter((p) => p.kind === 'deadline').length;

  const urgentItems = priorities.filter((p) => p.kind === 'conflict' || p.kind === 'decision');
  const convergingAgents = Array.from(new Set(urgentItems.map((p) => p.agentId)));

  const overallHealth: ConvergenceSummary['overallHealth'] =
    conflictsCount > 0 ? 'critical' : decisionsCount > 0 ? 'attention' : 'calm';

  const headline =
    overallHealth === 'calm'
      ? 'Tout est sous contrôle'
      : conflictsCount > 0
      ? `${conflictsCount} alerte${conflictsCount > 1 ? 's' : ''} · ${decisionsCount} décision${decisionsCount > 1 ? 's' : ''}`
      : `${decisionsCount} décision${decisionsCount > 1 ? 's' : ''} à valider`;

  const nextDeadlineItem = priorities.find((p) => p.deadlineLabel);

  const nextSnapshot: EngineSnapshot = {
    ...snapshot,
    wedding: { ...wedding, guests: nextGuests, budget: nextBudget },
    validations: nextValidations,
    seenKeys: nextSeenKeys.slice(-100),
    events: nextEvents,
    localRuleRuns: (snapshot.localRuleRuns ?? 0) + 1,
  };

  const memoryReport = buildCollectiveMemoryReport(nextSnapshot);
  const predictiveAlerts = computePredictiveAlerts(nextSnapshot.wedding, memoryReport);

  return {
    snapshot: nextSnapshot,
    summary: {
      overallHealth,
      headline,
      decisionsCount,
      conflictsCount,
      missionsCount,
      deadlinesCount,
      nextDeadline: nextDeadlineItem?.deadlineLabel,
      convergingAgents,
      priorities,
      predictiveAlerts,
      memoryIssuesCount: memoryReport.issues.length,
      lastEvaluatedAt: nowHHMM(),
      localRuleRuns: nextSnapshot.localRuleRuns,
    },
    newConvergingPulses: pulses,
  };
}

/**
 * Pure read-only evaluation used inside React useMemo.
 * Never mutates state or increments run counters.
 */
export function evaluateConvergence(snapshot: EngineSnapshot): ConvergenceSummary {
  const readOnlySnapshot: EngineSnapshot = {
    ...snapshot,
    automationLevel: 1, // strictly read-only evaluation
  };
  return {
    ...runProactiveCycle(readOnlySnapshot).summary,
    localRuleRuns: snapshot.localRuleRuns ?? 0,
  };
}
