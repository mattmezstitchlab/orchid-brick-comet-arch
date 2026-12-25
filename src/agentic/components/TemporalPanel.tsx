import { useState } from 'react';
import {
  Check,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  LIVE_INCIDENTS,
  buildWeddingPhasesSummary,
  getLiveClockSummary,
} from '../engine/temporalEngine';
import { formatMinutes } from '../engine/radial';
import {
  AgentDefinition,
  AgentId,
  EngineSnapshot,
  LiveIncidentId,
  LiveSimulationState,
  PilotVerificationReport,
  TemporalEventView,
  WeddingPhase,
} from '../engine/types';

interface TemporalPanelProps {
  snapshot: EngineSnapshot;
  agents: Record<AgentId, AgentDefinition>;
  liveState: LiveSimulationState;
  temporalEvents: TemporalEventView[];
  verificationReport: PilotVerificationReport | null;
  onToggleRun: () => void;
  onResetLive: () => void;
  onChangeSpeed: (speed: LiveSimulationState['speed']) => void;
  onScrubMinutes: (minutes: number) => void;
  onTriggerIncident: (id: LiveIncidentId) => void;
  onAcceptProposal: () => void;
  onRejectProposal: () => void;
  onRunVerification: () => void;
  onSelectAgent: (id: AgentId) => void;
  onClose: () => void;
}

const SPEEDS: Array<LiveSimulationState['speed']> = [1, 15, 60, 180];

/**
 * In-flow Zone 2 panel for Temporal Intelligence:
 * Avant / Pendant (Jour J Live) / Après, 5 testable simulated incidents,
 * constraint-aware reorganization proposals, and accelerated pilot verification.
 */
