import React, { useEffect, useMemo, useState } from 'react';
import { Download, FolderOpen, Pencil, Plus, Trash2, Check, X } from 'lucide-react';
import { formatEur } from '../engine/calculations';
import { TwinRosaceSummary } from '../engine/consequenceSimulator';
import {
  GenesisBriefInput,
  GenesisEpistemicStatus,
  GenesisScenarioId,
  composeGenesisPlan,
} from '../engine/genesisEngine';
import { DecisionPreference } from '../engine/types';
import { WeddingProjectRecord, exportProjectAsJSON } from '../engine/projectFactory';
import { sealAimeArchive } from '../services/portableArchive';

interface ProjectPanelProps {
  projects: WeddingProjectRecord[];
  activeProjectId: string;
  onCreateProject: (
    input: GenesisBriefInput,
    scenarioId?: GenesisScenarioId,
    acceptedPreferences?: DecisionPreference[]
  ) => void;
  onPreviewGenesis?: (summary: TwinRosaceSummary | null) => void;
  onSwitchProject: (id: string) => void;
  onRenameProject: (id: string, nextName: string) => void;
  onDeleteProject: (id: string) => void;
}

const STATUS_META: Record<GenesisEpistemicStatus, { label: string; cls: string }> = {
  confirme: { label: 'Confirmé', cls: 'text-[#0E7C6B] dark:text-[#61E9C8]' },
  deduit: { label: 'Déduit', cls: 'text-[#1D6FBF] dark:text-[#50BFFF]' },
  propose: { label: 'Proposé', cls: 'text-[#6E45D1] dark:text-[#B5A2FF]' },
  manquant: { label: 'Manquant', cls: 'text-[#C96D07] dark:text-[#FBBF24]' },
};

/**
 * In-flow Zone 2 AIME GENESIS manager inside the existing + capsule:
 * - Free-text human intention + optional progressive details (0 Gemini calls)
 * - Epistemic breakdown across 12 dimensions (confirmé / déduit / proposé / manquant)
 * - 3 comparable scenarios (Économique / Équilibré / Expérience prioritaire)
 * - High-impact progressive questions & accept/refuse proposed preferences
 * - Activates AIME AUTOPILOT cleanly upon validation (0 fake records)
 */
