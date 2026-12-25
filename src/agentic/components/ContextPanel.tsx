import { useState } from 'react';
import { X, Check, AlertTriangle, ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';
import { AGENT_STATE_META } from '../design/tokens';
import { humanName } from '@/lib/wedding/words';
import { AgentIcon } from './AgentIcons';
import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  formatEur,
} from '../engine/calculations';
import { formatMinutes } from '../engine/radial';
import {
  computeExplicitAgentMetric,
  METRIC_CATEGORY_LABEL,
} from '../engine/metrics';
import {
  AgentDefinition,
  AgentId,
  PermissionMode,
  ValidationItem,
  WeddingDataState,
} from '../engine/types';

export type AgentTab = 'apercu' | 'actions' | 'historique';

interface ContextPanelProps {
  agent: AgentDefinition;
  allAgents: Record<AgentId, AgentDefinition>;
  wedding: WeddingDataState;
  validations: ValidationItem[];
  activeTab: AgentTab;
  isExpandedDetail: boolean;
  onTabChange: (tab: AgentTab) => void;
  onToggleExpandDetail: () => void;
  onClose: () => void;
  onSelectAgent: (id: AgentId) => void;
  onToggleGuestRsvp: (guestId: string) => void;
  onShiftTimelineEvent: (eventId: string, deltaMinutes: number) => void;
  onToggleVendorStatus: (vendorId: string) => void;
  onToggleContractStatus: (contractId: string) => void;
  onResolveValidation: (validationId: string, decision: 'approved' | 'rejected') => void;
  onUpdatePermission: (agentId: AgentId, permId: string, mode: PermissionMode) => void;
  onAddSimulatedContribution: () => void;
  selectedElementId?: string | null;
}

/**
 * Non-overlapping contextual panel rendered strictly inside Zone 2 below (or beside)
 * the always-visible Rosace. Uses plain, human-friendly tabs: Aperçu, Actions, Historique.
 */
