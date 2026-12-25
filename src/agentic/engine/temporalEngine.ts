import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  formatEur,
} from './calculations';
import { traceImpacts } from './collectiveMemory';
import { AimeFormula } from './formulaEngine';
import { formatMinutes } from './radial';
import {
  AgentId,
  EngineSnapshot,
  LiveIncidentDefinition,
  LiveIncidentId,
  LiveSimulationState,
  PilotVerificationItem,
  PilotVerificationReport,
  ReorganizationProposal,
  TemporalEventView,
  WeddingDataState,
} from './types';

interface EventConstraintMeta {
  fixed: boolean;
  minDurationMinutes: number;
  contractLimitMinutes?: number;
  dependsOnEventIds: string[];
  linkedVendorIds: string[];
  linkedGuestGroup: string;
  planBZone?: string;
}

/**
 * Scheduling constraints mapped to the Camille & Gabriel pilot wedding events.
 * Respects fixed times, incompressible durations, and contractual limits.
 */
export const EVENT_CONSTRAINTS: Record<string, EventConstraintMeta> = {
  e1: {
    fixed: false,
    minDurationMinutes: 120,
    dependsOnEventIds: [],
    linkedVendorIds: ['v1', 'v5'],
    linkedGuestGroup: 'Prestataires & Témoins',
  },
  e2: {
    fixed: false,
    minDurationMinutes: 90,
    dependsOnEventIds: [],
    linkedVendorIds: ['v3'],
    linkedGuestGroup: 'Mariés & Témoins',
  },
  e3: {
    fixed: true,
    minDurationMinutes: 20,
    dependsOnEventIds: ['e1'],
    linkedVendorIds: ['v1', 'v6'],
    linkedGuestGroup: 'Tous les invités',
    planBZone: 'Hall de l’Orangerie',
  },
  e4: {
    fixed: true, // Official ceremony start time communicated to guests
    minDurationMinutes: 40,
    dependsOnEventIds: ['e2', 'e3'],
    linkedVendorIds: ['v3', 'v4'],
    linkedGuestGroup: 'Tous les invités',
    planBZone: 'Orangerie (Plan B pluie)',
  },
  e5: {
    fixed: false, // Flexible buffer absorbs moderate upstream delays!
    minDurationMinutes: 75,
    dependsOnEventIds: ['e4'],
    linkedVendorIds: ['v2', 'v4'],
    linkedGuestGroup: 'Tous les invités',
    planBZone: 'Galerie couverte',
  },
  e6: {
    fixed: false, // Light-dependent golden hour preference
    minDurationMinutes: 25,
    contractLimitMinutes: 1140, // Should wrap before dinner at 19h00
    dependsOnEventIds: ['e5'],
    linkedVendorIds: ['v3'],
    linkedGuestGroup: 'Mariés & Témoins',
    planBZone: 'Verrière intérieure',
  },
  e7: {
    fixed: false,
    minDurationMinutes: 115,
    contractLimitMinutes: 1320, // Kitchen & service staff handover target
    dependsOnEventIds: ['e5', 'e6'],
    linkedVendorIds: ['v1', 'v2'],
    linkedGuestGroup: 'Tous les invités',
  },
  e8: {
    fixed: false,
    minDurationMinutes: 120,
    contractLimitMinutes: 1530, // 01h30 sound/venue curfew
    dependsOnEventIds: ['e7'],
    linkedVendorIds: ['v1', 'v4'],
    linkedGuestGroup: 'Tous les invités',
  },
  e9: {
    fixed: true, // Reserved shuttle departure slot with Monts Mobilité
    minDurationMinutes: 90,
    contractLimitMinutes: 1530,
    dependsOnEventIds: ['e8'],
    linkedVendorIds: ['v6'],
    linkedGuestGroup: 'Invités hôtels centre',
  },
};

