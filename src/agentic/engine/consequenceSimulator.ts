import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeDetailedSavingsPlan,
  computeEconomicBreakdown,
  computeExpectedCatering,
  computeGuestStats,
  computeTableStats,
  DetailedSavingsPlan,
  EconomicBreakdown,
  formatEur,
  recalculateCateringLine,
} from './calculations';
import { getCapabilityById } from './capabilities';
import { formatMinutes } from './radial';
import {
  AgentId,
  DecisionPreference,
  EngineSnapshot,
  MemoryReport,
  PredictiveAlert,
  SimulationComparison,
  SimulationImpactDimension,
  SimulationPresetId,
  WeddingDataState,
} from './types';

export const SIMULATION_PRESETS: Array<{
  id: SimulationPresetId;
  shortLabel: string;
  label: string;
  description: string;
}> = [
  {
    id: 'add_10_guests',
    shortLabel: '+10 invités',
    label: 'Ajouter 10 invités confirmés',
    description: 'Mesure l’impact sur le traiteur, le plafond budgétaire, les tables et les navettes.',
  },
  {
    id: 'move_ceremony',
    shortLabel: 'Cérémonie +1h',
    label: 'Déplacer la cérémonie (+60 min)',
    description: 'Évalue le décalage en cascade sur le cocktail, le dîner, la musique et les navettes.',
  },
  {
    id: 'remove_vendor',
    shortLabel: 'Sans fleuriste',
    label: 'Retirer la prestation florale',
    description: 'Simule l’économie brute, l’impact contractuel et l’expérience visuelle.',
  },
  {
    id: 'budget_minus_2000',
    shortLabel: 'Budget −2 k€',
    label: 'Réduire le plafond de 2 000 €',
    description: 'Teste la résistance du budget actuel face à une enveloppe resserrée.',
  },
  {
    id: 'budget_plus_3000',
    shortLabel: 'Budget +3 k€',
    label: 'Augmenter le plafond de 3 000 €',
    description: 'Projette la marge de sécurité et la couverture des acomptes à venir.',
  },
  {
    id: 'change_venue',
    shortLabel: 'Changer de lieu',
    label: 'Changer de lieu de réception',
    description: 'Compare le Domaine du Mont Noir avec une alternative (capacité +16, +1 800 €).',
  },
];

/**
 * Predictive Intelligence Engine (zero Gemini cost).
 * Explicitly labels every signal as:
 *  - 'fact' (fait établi dans les données)
 *  - 'forecast' (prévision déterministe extrapolée)
 *  - 'hypothesis' (hypothèse à confirmer humainement)
 */
export function computePredictiveAlerts(
  wedding: WeddingDataState,
  memoryReport: MemoryReport
): PredictiveAlert[] {
  const alerts: PredictiveAlert[] = [];
  const gStats = computeGuestStats(wedding);
  const tStats = computeTableStats(wedding);
  const bStats = computeBudgetTotals(wedding);
  const cStats = computeCagnotteTotals(wedding);
  const kStats = computeContractTotals(wedding);
  const catering = computeExpectedCatering(wedding);
  const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);

  // 1. FACT — Active budget overrun or tight margin
  if (bStats.overBudget) {
    alerts.push({
      id: 'pred-fact-overbudget',
      epistemic: 'fact',
      severity: 'critical',
      agentId: 'budget',
      relatedAgents: ['prestataires', 'cagnotte', 'securite'],
      title: `Dépassement budgétaire avéré (${formatEur(Math.abs(bStats.remaining))})`,
      detail: `Engagements actuels : ${formatEur(bStats.actual)} pour un plafond de ${formatEur(bStats.cap)}.`,
      metricLabel: `${formatEur(bStats.actual)} / ${formatEur(bStats.cap)}`,
    });
  } else {
    // 2. FORECAST — Projected budget overrun if all pending guests confirm
    const pendingCost = gStats.pending * catering.unitCost;
    const projectedBudget = bStats.actual + pendingCost;
    if (gStats.pending > 0 && projectedBudget > bStats.cap) {
      alerts.push({
        id: 'pred-forecast-budget',
        epistemic: 'forecast',
        severity: 'attention',
        agentId: 'budget',
        relatedAgents: ['invites', 'cagnotte'],
        title: `Risque de dépassement si les ${gStats.pending} RSVP confirment`,
        detail: `Projection déterministe : ${formatEur(projectedBudget)} (+${formatEur(pendingCost)} traiteur) contre ${formatEur(bStats.cap)}.`,
        metricLabel: `+${formatEur(projectedBudget - bStats.cap)} projetés`,
      });
    } else if (bStats.remaining < 1500) {
      alerts.push({
        id: 'pred-forecast-margin',
        epistemic: 'forecast',
        severity: 'attention',
        agentId: 'budget',
        relatedAgents: ['prestataires'],
        title: 'Marge budgétaire inférieure à 1 500 €',
        detail: `Seulement ${formatEur(bStats.remaining)} de marge disponible avant imprévus.`,
        metricLabel: formatEur(bStats.remaining),
      });
    }
  }

  // 3. FACT — Contract deadlines
  const urgentContracts = wedding.contracts.filter((c) => c.status !== 'signed');
  if (urgentContracts.length > 0) {
    const first = urgentContracts[0];
    alerts.push({
      id: 'pred-fact-contract',
      epistemic: 'fact',
      severity: first.status === 'due_soon' ? 'critical' : 'attention',
      agentId: 'contrats',
      relatedAgents: ['prestataires', 'budget', 'securite'],
      title: `Échéance contractuelle : ${first.title}`,
      detail: `${first.vendorName} — ${formatEur(first.amountDue)} à sécuriser avant le ${first.dueDate}.`,
      deadlineLabel: first.dueDate,
    });
  }

  // 4. FORECAST — Insufficient table capacity if pending guests confirm
  const maxGuests = gStats.confirmed + gStats.pending;
  if (gStats.confirmed > totalSeats) {
    alerts.push({
      id: 'pred-fact-capacity',
      epistemic: 'fact',
      severity: 'critical',
      agentId: 'placement',
      relatedAgents: ['invites', 'logistique'],
      title: `Capacité insuffisante (${gStats.confirmed}/${totalSeats} places)`,
      detail: 'Il manque des sièges pour les invités déjà confirmés.',
      metricLabel: `−${gStats.confirmed - totalSeats} places`,
    });
  } else if (maxGuests > totalSeats) {
    alerts.push({
      id: 'pred-forecast-capacity',
      epistemic: 'forecast',
      severity: 'attention',
      agentId: 'placement',
      relatedAgents: ['invites'],
      title: `Risque de saturation des tables (${maxGuests}/${totalSeats})`,
      detail: `Si les ${gStats.pending} invités en attente confirment, il faudra prévoir ${maxGuests - totalSeats} place(s) de plus.`,
      metricLabel: `+${maxGuests - totalSeats} à prévoir`,
    });
  }

  // 5. FORECAST — Schedule overlap detection
  const sortedEvents = [...wedding.timeline].sort((a, b) => a.startMinutes - b.startMinutes);
  for (let i = 0; i < sortedEvents.length - 1; i++) {
    const cur = sortedEvents[i];
    const nxt = sortedEvents[i + 1];
    const curEnd = cur.startMinutes + cur.durationMinutes;
    if (curEnd > nxt.startMinutes) {
      alerts.push({
        id: `pred-overlap-${cur.id}-${nxt.id}`,
        epistemic: 'fact',
        severity: 'critical',
        agentId: 'planning',
        relatedAgents: ['logistique', 'musique'],
        title: `Conflit horaire : ${cur.title} / ${nxt.title}`,
        detail: `${formatMinutes(curEnd)} déborde sur ${nxt.title} prévu à ${formatMinutes(nxt.startMinutes)}.`,
        deadlineLabel: formatMinutes(nxt.startMinutes),
      });
      break;
    }
  }

  // 6. FORECAST — Contribution shortfall vs remaining unpaid budget
  const unpaidTotal = bStats.unpaid;
  if (cStats.confirmed < unpaidTotal && kStats.amountDue > cStats.confirmed) {
    const gap = kStats.amountDue - cStats.confirmed;
    alerts.push({
      id: 'pred-forecast-funding',
      epistemic: 'forecast',
      severity: 'info',
      agentId: 'cagnotte',
      relatedAgents: ['budget', 'contrats'],
      title: `Écart entre cagnotte confirmée et acomptes dus`,
      detail: `Cagnotte confirmée (${formatEur(cStats.confirmed)}) inférieure aux échéances contractuelles (${formatEur(kStats.amountDue)}).`,
      metricLabel: `Écart ${formatEur(gap)}`,
    });
  }

  // 7. HYPOTHESIS — Pending RSVP confirmation delay assumption
  if (gStats.pending >= 5) {
    alerts.push({
      id: 'pred-hyp-rsvp-lag',
      epistemic: 'hypothesis',
      severity: 'info',
      agentId: 'communication',
      relatedAgents: ['invites', 'budget'],
      title: `${gStats.pending} réponses tardives probables`,
      detail: 'Hypothèse basée sur un taux d’attente élevé : une relance douce réduirait l’incertitude traiteur.',
      metricLabel: `${gStats.responseRate}% répondus`,
    });
  }

  // 8. HYPOTHESIS — Unresolved dependency / missing info surfaced from collective memory
  const missingCount = memoryReport.missingCount + memoryReport.obsoleteCount;
  if (missingCount > 0) {
    const sample = memoryReport.issues.find((i) => i.kind !== 'contradiction');
    if (sample) {
      alerts.push({
        id: 'pred-hyp-memory-gap',
        epistemic: sample.epistemic,
        severity: 'info',
        agentId: sample.agentId,
        relatedAgents: sample.relatedAgents,
        title: `${missingCount} point(s) d’information à consolider`,
        detail: sample.title,
      });
    }
  }

  return alerts;
}

