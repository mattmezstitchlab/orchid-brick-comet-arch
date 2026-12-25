import { useState } from 'react';
import { X, Shield, Lock, Users, Briefcase, Heart, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  ParticipantRole,
  ROLE_PERMISSIONS,
  buildGuestExperienceProjection,
  buildVendorExperienceProjection,
} from '../engine/experiences';
import { formatEur } from '../engine/calculations';
import { WeddingDataState } from '../engine/types';

interface ExperiencePanelProps {
  wedding: WeddingDataState;
  initialRole?: ParticipantRole;
  onClose: () => void;
  onSimulateGuestRsvp: (guestId: string, nextRsvp: 'confirmed' | 'pending' | 'declined', dietary: string) => void;
  onSimulateGuestContribution: (contributor: string, amount: number, purpose: string) => void;
  onSimulateGuestMemory: (title: string, author: string) => void;
  onSimulateVendorAvailability: (vendorId: string, nextStatus: 'confirmed' | 'delayed', delayMinutes: number) => void;
}

/**
 * Zone 2 panel projecting THREE role experiences (Mariés / Invités / Prestataires)
 * directly from the SINGLE Collective Memory (zero duplicate databases).
 * Strictly honest: labeled as local preview without remote auth connected.
 */
export function ExperiencePanel({
  wedding,
  initialRole = 'invites',
  onClose,
  onSimulateGuestRsvp,
  onSimulateGuestContribution,
  onSimulateGuestMemory,
  onSimulateVendorAvailability,
}: ExperiencePanelProps) {
  const [role, setRole] = useState<ParticipantRole>(initialRole);
  const [selectedGuestId, setSelectedGuestId] = useState<string>(wedding.guests[0]?.id ?? '');
  const [selectedVendorId, setSelectedVendorId] = useState<string>(wedding.vendors[0]?.id ?? '');
  const [dietaryDraft, setDietaryDraft] = useState<string>(wedding.guests[0]?.dietary ?? 'Classique');
  const [contribAmount, setContribAmount] = useState('150');
  const [memoryDraft, setMemoryDraft] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const spec = ROLE_PERMISSIONS[role];
  const guestView = buildGuestExperienceProjection(wedding, selectedGuestId || undefined);
  const vendorView = buildVendorExperienceProjection(wedding, selectedVendorId || undefined);

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2800);
  };

  return (
    <section
      aria-label="Expériences participatives issues de la mémoire collective"
      className="aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            Expériences du mariage
          </h2>
          <p className="truncate text-[11px] text-[var(--text-muted)]">
            Projection unique depuis la mémoire collective · prévisualisation locale
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer les expériences participatives"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Role switcher */}
      <div className="shrink-0 px-4 pt-2.5 pb-2">
        <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
          {(
            [
              { id: 'maries', label: 'Mariés', Icon: Heart },
              { id: 'invites', label: 'Invités', Icon: Users },
              { id: 'prestataires', label: 'Prestataires', Icon: Briefcase },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = role === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setRole(id);
                  setFeedback(null);
                }}
                className={`inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="aime-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 space-y-4">
        {/* Epistemic / Security Notice */}
        <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/8 p-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5 font-semibold text-[#C96D07] dark:text-[#FBBF24]">
            <Shield className="h-3.5 w-3.5 shrink-0" />
            Prévisualisation locale (authentification serveur non connectée)
          </div>
          <p className="mt-0.5">{spec.securityNote}</p>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-1.5 rounded-xl border border-[#61E9C8]/40 bg-[#61E9C8]/10 px-3 py-2 text-xs font-medium text-[#0E7C6B] dark:text-[#61E9C8]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {feedback}
          </div>
        )}

        {/* === EXPERIENCE : MARIÉS === */}
        {role === 'maries' && (
          <div className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {wedding.profile.coupleNames}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {wedding.profile.dateLabel} · {wedding.profile.venue} · {wedding.profile.expectedGuests} invités prévus
              </p>
            </div>
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Visible & modifiable</p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {spec.canView.join(' · ')}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Actions souveraines : {spec.canEdit.join(' · ')}.
              </p>
            </div>
            <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Génération automatique des espaces</p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Les vues Invités et Prestataires ci-contre sont générées automatiquement à partir des seules données validées dans cette mémoire collective. Aucune confirmation ni aucun paiement fictif n’est ajouté.
              </p>
            </div>
          </div>
        )}

        {/* === EXPERIENCE : INVITÉS === */}
        {role === 'invites' && (
          <div className="space-y-4">
            {/* Invitation card */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3.5 space-y-1.5">
              <p className="font-mono text-[10px] tracking-wider text-[var(--text-muted)]">FAIRE-PART NUMÉRIQUE · APERÇU</p>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{guestView.coupleNames}</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {guestView.dateLabel} · {guestView.venue}
              </p>
              {guestView.missingInfo.length > 0 && (
                <div className="mt-2 space-y-1 rounded-lg bg-[#F59E0B]/10 p-2 text-[11px] text-[#C96D07] dark:text-[#FBBF24]">
                  {guestView.missingInfo.map((m, i) => (
                    <p key={i} className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3 shrink-0" /> {m}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Guest selector & RSVP simulation */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Ma réponse (simulée)</p>
              {wedding.guests.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Aucun invité enregistré dans ce projet. Ajoutez d’abord des invités pour tester une réponse.
                </p>
              ) : (
                <>
                  <select
                    value={guestView.selectedGuest?.id ?? ''}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedGuestId(id);
                      const found = wedding.guests.find((x) => x.id === id);
                      if (found) setDietaryDraft(found.dietary);
                    }}
                    className="min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
                  >
                    {wedding.guests.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.rsvp === 'confirmed' ? 'Confirmé' : g.rsvp === 'pending' ? 'En attente' : 'Décliné'})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={dietaryDraft}
                    onChange={(e) => setDietaryDraft(e.target.value)}
                    placeholder="Préférence alimentaire (ex. Végétarien, sans gluten)"
                    className="min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
                  />

                  {guestView.selectedGuest && (
                    <div className="flex items-center gap-1.5">
                      {(['confirmed', 'pending', 'declined'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => {
                            onSimulateGuestRsvp(guestView.selectedGuest!.id, status, dietaryDraft.trim() || 'Classique');
                            notify('Réponse transmise aux invités, au plan de table, au budget, au calendrier et aux messages.');
                          }}
                          className={`min-h-[36px] flex-1 rounded-lg border px-2 text-xs font-medium transition ${
                            guestView.selectedGuest?.rsvp === status
                              ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {status === 'confirmed' ? 'Présent' : status === 'pending' ? 'Indécis' : 'Absent'}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Public schedule only */}
            <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Programme public autorisé</p>
              <div className="divide-y divide-[var(--border-subtle)]">
                {guestView.publicSchedule.map((ev) => (
                  <div key={ev.id} className="flex items-baseline justify-between gap-2 py-1.5 text-xs">
                    <span className="truncate font-medium text-[var(--text-primary)]">{ev.title}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)] aime-tabular">
                      {ev.timeLabel} · {ev.zone}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Cagnotte & Memory */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-baseline justify-between">
                <p className="text-xs font-semibold text-[var(--text-primary)]">Cagnotte (simulée — 0 transaction)</p>
                <span className="text-[11px] text-[var(--text-muted)] aime-tabular">{guestView.cagnotteProgressLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="10"
                  value={contribAmount}
                  onChange={(e) => setContribAmount(e.target.value)}
                  className="min-h-[36px] w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] aime-tabular"
                />
                <button
                  type="button"
                  onClick={() => {
                    const amt = Number(contribAmount);
                    if (!amt || amt <= 0) return;
                    const author = guestView.selectedGuest?.name ?? 'Invité (simulation)';
                    onSimulateGuestContribution(author, amt, 'Voyage de noces');
                    notify(`Contribution simulée de ${formatEur(amt)} enregistrée (aucun paiement réel).`);
                  }}
                  className="min-h-[36px] flex-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                >
                  Simuler une participation
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Partager un souvenir ({guestView.memoriesCount})</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={memoryDraft}
                  onChange={(e) => setMemoryDraft(e.target.value)}
                  placeholder="Un mot pour les mariés…"
                  className="min-h-[36px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!memoryDraft.trim()) return;
                    const author = guestView.selectedGuest?.name ?? 'Invité';
                    onSimulateGuestMemory(memoryDraft.trim(), author);
                    setMemoryDraft('');
                    notify('Souvenir ajouté à l’album collectif.');
                  }}
                  className="min-h-[36px] shrink-0 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-medium text-[var(--surface-solid)]"
                >
                  Ajouter
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === EXPERIENCE : PRESTATAIRES === */}
        {role === 'prestataires' && (
          <div className="space-y-4">
            {wedding.vendors.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3.5 text-xs text-[var(--text-muted)]">
                Aucun prestataire affecté à ce projet pour le moment. Les feuilles de mission apparaîtront dès qu’un prestataire sera ajouté.
              </div>
            ) : (
              <>
                <select
                  value={vendorView.vendor?.id ?? ''}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
                >
                  {wedding.vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.specialty}
                    </option>
                  ))}
                </select>

                {vendorView.vendor && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3.5 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{vendorView.vendor.name}</h3>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">{vendorView.vendor.specialty}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {vendorView.dateLabel} · {vendorView.venue}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSimulateVendorAvailability(vendorView.vendor!.id, 'confirmed', 0);
                          notify('Disponibilité confirmée — impact vérifié sur le planning.');
                        }}
                        className={`min-h-[36px] flex-1 rounded-lg border px-2 text-xs font-medium transition ${
                          vendorView.vendor.status === 'confirmed'
                            ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        Disponible
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSimulateVendorAvailability(vendorView.vendor!.id, 'delayed', 30);
                          notify('Retard de 30 minutes — le calendrier et la logistique en sont informés.');
                        }}
                        className={`min-h-[36px] flex-1 rounded-lg border px-2 text-xs font-medium transition ${
                          vendorView.vendor.status === 'delayed'
                            ? 'border-[#F59E0B] bg-[#F59E0B] text-[#060A12]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        Retard +30 min
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Horaires de mission</p>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {vendorView.missionSchedule.map((ev) => (
                      <div key={ev.id} className="flex items-baseline justify-between gap-2 py-1.5 text-xs">
                        <span className="truncate font-medium text-[var(--text-primary)]">{ev.title}</span>
                        <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)] aime-tabular">
                          {ev.timeLabel} · {ev.zone}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Contrat autorisé uniquement</p>
                  {vendorView.authorizedContract ? (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/50 p-2.5 text-xs">
                      <p className="font-medium text-[var(--text-primary)]">{vendorView.authorizedContract.title}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Échéance : {vendorView.authorizedContract.dueDate} · Statut :{' '}
                        {vendorView.authorizedContract.status === 'signed'
                          ? 'Signé'
                          : vendorView.authorizedContract.status === 'due_soon'
                          ? 'Échéance proche'
                          : 'À signer'}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">Aucun contrat associé à ce prestataire.</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Privacy boundary footer */}
        {spec.hiddenPrivate.length > 0 && (
          <div className="border-t border-[var(--border-subtle)] pt-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
              <Lock className="h-3 w-3" /> Masqué pour ce rôle (confidentialité)
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {spec.hiddenPrivate.join(' · ')}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
