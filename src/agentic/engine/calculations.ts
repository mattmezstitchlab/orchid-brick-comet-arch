import { WeddingDataState } from './types';

/**
 * Pure deterministic, verifiable calculations.
 * AI never replaces arithmetic for budgets, capacities, or timelines.
 */

export function computeGuestStats(wedding: WeddingDataState) {
  const confirmed = wedding.guests.filter((g) => g.rsvp === 'confirmed').length;
  const pending = wedding.guests.filter((g) => g.rsvp === 'pending').length;
  const declined = wedding.guests.filter((g) => g.rsvp === 'declined').length;
  const seated = wedding.guests.filter((g) => g.rsvp === 'confirmed' && g.tableId !== null).length;
  const unseated = confirmed - seated;
  return {
    total: wedding.guests.length,
    confirmed,
    pending,
    declined,
    seated,
    unseated,
    responseRate: wedding.guests.length
      ? Math.round(((confirmed + declined) / wedding.guests.length) * 100)
      : 0,
  };
}

export function computeTableStats(wedding: WeddingDataState) {
  return wedding.tables.map((table) => {
    const occupants = wedding.guests.filter((g) => g.rsvp === 'confirmed' && g.tableId === table.id);
    const overbooked = occupants.length > table.capacity;
    return {
      ...table,
      occupants,
      occupied: occupants.length,
      free: Math.max(0, table.capacity - occupants.length),
      overbooked,
    };
  });
}

export function computeBudgetTotals(wedding: WeddingDataState) {
  const planned = wedding.budget.reduce((sum, l) => sum + l.planned, 0);
  const actual = wedding.budget.reduce((sum, l) => sum + l.actual, 0);
  const paid = wedding.budget.reduce((sum, l) => sum + l.paid, 0);
  const cap = wedding.profile.budgetCap;
  const remaining = cap - actual;
  const unpaid = actual - paid;
  const ratio = cap > 0 ? Math.min(100, Math.round((actual / cap) * 100)) : 0;

  return {
    cap,
    planned,
    actual,
    paid,
    unpaid,
    remaining,
    overBudget: remaining < 0,
    ratio,
  };
}

export function computeCagnotteTotals(wedding: WeddingDataState) {
  const confirmed = wedding.contributions
    .filter((c) => c.status === 'confirmed')
    .reduce((sum, c) => sum + c.amount, 0);
  const promised = wedding.contributions
    .filter((c) => c.status === 'promised')
    .reduce((sum, c) => sum + c.amount, 0);
  const target = wedding.profile.cagnotteTarget;
  const progress = target > 0 ? Math.min(100, Math.round((confirmed / target) * 100)) : 0;
  return {
    confirmed,
    promised,
    projected: confirmed + promised,
    target,
    remaining: Math.max(0, target - confirmed),
    progress,
    countConfirmed: wedding.contributions.filter((c) => c.status === 'confirmed').length,
  };
}

export function computeContractTotals(wedding: WeddingDataState) {
  const signed = wedding.contracts.filter((c) => c.status === 'signed').length;
  const pendingSignature = wedding.contracts.filter((c) => c.status === 'pending_signature').length;
  const dueSoon = wedding.contracts.filter((c) => c.status === 'due_soon').length;
  const amountDue = wedding.contracts
    .filter((c) => c.status !== 'signed' || c.amountDue > 0)
    .reduce((sum, c) => sum + c.amountDue, 0);
  return {
    total: wedding.contracts.length,
    signed,
    pendingSignature,
    dueSoon,
    amountDue,
  };
}

export function computeVendorSummary(wedding: WeddingDataState) {
  const confirmed = wedding.vendors.filter((v) => v.status === 'confirmed').length;
  const delayed = wedding.vendors.filter((v) => v.status === 'delayed').length;
  const pending = wedding.vendors.filter((v) => v.status === 'pending').length;
  return { total: wedding.vendors.length, confirmed, delayed, pending };
}