export function TemporalPanel({
  snapshot,
  agents,
  liveState,
  temporalEvents,
  verificationReport,
  onToggleRun,
  onResetLive,
  onChangeSpeed,
  onScrubMinutes,
  onTriggerIncident,
  onAcceptProposal,
  onRejectProposal,
  onRunVerification,
  onSelectAgent,
  onClose,
}: TemporalPanelProps) {
  const [phase, setPhase] = useState<WeddingPhase>('pendant');
  const phases = buildWeddingPhasesSummary(snapshot);
  const clock = getLiveClockSummary(temporalEvents, liveState.currentMinutes);

  return (
    <section
      aria-label="Orchestration temporelle Avant, Pendant et Après"
      className="aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            Jour J · {clock.clockLabel}
          </h2>
          <p className="truncate text-[11px] text-[var(--text-muted)] aime-tabular">
            Simulation — aucun événement réel · {clock.next ? `Prochain dans ${clock.remainingToNextLabel}` : 'Fin de journée'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l’orchestration temporelle"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 3 Wedding Periods Switcher */}
      <div className="shrink-0 border-b border-[var(--border-subtle)] px-3 py-2">
        <div
          role="tablist"
          aria-label="Périodes du mariage"
          className="flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5"
        >
          {(['avant', 'pendant', 'apres'] as WeddingPhase[]).map((p) => (
            <button
              key={p}
              role="tab"
              type="button"
              aria-selected={phase === p}
              onClick={() => setPhase(p)}
              className={`min-h-[32px] flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition whitespace-nowrap ${
                phase === p
                  ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {phases[p].label}
            </button>
          ))}
        </div>
      </div>

      {/* Solely scrollable body */}
      <div className="aime-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {/* === AVANT === */}
        {phase === 'avant' && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">{phases.avant.subtitle}</p>
            <div className="grid grid-cols-2 gap-2">
              {phases.avant.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2">
                  <p className="text-[11px] text-[var(--text-muted)]">{m.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] aime-tabular">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {snapshot.wedding.contracts.filter((c) => c.status !== 'signed').map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--text-primary)]">{c.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">Échéance : {c.dueDate}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectAgent('contrats')}
                    className="shrink-0 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Voir
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === APRÈS === */}
        {phase === 'apres' && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">{phases.apres.subtitle}</p>
            <div className="grid grid-cols-2 gap-2">
              {phases.apres.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2">
                  <p className="text-[11px] text-[var(--text-muted)]">{m.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] aime-tabular">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {snapshot.wedding.memories.map((mem) => (
                <div key={mem.id} className="flex items-baseline justify-between gap-2 py-2 text-xs">
                  <span className="truncate font-medium text-[var(--text-primary)]">{mem.title}</span>
                  <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                    {mem.author} · {mem.dateLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === PENDANT : JOUR J LIVE === */}
        {phase === 'pendant' && (
          <>
            {/* Clock playback controls */}
            <div className="space-y-2.5 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleRun}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90"
                  >
                    {liveState.running ? (
                      <>
                        <Pause className="h-3.5 w-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> Lecture
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onResetLive}
                    aria-label="Réinitialiser la simulation Jour J"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5">
                  {SPEEDS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onChangeSpeed(spd)}
                      className={`min-h-[28px] rounded-md px-2 text-[11px] font-mono font-medium transition ${
                        liveState.speed === spd
                          ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <input
                  type="range"
                  min={540}
                  max={1530}
                  step={5}
                  value={liveState.currentMinutes}
                  onChange={(e) => onScrubMinutes(Number(e.target.value))}
                  aria-label="Position horaire du Jour J simulé"
                  className="w-full accent-[#50BFFF]"
                />
                <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)] aime-tabular">
                  <span>09h00</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {clock.clockLabel} · {clock.active ? clock.active.title : 'Transition'}
                  </span>
                  <span>01h30</span>
                </div>
              </div>
            </div>

            {/* Pending Reorganization Proposal BEFORE validation */}
            {liveState.pendingProposal && (
              <div className="space-y-2 rounded-xl border border-[#C96D07]/40 dark:border-[#FBBF24]/40 bg-[var(--surface-muted)] p-3">
                <p className="text-[11px] font-semibold text-[#C96D07] dark:text-[#FBBF24]">
                  Réorganisation proposée (simulation)
                </p>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {liveState.pendingProposal.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {liveState.pendingProposal.summary}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Agents mobilisés :{' '}
                  {liveState.pendingProposal.affectedAgents.map((id) => agents[id].shortName).join(', ')}
                </p>
                {liveState.pendingProposal.conflicts.length > 0 && (
                  <div className="space-y-0.5 text-[11px] text-[#C92A2A] dark:text-[#FB7185]">
                    {liveState.pendingProposal.conflicts.map((c, idx) => (
                      <p key={idx}>{c}</p>
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-[var(--text-muted)]">
                  Brouillon préparé (non envoyé) : « {liveState.pendingProposal.draftMessage.subject} »
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={onAcceptProposal}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90"
                  >
                    <Check className="h-3.5 w-3.5" /> Valider
                  </button>
                  <button
                    type="button"
                    onClick={onRejectProposal}
                    className="min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                  >
                    Refuser
                  </button>
                </div>
              </div>
            )}

            {/* 5 Testable Real-Time Incidents */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Tester un imprévu (simulé)
                </h3>
                <button
                  type="button"
                  onClick={onRunVerification}
                  className="text-[11px] font-medium text-[#0E7C6B] dark:text-[#61E9C8] hover:underline"
                >
                  Vérifier les 5 scénarios
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LIVE_INCIDENTS.map((inc) => {
                  const applied = liveState.activeIncidents.includes(inc.id);
                  return (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => onTriggerIncident(inc.id)}
                      className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-medium transition whitespace-nowrap ${
                        applied
                          ? 'border-[#C96D07] dark:border-[#FBBF24] text-[#C96D07] dark:text-[#FBBF24]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {inc.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Verification report */}
            {verificationReport && (
              <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] p-3">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#0E7C6B] dark:text-[#61E9C8]" />
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Test accéléré ({verificationReport.testedAt}) · {verificationReport.allPassed ? 'Cohérent' : 'À vérifier'}
                  </p>
                </div>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {verificationReport.items.map((item) => (
                    <div key={item.incidentId} className="py-1.5 text-[11px]">
                      <p className="font-medium text-[var(--text-primary)]">
                        {item.title} · <span className="text-[var(--text-muted)]">{item.summary}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Schedule table: Planned vs Actual vs Recalculated */}
            <div className="space-y-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Programme & contraintes ({temporalEvents.length})
              </h3>
              <div className="divide-y divide-[var(--border-subtle)]">
                {temporalEvents.map((ev) => (
                  <div key={ev.id} className="py-2.5 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectAgent(ev.ownerAgent)}
                        className="truncate text-left font-semibold text-[var(--text-primary)] hover:underline"
                      >
                        {ev.title}
                      </button>
                      <span
                        className={`shrink-0 font-mono text-[11px] font-semibold aime-tabular ${
                          ev.status === 'conflict'
                            ? 'text-[#C92A2A] dark:text-[#FB7185]'
                            : ev.status === 'delayed' || ev.status === 'compressed'
                            ? 'text-[#C96D07] dark:text-[#FBBF24]'
                            : ev.status === 'active'
                            ? 'text-[#0E7C6B] dark:text-[#61E9C8]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {formatMinutes(ev.recalculatedStartMinutes % 1440)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)] aime-tabular">
                      Prévu {formatMinutes(ev.plannedStartMinutes)}
                      {ev.actualStartMinutes !== null && (
                        <> · Réel {formatMinutes(ev.actualStartMinutes % 1440)}</>
                      )}
                      {ev.deltaMinutes !== 0 && <> · Écart +{ev.deltaMinutes} min</>}
                      {ev.fixed && <> · Horaire fixe</>}
                      {ev.contractLimitMinutes && <> · Limite {formatMinutes(ev.contractLimitMinutes % 1440)}</>}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {ev.zone} · {ev.linkedVendorNames.join(', ') || ev.linkedGuestGroup}
                    </p>
                    {ev.constraintNote && (
                      <p
                        className={`mt-0.5 text-[11px] font-medium ${
                          ev.status === 'conflict'
                            ? 'text-[#C92A2A] dark:text-[#FB7185]'
                            : 'text-[#C96D07] dark:text-[#FBBF24]'
                        }`}
                      >
                        {ev.constraintNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