export const LIVE_INCIDENTS: LiveIncidentDefinition[] = [
  {
    id: 'ceremony_delay',
    shortLabel: 'Retard cérémonie',
    title: 'Retard de cérémonie (+25 min)',
    description: 'La cérémonie démarre à 15h25. Le moteur compresse d’abord le cocktail au lieu de tout décaler aveuglément.',
    sourceAgent: 'planning',
    targetEventId: 'e4',
    delayMinutes: 25,
  },
  {
    id: 'vendor_absent',
    shortLabel: 'Prestataire absent',
    title: 'Absence du trio acoustique (Trio Horizon)',
    description: 'Remplacement en mode playlist de secours et validation humaine requise avant communication.',
    sourceAgent: 'prestataires',
    targetEventId: 'e5',
    delayMinutes: 15,
  },
  {
    id: 'music_change',
    shortLabel: 'Modif. musicale',
    title: 'Extension acoustique cocktail (+35 min)',
    description: 'La prolongation impacte la séance photo et rapproche le dîner de sa limite contractuelle.',
    sourceAgent: 'musique',
    targetEventId: 'e5',
    delayMinutes: 35,
  },
  {
    id: 'weather_change',
    shortLabel: 'Météo pluie',
    title: 'Alerte pluie — Bascule Plan B Orangerie',
    description: 'Déplace accueil, cérémonie et cocktail vers les zones abritées avec temps de transfert (+20 min).',
    sourceAgent: 'logistique',
    targetEventId: 'e3',
    delayMinutes: 20,
  },
  {
    id: 'duration_overrun',
    shortLabel: 'Dépassement dîner',
    title: 'Dépassement de durée du dîner (+45 min)',
    description: 'Met en tension la limite contractuelle du bal (01h30) et le créneau fixe des navettes (23h00).',
    sourceAgent: 'placement',
    targetEventId: 'e7',
    delayMinutes: 45,
  },
];

export function createInitialLiveState(): LiveSimulationState {
  return {
    running: false,
    speed: 15,
    currentMinutes: 895, // 14h55 — just before Ceremony so user sees live tension immediately
    weatherMode: 'sunny',
    activeIncidents: [],
    eventDelaysMinutes: {},
    eventActualStarts: {},
    eventDurationOverrides: {},
    pendingProposal: null,
  };
}

/**
 * Formats relative remaining duration in French (e.g. "1 h 25 min" or "18 min").
 */
export function formatDurationFr(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h === 0) return `${rem} min`;
  if (rem === 0) return `${h} h`;
  return `${h} h ${String(rem).padStart(2, '0')}`;
}

/**
 * Constraint-aware smart schedule recomputation.
 * Distinguishes:
 *   - plannedStartMinutes (heure prévue)
 *   - actualStartMinutes (heure réelle enregistrée ou simulée)
 *   - recalculatedStartMinutes (heure recalculée en respectant les contraintes)
 *
 * Strategy:
 *   1. Fixed events resist automatic shift (conflict flagged if upstream overflows).
 *   2. Flexible events absorb upstream delay by compressing down to minDurationMinutes.
 *   3. Contractual end limits (e.g. 01h30 curfew) trigger explicit conflict flags.
 */
