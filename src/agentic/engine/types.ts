import { AgentVisualState, AimePillar } from '../design/tokens';

export type AgentId =
  | 'planning'
  | 'invites'
  | 'placement'
  | 'budget'
  | 'cagnotte'
  | 'prestataires'
  | 'contrats'
  | 'logistique'
  | 'musique'
  | 'communication'
  | 'souvenirs'
  | 'securite';

export type CyclePhase =
  | 'OBSERVER'
  | 'COMPRENDRE'
  | 'PLANIFIER'
  | 'EXÉCUTER'
  | 'VÉRIFIER'
  | 'SYNCHRONISER';

export type PermissionMode = 'auto' | 'validation' | 'bloque';

export interface PermissionRule {
  id: string;
  action: string;
  mode: PermissionMode;
  reason: string;
}

export interface AgentTool {
  id: string;
  name: string;
  kind: 'calcul' | 'orchestration' | 'connecteur';
  status: 'operationnel' | 'simule' | 'a_connecter';
}

export interface AgentMission {
  id: string;
  title: string;
  progress: number; // 0..100
  status: 'todo' | 'active' | 'waiting_human' | 'done' | 'blocked';
  simulated?: boolean;
}

export interface AgentActivity {
  id: string;
  timestamp: string;
  message: string;
  phase: CyclePhase;
  kind: 'info' | 'exchange' | 'validation' | 'warning' | 'resolved';
  simulated?: boolean;
}

export interface AgentDefinition {
  id: AgentId;
  index: number; // 0..11, 30° spacing
  name: string;
  shortName: string;
  role: string;
  pillar: AimePillar;
  color: string;
  accentTo: string;
  dependencies: AgentId[];
  state: AgentVisualState;
  progress: number; // 0..100
  summaryMetric: string;
  summaryLabel: string;
  missions: AgentMission[];
  tools: AgentTool[];
  memory: string[];
  permissions: PermissionRule[];
  activity: AgentActivity[];
}

export interface WeddingProfile {
  coupleNames: string;
  dateISO: string;
  dateLabel: string;
  venue: string;
  expectedGuests: number;
  budgetCap: number;
  cagnotteTarget: number;
  cateringPerGuest: number;
}

export interface TimelineEvent {
  id: string;
  title: string;
  startMinutes: number; // 0..1439 (minutes from 00:00)
  durationMinutes: number;
  zone: string;
  ownerAgent: AgentId;
  status: 'confirmed' | 'shifted' | 'pending';
  fixed?: boolean;
  minDurationMinutes?: number;
  contractLimitMinutes?: number;
  dependsOnEventIds?: string[];
  linkedVendorIds?: string[];
  linkedGuestGroup?: string;
}

export interface Guest {
  id: string;
  name: string;
  group: 'Famille Camille' | 'Famille Gabriel' | 'Amis' | 'Témoins';
  rsvp: 'confirmed' | 'pending' | 'declined';
  dietary: string;
  tableId: string | null;
}

export interface TablePlan {
  id: string;
  name: string;
  capacity: number;
  angleDeg: number; // polar placement around room
}

export interface BudgetLine {
  id: string;
  category: string;
  vendor: string;
  planned: number;
  actual: number;
  paid: number;
  perGuestUnit?: boolean;
}

export interface Contribution {
  id: string;
  contributor: string;
  amount: number;
  purpose: string;
  dateLabel: string;
  status: 'confirmed' | 'promised';
  simulated?: boolean;
}

export interface Vendor {
  id: string;
  name: string;
  specialty: string;
  status: 'confirmed' | 'delayed' | 'pending';
  delayMinutes: number;
  contact: string;
  amount: number;
}

export interface ContractDoc {
  id: string;
  title: string;
  vendorName: string;
  status: 'signed' | 'pending_signature' | 'due_soon';
  dueDate: string;
  amountDue: number;
}

export interface LogisticsLeg {
  id: string;
  label: string;
  timeMinutes: number;
  from: string;
  to: string;
  status: 'ready' | 'alert' | 'pending';
  dependency: string;
}

export interface MusicCue {
  id: string;
  title: string;
  moment: string;
  startMinutes: number;
  durationMinutes: number;
  energy: number; // 1..5
  performer: string;
}

export interface MessageDraft {
  id: string;
  recipient: string;
  channel: 'email' | 'sms' | 'whatsapp';
  subject: string;
  body: string;
  status: 'sent' | 'awaiting_approval' | 'draft';
  simulated: boolean;
}

export interface MemoryAsset {
  id: string;
  title: string;
  type: 'photo' | 'video' | 'audio' | 'note';
  author: string;
  dateLabel: string;
}