/**
 * Pure non-mutating what-if consequence simulator.
 * Never mutates the live WeddingDataState; compares current vs proposed
 * across Financial, Human, Temporal, and Logistical dimensions.
 */
export function simulateChange(
  wedding: WeddingDataState,
  presetId: SimulationPresetId
): SimulationComparison {
  const gStats = computeGuestStats(wedding);
  const tStats = computeTableStats(wedding);
  const bStats = computeBudgetTotals(wedding);
  const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
  const unit = wedding.profile.cateringPerGuest;

  if (presetId === 'add_10_guests') {
    const extraGuests = 10;
    const extraCost = extraGuests * unit;
    const newActual = bStats.actual + extraCost;
    const newRemaining = bStats.cap - newActual;
    const newConfirmed = gStats.confirmed + extraGuests;
    const seatDelta = newConfirmed - totalSeats;
    const affectedAgents: AgentId[] = ['invites', 'placement', 'budget', 'prestataires', 'logistique', 'cagnotte'];

    return {
      id: presetId,
      title: 'Ajouter 10 invités confirmés',
      subtitle: 'Simulation sans effet tant que vous ne validez pas',
      affectedAgents,
      dimensions: [
        {
          dimension: 'Financier',
          currentValue: formatEur(bStats.actual),
          proposedValue: formatEur(newActual),
          deltaLabel: `+${formatEur(extraCost)}`,
          severity: newRemaining < 0 ? 'critical' : 'attention',
          note: newRemaining < 0
            ? `Dépasse le plafond de ${formatEur(Math.abs(newRemaining))}.`
            : `Marge restante estimée : ${formatEur(newRemaining)}.`,
        },
        {
          dimension: 'Humain',
          currentValue: `${gStats.confirmed} confirmés`,
          proposedValue: `${newConfirmed} confirmés`,
          deltaLabel: '+10 convives',
          severity: seatDelta > 0 ? 'critical' : 'ok',
          note: seatDelta > 0 ? `${seatDelta} invité(s) sans table disponible.` : 'Capacité de salle suffisante.',
        },
        {
          dimension: 'Temporel',
          currentValue: 'Service actuel',
          proposedValue: '+10 min service',
          deltaLabel: 'Impact léger',
          severity: 'ok',
          note: 'Prévoir un rappel traiteur avant validation du menu.',
        },
        {
          dimension: 'Logistique',
          currentValue: `${totalSeats} places`,
          proposedValue: `${Math.max(totalSeats, newConfirmed)} places`,
          deltaLabel: seatDelta > 0 ? `+1 table min.` : 'Aucun ajout',
          severity: seatDelta > 0 ? 'attention' : 'ok',
          note: 'Capacité navettes retour à recontrôler (+10 passagers).',
        },
      ],
      warnings: [
        newRemaining < 0 ? `Dépassement budgétaire prévu de ${formatEur(Math.abs(newRemaining))}.` : '',
        seatDelta > 0 ? `Tables saturées : +${seatDelta} siège(s) requis.` : '',
      ].filter(Boolean),
      summary: `Coût traiteur estimé à +${formatEur(extraCost)} (${extraGuests} × ${unit} €).`,
      applyLabel: 'Appliquer (+10 invités)',
    };
  }

  if (presetId === 'move_ceremony') {
    const ceremony = wedding.timeline[0];
    const currentStart = ceremony?.startMinutes ?? 900;
    const nextStart = Math.min(1380, currentStart + 60);
    const affectedAgents: AgentId[] = ['planning', 'logistique', 'musique', 'prestataires', 'communication'];
    const shuttle = wedding.logistics[wedding.logistics.length - 1];
    const shuttleNext = shuttle ? Math.min(1435, shuttle.timeMinutes + 60) : 1410;

    return {
      id: presetId,
      title: 'Déplacer la cérémonie (+60 min)',
      subtitle: 'Cascade horaire calculée sur la couronne 24h',
      affectedAgents,
      dimensions: [
        {
          dimension: 'Financier',
          currentValue: formatEur(bStats.actual),
          proposedValue: formatEur(bStats.actual + 350),
          deltaLabel: '+350 € (est.)',
          severity: 'attention',
          note: 'Hypothèse d’heures supplémentaires DJ/équipe de nuit à vérifier.',
        },
        {
          dimension: 'Humain',
          currentValue: 'Invités prévenus',
          proposedValue: 'Relance requise',
          deltaLabel: `${gStats.confirmed} à informer`,
          severity: 'attention',
          note: 'Un brouillon sera préparé sans envoi automatique.',
        },
        {
          dimension: 'Temporel',
          currentValue: formatMinutes(currentStart),
          proposedValue: formatMinutes(nextStart),
          deltaLabel: '+60 min',
          severity: 'critical',
          note: 'Cocktail, dîner et ouverture de bal décalés d’une heure.',
        },
        {
          dimension: 'Logistique',
          currentValue: shuttle ? formatMinutes(shuttle.timeMinutes) : '23h00',
          proposedValue: formatMinutes(shuttleNext),
          deltaLabel: 'Navettes +1h',
          severity: 'attention',
          note: 'Vérifier l’accord du prestataire transport pour le créneau tardif.',
        },
      ],
      warnings: [
        'Le dîner et les rotations navettes devront être confirmés par les prestataires.',
        'Coût d’heures supplémentaires indiqué comme hypothèse (non contractuel).',
      ],
      summary: `La cérémonie passe de ${formatMinutes(currentStart)} à ${formatMinutes(nextStart)}, impactant ${affectedAgents.length} agents.`,
      applyLabel: 'Appliquer (+60 min)',
    };
  }

  if (presetId === 'remove_vendor') {
    const floralLine = wedding.budget.find((l) => l.id === 'b5') ?? wedding.budget.find((l) => !l.perGuestUnit);
    const saving = floralLine?.actual ?? 0;
    const newActual = Math.max(0, bStats.actual - saving);
    const newRemaining = bStats.cap - newActual;
    const affectedAgents: AgentId[] = ['prestataires', 'contrats', 'budget', 'communication'];

    return {
      id: presetId,
      title: `Retirer : ${floralLine?.vendor ?? 'Prestation florale'}`,
      subtitle: 'Impact financier et contractuel avant suppression',
      affectedAgents,
      dimensions: [
        {
          dimension: 'Financier',
          currentValue: formatEur(bStats.actual),
          proposedValue: formatEur(newActual),
          deltaLabel: `−${formatEur(saving)}`,
          severity: 'ok',
          note: `Nouvelle marge disponible : ${formatEur(newRemaining)}.`,
        },
        {
          dimension: 'Humain',
          currentValue: 'Décoration complète',
          proposedValue: 'Alternative interne',
          deltaLabel: 'Scénographie réduite',
          severity: 'attention',
          note: 'Les témoins ou la famille devront gérer une décoration alternative.',
        },
        {
          dimension: 'Temporel',
          currentValue: 'Installation J-0',
          proposedValue: 'Créneau libéré',
          deltaLabel: '−1 intervention',
          severity: 'ok',
          note: 'Moins de coordination le matin du mariage.',
        },
        {
          dimension: 'Logistique',
          currentValue: 'Contrat actif',
          proposedValue: 'Résiliation à vérifier',
          deltaLabel: 'Clause acompte',
          severity: 'critical',
          note: 'Un acompte déjà engagé peut rester dû selon le contrat signé.',
        },
      ],
      warnings: [
        'Vérifiez les clauses d’annulation avant toute communication externe.',
      ],
      summary: `Économie brute potentielle de ${formatEur(saving)}, sous réserve des conditions contractuelles.`,
      applyLabel: 'Appliquer la suppression',
    };
  }

  if (presetId === 'budget_minus_2000') {
    const newCap = Math.max(1000, bStats.cap - 2000);
    const newRemaining = newCap - bStats.actual;
    const affectedAgents: AgentId[] = ['budget', 'cagnotte', 'prestataires', 'securite'];
    return {
      id: presetId,
      title: 'Réduire le plafond de 2 000 €',
      subtitle: 'Test de résistance financière',
      affectedAgents,
      dimensions: [
        {
          dimension: 'Financier',
          currentValue: formatEur(bStats.cap),
          proposedValue: formatEur(newCap),
          deltaLabel: '−2 000 €',
          severity: newRemaining < 0 ? 'critical' : 'attention',
          note: newRemaining < 0
            ? `Crée un dépassement immédiat de ${formatEur(Math.abs(newRemaining))}.`
            : `Marge restante réduite à ${formatEur(newRemaining)}.`,
        },
        {
          dimension: 'Humain',
          currentValue: `${gStats.confirmed} invités`,
          proposedValue: `${gStats.confirmed} invités`,
          deltaLabel: 'Inchangé',
          severity: 'ok',
          note: 'Aucun retrait d’invité imposé à ce stade.',
        },
        {
          dimension: 'Temporel',
          currentValue: 'Planning inchangé',
          proposedValue: 'Arbitrage requis',
          deltaLabel: 'Avant échéances',
          severity: 'ok',
          note: 'Plan d’économie à décider avant la signature des derniers devis.',
        },
        {
          dimension: 'Logistique',
          currentValue: 'Niveau actuel',
          proposedValue: 'Options à trier',
          deltaLabel: '2 postes ciblés',
          severity: 'attention',
          note: 'Prioriser la résorption des dépassements réels (ex. fleurs).',
        },
      ],
      warnings: newRemaining < 0 ? [`Dépassement immédiat détecté : ${formatEur(Math.abs(newRemaining))}.`] : [],
      summary: `Le plafond passe à ${formatEur(newCap)} (${newRemaining < 0 ? 'en dépassement' : 'équilibré'}).`,
      applyLabel: 'Appliquer (−2 000 €)',
    };
  }

  if (presetId === 'budget_plus_3000') {
    const newCap = bStats.cap + 3000;
    const newRemaining = newCap - bStats.actual;
    const affectedAgents: AgentId[] = ['budget', 'cagnotte', 'contrats'];
    return {
      id: presetId,
      title: 'Augmenter le plafond de 3 000 €',
      subtitle: 'Projection de marge de sécurité',
      affectedAgents,
      dimensions: [
        {
          dimension: 'Financier',
          currentValue: formatEur(bStats.cap),
          proposedValue: formatEur(newCap),
          deltaLabel: '+3 000 €',
          severity: 'ok',
          note: `Marge disponible portée à ${formatEur(newRemaining)}.`,
        },
        {
          dimension: 'Humain',
          currentValue: `${gStats.confirmed} confirmés`,
          proposedValue: `Jusqu’à +${Math.floor(3000 / unit)} possible`,
          deltaLabel: 'Capacité financière',
          severity: 'ok',
          note: 'Permet d’absorber les réponses RSVP en attente sans stress.',
        },
        {
          dimension: 'Temporel',
          currentValue: 'Inchangé',
          proposedValue: 'Inchangé',
          deltaLabel: '0 min',
          severity: 'ok',
          note: 'Aucun impact sur la couronne temporelle.',
        },
        {
          dimension: 'Logistique',
          currentValue: 'Actuelle',
          proposedValue: 'Plan B finançable',
          deltaLabel: 'Confort accru',
          severity: 'ok',
          note: 'Marge suffisante pour tente météo ou navette supplémentaire.',
        },
      ],
      warnings: [],
      summary: `Nouveau plafond : ${formatEur(newCap)} avec ${formatEur(newRemaining)} de marge.`,
      applyLabel: 'Appliquer (+3 000 €)',
    };
  }

  // change_venue
  const affectedAgents: AgentId[] = ['logistique', 'budget', 'placement', 'planning', 'communication', 'contrats'];
  return {
    id: presetId,
    title: 'Changer de lieu de réception',
    subtitle: 'Comparatif Domaine du Mont Noir vs Alternative +16 places',
    affectedAgents,
    dimensions: [
      {
        dimension: 'Financier',
        currentValue: formatEur(bStats.actual),
        proposedValue: formatEur(bStats.actual + 1800),
        deltaLabel: '+1 800 € (est.)',
        severity: bStats.remaining - 1800 < 0 ? 'critical' : 'attention',
        note: 'Estimation incluant location de salle et transport additionnel.',
      },
      {
        dimension: 'Humain',
        currentValue: `${totalSeats} places`,
        proposedValue: `${totalSeats + 16} places`,
        deltaLabel: '+16 places',
        severity: 'ok',
        note: 'Résout tout risque de saturation de la salle.',
      },
      {
        dimension: 'Temporel',
        currentValue: 'Plan actuel',
        proposedValue: 'Reconnaissance +1j',
        deltaLabel: 'Révision planning',
        severity: 'attention',
        note: 'Les temps de trajet devront être recalculés sur le cadran.',
      },
      {
        dimension: 'Logistique',
        currentValue: wedding.profile.venue,
        proposedValue: 'Domaine de la Clairière (démo)',
        deltaLabel: 'Refonte accès',
        severity: 'critical',
        note: 'Tous les prestataires et invités devront recevoir la nouvelle adresse.',
      },
    ],
    warnings: [
      'Un changement de lieu invalide temporairement les itinéraires navettes et contrats liés.',
      'Action simulée : vérifiez les disponibilités réelles avant décision.',
    ],
    summary: 'Alternative plus spacieuse (+16 places) mais impact logistique majeur et +1 800 € estimés.',
    applyLabel: 'Appliquer le changement de lieu',
  };
}

