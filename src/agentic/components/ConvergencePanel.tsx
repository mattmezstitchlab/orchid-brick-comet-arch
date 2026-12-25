import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { AUTOMATION_LEVEL_META } from '../engine/proactiveEngine';
import {
  computeDetailedSavingsPlan,
  computeEconomicBreakdown,
  computeGuestStats,
  formatEur,
} from '../engine/calculations';
import {
  DEFAULT_OPTIMIZATION_WEIGHTS,
  DIGITAL_TWIN_SCENARIOS,
  DigitalTwinInputs,
  DigitalTwinResult,
  DigitalTwinScenarioId,
  OptimizationWeights,
  TwinRosaceSummary,
  optimizeMultiCriteria,
  runDigitalTwinSimulation,
} from '../engine/consequenceSimulator';
import {
  ConvergenceEpistemicKind,
  ConvergenceProblemId,
  ConvergenceSolution,
  runAimeConvergence,
} from '../engine/convergenceEngine';
import { humanName } from '@/lib/wedding/words';
import {
  AUTOPILOT_AUTH_LABEL,
  computeAutopilotGoals,
} from '../engine/autopilotEngine';
import {
  exportGenericSynapseJSON,
  importGenericSynapseJSON,
} from '../engine/synapseEngine';
import { AimeFormula } from '../engine/formulaEngine';
import {
  AgentDefinition,
  AgentId,
  AutomationLevel,
  AutopilotSnapshotState,
  ConvergenceSummary,
  DecisionPreference,
  EpistemicKind,
  MemoryOrigin,
  MemoryReport,
  MemoryValidationStatus,
  PreferenceStrength,
  PriorityItem,
  SimulationPresetId,
  SynapseQualification,
  SynapseSnapshotState,
  UndoEntry,
  WeddingDataState,
} from '../engine/types';
import { AgentIcon } from './AgentIcons';

export type ConvergenceTab = 'priorites' | 'previsions' | 'memoire' | 'simuler';
type SimSubTab = 'scenarios' | 'converger' | 'optimiser' | 'budget' | 'preferences';

const CONV_EPISTEMIC_META: Record<
  ConvergenceEpistemicKind,
  { label: string; className: string }
> = {
  calculable: {
    label: 'Calculable',
    className: 'text-[#0E7C6B] dark:text-[#61E9C8]',
  },
  hypothese: {
    label: 'Hypothèse',
    className: 'text-[#1D6FBF] dark:text-[#50BFFF]',
  },
  negociation: {
    label: 'Négociation',
    className: 'text-[#C96D07] dark:text-[#FBBF24]',
  },
  impossibilite_demontree: {
    label: 'Impossibilité démontrée',
    className: 'text-[#C92A2A] dark:text-[#FB7185]',
  },
};

interface ConvergencePanelProps {
  summary: ConvergenceSummary;
  memoryReport: MemoryReport;
  wedding: WeddingDataState;
  agents: Record<AgentId, AgentDefinition>;
  formulas?: AimeFormula[];
  automationLevel: AutomationLevel;
  autopilot?: AutopilotSnapshotState;
  synapse?: SynapseSnapshotState;
  lastUndoEntry: UndoEntry | null;
  onUndo: () => void;
  onChangeAutomationLevel: (level: AutomationLevel) => void;
  onToggleAutopilotPause?: () => void;
  onRunAutopilotCycle?: () => void;
  onUpdateSynapse?: (next: SynapseSnapshotState, message?: string) => void;
  onFocusPriority: (item: PriorityItem) => void;
  onFocusAgentGroup: (agentId: AgentId, relatedAgents: AgentId[]) => void;
  onPreviewAgents: (agentIds: AgentId[]) => void;
  onPreviewTwin?: (summary: TwinRosaceSummary | null) => void;
  onApplySimulation: (presetId: SimulationPresetId) => void;
  onApplyTwinSimulation?: (result: DigitalTwinResult) => void;
  onApplyConvergenceSolution?: (solution: ConvergenceSolution, problemTitle: string) => void;
  onUpdatePreferences?: (nextPrefs: DecisionPreference[]) => void;
  onResolveValidation: (validationId: string, decision: 'approved' | 'rejected') => void;
  onClose: () => void;
}

const EPISTEMIC_LABEL: Record<EpistemicKind, string> = {
  fact: 'Fait',
  forecast: 'Prévision',
  hypothesis: 'Hypothèse',
};

const EPISTEMIC_CLASS: Record<EpistemicKind, string> = {
  fact: 'text-[#0E7C6B] dark:text-[#61E9C8]',
  forecast: 'text-[#1D6FBF] dark:text-[#50BFFF]',
  hypothesis: 'text-[#6E45D1] dark:text-[#B5A2FF]',
};

const ORIGIN_LABEL: Record<MemoryOrigin, string> = {
  user: 'Utilisateur',
  system: 'Système',
  simulation: 'Simulation',
  gemini: 'Gemini',
};

const STATUS_LABEL: Record<MemoryValidationStatus, string> = {
  validated: 'Validée',
  pending: 'À confirmer',
  assumed: 'Supposée',
  obsolete: 'Obsolète',
};

const ISSUE_KIND_LABEL = {
  contradiction: 'Contradiction',
  missing: 'Info manquante',
  obsolete: 'Donnée obsolète',
} as const;

const SYNAPSE_QUAL_META: Record<
  SynapseQualification,
  { label: string; className: string }
> = {
  simulee: {
    label: 'Simulée',
    className: 'text-[var(--text-muted)]',
  },
  proposition_validee: {
    label: 'Proposition validée',
    className: 'text-[#1D6FBF] dark:text-[#50BFFF]',
  },
  reel_verifie: {
    label: 'Réel vérifié',
    className: 'text-[#0E7C6B] dark:text-[#61E9C8]',
  },
};

/**
 * In-flow Zone 2 panel uniting:
 * - Priorités (Convergence queue + 3-level autonomy + Undo)
 * - Prévisions (Predictive intelligence tagged Fait / Prévision / Hypothèse)
 * - Mémoire (Single Source of Truth health, protection vs Gemini assumptions)
 * - Simuler (Non-mutating Actuel vs Proposé comparator across 4 dimensions)
 */