export interface SecurityCheck {
  id: string;
  label: string;
  category: 'permission' | 'rgpd' | 'doublon' | 'paiement' | 'urgence';
  status: 'ok' | 'attention' | 'blocked';
  detail: string;
}

export interface ValidationItem {
  id: string;
  agentId: AgentId;
  title: string;
  description: string;
  impact: string;
  severity: 'approval' | 'conflict';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  simulated?: boolean;
  actionType: 'notify_vendor' | 'notify_guests' | 'update_schedule' | 'allocate_funds' | 'rebalance_table';
  payload?: Record<string, string | number>;
}

export interface NeuralPulse {
  id: string;
  from: AgentId;
  to: AgentId;
  color: string;
  label: string;
  createdAt: number;
}

export interface EngineEvent {
  id: string;
  idempotencyKey: string;
  timestamp: string;
  source: AgentId | 'user' | 'ai';
  targets: AgentId[];
  phase: CyclePhase;
  message: string;
  simulated: boolean;
  costEstimateEur: number;
  status: 'ok' | 'retried' | 'blocked';
}

export type PreferenceStrength = 'indispensable' | 'souhaitable' | 'flexible' | 'exclu';

export interface DecisionPreference {
  id: string;
  domain: DependencyDomain;
  label: string;
  strength: PreferenceStrength;
  note: string;
  updatedAt: string;
  lockedEntityId?: string;
}

export interface WeddingDataState {
  profile: WeddingProfile;
  timeline: TimelineEvent[];
  guests: Guest[];
  tables: TablePlan[];
  budget: BudgetLine[];
  contributions: Contribution[];
  vendors: Vendor[];
  contracts: ContractDoc[];
  logistics: LogisticsLeg[];
  music: MusicCue[];
  messages: MessageDraft[];
  memories: MemoryAsset[];
  securityChecks: SecurityCheck[];
  preferences?: DecisionPreference[];
}

export type ScenarioId = 'guest_cancels' | 'vendor_delayed' | 'contribution_confirmed';

export interface ScenarioDefinition {
  id: ScenarioId;
  code: 'A' | 'B' | 'C';
  title: string;
  subtitle: string;
  chain: AgentId[];
}

export interface AIIntentResult {
  summary: string;
  targetAgents: AgentId[];
  cyclePhase: CyclePhase;
  proposedActions: Array<{
    agentId: AgentId;
    title: string;
    detail: string;
    requiresHumanValidation: boolean;
  }>;
  deterministicNotes: string[];
  mode: 'gemini' | 'deterministic' | 'error';
  errorMessage?: string;
}

export type AutomationLevel = 1 | 2 | 3;

export type PriorityKind = 'decision' | 'conflict' | 'mission' | 'deadline';

export interface PriorityItem {
  id: string;
  key: string;
  kind: PriorityKind;
  agentId: AgentId;
  relatedAgents: AgentId[];
  title: string;
  description: string;
  urgency: number; // 0..100
  financialImpactEur: number;
  deadlineLabel?: string;
  score: number; // deterministic composite score
  requiresHumanValidation: boolean;
  simulated: boolean;
  validationId?: string;
  autoExecutable?: boolean;
}

export type MemoryOrigin = 'user' | 'system' | 'simulation' | 'gemini';
export type MemoryValidationStatus = 'validated' | 'pending' | 'assumed' | 'obsolete';
export type EpistemicKind = 'fact' | 'forecast' | 'hypothesis';

export type DependencyDomain =
  | 'guests'
  | 'tables'
  | 'vendors'
  | 'contracts'
  | 'budget'
  | 'contributions'
  | 'timeline'
  | 'logistics'
  | 'music'
  | 'messages'
  | 'memories'
  | 'missions';

export interface MemoryHistoryEntry {
  at: string;
  origin: MemoryOrigin;
  previousValue: string;
  newValue: string;
  note: string;
}

export interface MemoryRecord {
  id: string;
  domain: DependencyDomain;
  label: string;
  value: string;
  origin: MemoryOrigin;
  updatedAt: string;
  validationStatus: MemoryValidationStatus;
  ownerAgent: AgentId;
  history: MemoryHistoryEntry[];
}

export type MemoryIssueKind = 'contradiction' | 'missing' | 'obsolete';

export interface MemoryIssue {
  id: string;
  kind: MemoryIssueKind;
  severity: 'attention' | 'critical';
  domain: DependencyDomain;
  agentId: AgentId;
  relatedAgents: AgentId[];
  title: string;
  detail: string;
  epistemic: EpistemicKind;
}

export interface MemoryReport {
  records: MemoryRecord[];
  issues: MemoryIssue[];
  contradictionsCount: number;
  missingCount: number;
  obsoleteCount: number;
  protectedCount: number; // validated items shielded from silent Gemini overwrite
  lastSyncedAt: string;
}

