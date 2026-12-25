import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  computeVendorSummary,
  formatEur,
  recalculateCateringLine,
} from './calculations';
import {
  AgentId,
  CyclePhase,
  EngineEvent,
  EngineSnapshot,
  NeuralPulse,
  ScenarioId,
} from './types';

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Recompute deterministic agent metrics from the single shared wedding state
 * so no agent ever drifts out of sync.
 */
export function recomputeAgentMetrics(snapshot: EngineSnapshot): EngineSnapshot {
  const gStats = computeGuestStats(snapshot.wedding);
  const tStats = computeTableStats(snapshot.wedding);
  const bStats = computeBudgetTotals(snapshot.wedding);
  const cStats = computeCagnotteTotals(snapshot.wedding);
  const kStats = computeContractTotals(snapshot.wedding);
  const vStats = computeVendorSummary(snapshot.wedding);

  const pendingValidationsByAgent = new Map<AgentId, number>();
  const conflictsByAgent = new Map<AgentId, number>();

  for (const val of snapshot.validations) {
    if (val.status === 'pending') {
      pendingValidationsByAgent.set(
        val.agentId,
        (pendingValidationsByAgent.get(val.agentId) ?? 0) + 1
      );
      if (val.severity === 'conflict') {
        conflictsByAgent.set(val.agentId, (conflictsByAgent.get(val.agentId) ?? 0) + 1);
      }
    }
  }

  const nextAgents = { ...snapshot.agents };

  const applySummary = (
    id: AgentId,
    summaryMetric: string,
    summaryLabel: string,
    progress?: number
  ) => {
    const base = nextAgents[id];
    const hasConflict =
      (conflictsByAgent.get(id) ?? 0) > 0 ||
      (id === 'budget' && bStats.overBudget) ||
      (id === 'placement' && tStats.some((t) => t.overbooked));
    const needsHuman = (pendingValidationsByAgent.get(id) ?? 0) > 0;

    let state = base.state;
    if (base.state !== 'processing') {
      if (hasConflict) state = 'conflict';
      else if (needsHuman) state = 'needs_human';
      else if ((progress ?? base.progress) >= 100) state = 'completed';
      else if (id === 'invites' || id === 'cagnotte') state = 'in_progress';
      else state = 'ready';
    }

    nextAgents[id] = {
      ...base,
      summaryMetric,
      summaryLabel,
      progress: progress ?? base.progress,
      state,
    };
  };

  const confirmedTimeline = snapshot.wedding.timeline.filter((e) => e.status === 'confirmed').length;
  const planningProgress = Math.round(
    (confirmedTimeline / Math.max(1, snapshot.wedding.timeline.length)) * 100
  );
  applySummary('planning', String(snapshot.wedding.timeline.length), 'séquences', planningProgress);

  applySummary('invites', `${gStats.confirmed}/${gStats.total}`, 'confirmés', gStats.responseRate);

  const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
  const placementProgress =
    gStats.confirmed > 0 ? Math.min(100, Math.round((gStats.seated / gStats.confirmed) * 100)) : 100;
  applySummary('placement', `${gStats.seated}/${totalSeats}`, 'places', placementProgress);

  applySummary(
    'budget',
    formatEur(bStats.actual),
    bStats.overBudget ? 'dépassement' : 'engagés',
    Math.min(100, bStats.ratio)
  );

  applySummary('cagnotte', formatEur(cStats.confirmed), 'confirmés', cStats.progress);

  applySummary(
    'prestataires',
    `${vStats.confirmed}/${vStats.total}`,
    'confirmés',
    Math.round((vStats.confirmed / Math.max(1, vStats.total)) * 100)
  );

  applySummary(
    'contrats',
    `${kStats.signed}/${kStats.total}`,
    'signés',
    Math.round((kStats.signed / Math.max(1, kStats.total)) * 100)
  );

  const readyLogistics = snapshot.wedding.logistics.filter((l) => l.status === 'ready').length;
  const logProgress = Math.round(
    (readyLogistics / Math.max(1, snapshot.wedding.logistics.length)) * 100
  );
  applySummary('logistique', `${readyLogistics}/${snapshot.wedding.logistics.length}`, 'prêts', logProgress);

  const musicMinutes = snapshot.wedding.music.reduce((s, m) => s + m.durationMinutes, 0);
  const musicProgress = Math.min(100, Math.round((musicMinutes / 480) * 100));
  applySummary('musique', String(snapshot.wedding.music.length), 'séquences', musicProgress);

  const awaitingMsgs = snapshot.wedding.messages.filter((m) => m.status === 'awaiting_approval').length;
  const sentMsgs = snapshot.wedding.messages.filter((m) => m.status === 'sent').length;
  const commsProgress = Math.round(
    (sentMsgs / Math.max(1, snapshot.wedding.messages.length)) * 100
  );
  applySummary(
    'communication',
    awaitingMsgs > 0 ? String(awaitingMsgs) : String(sentMsgs),
    awaitingMsgs > 0 ? 'à valider' : 'envoyés',
    commsProgress
  );

  const memoriesProgress = Math.min(100, Math.round((snapshot.wedding.memories.length / 12) * 100));
  applySummary('souvenirs', String(snapshot.wedding.memories.length), 'médias', memoriesProgress);

  const okChecks = snapshot.wedding.securityChecks.filter((c) => c.status === 'ok').length;
  applySummary(
    'securite',
    `${okChecks}/${snapshot.wedding.securityChecks.length}`,
    'conformes',
    Math.round((okChecks / Math.max(1, snapshot.wedding.securityChecks.length)) * 100)
  );

  return { ...snapshot, agents: nextAgents };
}

