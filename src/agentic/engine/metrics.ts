import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  computeVendorSummary,
  formatEur,
} from './calculations';
import { AgentId, WeddingDataState } from './types';

export type MetricCategory =
  | 'avancement'
  | 'reponse'
  | 'consommation'
  | 'conformite'
  | 'couverture';

export interface ExplicitMetric {
  id: string;
  agentId: AgentId;
  category: MetricCategory;
  label: string;
  valueLabel: string;
  ratio: number; // 0..100 integer
  formula: string;
  source: string;
}

export const METRIC_CATEGORY_LABEL: Record<MetricCategory, string> = {
  avancement: 'Avancement',
  reponse: 'Taux de réponse',
  consommation: 'Consommation budgétaire',
  conformite: 'Conformité',
  couverture: 'Couverture',
};

/**
 * Single authoritative registry distinguishing strictly:
 *  - avancement (schedule, seating, vendors, contracts, logistics, communication)
 *  - réponse (RSVP responses / total guests — NEVER mixed with confirmation rate!)
 *  - consommation budgétaire (actual committed / cap)
 *  - couverture (confirmed cagnotte / target)
 *  - conformité (security checks OK / total checks)
 */
export function computeExplicitAgentMetric(
  agentId: AgentId,
  wedding: WeddingDataState
): ExplicitMetric {
  const g = computeGuestStats(wedding);
  const t = computeTableStats(wedding);
  const b = computeBudgetTotals(wedding);
  const c = computeCagnotteTotals(wedding);
  const k = computeContractTotals(wedding);
  const v = computeVendorSummary(wedding);

  switch (agentId) {
    case 'planning': {
      const total = wedding.timeline.length;
      const confirmed = wedding.timeline.filter((e) => e.status === 'confirmed').length;
      const ratio = total > 0 ? Math.round((confirmed / total) * 100) : 0;
      return {
        id: 'metric-planning',
        agentId,
        category: 'avancement',
        label: 'Séquences confirmées',
        valueLabel: `${confirmed}/${total}`,
        ratio,
        formula: 'séquences confirmées ÷ total séquences',
        source: 'Mémoire collective · Planning',
      };
    }
    case 'invites': {
      // Strictly response rate = (confirmed + declined) / total
      const responded = g.confirmed + g.declined;
      const ratio = g.total > 0 ? Math.round((responded / g.total) * 100) : 0;
      return {
        id: 'metric-invites',
        agentId,
        category: 'reponse',
        label: 'Taux de réponse RSVP',
        valueLabel: g.total > 0 ? `${ratio}% (${responded}/${g.total})` : '0 invité saisi',
        ratio,
        formula: '(confirmés + déclinés) ÷ total invités',
        source: 'Mémoire collective · Invités',
      };
    }
    case 'placement': {
      const totalSeats = t.reduce((s, tb) => s + tb.capacity, 0);
      const ratio = g.confirmed > 0 ? Math.min(100, Math.round((g.seated / g.confirmed) * 100)) : 0;
      return {
        id: 'metric-placement',
        agentId,
        category: 'avancement',
        label: 'Invités confirmés placés',
        valueLabel: `${g.seated}/${g.confirmed} (${totalSeats} places)`,
        ratio,
        formula: 'invités placés ÷ invités confirmés',
        source: 'Mémoire collective · Tables & Invités',
      };
    }
    case 'budget': {
      const ratio = b.cap > 0 ? Math.round((b.actual / b.cap) * 100) : 0;
      return {
        id: 'metric-budget',
        agentId,
        category: 'consommation',
        label: 'Consommation budgétaire',
        valueLabel: `${ratio}% (${formatEur(b.actual)})`,
        ratio: Math.min(100, ratio),
        formula: 'montants engagés ÷ plafond validé',
        source: 'Mémoire collective · Lignes budgétaires',
      };
    }
    case 'cagnotte': {
      const ratio = c.target > 0 ? Math.round((c.confirmed / c.target) * 100) : 0;
      return {
        id: 'metric-cagnotte',
        agentId,
        category: 'couverture',
        label: 'Couverture de l’objectif',
        valueLabel: `${ratio}% (${formatEur(c.confirmed)})`,
        ratio: Math.min(100, ratio),
        formula: 'contributions confirmées ÷ objectif cagnotte',
        source: 'Mémoire collective · Contributions (simulées)',
      };
    }
    case 'prestataires': {
      const ratio = v.total > 0 ? Math.round((v.confirmed / v.total) * 100) : 0;
      return {
        id: 'metric-prestataires',
        agentId,
        category: 'avancement',
        label: 'Prestataires confirmés',
        valueLabel: `${v.confirmed}/${v.total}`,
        ratio,
        formula: 'prestataires confirmés ÷ total prestataires',
        source: 'Mémoire collective · Prestataires',
      };
    }
    case 'contrats': {
      const ratio = k.total > 0 ? Math.round((k.signed / k.total) * 100) : 0;
      return {
        id: 'metric-contrats',
        agentId,
        category: 'avancement',
        label: 'Contrats signés',
        valueLabel: `${k.signed}/${k.total}`,
        ratio,
        formula: 'contrats signés ÷ total contrats',
        source: 'Mémoire collective · Contrats',
      };
    }
    case 'logistique': {
      const total = wedding.logistics.length;
      const ready = wedding.logistics.filter((l) => l.status === 'ready').length;
      const ratio = total > 0 ? Math.round((ready / total) * 100) : 0;
      return {
        id: 'metric-logistique',
        agentId,
        category: 'avancement',
        label: 'Flux logistiques prêts',
        valueLabel: `${ready}/${total}`,
        ratio,
        formula: 'trajets prêts ÷ total trajets',
        source: 'Mémoire collective · Logistique',
      };
    }
    case 'musique': {
      const totalMin = wedding.music.reduce((s, m) => s + m.durationMinutes, 0);
      const targetMin = 480;
      const ratio = Math.min(100, Math.round((totalMin / targetMin) * 100));
      return {
        id: 'metric-musique',
        agentId,
        category: 'couverture',
        label: 'Couverture musicale',
        valueLabel: `${wedding.music.length} séq. (${Math.round(totalMin / 60)} h)`,
        ratio,
        formula: 'durée programmée ÷ 8 h de réception',
        source: 'Mémoire collective · Musique',
      };
    }
    case 'communication': {
      const total = wedding.messages.length;
      const sent = wedding.messages.filter((m) => m.status === 'sent').length;
      const ratio = total > 0 ? Math.round((sent / total) * 100) : 0;
      return {
        id: 'metric-communication',
        agentId,
        category: 'avancement',
        label: 'Messages envoyés',
        valueLabel: `${sent}/${total}`,
        ratio,
        formula: 'messages envoyés ÷ total brouillons',
        source: 'Mémoire collective · Communication',
      };
    }
    case 'souvenirs': {
      const count = wedding.memories.length;
      const ratio = Math.min(100, Math.round((count / 12) * 100));
      return {
        id: 'metric-souvenirs',
        agentId,
        category: 'couverture',
        label: 'Souvenirs archivés',
        valueLabel: `${count} média(s)`,
        ratio,
        formula: 'médias collectés ÷ cible initiale (12)',
        source: 'Mémoire collective · Souvenirs',
      };
    }
    case 'securite': {
      const total = wedding.securityChecks.length;
      const ok = wedding.securityChecks.filter((c) => c.status === 'ok').length;
      const ratio = total > 0 ? Math.round((ok / total) * 100) : 0;
      return {
        id: 'metric-securite',
        agentId,
        category: 'conformite',
        label: 'Conformité des contrôles',
        valueLabel: `${ok}/${total}`,
        ratio,
        formula: 'contrôles conformes ÷ total contrôles',
        source: 'Mémoire collective · Sécurité',
      };
    }
  }
}

export function computeAllExplicitMetrics(wedding: WeddingDataState): Record<AgentId, ExplicitMetric> {
  const ids: AgentId[] = [
    'planning',
    'invites',
    'placement',
    'budget',
    'cagnotte',
    'prestataires',
    'contrats',
    'logistique',
    'musique',
    'communication',
    'souvenirs',
    'securite',
  ];
  const map = {} as Record<AgentId, ExplicitMetric>;
  for (const id of ids) {
    map[id] = computeExplicitAgentMetric(id, wedding);
  }
  return map;
}
