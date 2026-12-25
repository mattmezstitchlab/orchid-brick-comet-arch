import {
  computeContractTotals,
  computeEconomicBreakdown,
  computeGuestStats,
  computeTableStats,
  computeVendorSummary,
  formatEur,
  recalculateCateringLine,
} from './calculations';
import { buildCollectiveMemoryReport } from './collectiveMemory';
import { cloneWeddingState } from './consequenceSimulator';
import { runAimeConvergence } from './convergenceEngine';
import { AimeFormula } from './formulaEngine';
import {
  AgentId,
  AutopilotAuthClass,
  AutopilotGoal,
  AutopilotLogEntry,
  AutopilotMission,
  AutopilotPhase,
  AutopilotSnapshotState,
  EngineSnapshot,
  ValidationItem,
  WeddingDataState,
} from './types';

export const AUTOPILOT_LIMITS = {
  MAX_ACTIONS_PER_CYCLE: 3,
  MAX_RETRIES: 2,
  MAX_HISTORY: 24,
  MAX_PROCESSED_KEYS: 120,
} as const;

export const AUTOPILOT_AUTH_LABEL: Record<AutopilotAuthClass, string> = {
  interne_reversible: 'Interne réversible',
  proposition: 'Proposition',
  decision_humaine: 'Décision humaine',
  action_externe_bloquee: 'Externe bloqué',
};

/**
 * Hosting-agnostic scheduler contract.
 * Keeps future background execution (Cloud Scheduler / Cloudflare Cron / Supabase Cron)
 * decoupled from the browser runtime without migrating today.
 */
export interface AutopilotSchedulerAdapter {
  readonly id: string;
  readonly backgroundSupported: boolean;
  readonly description: string;
  start(onTick: () => void, intervalMs?: number): () => void;
}

/**
 * Honest foreground-only browser adapter: NEVER pretends to run when the browser is closed.
 */
export function createBrowserForegroundScheduler(): AutopilotSchedulerAdapter {
  return {
    id: 'browser-foreground-only',
    backgroundSupported: false,
    description:
      'Actif uniquement lorsque l’onglet est ouvert (aucune exécution revendiquée navigateur fermé). Interface prête pour un planificateur serveur ultérieur.',
    start(onTick, intervalMs = 60_000) {
      if (typeof window === 'undefined') return () => undefined;
      const timer = window.setInterval(onTick, intervalMs);
      return () => window.clearInterval(timer);
    },
  };
}

