import { AGENT_STATE_META, PILLAR_LABELS } from '../design/tokens';
import { AGENT_ORDER, SCENARIOS } from '../data/demoWedding';
import { AgentId, EngineSnapshot, ScenarioId } from '../engine/types';
import { AgentIcon } from './AgentIcons';
import { humanName } from '@/lib/wedding/words';

interface LinearViewProps {
  snapshot: EngineSnapshot;
  onSelectAgent: (id: AgentId) => void;
  onRunScenario: (id: ScenarioId) => void;
  onExitLinear: () => void;
}

/**
 * Accessible linear alternative to the radial SVG rosace for screen readers
 * and keyboard-first navigation.
 */
export function LinearView({
  snapshot,
  onSelectAgent,
  onRunScenario,
  onExitLinear,
}: LinearViewProps) {
  return (
    <main className="aime-scroll mx-auto h-full w-full max-w-4xl overflow-y-auto px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            {snapshot.wedding.profile.coupleNames} — Vue linéaire accessible
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {snapshot.wedding.profile.dateLabel} · {snapshot.wedding.profile.venue} · Données simulées de démonstration
          </p>
        </div>
        <button
          type="button"
          onClick={onExitLinear}
          className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
        >
          Revenir à la rosace
        </button>
      </div>

      <section aria-labelledby="agents-heading" className="mt-6">
        <h2 id="agents-heading" className="text-sm font-semibold text-[var(--text-muted)]">
          Douze agents spécialisés
        </h2>
        <div className="mt-2 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {AGENT_ORDER.map((id) => {
            const agent = snapshot.agents[id];
            const meta = AGENT_STATE_META[agent.state];
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onExitLinear();
                  onSelectAgent(id);
                }}
                className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition hover:bg-[var(--surface-muted)]/50 px-2 rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span style={{ color: agent.color }}>
                    <AgentIcon id={id} size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{humanName(agent.name)}</p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {PILLAR_LABELS[agent.pillar]} · {meta.symbol} {meta.label} · {agent.role}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right aime-tabular">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{agent.summaryMetric}</p>
                  <p className="text-xs text-[var(--text-muted)]">{agent.summaryLabel} · {agent.progress}%</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="scenarios-heading" className="mt-8">
        <h2 id="scenarios-heading" className="text-sm font-semibold text-[var(--text-muted)]">
          Scénarios de réaction en chaîne (simulés)
        </h2>
        <div className="mt-2 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {SCENARIOS.map((sc) => (
            <div key={sc.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Scénario {sc.code} · {sc.title}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{sc.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onExitLinear();
                  onRunScenario(sc.id);
                }}
                className="shrink-0 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                Exécuter
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
