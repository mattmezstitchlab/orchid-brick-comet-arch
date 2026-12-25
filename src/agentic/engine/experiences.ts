import { formatMinutes } from './radial';
import { ContractDoc, Guest, TimelineEvent, Vendor, WeddingDataState } from './types';

export type ParticipantRole = 'maries' | 'invites' | 'prestataires';

export interface RolePermissionSpec {
  role: ParticipantRole;
  label: string;
  subtitle: string;
  canView: string[];
  canEdit: string[];
  hiddenPrivate: string[];
  securityNote: string;
}

/**
 * Role-based visibility & edit boundaries preparing future server-side RBAC.
 * Guests NEVER see private budget, other guests, or vendor contracts.
 * Vendors ONLY see their assigned mission, hours, venue, and linked documents.
 */
export const ROLE_PERMISSIONS: Record<ParticipantRole, RolePermissionSpec> = {
  maries: {
    role: 'maries',
    label: 'Mariés',
    subtitle: 'Pilotage complet et arbitrages finaux',
    canView: ['Mémoire collective', '12 agents', 'Budget privé', 'Contrats', 'Invités & régimes', 'Formules'],
    canEdit: ['Validations humaines', 'Programme', 'Invités', 'Budget', 'Rôles & invitations'],
    hiddenPrivate: [],
    securityNote: 'Accès administrateur local — futur verrou OAuth / serveur à connecter.',
  },
  invites: {
    role: 'invites',
    label: 'Invités',
    subtitle: 'Invitation personnalisée & participation (prévisualisation locale)',
    canView: ['Faire-part & lieu', 'Programme autorisé', 'Lien cagnotte (simulé)', 'Album souvenirs'],
    canEdit: ['Sa réponse RSVP', 'Accompagnant(s)', 'Préférences alimentaires', 'Souvenir partagé'],
    hiddenPrivate: ['Budget privé', 'Liste des autres invités', 'Contrats prestataires', 'Marges financières'],
    securityNote: 'Prévisualisation locale — aucun lien distant sécurisé actif sans authentification serveur.',
  },
  prestataires: {
    role: 'prestataires',
    label: 'Prestataires',
    subtitle: 'Feuille de mission ciblée & disponibilité (prévisualisation locale)',
    canView: ['Sa mission', 'Horaires & lieu', 'Contraintes techniques', 'Son contrat autorisé'],
    canEdit: ['Confirmation de disponibilité', 'Signalement de retard (proposé)'],
    hiddenPrivate: ['Budget global du couple', 'Cagnotte privée', 'Autres devis concurrents', 'Liste complète invités'],
    securityNote: 'Prévisualisation locale — futur portail prestataire isolé par jeton signé.',
  },
};

export interface GuestExperienceProjection {
  coupleNames: string;
  dateLabel: string;
  venue: string;
  missingInfo: string[];
  publicSchedule: Array<{ id: string; title: string; timeLabel: string; zone: string }>;
  cagnotteTarget: number;
  cagnotteProgressLabel: string;
  memoriesCount: number;
  selectedGuest: Pick<Guest, 'id' | 'name' | 'rsvp' | 'dietary'> | null;
  simulatedLabel: true;
}

/**
 * Pure projection of the Guest Experience straight from the single Collective Memory.
 * Strips ALL private budget, contract, and other-guest records.
 */
export function buildGuestExperienceProjection(
  wedding: WeddingDataState,
  guestId?: string
): GuestExperienceProjection {
  const missingInfo: string[] = [];
  if (wedding.profile.dateLabel === 'Date à définir') missingInfo.push('Date exacte à compléter par les mariés');
  if (wedding.profile.venue === 'Lieu à rechercher') missingInfo.push('Lieu de réception à confirmer');

  // Public schedule excludes internal setup/prep events
  const publicSchedule = wedding.timeline
    .filter((ev) => !/installation|préparatifs/i.test(ev.title))
    .map((ev: TimelineEvent) => ({
      id: ev.id,
      title: ev.title.replace(/\s*\(proposition\)/i, ''),
      timeLabel: formatMinutes(ev.startMinutes % 1440),
      zone: ev.zone,
    }));

  const target = wedding.profile.cagnotteTarget;
  const confirmedContrib = wedding.contributions
    .filter((c) => c.status === 'confirmed')
    .reduce((s, c) => s + c.amount, 0);

  const g = guestId
    ? wedding.guests.find((x) => x.id === guestId)
    : wedding.guests[0];

  return {
    coupleNames: wedding.profile.coupleNames,
    dateLabel: wedding.profile.dateLabel,
    venue: wedding.profile.venue,
    missingInfo,
    publicSchedule,
    cagnotteTarget: target,
    cagnotteProgressLabel:
      target > 0 ? `${Math.min(100, Math.round((confirmedContrib / target) * 100))}% de l’objectif` : 'À définir',
    memoriesCount: wedding.memories.length,
    selectedGuest: g ? { id: g.id, name: g.name, rsvp: g.rsvp, dietary: g.dietary } : null,
    simulatedLabel: true,
  };
}

export interface VendorExperienceProjection {
  coupleNames: string;
  dateLabel: string;
  venue: string;
  vendor: Pick<Vendor, 'id' | 'name' | 'specialty' | 'status' | 'delayMinutes'> | null;
  missionSchedule: Array<{ id: string; title: string; timeLabel: string; zone: string }>;
  technicalConstraints: string[];
  authorizedContract: Pick<ContractDoc, 'id' | 'title' | 'status' | 'dueDate'> | null;
  missingInfo: string[];
  simulatedLabel: true;
}

/**
 * Pure projection of the Vendor Experience straight from the single Collective Memory.
 * Shows strictly mission-relevant hours, constraints, and ONLY that vendor's contract.
 */
export function buildVendorExperienceProjection(
  wedding: WeddingDataState,
  vendorId?: string
): VendorExperienceProjection {
  const vendor = vendorId
    ? wedding.vendors.find((v) => v.id === vendorId)
    : wedding.vendors[0] ?? null;

  const missingInfo: string[] = [];
  if (!vendor) missingInfo.push('Aucun prestataire enregistré pour le moment');
  if (wedding.profile.dateLabel === 'Date à définir') missingInfo.push('Date exacte à confirmer');
  if (wedding.profile.venue === 'Lieu à rechercher') missingInfo.push('Adresse précise à communiquer');

  const missionSchedule = wedding.timeline
    .slice(0, 6)
    .map((ev) => ({
      id: ev.id,
      title: ev.title,
      timeLabel: formatMinutes(ev.startMinutes % 1440),
      zone: ev.zone,
    }));

  const contract = vendor
    ? wedding.contracts.find((c) => c.vendorName === vendor.name) ?? null
    : null;

  const technicalConstraints = wedding.logistics
    .slice(0, 3)
    .map((l) => `${l.label} : ${l.dependency}`);

  return {
    coupleNames: wedding.profile.coupleNames,
    dateLabel: wedding.profile.dateLabel,
    venue: wedding.profile.venue,
    vendor: vendor
      ? {
          id: vendor.id,
          name: vendor.name,
          specialty: vendor.specialty,
          status: vendor.status,
          delayMinutes: vendor.delayMinutes,
        }
      : null,
    missionSchedule,
    technicalConstraints,
    authorizedContract: contract
      ? { id: contract.id, title: contract.title, status: contract.status, dueDate: contract.dueDate }
      : null,
    missingInfo,
    simulatedLabel: true,
  };
}