export function computeExpectedCatering(wedding: WeddingDataState) {
  const confirmedCount = wedding.guests.filter((g) => g.rsvp === 'confirmed').length;
  const pendingCount = wedding.guests.filter((g) => g.rsvp === 'pending').length;
  const unitCost = wedding.profile.cateringPerGuest;
  return {
    confirmedCount,
    pendingCount,
    unitCost,
    expectedActual: confirmedCount * unitCost,
    projectedWithPending: (confirmedCount + pendingCount) * unitCost,
  };
}

/**
 * Single canonical catering synchronization helper reused by
 * proactiveEngine, orchestrator scenarios, formulaEngine, and consequenceSimulator.
 */
export function recalculateCateringLine(wedding: WeddingDataState): {
  budget: WeddingDataState['budget'];
  changed: boolean;
  expectedActual: number;
  previousActual: number;
  confirmedCount: number;
  unitCost: number;
} {
  const { confirmedCount, unitCost, expectedActual } = computeExpectedCatering(wedding);
  const cateringLine = wedding.budget.find((l) => l.perGuestUnit);
  const previousActual = cateringLine ? cateringLine.actual : expectedActual;
  if (!cateringLine || cateringLine.actual === expectedActual) {
    return {
      budget: wedding.budget,
      changed: false,
      expectedActual,
      previousActual,
      confirmedCount,
      unitCost,
    };
  }
  return {
    budget: wedding.budget.map((l) => (l.perGuestUnit ? { ...l, actual: expectedActual } : l)),
    changed: true,
    expectedActual,
    previousActual,
    confirmedCount,
    unitCost,
  };
}

export function computeBudgetSavingsPlan(wedding: WeddingDataState, targetSavingEur: number) {
  const suggestions: Array<{ item: string; saving: number }> = [];
  let remainingTarget = Math.max(0, targetSavingEur);

  // First inspect real budget variances (actual > planned)
  const overLines = wedding.budget
    .filter((l) => !l.perGuestUnit && l.actual > l.planned)
    .sort((a, b) => b.actual - b.planned - (a.actual - a.planned));

  for (const line of overLines) {
    if (remainingTarget <= 0) break;
    const variance = line.actual - line.planned;
    const saving = Math.min(variance, remainingTarget);
    suggestions.push({
      item: `${line.category} (${line.vendor}) — résorber le dépassement réel`,
      saving,
    });
    remainingTarget -= saving;
  }

  // Fallback allocations on flexible non-fixed categories for the remainder
  if (remainingTarget > 0) {
    const flexible = [
      { item: 'Décoration florale — fleurs de saison locales', share: 0.4 },
      { item: 'Option dessert / buffet plutôt que pièce montée', share: 0.3 },
      { item: 'Location mobilier — réduction éléments secondaires', share: 0.3 },
    ];
    for (const f of flexible) {
      const s = Math.round(remainingTarget * f.share);
      if (s > 0) suggestions.push({ item: f.item, saving: s });
    }
  }

  const total = suggestions.reduce((sum, s) => sum + s.saving, 0);
  const current = computeBudgetTotals(wedding);
  return {
    suggestions,
    totalSaving: total,
    projectedBudget: current.actual - total,
  };
}

export interface EconomicBreakdown {
  cap: number;
  planned: number;
  committed: number;
  paid: number;
  available: number;
  forecast: number;
  unpaid: number;
  fixedTotal: number;
  variableTotal: number;
  depositsPaid: number;
  nonCompressibleTotal: number;
  signedVendors: string[];
  overBudget: boolean;
  forecastOverBudget: boolean;
  ratio: number;
}

export interface SavingsSuggestionDetail {
  id: string;
  category: string;
  vendor: string;
  saving: number;
  kind: 'calculable' | 'hypothese';
  protectedReason?: string;
  detail: string;
}

export interface DetailedSavingsPlan {
  targetSavingEur: number;
  calculableTotal: number;
  hypotheticalTotal: number;
  totalIdentified: number;
  unmetTarget: number;
  suggestions: SavingsSuggestionDetail[];
  incompressibleLines: Array<{ category: string; vendor: string; lockedAmount: number; reason: string }>;
  projectedCommitted: number;
  honestyNote: string;
}

