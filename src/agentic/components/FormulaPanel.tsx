import React, { useMemo, useState } from 'react';
import {
  Play,
  Download,
  Check,
  AlertTriangle,
  Power,
  Trash2,
  Send,
  FlaskConical,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getCapabilitiesForAgent, getCapabilityById } from '../engine/capabilities';
import {
  AimeFormula,
  buildFormulaFromAgents,
  exportFormulaAsJSON,
  validateFormula,
} from '../engine/formulaEngine';
import { AgentDefinition, AgentId } from '../engine/types';
import { AgentIcon } from './AgentIcons';
import { agentsForIntent } from '../services/aiClient';

interface FormulaPanelProps {
  formulas: AimeFormula[];
  agents: Record<AgentId, AgentDefinition>;
  selectedCompositionAgents: AgentId[];
  onToggleCompositionAgent: (id: AgentId) => void;
  onSetCompositionAgents: (ids: AgentId[]) => void;
  onSaveFormula: (formula: AimeFormula) => void;
  onToggleFormulaEnabled: (id: string) => void;
  onDeleteFormula: (id: string) => void;
  onRunFormula: (formula: AimeFormula, mode: 'simulate' | 'live') => { logs: string[]; status: string };
}

export function FormulaPanel({
  formulas,
  agents,
  selectedCompositionAgents,
  onToggleCompositionAgent,
  onSetCompositionAgents,
  onSaveFormula,
  onToggleFormulaEnabled,
  onDeleteFormula,
  onRunFormula,
}: FormulaPanelProps) {
  const [subTab, setSubTab] = useState<'library' | 'compose'>('library');
  const [draftName, setDraftName] = useState('');
  const [draftTrigger, setDraftTrigger] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [runFeedback, setRunFeedback] = useState<{ formulaId: string; logs: string[]; mode: 'simulate' | 'live' } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [customCaps, setCustomCaps] = useState<Record<string, string>>({});

  const draftFormula = useMemo(() => {
    const base = buildFormulaFromAgents({
      name: draftName || 'Nouvelle formule AIME',
      description: draftDescription || 'Composée directement sur la rosace.',
      triggerLabel: draftTrigger || 'Déclenchement manuel',
      agents: selectedCompositionAgents,
      origin: 'composee',
    });
    return {
      ...base,
      steps: base.steps.map((s) => {
        const chosenCapId = customCaps[s.agentId];
        const cap = chosenCapId ? getCapabilityById(chosenCapId) : undefined;
        return cap && cap.agentId === s.agentId
          ? { ...s, capabilityId: cap.id, requiresHumanValidation: cap.requiresHumanValidation, note: cap.name }
          : s;
      }),
    };
  }, [draftName, draftDescription, draftTrigger, selectedCompositionAgents, customCaps]);

  const draftReport = useMemo(() => validateFormula(draftFormula), [draftFormula]);

  const handleDownloadJSON = (formula: AimeFormula) => {
    const blob = new Blob([exportFormulaAsJSON(formula)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formula.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.aime-formula.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleComposeWithGemini = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/compose-formula', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: aiPrompt.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        const localAgents = agentsForIntent(aiPrompt.trim());
        onSetCompositionAgents(localAgents);
        setDraftName(aiPrompt.trim().slice(0, 48) || 'Formule locale');
        setDraftTrigger('Intention locale, sans modèle distant');
        setDraftDescription('Composition déterministe à partir du registre de capacités. Aucun appel Gemini.');
        setAiError(null);
        setAiLoading(false);
        return;
      }
      if (Array.isArray(data.agents)) {
        onSetCompositionAgents(data.agents as AgentId[]);
      }
      if (typeof data.name === 'string') setDraftName(data.name);
      if (typeof data.triggerLabel === 'string') setDraftTrigger(data.triggerLabel);
      if (typeof data.description === 'string') setDraftDescription(data.description);
      if (data.capabilities && typeof data.capabilities === 'object') {
        setCustomCaps(data.capabilities as Record<string, string>);
      }
      setAiPrompt('');
    } catch {
      const localAgents = agentsForIntent(aiPrompt.trim());
      onSetCompositionAgents(localAgents);
      setDraftName(aiPrompt.trim().slice(0, 48) || 'Formule locale');
      setDraftTrigger('Intention locale, sans modèle distant');
      setDraftDescription('Composition déterministe. Le modèle distant est injoignable.');
      setAiError(null);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveDraft = () => {
    if (!draftReport.valid) return;
    onSaveFormula({
      ...draftFormula,
      id: `form-${Date.now().toString(36)}`,
    });
    setDraftName('');
    setDraftTrigger('');
    setDraftDescription('');
    setCustomCaps({});
    onSetCompositionAgents([]);
    setSubTab('library');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
        <button
          type="button"
          onClick={() => setSubTab('library')}
          className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
            subTab === 'library'
              ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Bibliothèque ({formulas.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('compose')}
          className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
            subTab === 'compose'
              ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          Composer ({selectedCompositionAgents.length})
        </button>
      </div>

      {subTab === 'library' ? (
        <div className="divide-y divide-[var(--border-subtle)]">
          {formulas.map((formula) => {
            const report = validateFormula(formula);
            const isExpanded = expandedId === formula.id;
            const feedback = runFeedback?.formulaId === formula.id ? runFeedback : null;

            return (
              <div key={formula.id} className="py-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {formula.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {formula.trigger.label} · {formula.steps.length} étape(s)
                      {report.humanValidationCount > 0 ? ' · validation requise' : ''}
                      {!formula.enabled ? ' · désactivée' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFormulaEnabled(formula.id)}
                    aria-label={formula.enabled ? 'Désactiver la formule' : 'Activer la formule'}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                      formula.enabled
                        ? 'border-[#0E7C6B]/40 text-[#0E7C6B] dark:border-[#61E9C8]/40 dark:text-[#61E9C8]'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Chain preview */}
                <div className="flex flex-wrap items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  {formula.agents.map((agId, idx) => (
                    <span key={`${formula.id}-${agId}`} className="inline-flex items-center gap-1">
                      {idx > 0 && <span className="text-[var(--text-muted)]">→</span>}
                      <span>{agents[agId]?.shortName ?? agId}</span>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!formula.enabled}
                    onClick={() => {
                      const out = onRunFormula(formula, 'simulate');
                      setRunFeedback({ formulaId: formula.id, logs: out.logs, mode: 'simulate' });
                    }}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40 whitespace-nowrap"
                  >
                    <FlaskConical className="h-3 w-3" /> Simuler
                  </button>
                  <button
                    type="button"
                    disabled={!formula.enabled}
                    onClick={() => {
                      const out = onRunFormula(formula, 'live');
                      setRunFeedback({ formulaId: formula.id, logs: out.logs, mode: 'live' });
                    }}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 py-1 text-xs font-medium text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-40 whitespace-nowrap"
                  >
                    <Play className="h-3 w-3" /> Exécuter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadJSON(formula)}
                    aria-label="Exporter en JSON"
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Download className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : formula.id)}
                    className="inline-flex min-h-[32px] items-center gap-0.5 px-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Historique
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  {formula.origin !== 'bibliotheque' && (
                    <button
                      type="button"
                      onClick={() => onDeleteFormula(formula.id)}
                      aria-label="Supprimer la formule"
                      className="inline-flex min-h-[32px] items-center px-1.5 text-[var(--text-muted)] hover:text-[#C92A2A] dark:hover:text-[#FB7185]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {feedback && (
                  <div className="rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-[11px] text-[var(--text-secondary)] space-y-1">
                    <p className="font-semibold text-[var(--text-primary)]">
                      {feedback.mode === 'simulate' ? 'Résultat simulation (sans modification)' : 'Exécution terminée'}
                    </p>
                    {feedback.logs.map((line, i) => (
                      <p key={i}>• {line}</p>
                    ))}
                  </div>
                )}

                {isExpanded && (
                  <div className="space-y-1.5 pt-1 text-[11px] text-[var(--text-muted)]">
                    <p>Résultat attendu : {formula.expectedOutcome}</p>
                    <p>Vérification : {formula.verificationRule}</p>
                    {formula.history.length === 0 ? (
                      <p className="italic">Aucune exécution enregistrée.</p>
                    ) : (
                      formula.history.map((h) => (
                        <p key={h.id} className="font-mono text-[10px]">
                          {h.timestamp} · {h.mode === 'simulate' ? 'simu' : 'réel'} · {h.summary}
                        </p>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Touchez les agents directement sur la rosace pour les relier au centre et composer l’ordre d’exécution.
          </p>

          {/* Optional Gemini composition helper */}
          <form onSubmit={handleComposeWithGemini} className="flex items-center gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Demander une formule à Gemini…"
              className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#50BFFF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={aiLoading || !aiPrompt.trim()}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40 whitespace-nowrap"
            >
              <Send className="h-3 w-3" /> {aiLoading ? '…' : 'Proposer'}
            </button>
          </form>

          {aiError && (
            <p className="text-xs text-[#C92A2A] dark:text-[#FB7185]">{aiError}</p>
          )}

          {/* Metadata inputs */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Nom de la formule"
              className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={draftTrigger}
              onChange={(e) => setDraftTrigger(e.target.value)}
              placeholder="Déclencheur (ex. : Alerte pluie)"
              className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>

          {/* Selected orbital chain */}
          {selectedCompositionAgents.length > 0 && (
            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] px-3">
              {draftFormula.steps.map((step) => {
                const caps = getCapabilitiesForAgent(step.agentId);
                return (
                  <div key={step.id} className="space-y-1.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">{step.order}.</span>
                        <AgentIcon id={step.agentId} size={14} />
                        {agents[step.agentId].name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleCompositionAgent(step.agentId)}
                        className="text-[11px] text-[var(--text-muted)] hover:text-[#C92A2A] dark:hover:text-[#FB7185]"
                      >
                        Retirer
                      </button>
                    </div>
                    <select
                      value={step.capabilityId}
                      onChange={(e) =>
                        setCustomCaps((prev) => ({ ...prev, [step.agentId]: e.target.value }))
                      }
                      className="min-h-[34px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2 text-xs text-[var(--text-primary)]"
                    >
                      {caps.map((cap) => (
                        <option key={cap.id} value={cap.id}>
                          {cap.name}
                          {cap.status === 'a_connecter'
                            ? ' (à connecter)'
                            : cap.status === 'simule'
                            ? ' (simulé)'
                            : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live deterministic safety report */}
          {draftReport.errors.length > 0 && (
            <div className="space-y-1 text-xs text-[#C92A2A] dark:text-[#FB7185]">
              {draftReport.errors.map((err, i) => (
                <p key={i} className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {err}
                </p>
              ))}
            </div>
          )}
          {draftReport.warnings.length > 0 && (
            <div className="space-y-1 text-[11px] text-[#C96D07] dark:text-[#FBBF24]">
              {draftReport.warnings.map((w, i) => (
                <p key={i}>• {w}</p>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!draftReport.valid}
              onClick={() => {
                const out = onRunFormula(draftFormula, 'simulate');
                setRunFeedback({ formulaId: draftFormula.id, logs: out.logs, mode: 'simulate' });
              }}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 whitespace-nowrap"
            >
              <FlaskConical className="h-3.5 w-3.5" /> Simuler
            </button>
            <button
              type="button"
              disabled={!draftReport.valid}
              onClick={handleSaveDraft}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] disabled:opacity-40 whitespace-nowrap"
            >
              <Check className="h-3.5 w-3.5" /> Enregistrer
            </button>
            <button
              type="button"
              disabled={!draftReport.valid}
              onClick={() => handleDownloadJSON(draftFormula)}
              aria-label="Exporter le brouillon en JSON"
              className="flex min-h-[38px] w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>

          {runFeedback?.formulaId === draftFormula.id && (
            <div className="rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-[11px] text-[var(--text-secondary)] space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">Prévisualisation simulée</p>
              {runFeedback.logs.map((line, i) => (
                <p key={i}>• {line}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