/**
 * Applies a previously previewed simulation ONLY after explicit human confirmation.
 * Returns updated snapshot + descriptive label for the Undo stack.
 */
export function applySimulationPreset(
  snapshot: EngineSnapshot,
  presetId: SimulationPresetId
): { nextSnapshot: EngineSnapshot; label: string; sourceAgent: AgentId } {
  const w = snapshot.wedding;

  if (presetId === 'add_10_guests') {
    const extras = Array.from({ length: 10 }, (_, idx) => ({
      id: `g-sim-${Date.now()}-${idx}`,
      name: `Invité ajouté #${idx + 1}`,
      group: 'Amis' as const,
      rsvp: 'confirmed' as const,
      dietary: 'Classique',
      tableId: null,
    }));
    const updatedWedding: WeddingDataState = { ...w, guests: [...extras, ...w.guests] };
    const catering = recalculateCateringLine(updatedWedding);
    return {
      nextSnapshot: {
        ...snapshot,
        wedding: { ...updatedWedding, budget: catering.budget },
      },
      label: '+10 invités confirmés',
      sourceAgent: 'invites',
    };
  }

  if (presetId === 'move_ceremony') {
    const timeline = w.timeline.map((ev) => ({
      ...ev,
      startMinutes: Math.min(1430, ev.startMinutes + 60),
      status: 'shifted' as const,
    }));
    const logistics = w.logistics.map((leg) => ({
      ...leg,
      timeMinutes: Math.min(1435, leg.timeMinutes + 60),
      status: 'alert' as const,
    }));
    return {
      nextSnapshot: {
        ...snapshot,
        wedding: { ...w, timeline, logistics },
      },
      label: 'Cérémonie déplacée (+60 min)',
      sourceAgent: 'planning',
    };
  }

  if (presetId === 'remove_vendor') {
    const budget = w.budget.filter((l) => l.id !== 'b5');
    const vendors = w.vendors.filter((v) => !v.specialty.toLowerCase().includes('fleur'));
    return {
      nextSnapshot: {
        ...snapshot,
        wedding: { ...w, budget, vendors },
      },
      label: 'Prestation florale retirée',
      sourceAgent: 'prestataires',
    };
  }

  if (presetId === 'budget_minus_2000') {
    return {
      nextSnapshot: {
        ...snapshot,
        wedding: {
          ...w,
          profile: { ...w.profile, budgetCap: Math.max(1000, w.profile.budgetCap - 2000) },
        },
      },
      label: 'Plafond budgétaire −2 000 €',
      sourceAgent: 'budget',
    };
  }

  if (presetId === 'budget_plus_3000') {
    return {
      nextSnapshot: {
        ...snapshot,
        wedding: {
          ...w,
          profile: { ...w.profile, budgetCap: w.profile.budgetCap + 3000 },
        },
      },
      label: 'Plafond budgétaire +3 000 €',
      sourceAgent: 'budget',
    };
  }

  // change_venue
  const updatedTables = [
    ...w.tables,
    { id: `t-ext-${Date.now()}`, name: 'Table Panorama A', capacity: 8, angleDeg: 18 },
    { id: `t-ext-${Date.now() + 1}`, name: 'Table Panorama B', capacity: 8, angleDeg: 54 },
  ];
  const updatedBudget = [
    ...w.budget,
    {
      id: `b-venue-${Date.now()}`,
      category: 'Ajustement lieu',
      vendor: 'Domaine de la Clairière (démo)',
      planned: 1800,
      actual: 1800,
      paid: 0,
    },
  ];
  return {
    nextSnapshot: {
      ...snapshot,
      wedding: {
        ...w,
        profile: { ...w.profile, venue: 'Domaine de la Clairière (démo)' },
        tables: updatedTables,
        budget: updatedBudget,
      },
    },
    label: 'Lieu modifié (Domaine de la Clairière)',
    sourceAgent: 'logistique',
  };
}