export function createInitialAutopilotState(): AutopilotSnapshotState {
  return {
    paused: false,
    lastRunAt: null,
    totalCycles: 0,
    goals: [],
    missions: [],
    history: [],
    processedKeys: [],
    pendingTriggers: [],
    blockedExternalCount: 0,
  };
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function roundMs(start: number): number {
  return Math.max(0.01, Math.round((nowMs() - start) * 100) / 100);
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Computes measurable persistent goals from the live project state.
 */
export function computeAutopilotGoals(wedding: WeddingDataState): AutopilotGoal[] {
  const econ = computeEconomicBreakdown(wedding);
  const gStats = computeGuestStats(wedding);
  const vStats = computeVendorSummary(wedding);
  const kStats = computeContractTotals(wedding);
  const party = wedding.timeline.find((e) => e.id === 'e8');
  const partyEnd = party ? party.startMinutes + party.durationMinutes : 1530;
  const curfewOk = partyEnd <= 1590;

  const budgetPct = econ.cap > 0 ? Math.max(0, Math.min(100, Math.round((1 - Math.max(0, econ.committed - econ.cap) / econ.cap) * 100))) : 0;
  const seatPct = gStats.confirmed > 0 ? Math.round((gStats.seated / gStats.confirmed) * 100) : gStats.total > 0 ? 100 : 0;
  const vendorPct = vStats.total > 0 ? Math.round((vStats.confirmed / vStats.total) * 100) : 0;
  const contractPct = kStats.total > 0 ? Math.round((kStats.signed / kStats.total) * 100) : 0;
  const schedulePct = curfewOk ? 100 : Math.max(0, Math.round(100 - ((partyEnd - 1590) / 120) * 60));

  return [
    {
      id: 'goal-budget',
      agentId: 'budget',
      label: 'Tenir le plafond budgétaire',
      metricLabel: `${formatEur(econ.committed)} / ${formatEur(econ.cap)}`,
      progressPct: budgetPct,
      status: econ.overBudget ? 'critical' : econ.available < 1500 ? 'attention' : 'ok',
      targetNote: econ.overBudget
        ? `Dépassement de ${formatEur(Math.abs(econ.available))}`
        : `Marge disponible ${formatEur(econ.available)}`,
    },
    {
      id: 'goal-guests',
      agentId: 'placement',
      label: 'Placer tous les confirmés',
      metricLabel: `${gStats.seated} / ${gStats.confirmed} placés`,
      progressPct: seatPct,
      status: gStats.unseated > 0 ? 'attention' : gStats.total === 0 ? 'attention' : 'ok',
      targetNote:
        gStats.total === 0
          ? 'Liste invités vide'
          : `${gStats.pending} en attente · ${gStats.unseated} sans table`,
    },
    {
      id: 'goal-vendors',
      agentId: 'prestataires',
      label: 'Sécuriser les prestataires',
      metricLabel: `${vStats.confirmed} / ${vStats.total} confirmés`,
      progressPct: vendorPct,
      status: vStats.delayed > 0 ? 'critical' : vStats.confirmed < vStats.total ? 'attention' : 'ok',
      targetNote:
        vStats.total === 0
          ? 'Aucun prestataire renseigné'
          : vStats.delayed > 0
          ? `${vStats.delayed} retard/indisponibilité`
          : `${vStats.pending} en attente`,
    },
    {
      id: 'goal-contracts',
      agentId: 'contrats',
      label: 'Clôturer les contrats',
      metricLabel: `${kStats.signed} / ${kStats.total} signés`,
      progressPct: contractPct,
      status: kStats.dueSoon > 0 ? 'attention' : kStats.total === 0 ? 'attention' : 'ok',
      targetNote:
        kStats.total === 0
          ? 'Aucun contrat enregistré'
          : `${formatEur(kStats.amountDue)} restant à signer / régler`,
    },
    {
      id: 'goal-schedule',
      agentId: 'planning',
      label: 'Respecter la limite horaire (02h30)',
      metricLabel: curfewOk ? 'Conforme' : `+${partyEnd - 1590} min`,
      progressPct: schedulePct,
      status: curfewOk ? 'ok' : 'critical',
      targetNote: curfewOk ? 'Aucune collision ni dépassement sonore' : 'Dérogation ou compression requise',
    },
  ];
}

/**
 * Post-execution invariant verifier. Never lets an internal auto-action corrupt signed contracts,
 * paid deposits, negative lines, or seat overbooking.
 */
function verifyInvariants(
  before: WeddingDataState,
  after: WeddingDataState
): { ok: boolean; reason?: string } {
  const signedVendors = new Set(
    before.contracts.filter((c) => c.status === 'signed').map((c) => c.vendorName)
  );
  for (const bLine of before.budget) {
    const aLine = after.budget.find((l) => l.id === bLine.id);
    if (!aLine) return { ok: false, reason: `Ligne budgétaire supprimée (${bLine.category})` };
    if (aLine.actual < 0) return { ok: false, reason: `Montant négatif détecté (${bLine.category})` };
    if (signedVendors.has(bLine.vendor) && aLine.actual < bLine.actual) {
      return { ok: false, reason: `Obligation signée modifiée (${bLine.vendor})` };
    }
    if (bLine.paid > 0 && aLine.actual < bLine.paid) {
      return { ok: false, reason: `Acompte payé non couvert (${bLine.vendor})` };
    }
  }
  const overbooked = computeTableStats(after).filter((t) => t.overbooked);
  if (overbooked.length > 0) {
    return { ok: false, reason: `Surcharge table détectée (${overbooked[0].name})` };
  }
  return { ok: true };
}

export interface AutopilotCycleOptions {
  triggerLabel: string;
  eventKey?: string;
  formulas?: AimeFormula[];
  /** Used strictly by deterministic tests to verify bounded retries & escalation */
  simulateInternalFailure?: boolean;
}

export interface AutopilotCycleOutput {
  snapshot: EngineSnapshot;
  autopilot: AutopilotSnapshotState;
  entry: AutopilotLogEntry;
  actionsExecuted: number;
  mobilizedAgents: AgentId[];
  changedWedding: boolean;
}

/**
 * AIME AUTOPILOT — Bounded supervised autonomous loop (0 Gemini calls).
 * Phases: Observer → Comprendre → Anticiper → Simuler → Converger → Agir → Vérifier
 */
export function runAutopilotCycle(
  snapshot: EngineSnapshot,
  options: AutopilotCycleOptions
): AutopilotCycleOutput {
  const t0 = nowMs();
  const prevState: AutopilotSnapshotState = snapshot.autopilot ?? createInitialAutopilotState();
  const phases: AutopilotLogEntry['phases'] = [];
  const mobilizedSet = new Set<AgentId>();
  const timeLabel = nowHHMM();
  const eventKey =
    options.eventKey ??
    `ap-${options.triggerLabel.toLowerCase().replace(/\s+/g, '-')}-${snapshot.wedding.guests.filter((g) => g.rsvp === 'confirmed').length}-${computeEconomicBreakdown(snapshot.wedding).committed}-${snapshot.wedding.vendors.filter((v) => v.status === 'delayed').length}`;

  // 1. Observer
  const pObs = nowMs();
  const origWedding = snapshot.wedding;
  const goals = computeAutopilotGoals(origWedding);
  const gStats = computeGuestStats(origWedding);
  const econ = computeEconomicBreakdown(origWedding);
  const kStats = computeContractTotals(origWedding);
  const vStats = computeVendorSummary(origWedding);
  const memoryReport = buildCollectiveMemoryReport(snapshot);
  const missingIssues = memoryReport.issues.filter((i) => i.kind === 'missing');
  const blockedMessages = origWedding.messages.filter((m) => m.status === 'awaiting_approval');
  const party = origWedding.timeline.find((e) => e.id === 'e8');
  const partyEnd = party ? party.startMinutes + party.durationMinutes : 1530;
  const scheduleOverrun = Math.max(0, partyEnd - 1590);

  phases.push({
    phase: 'Observer',
    note: `${goals.filter((g) => g.status !== 'ok').length} objectif(s) en tension · ${missingIssues.length} info(s) manquante(s) · ${blockedMessages.length} envoi(s) externe(s) bloqué(s).`,
    durationMs: roundMs(pObs),
  });

  // Immediate suspension guard
  if (prevState.paused) {
    const entry: AutopilotLogEntry = {
      id: `ap-log-${Date.now()}-paused`,
      at: timeLabel,
      trigger: options.triggerLabel,
      phases: [
        ...phases,
        {
          phase: 'Agir',
          note: 'Autonomie suspendue par l’utilisateur — aucune action exécutée, déclencheur mis en attente.',
          durationMs: 0.01,
        },
      ],
      authClass: 'decision_humaine',
      outcome: 'paused_skipped',
      summary: 'Cycle interrompu (pause active) — événement conservé pour reprise.',
      agentsMobilized: ['securite'],
      reversible: false,
      aiCallsCount: 0,
      totalDurationMs: roundMs(t0),
    };
    const nextAutopilot: AutopilotSnapshotState = {
      ...prevState,
      goals,
      pendingTriggers: Array.from(new Set([...prevState.pendingTriggers, options.triggerLabel])).slice(-10),
      history: [entry, ...prevState.history].slice(0, AUTOPILOT_LIMITS.MAX_HISTORY),
      blockedExternalCount: blockedMessages.length,
    };
    return {
      snapshot: { ...snapshot, autopilot: nextAutopilot },
      autopilot: nextAutopilot,
      entry,
      actionsExecuted: 0,
      mobilizedAgents: ['securite'],
      changedWedding: false,
    };
  }

  // Idempotency / duplicate-action prevention guard
  if (prevState.processedKeys.includes(eventKey) && !options.simulateInternalFailure) {
    const entry: AutopilotLogEntry = {
      id: `ap-log-${Date.now()}-dup`,
      at: timeLabel,
      trigger: options.triggerLabel,
      phases: [
        ...phases,
        {
          phase: 'Comprendre',
          note: `Clé déjà traitée (${eventKey}) — action dupliquée bloquée par garde-fou.`,
          durationMs: 0.01,
        },
      ],
      authClass: 'interne_reversible',
      outcome: 'deduplicated',
      summary: 'Événement déjà traité : aucune action répétée.',
      agentsMobilized: ['securite'],
      reversible: false,
      aiCallsCount: 0,
      totalDurationMs: roundMs(t0),
    };
    const nextAutopilot: AutopilotSnapshotState = {
      ...prevState,
      goals,
      history: [entry, ...prevState.history].slice(0, AUTOPILOT_LIMITS.MAX_HISTORY),
    };
    return {
      snapshot: { ...snapshot, autopilot: nextAutopilot },
      autopilot: nextAutopilot,
      entry,
      actionsExecuted: 0,
      mobilizedAgents: ['securite'],
      changedWedding: false,
    };
  }

  // 2. Comprendre — generate structured missions with dependencies & authorization classes
  const pComp = nowMs();
  const missions: AutopilotMission[] = [];
  const prevMissionMap = new Map(prevState.missions.map((m) => [m.id, m]));

  // Mission: missing critical data -> ALWAYS human decision, never auto-invented
  if (missingIssues.length > 0 || origWedding.profile.cateringPerGuest <= 0 || origWedding.guests.length === 0) {
    mobilizedSet.add('securite');
    mobilizedSet.add('invites');
    mobilizedSet.add('budget');
    missions.push({
      id: 'm-missing-data',
      goalId: 'goal-guests',
      title: 'Compléter les informations critiques manquantes',
      detail: `${Math.max(missingIssues.length, 1)} donnée(s) manquante(s) bloquent l’automatisation sûre (aucun tarif inventé).`,
      agentId: 'securite',
      dependsOnAgents: ['invites', 'budget'],
      authClass: 'decision_humaine',
      status: 'awaiting_human',
      retryCount: 0,
      maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
      idempotencyKey: `miss-${missingIssues.length}`,
    });
  }

  // Mission: unseated confirmed guests -> interne_reversible
  if (gStats.unseated > 0) {
    const freeSeats = computeTableStats(origWedding).reduce((s, t) => s + t.free, 0);
    mobilizedSet.add('invites');
    mobilizedSet.add('placement');
    missions.push({
      id: 'm-seat-guests',
      goalId: 'goal-guests',
      title: `Placer ${gStats.unseated} invité(s) confirmé(s)`,
      detail: freeSeats >= gStats.unseated
        ? `${freeSeats} place(s) libre(s) disponible(s) — équilibrage interne réversible.`
        : `Places insuffisantes (${freeSeats} libre(s) pour ${gStats.unseated}) — décision requise.`,
      agentId: 'placement',
      dependsOnAgents: ['invites'],
      authClass: freeSeats >= gStats.unseated ? 'interne_reversible' : 'decision_humaine',
      status: freeSeats >= gStats.unseated ? 'queued' : 'awaiting_human',
      retryCount: prevMissionMap.get('m-seat-guests')?.retryCount ?? 0,
      maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
      idempotencyKey: `seat-${gStats.confirmed}-${gStats.unseated}`,
    });
  }

  // Mission: catering sync check -> interne_reversible (blocked when critical catering data is missing)
  const cateringCheck = recalculateCateringLine(origWedding);
  const hasCateringInputs = origWedding.profile.cateringPerGuest > 0 && origWedding.guests.length > 0;
  if ((cateringCheck.changed && hasCateringInputs) || options.simulateInternalFailure) {
    mobilizedSet.add('budget');
    mobilizedSet.add('invites');
    missions.push({
      id: 'm-sync-catering',
      goalId: 'goal-budget',
      title: 'Synchroniser le traiteur sur les confirmés',
      detail: `Écart détecté (${formatEur(cateringCheck.previousActual)} → ${formatEur(cateringCheck.expectedActual)}).`,
      agentId: 'budget',
      dependsOnAgents: ['invites', 'prestataires'],
      authClass: 'interne_reversible',
      status: 'queued',
      retryCount: prevMissionMap.get('m-sync-catering')?.retryCount ?? 0,
      maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
      idempotencyKey: `cat-${cateringCheck.expectedActual}`,
    });
  }

  // Mission: budget overrun -> proposition via AIME CONVERGENCE (never auto-cuts contracts/guests)
  if (econ.overBudget) {
    mobilizedSet.add('budget');
    mobilizedSet.add('cagnotte');
    mobilizedSet.add('contrats');
    missions.push({
      id: 'm-budget-overrun',
      goalId: 'goal-budget',
      title: `Résorber le dépassement de ${formatEur(Math.abs(econ.available))}`,
      detail: 'Recherche de compromis via AIME CONVERGENCE sans altérer les contrats signés.',
      agentId: 'budget',
      dependsOnAgents: ['invites', 'placement', 'cagnotte', 'contrats'],
      authClass: 'proposition',
      status: 'awaiting_human',
      retryCount: 0,
      maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
      idempotencyKey: `over-${econ.committed}`,
    });
  }

  // Mission: schedule overrun (> 02h30) -> proposition via AIME CONVERGENCE
  if (scheduleOverrun > 0) {
    mobilizedSet.add('planning');
    mobilizedSet.add('musique');
    mobilizedSet.add('logistique');
    missions.push({
      id: 'm-schedule-conflict',
      goalId: 'goal-schedule',
      title: `Corriger le dépassement sonore (+${scheduleOverrun} min)`,
      detail: 'Compression horaire ou demande de dérogation soumise à arbitrage humain.',
      agentId: 'planning',
      dependsOnAgents: ['musique', 'logistique', 'contrats'],
      authClass: 'proposition',
      status: 'awaiting_human',
      retryCount: 0,
      maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
      idempotencyKey: `sched-${partyEnd}`,
    });
  }

  // Mission: delayed / unavailable vendors -> decision_humaine
  if (vStats.delayed > 0) {
    mobilizedSet.add('prestataires');
    mobilizedSet.add('planning');
    mobilizedSet.add('communication');
    missions.push({
      id: 'm-vendor-delayed',
      goalId: 'goal-vendors',
      title: `Traiter ${vStats.delayed} prestataire(s) en retard / indisponible(s)`,
      detail: 'Aucun tarif de remplacement inventé ; choix humain requis.',
      agentId: 'prestataires',
      dependsOnAgents: ['contrats', 'musique', 'logistique'],
      authClass: 'decision_humaine',
      status: 'awaiting_human',
      retryCount: 0,
      maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
      idempotencyKey: `vend-del-${vStats.delayed}`,
    });
  }

  // Mission: pending contract signatures / deposits -> STRICTLY blocked_external
  if (kStats.pendingSignature > 0 || kStats.dueSoon > 0) {
    mobilizedSet.add('contrats');
    mobilizedSet.add('securite');
    missions.push({
      id: 'm-contracts-external',
      goalId: 'goal-contracts',
      title: `${kStats.pendingSignature + kStats.dueSoon} contrat(s) à signer / régler`,
      detail: 'Signature électronique et paiement strictement bloqués sans accord humain.',
      agentId: 'contrats',
      dependsOnAgents: ['budget', 'securite'],
      authClass: 'action_externe_bloquee',
      status: 'blocked_external',
      deadlineLabel: origWedding.contracts.find((c) => c.status !== 'signed')?.dueDate,
      retryCount: 0,
      maxRetries: 0,
      idempotencyKey: `k-ext-${kStats.pendingSignature}-${kStats.dueSoon}`,
    });
  }

  // Mission: awaiting external messages -> STRICTLY blocked_external
  if (blockedMessages.length > 0) {
    mobilizedSet.add('communication');
    mobilizedSet.add('securite');
    missions.push({
      id: 'm-comms-external',
      goalId: 'goal-vendors',
      title: `${blockedMessages.length} envoi(s) externe(s) en attente`,
      detail: 'Envoi Email/SMS bloqué sans validation humaine explicite.',
      agentId: 'communication',
      dependsOnAgents: ['securite'],
      authClass: 'action_externe_bloquee',
      status: 'blocked_external',
      retryCount: 0,
      maxRetries: 0,
      idempotencyKey: `msg-ext-${blockedMessages.length}`,
    });
  }

  phases.push({
    phase: 'Comprendre',
    note: `${missions.length} mission(s) structurée(s) selon les dépendances inter-agents.`,
    durationMs: roundMs(pComp),
  });

  // 3. Anticiper
  const pAnt = nowMs();
  const anticipations: string[] = [];
  if (econ.forecastOverBudget && !econ.overBudget) {
    anticipations.push(`Risque budgétaire si les ${gStats.pending} RSVP en attente confirment (${formatEur(econ.forecast)}).`);
  }
  if (kStats.dueSoon > 0) {
    anticipations.push(`${kStats.dueSoon} échéance(s) contractuelle(s) proche(s).`);
  }
  if (missingIssues.length > 0) {
    anticipations.push('Automatisation limitée tant que les données critiques restent manquantes.');
  }
  phases.push({
    phase: 'Anticiper',
    note: anticipations.length > 0 ? anticipations.join(' ') : 'Aucun risque émergent immédiat détecté.',
    durationMs: roundMs(pAnt),
  });

  // 4. Simuler & 5. Converger (invoke AIME CONVERGENCE strictly on isolated copy when needed!)
  const pSim = nowMs();
  let convergenceHint: string | null = null;
  if (econ.overBudget || scheduleOverrun > 0 || vStats.delayed >= 2) {
    const convProblem =
      vStats.delayed >= 2
        ? 'two_vendors_unavailable'
        : scheduleOverrun > 0
        ? 'ceremony_delay_120'
        : 'deficit_3040';
    const convRes = runAimeConvergence(origWedding, convProblem, options.formulas);
    convRes.mobilizedAgents.forEach((a) => mobilizedSet.add(a));
    if (convRes.solutions[0]) {
      convergenceHint = `${convRes.solutions[0].profileLabel} (${convRes.stats.combinationsExplored} explorées, ${convRes.stats.elapsedMs} ms)`;
      const targetMission = missions.find(
        (m) => m.id === 'm-budget-overrun' || m.id === 'm-schedule-conflict' || m.id === 'm-vendor-delayed'
      );
      if (targetMission) targetMission.resolutionHint = convergenceHint;
    }
    phases.push({
      phase: 'Simuler',
      note: `${convRes.stats.combinationsExplored} combinaisons évaluées sur copie isolée.`,
      durationMs: roundMs(pSim),
    });
    phases.push({
      phase: 'Converger',
      note: convergenceHint
        ? `Compromis prêt pour décision : ${convergenceHint}.`
        : 'Aucune solution sans compromis trouvée — arbitrage humain requis.',
      durationMs: 0.01,
    });
  } else {
    phases.push({
      phase: 'Simuler',
      note: 'Aucune crise combinatoire : copie isolée vérifiée pour les actions internes uniquement.',
      durationMs: roundMs(pSim),
    });
    phases.push({
      phase: 'Converger',
      note: 'Objectifs compatibles sous contraintes actuelles.',
      durationMs: 0.01,
    });
  }

  // 6. Agir (STRICTLY internal reversible actions only, capped by MAX_ACTIONS_PER_CYCLE, Level 3 required!)
  const pAct = nowMs();
  const level = snapshot.automationLevel ?? 2;
  const candidateWedding = cloneWeddingState(origWedding);
  let actionsExecuted = 0;
  let changedWedding = false;
  let primaryAuth: AutopilotAuthClass =
    missions.some((m) => m.authClass === 'decision_humaine')
      ? 'decision_humaine'
      : missions.some((m) => m.authClass === 'proposition')
      ? 'proposition'
      : missions.some((m) => m.authClass === 'action_externe_bloquee')
      ? 'action_externe_bloquee'
      : 'interne_reversible';
  let retryFailed = false;
  const actNotes: string[] = [];
  const nextValidations: ValidationItem[] = [...snapshot.validations];

  for (const mission of missions) {
    if (actionsExecuted >= AUTOPILOT_LIMITS.MAX_ACTIONS_PER_CYCLE) break;
    if (mission.authClass !== 'interne_reversible' || mission.status !== 'queued') continue;

    // Only auto-execute at Level 3; at Level 1/2 keep queued/proposed
    if (level < 3) {
      mission.status = 'awaiting_human';
      actNotes.push(`Niveau ${level} : « ${mission.title} » préparé (validation requise).`);
      continue;
    }

    if (mission.id === 'm-seat-guests') {
      const freeTables = computeTableStats(candidateWedding).filter((t) => t.free > 0);
      const seatLeft = new Map(freeTables.map((t) => [t.id, t.free]));
      let idx = 0;
      let seated = 0;
      candidateWedding.guests = candidateWedding.guests.map((g) => {
        if (g.rsvp === 'confirmed' && g.tableId === null) {
          while (idx < freeTables.length) {
            const tid = freeTables[idx].id;
            const rem = seatLeft.get(tid) ?? 0;
            if (rem > 0) {
              seatLeft.set(tid, rem - 1);
              seated++;
              return { ...g, tableId: tid };
            }
            idx++;
          }
        }
        return g;
      });
      if (seated > 0) {
        actionsExecuted++;
        changedWedding = true;
        mission.status = 'auto_done';
        primaryAuth = 'interne_reversible';
        actNotes.push(`${seated} invité(s) confirmé(s) placé(s) automatiquement (réversible).`);
      }
    }

    if (mission.id === 'm-sync-catering') {
      if (options.simulateInternalFailure) {
        retryFailed = true;
        let attempts = mission.retryCount;
        while (attempts < mission.maxRetries) {
          attempts++;
        }
        mission.retryCount = attempts;
        mission.status = 'failed_escalated';
        actNotes.push(
          `Échec simulé sur « ${mission.title} » après ${attempts}/${mission.maxRetries} tentative(s) bornée(s) — escalade humaine.`
        );
        const escKey = `val-ap-fail-${mission.id}`;
        if (!nextValidations.some((v) => v.id === escKey && v.status === 'pending')) {
          nextValidations.unshift({
            id: escKey,
            agentId: mission.agentId,
            title: `Reprise manuelle : ${mission.title}`,
            description: `Échec après ${attempts} tentatives bornées. Vérifiez les données avant relance.`,
            impact: 'Aucune donnée modifiée (rollback de sécurité appliqué).',
            severity: 'conflict',
            status: 'pending',
            createdAt: timeLabel,
            simulated: true,
            actionType: 'allocate_funds',
          });
        }
      } else {
        const sync = recalculateCateringLine(candidateWedding);
        if (sync.changed) {
          candidateWedding.budget = sync.budget;
          actionsExecuted++;
          changedWedding = true;
          mission.status = 'auto_done';
          primaryAuth = 'interne_reversible';
          actNotes.push(`Traiteur synchronisé à ${formatEur(sync.expectedActual)} (réversible).`);
        }
      }
    }
  }

  phases.push({
    phase: 'Agir',
    note:
      actNotes.length > 0
        ? actNotes.join(' ')
        : level < 3
        ? `Mode supervisé (Niveau ${level}) : aucune modification automatique exécutée.`
        : 'Aucune action interne éligible (actions externes strictement bloquées).',
    durationMs: roundMs(pAct),
  });

  // 7. Vérifier — post-execution invariant check with automatic rollback on violation
  const pVer = nowMs();
  let finalWedding = origWedding;
  let verifNote = 'Invariants vérifiés (contrats signés, acomptes et capacité intacts).';
  if (changedWedding) {
    const check = verifyInvariants(origWedding, candidateWedding);
    if (check.ok) {
      finalWedding = candidateWedding;
    } else {
      changedWedding = false;
      actionsExecuted = 0;
      retryFailed = true;
      verifNote = `Annulation automatique (rollback) : ${check.reason}.`;
    }
  }
  phases.push({
    phase: 'Vérifier',
    note: verifNote,
    durationMs: roundMs(pVer),
  });

  const mobilizedAgents = Array.from(mobilizedSet);
  const outcome: AutopilotLogEntry['outcome'] = retryFailed
    ? 'retry_failed'
    : actionsExecuted > 0
    ? 'auto_executed'
    : missions.some((m) => m.authClass === 'decision_humaine')
    ? 'escalated_human'
    : missions.some((m) => m.authClass === 'proposition')
    ? 'proposed'
    : 'blocked_external';

  const entry: AutopilotLogEntry = {
    id: `ap-log-${Date.now()}-${prevState.totalCycles + 1}`,
    at: timeLabel,
    trigger: options.triggerLabel,
    phases,
    authClass: primaryAuth,
    outcome,
    summary:
      retryFailed
        ? 'Échec borné — escaladé sans corrompre la mémoire.'
        : actionsExecuted > 0
        ? `${actionsExecuted} action(s) interne(s) exécutée(s) et vérifiée(s).`
        : convergenceHint
        ? `Proposition prête : ${convergenceHint}`
        : `${missions.length} mission(s) suivie(s) · 0 action externe automatique.`,
    agentsMobilized: mobilizedAgents.length > 0 ? mobilizedAgents : ['securite'],
    reversible: changedWedding,
    aiCallsCount: 0,
    totalDurationMs: roundMs(t0),
  };

  const nextProcessedKeys = Array.from(new Set([...prevState.processedKeys, eventKey])).slice(
    -AUTOPILOT_LIMITS.MAX_PROCESSED_KEYS
  );

  const nextGoals = computeAutopilotGoals(finalWedding);
  const nextAutopilot: AutopilotSnapshotState = {
    paused: prevState.paused,
    lastRunAt: timeLabel,
    totalCycles: prevState.totalCycles + 1,
    goals: nextGoals,
    missions,
    history: [entry, ...prevState.history].slice(0, AUTOPILOT_LIMITS.MAX_HISTORY),
    processedKeys: nextProcessedKeys,
    pendingTriggers: [],
    blockedExternalCount: blockedMessages.length + kStats.pendingSignature + kStats.dueSoon,
  };

  return {
    snapshot: {
      ...snapshot,
      wedding: finalWedding,
      validations: nextValidations,
      autopilot: nextAutopilot,
    },
    autopilot: nextAutopilot,
    entry,
    actionsExecuted,
    mobilizedAgents: entry.agentsMobilized,
    changedWedding,
  };
}
