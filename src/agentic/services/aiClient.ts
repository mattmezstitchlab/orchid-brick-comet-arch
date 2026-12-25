import { AIIntentResult, AgentId, WeddingDataState } from '../engine/types';
import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
} from '../engine/calculations';
import { CAPABILITY_REGISTRY } from '../engine/capabilities';

const LEXICON: Array<[RegExp, AgentId]> = [
  [/invit|rsvp|confirm|annul/i, 'invites'],
  [/table|placement|si[eè]ge|plan de table/i, 'placement'],
  [/budget|traiteur|euro|dépense|econom/i, 'budget'],
  [/cagnotte|contribution/i, 'cagnotte'],
  [/prestataire|fleur|photo|retard|indispon/i, 'prestataires'],
  [/contrat|signature|engagement/i, 'contrats'],
  [/logistic|navette|transport|lieu/i, 'logistique'],
  [/musique|playlist|morceau/i, 'musique'],
  [/message|email|sms|commun|inviter/i, 'communication'],
  [/souvenir|album|mémoire/i, 'souvenirs'],
  [/s[eé]curit|permission|acc[eè]s|paiement/i, 'securite'],
  [/horaire|c[eé]r[eé]mon|planning|jour j|programme/i, 'planning'],
];

export function agentsForIntent(intent: string): AgentId[] {
  const matched = new Set<AgentId>();
  for (const [pattern, agent] of LEXICON) {
    if (pattern.test(intent)) matched.add(agent);
  }
  if (matched.size === 0) matched.add('planning');
  return [...matched];
}

/** Local plan from the existing capability registry. Not a remote model. */
export function planIntentLocally(intent: string, wedding: WeddingDataState): AIIntentResult {
  const targetAgents = agentsForIntent(intent);
  const caps = CAPABILITY_REGISTRY.filter((c) => targetAgents.includes(c.agentId) && c.status !== 'a_connecter').slice(0, 6);
  const guests = computeGuestStats(wedding);
  const budget = computeBudgetTotals(wedding);
  return {
    summary: `Plan local, sans modèle distant. ${guests.confirmed}/${guests.total} confirmés, budget ${budget.actual} € sur ${budget.cap} €. Aucune action externe n’est exécutée.`,
    targetAgents,
    cyclePhase: 'PLANIFIER',
    proposedActions: caps.map((c) => ({
      agentId: c.agentId,
      title: c.name,
      detail: c.description,
      requiresHumanValidation: c.requiresHumanValidation || c.permissionMode !== 'auto',
    })),
    deterministicNotes: [
      'Moteur déterministe. Gemini n’a pas été appelé.',
      'Les paiements, signatures et envois restent bloqués sans validation humaine.',
    ],
    mode: 'deterministic',
  };
}

export async function analyzeIntentWithAI(
  intent: string,
  wedding: WeddingDataState
): Promise<AIIntentResult> {
  const guests = computeGuestStats(wedding);
  const budget = computeBudgetTotals(wedding);
  const cagnotte = computeCagnotteTotals(wedding);
  const contracts = computeContractTotals(wedding);

  try {
    const response = await fetch('/api/ai/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent,
        context: {
          coupleNames: wedding.profile.coupleNames,
          dateLabel: wedding.profile.dateLabel,
          venue: wedding.profile.venue,
          guestsConfirmed: guests.confirmed,
          guestsTotal: guests.total,
          guestsPending: guests.pending,
          budgetCap: budget.cap,
          budgetActual: budget.actual,
          budgetRemaining: budget.remaining,
          cagnotteConfirmed: cagnotte.confirmed,
          cagnotteTarget: cagnotte.target,
          contractsSigned: contracts.signed,
          contractsTotal: contracts.total,
          delayedVendors: wedding.vendors.filter((v) => v.status === 'delayed').map((v) => v.name),
        },
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (response.ok && data && typeof data.summary === 'string' && Array.isArray(data.targetAgents)) {
      return { ...data, mode: 'gemini' };
    }
  } catch {
    // No remote model. The deterministic plan below is the product path.
  }

  return planIntentLocally(intent, wedding);
}