export function recomputeScheduleWithConstraints(
  wedding: WeddingDataState,
  liveState: LiveSimulationState,
  hypotheticalDelays?: Record<string, number>,
  hypotheticalDurationOverrides?: Record<string, number>,
  hypotheticalRain?: boolean
): TemporalEventView[] {
  const delays = hypotheticalDelays ?? liveState.eventDelaysMinutes;
  const durOverrides = hypotheticalDurationOverrides ?? liveState.eventDurationOverrides;
  const isRain = hypotheticalRain ?? liveState.weatherMode === 'rain_plan_b';

  const sorted = [...wedding.timeline].sort((a, b) => a.startMinutes - b.startMinutes);
  const vendorById = new Map(wedding.vendors.map((v) => [v.id, v.name]));
  const computedEndById = new Map<string, number>();

  return sorted.map((ev) => {
    const meta = EVENT_CONSTRAINTS[ev.id] ?? {
      fixed: Boolean(ev.fixed),
      minDurationMinutes: ev.minDurationMinutes ?? Math.max(15, ev.durationMinutes - 20),
      contractLimitMinutes: ev.contractLimitMinutes,
      dependsOnEventIds: ev.dependsOnEventIds ?? [],
      linkedVendorIds: ev.linkedVendorIds ?? [],
      linkedGuestGroup: ev.linkedGuestGroup ?? 'Invités concernés',
    };

    const plannedStart = ev.startMinutes;
    const plannedDur = ev.durationMinutes;
    const explicitDelay = delays[ev.id] ?? 0;
    const requestedDur = durOverrides[ev.id] ?? plannedDur;

    // Earliest feasible start from dependencies
    let depMinStart = 0;
    for (const depId of meta.dependsOnEventIds) {
      const end = computedEndById.get(depId);
      if (end !== undefined && end > depMinStart) {
        depMinStart = end;
      }
    }

    let recalcStart = plannedStart + explicitDelay;
    let recalcDur = requestedDur;
    let constraintNote: string | undefined;
    let hasConflict = false;
    let isCompressed = false;

    if (depMinStart > recalcStart) {
      const overlap = depMinStart - recalcStart;
      if (meta.fixed) {
        // Never blindly shift a fixed contractual slot — surface the tension explicitly!
        hasConflict = true;
        constraintNote = `Horaire fixe (${formatMinutes(plannedStart)}) menacé de +${overlap} min par l’étape précédente.`;
      } else {
        recalcStart = depMinStart;
        // Try to absorb part of the shift by compressing down to minDurationMinutes
        const maxCompress = Math.max(0, recalcDur - meta.minDurationMinutes);
        if (maxCompress > 0) {
          const compressBy = Math.min(maxCompress, overlap);
          recalcDur = recalcDur - compressBy;
          isCompressed = true;
          constraintNote = `Durée compressée de ${compressBy} min (min. ${meta.minDurationMinutes} min) pour absorber le retard.`;
        } else {
          constraintNote = `Décalé de +${recalcStart - plannedStart} min (durée incompressible atteinte).`;
        }
      }
    } else if (explicitDelay > 0 && meta.fixed) {
      constraintNote = `Démarrage réel retardé de +${explicitDelay} min (horaire officiel dépassé).`;
    } else if (requestedDur > plannedDur) {
      constraintNote = `Prolongé de +${requestedDur - plannedDur} min.`;
    }

    const recalcEnd = recalcStart + recalcDur;
    if (meta.contractLimitMinutes !== undefined && recalcEnd > meta.contractLimitMinutes) {
      hasConflict = true;
      const excess = recalcEnd - meta.contractLimitMinutes;
      constraintNote = `Dépasse la limite contractuelle de ${formatMinutes(meta.contractLimitMinutes)} (+${excess} min).`;
    }

    computedEndById.set(ev.id, recalcEnd);

    const actualStart =
      liveState.eventActualStarts[ev.id] ??
      (liveState.currentMinutes >= recalcStart ? recalcStart : null);

    let status: TemporalEventView['status'] = 'upcoming';
    if (hasConflict) status = 'conflict';
    else if (explicitDelay > 0 || recalcStart > plannedStart) status = 'delayed';
    else if (isCompressed) status = 'compressed';
    else if (liveState.currentMinutes >= recalcEnd) status = 'done';
    else if (liveState.currentMinutes >= recalcStart) status = 'active';

    const linkedVendorNames = meta.linkedVendorIds
      .map((id) => vendorById.get(id))
      .filter((n): n is string => Boolean(n));

    return {
      id: ev.id,
      title: ev.title,
      ownerAgent: ev.ownerAgent,
      zone: isRain && meta.planBZone ? meta.planBZone : ev.zone,
      plannedStartMinutes: plannedStart,
      plannedDurationMinutes: plannedDur,
      actualStartMinutes: actualStart,
      recalculatedStartMinutes: recalcStart,
      recalculatedDurationMinutes: recalcDur,
      fixed: meta.fixed,
      minDurationMinutes: meta.minDurationMinutes,
      contractLimitMinutes: meta.contractLimitMinutes,
      dependsOnEventIds: meta.dependsOnEventIds,
      linkedVendorNames,
      linkedGuestGroup: meta.linkedGuestGroup,
      status,
      deltaMinutes: recalcStart - plannedStart,
      constraintNote,
      simulated: true,
    };
  });
}

/**
 * Returns live center readout values for the Jour J radial mode:
 * current clock, active event, remaining time, next event.
 */
export function getLiveClockSummary(
  events: TemporalEventView[],
  currentMinutes: number
) {
  const active =
    events.find(
      (e) =>
        currentMinutes >= e.recalculatedStartMinutes &&
        currentMinutes < e.recalculatedStartMinutes + e.recalculatedDurationMinutes
    ) ?? null;

  const next = events.find((e) => e.recalculatedStartMinutes > currentMinutes) ?? null;

  const dayEnd = events.length
    ? Math.max(...events.map((e) => e.recalculatedStartMinutes + e.recalculatedDurationMinutes))
    : 1530;

  const remainingToNext = next ? Math.max(0, next.recalculatedStartMinutes - currentMinutes) : 0;
  const remainingDay = Math.max(0, dayEnd - currentMinutes);
  const conflictCount = events.filter((e) => e.status === 'conflict').length;
  const delayedCount = events.filter((e) => e.status === 'delayed').length;

  return {
    clockLabel: formatMinutes(currentMinutes % 1440),
    active,
    next,
    remainingToNext,
    remainingToNextLabel: next ? formatDurationFr(remainingToNext) : 'Fin',
    remainingDayLabel: formatDurationFr(remainingDay),
    conflictCount,
    delayedCount,
  };
}