// =====================================================================
// JUMEAU NUMÉRIQUE INTELLIGENT DU MARIAGE & OPTIMISATION MULTICRITÈRE
// Extension déterministe (0 € IA) réutilisant CAPABILITY_REGISTRY,
// calculateurs économiques, préférences mémorisées et état isolé cloné.
// =====================================================================

// =====================================================================

export type DigitalTwinScenarioId =
  | 'guests_80_to_100'
  | 'budget_cut_3000'
  | 'ceremony_delay_120'
  | 'dj_unavailable'
  | 'weather_plan_b'
  | 'incompatible_constraints'
  | 'insufficient_data'
  | 'remove_vendor'
  | 'change_venue'
  | 'custom';

export interface DigitalTwinInputs {
  scenarioId: DigitalTwinScenarioId;
  targetGuestCount?: number;
  budgetSavingTargetEur?: number;
  ceremonyDelayMinutes?: number;
  djUnavailable?: boolean;
  rainPlanB?: boolean;
  removeFloral?: boolean;
  changeVenue?: boolean;
  customBudgetCapEur?: number;
  simulateInsufficientData?: boolean;
}

export interface TwinRosaceSummary {
  badgeLabel?: string;
  headline: string;
  primaryValue: string;
  subtitle: string;
  positiveAgents: AgentId[];
  negativeAgents: AgentId[];
  decisionAgents: AgentId[];
  affectedAgents: AgentId[];
  conflictCount: number;
}

export interface DigitalTwinResult {
  scenarioId: DigitalTwinScenarioId;
  title: string;
  summary: string;
  /** Isolated deep-cloned state — live wedding is NEVER mutated */
  twinWedding: WeddingDataState;
  affectedAgents: AgentId[];
  positiveAgents: AgentId[];
  negativeAgents: AgentId[];
  decisionAgents: AgentId[];
  mobilizedCapabilities: Array<{ id: string; agentId: AgentId; name: string }>;
  dimensions: SimulationImpactDimension[];
  positiveImpacts: string[];
  negativeImpacts: string[];
  requiredDecisions: string[];
  incompatibleConstraints: string[];
  missingInfo: string[];
  preservedPreferences: string[];
  economicBefore: EconomicBreakdown;
  economicAfter: EconomicBreakdown;
  savingsPlan: DetailedSavingsPlan | null;
  rosaceSummary: TwinRosaceSummary;
  applicable: boolean;
  applyLabel: string;
  simulated: true;
}

export interface OptimizationWeights {
  budget: number;      // 1..5
  comfort: number;     // 1..5
  quality: number;     // 1..5
  schedule: number;    // 1..5
  logistics: number;   // 1..5
  preferences: number; // 1..5
}

export const DEFAULT_OPTIMIZATION_WEIGHTS: OptimizationWeights = {
  budget: 4,
  comfort: 4,
  quality: 3,
  schedule: 4,
  logistics: 3,
  preferences: 5,
};

export type OptimizationProfileId = 'economique' | 'equilibre' | 'confort';

export interface OptimizationScenarioCard {
  id: OptimizationProfileId;
  label: string;
  subtitle: string;
  feasible: boolean;
  score: number; // deterministic 0..100 heuristic score — NOT a proven global optimum
  projectedCommitted: number;
  projectedAvailable: number;
  guestCapacityDelta: number;
  pros: string[];
  cons: string[];
  constraintsBroken: string[];
  appliedInputs: DigitalTwinInputs;
}

export interface OptimizationResult {
  cards: OptimizationScenarioCard[];
  missingData: string[];
  honestyNote: string;
  weightsUsed: OptimizationWeights;
}

export const DIGITAL_TWIN_SCENARIOS: Array<{
  id: DigitalTwinScenarioId;
  shortLabel: string;
  title: string;
  description: string;
}> = [
  {
    id: 'guests_80_to_100',
    shortLabel: '80 → 100 inv.',
    title: 'Passage à 100 invités confirmés',
    description: 'Teste la capacité de salle, le surcoût traiteur, les tables et les navettes sur copie isolée.',
  },
  {
    id: 'budget_cut_3000',
    shortLabel: 'Budget −3 k€',
    title: 'Objectif de réduction de 3 000 €',
    description: 'Sépare économies calculables et hypothétiques sans toucher aux contrats signés.',
  },
  {
    id: 'ceremony_delay_120',
    shortLabel: 'Cérémonie +2h',
    title: 'Retard de cérémonie de 2 heures',
    description: 'Propage +120 min sur cocktail, dîner, DJ, navettes et limite nocturne contractuelle.',
  },
  {
    id: 'dj_unavailable',
    shortLabel: 'DJ indispo.',
    title: 'Indisponibilité du DJ',
    description: 'Évalue le repli musical, l’impact ambiance, les risques contractuels et les décisions requises.',
  },
  {
    id: 'weather_plan_b',
    shortLabel: 'Plan B météo',
    title: 'Activation du Plan B pluie / orage',
    description: 'Bascule cérémonie et cocktail vers l’Orangerie avec contrôle capacité, son et signalétique.',
  },
  {
    id: 'incompatible_constraints',
    shortLabel: 'Conflit strict',
    title: 'Contraintes incompatibles',
    description: 'Budget maximal inférieur aux contrats signés avec 100 invités obligatoires.',
  },
  {
    id: 'insufficient_data',
    shortLabel: 'Infos manquantes',
    title: 'Données insuffisantes',
    description: 'Vérifie comment le moteur signale explicitement les paramètres manquants sans inventer.',
  },
  {
    id: 'remove_vendor',
    shortLabel: 'Sans fleuriste',
    title: 'Retirer la prestation florale',
    description: 'Simule la suppression d’une prestation non signée et l’économie associée.',
  },
  {
    id: 'change_venue',
    shortLabel: 'Autre lieu',
    title: 'Changer de lieu de réception',
    description: 'Évalue un lieu alternatif (+16 places, +1 800 € estimés) face aux engagements actuels.',
  },
];

/** Strict deep clone ensuring real WeddingDataState is NEVER mutated during a simulation. */
export function cloneWeddingState(wedding: WeddingDataState): WeddingDataState {
  return JSON.parse(JSON.stringify(wedding)) as WeddingDataState;
}

function resolveCapabilities(ids: string[]): Array<{ id: string; agentId: AgentId; name: string }> {
  const out: Array<{ id: string; agentId: AgentId; name: string }> = [];
  for (const id of ids) {
    const cap = getCapabilityById(id);
    if (cap) out.push({ id: cap.id, agentId: cap.agentId, name: cap.name });
  }
  return out;
}

function detectMissingInfo(wedding: WeddingDataState): string[] {
  const missing: string[] = [];
  if (!wedding.profile.dateISO || wedding.profile.dateLabel === 'Date à définir') {
    missing.push('Date exacte du mariage non renseignée.');
  }
  if (!wedding.profile.venue || wedding.profile.venue === 'Lieu à rechercher') {
    missing.push('Lieu de réception non confirmé.');
  }
  if (wedding.profile.cateringPerGuest <= 0) {
    missing.push('Tarif unitaire traiteur manquant : coût par convive non calculable.');
  }
  if (wedding.guests.length === 0) {
    missing.push('Liste nominative des invités vide.');
  }
  if (wedding.tables.length === 0) {
    missing.push('Plan de tables non configuré.');
  }
  if (wedding.vendors.length === 0) {
    missing.push('Aucun prestataire enregistré.');
  }
  if (wedding.contracts.length === 0) {
    missing.push('Aucun contrat renseigné (clauses et acomptes inconnus).');
  }
  return missing;
}