export function ConvergencePanel({
  summary,
  memoryReport,
  wedding,
  agents,
  formulas,
  automationLevel,
  autopilot,
  synapse,
  lastUndoEntry,
  onUndo,
  onChangeAutomationLevel,
  onToggleAutopilotPause,
  onRunAutopilotCycle,
  onUpdateSynapse,
  onFocusPriority,
  onFocusAgentGroup,
  onPreviewAgents,
  onPreviewTwin,
  onApplyTwinSimulation,
  onApplyConvergenceSolution,
  onUpdatePreferences,
  onResolveValidation,
  onClose,
}: ConvergencePanelProps) {
  const [tab, setTab] = useState<ConvergenceTab>('priorites');
  const [simSubTab, setSimSubTab] = useState<SimSubTab>('converger');
  const [convergenceProblemId, setConvergenceProblemId] = useState<ConvergenceProblemId>('deficit_3040');
  const [twinScenarioId, setTwinScenarioId] = useState<DigitalTwinScenarioId>('guests_80_to_100');
  const [customGuests, setCustomGuests] = useState<number>(() => computeGuestStats(wedding).confirmed);
  const [customDelay, setCustomDelay] = useState<number>(0);
  const [customSaving, setCustomSaving] = useState<number>(3000);
  const [customDjOff, setCustomDjOff] = useState<boolean>(false);
  const [customRain, setCustomRain] = useState<boolean>(false);
  const [showCustomSandbox, setShowCustomSandbox] = useState(false);

  const [weights, setWeights] = useState<OptimizationWeights>(DEFAULT_OPTIMIZATION_WEIGHTS);
  const [budgetTargetEur, setBudgetTargetEur] = useState<number>(3000);
  const [newPrefLabel, setNewPrefLabel] = useState('');
  const [newPrefStrength, setNewPrefStrength] = useState<PreferenceStrength>('indispensable');
  const [newPrefNote, setNewPrefNote] = useState('');

  const twinInputs: DigitalTwinInputs = useMemo(() => {
    if (showCustomSandbox) {
      return {
        scenarioId: 'custom',
        targetGuestCount: customGuests,
        ceremonyDelayMinutes: customDelay,
        budgetSavingTargetEur: customSaving,
        djUnavailable: customDjOff,
        rainPlanB: customRain,
      };
    }
    return { scenarioId: twinScenarioId };
  }, [showCustomSandbox, twinScenarioId, customGuests, customDelay, customSaving, customDjOff, customRain]);

  const twinResult = useMemo(
    () => runDigitalTwinSimulation(wedding, twinInputs),
    [wedding, twinInputs]
  );

  const econBreakdown = useMemo(() => computeEconomicBreakdown(wedding), [wedding]);
  const detailedSavings = useMemo(
    () => computeDetailedSavingsPlan(wedding, budgetTargetEur),
    [wedding, budgetTargetEur]
  );
  const optResult = useMemo(
    () => optimizeMultiCriteria(wedding, weights),
    [wedding, weights]
  );
  const convergenceResult = useMemo(
    () => runAimeConvergence(wedding, convergenceProblemId, formulas),
    [wedding, convergenceProblemId, formulas]
  );
  const liveGoals = useMemo(
    () => autopilot?.goals && autopilot.goals.length > 0 ? autopilot.goals : computeAutopilotGoals(wedding),
    [autopilot?.goals, wedding]
  );
  const [showAutopilotDetails, setShowAutopilotDetails] = useState(false);
  const [synapseNotice, setSynapseNotice] = useState<string | null>(null);
  const synapseFileInputRef = useRef<HTMLInputElement | null>(null);

  const preferences = wedding.preferences ?? [];

  const handleExportSynapse = () => {
    const json = exportGenericSynapseJSON(synapse);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aime-synapse-methodes-v1.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setSynapseNotice(
      `Export anonyme effectué (${synapse?.genericMethods.length ?? 0} méthode(s), 0 donnée personnelle).`
    );
  };

  const handleImportSynapseFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUpdateSynapse) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = importGenericSynapseJSON(content, synapse);
      if (!res.ok) {
        setSynapseNotice(`Import refusé : ${res.error ?? 'fichier invalide.'}`);
        return;
      }
      onUpdateSynapse(
        res.state,
        `Synapse importé : ${res.acceptedCount} ajoutée(s), ${res.rejectedCount} écartée(s).`
      );
      setSynapseNotice(
        `Import terminé : ${res.acceptedCount} méthode(s) ajoutée(s), ${res.rejectedCount} écartée(s)/doublon(s).`
      );
    };
    reader.onerror = () => {
      setSynapseNotice('Lecture du fichier impossible.');
    };
    reader.readAsText(file);
  };

  // Drive the predictive Rosace (Impact mode) live when exploring Digital Twin or AIME CONVERGENCE
  useEffect(() => {
    if (tab === 'simuler') {
      if (simSubTab === 'converger') {
        onPreviewAgents(convergenceResult.mobilizedAgents);
        onPreviewTwin?.(convergenceResult.rosaceSummary);
      } else {
        onPreviewAgents(twinResult.affectedAgents);
        onPreviewTwin?.(twinResult.rosaceSummary);
      }
    } else {
      onPreviewTwin?.(null);
    }
  }, [tab, simSubTab, convergenceResult, twinResult, onPreviewAgents, onPreviewTwin]);

  const handleAddPreference = () => {
    const label = newPrefLabel.trim();
    if (!label || !onUpdatePreferences) return;
    const entry: DecisionPreference = {
      id: `pref-${Date.now()}`,
      domain: 'budget',
      label,
      strength: newPrefStrength,
      note: newPrefNote.trim() || 'Ajoutée par les mariés.',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onUpdatePreferences([entry, ...preferences]);
    setNewPrefLabel('');
    setNewPrefNote('');
  };

  return (
    <section
      aria-label="Centre de convergence et intelligence collective"
      className="aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            {tab === 'priorites'
              ? summary.headline
              : tab === 'previsions'
              ? `${summary.predictiveAlerts.length} signal${summary.predictiveAlerts.length > 1 ? 's' : ''} anticipé${summary.predictiveAlerts.length > 1 ? 's' : ''}`
              : tab === 'memoire'
              ? 'Mémoire collective'
              : 'Simulation avant décision'}
          </h2>
          <p className="truncate text-[11px] text-[var(--text-muted)] aime-tabular">
            {tab === 'memoire'
              ? `${memoryReport.protectedCount} validée(s) · ${memoryReport.issues.length} point(s) · MAJ ${memoryReport.lastSyncedAt}`
              : tab === 'simuler'
              ? 'Aucune donnée réelle modifiée sans confirmation'
              : `${summary.missionsCount} mission(s) · ${summary.deadlinesCount} échéance(s) · calcul local (0 € IA)`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {lastUndoEntry && (
            <button
              type="button"
              onClick={onUndo}
              title={`Annuler : ${lastUndoEntry.label}`}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Annuler</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le centre de convergence"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Segmented tabs strictly inside Zone 2 */}
      <div className="shrink-0 border-b border-[var(--border-subtle)] px-3 py-2">
        <div
          role="tablist"
          aria-label="Sections du centre intelligent"
          className="flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5"
        >
          {(
            [
              { id: 'priorites', label: 'Priorités', count: summary.decisionsCount + summary.conflictsCount },
              { id: 'previsions', label: 'Prévisions', count: summary.predictiveAlerts.length },
              { id: 'memoire', label: 'Mémoire', count: memoryReport.issues.length },
              { id: 'simuler', label: 'Jumeau', count: 0 },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-[32px] flex-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
                {item.count > 0 && (
                  <span className="ml-1 text-[10px] text-[var(--text-muted)] aime-tabular">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progressive automation selector shown on Priorités tab */}
      {tab === 'priorites' && (
        <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 py-2">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Autonomie
            </span>
            <span className="truncate text-[11px] text-[var(--text-secondary)]">
              {AUTOMATION_LEVEL_META[automationLevel].label}
            </span>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-0.5">
            {([1, 2, 3] as AutomationLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onChangeAutomationLevel(lvl)}
                className={`min-h-[30px] flex-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition whitespace-nowrap ${
                  automationLevel === lvl
                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lvl}. {AUTOMATION_LEVEL_META[lvl].short}
              </button>
            ))}
          </div>

          {/* Compact AIME AUTOPILOT supervision bar (no new dashboard) */}
          <div className="mt-2 flex items-center justify-between gap-2 text-[10.5px]">
            <button
              type="button"
              onClick={() => setShowAutopilotDetails((v) => !v)}
              className="truncate text-left font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Autopilot · {autopilot?.paused ? 'Suspendu' : 'Supervisé'} · {autopilot?.totalCycles ?? 0} cycle(s) {showAutopilotDetails ? '▾' : '▸'}
            </button>
            <div className="flex shrink-0 items-center gap-1">
              {onRunAutopilotCycle && (
                <button
                  type="button"
                  onClick={onRunAutopilotCycle}
                  disabled={Boolean(autopilot?.paused)}
                  className="min-h-[26px] rounded-md border border-[var(--border-subtle)] px-2 font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-40"
                >
                  Lancer
                </button>
              )}
              {onToggleAutopilotPause && (
                <button
                  type="button"
                  onClick={onToggleAutopilotPause}
                  className={`min-h-[26px] rounded-md border px-2 font-medium transition ${
                    autopilot?.paused
                      ? 'border-[#0E7C6B] text-[#0E7C6B] dark:border-[#61E9C8] dark:text-[#61E9C8]'
                      : 'border-[#C96D07]/50 text-[#C96D07] dark:border-[#FBBF24]/50 dark:text-[#FBBF24]'
                  }`}
                >
                  {autopilot?.paused ? 'Reprendre' : 'Suspendre'}
                </button>
              )}
            </div>
          </div>

          {showAutopilotDetails && (
            <div className="mt-2 max-h-56 space-y-2.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/35 p-2.5 text-[10.5px]">
              <div className="space-y-1">
                <p className="font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Objectifs mesurables ({liveGoals.length})
                </p>
                {liveGoals.map((goal) => (
                  <div key={goal.id} className="space-y-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-medium text-[var(--text-primary)]">{goal.label}</span>
                      <span className={`shrink-0 font-mono aime-tabular ${
                        goal.status === 'critical'
                          ? 'text-[#C92A2A] dark:text-[#FB7185]'
                          : goal.status === 'attention'
                          ? 'text-[#C96D07] dark:text-[#FBBF24]'
                          : 'text-[#0E7C6B] dark:text-[#61E9C8]'
                      }`}>
                        {goal.progressPct}%
                      </span>
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] aime-tabular">
                      {goal.metricLabel} · {goal.targetNote}
                    </p>
                  </div>
                ))}
              </div>

              {autopilot && autopilot.missions.length > 0 && (
                <div className="space-y-1 border-t border-[var(--border-subtle)] pt-2">
                  <p className="font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Missions ({autopilot.missions.length})
                  </p>
                  {autopilot.missions.slice(0, 6).map((m) => (
                    <div key={m.id} className="space-y-0.5">
                      <p className="text-[var(--text-primary)]">
                        <span className="font-semibold">{agents[m.agentId].shortName}</span> · {m.title}
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        {AUTOPILOT_AUTH_LABEL[m.authClass]} · {m.status}
                        {m.retryCount > 0 ? ` · retry ${m.retryCount}/${m.maxRetries}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {autopilot && autopilot.history.length > 0 && (
                <div className="space-y-1 border-t border-[var(--border-subtle)] pt-2">
                  <p className="font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Historique explicable ({autopilot.history.length})
                  </p>
                  {autopilot.history.slice(0, 4).map((h) => (
                    <p key={h.id} className="text-[10px] text-[var(--text-secondary)] aime-tabular">
                      {h.at} · {h.summary} ({h.totalDurationMs} ms · 0 IA)
                    </p>
                  ))}
                </div>
              )}

              <p className="border-t border-[var(--border-subtle)] pt-1.5 text-[10px] text-[var(--text-muted)]">
                Premier plan uniquement (onglet ouvert). Aucun paiement, envoi externe ou modification d’obligation signée sans autorisation explicite.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Solely scrollable body */}
      <div className="aime-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {/* === TAB 1 : PRIORITÉS === */}
        {tab === 'priorites' &&
          (summary.priorities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <ShieldCheck className="h-8 w-8 text-[#0E7C6B] dark:text-[#61E9C8]" />
              <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                Tout est sous contrôle
              </p>
              <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
                Aucune décision ni anomalie détectée. Les douze agents observent la mémoire collective en continu.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {summary.priorities.map((item) => {
                const agent = agents[item.agentId];
                const isConflict = item.kind === 'conflict';
                const isDecision = item.kind === 'decision';
                return (
                  <div key={item.id} className="space-y-2 py-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border"
                        style={{
                          borderColor: isConflict
                            ? 'var(--aime-danger)'
                            : isDecision
                            ? 'var(--aime-amber)'
                            : agent.color,
                          color: isConflict
                            ? 'var(--aime-danger)'
                            : isDecision
                            ? 'var(--aime-amber)'
                            : agent.color,
                        }}
                      >
                        <AgentIcon id={item.agentId} size={14} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {item.description}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)] aime-tabular">
                          <span>{humanName(agent.name)}</span>
                          <span aria-hidden="true"> · </span>
                          <span
                            className={
                              isConflict
                                ? 'font-medium text-[#C92A2A] dark:text-[#FB7185]'
                                : isDecision
                                ? 'font-medium text-[#C96D07] dark:text-[#FBBF24]'
                                : ''
                            }
                          >
                            {isConflict
                              ? 'Anomalie'
                              : isDecision
                              ? 'Décision'
                              : item.kind === 'deadline'
                              ? 'Échéance'
                              : 'Mission'}
                          </span>
                          {item.financialImpactEur > 0 && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{formatEur(item.financialImpactEur)}</span>
                            </>
                          )}
                          {item.deadlineLabel && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{item.deadlineLabel}</span>
                            </>
                          )}
                          <span aria-hidden="true"> · </span>
                          <span>{item.simulated ? 'Simulé' : 'Local réel'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pl-9">
                      {item.validationId && (
                        <>
                          <button
                            type="button"
                            onClick={() => onResolveValidation(item.validationId!, 'approved')}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-3 py-1 text-xs font-medium text-[var(--surface-solid)] transition hover:opacity-90 whitespace-nowrap"
                          >
                            <Check className="h-3.5 w-3.5" /> Valider
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveValidation(item.validationId!, 'rejected')}
                            className="min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] whitespace-nowrap"
                          >
                            Refuser
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => onFocusPriority(item)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
                      >
                        Voir sur la rosace <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

        {/* === TAB 2 : PRÉVISIONS (Fait / Prévision / Hypothèse) === */}
        {tab === 'previsions' && (
          <div className="space-y-3">
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              Distinction explicite entre <strong className={EPISTEMIC_CLASS.fact}>Fait</strong> (constaté),{' '}
              <strong className={EPISTEMIC_CLASS.forecast}>Prévision</strong> (calculé) et{' '}
              <strong className={EPISTEMIC_CLASS.hypothesis}>Hypothèse</strong> (à confirmer).
            </p>
            {summary.predictiveAlerts.length === 0 ? (
              <div className="py-6 text-center text-xs text-[var(--text-muted)]">
                Aucun risque futur détecté sur les données actuelles.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {summary.predictiveAlerts.map((alert) => {
                  const agent = agents[alert.agentId];
                  return (
                    <div key={alert.id} className="space-y-1.5 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium aime-tabular">
                            <span className={EPISTEMIC_CLASS[alert.epistemic]}>
                              {EPISTEMIC_LABEL[alert.epistemic]}
                            </span>
                            <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                            <span className="text-[var(--text-muted)]">{humanName(agent.name)}</span>
                            {alert.metricLabel && (
                              <>
                                <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                                <span className="font-mono text-[var(--text-secondary)]">
                                  {alert.metricLabel}
                                </span>
                              </>
                            )}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                            {alert.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {alert.detail}
                          </p>
                        </div>
                      </div>
                      <div className="pt-0.5">
                        <button
                          type="button"
                          onClick={() => onFocusAgentGroup(alert.agentId, alert.relatedAgents)}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        >
                          Ouvrir {humanName(agent.shortName)} <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* === TAB 3 : MÉMOIRE COLLECTIVE === */}
        {tab === 'memoire' && (
          <div className="space-y-4">
            <div className="border-b border-[var(--border-subtle)] pb-2.5 text-xs text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-primary)]">
                Source unique partagée par les 12 agents
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {memoryReport.protectedCount} donnée(s) validée(s) protégée(s) : une supposition de Gemini ne les remplace jamais silencieusement.
              </p>
            </div>

            {/* Compact AIME SYNAPSE section inside existing Mémoire tab (no new dashboard) */}
            <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/35 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-primary)]">
                    AIME SYNAPSE · Capitalisation locale
                  </h3>
                  <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)] aime-tabular">
                    {synapse?.experiences.length ?? 0} exp. · {synapse?.genericMethods.length ?? 0} méthode(s) générique(s) · {synapse?.totalReuses ?? 0} réutilisée(s) · {synapse?.totalRejectedReuses ?? 0} écartée(s)
                  </p>
                </div>
              </div>

              <p className="text-[10.5px] leading-relaxed text-[var(--text-secondary)]">
                Qualification :{' '}
                <span className={SYNAPSE_QUAL_META.simulee.className}>Simulée</span> (non réutilisée) ·{' '}
                <span className={SYNAPSE_QUAL_META.proposition_validee.className}>Proposition validée</span> ·{' '}
                <span className={SYNAPSE_QUAL_META.reel_verifie.className}>Réel vérifié</span>.
              </p>

              {(synapse?.experiences.length ?? 0) > 0 ? (
                <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                  {(synapse?.experiences ?? []).slice(0, 4).map((exp) => {
                    const qMeta = SYNAPSE_QUAL_META[exp.qualification];
                    return (
                      <div key={exp.id} className="space-y-0.5 py-2 text-[11px]">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {exp.solutionRetained.profileLabel}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-[var(--text-secondary)] aime-tabular">
                            {exp.reliability}/100
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)] aime-tabular">
                          <span className={qMeta.className}>{qMeta.label}</span>
                          {' · '}
                          <span>{exp.solutionsExploredCount} explorées</span>
                          {' · '}
                          <span>{exp.provenance}</span>
                          {exp.status === 'failed' ? ' · échouée' : ''}
                          {exp.reuseCount > 0 ? ` · réutilisée ${exp.reuseCount}×` : ''}
                        </p>
                        {exp.outcomeVariance && (
                          <p className="text-[10px] text-[#C96D07] dark:text-[#FBBF24]">
                            Écart observé : {exp.outcomeVariance}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="border-t border-[var(--border-subtle)] pt-2 text-[10.5px] text-[var(--text-muted)]">
                  Aucune résolution capitalisée sur ce projet. Appliquez un compromis Convergence ou une action Autopilot vérifiée pour alimenter la mémoire.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2">
                <button
                  type="button"
                  onClick={handleExportSynapse}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2.5 text-[10.5px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                >
                  <Download className="h-3 w-3" /> Exporter méthodes (anonyme)
                </button>
                {onUpdateSynapse && (
                  <>
                    <button
                      type="button"
                      onClick={() => synapseFileInputRef.current?.click()}
                      className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2.5 text-[10.5px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      <Upload className="h-3 w-3" /> Importer JSON
                    </button>
                    <input
                      ref={synapseFileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportSynapseFile}
                      className="hidden"
                      aria-label="Importer des méthodes génériques Synapse au format JSON"
                    />
                  </>
                )}
              </div>

              {synapseNotice && (
                <p className="text-[10px] font-medium text-[var(--text-secondary)]">
                  {synapseNotice}
                </p>
              )}

              <p className="text-[9.5px] text-[var(--text-muted)]">
                Apprentissage déterministe local (pas un entraînement neuronal, 0 appel Gemini). Aucune donnée privée partagée entre projets.
              </p>
            </div>

            {memoryReport.issues.length > 0 && (
              <div>
                <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Cohérence à vérifier ({memoryReport.issues.length})
                </h3>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {memoryReport.issues.map((issue) => (
                    <div key={issue.id} className="space-y-1 py-2.5">
                      <p className="text-[11px]">
                        <span
                          className={
                            issue.severity === 'critical'
                              ? 'font-semibold text-[#C92A2A] dark:text-[#FB7185]'
                              : 'font-semibold text-[#C96D07] dark:text-[#FBBF24]'
                          }
                        >
                          {ISSUE_KIND_LABEL[issue.kind]}
                        </span>
                        <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                        <span className={EPISTEMIC_CLASS[issue.epistemic]}>
                          {EPISTEMIC_LABEL[issue.epistemic]}
                        </span>
                      </p>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {issue.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{issue.detail}</p>
                      <button
                        type="button"
                        onClick={() => onFocusAgentGroup(issue.agentId, issue.relatedAgents)}
                        className="mt-0.5 inline-flex min-h-[28px] items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline"
                      >
                        Inspecter {agents[issue.agentId].shortName} <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Registre actif ({memoryReport.records.length})
              </h3>
              <div className="divide-y divide-[var(--border-subtle)]">
                {memoryReport.records.map((rec) => (
                  <div key={rec.id} className="py-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-medium text-[var(--text-primary)]">
                        {rec.label}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                        {STATUS_LABEL[rec.validationStatus]}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)] aime-tabular">
                      {rec.value}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                      Origine : {ORIGIN_LABEL[rec.origin]} · Agent : {agents[rec.ownerAgent].shortName} · MAJ : {rec.updatedAt}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 4 : JUMEAU NUMÉRIQUE INTELLIGENT === */}
        {tab === 'simuler' && (
          <div className="space-y-3">
            {/* Compact sub-navigation strictly inside Zone 2 */}
            <div className="flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5">
              {(
                [
                  { id: 'converger', label: 'Converger' },
                  { id: 'scenarios', label: 'Scénarios' },
                  { id: 'optimiser', label: 'Optimiser' },
                  { id: 'budget', label: 'Économie' },
                  { id: 'preferences', label: 'Choix' },
                ] as Array<{ id: SimSubTab; label: string }>
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSimSubTab(sub.id)}
                  className={`min-h-[30px] flex-1 rounded-md px-1 py-0.5 text-[10.5px] font-medium transition whitespace-nowrap ${
                    simSubTab === sub.id
                      ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* SUB-TAB 0 : AIME CONVERGENCE (boucle déterministe bornée 7 phases) */}
            {simSubTab === 'converger' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'deficit_3040', label: 'Déficit 3 040 €' },
                      { id: 'ceremony_delay_120', label: 'Retard +2h / 02h30' },
                      { id: 'two_vendors_unavailable', label: '2 prestataires' },
                    ] as Array<{ id: ConvergenceProblemId; label: string }>
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setConvergenceProblemId(p.id)}
                      className={`min-h-[30px] rounded-lg border px-2 text-[11px] font-medium transition whitespace-nowrap ${
                        convergenceProblemId === p.id
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-2.5 space-y-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {convergenceResult.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {convergenceResult.baselineSummary}
                  </p>
                  <p className="text-[10.5px] font-mono text-[var(--text-muted)] aime-tabular">
                    {convergenceResult.stats.combinationsExplored} explorées · {convergenceResult.stats.combinationsFeasible} réalisables · {convergenceResult.stats.combinationsEliminated} éliminées · {convergenceResult.stats.elapsedMs} ms · 0 appel Gemini
                  </p>
                </div>

                {convergenceResult.businessRuleNote && (
                  <div className="rounded-xl border border-[#50BFFF]/35 bg-[#50BFFF]/8 p-2.5 text-[11px] leading-relaxed text-[var(--text-primary)]">
                    {convergenceResult.businessRuleNote}
                  </div>
                )}

                {/* Trace of the 7-phase bounded loop */}
                <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/35 p-2.5">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Boucle déterministe bornée ({convergenceResult.stats.refinementRounds}/{convergenceResult.stats.maxRoundsCap} passes)
                  </p>
                  <div className="divide-y divide-[var(--border-subtle)]/70">
                    {convergenceResult.phases.map((ph) => (
                      <div key={ph.phase} className="flex items-baseline justify-between gap-2 py-1 text-[10.5px]">
                        <div className="min-w-0">
                          <span className="font-semibold text-[var(--text-primary)]">{ph.phase}</span>
                          <span className="ml-1.5 text-[var(--text-secondary)]">{ph.summary}</span>
                        </div>
                        <span className="shrink-0 font-mono text-[var(--text-muted)] aime-tabular">
                          {ph.durationMs} ms
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Proven impossibilities */}
                {convergenceResult.impossibilities.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-2.5 text-[11px]">
                    <p className="font-semibold text-[#C92A2A] dark:text-[#FB7185]">
                      Impossibilités démontrées ({convergenceResult.impossibilities.length})
                    </p>
                    {convergenceResult.impossibilities.map((imp) => (
                      <div key={imp.id} className="space-y-0.5">
                        <p className="font-medium text-[var(--text-primary)]">{imp.statement}</p>
                        <p className="text-[10.5px] text-[var(--text-secondary)]">{imp.proof}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Ranked feasible compromises */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Compromis réalisables ({convergenceResult.solutions.length})
                  </p>
                  {convergenceResult.solutions.map((sol) => {
                    const meta = CONV_EPISTEMIC_META[sol.epistemic];
                    return (
                      <div
                        key={sol.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3 space-y-1.5"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {sol.profileLabel}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-semibold aime-tabular">
                            {sol.score}/100
                          </span>
                        </div>
                        <p className="text-[11px] font-medium aime-tabular text-[var(--text-secondary)]">
                          {sol.title}{' '}
                          <span className={`ml-1 font-semibold ${meta.className}`}>
                            · {meta.label}
                          </span>
                        </p>
                        <div className="space-y-1 pt-0.5 text-[10.5px]">
                          {sol.levers.map((lev, i) => {
                            const lm = CONV_EPISTEMIC_META[lev.epistemic];
                            return (
                              <p key={i} className="text-[var(--text-secondary)]">
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {agents[lev.agentId].shortName}
                                </span>{' '}
                                : {lev.label}{' '}
                                <span className={`font-medium ${lm.className}`}>({lm.label})</span>
                              </p>
                            );
                          })}
                        </div>
                        {sol.residualRisks.length > 0 && (
                          <div className="space-y-0.5 pt-0.5 text-[10.5px] text-[var(--text-muted)]">
                            {sol.residualRisks.map((r, i) => (
                              <p key={i}>! {r}</p>
                            ))}
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={!onApplyConvergenceSolution}
                          onClick={() => onApplyConvergenceSolution?.(sol, convergenceResult.title)}
                          className="mt-1 min-h-[32px] w-full rounded-lg border border-[var(--border-subtle)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-40"
                        >
                          Appliquer ce compromis (annulable)
                        </button>
                      </div>
                    );
                  })}
                </div>

                {convergenceResult.eliminationReasons.length > 0 && (
                  <div className="space-y-0.5 text-[10.5px] text-[var(--text-muted)]">
                    <p className="font-semibold text-[var(--text-secondary)]">
                      Motifs principaux d’élimination
                    </p>
                    {convergenceResult.eliminationReasons.map((er, i) => (
                      <p key={i} className="aime-tabular">
                        • {er.reason} ({er.count})
                      </p>
                    ))}
                  </div>
                )}

                <p className="text-[10.5px] leading-relaxed text-[var(--text-muted)]">
                  {convergenceResult.honestyNote}
                </p>
              </div>
            )}

            {/* SUB-TAB 1 : SCÉNARIOS & COPIE ISOLÉE */}
            {simSubTab === 'scenarios' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {DIGITAL_TWIN_SCENARIOS.map((sc) => {
                    const active = !showCustomSandbox && twinScenarioId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setShowCustomSandbox(false);
                          setTwinScenarioId(sc.id);
                        }}
                        className={`min-h-[30px] rounded-lg border px-2 text-[11px] font-medium transition whitespace-nowrap ${
                          active
                            ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {sc.shortLabel}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomGuests(computeGuestStats(wedding).confirmed);
                      setShowCustomSandbox((v) => !v);
                    }}
                    className={`min-h-[30px] rounded-lg border px-2 text-[11px] font-medium transition whitespace-nowrap ${
                      showCustomSandbox
                        ? 'border-[#B5A2FF] bg-[#B5A2FF]/20 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    Combiner…
                  </button>
                </div>

                {showCustomSandbox && (
                  <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/45 p-2.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span>Invités confirmés</span>
                      <span className="font-mono font-semibold aime-tabular">{customGuests}</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={140}
                      step={5}
                      value={customGuests}
                      onChange={(e) => setCustomGuests(Number(e.target.value))}
                      className="w-full accent-[#61E9C8]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span>Retard cérémonie</span>
                      <span className="font-mono font-semibold aime-tabular">+{customDelay} min</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={180}
                      step={15}
                      value={customDelay}
                      onChange={(e) => setCustomDelay(Number(e.target.value))}
                      className="w-full accent-[#50BFFF]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span>Objectif économie</span>
                      <span className="font-mono font-semibold aime-tabular">{formatEur(customSaving)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={6000}
                      step={500}
                      value={customSaving}
                      onChange={(e) => setCustomSaving(Number(e.target.value))}
                      className="w-full accent-[#B5A2FF]"
                    />
                    <div className="flex items-center gap-3 pt-1">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={customDjOff}
                          onChange={(e) => setCustomDjOff(e.target.checked)}
                        />
                        DJ indispo.
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={customRain}
                          onChange={(e) => setCustomRain(e.target.checked)}
                        />
                        Plan B pluie
                      </label>
                    </div>
                  </div>
                )}

                <div className="border-t border-[var(--border-subtle)] pt-2.5">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{twinResult.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{twinResult.summary}</p>
                  <p className="mt-1 text-[10.5px] text-[var(--text-muted)]">
                    Copie isolée · {twinResult.affectedAgents.length} agents · {twinResult.mobilizedCapabilities.length} capacité(s) · 0 € IA
                  </p>
                </div>

                {/* Comparison table: Actuel vs Jumeau */}
                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {twinResult.dimensions.map((dim) => (
                    <div key={dim.dimension} className="py-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">{dim.dimension}</span>
                        <span
                          className={`font-mono text-[11px] font-medium aime-tabular ${
                            dim.severity === 'critical'
                              ? 'text-[#C92A2A] dark:text-[#FB7185]'
                              : dim.severity === 'attention'
                              ? 'text-[#C96D07] dark:text-[#FBBF24]'
                              : 'text-[#0E7C6B] dark:text-[#61E9C8]'
                          }`}
                        >
                          {dim.deltaLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] aime-tabular">
                        <span>{dim.currentValue}</span>
                        <span className="mx-1.5 text-[var(--text-muted)]">→</span>
                        <span className="font-semibold text-[var(--text-primary)]">{dim.proposedValue}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{dim.note}</p>
                    </div>
                  ))}
                </div>

                {/* Positive / Negative / Incompatible / Missing / Decisions */}
                {twinResult.incompatibleConstraints.length > 0 && (
                  <div className="rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-2.5 space-y-1 text-[11px]">
                    <p className="font-semibold text-[#C92A2A] dark:text-[#FB7185]">Contraintes incompatibles</p>
                    {twinResult.incompatibleConstraints.map((c, i) => (
                      <p key={i} className="text-[var(--text-primary)]">{c}</p>
                    ))}
                  </div>
                )}

                {twinResult.missingInfo.length > 0 && (
                  <div className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/8 p-2.5 space-y-1 text-[11px]">
                    <p className="font-semibold text-[#C96D07] dark:text-[#FBBF24]">Informations manquantes</p>
                    {twinResult.missingInfo.map((m, i) => (
                      <p key={i} className="text-[var(--text-secondary)]">{m}</p>
                    ))}
                  </div>
                )}

                {twinResult.positiveImpacts.length > 0 && (
                  <div className="space-y-0.5 text-[11px]">
                    <p className="font-semibold text-[#0E7C6B] dark:text-[#61E9C8]">Conséquences positives</p>
                    {twinResult.positiveImpacts.map((p, i) => (
                      <p key={i} className="text-[var(--text-secondary)]">+ {p}</p>
                    ))}
                  </div>
                )}

                {twinResult.negativeImpacts.length > 0 && (
                  <div className="space-y-0.5 text-[11px]">
                    <p className="font-semibold text-[#C92A2A] dark:text-[#FB7185]">Points de vigilance</p>
                    {twinResult.negativeImpacts.map((n, i) => (
                      <p key={i} className="text-[var(--text-secondary)]">− {n}</p>
                    ))}
                  </div>
                )}

                {twinResult.requiredDecisions.length > 0 && (
                  <div className="space-y-0.5 text-[11px]">
                    <p className="font-semibold text-[var(--text-primary)]">Décisions humaines requises</p>
                    {twinResult.requiredDecisions.map((d, i) => (
                      <p key={i} className="text-[var(--text-muted)]">• {d}</p>
                    ))}
                  </div>
                )}

                {twinResult.preservedPreferences.length > 0 && (
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    {twinResult.preservedPreferences.join(' · ')}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!twinResult.applicable || !onApplyTwinSimulation}
                    onClick={() => onApplyTwinSimulation?.(twinResult)}
                    className="min-h-[38px] flex-1 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-40"
                  >
                    {twinResult.applyLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomSandbox(false);
                      onPreviewTwin?.(null);
                      onPreviewAgents([]);
                      setTab('priorites');
                    }}
                    className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}

            {/* SUB-TAB 2 : OPTIMISATION MULTICRITÈRE */}
            {simSubTab === 'optimiser' && (
              <div className="space-y-3">
                <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 p-2.5 text-[11px]">
                  {(
                    [
                      ['budget', 'Budget'],
                      ['comfort', 'Confort invités'],
                      ['quality', 'Qualité prestations'],
                      ['schedule', 'Respect horaires'],
                      ['logistics', 'Simplicité logistique'],
                      ['preferences', 'Préférences personnelles'],
                    ] as Array<[keyof OptimizationWeights, string]>
                  ).map(([key, label]) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="w-32 shrink-0 text-[var(--text-secondary)]">{label}</span>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={weights[key]}
                        onChange={(e) =>
                          setWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                        }
                        className="min-w-0 flex-1 accent-[#50BFFF]"
                      />
                      <span className="w-4 text-right font-mono font-semibold aime-tabular">
                        {weights[key]}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  {optResult.cards.map((card) => (
                    <div
                      key={card.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3 space-y-1.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {card.label}{' '}
                          <span
                            className={`ml-1 font-normal ${
                              card.feasible
                                ? 'text-[#0E7C6B] dark:text-[#61E9C8]'
                                : 'text-[#C92A2A] dark:text-[#FB7185]'
                            }`}
                          >
                            {card.feasible ? '· Réalisable' : '· Contrainte dépassée'}
                          </span>
                        </span>
                        <span className="font-mono text-xs font-semibold aime-tabular">
                          {card.score}/100
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)]">{card.subtitle}</p>
                      <p className="text-[11px] font-medium aime-tabular text-[var(--text-secondary)]">
                        Engagé {formatEur(card.projectedCommitted)} · Disponible {formatEur(card.projectedAvailable)}
                      </p>
                      <div className="space-y-0.5 text-[10.5px] text-[var(--text-secondary)]">
                        {card.pros.map((p, i) => (
                          <p key={i}>+ {p}</p>
                        ))}
                        {card.cons.map((c, i) => (
                          <p key={i} className="text-[#C96D07] dark:text-[#FBBF24]">− {c}</p>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (card.appliedInputs.scenarioId === 'budget_cut_3000') {
                            setShowCustomSandbox(false);
                            setTwinScenarioId('budget_cut_3000');
                          } else if (card.appliedInputs.rainPlanB) {
                            setShowCustomSandbox(true);
                            setCustomGuests(card.appliedInputs.targetGuestCount ?? computeGuestStats(wedding).confirmed);
                            setCustomRain(true);
                            setCustomDelay(0);
                            setCustomSaving(0);
                            setCustomDjOff(false);
                          } else {
                            setShowCustomSandbox(false);
                            setTwinScenarioId('guests_80_to_100');
                          }
                          setSimSubTab('scenarios');
                        }}
                        className="mt-1 min-h-[30px] rounded-lg border border-[var(--border-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                      >
                        Explorer sur la rosace
                      </button>
                    </div>
                  ))}
                </div>

                <p className="text-[10.5px] leading-relaxed text-[var(--text-muted)]">
                  {optResult.honestyNote}
                </p>
              </div>
            )}

            {/* SUB-TAB 3 : INTELLIGENCE ÉCONOMIQUE */}
            {simSubTab === 'budget' && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 p-2.5 text-[11px] aime-tabular">
                  <div>
                    <p className="text-[var(--text-muted)]">Prévu</p>
                    <p className="font-semibold text-[var(--text-primary)]">{formatEur(econBreakdown.planned)}</p>
                  </div>
                  <div>
                    <p className="text-[var(--text-muted)]">Engagé</p>
                    <p className="font-semibold text-[var(--text-primary)]">{formatEur(econBreakdown.committed)}</p>
                  </div>
                  <div>
                    <p className="text-[var(--text-muted)]">Payé</p>
                    <p className="font-semibold text-[var(--text-primary)]">{formatEur(econBreakdown.paid)}</p>
                  </div>
                  <div>
                    <p className="text-[var(--text-muted)]">Disponible</p>
                    <p className={`font-semibold ${econBreakdown.overBudget ? 'text-[#C92A2A] dark:text-[#FB7185]' : 'text-[#0E7C6B] dark:text-[#61E9C8]'}`}>
                      {formatEur(econBreakdown.available)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--text-muted)]">Prévisionnel</p>
                    <p className={`font-semibold ${econBreakdown.forecastOverBudget ? 'text-[#C96D07] dark:text-[#FBBF24]' : 'text-[var(--text-primary)]'}`}>
                      {formatEur(econBreakdown.forecast)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--text-muted)]">Incompress.</p>
                    <p className="font-semibold text-[var(--text-primary)]">{formatEur(econBreakdown.nonCompressibleTotal)}</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">Objectif d’économie</span>
                    <span className="font-mono font-semibold aime-tabular">{formatEur(budgetTargetEur)}</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={6000}
                    step={500}
                    value={budgetTargetEur}
                    onChange={(e) => setBudgetTargetEur(Number(e.target.value))}
                    className="w-full accent-[#61E9C8]"
                  />
                  <div className="flex items-center justify-between text-[11px] aime-tabular">
                    <span className="text-[#0E7C6B] dark:text-[#61E9C8]">
                      Calculables : {formatEur(detailedSavings.calculableTotal)}
                    </span>
                    <span className="text-[#C96D07] dark:text-[#FBBF24]">
                      Hypothétiques : {formatEur(detailedSavings.hypotheticalTotal)}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {detailedSavings.suggestions.map((s) => (
                    <div key={s.id} className="py-2 text-[11px]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">{s.category}</span>
                        <span className={`font-mono font-semibold aime-tabular ${s.kind === 'calculable' ? 'text-[#0E7C6B] dark:text-[#61E9C8]' : 'text-[#C96D07] dark:text-[#FBBF24]'}`}>
                          −{formatEur(s.saving)} ({s.kind === 'calculable' ? 'calculable' : 'à négocier'})
                        </span>
                      </div>
                      <p className="mt-0.5 text-[var(--text-muted)]">{s.detail}</p>
                    </div>
                  ))}
                  {detailedSavings.suggestions.length === 0 && (
                    <p className="py-2 text-[11px] text-[var(--text-muted)]">
                      Aucune piste d’économie sans toucher aux engagements protégés.
                    </p>
                  )}
                </div>

                {detailedSavings.incompressibleLines.length > 0 && (
                  <div className="space-y-1 text-[10.5px] text-[var(--text-muted)]">
                    <p className="font-semibold text-[var(--text-secondary)]">Engagements protégés</p>
                    {detailedSavings.incompressibleLines.map((l, i) => (
                      <p key={i}>
                        • {l.category} ({formatEur(l.lockedAmount)}) — {l.reason}
                      </p>
                    ))}
                  </div>
                )}

                <p className="text-[10.5px] text-[var(--text-muted)]">{detailedSavings.honestyNote}</p>
              </div>
            )}

            {/* SUB-TAB 4 : MÉMOIRE DES DÉCISIONS / PRÉFÉRENCES */}
            {simSubTab === 'preferences' && (
              <div className="space-y-3">
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Ces choix sont enregistrés dans ce projet et respectés automatiquement par le jumeau numérique et le moteur d’économies.
                </p>

                <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 p-2.5">
                  <input
                    type="text"
                    value={newPrefLabel}
                    onChange={(e) => setNewPrefLabel(e.target.value)}
                    placeholder="Ex. : Feu d’artifice, Photographe, Menu végé…"
                    className="min-h-[34px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2.5 text-xs"
                  />
                  <div className="flex items-center gap-1.5">
                    <select
                      value={newPrefStrength}
                      onChange={(e) => setNewPrefStrength(e.target.value as PreferenceStrength)}
                      className="min-h-[34px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2 text-xs"
                    >
                      <option value="indispensable">Indispensable</option>
                      <option value="souhaitable">Souhaitable</option>
                      <option value="flexible">Flexible</option>
                      <option value="exclu">Exclu</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddPreference}
                      disabled={!newPrefLabel.trim() || !onUpdatePreferences}
                      className="min-h-[34px] rounded-lg bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] disabled:opacity-40"
                    >
                      Mémoriser
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
                  {preferences.length === 0 ? (
                    <p className="py-3 text-xs text-[var(--text-muted)]">
                      Aucune préférence mémorisée sur ce projet.
                    </p>
                  ) : (
                    preferences.map((pref) => (
                      <div key={pref.id} className="space-y-1 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {pref.label}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePreferences?.(preferences.filter((p) => p.id !== pref.id))
                            }
                            className="text-[10.5px] text-[var(--text-muted)] hover:text-[#C92A2A]"
                          >
                            Supprimer
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          {(['indispensable', 'souhaitable', 'flexible', 'exclu'] as PreferenceStrength[]).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  onUpdatePreferences?.(
                                    preferences.map((p) =>
                                      p.id === pref.id ? { ...p, strength: st } : p
                                    )
                                  )
                                }
                                className={`min-h-[26px] flex-1 rounded-md border px-1 text-[10px] font-medium transition ${
                                  pref.strength === st
                                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]'
                                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                }`}
                              >
                                {st}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