/**
 * Full economic intelligence breakdown distinguishing strictly:
 * prévu (planned), engagé (committed), payé (paid), disponible (available),
 * prévisionnel (forecast with pending guests), fixed, variable, deposits, and signed commitments.
 */
export function computeEconomicBreakdown(wedding: WeddingDataState): EconomicBreakdown {
  const planned = wedding.budget.reduce((sum, l) => sum + l.planned, 0);
  const committed = wedding.budget.reduce((sum, l) => sum + l.actual, 0);
  const paid = wedding.budget.reduce((sum, l) => sum + l.paid, 0);
  const cap = wedding.profile.budgetCap;
  const available = cap - committed;
  const unpaid = committed - paid;

  const fixedTotal = wedding.budget
    .filter((l) => !l.perGuestUnit)
    .reduce((sum, l) => sum + l.actual, 0);
  const variableTotal = wedding.budget
    .filter((l) => Boolean(l.perGuestUnit))
    .reduce((sum, l) => sum + l.actual, 0);

  const expected = computeExpectedCatering(wedding);
  const forecast = committed + expected.pendingCount * expected.unitCost;

  const signedVendorNames = new Set(
    wedding.contracts.filter((c) => c.status === 'signed').map((c) => c.vendorName)
  );

  // Non-compressible = already paid amounts + remaining committed value on signed contracts
  let nonCompressibleTotal = 0;
  for (const line of wedding.budget) {
    if (signedVendorNames.has(line.vendor)) {
      nonCompressibleTotal += line.actual;
    } else {
      nonCompressibleTotal += line.paid;
    }
  }

  return {
    cap,
    planned,
    committed,
    paid,
    available,
    forecast,
    unpaid,
    fixedTotal,
    variableTotal,
    depositsPaid: paid,
    nonCompressibleTotal,
    signedVendors: Array.from(signedVendorNames),
    overBudget: available < 0,
    forecastOverBudget: cap - forecast < 0,
    ratio: cap > 0 ? Math.min(100, Math.round((committed / cap) * 100)) : 0,
  };
}

/**
 * Search savings WITHOUT modifying signed contracts, without inventing new vendor tariffs,
 * and respecting memorized indispensable preferences.
 * Strictly separates calculable savings from hypothetical/negotiable savings.
 */