function checkPreservedPreferences(
  prefs: DecisionPreference[] | undefined,
  scenarioId: DigitalTwinScenarioId,
  twinWedding: WeddingDataState
): { preserved: string[]; broken: string[] } {
  const preserved: string[] = [];
  const broken: string[] = [];
  if (!prefs || prefs.length === 0) return { preserved, broken };

  for (const p of prefs) {
    const lower = p.label.toLowerCase();
    if (p.strength === 'indispensable') {
      if (scenarioId === 'change_venue' && lower.includes('domaine')) {
        broken.push(`Préférence indispensable impactée : « ${p.label} » (changement de lieu).`);
      } else if (scenarioId === 'dj_unavailable' && (lower.includes('dj') || lower.includes('musique'))) {
        broken.push(`Préférence indispensable impactée : « ${p.label} ».`);
      } else if (
        scenarioId === 'remove_vendor' &&
        (lower.includes('fleur') || lower.includes('scéno'))
      ) {
        broken.push(`Préférence indispensable impactée : « ${p.label} ».`);
      } else if (
        twinWedding.budget.some((l) => l.vendor.toLowerCase().includes(lower) && l.actual > 0) ||
        p.domain === 'logistics' ||
        p.domain === 'vendors'
      ) {
        preserved.push(`Protégé (${p.strength}) : « ${p.label} ».`);
      }
    } else if (p.strength === 'exclu') {
      preserved.push(`Exclusion respectée : « ${p.label} ».`);
    }
  }
  return { preserved, broken };
}

/**
 * Universal Digital Twin simulation engine.
 * Works exclusively on a deep-cloned copy of the live wedding state and mobilizes
 * the 12 existing agents through CAPABILITY_REGISTRY without modifying validated data.
 */
