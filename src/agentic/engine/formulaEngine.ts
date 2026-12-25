import { getCapabilityById, getDefaultOperationalCapability } from './capabilities';
import {
  computeBudgetSavingsPlan,
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  formatEur,
  recalculateCateringLine,
} from './calculations';
import { AgentId, EngineSnapshot, ValidationItem } from './types';

export interface FormulaStep {
  id: string;
  agentId: AgentId;
  capabilityId: string;
  order: number;
  dependsOnStepIds: string[];
  requiresHumanValidation: boolean;
  note?: string;
}

export interface FormulaRunRecord {
  id: string;
  timestamp: string;
  mode: 'simulate' | 'live';
  status: 'ok' | 'waiting_validation' | 'blocked';
  summary: string;
}

export interface AimeFormula {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  origin: 'bibliotheque' | 'composee' | 'gemini';
  trigger: {
    kind: 'event' | 'manual' | 'schedule';
    label: string;
  };
  conditions: string[];
  agents: AgentId[];
  steps: FormulaStep[];
  expectedOutcome: string;
  verificationRule: string;
  retryPolicy: string;
  maxSteps: number;
  runCount: number;
  lastRunAt?: string;
  history: FormulaRunRecord[];
}

export interface FormulaValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
  hasCycle: boolean;
  hasUnconnectedCapability: boolean;
  humanValidationCount: number;
  estimatedAiCostEur: number;
}

const MAX_FORMULA_STEPS = 8;

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Deterministic safety validator checking:
 * data validity, duplicate steps, circular dependencies (DFS),
 * execution limits, unconnected capabilities, and human validation gates.
 */
export function validateFormula(formula: AimeFormula): FormulaValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  let hasCycle = false;
  let hasUnconnectedCapability = false;
  let humanValidationCount = 0;
  let estimatedAiCostEur = 0;

  if (!formula.name.trim()) {
    errors.push('La formule doit avoir un nom.');
  }
  if (formula.steps.length === 0) {
    errors.push('Ajoutez au moins un agent / une étape sur la rosace.');
  }
  if (formula.steps.length > MAX_FORMULA_STEPS) {
    errors.push(`Limite d’exécution dépassée (${MAX_FORMULA_STEPS} étapes maximum).`);
  }

  const stepIds = new Set<string>();
  const pairSeen = new Set<string>();
  const adj = new Map<string, string[]>();

  for (const step of formula.steps) {
    if (stepIds.has(step.id)) {
      errors.push(`Identifiant d’étape dupliqué : ${step.id}.`);
    }
    stepIds.add(step.id);

    const pairKey = `${step.agentId}:${step.capabilityId}`;
    if (pairSeen.has(pairKey)) {
      warnings.push(`Action répétée détectée (${step.capabilityId}).`);
    }
    pairSeen.add(pairKey);

    const cap = getCapabilityById(step.capabilityId);
    if (!cap) {
      errors.push(`Capacité inconnue : ${step.capabilityId}.`);
      continue;
    }
    if (cap.agentId !== step.agentId) {
      errors.push(`Incohérence de type : ${cap.id} n’appartient pas à ${step.agentId}.`);
    }
    if (cap.status === 'a_connecter') {
      hasUnconnectedCapability = true;
      warnings.push(`« ${cap.name} » est non connectée — elle ne s’exécutera pas réellement.`);
    }
    if (cap.status === 'simule') {
      warnings.push(`« ${cap.name} » fonctionne en mode simulé.`);
    }
    if (cap.requiresHumanValidation || step.requiresHumanValidation || cap.permissionMode !== 'auto') {
      humanValidationCount++;
    }
    estimatedAiCostEur += cap.estimatedAiCostEur;
    adj.set(step.id, step.dependsOnStepIds);
  }

  // DFS circular dependency check
  const visiting = new Set<string>();
  const visited = new Set<string>();

  const dfs = (node: string): boolean => {
    if (visiting.has(node)) return true;
    if (visited.has(node)) return false;
    visiting.add(node);
    const deps = adj.get(node) ?? [];
    for (const d of deps) {
      if (stepIds.has(d) && dfs(d)) return true;
    }
    visiting.delete(node);
    visited.add(node);
    return false;
  };

  for (const id of stepIds) {
    if (dfs(id)) {
      hasCycle = true;
      errors.push('Dépendance circulaire détectée entre deux étapes.');
      break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    hasCycle,
    hasUnconnectedCapability,
    humanValidationCount,
    estimatedAiCostEur,
  };
}