export function appendEvent(
  snapshot: EngineSnapshot,
  params: {
    idempotencyKey: string;
    source: AgentId | 'user' | 'ai';
    targets: AgentId[];
    phase: CyclePhase;
    message: string;
    simulated?: boolean;
    costEstimateEur?: number;
  }
): EngineSnapshot {
  // Duplicate-action protection via idempotency keys
  if (snapshot.seenKeys.includes(params.idempotencyKey)) {
    return {
      ...snapshot,
      events: [
        {
          id: uid('evt'),
          idempotencyKey: params.idempotencyKey,
          timestamp: nowHHMM(),
          source: params.source,
          targets: params.targets,
          phase: 'VÉRIFIER',
          message: `Action dupliquée ignorée (${params.idempotencyKey}).`,
          simulated: params.simulated ?? true,
          costEstimateEur: 0,
          status: 'blocked',
        },
        ...snapshot.events.slice(0, 49),
      ],
    };
  }

  const event: EngineEvent = {
    id: uid('evt'),
    idempotencyKey: params.idempotencyKey,
    timestamp: nowHHMM(),
    source: params.source,
    targets: params.targets,
    phase: params.phase,
    message: params.message,
    simulated: params.simulated ?? true,
    costEstimateEur: params.costEstimateEur ?? 0,
    status: 'ok',
  };

  const nextAgents = { ...snapshot.agents };
  if (params.source !== 'user' && params.source !== 'ai') {
    const a = nextAgents[params.source];
    nextAgents[params.source] = {
      ...a,
      activity: [
        {
          id: uid('act'),
          timestamp: event.timestamp,
          message: params.message,
          phase: params.phase,
          kind: 'exchange',
          simulated: event.simulated,
        },
        ...a.activity.slice(0, 14),
      ],
    };
  }

  return {
    ...snapshot,
    agents: nextAgents,
    events: [event, ...snapshot.events.slice(0, 49)],
    seenKeys: [...snapshot.seenKeys.slice(-80), params.idempotencyKey],
    totalSimulatedCostEur: Number((snapshot.totalSimulatedCostEur + event.costEstimateEur).toFixed(4)),
  };
}

export function createPulse(from: AgentId, to: AgentId, color: string, label: string): NeuralPulse {
  return {
    id: uid('pulse'),
    from,
    to,
    color,
    label,
    createdAt: Date.now(),
  };
}

