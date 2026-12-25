import {
  computeEconomicBreakdown,
  computeGuestStats,
  computeVendorSummary,
} from './calculations';
import {
  ConvergenceProblemId,
  ConvergenceRunResult,
  runAimeConvergence,
} from './convergenceEngine';
import { AimeFormula } from './formulaEngine';
import {
  AgentId,
  DecisionPreference,
  SynapseExperience,
  SynapseFeatureVector,
  SynapseGenericMethod,
  SynapseQualification,
  SynapseSnapshotState,
  WeddingDataState,
} from './types';

export const SYNAPSE_SCHEMA_VERSION = '1.0.0' as const;
const MAX_EXPERIENCES = 80;
const MAX_GENERIC_METHODS = 60;

export function createInitialSynapseState(): SynapseSnapshotState {
  return {
    experiences: [],
    genericMethods: [],
    totalReuses: 0,
    totalRejectedReuses: 0,
    lastUpdatedAt: null,
  };
}

function nowISO(): string {
  return new Date().toISOString();
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function roundMs(start: number): number {
  return Math.max(0.01, Math.round((nowMs() - start) * 100) / 100);
}

export function getGuestBucket(count: number): SynapseFeatureVector['guestBucket'] {
  if (count <= 40) return 'petit';
  if (count <= 90) return 'moyen';
  if (count <= 150) return 'grand';
  return 'tres_grand';
}

export function buildFeatureVector(
  wedding: WeddingDataState,
  problemType: string,
  delayMinutes = 0,
  missingDataCount = 0
): SynapseFeatureVector {
  const econ = computeEconomicBreakdown(wedding);
  const g = computeGuestStats(wedding);
  const v = computeVendorSummary(wedding);
  const guestRef = Math.max(g.confirmed, wedding.profile.expectedGuests);
  return {
    problemType,
    guestBucket: getGuestBucket(guestRef),
    overBudget: econ.overBudget,
    hasSignedContracts: wedding.contracts.some((c) => c.status === 'signed'),
    delayMinutes,
    delayedVendorsCount: v.delayed,
    missingDataCount,
  };
}

export function computeSynapseSignature(f: SynapseFeatureVector): string {
  return `${f.problemType}|${f.guestBucket}|ov:${f.overBudget ? 1 : 0}|sig:${f.hasSignedContracts ? 1 : 0}|del:${f.delayMinutes > 0 ? 1 : 0}|vd:${f.delayedVendorsCount > 0 ? 1 : 0}|miss:${f.missingDataCount > 0 ? 1 : 0}`;
}

/**
 * Computes honest deterministic similarity score (0..100) between two feature vectors.
 * Does NOT use embeddings or neural training.
 */
export function computeSimilarityScore(
  current: SynapseFeatureVector,
  past: SynapseFeatureVector
): number {
  if (current.problemType !== past.problemType) return 0;
  let score = 40; // same problem domain
  if (current.guestBucket === past.guestBucket) score += 20;
  if (current.overBudget === past.overBudget) score += 12;
  if (current.hasSignedContracts === past.hasSignedContracts) score += 14;
  if ((current.delayMinutes > 0) === (past.delayMinutes > 0)) score += 7;
  if ((current.delayedVendorsCount > 0) === (past.delayedVendorsCount > 0)) score += 7;
  return score;
}

export interface CapitalizeInput {
  projectId: string;
  wedding: WeddingDataState;
  problemType: string;
  initialSituation: string;
  constraintsApplicable: string[];
  mobilizedAgents: AgentId[];
  capabilitiesUsed: string[];
  formulasUsed: string[];
  solutionsExploredCount: number;
  solutionRetained: {
    profileLabel: string;
    leversSummary: string[];
    epistemic: string;
  };
  humanValidation: 'none' | 'approved' | 'rejected';
  expectedOutcome: string;
  observedOutcome?: string | null;
  outcomeVariance?: string | null;
  reuseConditions: string[];
  qualification: SynapseQualification;
  status?: 'active' | 'failed' | 'incompatible';
  provenance: SynapseExperience['provenance'];
  delayMinutes?: number;
  missingDataCount?: number;
}

function computeInitialReliability(
  qualification: SynapseQualification,
  status: SynapseExperience['status'],
  humanValidation: SynapseExperience['humanValidation']
): number {
  if (status === 'failed' || status === 'incompatible' || humanValidation === 'rejected') {
    return 10;
  }
  if (qualification === 'reel_verifie') return 90;
  if (qualification === 'proposition_validee' && humanValidation === 'approved') return 72;
  return 35; // simulation non validée — faible fiabilité, jamais promue automatiquement
}

/**
 * Strips ALL PII / project-specific entities before creating a generic reusable method.
 * Only anonymous structural patterns are kept.
 */
function toGenericMethod(exp: SynapseExperience): SynapseGenericMethod | null {
  if (exp.qualification === 'simulee') return null; // never promote unvalidated simulations
  if (exp.status !== 'active' || exp.humanValidation === 'rejected') return null;
  if (exp.reliability < 60) return null;

  return {
    id: `gm-${exp.signature.replace(/[^a-z0-9]+/gi, '-')}-${exp.solutionRetained.profileLabel.toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 24)}`,
    schemaVersion: SYNAPSE_SCHEMA_VERSION,
    signature: exp.signature,
    problemType: exp.features.problemType,
    guestBucket: exp.features.guestBucket,
    preferredProfileLabel: exp.solutionRetained.profileLabel,
    priorityAgents: Array.from(new Set(exp.mobilizedAgents)).slice(0, 12),
    capabilitiesUsed: Array.from(new Set(exp.capabilitiesUsed)).slice(0, 12),
    reuseConditions: exp.reuseConditions.slice(0, 6),
    reliability: exp.reliability,
    qualification: exp.qualification,
    sampleCount: 1,
    updatedAt: exp.recordedAt,
  };
}

/**
 * Capitalizes a resolution into the project's local Synapse state.
 * Never mutates security rules, signed contracts, or other projects.
 */
export function capitalizeExperience(
  prevState: SynapseSnapshotState | undefined,
  input: CapitalizeInput
): SynapseSnapshotState {
  const base = prevState ?? createInitialSynapseState();
  const features = buildFeatureVector(
    input.wedding,
    input.problemType,
    input.delayMinutes ?? 0,
    input.missingDataCount ?? 0
  );
  const signature = computeSynapseSignature(features);
  const status = input.status ?? 'active';
  const reliability = computeInitialReliability(
    input.qualification,
    status,
    input.humanValidation
  );
  const ts = nowISO();

  const exp: SynapseExperience = {
    id: `syn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    projectId: input.projectId,
    signature,
    features,
    initialSituation: input.initialSituation,
    constraintsApplicable: input.constraintsApplicable,
    mobilizedAgents: input.mobilizedAgents,
    capabilitiesUsed: input.capabilitiesUsed,
    formulasUsed: input.formulasUsed,
    solutionsExploredCount: input.solutionsExploredCount,
    solutionRetained: input.solutionRetained,
    humanValidation: input.humanValidation,
    expectedOutcome: input.expectedOutcome,
    observedOutcome: input.observedOutcome ?? null,
    outcomeVariance: input.outcomeVariance ?? null,
    reuseConditions: input.reuseConditions,
    reliability,
    qualification: input.qualification,
    status,
    provenance: input.provenance,
    recordedAt: ts,
    reuseCount: 0,
  };

  let nextGeneric = [...base.genericMethods];
  const candidateMethod = toGenericMethod(exp);
  if (candidateMethod) {
    const idx = nextGeneric.findIndex((m) => m.id === candidateMethod.id);
    if (idx >= 0) {
      const existing = nextGeneric[idx];
      const mergedReliability = Math.round((existing.reliability * existing.sampleCount + candidateMethod.reliability) / (existing.sampleCount + 1));
      nextGeneric[idx] = {
        ...existing,
        reliability: mergedReliability,
        sampleCount: existing.sampleCount + 1,
        qualification:
          existing.qualification === 'reel_verifie' || candidateMethod.qualification === 'reel_verifie'
            ? 'reel_verifie'
            : 'proposition_validee',
        updatedAt: ts,
      };
    } else {
      nextGeneric = [candidateMethod, ...nextGeneric].slice(0, MAX_GENERIC_METHODS);
    }
  }

  return {
    ...base,
    experiences: [exp, ...base.experiences].slice(0, MAX_EXPERIENCES),
    genericMethods: nextGeneric,
    lastUpdatedAt: ts,
  };
}

/**
 * Updates an existing experience once real-world results are observed.
 * If real outcome deviates sharply from prediction, lowers reliability honestly
 * and marks it non-reusable until re-validated.
 */
export function recordObservedOutcome(
  state: SynapseSnapshotState,
  experienceId: string,
  observedOutcome: string,
  deviationNote: string,
  matchedExpectation: boolean
): SynapseSnapshotState {
  const ts = nowISO();
  let updatedExpSig: string | null = null;
  let updatedExpProfile: string | null = null;
  const nextExperiences = state.experiences.map((exp) => {
    if (exp.id !== experienceId) return exp;
    updatedExpSig = exp.signature;
    updatedExpProfile = exp.solutionRetained.profileLabel;
    const nextReliability = matchedExpectation
      ? Math.min(98, Math.max(exp.reliability, 88))
      : Math.max(15, Math.min(exp.reliability, 40) - 10);
    return {
      ...exp,
      observedOutcome,
      outcomeVariance: deviationNote,
      qualification: matchedExpectation ? ('reel_verifie' as const) : exp.qualification,
      status: matchedExpectation ? exp.status : ('failed' as const),
      reliability: nextReliability,
      recordedAt: ts,
    };
  });
  const nextGenericMethods = state.genericMethods.map((gm) => {
    if (
      updatedExpSig &&
      gm.signature === updatedExpSig &&
      gm.preferredProfileLabel === updatedExpProfile
    ) {
      return {
        ...gm,
        reliability: matchedExpectation
          ? Math.min(98, Math.max(gm.reliability, 88))
          : Math.max(15, Math.min(gm.reliability, 40) - 10),
        qualification: matchedExpectation ? ('reel_verifie' as const) : gm.qualification,
        updatedAt: ts,
      };
    }
    return gm;
  });
  return {
    ...state,
    experiences: nextExperiences,
    genericMethods: nextGenericMethods,
    lastUpdatedAt: ts,
  };
}

export interface SynapseResolutionTrace {
  problemId: ConvergenceProblemId;
  matchedExperienceId: string | null;
  matchedGenericMethodId: string | null;
  reused: boolean;
  reuseReason: string;
  rejectedMatches: Array<{ id: string; reason: string }>;
  rerunConvergence: boolean;
  preferredProfileLabel: string | null;
  convergenceResult: ConvergenceRunResult;
  nextSynapseState: SynapseSnapshotState;
  elapsedMs: number;
  aiCallsCount: 0;
}

function violatesRefusedPreference(
  profileLabel: string,
  leversSummary: string[],
  preferences: DecisionPreference[] | undefined
): string | null {
  if (!preferences || preferences.length === 0) return null;
  const refused = preferences.filter((p) => p.strength === 'exclu');
  const haystack = `${profileLabel} ${leversSummary.join(' ')}`.toLowerCase();
  for (const r of refused) {
    if (r.label && haystack.includes(r.label.toLowerCase())) {
      return `Contrevient à la préférence refusée « ${r.label} »`;
    }
  }
  return null;
}

/**
 * 7-step Synapse resolution pipeline:
 * 1. Identify constraints → 2. Search compatible experiences → 3. Verify relevance & guards
 * 4. Reuse applicable methods (ordering hint only, never bypasses constraints!)
 * 5. Re-run CONVERGENCE if needed → 6. Compare results → 7. Capitalize if qualified.
 */
export function resolveWithSynapse(
  projectId: string,
  wedding: WeddingDataState,
  synapseState: SynapseSnapshotState | undefined,
  problemId: ConvergenceProblemId,
  formulas?: AimeFormula[],
  options?: { capitalizeAs?: SynapseQualification; humanValidation?: 'none' | 'approved' | 'rejected' }
): SynapseResolutionTrace {
  const t0 = nowMs();
  const base = synapseState ?? createInitialSynapseState();
  const delayMin = problemId === 'ceremony_delay_120' ? 120 : 0;
  const currentFeatures = buildFeatureVector(wedding, problemId, delayMin, 0);
  const currentSig = computeSynapseSignature(currentFeatures);
  const rejectedMatches: Array<{ id: string; reason: string }> = [];

  // Search strictly inside THIS project's private experiences + explicitly imported/local generic methods
  const candidates = base.experiences.filter((e) => e.projectId === projectId);
  let bestExp: SynapseExperience | null = null;
  let bestSim = 0;

  for (const exp of candidates) {
    const sim = computeSimilarityScore(currentFeatures, exp.features);
    if (sim < 60) continue;

    // Hard guards: NEVER reuse invalid/unverified/conflicting experiences
    if (exp.status === 'failed' || exp.status === 'incompatible') {
      rejectedMatches.push({ id: exp.id, reason: 'Expérience précédemment échouée ou incompatible' });
      continue;
    }
    if (exp.qualification === 'simulee' && exp.humanValidation === 'none') {
      rejectedMatches.push({ id: exp.id, reason: 'Simulation jamais validée par l’humain' });
      continue;
    }
    if (exp.humanValidation === 'rejected') {
      rejectedMatches.push({ id: exp.id, reason: 'Proposition explicitement refusée' });
      continue;
    }
    if (currentFeatures.hasSignedContracts && !exp.features.hasSignedContracts) {
      rejectedMatches.push({ id: exp.id, reason: 'Un contrat signé actuel interdit cette réutilisation' });
      continue;
    }
    const prefViolation = violatesRefusedPreference(
      exp.solutionRetained.profileLabel,
      exp.solutionRetained.leversSummary,
      wedding.preferences
    );
    if (prefViolation) {
      rejectedMatches.push({ id: exp.id, reason: prefViolation });
      continue;
    }

    if (sim > bestSim || (sim === bestSim && exp.reliability > (bestExp?.reliability ?? 0))) {
      bestSim = sim;
      bestExp = exp;
    }
  }

  // Fallback check against anonymized generic methods if no private project match
  let matchedGeneric: SynapseGenericMethod | null = null;
  if (!bestExp) {
    for (const gm of base.genericMethods) {
      if (gm.problemType !== problemId) continue;
      if (gm.reliability < 60) {
        rejectedMatches.push({ id: gm.id, reason: 'Fiabilité générique insuffisante' });
        continue;
      }
      if (currentFeatures.hasSignedContracts && gm.signature.includes('sig:0')) {
        rejectedMatches.push({ id: gm.id, reason: 'Un contrat signé actuel interdit cette méthode générique' });
        continue;
      }
      if (gm.signature === currentSig || gm.guestBucket === currentFeatures.guestBucket) {
        const prefViolation = violatesRefusedPreference(gm.preferredProfileLabel, [], wedding.preferences);
        if (prefViolation) {
          rejectedMatches.push({ id: gm.id, reason: prefViolation });
          continue;
        }
        matchedGeneric = gm;
        break;
      }
    }
  }

  const reused = Boolean(bestExp || matchedGeneric);
  const preferredProfileLabel = bestExp
    ? bestExp.solutionRetained.profileLabel
    : matchedGeneric
    ? matchedGeneric.preferredProfileLabel
    : null;

  const reuseReason = bestExp
    ? `Expérience vérifiée compatible (${bestSim}%, fiabilité ${bestExp.reliability}/100) — méthode priorisée puis re-vérifiée.`
    : matchedGeneric
    ? `Méthode générique anonyme compatible (fiabilité ${matchedGeneric.reliability}/100) — re-vérifiée sous contraintes actuelles.`
    : rejectedMatches.length > 0
    ? `${rejectedMatches.length} expérience(s) écartée(s) par garde-fou — nouvelle résolution CONVERGENCE exécutée.`
    : 'Aucune expérience compatible — résolution complète via AIME CONVERGENCE.';

  // ALWAYS re-run CONVERGENCE to verify current hard constraints (cache never overrides reality!)
  const convergenceResult = runAimeConvergence(wedding, problemId, formulas);

  // Re-order solutions using the learned ordering hint (never modifies feasibility or scores!)
  if (preferredProfileLabel && convergenceResult.solutions.length > 1) {
    convergenceResult.solutions.sort((a, b) => {
      const aMatch = a.profileLabel === preferredProfileLabel ? 1 : 0;
      const bMatch = b.profileLabel === preferredProfileLabel ? 1 : 0;
      return bMatch - aMatch || b.score - a.score;
    });
  }

  let nextState: SynapseSnapshotState = {
    ...base,
    totalReuses: base.totalReuses + (reused ? 1 : 0),
    totalRejectedReuses: base.totalRejectedReuses + rejectedMatches.length,
    experiences: bestExp
      ? base.experiences.map((e) =>
          e.id === bestExp!.id ? { ...e, reuseCount: e.reuseCount + 1 } : e
        )
      : base.experiences,
  };

  if (options?.capitalizeAs && convergenceResult.solutions[0]) {
    const top = convergenceResult.solutions[0];
    nextState = capitalizeExperience(nextState, {
      projectId,
      wedding,
      problemType: problemId,
      initialSituation: convergenceResult.baselineSummary,
      constraintsApplicable: convergenceResult.agentConstraints.map((c) => c.constraint),
      mobilizedAgents: convergenceResult.mobilizedAgents,
      capabilitiesUsed: convergenceResult.mobilizedCapabilities.map((c) => c.id),
      formulasUsed: convergenceResult.reusedFormulaIds,
      solutionsExploredCount: convergenceResult.stats.combinationsExplored,
      solutionRetained: {
        profileLabel: top.profileLabel,
        leversSummary: top.levers.map((l) => l.label),
        epistemic: top.epistemic,
      },
      humanValidation: options.humanValidation ?? 'none',
      expectedOutcome: top.title,
      reuseConditions: [
        `Format : ${currentFeatures.guestBucket}`,
        `Contrats signés requis : ${currentFeatures.hasSignedContracts ? 'oui' : 'non'}`,
      ],
      qualification: options.capitalizeAs,
      provenance: 'convergence',
      delayMinutes: delayMin,
    });
  }

  return {
    problemId,
    matchedExperienceId: bestExp?.id ?? null,
    matchedGenericMethodId: matchedGeneric?.id ?? null,
    reused,
    reuseReason,
    rejectedMatches,
    rerunConvergence: true,
    preferredProfileLabel,
    convergenceResult,
    nextSynapseState: nextState,
    elapsedMs: roundMs(t0),
    aiCallsCount: 0,
  };
}

/**
 * Exports ONLY anonymized generic methods as versioned JSON.
 * Guarantees zero couple names, guest identities, emails, phone numbers, vendors or contracts.
 */
export function exportGenericSynapseJSON(state: SynapseSnapshotState | undefined): string {
  const safeMethods = (state?.genericMethods ?? []).map((m) => ({
    id: String(m.id),
    schemaVersion: SYNAPSE_SCHEMA_VERSION,
    signature: String(m.signature),
    problemType: String(m.problemType),
    guestBucket: m.guestBucket,
    preferredProfileLabel: String(m.preferredProfileLabel),
    priorityAgents: Array.isArray(m.priorityAgents) ? m.priorityAgents.slice(0, 12) : [],
    capabilitiesUsed: Array.isArray(m.capabilitiesUsed) ? m.capabilitiesUsed.slice(0, 12) : [],
    reuseConditions: Array.isArray(m.reuseConditions) ? m.reuseConditions.slice(0, 6) : [],
    reliability: Math.max(0, Math.min(100, Number(m.reliability) || 0)),
    qualification: m.qualification === 'reel_verifie' ? 'reel_verifie' : 'proposition_validee',
    sampleCount: Math.max(1, Number(m.sampleCount) || 1),
    updatedAt: String(m.updatedAt),
  }));

  return JSON.stringify(
    {
      format: 'aime-synapse-generic-methods',
      schemaVersion: SYNAPSE_SCHEMA_VERSION,
      exportedAt: nowISO(),
      anonymized: true,
      containsPersonalData: false,
      methods: safeMethods,
    },
    null,
    2
  );
}

/**
 * Strictly validates and imports anonymized generic methods JSON.
 * Rejects malformed schemas, strips any extra/personal fields, and deduplicates by id.
 */
export function importGenericSynapseJSON(
  rawJson: string,
  existingState?: SynapseSnapshotState
): {
  ok: boolean;
  acceptedCount: number;
  rejectedCount: number;
  state: SynapseSnapshotState;
  error?: string;
} {
  const base = existingState ?? createInitialSynapseState();
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      acceptedCount: 0,
      rejectedCount: 0,
      state: base,
      error: 'JSON invalide.',
    };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (parsed as { format?: string }).format !== 'aime-synapse-generic-methods' ||
    (parsed as { schemaVersion?: string }).schemaVersion !== SYNAPSE_SCHEMA_VERSION ||
    !Array.isArray((parsed as { methods?: unknown[] }).methods)
  ) {
    return {
      ok: false,
      acceptedCount: 0,
      rejectedCount: 0,
      state: base,
      error: 'Schéma ou version Synapse incompatible.',
    };
  }

  const rawMethods = (parsed as { methods: unknown[] }).methods;
  const knownIds = new Set(base.genericMethods.map((m) => m.id));
  const accepted: SynapseGenericMethod[] = [];
  let rejectedCount = 0;

  for (const item of rawMethods) {
    if (!item || typeof item !== 'object') {
      rejectedCount++;
      continue;
    }
    const r = item as Record<string, unknown>;
    if (
      typeof r.id !== 'string' ||
      typeof r.signature !== 'string' ||
      typeof r.problemType !== 'string' ||
      typeof r.preferredProfileLabel !== 'string' ||
      (r.qualification !== 'reel_verifie' && r.qualification !== 'proposition_validee')
    ) {
      rejectedCount++;
      continue;
    }
    if (knownIds.has(r.id)) {
      rejectedCount++;
      continue;
    }
    knownIds.add(r.id);
    // Strict allowlist projection — discards any unexpected or personal field!
    accepted.push({
      id: r.id,
      schemaVersion: SYNAPSE_SCHEMA_VERSION,
      signature: r.signature,
      problemType: r.problemType,
      guestBucket:
        r.guestBucket === 'petit' ||
        r.guestBucket === 'moyen' ||
        r.guestBucket === 'grand' ||
        r.guestBucket === 'tres_grand'
          ? r.guestBucket
          : 'moyen',
      preferredProfileLabel: r.preferredProfileLabel,
      priorityAgents: Array.isArray(r.priorityAgents) ? (r.priorityAgents as AgentId[]).slice(0, 12) : [],
      capabilitiesUsed: Array.isArray(r.capabilitiesUsed) ? (r.capabilitiesUsed as string[]).slice(0, 12) : [],
      reuseConditions: Array.isArray(r.reuseConditions) ? (r.reuseConditions as string[]).slice(0, 6) : [],
      reliability: Math.max(0, Math.min(100, Number(r.reliability) || 60)),
      qualification: r.qualification,
      sampleCount: Math.max(1, Number(r.sampleCount) || 1),
      updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : nowISO(),
    });
  }

  return {
    ok: true,
    acceptedCount: accepted.length,
    rejectedCount,
    state: {
      ...base,
      genericMethods: [...accepted, ...base.genericMethods].slice(0, MAX_GENERIC_METHODS),
      lastUpdatedAt: nowISO(),
    },
  };
}
