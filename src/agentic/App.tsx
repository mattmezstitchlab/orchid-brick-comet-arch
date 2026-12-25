import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createInitialSnapshot, SCENARIOS } from './data/demoWedding';
import {
  appendEvent,
  buildScenarioSteps,
  createPulse,
  recomputeAgentMetrics,
} from './engine/orchestrator';
import { evaluateConvergence, runProactiveCycle } from './engine/proactiveEngine';
import {
  applyMemoryOverride,
  buildCollectiveMemoryReport,
  traceImpacts,
} from './engine/collectiveMemory';
import {
  DigitalTwinResult,
  TwinRosaceSummary,
  applySimulationPreset,
  cloneWeddingState,
} from './engine/consequenceSimulator';
import { ConvergenceSolution } from './engine/convergenceEngine';
import {
  createBrowserForegroundScheduler,
  createInitialAutopilotState,
  runAutopilotCycle,
} from './engine/autopilotEngine';
import { capitalizeExperience } from './engine/synapseEngine';
import { AimeFormula, executeFormula } from './engine/formulaEngine';
import { createInitialFormulas } from './data/initialFormulas';
import {
  GenesisBriefInput,
  GenesisScenarioId,
  buildProjectFromGenesis,
} from './engine/genesisEngine';
import {
  DEMO_PROJECT_ID,
  WeddingProjectRecord,
  createDemoProject,
} from './engine/projectFactory';
import {
  AIIntentResult,
  AgentId,
  AutomationLevel,
  ConvergenceSummary,
  DecisionPreference,
  DependencyDomain,
  EngineSnapshot,
  LiveIncidentId,
  LiveSimulationState,
  MemoryReport,
  PermissionMode,
  PilotVerificationReport,
  PriorityItem,
  RosaceMode,
  ScenarioId,
  SimulationPresetId,
  SynapseSnapshotState,
  TimelineEvent,
  UndoEntry,
} from './engine/types';
import {
  createInitialLiveState,
  proposeIncidentReorganization,
  recomputeScheduleWithConstraints,
  runPilotDayVerification,
} from './engine/temporalEngine';
import { RosaceCanvas, RosaceLayoutMode } from './components/RosaceCanvas';
import { AgentTab, ContextPanel } from './components/ContextPanel';
import { ConvergencePanel } from './components/ConvergencePanel';
import { TemporalPanel } from './components/TemporalPanel';
import { ExperiencePanel } from './components/ExperiencePanel';
import { CapsuleBar, CapsulePanel, CapsuleSheet } from './components/UniversalCapsule';
import { LinearView } from './components/LinearView';

const STORAGE_KEY = 'aime-wedding-state-v1';
const FORMULAS_KEY = 'aime-wedding-formulas-v1';
const THEME_KEY = 'aime-wedding-theme-v1';
const PROJECTS_KEY = 'aime-wedding-projects-v1';
const ACTIVE_PROJECT_KEY = 'aime-wedding-active-project-v1';

function loadInitialFormulas(): AimeFormula[] {
  try {
    const raw = localStorage.getItem(FORMULAS_KEY);
    if (!raw) return createInitialFormulas();
    const parsed = JSON.parse(raw) as AimeFormula[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialFormulas();
  } catch {
    return createInitialFormulas();
  }
}

function loadInitialSnapshot(): EngineSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return recomputeAgentMetrics(createInitialSnapshot());
    const parsed = JSON.parse(raw) as EngineSnapshot;
    if (!parsed?.agents || !parsed?.wedding) return recomputeAgentMetrics(createInitialSnapshot());
    return recomputeAgentMetrics({ ...parsed, pulses: [], activePhase: null, activeScenario: null });
  } catch {
    return recomputeAgentMetrics(createInitialSnapshot());
  }
}

function loadInitialProjects(): WeddingProjectRecord[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeddingProjectRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasDemo = parsed.some((p) => p.id === DEMO_PROJECT_ID);
        return hasDemo ? parsed : [createDemoProject(), ...parsed];
      }
    }
  } catch {
    // ignore storage errors
  }
  const migratedDemo = createDemoProject();
  migratedDemo.snapshot = loadInitialSnapshot();
  migratedDemo.formulas = loadInitialFormulas();
  return [migratedDemo];
}

function loadInitialActiveProjectId(projects: WeddingProjectRecord[]): string {
  try {
    const saved = localStorage.getItem(ACTIVE_PROJECT_KEY);
    if (saved && projects.some((p) => p.id === saved)) return saved;
  } catch {
    // ignore
  }
  return projects[0]?.id ?? DEMO_PROJECT_ID;
}