export interface ImpactNode {
  domain: DependencyDomain;
  agentId: AgentId;
  depth: number; // 0 = source, 1 = direct, >=2 = indirect
  reason: string;
}

export interface ImpactTrace {
  sourceDomain: DependencyDomain;
  sourceAgent: AgentId;
  direct: ImpactNode[];
  indirect: ImpactNode[];
  affectedAgents: AgentId[];
  linkedFormulaIds: string[];
  guardNote: string;
}

export interface PredictiveAlert {
  id: string;
  epistemic: EpistemicKind;
  severity: 'info' | 'attention' | 'critical';
  agentId: AgentId;
  relatedAgents: AgentId[];
  title: string;
  detail: string;
  metricLabel?: string;
  deadlineLabel?: string;
}

export type SimulationPresetId =
  | 'add_10_guests'
  | 'move_ceremony'
  | 'remove_vendor'
  | 'budget_minus_2000'
  | 'budget_plus_3000'
  | 'change_venue';

export interface SimulationImpactDimension {
  dimension: 'Financier' | 'Humain' | 'Temporel' | 'Logistique';
  currentValue: string;
  proposedValue: string;
  deltaLabel: string;
  severity: 'ok' | 'attention' | 'critical';
  note: string;
}

export interface SimulationComparison {
  id: SimulationPresetId;
  title: string;
  subtitle: string;
  affectedAgents: AgentId[];
  dimensions: SimulationImpactDimension[];
  warnings: string[];
  summary: string;
  applyLabel: string;
}

export interface UndoEntry {
  id: string;
  label: string;
  timestamp: string;
  previousWedding: WeddingDataState;
  previousValidations: ValidationItem[];
  sourceAgent?: AgentId;
}

export interface ConvergenceSummary {
  overallHealth: 'calm' | 'attention' | 'critical';
  headline: string;
  decisionsCount: number;
  conflictsCount: number;
  missionsCount: number;
  deadlinesCount: number;
  nextDeadline?: string;
  convergingAgents: AgentId[];
  priorities: PriorityItem[];
  predictiveAlerts: PredictiveAlert[];
  memoryIssuesCount: number;
  lastEvaluatedAt: string;
  localRuleRuns: number;
}

export type RosaceMode = 'global' | 'agent' | 'impact' | 'jour_j';

export type WeddingPhase = 'avant' | 'pendant' | 'apres';

export type LiveIncidentId =
  | 'ceremony_delay'
  | 'vendor_absent'
  | 'music_change'
  | 'weather_change'
  | 'duration_overrun';

export interface TemporalEventView {
  id: string;
  title: string;
  ownerAgent: AgentId;
  zone: string;
  plannedStartMinutes: number;
  plannedDurationMinutes: number;
  actualStartMinutes: number | null;
  recalculatedStartMinutes: number;
  recalculatedDurationMinutes: number;
  fixed: boolean;
  minDurationMinutes: number;
  contractLimitMinutes?: number;
  dependsOnEventIds: string[];
  linkedVendorNames: string[];
  linkedGuestGroup: string;
  status: 'upcoming' | 'active' | 'done' | 'delayed' | 'conflict' | 'compressed';
  deltaMinutes: number;
  constraintNote?: string;
  simulated: boolean;
}

export interface LiveIncidentDefinition {
  id: LiveIncidentId;
  shortLabel: string;
  title: string;
  description: string;
  sourceAgent: AgentId;
  targetEventId: string;
  delayMinutes: number;
}

export interface ReorganizationProposal {
  incidentId: LiveIncidentId;
  title: string;
  summary: string;
  affectedAgents: AgentId[];
  events: TemporalEventView[];
  conflicts: string[];
  preservedFixedConstraints: string[];
  draftMessage: {
    recipient: string;
    subject: string;
    body: string;
  };
  linkedFormulaId: string | null;
  requiresHumanValidation: true;
  simulated: true;
}

export interface LiveSimulationState {
  running: boolean;
  speed: 1 | 15 | 60 | 180;
  currentMinutes: number; // 0..1530 (wraps visually onto 1440 / 24h dial)
  weatherMode: 'sunny' | 'rain_plan_b';
  activeIncidents: LiveIncidentId[];
  eventDelaysMinutes: Record<string, number>;
  eventActualStarts: Record<string, number>;
  eventDurationOverrides: Record<string, number>;
  pendingProposal: ReorganizationProposal | null;
}

export interface PilotVerificationItem {
  incidentId: LiveIncidentId;
  title: string;
  passed: boolean;
  conflictsDetected: number;
  fixedPreserved: number;
  agentsMobilized: number;
  humanDecisionRequired: boolean;
  summary: string;
}