export function runDigitalTwinSimulation(
  realWedding: WeddingDataState,
  inputs: DigitalTwinInputs
): DigitalTwinResult {
  const twin = cloneWeddingState(realWedding);
  const econBefore = computeEconomicBreakdown(realWedding);
  const gBefore = computeGuestStats(realWedding);
  const totalSeatsBefore = computeTableStats(realWedding).reduce((s, t) => s + t.capacity, 0);
  const unit = twin.profile.cateringPerGuest;

  let title = 'Simulation personnalisée';
  let summary = '';
  let primaryValue = 'Jumeau';
  let subtitle = 'copie isolée';
  let savingsPlan: DetailedSavingsPlan | null = null;

  const positiveImpacts: string[] = [];
  const negativeImpacts: string[] = [];
  const requiredDecisions: string[] = [];
  const incompatibleConstraints: string[] = [];
  const missingInfo: string[] = detectMissingInfo(twin);

  const positiveAgents = new Set<AgentId>();
  const negativeAgents = new Set<AgentId>();
  const decisionAgents = new Set<AgentId>();
  const affectedAgents = new Set<AgentId>();
  const capabilityIds = new Set<string>(['securite.audit_gates']);

  const addAgents = (list: AgentId[]) => list.forEach((a) => affectedAgents.add(a));

  const sid = inputs.scenarioId;

  // Scenario: Insufficient data (explicit test or genuinely incomplete project)
  if (sid === 'insufficient_data' || inputs.simulateInsufficientData) {
    title = 'Simulation sur données insuffisantes';
    twin.profile.dateLabel = 'Date à définir';
    twin.profile.dateISO = '';
    twin.profile.venue = 'Lieu à rechercher';
    twin.profile.cateringPerGuest = 0;
    twin.guests = [];
    twin.tables = [];
    twin.vendors = [];
    twin.contracts = [];
    missingInfo.length = 0;
    missingInfo.push(...detectMissingInfo(twin));
    addAgents(['planning', 'invites', 'placement', 'budget', 'prestataires', 'contrats', 'securite']);
    decisionAgents.add('invites');
    decisionAgents.add('budget');
    negativeAgents.add('securite');
    capabilityIds.add('contrats.check_deadlines');
    negativeImpacts.push(`${missingInfo.length} information(s) critique(s) manquante(s) — aucun chiffre inventé.`);
    requiredDecisions.push('Renseigner le lieu, la date, l’effectif estimé et le tarif traiteur avant toute optimisation.');
    primaryValue = `${missingInfo.length} manques`;
    subtitle = 'aucun tarif inventé';
    summary = 'Le moteur refuse de fabriquer des tarifs ou engagements fictifs et liste précisément les données à compléter.';
  } else {
    // 1. Guests modification (preset 80 -> 100 or custom slider)
    const desiredConfirmed =
      sid === 'guests_80_to_100'
        ? 100
        : sid === 'incompatible_constraints'
        ? 100
        : inputs.targetGuestCount;

    if (typeof desiredConfirmed === 'number' && desiredConfirmed !== gBefore.confirmed) {
      const delta = desiredConfirmed - gBefore.confirmed;
      if (delta > 0) {
        const extras = Array.from({ length: delta }, (_, i) => ({
          id: `g-twin-${i + 1}`,
          name: `Invité simulé #${i + 1}`,
          group: 'Amis' as const,
          rsvp: 'confirmed' as const,
          dietary: 'Classique',
          tableId: null,
        }));
        twin.guests = [...extras, ...twin.guests];
      } else {
        let toRemove = Math.abs(delta);
        twin.guests = twin.guests.map((g) => {
          if (toRemove > 0 && g.rsvp === 'confirmed') {
            toRemove--;
            return { ...g, rsvp: 'declined' as const, tableId: null };
          }
          return g;
        });
      }
      const cat = recalculateCateringLine(twin);
      twin.budget = cat.budget;
      twin.profile.expectedGuests = Math.max(twin.profile.expectedGuests, desiredConfirmed);

      const costDelta = cat.expectedActual - cat.previousActual;
      const seatDelta = desiredConfirmed - totalSeatsBefore;
      addAgents(['invites', 'placement', 'budget', 'prestataires', 'logistique', 'cagnotte', 'communication']);
      capabilityIds.add('invites.update_rsvp');
      capabilityIds.add('placement.rebalance_tables');
      capabilityIds.add('budget.recalc_catering');
      capabilityIds.add('prestataires.prepare_update');

      if (delta > 0) {
        positiveImpacts.push(`+${delta} convives accueillis (total confirmé : ${desiredConfirmed}).`);
        positiveAgents.add('invites');
        if (costDelta > 0) {
          negativeImpacts.push(`Traiteur recalculé à +${formatEur(costDelta)} (${delta} × ${formatEur(unit)}).`);
          negativeAgents.add('budget');
          decisionAgents.add('budget');
        }
        if (seatDelta > 0) {
          const extraTables = Math.ceil(seatDelta / 8);
          negativeImpacts.push(`Capacité dépassée de ${seatDelta} place(s) : +${extraTables} table(s) requise(s).`);
          negativeAgents.add('placement');
          decisionAgents.add('placement');
          requiredDecisions.push(`Valider l’ajout de ${extraTables} table(s) (${seatDelta} sièges) et vérifier les navettes.`);
        }
        requiredDecisions.push(`Confirmer la hausse d’effectif auprès du traiteur avant signature définitive.`);
        if (sid === 'guests_80_to_100') {
          title = `Passage à ${desiredConfirmed} invités confirmés`;
          primaryValue = costDelta >= 0 ? `+${formatEur(costDelta)}` : formatEur(costDelta);
          subtitle = `${seatDelta > 0 ? `+${seatDelta} sièges requis` : 'capacité OK'}`;
          summary = `Le traiteur passe de ${formatEur(cat.previousActual)} à ${formatEur(cat.expectedActual)}. ${seatDelta > 0 ? `Il manque ${seatDelta} places assises.` : 'La salle actuelle suffit.'}`;
        }
      } else {
        positiveImpacts.push(`Économie traiteur calculable de ${formatEur(Math.abs(costDelta))} (${Math.abs(delta)} couverts).`);
        positiveAgents.add('budget');
        positiveAgents.add('placement');
        negativeImpacts.push(`${Math.abs(delta)} invité(s) retiré(s) de la projection.`);
        negativeAgents.add('invites');
      }
    }

    // 2. Budget saving objective (e.g., -3 000 €)
    const savingTarget =
      sid === 'budget_cut_3000'
        ? 3000
        : inputs.budgetSavingTargetEur && inputs.budgetSavingTargetEur > 0
        ? inputs.budgetSavingTargetEur
        : 0;

    if (savingTarget > 0) {
      savingsPlan = computeDetailedSavingsPlan(twin, savingTarget);
      addAgents(['budget', 'contrats', 'prestataires', 'cagnotte', 'securite']);
      capabilityIds.add('budget.savings_plan');
      capabilityIds.add('contrats.check_deadlines');

      // Apply only calculable savings to twin preview without altering signed contracts
      for (const s of savingsPlan.suggestions.filter((x) => x.kind === 'calculable')) {
        twin.budget = twin.budget.map((line) =>
          line.category === s.category && line.vendor === s.vendor
            ? { ...line, actual: Math.max(line.paid, line.actual - s.saving) }
            : line
        );
      }

      if (savingsPlan.calculableTotal > 0) {
        positiveImpacts.push(`Économie calculable sans toucher aux contrats signés : −${formatEur(savingsPlan.calculableTotal)}.`);
        positiveAgents.add('budget');
      }
      if (savingsPlan.hypotheticalTotal > 0) {
        negativeImpacts.push(`Économie hypothétique nécessitant négociation : −${formatEur(savingsPlan.hypotheticalTotal)}.`);
        decisionAgents.add('prestataires');
        requiredDecisions.push('Négocier les devis non signés (aucun tarif fictif appliqué automatiquement).');
      }
      if (savingsPlan.unmetTarget > 0) {
        incompatibleConstraints.push(
          `Objectif de −${formatEur(savingTarget)} partiellement atteignable : il reste ${formatEur(savingsPlan.unmetTarget)} non couverts sans rompre des contrats signés ou des préférences indispensables.`
        );
        negativeAgents.add('contrats');
        negativeAgents.add('budget');
      }
      if (sid === 'budget_cut_3000') {
        title = 'Objectif de réduction budgétaire de 3 000 €';
        primaryValue = `−${formatEur(savingsPlan.calculableTotal)}`;
        subtitle = `calculables · −${formatEur(savingsPlan.hypotheticalTotal)} hyp.`;
        summary = `${formatEur(savingsPlan.calculableTotal)} immédiatement calculables sur dépassements non signés ; ${formatEur(savingsPlan.hypotheticalTotal)} à négocier humainement.`;
      }
    }

    // 3. Incompatible constraints explicit scenario
    if (sid === 'incompatible_constraints') {
      const impossiblyLowCap = Math.max(1000, econBefore.nonCompressibleTotal - 2000);
      twin.profile.budgetCap = impossiblyLowCap;
      const econCheck = computeEconomicBreakdown(twin);
      addAgents(['budget', 'invites', 'placement', 'contrats', 'securite', 'prestataires']);
      decisionAgents.add('budget');
      decisionAgents.add('contrats');
      negativeAgents.add('budget');
      negativeAgents.add('contrats');
      negativeAgents.add('placement');
      negativeAgents.add('securite');
      incompatibleConstraints.push(
        `Plafond fixé à ${formatEur(impossiblyLowCap)} inférieur aux seuls engagements incompressibles (${formatEur(econCheck.nonCompressibleTotal)}).`
      );
      incompatibleConstraints.push(
        `Déficit incompressible de ${formatEur(econCheck.committed - impossiblyLowCap)} avec 100 invités maintenus.`
      );
      requiredDecisions.push('Relâcher au moins une contrainte : plafond budgétaire, nombre d’invités ou périmètre prestataires.');
      title = 'Contraintes incompatibles détectées';
      primaryValue = 'Conflit';
      subtitle = `écart ${formatEur(econCheck.committed - impossiblyLowCap)}`;
      summary = 'Aucune solution réalisable ne respecte simultanément ce plafond, les contrats signés et 100 invités confirmés.';
    }

    // 4. Ceremony delay (e.g., +120 min)
    const delayMin =
      sid === 'ceremony_delay_120'
        ? 120
        : inputs.ceremonyDelayMinutes ?? 0;

    if (delayMin > 0) {
      twin.timeline = twin.timeline.map((ev) => {
        if (ev.startMinutes >= 870) {
          return { ...ev, startMinutes: ev.startMinutes + delayMin, status: 'shifted' as const };
        }
        return ev;
      });
      twin.logistics = twin.logistics.map((leg) =>
        leg.timeMinutes >= 840 ? { ...leg, timeMinutes: leg.timeMinutes + delayMin, status: 'alert' as const } : leg
      );
      addAgents(['planning', 'logistique', 'musique', 'prestataires', 'souvenirs', 'communication', 'securite']);
      capabilityIds.add('planning.shift_timeline');
      capabilityIds.add('logistique.check_dependencies');
      capabilityIds.add('musique.adapt_set');
      capabilityIds.add('communication.draft_notice');

      const dinner = twin.timeline.find((e) => e.id === 'e7');
      const party = twin.timeline.find((e) => e.id === 'e8');
      const partyEnd = party ? party.startMinutes + party.durationMinutes : 1530 + delayMin;
      const pastLimit = partyEnd > 1590; // 02h30

      negativeAgents.add('planning');
      negativeAgents.add('logistique');
      negativeAgents.add('musique');
      decisionAgents.add('communication');
      decisionAgents.add('prestataires');

      negativeImpacts.push(
        `Cascade de +${delayMin} min : dîner repoussé à ${dinner ? formatMinutes(dinner.startMinutes) : 'tardif'} et fin de soirée à ${formatMinutes(partyEnd)}.`
      );
      if (pastLimit) {
        incompatibleConstraints.push(
          `La fin de soirée simulée (${formatMinutes(partyEnd)}) dépasse la limite sonore habituelle (02h30).`
        );
      }
      requiredDecisions.push('Arbitrer entre compression du cocktail et prolongation nocturne négociée (DJ / navettes).');
      requiredDecisions.push('Valider le brouillon d’information destiné aux invités et prestataires (aucun envoi auto).');

      if (sid === 'ceremony_delay_120') {
        title = 'Retard de cérémonie de 2 heures (+120 min)';
        primaryValue = '+120 min';
        subtitle = pastLimit ? 'dépassement limite nuit' : 'cascade horaire';
        summary = `Toutes les séquences dès l’accueil glissent de 2 heures. Risque direct sur la durée de soirée, le coucher de soleil photo et les navettes retour.`;
      }
    }

    // 5. DJ unavailable
    if (sid === 'dj_unavailable' || inputs.djUnavailable) {
      twin.vendors = twin.vendors.map((v) =>
        /dj|musique/i.test(v.specialty) ? { ...v, status: 'delayed' as const, delayMinutes: 999 } : v
      );
      addAgents(['musique', 'prestataires', 'contrats', 'planning', 'communication', 'budget', 'securite']);
      capabilityIds.add('musique.adapt_set');
      capabilityIds.add('prestataires.prepare_update');
      capabilityIds.add('communication.draft_notice');

      negativeAgents.add('musique');
      negativeAgents.add('prestataires');
      decisionAgents.add('musique');
      decisionAgents.add('contrats');

      const djContract = twin.contracts.find((c) => /dj|sono/i.test(c.title));
      positiveImpacts.push('La playlist de secours locale permet de maintenir une ambiance continue pendant le dîner.');
      positiveAgents.add('souvenirs');
      negativeImpacts.push('Ouverture de bal et soirée dansante exposées sans prestation DJ confirmée.');
      if (djContract && djContract.status !== 'signed') {
        positiveImpacts.push(`Contrat « ${djContract.title} » non encore signé : flexibilité juridique supérieure.`);
        positiveAgents.add('contrats');
      } else if (djContract) {
        negativeImpacts.push(`Contrat signé : vérifier la clause de remplacement ou de remboursement d’acompte.`);
      }
      requiredDecisions.push('Contacter un DJ remplaçant (tarif réel à obtenir — aucun tarif inventé) ou activer la formule acoustique prolongée.');
      requiredDecisions.push('Valider le brouillon de relance contractuelle avant tout envoi externe.');

      if (sid === 'dj_unavailable') {
        title = 'Indisponibilité du DJ';
        primaryValue = 'DJ absent';
        subtitle = 'repli acoustique prêt';
        summary = 'La cérémonie et le cocktail restent couverts par le trio acoustique ; la soirée dansante nécessite une décision de remplacement.';
      }
    }

    // 6. Weather Plan B (Rain)
    if (sid === 'weather_plan_b' || inputs.rainPlanB) {
      twin.timeline = twin.timeline.map((ev) => {
        if (/terrasse|cour|vignes|allée/i.test(ev.zone)) {
          return { ...ev, zone: 'Orangerie (Plan B)', status: 'shifted' as const };
        }
        return ev;
      });
      twin.logistics = twin.logistics.map((l) =>
        l.id === 'l2' ? { ...l, to: 'Orangerie (Plan B)', status: 'alert' as const } : l
      );
      addAgents(['planning', 'logistique', 'placement', 'musique', 'souvenirs', 'communication', 'securite']);
      capabilityIds.add('planning.activate_plan_b');
      capabilityIds.add('logistique.check_dependencies');
      capabilityIds.add('communication.draft_notice');

      positiveImpacts.push('Orangerie déjà référencée comme espace couvert de repli au Domaine du Mont Noir.');
      positiveAgents.add('securite');
      negativeImpacts.push('Sonorisation et éclairage extérieur à transférer sous abri (+30 min de manutention estimés).');
      negativeImpacts.push('Séance photo extérieure « Vignes Hautes » à adapter en intérieur / sous porche.');
      negativeAgents.add('logistique');
      negativeAgents.add('souvenirs');
      decisionAgents.add('planning');
      decisionAgents.add('communication');
      requiredDecisions.push('Valider la bascule vers l’Orangerie et vérifier la capacité debout/assise avec le lieu.');
      requiredDecisions.push('Valider le message météo à envoyer aux invités la veille (simulation).');

      if (sid === 'weather_plan_b') {
        title = 'Plan B météo (repli Orangerie)';
        primaryValue = 'Plan B';
        subtitle = 'repli couvert actif';
        summary = 'Cérémonie, cocktail et sonorisation sont redirigés vers l’Orangerie avec une hausse de coordination logistique maîtrisable.';
      }
    }

    // 7. Remove floral vendor
    if (sid === 'remove_vendor' || inputs.removeFloral) {
      const floral = twin.budget.find((l) => l.id === 'b5') ?? twin.budget.find((l) => /fleur/i.test(l.category));
      if (floral) {
        const saving = Math.max(0, floral.actual - floral.paid);
        twin.budget = twin.budget.filter((l) => l.id !== floral.id);
        twin.vendors = twin.vendors.filter((v) => !/fleur/i.test(v.specialty));
        positiveImpacts.push(`Économie potentielle jusqu’à ${formatEur(saving)} (hors acompte déjà payé de ${formatEur(floral.paid)}).`);
        positiveAgents.add('budget');
        negativeImpacts.push('Scénographie florale réduite — alternative maison ou témoins à prévoir.');
        negativeAgents.add('prestataires');
        decisionAgents.add('contrats');
        addAgents(['prestataires', 'contrats', 'budget', 'communication', 'souvenirs']);
        requiredDecisions.push('Vérifier les conditions d’annulation avant toute décision définitive.');
        if (sid === 'remove_vendor') {
          title = `Retirer : ${floral.vendor}`;
          primaryValue = `−${formatEur(saving)}`;
          subtitle = 'hors acompte versé';
          summary = `La suppression réduit le budget engagé mais exige de vérifier l’acompte (${formatEur(floral.paid)}) déjà versé.`;
        }
      }
    }

    // 8. Change venue
    if (sid === 'change_venue' || inputs.changeVenue) {
      twin.profile.venue = 'Domaine de la Clairière (alternative)';
      twin.tables = [
        ...twin.tables,
        { id: 't-alt-a', name: 'Table Panorama A', capacity: 8, angleDeg: 18 },
        { id: 't-alt-b', name: 'Table Panorama B', capacity: 8, angleDeg: 54 },
      ];
      twin.budget = [
        ...twin.budget,
        { id: 'b-alt-venue', category: 'Ajustement lieu (est.)', vendor: 'Alternative', planned: 1800, actual: 1800, paid: 0 },
      ];
      addAgents(['logistique', 'budget', 'placement', 'planning', 'contrats', 'communication']);
      positiveImpacts.push('+16 places assises supplémentaires résolvant tout risque de saturation.');
      positiveAgents.add('placement');
      negativeImpacts.push('Impact logistique majeur : +1 800 € estimés (à confirmer par devis réel) et refonte des navettes.');
      negativeAgents.add('budget');
      negativeAgents.add('logistique');
      decisionAgents.add('contrats');
      requiredDecisions.push('Contrôler les pénalités de résiliation de la convention signée au Domaine du Mont Noir.');
      if (sid === 'change_venue') {
        title = 'Changer de lieu de réception';
        primaryValue = '+16 pl.';
        subtitle = '+1 800 € estimés';
        summary = 'Alternative plus vaste mais lourde contractuellement et logistiquement si la convention initiale est déjà signée.';
      }
    }
  }

  // Always check preferences protection & budget ceiling impact
  const econAfter = computeEconomicBreakdown(twin);
  const prefCheck = checkPreservedPreferences(realWedding.preferences, sid, twin);
  if (prefCheck.broken.length > 0) {
    incompatibleConstraints.push(...prefCheck.broken);
    negativeAgents.add('securite');
  }

  if (sid === 'custom' && !title.includes('—')) {
    title = 'Simulation combinée (Jumeau numérique)';
    const deltaEur = econAfter.committed - econBefore.committed;
    primaryValue = deltaEur === 0 ? 'Neutre' : deltaEur > 0 ? `+${formatEur(deltaEur)}` : formatEur(deltaEur);
    subtitle = `${affectedAgents.size} agents mobilisés`;
    summary = `État alternatif isolé comparant ${affectedAgents.size} agent(s) sans modifier vos données validées.`;
  }

  // Also allow custom budget cap override
  if (typeof inputs.customBudgetCapEur === 'number' && inputs.customBudgetCapEur > 0) {
    twin.profile.budgetCap = inputs.customBudgetCapEur;
  }

  const finalEconAfter = computeEconomicBreakdown(twin);
  if (finalEconAfter.overBudget && sid !== 'insufficient_data' && !incompatibleConstraints.some((c) => c.includes('Dépassement'))) {
    negativeImpacts.push(`Dépassement budgétaire simulé : ${formatEur(Math.abs(finalEconAfter.available))}.`);
    negativeAgents.add('budget');
  }

  const gAfter = computeGuestStats(twin);
  const totalSeatsAfter = computeTableStats(twin).reduce((s, t) => s + t.capacity, 0);
  const ceremonyBefore = realWedding.timeline.find((e) => e.id === 'e4')?.startMinutes ?? 900;
  const ceremonyAfter = twin.timeline.find((e) => e.id === 'e4')?.startMinutes ?? 900;

  const dimensions: SimulationImpactDimension[] = [
    {
      dimension: 'Financier',
      currentValue: formatEur(econBefore.committed),
      proposedValue: formatEur(finalEconAfter.committed),
      deltaLabel:
        finalEconAfter.committed === econBefore.committed
          ? '0 €'
          : finalEconAfter.committed > econBefore.committed
          ? `+${formatEur(finalEconAfter.committed - econBefore.committed)}`
          : `−${formatEur(econBefore.committed - finalEconAfter.committed)}`,
      severity: finalEconAfter.overBudget ? 'critical' : finalEconAfter.available < 1200 ? 'attention' : 'ok',
      note: `Disponible : ${formatEur(finalEconAfter.available)} · Prévisionnel : ${formatEur(finalEconAfter.forecast)}.`,
    },
    {
      dimension: 'Humain',
      currentValue: `${gBefore.confirmed} confirmés`,
      proposedValue: `${gAfter.confirmed} confirmés`,
      deltaLabel:
        gAfter.confirmed === gBefore.confirmed
          ? 'Inchangé'
          : `${gAfter.confirmed > gBefore.confirmed ? '+' : ''}${gAfter.confirmed - gBefore.confirmed} inv.`,
      severity: gAfter.confirmed > totalSeatsAfter ? 'critical' : 'ok',
      note:
        gAfter.confirmed > totalSeatsAfter
          ? `${gAfter.confirmed - totalSeatsAfter} invité(s) sans place assise.`
          : 'Capacité d’assise couverte.',
    },
    {
      dimension: 'Temporel',
      currentValue: formatMinutes(ceremonyBefore),
      proposedValue: formatMinutes(ceremonyAfter),
      deltaLabel: ceremonyAfter === ceremonyBefore ? '0 min' : `+${ceremonyAfter - ceremonyBefore} min`,
      severity: ceremonyAfter - ceremonyBefore >= 90 ? 'critical' : ceremonyAfter > ceremonyBefore ? 'attention' : 'ok',
      note:
        ceremonyAfter > ceremonyBefore
          ? 'Cascade appliquée aux séquences suivantes sur la couronne 24h.'
          : 'Horaires du jour J préservés.',
    },
    {
      dimension: 'Logistique',
      currentValue: `${totalSeatsBefore} places · ${realWedding.profile.venue}`,
      proposedValue: `${totalSeatsAfter} places · ${twin.profile.venue}`,
      deltaLabel: sid === 'weather_plan_b' ? 'Repli Orangerie' : `${twin.vendors.filter((v) => v.status === 'delayed').length > 0 ? 'Alerte prestataire' : 'Flux suivi'}`,
      severity:
        twin.vendors.some((v) => v.status === 'delayed') || sid === 'weather_plan_b' || sid === 'change_venue'
          ? 'attention'
          : 'ok',
      note: `${prefCheck.preserved.length} préférence(s) protégée(s).`,
    },
  ];

  // Fallback for affected agents if empty
  if (affectedAgents.size === 0) addAgents(['planning', 'budget', 'securite']);

  const affectedList = Array.from(affectedAgents);
  const posList = Array.from(positiveAgents);
  const negList = Array.from(negativeAgents);
  const decList = Array.from(decisionAgents);

  return {
    scenarioId: sid,
    title,
    summary,
    twinWedding: twin,
    affectedAgents: affectedList,
    positiveAgents: posList,
    negativeAgents: negList,
    decisionAgents: decList,
    mobilizedCapabilities: resolveCapabilities(Array.from(capabilityIds)),
    dimensions,
    positiveImpacts,
    negativeImpacts,
    requiredDecisions,
    incompatibleConstraints,
    missingInfo,
    preservedPreferences: prefCheck.preserved,
    economicBefore: econBefore,
    economicAfter: finalEconAfter,
    savingsPlan,
    rosaceSummary: {
      headline: title,
      primaryValue,
      subtitle,
      positiveAgents: posList,
      negativeAgents: negList,
      decisionAgents: decList,
      affectedAgents: affectedList,
      conflictCount: incompatibleConstraints.length,
    },
    applicable: sid !== 'insufficient_data' && sid !== 'incompatible_constraints',
    applyLabel:
      sid === 'insufficient_data'
        ? 'Compléter les données d’abord'
        : sid === 'incompatible_constraints'
        ? 'Résoudre le conflit avant d’appliquer'
        : 'Appliquer ce futur proposé',
    simulated: true,
  };
}