export default function App() {
  const initialProjects = useMemo(() => loadInitialProjects(), []);
  const initialActiveId = useMemo(
    () => loadInitialActiveProjectId(initialProjects),
    [initialProjects]
  );
  const initialActiveProject =
    initialProjects.find((p) => p.id === initialActiveId) ?? initialProjects[0];

  const [projects, setProjects] = useState<WeddingProjectRecord[]>(initialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(initialActiveProject.id);

  const [snapshot, setSnapshot] = useState<EngineSnapshot>(() => {
    const base = recomputeAgentMetrics({
      ...initialActiveProject.snapshot,
      pulses: [],
      activePhase: null,
      activeScenario: null,
    });
    const { snapshot: synced } = runProactiveCycle({
      ...base,
      automationLevel: base.automationLevel ?? 2,
      localRuleRuns: base.localRuleRuns ?? 0,
    });
    return recomputeAgentMetrics(synced);
  });
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId | null>(null);
  const [showConvergence, setShowConvergence] = useState(false);
  const [agentTab, setAgentTab] = useState<AgentTab>('apercu');
  const [activeSheet, setActiveSheet] = useState<CapsuleSheet>(null);
  const [isExpandedDetail, setIsExpandedDetail] = useState(false);
  const [highlightedAgentIds, setHighlightedAgentIds] = useState<AgentId[]>([]);
  const [formulas, setFormulas] = useState<AimeFormula[]>(() => initialActiveProject.formulas);
  const [addMode, setAddMode] = useState<'item' | 'formulas' | 'projects'>('projects');
  const [selectedCompositionAgents, setSelectedCompositionAgents] = useState<AgentId[]>([]);
  const [linearMode, setLinearMode] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) || localStorage.getItem('aime-engine-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore storage errors
    }
    return false;
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [isRunningScenario, setIsRunningScenario] = useState(false);
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [showTemporal, setShowTemporal] = useState(false);
  const [showExperiences, setShowExperiences] = useState(false);
  const [selectedInstrumentElement, setSelectedInstrumentElement] = useState<string | null>(null);
  const [rosaceModeOverride, setRosaceModeOverride] = useState<RosaceMode | null>(null);
  const [twinSummary, setTwinSummary] = useState<TwinRosaceSummary | null>(null);
  const [liveState, setLiveState] = useState<LiveSimulationState>(createInitialLiveState);
  const [verificationReport, setVerificationReport] = useState<PilotVerificationReport | null>(null);

  const timersRef = useRef<number[]>([]);

  // Apply dual theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.aimeTheme = isDark ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      localStorage.setItem('aime-engine-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    const sync = () => {
      const saved = localStorage.getItem("aime-engine-theme") || localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") setIsDark(saved === "dark");
    };
    window.addEventListener("aime-theme", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("aime-theme", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Apply manual reduced motion toggle
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  // Persist active project strictly isolated inside the multi-project registry
  useEffect(() => {
    const cleanSnapshot: EngineSnapshot = {
      ...snapshot,
      pulses: [],
      activePhase: null,
      activeScenario: null,
    };
    const updatedDate = new Date().toISOString().slice(0, 10);
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === activeProjectId
          ? { ...p, snapshot: cleanSnapshot, formulas, updatedAt: updatedDate }
          : p
      );
      try {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
        localStorage.setItem(ACTIVE_PROJECT_KEY, activeProjectId);
      } catch {
        // ignore quota issues
      }
      return next;
    });
  }, [snapshot, formulas, activeProjectId]);

  const handlePreviewGenesis = useCallback((summary: TwinRosaceSummary | null) => {
    setTwinSummary(summary);
    setRosaceModeOverride(summary ? 'impact' : null);
    if (summary) setHighlightedAgentIds(summary.affectedAgents);
  }, []);

  const handleCreateProject = (
    input: GenesisBriefInput,
    scenarioId: GenesisScenarioId = 'equilibre',
    acceptedPreferences?: DecisionPreference[]
  ) => {
    clearTimers();
    const createdRaw = buildProjectFromGenesis(input, scenarioId, acceptedPreferences);
    const genesisSynapse = capitalizeExperience(createdRaw.snapshot.synapse, {
      projectId: createdRaw.id,
      wedding: createdRaw.snapshot.wedding,
      problemType: 'genesis_composition',
      initialSituation: input.rawIntent?.trim() || `Composition initiale (${scenarioId})`,
      constraintsApplicable: ['Aucune donnée absente inventée', 'Isolation stricte du projet'],
      mobilizedAgents: ['planning', 'budget', 'invites', 'securite'],
      capabilitiesUsed: ['genesis_composition', 'synapse_cumulative'],
      formulasUsed: createdRaw.formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 6),
      solutionsExploredCount: 3,
      solutionRetained: {
        profileLabel: `Scénario ${scenarioId}`,
        leversSummary: [createdRaw.name],
        epistemic: 'hypothese',
      },
      humanValidation: 'approved',
      expectedOutcome: 'Structure initiale créée selon intention humaine validée.',
      reuseConditions: ['Même tranche d’invités', 'Validation humaine explicite'],
      qualification: 'proposition_validee',
      provenance: 'genesis',
    });
    const created: WeddingProjectRecord = {
      ...createdRaw,
      snapshot: { ...createdRaw.snapshot, synapse: genesisSynapse },
    };
    setProjects((prev) => {
      const next = [created, ...prev];
      try {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
        localStorage.setItem(ACTIVE_PROJECT_KEY, created.id);
      } catch {
        // ignore
      }
      return next;
    });
    setActiveProjectId(created.id);
    setSnapshot(created.snapshot);
    setFormulas(created.formulas);
    setUndoStack([]);
    setLiveState(createInitialLiveState());
    setVerificationReport(null);
    setSelectedAgentId(null);
    setSelectedInstrumentElement(null);
    setShowConvergence(false);
    setShowTemporal(false);
    setShowExperiences(false);
    setRosaceModeOverride(null);
    setTwinSummary(null);
    setHighlightedAgentIds([]);
    setActiveSheet(null);
    setStatusBanner(`« ${created.name} » initialisé (12 agents prêts).`);
    const t = window.setTimeout(() => setStatusBanner(null), 3200);
    timersRef.current.push(t);
  };

  const handleSwitchProject = (id: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    clearTimers();
    setActiveProjectId(target.id);
    setSnapshot(
      recomputeAgentMetrics({
        ...target.snapshot,
        pulses: [],
        activePhase: null,
        activeScenario: null,
      })
    );
    setFormulas(target.formulas);
    setUndoStack([]);
    setLiveState(createInitialLiveState());
    setVerificationReport(null);
    setSelectedAgentId(null);
    setSelectedInstrumentElement(null);
    setShowConvergence(false);
    setShowTemporal(false);
    setShowExperiences(false);
    setRosaceModeOverride(null);
    setTwinSummary(null);
    setHighlightedAgentIds([]);
    setActiveSheet(null);
    setStatusBanner(`Projet ouvert : ${target.name}`);
    const t = window.setTimeout(() => setStatusBanner(null), 2600);
    timersRef.current.push(t);
  };

  const handleRenameProject = (id: string, nextName: string) => {
    setProjects((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, name: nextName } : p));
      try {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleDeleteProject = (id: string) => {
    if (id === DEMO_PROJECT_ID) return;
    const remaining = projects.filter((p) => p.id !== id);
    const fallback = remaining[0] ?? createDemoProject();
    setProjects(remaining.length > 0 ? remaining : [fallback]);
    try {
      localStorage.setItem(
        PROJECTS_KEY,
        JSON.stringify(remaining.length > 0 ? remaining : [fallback])
      );
    } catch {
      // ignore
    }
    if (activeProjectId === id) {
      handleSwitchProject(fallback.id);
    }
  };

  // Track mobile virtual keyboard via visualViewport so the rosace compacts cleanly
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleViewport = () => {
      const diff = window.innerHeight - vv.height;
      setKeyboardOpen(diff > 140);
    };
    vv.addEventListener('resize', handleViewport);
    return () => vv.removeEventListener('resize', handleViewport);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Single pure read-only convergence summary derived synchronously from live state (0 € IA cost)
  const convergence: ConvergenceSummary = useMemo(
    () => evaluateConvergence(snapshot),
    [snapshot]
  );

  // Live Collective Memory projection over the single source of truth (WeddingDataState)
  const memoryReport: MemoryReport = useMemo(
    () => buildCollectiveMemoryReport(snapshot),
    [snapshot]
  );

  // Live constraint-aware schedule view derived from Collective Memory + Jour J clock state
  const temporalEvents = useMemo(
    () => recomputeScheduleWithConstraints(snapshot.wedding, liveState),
    [snapshot.wedding, liveState]
  );

  // Jour J Live simulation playback tick loop (explicitly simulated)
  useEffect(() => {
    if (!liveState.running) return;
    const stepMinutes =
      liveState.speed === 1 ? 1 : liveState.speed === 15 ? 5 : liveState.speed === 60 ? 15 : 30;
    const intervalId = window.setInterval(() => {
      setLiveState((prev) => {
        if (!prev.running) return prev;
        const nextMin = prev.currentMinutes + stepMinutes;
        if (nextMin >= 1530) {
          return { ...prev, currentMinutes: 1530, running: false };
        }
        return { ...prev, currentMinutes: nextMin };
      });
    }, 650);
    return () => window.clearInterval(intervalId);
  }, [liveState.running, liveState.speed]);

  // Helper applying a state mutation followed immediately by proactive rule evaluation
  // Optional undoMeta pushes the pre-change state to the bounded Undo stack
  // Optional sourceDomain emits curved neural pulses along the real dependency graph
  const commitProactiveUpdate = useCallback(
    (
      updater: (prev: EngineSnapshot) => EngineSnapshot,
      options?: { undoLabel?: string; sourceDomain?: DependencyDomain }
    ) => {
      setSnapshot((prev) => {
        if (options?.undoLabel) {
          const d = new Date();
          const entry: UndoEntry = {
            id: `undo-${Date.now().toString(36)}`,
            label: options.undoLabel,
            timestamp: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
            previousWedding: prev.wedding,
            previousValidations: prev.validations,
          };
          setUndoStack((stack) => [entry, ...stack.slice(0, 19)]);
        }

        const mutated = updater(prev);
        const { snapshot: evaluated, newConvergingPulses } = runProactiveCycle(mutated);
        const apOut = runAutopilotCycle(evaluated, {
          triggerLabel: options?.undoLabel ?? 'Événement mémoire collective',
          formulas,
        });
        let next = recomputeAgentMetrics(apOut.snapshot);

        const pulsesToEmit = [...newConvergingPulses];
        if (options?.sourceDomain) {
          const trace = traceImpacts(options.sourceDomain, formulas, 1);
          for (const node of trace.direct) {
            if (node.agentId !== trace.sourceAgent) {
              pulsesToEmit.push({
                from: trace.sourceAgent,
                to: node.agentId,
                label: node.reason,
              });
            }
          }
          next = { ...next, lastImpactedAgents: trace.affectedAgents };
        }

        if (pulsesToEmit.length > 0) {
          const created = pulsesToEmit.slice(0, 6).map((p) =>
            createPulse(p.from, p.to, next.agents[p.from].color, p.label)
          );
          next = { ...next, pulses: [...next.pulses.slice(-3), ...created] };
          const clearT = window.setTimeout(() => {
            setSnapshot((curr) => ({ ...curr, pulses: [] }));
          }, 1900);
          timersRef.current.push(clearT);
        }
        return next;
      });
    },
    [formulas]
  );

  const handleUndoLastChange = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const [latest, ...rest] = stack;
      setSnapshot((prev) =>
        recomputeAgentMetrics(
          appendEvent(
            {
              ...prev,
              wedding: latest.previousWedding,
              validations: latest.previousValidations,
              pulses: [],
            },
            {
              idempotencyKey: `undo-${latest.id}`,
              source: 'user',
              targets: latest.sourceAgent ? [latest.sourceAgent] : ['securite'],
              phase: 'SYNCHRONISER',
              message: `Modification annulée : « ${latest.label} ».`,
              simulated: false,
            }
          )
        )
      );
      setStatusBanner(`Annulé : ${latest.label}`);
      const t = window.setTimeout(() => setStatusBanner(null), 2600);
      timersRef.current.push(t);
      return rest;
    });
  }, []);

  // Emit temporary neural pulses between mobilized agents (AI intents)
  const handleHighlightAgents = useCallback((ids: AgentId[]) => {
    setHighlightedAgentIds(ids);
    if (ids.length >= 2) {
      setSnapshot((prev) => {
        const nextPulses = [];
        for (let i = 0; i < ids.length - 1; i++) {
          const from = ids[i];
          const to = ids[i + 1];
          nextPulses.push(createPulse(from, to, prev.agents[from].color, 'Intention AI'));
        }
        return { ...prev, pulses: [...prev.pulses, ...nextPulses] };
      });
      const t = window.setTimeout(() => {
        setSnapshot((prev) => ({ ...prev, pulses: [] }));
      }, 2400);
      timersRef.current.push(t);
    }
  }, []);

  const handleRunScenario = useCallback((scenarioId: ScenarioId) => {
    clearTimers();
    const def = SCENARIOS.find((s) => s.id === scenarioId);
    if (!def) return;

    setActiveSheet(null);
    setIsExpandedDetail(false);
    setHighlightedAgentIds(def.chain);
    setIsRunningScenario(true);
    setStatusBanner(`Scénario ${def.code} · ${def.title} (simulé)`);
    const steps = buildScenarioSteps(scenarioId);

    steps.forEach((step, idx) => {
      const timerId = window.setTimeout(() => {
        setSnapshot((prev) => {
          let next = step.apply(prev);
          if (step.pulse) {
            const color = next.agents[step.pulse.from].color;
            const pulse = createPulse(step.pulse.from, step.pulse.to, color, step.pulse.label);
            next = { ...next, pulses: [...next.pulses.slice(-5), pulse] };
          }
          return next;
        });
        setSelectedAgentId(step.focusAgent);
        setAgentTab(idx === steps.length - 1 ? 'actions' : 'apercu');
        setStatusBanner(`${step.phase} · ${def.title}`);

        if (idx === steps.length - 1) {
          const doneTimer = window.setTimeout(() => {
            setSnapshot((prev) => ({
              ...prev,
              pulses: [],
              activePhase: null,
              activeScenario: null,
            }));
            setIsRunningScenario(false);
            setStatusBanner(`Scénario ${def.code} terminé — validation humaine prête.`);
            const hideTimer = window.setTimeout(() => setStatusBanner(null), 3200);
            timersRef.current.push(hideTimer);
          }, 1300);
          timersRef.current.push(doneTimer);
        }
      }, step.delayMs);
      timersRef.current.push(timerId);
    });
  }, []);

  const compositionMode = activeSheet === 'add' && addMode === 'formulas' && !linearMode;

  const handleToggleCompositionAgent = (id: AgentId) => {
    setSelectedCompositionAgents((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 8)
    );
  };

  const handleSelectAgent = (id: AgentId | null) => {
    if (compositionMode && id) {
      handleToggleCompositionAgent(id);
      return;
    }
    setSelectedAgentId(id);
    setSelectedInstrumentElement(null);
    setTwinSummary(null);
    if (id) {
      setActiveSheet(null);
      setShowConvergence(false);
      setShowExperiences(false);
      setAgentTab('apercu');
      setHighlightedAgentIds([]);
      setIsExpandedDetail(false);
    } else {
      setHighlightedAgentIds([]);
      setIsExpandedDetail(false);
    }
  };

  const handleSaveFormula = (formula: AimeFormula) => {
    setFormulas((prev) => [formula, ...prev]);
    setStatusBanner(`Formule « ${formula.name} » enregistrée.`);
    const t = window.setTimeout(() => setStatusBanner(null), 2600);
    timersRef.current.push(t);
  };

  const handleToggleFormulaEnabled = (id: string) => {
    setFormulas((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  const handleDeleteFormula = (id: string) => {
    setFormulas((prev) => prev.filter((f) => f.id !== id));
  };

  const handleRunFormula = (formula: AimeFormula, mode: 'simulate' | 'live') => {
    let logs: string[] = [];
    let status = 'ok';
    const outcome = executeFormula(snapshot, formula, mode);
    logs = outcome.logs;
    status = outcome.status;

    setFormulas((prev) =>
      prev.map((f) => (f.id === formula.id ? outcome.updatedFormula : f))
    );

    if (mode === 'live') {
      commitProactiveUpdate(() => outcome.nextSnapshot);
    }

    if (formula.agents.length > 0) {
      handleHighlightAgents(formula.agents);
    }

    setStatusBanner(
      mode === 'simulate'
        ? `Simulation : « ${formula.name} »`
        : `Formule exécutée : « ${formula.name} »`
    );
    const t = window.setTimeout(() => setStatusBanner(null), 2800);
    timersRef.current.push(t);
    return { logs, status };
  };

  const handleOpenConvergence = () => {
    setSelectedAgentId(null);
    setSelectedInstrumentElement(null);
    setActiveSheet(null);
    setShowExperiences(false);
    setShowConvergence((prev) => !prev);
    setHighlightedAgentIds(convergence.convergingAgents);
    setIsExpandedDetail(false);
  };

  const handleFocusPriority = (item: PriorityItem) => {
    setShowConvergence(false);
    setActiveSheet(null);
    setSelectedAgentId(item.agentId);
    setAgentTab(item.requiresHumanValidation ? 'actions' : 'apercu');
    setHighlightedAgentIds([item.agentId, ...item.relatedAgents]);
  };

  const handleFocusAgentGroup = (agentId: AgentId, relatedAgents: AgentId[]) => {
    setShowConvergence(false);
    setActiveSheet(null);
    setSelectedAgentId(agentId);
    setAgentTab('apercu');
    setHighlightedAgentIds([agentId, ...relatedAgents]);
  };

  const handlePreviewAgents = useCallback((agentIds: AgentId[]) => {
    setHighlightedAgentIds(agentIds);
    setRosaceModeOverride(agentIds.length > 0 ? 'impact' : null);
  }, []);

  const handleChangeRosaceMode = (mode: RosaceMode) => {
    setRosaceModeOverride(mode);
    setShowExperiences(false);
    if (mode !== 'impact') {
      setTwinSummary(null);
    }
    if (mode === 'global') {
      setSelectedAgentId(null);
      setSelectedInstrumentElement(null);
      setShowTemporal(false);
      setHighlightedAgentIds([]);
    } else if (mode === 'jour_j') {
      setSelectedAgentId(null);
      setSelectedInstrumentElement(null);
      setShowConvergence(false);
      setActiveSheet(null);
      setShowTemporal(true);
      setHighlightedAgentIds([]);
    } else if (mode === 'agent') {
      setShowTemporal(false);
      setShowConvergence(false);
      setActiveSheet(null);
      if (!selectedAgentId) setSelectedAgentId('planning');
    } else if (mode === 'impact') {
      setShowTemporal(false);
      setSelectedAgentId(null);
      setSelectedInstrumentElement(null);
      setActiveSheet(null);
      setShowConvergence(true);
      if (highlightedAgentIds.length === 0) {
        setHighlightedAgentIds(convergence.convergingAgents.length > 0 ? convergence.convergingAgents : ['invites', 'placement', 'budget']);
      }
    }
  };

  const handleOpenJourJ = () => {
    setSelectedAgentId(null);
    setSelectedInstrumentElement(null);
    setShowConvergence(false);
    setShowExperiences(false);
    setActiveSheet(null);
    setTwinSummary(null);
    setShowTemporal(true);
    setRosaceModeOverride('jour_j');
  };

  const handleOpenExperiences = () => {
    setSelectedAgentId(null);
    setSelectedInstrumentElement(null);
    setShowConvergence(false);
    setShowTemporal(false);
    setActiveSheet(null);
    setRosaceModeOverride(null);
    setTwinSummary(null);
    setShowExperiences(true);
  };

  const handleSelectInstrumentElement = (elementId: string) => {
    setSelectedInstrumentElement((prev) => (prev === elementId ? null : elementId));
    setAgentTab('apercu');
  };

  const handleToggleLiveRun = () => {
    setLiveState((prev) => ({
      ...prev,
      running: !prev.running,
      currentMinutes: prev.currentMinutes >= 1530 ? 895 : prev.currentMinutes,
    }));
  };

  const handleResetLive = () => {
    setLiveState(createInitialLiveState());
    setVerificationReport(null);
    setHighlightedAgentIds([]);
    setStatusBanner('Simulation Jour J réinitialisée.');
    const t = window.setTimeout(() => setStatusBanner(null), 2200);
    timersRef.current.push(t);
  };

  const handleTriggerIncident = (incidentId: LiveIncidentId) => {
    const proposal = proposeIncidentReorganization(snapshot.wedding, liveState, incidentId, formulas);
    setLiveState((prev) => ({ ...prev, running: false, pendingProposal: proposal }));
    setHighlightedAgentIds(proposal.affectedAgents);
    setRosaceModeOverride('impact');
    setStatusBanner(`Proposition prête : ${proposal.title}`);
    const t = window.setTimeout(() => setStatusBanner(null), 3000);
    timersRef.current.push(t);
  };

  const handleAcceptProposal = () => {
    const prop = liveState.pendingProposal;
    if (!prop) return;

    setLiveState((prev) => {
      const nextDelays = { ...prev.eventDelaysMinutes };
      const nextDurations = { ...prev.eventDurationOverrides };
      let nextWeather = prev.weatherMode;

      if (prop.incidentId === 'ceremony_delay') nextDelays['e4'] = (nextDelays['e4'] ?? 0) + 25;
      else if (prop.incidentId === 'vendor_absent') nextDelays['e5'] = (nextDelays['e5'] ?? 0) + 15;
      else if (prop.incidentId === 'music_change') nextDurations['e5'] = (nextDurations['e5'] ?? 120) + 35;
      else if (prop.incidentId === 'weather_change') {
        nextWeather = 'rain_plan_b';
        nextDelays['e3'] = (nextDelays['e3'] ?? 0) + 20;
      } else if (prop.incidentId === 'duration_overrun') {
        nextDurations['e7'] = (nextDurations['e7'] ?? 150) + 45;
      }

      return {
        ...prev,
        weatherMode: nextWeather,
        eventDelaysMinutes: nextDelays,
        eventDurationOverrides: nextDurations,
        activeIncidents: Array.from(new Set([...prev.activeIncidents, prop.incidentId])),
        pendingProposal: null,
      };
    });

    commitProactiveUpdate(
      (prev) => {
        const draft = {
          id: `msg-live-${Date.now()}`,
          recipient: prop.draftMessage.recipient,
          channel: 'sms' as const,
          subject: prop.draftMessage.subject,
          body: prop.draftMessage.body,
          status: 'awaiting_approval' as const,
          simulated: true,
        };
        return appendEvent(
          {
            ...prev,
            wedding: { ...prev.wedding, messages: [draft, ...prev.wedding.messages] },
          },
          {
            idempotencyKey: `live-inc-${prop.incidentId}-${Date.now()}`,
            source: 'planning',
            targets: prop.affectedAgents,
            phase: 'SYNCHRONISER',
            message: `Jour J (simulé) : « ${prop.title} » appliqué avec brouillon soumis à validation humaine.`,
            simulated: true,
          }
        );
      },
      { undoLabel: `Imprévu : ${prop.title}`, sourceDomain: 'timeline' }
    );

    setRosaceModeOverride('jour_j');
    setStatusBanner(`Réorganisation appliquée (simulée) · brouillon créé`);
    const t = window.setTimeout(() => setStatusBanner(null), 3200);
    timersRef.current.push(t);
  };

  const handleRejectProposal = () => {
    setLiveState((prev) => ({ ...prev, pendingProposal: null }));
    setHighlightedAgentIds([]);
    setRosaceModeOverride('jour_j');
  };

  const handleRunVerification = () => {
    const report = runPilotDayVerification(snapshot.wedding, formulas);
    setVerificationReport(report);
    setStatusBanner(
      report.allPassed
        ? 'Vérification accélérée réussie (5 scénarios simulés).'
        : 'Vérification accélérée terminée avec points à revoir.'
    );
    const t = window.setTimeout(() => setStatusBanner(null), 3000);
    timersRef.current.push(t);
  };

  const handleApplySimulation = useCallback(
    (presetId: SimulationPresetId) => {
      const outcome = applySimulationPreset(snapshot, presetId);
      commitProactiveUpdate(
        (prev) =>
          appendEvent(
            {
              ...prev,
              wedding: outcome.nextSnapshot.wedding,
            },
            {
              idempotencyKey: `sim-apply-${presetId}-${Date.now()}`,
              source: outcome.sourceAgent,
              targets: ['budget', 'securite'],
              phase: 'EXÉCUTER',
              message: `Modification appliquée après simulation : « ${outcome.label} ».`,
              simulated: true,
            }
          ),
        {
          undoLabel: outcome.label,
          sourceDomain:
            presetId === 'add_10_guests'
              ? 'guests'
              : presetId === 'move_ceremony'
              ? 'timeline'
              : presetId === 'remove_vendor'
              ? 'vendors'
              : presetId === 'change_venue'
              ? 'logistics'
              : 'budget',
        }
      );
      setStatusBanner(`Appliqué : ${outcome.label} (annulable)`);
      const t = window.setTimeout(() => setStatusBanner(null), 3200);
      timersRef.current.push(t);
    },
    [snapshot, commitProactiveUpdate]
  );

  const handleApplyTwinSimulation = useCallback(
    (result: DigitalTwinResult) => {
      if (!result.applicable) return;
      const clonedNext = cloneWeddingState(result.twinWedding);
      const src = result.affectedAgents[0] ?? 'budget';
      commitProactiveUpdate(
        (prev) => {
          const nextSynapse = capitalizeExperience(prev.synapse, {
            projectId: activeProjectId,
            wedding: clonedNext,
            problemType: `twin_${result.scenarioId}`,
            initialSituation: result.title,
            constraintsApplicable: ['Simulation isolée puis confirmée par les mariés'],
            mobilizedAgents: result.affectedAgents.slice(0, 12),
            capabilitiesUsed: ['jumeau_numerique', 'synapse_cumulative'],
            formulasUsed: formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 6),
            solutionsExploredCount: 1,
            solutionRetained: {
              profileLabel: result.title,
              leversSummary: [result.scenarioId],
              epistemic: 'calculable',
            },
            humanValidation: 'approved',
            expectedOutcome: result.title,
            reuseConditions: ['Même profil de contraintes', 'Validation humaine explicite'],
            qualification: 'proposition_validee',
            provenance: 'jumeau',
          });
          const pulse = createPulse(
            src,
            'souvenirs',
            prev.agents[src].color,
            'Synapse jumeau'
          );
          return appendEvent(
            {
              ...prev,
              wedding: clonedNext,
              synapse: nextSynapse,
              pulses: [...prev.pulses.slice(-5), pulse],
            },
            {
              idempotencyKey: `twin-apply-${result.scenarioId}-${Date.now()}`,
              source: src,
              targets: result.affectedAgents.slice(0, 6),
              phase: 'EXÉCUTER',
              message: `Futur appliqué depuis le Jumeau numérique et capitalisé : ${result.title}.`,
              simulated: true,
            }
          );
        },
        {
          undoLabel: result.title,
          sourceDomain: 'budget',
        }
      );
      const pulseTimer = window.setTimeout(() => {
        setSnapshot((prev) => ({ ...prev, pulses: [] }));
      }, 2200);
      timersRef.current.push(pulseTimer);
      setTwinSummary(null);
      setRosaceModeOverride(null);
      setHighlightedAgentIds([]);
      setStatusBanner(`Futur appliqué et capitalisé : ${result.title}`);
      const t = window.setTimeout(() => setStatusBanner(null), 3200);
      timersRef.current.push(t);
    },
    [commitProactiveUpdate, activeProjectId, formulas]
  );

  const handleApplyConvergenceSolution = useCallback(
    (solution: ConvergenceSolution, problemTitle: string) => {
      const clonedNext = cloneWeddingState(solution.twinWedding);
      const mobilized = Array.from(new Set(solution.levers.map((l) => l.agentId)));
      const sourceAgent = mobilized[0] ?? 'securite';
      commitProactiveUpdate(
        (prev) => {
          const nextSynapse = capitalizeExperience(prev.synapse, {
            projectId: activeProjectId,
            wedding: clonedNext,
            problemType: 'convergence_applied',
            initialSituation: problemTitle,
            constraintsApplicable: ['Contrats signés respectés', 'Aucune donnée privée exposée'],
            mobilizedAgents: mobilized,
            capabilitiesUsed: ['convergence_multi_agents', 'jumeau_numerique'],
            formulasUsed: formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 8),
            solutionsExploredCount: solution.levers.length,
            solutionRetained: {
              profileLabel: solution.profileLabel,
              leversSummary: solution.levers.map((l) => l.label),
              epistemic: solution.epistemic,
            },
            humanValidation: 'approved',
            expectedOutcome: solution.title,
            reuseConditions: ['Même profil de contraintes', 'Validation humaine explicite'],
            qualification: 'proposition_validee',
            provenance: 'convergence',
          });
          const pulse = createPulse(
            sourceAgent,
            'souvenirs',
            prev.agents[sourceAgent].color,
            'Synapse capitalisé'
          );
          return appendEvent(
            {
              ...prev,
              wedding: clonedNext,
              synapse: nextSynapse,
              pulses: [...prev.pulses.slice(-5), pulse],
            },
            {
              idempotencyKey: `conv-apply-${solution.id}-${Date.now()}`,
              source: sourceAgent,
              targets: mobilized.slice(0, 6),
              phase: 'SYNCHRONISER',
              message: `Compromis AIME CONVERGENCE appliqué et capitalisé dans Synapse : « ${solution.profileLabel} » (${problemTitle}).`,
              simulated: true,
            }
          );
        },
        {
          undoLabel: `Convergence : ${solution.profileLabel}`,
          sourceDomain: 'budget',
        }
      );
      const pulseTimer = window.setTimeout(() => {
        setSnapshot((prev) => ({ ...prev, pulses: [] }));
      }, 2200);
      timersRef.current.push(pulseTimer);
      setTwinSummary(null);
      setRosaceModeOverride(null);
      setHighlightedAgentIds([]);
      setStatusBanner(`Compromis appliqué et capitalisé : ${solution.profileLabel}`);
      const t = window.setTimeout(() => setStatusBanner(null), 3200);
      timersRef.current.push(t);
    },
    [commitProactiveUpdate, activeProjectId, formulas]
  );

  const handleUpdateSynapse = useCallback(
    (next: SynapseSnapshotState, message?: string) => {
      setSnapshot((prev) => ({ ...prev, synapse: next }));
      if (message) {
        setStatusBanner(message);
        const t = window.setTimeout(() => setStatusBanner(null), 3200);
        timersRef.current.push(t);
      }
    },
    []
  );

  const handleUpdatePreferences = useCallback(
    (nextPrefs: DecisionPreference[]) => {
      commitProactiveUpdate(
        (prev) => ({
          ...prev,
          wedding: {
            ...prev.wedding,
            preferences: nextPrefs,
          },
        }),
        { undoLabel: 'Préférences mises à jour' }
      );
    },
    [commitProactiveUpdate]
  );

  const handleToggleAutopilotPause = useCallback(() => {
    setSnapshot((prev) => {
      const current = prev.autopilot ?? createInitialAutopilotState();
      const nextPaused = !current.paused;
      const base: EngineSnapshot = {
        ...prev,
        autopilot: { ...current, paused: nextPaused },
      };
      if (!nextPaused && current.pendingTriggers.length > 0) {
        const catchUp = runAutopilotCycle(base, {
          triggerLabel: `Reprise après suspension (${current.pendingTriggers.length} en attente)`,
          formulas,
          eventKey: `resume-${Date.now()}`,
        });
        setHighlightedAgentIds(catchUp.mobilizedAgents);
        setStatusBanner('Autopilot repris — événements en attente vérifiés.');
        const t = window.setTimeout(() => setStatusBanner(null), 2800);
        timersRef.current.push(t);
        return recomputeAgentMetrics(catchUp.snapshot);
      }
      setStatusBanner(nextPaused ? 'Autopilot suspendu immédiatement.' : 'Autopilot actif (supervisé).');
      const t = window.setTimeout(() => setStatusBanner(null), 2400);
      timersRef.current.push(t);
      return base;
    });
  }, [formulas]);

  const handleRunAutopilotCycle = useCallback(() => {
    setSnapshot((prev) => {
      const out = runAutopilotCycle(prev, {
        triggerLabel: 'Cycle manuel supervisé',
        formulas,
        eventKey: `manual-${Date.now()}`,
      });
      let nextSnap = out.snapshot;
      if (out.actionsExecuted > 0) {
        const src = out.mobilizedAgents[0] ?? 'securite';
        const nextSynapse = capitalizeExperience(prev.synapse, {
          projectId: activeProjectId,
          wedding: out.snapshot.wedding,
          problemType: 'autopilot_verified_action',
          initialSituation: 'Cycle manuel supervisé Autopilot',
          constraintsApplicable: ['Actions internes autorisées uniquement', 'Contrôle post-action validé'],
          mobilizedAgents: out.mobilizedAgents,
          capabilitiesUsed: ['autopilot_supervise', 'synapse_cumulative'],
          formulasUsed: formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 6),
          solutionsExploredCount: out.actionsExecuted,
          solutionRetained: {
            profileLabel: 'Action interne vérifiée',
            leversSummary: [out.entry.summary],
            epistemic: 'calculable',
          },
          humanValidation: 'approved',
          expectedOutcome: out.entry.summary,
          observedOutcome: 'Vérification post-action réussie sans violation d’invariant.',
          reuseConditions: ['Mêmes droits d’autonomie', 'Données source renseignées'],
          qualification: 'reel_verifie',
          provenance: 'autopilot',
        });
        const pulse = createPulse(
          src,
          'souvenirs',
          out.snapshot.agents[src].color,
          'Synapse vérifié'
        );
        nextSnap = {
          ...out.snapshot,
          synapse: nextSynapse,
          pulses: [...out.snapshot.pulses.slice(-5), pulse],
        };
        const pulseTimer = window.setTimeout(() => {
          setSnapshot((p) => ({ ...p, pulses: [] }));
        }, 2200);
        timersRef.current.push(pulseTimer);
      }
      setHighlightedAgentIds(out.mobilizedAgents);
      setStatusBanner(`Autopilot : ${out.entry.summary}`);
      const t = window.setTimeout(() => setStatusBanner(null), 3000);
      timersRef.current.push(t);
      return recomputeAgentMetrics(nextSnap);
    });
  }, [formulas, activeProjectId]);

  // Foreground-only scheduling adapter (never claims background execution when closed)
  useEffect(() => {
    const scheduler = createBrowserForegroundScheduler();
    return scheduler.start(() => {
      setSnapshot((prev) => {
        if (prev.autopilot?.paused) return prev;
        const out = runAutopilotCycle(prev, {
          triggerLabel: 'Surveillance périodique (onglet actif)',
          formulas,
        });
        return out.changedWedding ? recomputeAgentMetrics(out.snapshot) : out.snapshot;
      });
    }, 60_000);
  }, [formulas]);

  const handleChangeAutomationLevel = (level: AutomationLevel) => {
    commitProactiveUpdate((prev) => ({ ...prev, automationLevel: level }));
    setStatusBanner(
      level === 1
        ? 'Autonomie 1 : Observer et conseiller'
        : level === 2
        ? 'Autonomie 2 : Préparer et demander validation'
        : 'Autonomie 3 : Actions internes autorisées'
    );
    const t = window.setTimeout(() => setStatusBanner(null), 2600);
    timersRef.current.push(t);
  };

  const handleSetSheet = (sheet: CapsuleSheet) => {
    setActiveSheet(sheet);
    setTwinSummary(null);
    if (sheet) {
      setSelectedAgentId(null);
      setSelectedInstrumentElement(null);
      setShowConvergence(false);
      setShowTemporal(false);
      setShowExperiences(false);
      setRosaceModeOverride(null);
      setIsExpandedDetail(false);
      if (sheet !== 'ai') setHighlightedAgentIds([]);
    } else {
      setHighlightedAgentIds([]);
      setRosaceModeOverride(null);
    }
  };

  const handleSimulateGuestRsvp = (
    guestId: string,
    nextRsvp: 'confirmed' | 'pending' | 'declined',
    dietary: string
  ) => {
    commitProactiveUpdate(
      (prev) => {
        const guests = prev.wedding.guests.map((g) =>
          g.id === guestId
            ? {
                ...g,
                rsvp: nextRsvp,
                dietary,
                tableId: nextRsvp === 'confirmed' ? g.tableId ?? null : null,
              }
            : g
        );
        return appendEvent(
          { ...prev, wedding: { ...prev.wedding, guests } },
          {
            idempotencyKey: `exp-rsvp-${guestId}-${Date.now()}`,
            source: 'invites',
            targets: ['placement', 'budget', 'planning', 'communication'],
            phase: 'SYNCHRONISER',
            message: `RSVP simulé (${nextRsvp}, ${dietary}) propagé dans la mémoire collective.`,
            simulated: true,
          }
        );
      },
      { undoLabel: 'RSVP invité (prévisualisation)', sourceDomain: 'guests' }
    );
    setHighlightedAgentIds(['invites', 'placement', 'budget', 'planning', 'communication']);
  };

  const handleSimulateVendorAvailability = (
    vendorId: string,
    nextStatus: 'confirmed' | 'delayed',
    delayMinutes: number
  ) => {
    commitProactiveUpdate(
      (prev) => {
        const vendors = prev.wedding.vendors.map((v) =>
          v.id === vendorId ? { ...v, status: nextStatus, delayMinutes } : v
        );
        return appendEvent(
          { ...prev, wedding: { ...prev.wedding, vendors } },
          {
            idempotencyKey: `exp-vendor-${vendorId}-${Date.now()}`,
            source: 'prestataires',
            targets: ['planning', 'logistique', 'communication'],
            phase: 'SYNCHRONISER',
            message:
              nextStatus === 'delayed'
                ? `Retard prestataire (+${delayMinutes} min) signalé — impact programmé.`
                : 'Disponibilité prestataire confirmée.',
            simulated: true,
          }
        );
      },
      { undoLabel: 'Disponibilité prestataire (prévisualisation)', sourceDomain: 'vendors' }
    );
    setHighlightedAgentIds(['prestataires', 'planning', 'logistique', 'communication']);
  };

  const handleToggleGuestRsvp = (guestId: string) => {
    commitProactiveUpdate(
      (prev) => {
        const guests = prev.wedding.guests.map((g) => {
          if (g.id !== guestId) return g;
          const nextRsvp: 'confirmed' | 'pending' | 'declined' =
            g.rsvp === 'confirmed' ? 'pending' : g.rsvp === 'pending' ? 'declined' : 'confirmed';
          return {
            ...g,
            rsvp: nextRsvp,
            tableId: nextRsvp === 'confirmed' ? g.tableId ?? null : null,
          };
        });
        return appendEvent(
          { ...prev, wedding: { ...prev.wedding, guests } },
          {
            idempotencyKey: `rsvp-${guestId}-${Date.now()}`,
            source: 'invites',
            targets: ['placement', 'budget'],
            phase: 'SYNCHRONISER',
            message: 'Présence mise à jour — graphe de dépendances propagé (0 € IA).',
            simulated: false,
          }
        );
      },
      { undoLabel: 'Changement de statut RSVP', sourceDomain: 'guests' }
    );
  };

  const handleShiftTimelineEvent = (eventId: string, deltaMinutes: number) => {
    commitProactiveUpdate(
      (prev) => {
        const timeline = prev.wedding.timeline.map((ev) =>
          ev.id === eventId
            ? { ...ev, startMinutes: (ev.startMinutes + deltaMinutes) % 1440, status: 'shifted' as const }
            : ev
        );
        return appendEvent(
          { ...prev, wedding: { ...prev.wedding, timeline } },
          {
            idempotencyKey: `shift-${eventId}-${Date.now()}`,
            source: 'planning',
            targets: ['logistique', 'musique'],
            phase: 'EXÉCUTER',
            message: `Horaire ajusté de +${deltaMinutes} min sur la couronne 24h.`,
            simulated: false,
          }
        );
      },
      { undoLabel: `Horaire +${deltaMinutes} min`, sourceDomain: 'timeline' }
    );
  };

  const handleToggleVendorStatus = (vendorId: string) => {
    commitProactiveUpdate(
      (prev) => {
        const vendors = prev.wedding.vendors.map((v) => {
          if (v.id !== vendorId) return v;
          const nextStatus: 'confirmed' | 'pending' | 'delayed' =
            v.status === 'confirmed' ? 'pending' : v.status === 'pending' ? 'delayed' : 'confirmed';
          return { ...v, status: nextStatus, delayMinutes: nextStatus === 'delayed' ? 30 : 0 };
        });
        return { ...prev, wedding: { ...prev.wedding, vendors } };
      },
      { undoLabel: 'Statut prestataire modifié', sourceDomain: 'vendors' }
    );
  };

  const handleToggleContractStatus = (contractId: string) => {
    commitProactiveUpdate(
      (prev) => {
        const contracts = prev.wedding.contracts.map((c) => {
          if (c.id !== contractId) return c;
          const nextStatus: 'signed' | 'pending_signature' | 'due_soon' =
            c.status === 'signed' ? 'pending_signature' : c.status === 'pending_signature' ? 'due_soon' : 'signed';
          return { ...c, status: nextStatus };
        });
        return { ...prev, wedding: { ...prev.wedding, contracts } };
      },
      { undoLabel: 'Statut contrat modifié', sourceDomain: 'contracts' }
    );
  };

  const handleResolveValidation = (validationId: string, decision: 'approved' | 'rejected') => {
    commitProactiveUpdate(
      (prev) => {
        const val = prev.validations.find((v) => v.id === validationId);
        if (!val) return prev;
        const validations = prev.validations.map((v) =>
          v.id === validationId ? { ...v, status: decision } : v
        );
        const messages =
          decision === 'approved' && val.agentId === 'communication'
            ? prev.wedding.messages.map((m) =>
                m.status === 'awaiting_approval' ? { ...m, status: 'sent' as const } : m
              )
            : prev.wedding.messages;
        return appendEvent(
          { ...prev, validations, wedding: { ...prev.wedding, messages } },
          {
            idempotencyKey: `val-${validationId}-${decision}`,
            source: val.agentId,
            targets: ['securite'],
            phase: 'SYNCHRONISER',
            message:
              decision === 'approved'
                ? `Action validée : « ${val.title} » (simulation).`
                : `Action refusée : « ${val.title} ».`,
            simulated: true,
          }
        );
      },
      {
        undoLabel: decision === 'approved' ? 'Validation appliquée' : 'Décision refusée',
        sourceDomain: 'missions',
      }
    );
  };

  const handleUpdatePermission = (agentId: AgentId, permId: string, mode: PermissionMode) => {
    setSnapshot((prev) => {
      const agent = prev.agents[agentId];
      const permissions = agent.permissions.map((p) => (p.id === permId ? { ...p, mode } : p));
      return {
        ...prev,
        agents: {
          ...prev.agents,
          [agentId]: { ...agent, permissions },
        },
      };
    });
  };

  const handleAddGuest = (
    name: string,
    group: 'Famille Camille' | 'Famille Gabriel' | 'Amis' | 'Témoins'
  ) => {
    commitProactiveUpdate(
      (prev) => {
        const newGuest = {
          id: `g-${Date.now()}`,
          name,
          group,
          rsvp: 'confirmed' as const,
          dietary: 'Classique',
          tableId: null, // Proactive Level 3 can auto-seat or Level 1/2 surfaces it as a priority!
        };
        return {
          ...prev,
          wedding: { ...prev.wedding, guests: [newGuest, ...prev.wedding.guests] },
        };
      },
      { undoLabel: `Ajout invité : ${name}`, sourceDomain: 'guests' }
    );
  };

  const handleAddBudgetLine = (category: string, vendor: string, amount: number) => {
    commitProactiveUpdate(
      (prev) => ({
        ...prev,
        wedding: {
          ...prev.wedding,
          budget: [
            ...prev.wedding.budget,
            { id: `b-${Date.now()}`, category, vendor, planned: amount, actual: amount, paid: 0 },
          ],
        },
      }),
      { undoLabel: `Ligne budgétaire : ${category}`, sourceDomain: 'budget' }
    );
  };

  const handleAddContribution = (contributor: string, amount: number, purpose: string) => {
    commitProactiveUpdate(
      (prev) => ({
        ...prev,
        wedding: {
          ...prev.wedding,
          contributions: [
            {
              id: `c-${Date.now()}`,
              contributor,
              amount,
              purpose,
              dateLabel: 'Aujourd’hui',
              status: 'confirmed' as const,
              simulated: true,
            },
            ...prev.wedding.contributions,
          ],
        },
      }),
      { undoLabel: `Contribution : ${contributor}`, sourceDomain: 'contributions' }
    );
  };

  const handleAddMemory = (title: string, author: string) => {
    commitProactiveUpdate(
      (prev) => ({
        ...prev,
        wedding: {
          ...prev.wedding,
          memories: [
            { id: `mem-${Date.now()}`, title, type: 'note' as const, author, dateLabel: 'Aujourd’hui' },
            ...prev.wedding.memories,
          ],
        },
      }),
      { undoLabel: `Souvenir : ${title}`, sourceDomain: 'memories' }
    );
  };

  const handleRecordAICall = (intent: string, result: AIIntentResult) => {
    setSnapshot((prev) => {
      // Collective Memory guard: Gemini proposals are ALWAYS tagged origin:'gemini', validationStatus:'assumed'
      // and never silently overwrite validated user records.
      const guarded = applyMemoryOverride(prev.memoryMeta, `mem:ai.lastProposal`, {
        origin: 'gemini',
        previousValue: prev.memoryMeta?.['mem:ai.lastProposal']?.history?.[0]?.newValue ?? 'Aucune',
        newValue: result.summary,
        validationStatus: 'assumed',
        note: `Intention : ${intent}`,
      });
      return appendEvent(
        {
          ...prev,
          aiCallsCount: prev.aiCallsCount + 1,
          memoryMeta: guarded.meta,
        },
        {
          idempotencyKey: `ai-${Date.now()}`,
          source: 'ai',
          targets: result.targetAgents,
          phase: result.cyclePhase,
          message: `Proposition Gemini (statut supposé, mémoire validée protégée) : « ${intent} »`,
          simulated: false,
          costEstimateEur: 0.001,
        }
      );
    });
  };

  const handleResetDemo = () => {
    clearTimers();
    localStorage.removeItem(STORAGE_KEY);
    setSnapshot(recomputeAgentMetrics(createInitialSnapshot()));
    setSelectedAgentId(null);
    setActiveSheet(null);
    setTwinSummary(null);
    setRosaceModeOverride(null);
    setHighlightedAgentIds([]);
    setIsExpandedDetail(false);
    setStatusBanner('Mariage de démonstration réinitialisé.');
    const t = window.setTimeout(() => setStatusBanner(null), 2400);
    timersRef.current.push(t);
  };

  const handleSelectTimelineEvent = (ev: TimelineEvent) => {
    handleSelectAgent(ev.ownerAgent);
  };

  const selectedAgent = selectedAgentId ? snapshot.agents[selectedAgentId] : null;
  const hasContextOpen =
    !linearMode &&
    (selectedAgent !== null || activeSheet !== null || showConvergence || showTemporal || showExperiences);
  const pendingValidations = convergence.decisionsCount + convergence.conflictsCount;

  // Determine the 4 contextual Rosace modes inside a single adaptive component
  const effectiveRosaceMode: RosaceMode =
    rosaceModeOverride ??
    (showTemporal
      ? 'jour_j'
      : selectedAgent !== null
      ? 'agent'
      : highlightedAgentIds.length > 0 && showConvergence
      ? 'impact'
      : 'global');

  // Determine the 3 fluid Rosace layout states: global | agent | detail
  const layoutMode: RosaceLayoutMode = !hasContextOpen
    ? 'global'
    : activeSheet !== null || showConvergence || showTemporal || showExperiences || isExpandedDetail || keyboardOpen
    ? 'detail'
    : 'agent';

  // Optimized radial proportions: significantly larger rosace when contextual panels open,
  // zero overlap across all breakpoints!
  const radialZoneClasses =
    layoutMode === 'global'
      ? 'flex-1 w-full min-h-0'
      : layoutMode === 'detail'
      ? 'shrink-0 h-[41dvh] min-h-[195px] w-full lg:h-full lg:min-h-0 lg:flex-1 landscape:h-full landscape:min-h-0 landscape:flex-1'
      : 'shrink-0 h-[50dvh] min-h-[225px] w-full lg:h-full lg:min-h-0 lg:flex-1 landscape:h-full landscape:min-h-0 landscape:flex-1';

  return (
    <div className="aime-canvas-bg flex h-full min-h-0 w-full flex-col overflow-hidden text-[var(--text-primary)]">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-1.5 sm:px-5">
        <p className="min-w-0 truncate text-xs text-[var(--text-secondary)]">
          {snapshot.wedding.profile.coupleNames} · {snapshot.wedding.profile.dateLabel} · {snapshot.wedding.profile.venue}
        </p>
        {statusBanner && (
          <span role="status" aria-live="polite" className="hidden max-w-[280px] truncate text-xs font-medium text-[var(--text-secondary)] md:inline">
            {statusBanner}
          </span>
        )}
      </div>

      {/* Live status line on smaller screens strictly during active events */}
      {statusBanner && (
        <div
          role="status"
          aria-live="polite"
          className="shrink-0 truncate px-4 pb-1 text-center text-[11px] font-medium text-[var(--text-secondary)] xl:hidden"
        >
          {statusBanner}
        </div>
      )}

      {/* === ADAPTIVE NON-OVERLAPPING WORKSPACE === */}
      {linearMode ? (
        <main className="min-h-0 flex-1 overflow-hidden">
          <LinearView
            snapshot={snapshot}
            onSelectAgent={(id) => handleSelectAgent(id)}
            onRunScenario={handleRunScenario}
            onExitLinear={() => setLinearMode(false)}
          />
        </main>
      ) : (
        <main className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-2.5 pb-1 sm:px-4 lg:flex-row lg:gap-4 landscape:flex-row landscape:gap-3">
          {/* ZONE 1 : Zone radiale — ALWAYS 100% visible, maximized proportions */}
          <div className={`aime-zone-transition flex items-center justify-center overflow-hidden ${radialZoneClasses}`}>
            <RosaceCanvas
              agents={snapshot.agents}
              wedding={snapshot.wedding}
              selectedAgentId={selectedAgentId}
              highlightedAgentIds={highlightedAgentIds}
              pulses={snapshot.pulses}
              activePhase={snapshot.activePhase}
              layoutMode={layoutMode}
              rosaceMode={effectiveRosaceMode}
              convergence={convergence}
              twinSummary={twinSummary}
              temporalEvents={temporalEvents}
              liveCurrentMinutes={liveState.currentMinutes}
              liveRunning={liveState.running}
              weatherRain={liveState.weatherMode === 'rain_plan_b'}
              compositionMode={compositionMode}
              compositionAgents={selectedCompositionAgents}
              isDark={isDark}
              reducedMotion={reducedMotion}
              onSelectAgent={(id) => {
                setRosaceModeOverride(id ? 'agent' : null);
                setShowTemporal(false);
                handleSelectAgent(id);
              }}
              onChangeRosaceMode={handleChangeRosaceMode}
              onOpenConvergence={() => {
                setShowTemporal(false);
                setRosaceModeOverride(null);
                handleOpenConvergence();
              }}
              onOpenJourJ={handleOpenJourJ}
              onSelectTimelineEvent={handleSelectTimelineEvent}
              selectedInstrumentElement={selectedInstrumentElement}
              onSelectInstrumentElement={handleSelectInstrumentElement}
            />
          </div>

          {/* ZONE 2 : Zone contextuelle — strictly separate, solely scrollable region */}
          {hasContextOpen && (
            <div className="min-h-0 min-w-0 flex-1 overflow-hidden lg:w-[390px] lg:flex-none landscape:w-[46%] landscape:max-w-[410px] landscape:flex-none">
              {showTemporal ? (
                <TemporalPanel
                  snapshot={snapshot}
                  agents={snapshot.agents}
                  liveState={liveState}
                  temporalEvents={temporalEvents}
                  verificationReport={verificationReport}
                  onToggleRun={handleToggleLiveRun}
                  onResetLive={handleResetLive}
                  onChangeSpeed={(speed) => setLiveState((prev) => ({ ...prev, speed }))}
                  onScrubMinutes={(minutes) =>
                    setLiveState((prev) => ({ ...prev, running: false, currentMinutes: minutes }))
                  }
                  onTriggerIncident={handleTriggerIncident}
                  onAcceptProposal={handleAcceptProposal}
                  onRejectProposal={handleRejectProposal}
                  onRunVerification={handleRunVerification}
                  onSelectAgent={(id) => {
                    setShowTemporal(false);
                    setRosaceModeOverride('agent');
                    handleSelectAgent(id);
                  }}
                  onClose={() => {
                    setShowTemporal(false);
                    setRosaceModeOverride(null);
                    setHighlightedAgentIds([]);
                  }}
                />
              ) : selectedAgent ? (
                <ContextPanel
                  agent={selectedAgent}
                  allAgents={snapshot.agents}
                  wedding={snapshot.wedding}
                  validations={snapshot.validations}
                  activeTab={agentTab}
                  isExpandedDetail={isExpandedDetail}
                  onTabChange={(t) => {
                    setAgentTab(t);
                    if (t !== 'apercu' && !isExpandedDetail) {
                      setIsExpandedDetail(false);
                    }
                  }}
                  onToggleExpandDetail={() => setIsExpandedDetail((e) => !e)}
                  onClose={() => handleSelectAgent(null)}
                  onSelectAgent={(id) => handleSelectAgent(id)}
                  onToggleGuestRsvp={handleToggleGuestRsvp}
                  onShiftTimelineEvent={handleShiftTimelineEvent}
                  onToggleVendorStatus={handleToggleVendorStatus}
                  onToggleContractStatus={handleToggleContractStatus}
                  onResolveValidation={handleResolveValidation}
                  onUpdatePermission={handleUpdatePermission}
                  onAddSimulatedContribution={() =>
                    handleAddContribution('Contribution rapide (démo)', 500, 'Réception')
                  }
                  selectedElementId={selectedInstrumentElement}
                />
              ) : showExperiences ? (
                <ExperiencePanel
                  wedding={snapshot.wedding}
                  onClose={() => {
                    setShowExperiences(false);
                    setHighlightedAgentIds([]);
                  }}
                  onSimulateGuestRsvp={handleSimulateGuestRsvp}
                  onSimulateGuestContribution={handleAddContribution}
                  onSimulateGuestMemory={handleAddMemory}
                  onSimulateVendorAvailability={handleSimulateVendorAvailability}
                />
              ) : showConvergence ? (
                <ConvergencePanel
                  summary={convergence}
                  memoryReport={memoryReport}
                  wedding={snapshot.wedding}
                  agents={snapshot.agents}
                  formulas={formulas}
                  automationLevel={snapshot.automationLevel}
                  autopilot={snapshot.autopilot}
                  synapse={snapshot.synapse}
                  lastUndoEntry={undoStack[0] ?? null}
                  onUndo={handleUndoLastChange}
                  onChangeAutomationLevel={handleChangeAutomationLevel}
                  onToggleAutopilotPause={handleToggleAutopilotPause}
                  onRunAutopilotCycle={handleRunAutopilotCycle}
                  onUpdateSynapse={handleUpdateSynapse}
                  onFocusPriority={handleFocusPriority}
                  onFocusAgentGroup={handleFocusAgentGroup}
                  onPreviewAgents={handlePreviewAgents}
                  onPreviewTwin={setTwinSummary}
                  onApplySimulation={handleApplySimulation}
                  onApplyTwinSimulation={handleApplyTwinSimulation}
                  onApplyConvergenceSolution={handleApplyConvergenceSolution}
                  onUpdatePreferences={handleUpdatePreferences}
                  onResolveValidation={handleResolveValidation}
                  onClose={() => {
                    setShowConvergence(false);
                    setTwinSummary(null);
                    setRosaceModeOverride(null);
                    setHighlightedAgentIds([]);
                  }}
                />
              ) : activeSheet ? (
                <CapsulePanel
                  sheet={activeSheet}
                  snapshot={snapshot}
                  isDark={isDark}
                  reducedMotion={reducedMotion}
                  linearMode={linearMode}
                  isRunningScenario={isRunningScenario}
                  onClose={() => handleSetSheet(null)}
                  onToggleTheme={() => setIsDark((d) => !d)}
                  onToggleReducedMotion={() => setReducedMotion((r) => !r)}
                  onToggleLinearMode={() => setLinearMode((l) => !l)}
                  onRunScenario={handleRunScenario}
                  onSelectAgent={(id) => handleSelectAgent(id)}
                  onHighlightAgents={handleHighlightAgents}
                  onAddGuest={handleAddGuest}
                  onAddBudgetLine={handleAddBudgetLine}
                  onAddContribution={handleAddContribution}
                  onAddMemory={handleAddMemory}
                  onResetDemo={handleResetDemo}
                  onRecordAICall={handleRecordAICall}
                  formulas={formulas}
                  addMode={addMode}
                  selectedCompositionAgents={selectedCompositionAgents}
                  onChangeAddMode={setAddMode}
                  onToggleCompositionAgent={handleToggleCompositionAgent}
                  onSetCompositionAgents={setSelectedCompositionAgents}
                  onSaveFormula={handleSaveFormula}
                  onToggleFormulaEnabled={handleToggleFormulaEnabled}
                  onDeleteFormula={handleDeleteFormula}
                  onRunFormula={handleRunFormula}
                  projects={projects}
                  activeProjectId={activeProjectId}
                  onCreateProject={handleCreateProject}
                  onPreviewGenesis={handlePreviewGenesis}
                  onSwitchProject={handleSwitchProject}
                  onRenameProject={handleRenameProject}
                  onDeleteProject={handleDeleteProject}
                  rosaceMode={effectiveRosaceMode}
                  onChangeRosaceMode={handleChangeRosaceMode}
                  onOpenExperiences={handleOpenExperiences}
                />
              ) : null}
            </div>
          )}
        </main>
      )}

      {/* ZONE 3 : Capsule universelle AI | + | ME — always in normal flex flow, zero overlap */}
      <CapsuleBar
        activeSheet={activeSheet}
        pendingValidations={pendingValidations}
        onSetSheet={handleSetSheet}
      />
    </div>
  );
}