export interface ScenarioStep {
  delayMs: number;
  phase: CyclePhase;
  focusAgent: AgentId;
  pulse?: { from: AgentId; to: AgentId; label: string };
  apply: (snapshot: EngineSnapshot) => EngineSnapshot;
}

/**
 * Build deterministic, real state-mutating chain-reaction scenarios.
 * Every step updates live data, emits neural pulses, and respects human validation gates.
 */
export function buildScenarioSteps(scenarioId: ScenarioId): ScenarioStep[] {
  if (scenarioId === 'guest_cancels') {
    const runTag = Date.now().toString(36);
    return [
      {
        delayMs: 100,
        phase: 'OBSERVER',
        focusAgent: 'invites',
        apply: (s) => {
          const idx = s.wedding.guests.findIndex((g) => g.rsvp === 'confirmed' && g.id !== 'g1' && g.id !== 'g2');
          if (idx === -1) return s;
          const guest = s.wedding.guests[idx];
          const guests = [...s.wedding.guests];
          guests[idx] = { ...guest, rsvp: 'declined', tableId: null };
          const next = appendEvent(
            {
              ...s,
              activeScenario: 'guest_cancels',
              activePhase: 'OBSERVER',
              wedding: { ...s.wedding, guests },
              agents: {
                ...s.agents,
                invites: { ...s.agents.invites, state: 'processing' },
              },
            },
            {
              idempotencyKey: `sc-a-inv-${runTag}`,
              source: 'invites',
              targets: ['placement'],
              phase: 'OBSERVER',
              message: `${guest.name} a annulé sa venue (donnée simulée). Effectif recalculé.`,
              simulated: true,
            }
          );
          return next;
        },
      },
      {
        delayMs: 950,
        phase: 'COMPRENDRE',
        focusAgent: 'placement',
        pulse: { from: 'invites', to: 'placement', label: 'Libération de siège' },
        apply: (s) => {
          const next = appendEvent(
            {
              ...s,
              activePhase: 'COMPRENDRE',
              agents: {
                ...s.agents,
                invites: { ...s.agents.invites, state: 'ready' },
                placement: { ...s.agents.placement, state: 'processing' },
              },
            },
            {
              idempotencyKey: `sc-a-pla-${runTag}`,
              source: 'placement',
              targets: ['budget'],
              phase: 'COMPRENDRE',
              message: 'Une place a été libérée sur le plan circulaire et rééquilibrée.',
              simulated: true,
            }
          );
          return recomputeAgentMetrics(next);
        },
      },
      {
        delayMs: 1850,
        phase: 'EXÉCUTER',
        focusAgent: 'budget',
        pulse: { from: 'placement', to: 'budget', label: '-145 € traiteur' },
        apply: (s) => {
          const catering = recalculateCateringLine(s.wedding);
          const next = appendEvent(
            {
              ...s,
              activePhase: 'EXÉCUTER',
              wedding: { ...s.wedding, budget: catering.budget },
              agents: {
                ...s.agents,
                placement: { ...s.agents.placement, state: 'ready' },
                budget: { ...s.agents.budget, state: 'processing' },
              },
            },
            {
              idempotencyKey: `sc-a-bud-${runTag}`,
              source: 'budget',
              targets: ['prestataires'],
              phase: 'EXÉCUTER',
              message: `Traiteur recalculé de façon déterministe : ${catering.confirmedCount} × ${catering.unitCost} € = ${formatEur(catering.expectedActual)}.`,
              simulated: true,
            }
          );
          return recomputeAgentMetrics(next);
        },
      },
      {
        delayMs: 2750,
        phase: 'PLANIFIER',
        focusAgent: 'prestataires',
        pulse: { from: 'budget', to: 'prestataires', label: 'Avenant couverts' },
        apply: (s) => {
          const next = appendEvent(
            {
              ...s,
              activePhase: 'PLANIFIER',
              agents: {
                ...s.agents,
                budget: { ...s.agents.budget, state: 'ready' },
                prestataires: { ...s.agents.prestataires, state: 'processing' },
              },
            },
            {
              idempotencyKey: `sc-a-pre-${runTag}`,
              source: 'prestataires',
              targets: ['communication'],
              phase: 'PLANIFIER',
              message: 'Mise à jour du nombre de couverts préparée pour Maison Verrier.',
              simulated: true,
            }
          );
          return next;
        },
      },
      {
        delayMs: 3650,
        phase: 'SYNCHRONISER',
        focusAgent: 'communication',
        pulse: { from: 'prestataires', to: 'communication', label: 'Validation humaine' },
        apply: (s) => {
          const confirmedCount = s.wedding.guests.filter((g) => g.rsvp === 'confirmed').length;
          const draft = {
            id: uid('msg'),
            recipient: 'Maison Verrier (Traiteur)',
            channel: 'email' as const,
            subject: `Actualisation couverts — ${confirmedCount} convives`,
            body: `Bonjour, suite à une annulation, notre effectif confirmé passe à ${confirmedCount} convives. Merci d'ajuster le devis.`,
            status: 'awaiting_approval' as const,
            simulated: true,
          };
          const validation = {
            id: uid('val'),
            agentId: 'communication' as AgentId,
            title: 'Envoyer la mise à jour traiteur',
            description: `Effectif ramené à ${confirmedCount} convives (-${s.wedding.profile.cateringPerGuest} €).`,
            impact: 'En attente de validation humaine avant toute notification externe.',
            severity: 'approval' as const,
            status: 'pending' as const,
            createdAt: nowHHMM(),
            simulated: true,
            actionType: 'notify_vendor' as const,
          };
          const next = appendEvent(
            {
              ...s,
              activePhase: 'SYNCHRONISER',
              wedding: { ...s.wedding, messages: [draft, ...s.wedding.messages] },
              validations: [validation, ...s.validations],
              agents: {
                ...s.agents,
                prestataires: { ...s.agents.prestataires, state: 'ready' },
                communication: { ...s.agents.communication, state: 'needs_human' },
              },
            },
            {
              idempotencyKey: `sc-a-com-${runTag}`,
              source: 'communication',
              targets: ['securite'],
              phase: 'SYNCHRONISER',
              message: 'Message au traiteur soumis à validation humaine (aucun envoi automatique).',
              simulated: true,
            }
          );
          return recomputeAgentMetrics(next);
        },
      },
    ];
  }

  if (scenarioId === 'vendor_delayed') {
    const runTag = Date.now().toString(36);
    return [
      {
        delayMs: 100,
        phase: 'OBSERVER',
        focusAgent: 'planning',
        apply: (s) => {
          const vendors = s.wedding.vendors.map((v) =>
            v.id === 'v2' ? { ...v, status: 'delayed' as const, delayMinutes: v.delayMinutes + 30 } : v
          );
          const timeline = s.wedding.timeline.map((ev) =>
            ev.startMinutes >= 1080
              ? { ...ev, startMinutes: Math.min(1430, ev.startMinutes + 30), status: 'shifted' as const }
              : ev
          );
          return recomputeAgentMetrics(
            appendEvent(
              {
                ...s,
                activeScenario: 'vendor_delayed',
                activePhase: 'OBSERVER',
                wedding: { ...s.wedding, vendors, timeline },
                agents: { ...s.agents, planning: { ...s.agents.planning, state: 'processing' } },
              },
              {
                idempotencyKey: `sc-b-pla-${runTag}`,
                source: 'planning',
                targets: ['logistique'],
                phase: 'OBSERVER',
                message: 'Retard +30 min signalé sur Maison Verrier. Séquences soirée décalées sur les 144 graduations.',
                simulated: true,
              }
            )
          );
        },
      },
      {
        delayMs: 1000,
        phase: 'VÉRIFIER',
        focusAgent: 'logistique',
        pulse: { from: 'planning', to: 'logistique', label: 'Décalage +30 min' },
        apply: (s) => {
          const logistics = s.wedding.logistics.map((leg) =>
            leg.id === 'l4' ? { ...leg, timeMinutes: leg.timeMinutes + 30, status: 'alert' as const } : leg
          );
          return recomputeAgentMetrics(
            appendEvent(
              {
                ...s,
                activePhase: 'VÉRIFIER',
                wedding: { ...s.wedding, logistics },
                agents: {
                  ...s.agents,
                  planning: { ...s.agents.planning, state: 'ready' },
                  logistique: { ...s.agents.logistique, state: 'processing' },
                },
              },
              {
                idempotencyKey: `sc-b-log-${runTag}`,
                source: 'logistique',
                targets: ['musique'],
                phase: 'VÉRIFIER',
                message: 'Impact détecté sur les rotations navettes retour (décalées à 23h30).',
                simulated: true,
              }
            )
          );
        },
      },
      {
        delayMs: 1950,
        phase: 'PLANIFIER',
        focusAgent: 'musique',
        pulse: { from: 'logistique', to: 'musique', label: 'Extension cocktail' },
        apply: (s) => {
          const music = s.wedding.music.map((m) =>
            m.id === 'm2'
              ? { ...m, durationMinutes: m.durationMinutes + 30 }
              : m.id === 'm3' || m.id === 'm4'
              ? { ...m, startMinutes: Math.min(1430, m.startMinutes + 30) }
              : m
          );
          return recomputeAgentMetrics(
            appendEvent(
              {
                ...s,
                activePhase: 'PLANIFIER',
                wedding: { ...s.wedding, music },
                agents: {
                  ...s.agents,
                  logistique: { ...s.agents.logistique, state: 'ready' },
                  musique: { ...s.agents.musique, state: 'processing' },
                },
              },
              {
                idempotencyKey: `sc-b-mus-${runTag}`,
                source: 'musique',
                targets: ['communication'],
                phase: 'PLANIFIER',
                message: 'Trio Horizon propose de prolonger le set cocktail acoustique de 30 minutes.',
                simulated: true,
              }
            )
          );
        },
      },
      {
        delayMs: 2900,
        phase: 'SYNCHRONISER',
        focusAgent: 'communication',
        pulse: { from: 'musique', to: 'communication', label: 'Notifications prêtes' },
        apply: (s) => {
          const validation = {
            id: uid('val'),
            agentId: 'communication' as AgentId,
            title: 'Valider le nouvel horaire dîner & navettes',
            description: 'Diffusion simulée du décalage +30 min aux prestataires concernés et aux témoins.',
            impact: 'Conflit horaire navettes signalé — validation humaine obligatoire.',
            severity: 'conflict' as const,
            status: 'pending' as const,
            createdAt: nowHHMM(),
            simulated: true,
            actionType: 'update_schedule' as const,
          };
          const draft = {
            id: uid('msg'),
            recipient: 'Équipe navettes & témoins',
            channel: 'sms' as const,
            subject: 'Ajustement horaire +30 min',
            body: 'Le dîner débutera 30 minutes plus tard. Le cocktail acoustique est prolongé et les navettes suivent le nouveau rythme.',
            status: 'awaiting_approval' as const,
            simulated: true,
          };
          return recomputeAgentMetrics(
            appendEvent(
              {
                ...s,
                activePhase: 'SYNCHRONISER',
                wedding: { ...s.wedding, messages: [draft, ...s.wedding.messages] },
                validations: [validation, ...s.validations],
                agents: {
                  ...s.agents,
                  musique: { ...s.agents.musique, state: 'ready' },
                  communication: { ...s.agents.communication, state: 'conflict' },
                },
              },
              {
                idempotencyKey: `sc-b-com-${runTag}`,
                source: 'communication',
                targets: ['securite'],
                phase: 'SYNCHRONISER',
                message: 'Alerte horaire enregistrée : notifications soumises à arbitrage humain.',
                simulated: true,
              }
            )
          );
        },
      },
    ];
  }

  // Scenario C: contribution_confirmed
  const runTag = Date.now().toString(36);
  return [
    {
      delayMs: 100,
      phase: 'OBSERVER',
      focusAgent: 'cagnotte',
      apply: (s) => {
        const contribution = {
          id: uid('ctr'),
          contributor: 'Parrain & Marraine de Camille',
          amount: 1500,
          purpose: 'Fonds réception & fleurs',
          dateLabel: 'Aujourd’hui',
          status: 'confirmed' as const,
          simulated: true,
        };
        return recomputeAgentMetrics(
          appendEvent(
            {
              ...s,
              activeScenario: 'contribution_confirmed',
              activePhase: 'OBSERVER',
              wedding: {
                ...s.wedding,
                contributions: [contribution, ...s.wedding.contributions],
              },
              agents: { ...s.agents, cagnotte: { ...s.agents.cagnotte, state: 'processing' } },
            },
            {
              idempotencyKey: `sc-c-cag-${runTag}`,
              source: 'cagnotte',
              targets: ['budget'],
              phase: 'OBSERVER',
              message: 'Contribution simulée de +1 500 € confirmée dans la cagnotte.',
              simulated: true,
            }
          )
        );
      },
    },
    {
      delayMs: 980,
      phase: 'EXÉCUTER',
      focusAgent: 'budget',
      pulse: { from: 'cagnotte', to: 'budget', label: '+1 500 € disponibles' },
      apply: (s) => {
        const cTotals = computeCagnotteTotals(s.wedding);
        return recomputeAgentMetrics(
          appendEvent(
            {
              ...s,
              activePhase: 'EXÉCUTER',
              agents: {
                ...s.agents,
                cagnotte: { ...s.agents.cagnotte, state: 'ready' },
                budget: { ...s.agents.budget, state: 'processing' },
              },
            },
            {
              idempotencyKey: `sc-c-bud-${runTag}`,
              source: 'budget',
              targets: ['contrats'],
              phase: 'EXÉCUTER',
              message: `Cagnotte consolidée à ${formatEur(cTotals.confirmed)} (${cTotals.progress}% de l’objectif). Capacité de couverture mise à jour.`,
              simulated: true,
            }
          )
        );
      },
    },
    {
      delayMs: 1920,
      phase: 'VÉRIFIER',
      focusAgent: 'contrats',
      pulse: { from: 'budget', to: 'contrats', label: 'Échéance prioritaire' },
      apply: (s) => {
        return recomputeAgentMetrics(
          appendEvent(
            {
              ...s,
              activePhase: 'VÉRIFIER',
              agents: {
                ...s.agents,
                budget: { ...s.agents.budget, state: 'ready' },
                contrats: { ...s.agents.contrats, state: 'processing' },
              },
            },
            {
              idempotencyKey: `sc-c-con-${runTag}`,
              source: 'contrats',
              targets: ['prestataires'],
              phase: 'VÉRIFIER',
              message: 'Acompte Herbier Sauvage (1 450 €) entièrement couvert par le nouvel apport.',
              simulated: true,
            }
          )
        );
      },
    },
    {
      delayMs: 2860,
      phase: 'SYNCHRONISER',
      focusAgent: 'prestataires',
      pulse: { from: 'contrats', to: 'prestataires', label: 'Affectation proposée' },
      apply: (s) => {
        const validation = {
          id: uid('val'),
          agentId: 'prestataires' as AgentId,
          title: 'Affecter 1 450 € au contrat Herbier Sauvage',
          description: 'La contribution confirmée couvre intégralement l’acompte floral du 15 janvier.',
          impact: 'Proposition uniquement — aucun virement réel effectué par AIME.',
          severity: 'approval' as const,
          status: 'pending' as const,
          createdAt: nowHHMM(),
          simulated: true,
          actionType: 'allocate_funds' as const,
        };
        return recomputeAgentMetrics(
          appendEvent(
            {
              ...s,
              activePhase: 'SYNCHRONISER',
              validations: [validation, ...s.validations],
              agents: {
                ...s.agents,
                contrats: { ...s.agents.contrats, state: 'ready' },
                prestataires: { ...s.agents.prestataires, state: 'needs_human' },
              },
            },
            {
              idempotencyKey: `sc-c-pre-${runTag}`,
              source: 'prestataires',
              targets: ['budget'],
              phase: 'SYNCHRONISER',
              message: 'Proposition d’affectation transmise à validation humaine.',
              simulated: true,
            }
          )
        );
      },
    },
  ];
}