export function computeDetailedSavingsPlan(
  wedding: WeddingDataState,
  targetSavingEur: number
): DetailedSavingsPlan {
  const econ = computeEconomicBreakdown(wedding);
  const signedSet = new Set(econ.signedVendors);
  const preferences = wedding.preferences ?? [];
  const lockedNames = new Set(
    preferences
      .filter((p) => p.strength === 'indispensable')
      .map((p) => p.label.toLowerCase())
  );

  const suggestions: SavingsSuggestionDetail[] = [];
  const incompressibleLines: DetailedSavingsPlan['incompressibleLines'] = [];
  let remainingTarget = Math.max(0, targetSavingEur);

  for (const line of wedding.budget) {
    const isSigned = signedSet.has(line.vendor);
    const isIndispensable = Array.from(lockedNames).some(
      (n) =>
        line.category.toLowerCase().includes(n) ||
        line.vendor.toLowerCase().includes(n)
    );

    if (isSigned) {
      incompressibleLines.push({
        category: line.category,
        vendor: line.vendor,
        lockedAmount: line.actual,
        reason: 'Contrat signé — pénalités éventuelles selon clause',
      });
      continue;
    }

    if (line.paid >= line.actual && line.actual > 0) {
      incompressibleLines.push({
        category: line.category,
        vendor: line.vendor,
        lockedAmount: line.paid,
        reason: 'Montant déjà réglé',
      });
      continue;
    }

    if (isIndispensable) {
      incompressibleLines.push({
        category: line.category,
        vendor: line.vendor,
        lockedAmount: line.actual,
        reason: 'Marqué « Indispensable » dans vos préférences',
      });
      continue;
    }

    // 1. Calculable: real variance above planned on unsigned line
    if (!line.perGuestUnit && line.actual > line.planned && remainingTarget > 0) {
      const variance = line.actual - line.planned;
      const roomAfterPaid = Math.max(0, line.actual - line.paid);
      const saving = Math.min(variance, roomAfterPaid, remainingTarget);
      if (saving > 0) {
        suggestions.push({
          id: `sav-calc-${line.id}`,
          category: line.category,
          vendor: line.vendor,
          saving,
          kind: 'calculable',
          detail: `Dépassement réel constaté (${formatEur(line.actual)} vs ${formatEur(line.planned)} prévu) sur devis non signé.`,
        });
        remainingTarget -= saving;
      }
    }
  }

  // 2. Calculable: uncommitted margin if cap isn't exceeded on non-signed pending options (remaining variable unpaid budget)
  // Hypothetical/negotiable: strictly on UNSIGNED lines with unpaid balance — never inventing tariffs!
  if (remainingTarget > 0) {
    const negotiableLines = wedding.budget
      .filter((line) => {
        if (signedSet.has(line.vendor)) return false;
        const unpaidMargin = Math.max(0, line.actual - line.paid);
        if (unpaidMargin <= 0) return false;
        const isLocked = Array.from(lockedNames).some(
          (n) =>
            line.category.toLowerCase().includes(n) ||
            line.vendor.toLowerCase().includes(n)
        );
        return !isLocked;
      })
      .sort((a, b) => (b.perGuestUnit ? 1 : 0) - (a.perGuestUnit ? 1 : 0)); // prefer unsigned non-catering first

    for (const line of negotiableLines) {
      if (remainingTarget <= 0) break;
      const alreadySuggested = suggestions
        .filter((s) => s.category === line.category && s.vendor === line.vendor)
        .reduce((sum, s) => sum + s.saving, 0);
      const maxUnpaid = Math.max(0, line.actual - line.paid - alreadySuggested);
      if (maxUnpaid <= 0) continue;

      if (line.perGuestUnit) {
        const unit = wedding.profile.cateringPerGuest;
        const maxGuestsReducible = unit > 0 ? Math.floor(maxUnpaid / unit) : 0;
        if (maxGuestsReducible > 0) {
          const neededGuests = Math.ceil(remainingTarget / unit);
          const guestsToAdjust = Math.min(maxGuestsReducible, neededGuests);
          const saving = guestsToAdjust * unit;
          if (saving > 0) {
            suggestions.push({
              id: `sav-hyp-cat-${line.id}`,
              category: line.category,
              vendor: line.vendor,
              saving,
              kind: 'hypothese',
              detail: `Hypothèse à négocier : ajuster le périmètre menu ou l’effectif (${guestsToAdjust} couvert(s) × ${formatEur(unit)}). Aucun nouveau tarif inventé.`,
            });
            remainingTarget -= saving;
          }
        }
      } else {
        const saving = Math.min(maxUnpaid, remainingTarget);
        suggestions.push({
          id: `sav-hyp-${line.id}`,
          category: line.category,
          vendor: line.vendor,
          saving,
          kind: 'hypothese',
          detail: `Hypothèse à négocier avant signature : réduire le périmètre dans la limite du solde non payé (${formatEur(maxUnpaid)}).`,
        });
        remainingTarget -= saving;
      }
    }
  }

  const calculableTotal = suggestions
    .filter((s) => s.kind === 'calculable')
    .reduce((sum, s) => sum + s.saving, 0);
  const hypotheticalTotal = suggestions
    .filter((s) => s.kind === 'hypothese')
    .reduce((sum, s) => sum + s.saving, 0);
  const totalIdentified = calculableTotal + hypotheticalTotal;

  return {
    targetSavingEur,
    calculableTotal,
    hypotheticalTotal,
    totalIdentified,
    unmetTarget: Math.max(0, targetSavingEur - totalIdentified),
    suggestions,
    incompressibleLines,
    projectedCommitted: Math.max(0, econ.committed - totalIdentified),
    honestyNote:
      'Aucun contrat signé n’est modifié et aucun tarif fictif n’est inventé. Les économies hypothétiques nécessitent une négociation humaine.',
  };
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