export function ContextPanel({
  agent,
  allAgents,
  wedding,
  validations,
  activeTab,
  isExpandedDetail,
  onTabChange,
  onToggleExpandDetail,
  onClose,
  onSelectAgent,
  onToggleGuestRsvp,
  onShiftTimelineEvent,
  onToggleVendorStatus,
  onToggleContractStatus,
  onResolveValidation,
  onUpdatePermission,
  onAddSimulatedContribution,
  selectedElementId = null,
}: ContextPanelProps) {
  const [guestFilter, setGuestFilter] = useState<'all' | 'confirmed' | 'pending' | 'declined'>('all');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const meta = AGENT_STATE_META[agent.state];
  const explicitMetric = computeExplicitAgentMetric(agent.id, wedding);
  const agentValidations = validations.filter((v) => v.agentId === agent.id && v.status === 'pending');

  const renderOverviewData = () => {
    switch (agent.id) {
      case 'planning':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.timeline.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{ev.title}</p>
                  <p className="text-xs text-[var(--text-muted)] aime-tabular">
                    <span className="font-mono">{formatMinutes(ev.startMinutes)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ev.durationMinutes} min</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ev.zone}</span>
                    {ev.status === 'shifted' && (
                      <span className="text-[#C96D07] dark:text-[#FBBF24]"> · Décalé</span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onShiftTimelineEvent(ev.id, 15)}
                  className="min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
                >
                  +15 min
                </button>
              </div>
            ))}
          </div>
        );

      case 'invites': {
        const stats = computeGuestStats(wedding);
        const baseFiltered = wedding.guests.filter((g) => (guestFilter === 'all' ? true : g.rsvp === guestFilter));
        const selectedGuest = selectedElementId
          ? wedding.guests.find((g) => g.id === selectedElementId)
          : undefined;
        const filtered = selectedGuest && !baseFiltered.slice(0, 20).some((g) => g.id === selectedGuest.id)
          ? [selectedGuest, ...baseFiltered.slice(0, 19)]
          : baseFiltered.slice(0, 20);
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] aime-tabular">
              <span>{stats.confirmed} confirmés</span>
              <span aria-hidden="true">·</span>
              <span>{stats.pending} en attente</span>
              <span aria-hidden="true">·</span>
              <span>{stats.declined} déclinés</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
              {(['all', 'confirmed', 'pending', 'declined'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setGuestFilter(f)}
                  className={`flex-1 min-h-[32px] rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                    guestFilter === f
                      ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {f === 'all' ? 'Tous' : f === 'confirmed' ? 'Confirmés' : f === 'pending' ? 'Attente' : 'Déclinés'}
                </button>
              ))}
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((g) => {
                const isSel = selectedElementId === g.id;
                return (
                <div
                  key={g.id}
                  className={`flex items-center justify-between gap-2 py-2.5 px-1.5 rounded-lg transition ${
                    isSel ? 'bg-[#61E9C8]/12 ring-1 ring-[#61E9C8]/40' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{g.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {g.group} · {g.dietary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleGuestRsvp(g.id)}
                    className="min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
                  >
                    {g.rsvp === 'confirmed' ? 'Confirmé' : g.rsvp === 'pending' ? 'En attente' : 'Décliné'}
                  </button>
                </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'placement': {
        const tables = computeTableStats(wedding);
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {tables.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{t.name}</p>
                  <p className="text-xs text-[var(--text-muted)] aime-tabular">
                    {t.occupied}/{t.capacity} places occupées · {t.free} libre(s)
                  </p>
                </div>
                <span className="font-mono text-xs font-medium text-[var(--text-secondary)] aime-tabular">
                  {Math.round((t.occupied / t.capacity) * 100)}%
                </span>
              </div>
            ))}
          </div>
        );
      }

      case 'budget': {
        const totals = computeBudgetTotals(wedding);
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Enveloppe</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] aime-tabular">{formatEur(totals.cap)}</p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Engagé</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] aime-tabular">{formatEur(totals.actual)}</p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Reste</p>
                <p
                  className={`text-sm font-semibold aime-tabular ${
                    totals.overBudget ? 'text-[#C92A2A] dark:text-[#FB7185]' : 'text-[#0E7C6B] dark:text-[#61E9C8]'
                  }`}
                >
                  {formatEur(totals.remaining)}
                </p>
              </div>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {wedding.budget.map((line) => (
                <div key={line.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{line.category}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {line.vendor} · réglé {formatEur(line.paid)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right aime-tabular">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{formatEur(line.actual)}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">prévu {formatEur(line.planned)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'cagnotte': {
        const totals = computeCagnotteTotals(wedding);
        return (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Confirmé (simulé)</p>
                <p className="text-lg font-semibold text-[var(--text-primary)] aime-tabular">{formatEur(totals.confirmed)}</p>
              </div>
              <p className="text-xs text-[var(--text-secondary)] aime-tabular">
                {totals.progress}% · cible {formatEur(totals.target)}
              </p>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {wedding.contributions.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{c.contributor}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {c.purpose} · {c.dateLabel} · {c.status === 'confirmed' ? 'Confirmée' : 'Promise'}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-medium text-[var(--text-primary)] aime-tabular">
                    {formatEur(c.amount)}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={onAddSimulatedContribution}
              className="min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
            >
              Simuler une contribution (+500 €)
            </button>
          </div>
        );
      }

      case 'prestataires':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.vendors.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{v.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {v.specialty} · {v.contact}
                    {v.delayMinutes > 0 && ` · +${v.delayMinutes} min`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleVendorStatus(v.id)}
                  className="min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] whitespace-nowrap"
                >
                  {v.status === 'confirmed' ? 'Confirmé' : v.status === 'delayed' ? 'En retard' : 'En attente'}
                </button>
              </div>
            ))}
          </div>
        );

      case 'contrats': {
        const totals = computeContractTotals(wedding);
        return (
          <div className="space-y-2.5">
            <p className="text-xs text-[var(--text-secondary)] aime-tabular">
              {totals.signed}/{totals.total} signés · {formatEur(totals.amountDue)} d’échéances restantes
            </p>
            <div className="divide-y divide-[var(--border-subtle)]">
              {wedding.contracts.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{doc.title}</p>
                    <p className="text-xs text-[var(--text-muted)] aime-tabular">
                      {doc.dueDate} · {formatEur(doc.amountDue)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleContractStatus(doc.id)}
                    className="min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] whitespace-nowrap"
                  >
                    {doc.status === 'signed' ? 'Signé' : doc.status === 'due_soon' ? 'Échéance' : 'À signer'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'logistique':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.logistics.map((leg) => (
              <div key={leg.id} className="py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{leg.label}</p>
                  <span className="font-mono text-xs text-[var(--text-secondary)] aime-tabular">
                    {formatMinutes(leg.timeMinutes)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {leg.from} → {leg.to} · {leg.dependency}
                  {leg.status === 'alert' && ' · Attention'}
                </p>
              </div>
            ))}
          </div>
        );

      case 'musique':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.music.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{m.title}</p>
                  <p className="text-xs text-[var(--text-muted)] aime-tabular">
                    {m.moment} · {formatMinutes(m.startMinutes)} · {m.durationMinutes} min · {m.performer}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-[var(--text-secondary)] aime-tabular">
                  {m.energy}/5
                </span>
              </div>
            ))}
          </div>
        );

      case 'communication':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.messages.map((msg) => (
              <div key={msg.id} className="py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{msg.subject}</p>
                  <span className="shrink-0 text-[11px] font-medium text-[var(--text-muted)]">
                    {msg.status === 'sent' ? 'Simulé envoyé' : 'À valider'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {msg.recipient} · {msg.channel.toUpperCase()}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{msg.body}</p>
              </div>
            ))}
          </div>
        );

      case 'souvenirs':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.memories.map((mem) => (
              <div key={mem.id} className="py-2.5">
                <p className="text-sm font-medium text-[var(--text-primary)]">{mem.title}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {mem.type} · {mem.author} · {mem.dateLabel}
                </p>
              </div>
            ))}
          </div>
        );

      case 'securite':
        return (
          <div className="divide-y divide-[var(--border-subtle)]">
            {wedding.securityChecks.map((check) => (
              <div key={check.id} className="py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{check.label}</p>
                  <span
                    className={`shrink-0 text-xs font-medium ${
                      check.status === 'ok'
                        ? 'text-[#0E7C6B] dark:text-[#61E9C8]'
                        : 'text-[#C96D07] dark:text-[#FBBF24]'
                    }`}
                  >
                    {check.status === 'ok' ? 'Conforme' : 'Attention'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{check.detail}</p>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <section
      aria-label={`Détails — ${agent.name}`}
      className="aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl"
    >
      {/* Compact Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
            style={{ borderColor: agent.color, color: agent.color }}
          >
            <AgentIcon id={agent.id} size={17} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
              {humanName(agent.name)}
            </h2>
            <p className="truncate text-[11px] text-[var(--text-muted)] aime-tabular">
              {METRIC_CATEGORY_LABEL[explicitMetric.category]} · {explicitMetric.valueLabel} · {meta.symbol} {meta.label}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggleExpandDetail}
            aria-label={isExpandedDetail ? 'Agrandir la rosace' : 'Agrandir le panneau'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:hidden"
          >
            {isExpandedDetail ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Revenir à la rosace globale"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Simplified 3-tab navigation: Aperçu / Actions / Historique */}
      <div className="shrink-0 px-4 pt-2.5 pb-2">
        <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
          {([
            ['apercu', 'Aperçu'],
            ['actions', agentValidations.length > 0 ? `Actions (${agentValidations.length})` : 'Actions'],
            ['historique', 'Historique'],
          ] as Array<[AgentTab, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                activeTab === key
                  ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Exclusively scrollable body inside Zone 2 */}
      <div className="aime-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {activeTab === 'apercu' && (
          <div className="space-y-3 pt-1">
            {/* Explicit metric formula & source banner */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/55 px-3 py-2 text-[11px]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{explicitMetric.label}</span>
                <span className="font-mono font-semibold text-[var(--text-primary)] aime-tabular">
                  {explicitMetric.valueLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[var(--text-muted)]">
                Calcul : {explicitMetric.formula} · Source : {explicitMetric.source}
              </p>
              {selectedElementId && (
                <p className="mt-1 font-mono text-[10px] font-semibold text-[#0E7C6B] dark:text-[#61E9C8]">
                  Élément sélectionné depuis l’instrument : {selectedElementId}
                </p>
              )}
            </div>
            {renderOverviewData()}
            <div className="border-t border-[var(--border-subtle)] pt-3">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">Voir aussi</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {agent.dependencies.map((depId) => (
                  <button
                    key={depId}
                    type="button"
                    onClick={() => onSelectAgent(depId)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
                  >
                    <AgentIcon id={depId} size={13} />
                    {humanName(allAgents[depId].name)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="space-y-4 pt-1">
            {agentValidations.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#C96D07] dark:text-[#FBBF24]">
                  À vous de choisir
                </h3>
                {agentValidations.map((val) => (
                  <div
                    key={val.id}
                    className="space-y-2 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/6 p-3"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C96D07] dark:text-[#FBBF24]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">{val.title}</p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{val.description}</p>
                        {val.simulated && (
                          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Simulation — aucune action externe réelle</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pl-5">
                      <button
                        type="button"
                        onClick={() => onResolveValidation(val.id, 'approved')}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-3 py-1 text-xs font-medium text-[var(--surface-solid)] transition hover:opacity-90 whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" /> Valider
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveValidation(val.id, 'rejected')}
                        className="min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] whitespace-nowrap"
                      >
                        Refuser
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-muted)]">Tâches en cours</h3>
              <div className="mt-1 divide-y divide-[var(--border-subtle)]">
                {agent.missions.map((m) => (
                  <div key={m.id} className="py-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{m.title}</p>
                      <span className="font-mono text-xs text-[var(--text-secondary)] aime-tabular">{m.progress}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${m.progress}%`, backgroundColor: agent.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'historique' && (
          <div className="space-y-4 pt-1">
            <div className="divide-y divide-[var(--border-subtle)]">
              {agent.activity.map((act) => (
                <div key={act.id} className="py-2.5">
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">{act.message}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                    {act.timestamp}
                    {act.simulated ? ' · simulé' : ' · réel local'}
                  </p>
                </div>
              ))}
            </div>

            {/* Technical memory, tools & permissions neatly tucked into Advanced Settings */}
            <div className="border-t border-[var(--border-subtle)] pt-3">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex min-h-[38px] w-full items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <span>Réglages avancés (mémoire & permissions)</span>
                {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showAdvanced && (
                <div className="mt-3 space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold text-[var(--text-muted)]">Mémoire de l’agent</p>
                    <ul className="mt-1.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
                      {agent.memory.map((item, i) => (
                        <li key={i} className="border-b border-[var(--border-subtle)] pb-1.5">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[var(--text-muted)]">Autorisations</p>
                    <div className="mt-1.5 divide-y divide-[var(--border-subtle)]">
                      {agent.permissions.map((perm) => (
                        <div key={perm.id} className="space-y-1.5 py-2.5">
                          <p className="text-xs font-medium text-[var(--text-primary)]">{perm.action}</p>
                          <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-0.5">
                            {(['auto', 'validation', 'bloque'] as PermissionMode[]).map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => onUpdatePermission(agent.id, perm.id, mode)}
                                className={`flex-1 min-h-[30px] rounded-md px-2 py-1 text-[11px] font-medium transition whitespace-nowrap ${
                                  perm.mode === mode
                                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                                    : 'text-[var(--text-secondary)]'
                                }`}
                              >
                                {mode === 'auto' ? 'Auto' : mode === 'validation' ? 'Valider' : 'Bloqué'}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