export interface PilotVerificationReport {
  testedAt: string;
  totalEventsChecked: number;
  items: PilotVerificationItem[];
  allPassed: boolean;
  simulated: true;
}

export interface MemoryOverrideMetadata {
  origin: MemoryOrigin;
  updatedAt: string;
  validationStatus: MemoryValidationStatus;
  history: MemoryHistoryEntry[];
}

export interface EngineSnapshot {
  agents: Record<AgentId, AgentDefinition>;
  wedding: WeddingDataState;
  validations: ValidationItem[];
  events: EngineEvent[];
  pulses: NeuralPulse[];
  activePhase: CyclePhase | null;
  activeScenario: ScenarioId | null;
  automationLevel: AutomationLevel;
  seenKeys: string[];
  totalSimulatedCostEur: number;
  aiCallsCount: number;
  localRuleRuns: number;
  memoryMeta?: Record<string, MemoryOverrideMetadata>;
  lastImpactedAgents?: AgentId[];
  autopilot?: AutopilotSnapshotState;
  synapse?: SynapseSnapshotState;
}

export type AutopilotAuthClass =
  | 'interne_reversible'
  | 'proposition'
  | 'decision_humaine'
  | 'action_externe_bloquee';

export type AutopilotPhase =
  | 'Observer'
  | 'Comprendre'
  | 'Anticiper'
  | 'Simuler'
  | 'Converger'
  | 'Agir'
  | 'Vérifier';

export interface AutopilotGoal {
  id: string;
  agentId: AgentId;
  label: string;
  metricLabel: string;
  progressPct: number; // 0..100
  status: 'ok' | 'attention' | 'critical';
  targetNote: string;
}

export interface AutopilotMission {
  id: string;
  goalId: string;
  title: string;
  detail: string;
  agentId: AgentId;
  dependsOnAgents: AgentId[];
  authClass: AutopilotAuthClass;
  status: 'queued' | 'auto_done' | 'awaiting_human' | 'blocked_external' | 'failed_escalated';
  deadlineLabel?: string;
  retryCount: number;
  maxRetries: number;
  idempotencyKey: string;
  resolutionHint?: string;
}

export interface AutopilotLogEntry {
  id: string;
  at: string;
  trigger: string;
  phases: Array<{ phase: AutopilotPhase; note: string; durationMs: number }>;
  authClass: AutopilotAuthClass;
  outcome: 'auto_executed' | 'proposed' | 'escalated_human' | 'blocked_external' | 'paused_skipped' | 'deduplicated' | 'retry_failed';
  summary: string;
  agentsMobilized: AgentId[];
  reversible: boolean;
  aiCallsCount: 0;
  totalDurationMs: number;
}

export interface AutopilotSnapshotState {
  paused: boolean;
  lastRunAt: string | null;
  totalCycles: number;
  goals: AutopilotGoal[];
  missions: AutopilotMission[];
  history: AutopilotLogEntry[];
  processedKeys: string[];
  pendingTriggers: string[];
  blockedExternalCount: number;
}

export type SynapseQualification =
  | 'simulee'
  | 'proposition_validee'
  | 'reel_verifie';

export interface SynapseFeatureVector {
  problemType: string;
  guestBucket: 'petit' | 'moyen' | 'grand' | 'tres_grand';
  overBudget: boolean;
  hasSignedContracts: boolean;
  delayMinutes: number;
  delayedVendorsCount: number;
  missingDataCount: number;
}

export interface SynapseExperience {
  id: string;
  projectId: string;
  signature: string;
  features: SynapseFeatureVector;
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
  observedOutcome: string | null;
  outcomeVariance: string | null;
  reuseConditions: string[];
  reliability: number; // 0..100 deterministic trust score
  qualification: SynapseQualification;
  status: 'active' | 'failed' | 'incompatible';
  provenance: 'convergence' | 'autopilot' | 'jumeau' | 'genesis' | 'manuel';
  recordedAt: string;
  reuseCount: number;
}

export interface SynapseGenericMethod {
  id: string;
  schemaVersion: '1.0.0';
  signature: string;
  problemType: string;
  guestBucket: SynapseFeatureVector['guestBucket'];
  preferredProfileLabel: string;
  priorityAgents: AgentId[];
  capabilitiesUsed: string[];
  reuseConditions: string[];
  reliability: number;
  qualification: Exclude<SynapseQualification, 'simulee'>;
  sampleCount: number;
  updatedAt: string;
}

export interface SynapseSnapshotState {
  experiences: SynapseExperience[];
  genericMethods: SynapseGenericMethod[];
  totalReuses: number;
  totalRejectedReuses: number;
  lastUpdatedAt: string | null;
}