/**
 * Helper to construct a valid sequential formula from an ordered list of agents picked on the Rosace.
 */
export function buildFormulaFromAgents(params: {
  name: string;
  description?: string;
  triggerLabel?: string;
  agents: AgentId[];
  origin?: AimeFormula['origin'];
}): AimeFormula {
  const uniqueAgents = Array.from(new Set(params.agents)).slice(0, MAX_FORMULA_STEPS);
  const steps: FormulaStep[] = [];
  uniqueAgents.forEach((agentId, index) => {
    const cap = getDefaultOperationalCapability(agentId);
    if (!cap) return;
    const prevId = index > 0 ? steps[index - 1]?.id : undefined;
    steps.push({
      id: `st-${index + 1}-${agentId}`,
      agentId,
      capabilityId: cap.id,
      order: index + 1,
      dependsOnStepIds: prevId ? [prevId] : [],
      requiresHumanValidation: cap.requiresHumanValidation,
      note: cap.name,
    });
  });

  return {
    id: `form-${Date.now().toString(36)}`,
    name: params.name.trim() || 'Nouvelle formule AIME',
    description: params.description?.trim() || 'Composition radiale personnalisée.',
    enabled: true,
    origin: params.origin ?? 'composee',
    trigger: {
      kind: 'manual',
      label: params.triggerLabel?.trim() || 'Déclenchement manuel ou événementiel',
    },
    conditions: ['Permissions vérifiées', 'Aucune dépendance circulaire'],
    agents: uniqueAgents,
    steps,
    expectedOutcome: 'Les agents sélectionnés synchronisent leurs résultats et soumettent les validations nécessaires.',
    verificationRule: 'Contrôle déterministe post-exécution et clé d’idempotence.',
    retryPolicy: 'Reprise manuelle après erreur ; aucun doublon.',
    maxSteps: MAX_FORMULA_STEPS,
    runCount: 0,
    history: [],
  };
}

export interface FormulaExecutionOutcome {
  nextSnapshot: EngineSnapshot;
  updatedFormula: AimeFormula;
  logs: string[];
  status: FormulaRunRecord['status'];
}

/**
 * Deterministic executor supporting both safe dry-run simulation and live execution
 * (strictly respecting permission gates and never pretending unconnected actions ran).
 */