export function ProjectPanel({
  projects,
  activeProjectId,
  onCreateProject,
  onPreviewGenesis,
  onSwitchProject,
  onRenameProject,
  onDeleteProject,
}: ProjectPanelProps) {
  const [view, setView] = useState<'create' | 'list'>('create');
  const [rawIntent, setRawIntent] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [coupleNames, setCoupleNames] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [venue, setVenue] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [budgetCap, setBudgetCap] = useState('');
  const [preferences, setPreferences] = useState('');
  const [nonNegotiables, setNonNegotiables] = useState('');
  const [selectedScenario, setSelectedScenario] = useState<GenesisScenarioId>('equilibre');
  const [rejectedLabels, setRejectedLabels] = useState<string[]>([]);
  const [showBlueprints, setShowBlueprints] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const briefInput: GenesisBriefInput = useMemo(
    () => ({
      rawIntent,
      coupleNames,
      dateLabel,
      venue,
      guestCount: guestCount ? Number(guestCount) : null,
      budgetCap: budgetCap ? Number(budgetCap) : null,
      preferences,
      nonNegotiables,
      rejectedPreferenceLabels: rejectedLabels,
    }),
    [rawIntent, coupleNames, dateLabel, venue, guestCount, budgetCap, preferences, nonNegotiables, rejectedLabels]
  );

  const genesis = useMemo(() => composeGenesisPlan(briefInput), [briefInput]);

  // Drive the existing Rosace Impact mode live while composing a new wedding
  useEffect(() => {
    if (view === 'create' && (rawIntent.trim() || guestCount || budgetCap || coupleNames.trim())) {
      onPreviewGenesis?.(genesis.rosaceSummary);
    } else if (view !== 'create') {
      onPreviewGenesis?.(null);
    }
  }, [view, rawIntent, guestCount, budgetCap, coupleNames, genesis.rosaceSummary, onPreviewGenesis]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const acceptedPrefs: DecisionPreference[] = genesis.proposedPreferences.map((p) => ({
      id: p.id,
      domain: p.domain,
      label: p.label,
      strength: p.origin === 'confirme' ? p.strength : 'souhaitable',
      note: p.note,
      updatedAt: new Date().toISOString().slice(0, 10),
    }));
    onCreateProject(briefInput, selectedScenario, acceptedPrefs);
    setRawIntent('');
    setCoupleNames('');
    setDateLabel('');
    setVenue('');
    setGuestCount('');
    setBudgetCap('');
    setPreferences('');
    setNonNegotiables('');
    setRejectedLabels([]);
    setShowDetails(false);
    onPreviewGenesis?.(null);
  };

  const handleExportAime = async (project: WeddingProjectRecord) => {
    const passphrase = window.prompt("Phrase secrète pour l’archive .aime (8 caractères minimum). Elle n’est pas enregistrée.");
    if (!passphrase) return;
    try {
      const sealed = await sealAimeArchive(exportProjectAsJSON(project), passphrase);
      const blob = new Blob([sealed], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `aime-${project.id}.aime`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Export chiffré impossible.");
    }
  };
  const handleExport = (project: WeddingProjectRecord) => {
    const json = exportProjectAsJSON(project);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aime-${project.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeScenarioObj =
    genesis.scenarios.find((s) => s.id === selectedScenario) ?? genesis.scenarios[1];

  return (
    <div className="space-y-3">
      {/* Sub-switch inside + capsule */}
      <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-0.5">
        <button
          type="button"
          onClick={() => setView('create')}
          className={`min-h-[32px] flex-1 rounded-md px-2 text-[11px] font-medium transition whitespace-nowrap ${
            view === 'create'
              ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Créer mon projet
        </button>
        <button
          type="button"
          onClick={() => setView('list')}
          className={`min-h-[32px] flex-1 rounded-md px-2 text-[11px] font-medium transition whitespace-nowrap ${
            view === 'list'
              ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Mes projets ({projects.length})
        </button>
      </div>

      {view === 'create' ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Exprimez librement votre mariage idéal. AIME compose 3 scénarios sans jamais inventer de prestataire, devis ou paiement.
          </p>

          <textarea
            rows={2}
            value={rawIntent}
            onChange={(e) => setRawIntent(e.target.value)}
            placeholder="Ex. : Mariage champêtre de Léa et Hugo en septembre 2027 à Lyon pour 90 invités, budget 22 000 €, végétarien, musique acoustique puis DJ…"
            className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#50BFFF] focus:outline-none"
          />

          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {showDetails ? 'Masquer les précisions manuelles' : '+ Préciser manuellement (sans IA)'}
          </button>

          {showDetails && (
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-2.5">
              <input
                type="text"
                value={coupleNames}
                onChange={(e) => setCoupleNames(e.target.value)}
                placeholder="Prénoms des mariés"
                className="min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  placeholder="Date ou période"
                  className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Lieu / région"
                  className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="2"
                  max="1000"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  placeholder="Invités (~)"
                  className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] aime-tabular"
                />
                <input
                  type="number"
                  min="1000"
                  step="500"
                  value={budgetCap}
                  onChange={(e) => setBudgetCap(e.target.value)}
                  placeholder="Budget max (€)"
                  className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] aime-tabular"
                />
              </div>
              <input
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                placeholder="Ambiance, musique, alimentation, PMR, navettes…"
                className="min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={nonNegotiables}
                onChange={(e) => setNonNegotiables(e.target.value)}
                placeholder="Éléments non négociables (séparés par virgule)"
                className="min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
              />
            </div>
          )}

          {/* Incompatibility warning */}
          {genesis.incompatible && (
            <div className="space-y-1 rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-2.5 text-[11px]">
              <p className="font-semibold text-[#C92A2A] dark:text-[#FB7185]">
                Contraintes incompatibles détectées
              </p>
              {genesis.incompatibilityReasons.map((r, i) => (
                <p key={i} className="text-[var(--text-primary)]">{r}</p>
              ))}
            </div>
          )}

          {/* 3 comparable Genesis scenarios */}
          <div className="space-y-1.5">
            <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              3 organisations comparables (estimations indicatives)
            </p>
            <div className="grid grid-cols-3 gap-1">
              {genesis.scenarios.map((sc) => {
                const active = selectedScenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedScenario(sc.id)}
                    className={`rounded-xl border px-1.5 py-2 text-center transition ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <p className="truncate text-[10.5px] font-semibold">{sc.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] aime-tabular">
                      {formatEur(sc.estimatedTotalEur)}
                    </p>
                  </button>
                );
              })}
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/45 p-2.5 text-[10.5px] space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">
                {activeScenarioObj.label} · {formatEur(activeScenarioObj.perGuestEstimatedEur)} / inv. (réserve {formatEur(activeScenarioObj.reserveEur)})
              </p>
              <p className="text-[var(--text-secondary)]">{activeScenarioObj.tagline}</p>
              <p className="text-[var(--text-muted)]">{activeScenarioObj.tradeoffs.join(' · ')}</p>
              {activeScenarioObj.constraints.length > 0 && (
                <p className="text-[#C96D07] dark:text-[#FBBF24]">
                  {activeScenarioObj.constraints[0]}
                </p>
              )}
              <p className="italic text-[var(--text-muted)]">
                {activeScenarioObj.estimationDisclaimer}
              </p>
            </div>
          </div>

          {/* High-impact progressive questions */}
          {genesis.questions.length > 0 && (
            <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/30 p-2.5 text-[10.5px]">
              <p className="font-semibold text-[var(--text-primary)]">
                Questions prioritaires ({genesis.questions.length})
              </p>
              {genesis.questions.slice(0, 3).map((q) => (
                <p key={q.id} className="text-[var(--text-secondary)]">
                  • {q.question}{' '}
                  <span className="text-[var(--text-muted)]">
                    (débloque {q.unlocksMissionsCount} missions)
                  </span>
                </p>
              ))}
            </div>
          )}

          {/* Proposed preferences with refuse button */}
          {genesis.proposedPreferences.length > 0 && (
            <div className="space-y-1 text-[10.5px]">
              <p className="font-semibold text-[var(--text-muted)]">
                Préférences retenues (refusables)
              </p>
              <div className="flex flex-wrap gap-1">
                {genesis.proposedPreferences.map((pref) => (
                  <span
                    key={pref.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-[var(--text-secondary)]"
                  >
                    <span>
                      {pref.label}{' '}
                      <span className={STATUS_META[pref.origin].cls}>
                        ({pref.origin === 'deduit' ? 'déduit' : pref.strength})
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Refuser ${pref.label}`}
                      onClick={() =>
                        setRejectedLabels((prev) => [...prev, pref.label.replace(/^Ambiance : /, '')])
                      }
                      className="text-[var(--text-muted)] hover:text-[#C92A2A]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Toggle 12-agent blueprint overview */}
          <button
            type="button"
            onClick={() => setShowBlueprints((v) => !v)}
            className="text-[10.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {showBlueprints ? 'Masquer le plan des 12 agents ▾' : 'Voir le plan des 12 agents (0 faux donnée) ▸'}
          </button>
          {showBlueprints && (
            <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-[var(--border-subtle)] p-2 text-[10px]">
              {genesis.agentBlueprints.map((bp) => (
                <div key={bp.agentId} className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    {bp.deliverable}
                  </span>
                  <span className={`shrink-0 ${STATUS_META[bp.epistemic].cls}`}>
                    {STATUS_META[bp.epistemic].label}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Valider « {activeScenarioObj.label} » et lancer le suivi automatique
          </button>
        </form>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {projects.map((proj) => {
            const isActive = proj.id === activeProjectId;
            const isEditing = editingId === proj.id;
            return (
              <div key={proj.id} className="space-y-1.5 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (editingName.trim()) {
                            onRenameProject(proj.id, editingName.trim());
                          }
                          setEditingId(null);
                        }}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          autoFocus
                          className="min-h-[30px] flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2 text-xs text-[var(--text-primary)]"
                        />
                        <button
                          type="submit"
                          aria-label="Enregistrer le nom"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--text-primary)] text-[var(--surface-solid)]"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {proj.name}
                        {isActive && (
                          <span className="ml-1.5 text-[10px] font-medium text-[#0E7C6B] dark:text-[#61E9C8]">
                            · Actif
                          </span>
                        )}
                      </p>
                    )}
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)] aime-tabular">
                      {proj.snapshot.wedding.profile.dateLabel} ·{' '}
                      {proj.snapshot.wedding.profile.expectedGuests} inv. ·{' '}
                      {proj.snapshot.wedding.profile.budgetCap.toLocaleString('fr-FR')} €
                      {proj.isDemo ? ' · Démonstration isolée' : ' · Projet local'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => onSwitchProject(proj.id)}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 text-[11px] font-medium text-[var(--surface-solid)]"
                    >
                      <FolderOpen className="h-3 w-3" /> Ouvrir
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(proj.id);
                      setEditingName(proj.name);
                    }}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Pencil className="h-3 w-3" /> Renommer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(proj)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Download className="h-3 w-3" /> JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleExportAime(proj)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Download className="h-3 w-3" /> .aime
                  </button>
                  {!proj.isDemo && (
                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      aria-label={`Supprimer ${proj.name}`}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[#C92A2A] dark:text-[#FB7185] hover:border-[#C92A2A]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