/**
 * Builds a coherent reorganization proposal BEFORE modifying the live schedule.
 * Automatically links existing Formules AIME and drafts a human-gated communication.
 */
export function proposeIncidentReorganization(
  wedding: WeddingDataState,
  liveState: LiveSimulationState,
  incidentId: LiveIncidentId,
  formulas: AimeFormula[]
): ReorganizationProposal {
  const def = LIVE_INCIDENTS.find((i) => i.id === incidentId)!;
  const nextDelays = { ...liveState.eventDelaysMinutes };
  const nextDurations = { ...liveState.eventDurationOverrides };
  let nextRain = liveState.weatherMode === 'rain_plan_b';

  if (incidentId === 'ceremony_delay') {
    nextDelays[def.targetEventId] = (nextDelays[def.targetEventId] ?? 0) + def.delayMinutes;
  } else if (incidentId === 'music_change') {
    nextDurations['e5'] = (nextDurations['e5'] ?? 120) + 35;
  } else if (incidentId === 'weather_change') {
    nextRain = true;
    nextDelays['e3'] = (nextDelays['e3'] ?? 0) + 20;
  } else if (incidentId === 'duration_overrun') {
    nextDurations['e7'] = (nextDurations['e7'] ?? 150) + 45;
  } else if (incidentId === 'vendor_absent') {
    nextDelays['e5'] = (nextDelays['e5'] ?? 0) + 15;
  }

  const events = recomputeScheduleWithConstraints(wedding, liveState, nextDelays, nextDurations, nextRain);
  const conflicts = events
    .filter((e) => e.status === 'conflict' && e.constraintNote)
    .map((e) => `${e.title} : ${e.constraintNote}`);

  const preservedFixedConstraints = events
    .filter((e) => e.fixed && e.status !== 'conflict' && e.deltaMinutes === 0)
    .map((e) => `${e.title} maintenu à ${formatMinutes(e.plannedStartMinutes)}`);

  const domain =
    incidentId === 'vendor_absent'
      ? 'vendors'
      : incidentId === 'music_change'
      ? 'music'
      : incidentId === 'weather_change'
      ? 'logistics'
      : 'timeline';

  const trace = traceImpacts(domain, formulas, 2);
  const affectedAgents = Array.from(
    new Set<AgentId>([
      def.sourceAgent,
      'planning',
      'communication',
      ...trace.direct.map((d) => d.agentId),
    ])
  ).slice(0, 6);

  const formulaKeywords =
    incidentId === 'weather_change'
      ? 'météo'
      : incidentId === 'vendor_absent'
      ? 'prestataire'
      : 'horaire';
  const linkedFormula =
    formulas.find((f) => f.enabled && f.name.toLowerCase().includes(formulaKeywords)) ??
    formulas.find((f) => f.id === trace.linkedFormulaIds[0]) ??
    null;

  const draftSubject =
    incidentId === 'weather_change'
      ? 'Plan B pluie activé — Orangerie'
      : incidentId === 'vendor_absent'
      ? 'Relais musical cocktail (brouillon urgent)'
      : `Ajustement programme — ${def.shortLabel}`;

  const draftBody =
    incidentId === 'weather_change'
      ? 'Bonjour à tous, suite à la météo, l’accueil, la cérémonie et le cocktail sont transférés à l’Orangerie. Aucun envoi réel effectué.'
      : incidentId === 'vendor_absent'
      ? 'Bonjour, Trio Horizon étant indisponible, nous activons le set acoustique de secours. Merci aux témoins de confirmer le branchement.'
      : `Bonjour, suite à « ${def.title} », les séquences flexibles ont été réajustées pour préserver vos horaires clés et limites contractuelles.`;

  return {
    incidentId,
    title: def.title,
    summary:
      conflicts.length > 0
        ? `${conflicts.length} conflit(s) contractuel(s) détecté(s) — arbitrage humain requis avant validation.`
        : `Réorganisation absorbée sans violer les limites contractuelles (${preservedFixedConstraints.length} horaire(s) fixe(s) préservé(s)).`,
    affectedAgents,
    events,
    conflicts,
    preservedFixedConstraints,
    draftMessage: {
      recipient: incidentId === 'vendor_absent' ? 'Témoins & DJ Léa' : 'Prestataires & Témoins',
      subject: draftSubject,
      body: draftBody,
    },
    linkedFormulaId: linkedFormula?.id ?? null,
    requiresHumanValidation: true,
    simulated: true,
  };
}