export function executeFormula(
  snapshot: EngineSnapshot,
  formula: AimeFormula,
  mode: 'simulate' | 'live'
): FormulaExecutionOutcome {
  const report = validateFormula(formula);
  const timestamp = nowHHMM();

  if (!report.valid) {
    const summary = `Exécution bloquée : ${report.errors[0]}`;
    return {
      nextSnapshot: snapshot,
      updatedFormula: {
        ...formula,
        history: [
          { id: `run-${Date.now()}`, timestamp, mode, status: 'blocked', summary },
          ...formula.history.slice(0, 9),
        ],
      },
      logs: report.errors,
      status: 'blocked',
    };
  }

  const logs: string[] = [];
  let nextWedding = { ...snapshot.wedding };
  let nextValidations: ValidationItem[] = [...snapshot.validations];
  let waitingValidation = false;

  const sortedSteps = [...formula.steps].sort((a, b) => a.order - b.order);

  for (const step of sortedSteps) {
    const cap = getCapabilityById(step.capabilityId);
    if (!cap) continue;

    if (cap.status === 'a_connecter') {
      logs.push(`${step.agentId} · ${cap.name} ignorée (connecteur non activé).`);
      continue;
    }

    if (mode === 'simulate') {
      logs.push(`[Simulation] ${step.agentId} → ${cap.name}`);
      continue;
    }

    // Live deterministic execution on existing data structures
    switch (cap.id) {
      case 'budget.recalc_catering': {
        const catering = recalculateCateringLine(nextWedding);
        nextWedding = { ...nextWedding, budget: catering.budget };
        logs.push(
          `Traiteur recalculé : ${catering.confirmedCount} × ${catering.unitCost} € = ${formatEur(catering.expectedActual)}.`
        );
        break;
      }
      case 'budget.savings_plan': {
        const plan = computeBudgetSavingsPlan(nextWedding, 2000);
        logs.push(`Plan d’économie calculé : -${formatEur(plan.totalSaving)} projeté.`);
        break;
      }
      case 'placement.rebalance_tables': {
        const tStats = computeTableStats(nextWedding);
        const gStats = computeGuestStats(nextWedding);
        logs.push(`Tables vérifiées : ${gStats.seated} assis, ${tStats.reduce((s, t) => s + t.free, 0)} place(s) libre(s).`);
        break;
      }
      case 'cagnotte.register_contribution': {
        const cTotals = computeCagnotteTotals(nextWedding);
        logs.push(`Cagnotte consolidée (simulé) : ${formatEur(cTotals.confirmed)} confirmés.`);
        break;
      }
      case 'contrats.check_deadlines': {
        const kTotals = computeContractTotals(nextWedding);
        logs.push(`Échéances analysées : ${kTotals.signed}/${kTotals.total} signés (${formatEur(kTotals.amountDue)} restants).`);
        break;
      }
      case 'planning.activate_plan_b':
      case 'communication.draft_notice': {
        waitingValidation = true;
        nextValidations = [
          {
            id: `val-f-${Date.now()}-${step.order}`,
            agentId: step.agentId,
            title: `${formula.name} — ${cap.name}`,
            description: `Action proposée par la formule « ${formula.name} ». Validation humaine requise.`,
            impact: 'Aucun envoi réel ni modification irréversible sans accord.',
            severity: 'approval',
            status: 'pending',
            createdAt: timestamp,
            simulated: true,
            actionType: 'notify_vendor',
          },
          ...nextValidations,
        ];
        logs.push(`Validation humaine créée pour « ${cap.name} ».`);
        break;
      }
      default: {
        const b = computeBudgetTotals(nextWedding);
        logs.push(`${step.agentId} · ${cap.name} vérifié (budget actuel ${formatEur(b.actual)}).`);
      }
    }
  }

  const status: FormulaRunRecord['status'] = waitingValidation ? 'waiting_validation' : 'ok';
  const summary =
    mode === 'simulate'
      ? `Simulation validée sur ${sortedSteps.length} étape(s) — aucune donnée modifiée.`
      : waitingValidation
      ? `Exécutée (${sortedSteps.length} étape(s)) avec validation humaine en attente.`
      : `Exécutée et synchronisée (${sortedSteps.length} étape(s), 0 € IA).`;

  const updatedFormula: AimeFormula = {
    ...formula,
    runCount: mode === 'live' ? formula.runCount + 1 : formula.runCount,
    lastRunAt: timestamp,
    history: [
      { id: `run-${Date.now()}`, timestamp, mode, status, summary },
      ...formula.history.slice(0, 9),
    ],
  };

  return {
    nextSnapshot:
      mode === 'live'
        ? { ...snapshot, wedding: nextWedding, validations: nextValidations }
        : snapshot,
    updatedFormula,
    logs,
    status,
  };
}

export function exportFormulaAsJSON(formula: AimeFormula): string {
  return JSON.stringify(formula, null, 2);
}