/**
 * Multi-criteria deterministic scenario comparator.
 * Compares Économique, Équilibré, and Confort strictly from available data.
 * NEVER claims mathematical global optimality — scores are transparent weighted heuristics.
 */
export function optimizeMultiCriteria(
  wedding: WeddingDataState,
  weights: OptimizationWeights
): OptimizationResult {
  const missingData = detectMissingInfo(wedding);
  const econ = computeEconomicBreakdown(wedding);
  const gStats = computeGuestStats(wedding);
  const totalSeats = computeTableStats(wedding).reduce((s, t) => s + t.capacity, 0);
  const savings3k = computeDetailedSavingsPlan(wedding, 3000);
  const totalW =
    Math.max(1, weights.budget + weights.comfort + weights.quality + weights.schedule + weights.logistics + weights.preferences);

  const scoreFormula = (raw: {
    budget: number;
    comfort: number;
    quality: number;
    schedule: number;
    logistics: number;
    preferences: number;
  }) =>
    Math.round(
      (raw.budget * weights.budget +
        raw.comfort * weights.comfort +
        raw.quality * weights.quality +
        raw.schedule * weights.schedule +
        raw.logistics * weights.logistics +
        raw.preferences * weights.preferences) /
        totalW
    );

  // 1. Économique — prioritizes calculable savings on non-signed lines without touching signed contracts
  const ecoCommitted = Math.max(econ.nonCompressibleTotal, econ.committed - savings3k.calculableTotal);
  const ecoAvail = econ.cap - ecoCommitted;
  const ecoBroken: string[] = [];
  const ecoPrefScore = (wedding.preferences ?? []).some(
    (p) => p.strength === 'indispensable' && /fleur/i.test(p.label)
  )
    ? 60
    : 88;
  const ecoCard: OptimizationScenarioCard = {
    id: 'economique',
    label: 'Économique',
    subtitle: 'Préserve les contrats signés, résorbe les dépassements non signés',
    feasible: ecoAvail >= 0 && ecoBroken.length === 0,
    score: scoreFormula({
      budget: 94,
      comfort: 72,
      quality: 74,
      schedule: 88,
      logistics: 86,
      preferences: ecoPrefScore,
    }),
    projectedCommitted: ecoCommitted,
    projectedAvailable: ecoAvail,
    guestCapacityDelta: totalSeats - gStats.confirmed,
    pros: [
      `Réduit l’engagé de ${formatEur(savings3k.calculableTotal)} (économie calculable).`,
      'Aucun contrat signé ni acompte remis en cause.',
    ],
    cons: [
      savings3k.unmetTarget > 0
        ? `Reste ${formatEur(savings3k.unmetTarget)} à négocier manuellement pour atteindre −3 000 €.`
        : 'Marges de décoration plus contenues.',
    ],
    constraintsBroken: ecoBroken,
    appliedInputs: { scenarioId: 'budget_cut_3000', budgetSavingTargetEur: 3000 },
  };

  // 2. Équilibré — preserves validated wedding state and current guest/vendor balance
  const balCard: OptimizationScenarioCard = {
    id: 'equilibre',
    label: 'Équilibré',
    subtitle: 'Maintient le projet validé actuel avec suivi des risques',
    feasible: !econ.overBudget && gStats.confirmed <= totalSeats,
    score: scoreFormula({
      budget: econ.overBudget ? 45 : 78,
      comfort: 85,
      quality: 86,
      schedule: 90,
      logistics: 84,
      preferences: 95,
    }),
    projectedCommitted: econ.committed,
    projectedAvailable: econ.available,
    guestCapacityDelta: totalSeats - gStats.confirmed,
    pros: [
      'Toutes les préférences indispensables et les horaires actuels sont conservés.',
      'Aucun réengagement ni changement de prestataire requis.',
    ],
    cons: [
      econ.forecastOverBudget
        ? `Risque si tous les invités en attente confirment (prévisionnel : ${formatEur(econ.forecast)}).`
        : 'Marge disponible à surveiller jusqu’aux dernières signatures.',
    ],
    constraintsBroken: econ.overBudget ? ['Plafond budgétaire dépassé'] : [],
    appliedInputs: { scenarioId: 'custom' },
  };

  // 3. Confort — absorbs pending guests & prioritizes room/weather comfort (Plan B ready)
  const comfortGuests = Math.max(gStats.confirmed, gStats.confirmed + gStats.pending);
  const comfortCost = econ.committed + gStats.pending * wedding.profile.cateringPerGuest;
  const comfortAvail = econ.cap - comfortCost;
  const comfortBroken: string[] = [];
  if (comfortAvail < 0) {
    comfortBroken.push(`Dépassement prévisionnel de ${formatEur(Math.abs(comfortAvail))} sans hausse du plafond.`);
  }
  if (comfortGuests > totalSeats) {
    comfortBroken.push(`Il manque ${comfortGuests - totalSeats} place(s) si tous les invités en attente confirment.`);
  }
  const comfortCard: OptimizationScenarioCard = {
    id: 'confort',
    label: 'Confort',
    subtitle: 'Intègre les invités en attente et sécurise le repli météo',
    feasible: comfortBroken.length === 0,
    score: scoreFormula({
      budget: comfortAvail >= 0 ? 68 : 38,
      comfort: 95,
      quality: 92,
      schedule: 86,
      logistics: 78,
      preferences: 94,
    }),
    projectedCommitted: comfortCost,
    projectedAvailable: comfortAvail,
    guestCapacityDelta: totalSeats - comfortGuests,
    pros: [
      'Absorbe tous les invités potentiels sans réduire l’accueil.',
      'Repli Orangerie anticipé pour le confort météo.',
    ],
    cons:
      comfortBroken.length > 0
        ? comfortBroken
        : ['Marge financière plus serrée en fin de préparation.'],
    constraintsBroken: comfortBroken,
    appliedInputs: {
      scenarioId: 'custom',
      targetGuestCount: comfortGuests,
      rainPlanB: true,
    },
  };

  return {
    cards: [ecoCard, balCard, comfortCard],
    missingData,
    weightsUsed: weights,
    honestyNote:
      'Les scores sont des indicateurs pondérés calculés localement sur les données disponibles — aucune solution n’est déclarée optimale au sens mathématique absolu.',
  };
}