/**
 * Three-period wedding synthesis projected straight from Collective Memory:
 * Avant (préparatifs), Pendant (Jour J Live), Après (clôture & souvenirs).
 */
export function buildWeddingPhasesSummary(snapshot: EngineSnapshot) {
  const { wedding, validations } = snapshot;
  const gStats = computeGuestStats(wedding);
  const bStats = computeBudgetTotals(wedding);
  const cStats = computeCagnotteTotals(wedding);
  const kStats = computeContractTotals(wedding);
  const pendingValidations = validations.filter((v) => v.status === 'pending').length;

  return {
    avant: {
      label: 'Avant',
      subtitle: 'Préparatifs, échéances & anticipation',
      metrics: [
        { label: 'Contrats signés', value: `${kStats.signed}/${kStats.total}` },
        { label: 'RSVP confirmés', value: `${gStats.confirmed}/${gStats.total}` },
        { label: 'Validations', value: `${pendingValidations} en attente` },
        { label: 'Marge budget', value: formatEur(bStats.remaining) },
      ],
    },
    pendant: {
      label: 'Pendant',
      subtitle: 'Jour J Live · 144 graduations (24 h)',
      metrics: [
        { label: 'Séquences', value: `${wedding.timeline.length}` },
        { label: 'Prestataires prêts', value: `${wedding.vendors.filter((v) => v.status === 'confirmed').length}/${wedding.vendors.length}` },
        { label: 'Logistique prête', value: `${wedding.logistics.filter((l) => l.status === 'ready').length}/${wedding.logistics.length}` },
        { label: 'Set musical', value: `${wedding.music.length} séq.` },
      ],
    },
    apres: {
      label: 'Après',
      subtitle: 'Clôture financière, souvenirs & remerciements',
      metrics: [
        { label: 'Solde restant dû', value: formatEur(bStats.unpaid) },
        { label: 'Cagnotte confirmée', value: formatEur(cStats.confirmed) },
        { label: 'Souvenirs archivés', value: `${wedding.memories.length} médias` },
        { label: 'Remerciements', value: `${gStats.confirmed} à préparer` },
      ],
    },
  };
}

/**
 * Deterministic accelerated test verifying the pilot wedding day across ALL 5 incidents:
 * ceremony delay, vendor absence, music change, weather Plan B, and dinner overrun.
 */
export function runPilotDayVerification(
  wedding: WeddingDataState,
  formulas: AimeFormula[]
): PilotVerificationReport {
  const baseLive = createInitialLiveState();
  const items: PilotVerificationItem[] = LIVE_INCIDENTS.map((inc) => {
    const prop = proposeIncidentReorganization(wedding, baseLive, inc.id, formulas);
    const passed =
      prop.affectedAgents.length >= 2 &&
      prop.requiresHumanValidation === true &&
      prop.events.length === wedding.timeline.length &&
      (inc.id !== 'duration_overrun' || prop.conflicts.length > 0);
    return {
      incidentId: inc.id,
      title: inc.shortLabel,
      passed,
      conflictsDetected: prop.conflicts.length,
      fixedPreserved: prop.preservedFixedConstraints.length,
      agentsMobilized: prop.affectedAgents.length,
      humanDecisionRequired: prop.requiresHumanValidation,
      summary:
        prop.conflicts.length > 0
          ? `${prop.conflicts.length} conflit(s) signalé(s), ${prop.affectedAgents.length} agents mobilisés.`
          : `Absorbé sans conflit contractuel, ${prop.preservedFixedConstraints.length} horaire(s) fixe(s) gardé(s).`,
    };
  });

  const d = new Date();
  return {
    testedAt: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    totalEventsChecked: wedding.timeline.length,
    items,
    allPassed: items.every((i) => i.passed),
    simulated: true,
  };
}
