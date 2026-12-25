import { AgentId, PermissionMode } from './types';

export interface CapabilityDefinition {
  id: string;
  agentId: AgentId;
  name: string;
  description: string;
  inputs: string[];
  outputs: string[];
  conditions: string[];
  permissionMode: PermissionMode;
  dependencies: AgentId[];
  requiresHumanValidation: boolean;
  status: 'operationnel' | 'simule' | 'a_connecter';
  estimatedAiCostEur: number;
}

/**
 * Single authoritative registry of elementary capabilities across all 12 AIME agents.
 * Designed once, composed infinitely inside Formules AIME without modifying the engine.
 */
export const CAPABILITY_REGISTRY: CapabilityDefinition[] = [
  // 1. Planning
  {
    id: 'planning.shift_timeline',
    agentId: 'planning',
    name: 'Recalculer les créneaux horaires',
    description: 'Décale de façon déterministe les séquences concernées sur les 144 graduations 24h.',
    inputs: ['eventId', 'deltaMinutes'],
    outputs: ['timelineMiseAJour', 'evenementsDecales'],
    conditions: ['Séquence existante sur le cadran'],
    permissionMode: 'auto',
    dependencies: ['logistique', 'musique'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },
  {
    id: 'planning.activate_plan_b',
    agentId: 'planning',
    name: 'Basculer vers le Plan B Orangerie',
    description: 'Réoriente les séquences extérieures (cérémonie, cocktail) vers la zone couverte.',
    inputs: ['meteoAlerte'],
    outputs: ['nouvellesZones'],
    conditions: ['Risque pluie ou orage détecté'],
    permissionMode: 'validation',
    dependencies: ['logistique', 'prestataires'],
    requiresHumanValidation: true,
    status: 'simule',
    estimatedAiCostEur: 0,
  },

  // 2. Invités
  {
    id: 'invites.update_rsvp',
    agentId: 'invites',
    name: 'Actualiser les présences RSVP',
    description: 'Recalcule immédiatement les confirmés, en attente, déclinés et le taux de réponse.',
    inputs: ['guestId', 'nouveauStatut'],
    outputs: ['effectifConfirme', 'invitesNonPlaces'],
    conditions: ['Fiche invité valide'],
    permissionMode: 'auto',
    dependencies: ['placement', 'budget'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 3. Placement
  {
    id: 'placement.rebalance_tables',
    agentId: 'placement',
    name: 'Rééquilibrer les tables circulaires',
    description: 'Place les invités confirmés sans siège ou libère les places suite à un désistement.',
    inputs: ['invitesConfirmes', 'tables'],
    outputs: ['tablesEquilibrees', 'placesLibres'],
    conditions: ['Places libres disponibles'],
    permissionMode: 'auto',
    dependencies: ['invites'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 4. Budget
  {
    id: 'budget.recalc_catering',
    agentId: 'budget',
    name: 'Recalculer le poste traiteur exact',
    description: 'Multiplie le nombre d’invités confirmés par le tarif unitaire traiteur (calcul pur).',
    inputs: ['effectifConfirme', 'tarifUnitaire'],
    outputs: ['totalTraiteur', 'margeRestante'],
    conditions: ['Tarif unitaire renseigné'],
    permissionMode: 'auto',
    dependencies: ['invites', 'prestataires'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },
  {
    id: 'budget.savings_plan',
    agentId: 'budget',
    name: 'Élaborer un plan d’économie',
    description: 'Propose des pistes déterministes de réduction budgétaire sans dépasser le plafond.',
    inputs: ['objectifEconomieEur'],
    outputs: ['pistesEconomie', 'budgetProjete'],
    conditions: ['Dépassement ou écart détecté'],
    permissionMode: 'auto',
    dependencies: ['prestataires', 'cagnotte'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 5. Cagnotte
  {
    id: 'cagnotte.register_contribution',
    agentId: 'cagnotte',
    name: 'Consolider une contribution',
    description: 'Enregistre une contribution confirmée (mode démo) et met à jour le taux de couverture.',
    inputs: ['montantEur', 'contributeur'],
    outputs: ['fondsConfirmes', 'tauxObjectif'],
    conditions: ['Montant positif'],
    permissionMode: 'auto',
    dependencies: ['budget', 'contrats'],
    requiresHumanValidation: false,
    status: 'simule',
    estimatedAiCostEur: 0,
  },
  {
    id: 'cagnotte.collect_payment',
    agentId: 'cagnotte',
    name: 'Encaisser un paiement réel (Stripe)',
    description: 'Passerelle de paiement externe non connectée et strictement bloquée.',
    inputs: ['montantEur', 'moyenPaiement'],
    outputs: ['recuPaiement'],
    conditions: ['Connecteur Stripe activé', 'Accord humain explicite'],
    permissionMode: 'bloque',
    dependencies: ['securite'],
    requiresHumanValidation: true,
    status: 'a_connecter',
    estimatedAiCostEur: 0,
  },

  // 6. Prestataires
  {
    id: 'prestataires.prepare_update',
    agentId: 'prestataires',
    name: 'Préparer une mise à jour prestataire',
    description: 'Structure un avenant (couverts, horaire ou affectation) sans l’envoyer.',
    inputs: ['prestataireId', 'motif'],
    outputs: ['propositionAvenant'],
    conditions: ['Prestataire référencé'],
    permissionMode: 'auto',
    dependencies: ['contrats', 'communication'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 7. Contrats
  {
    id: 'contrats.check_deadlines',
    agentId: 'contrats',
    name: 'Vérifier les échéances documentaires',
    description: 'Identifie les signatures attendues, acomptes à venir et la couverture disponible.',
    inputs: ['contrats', 'fondsDisponibles'],
    outputs: ['echeancesPrioritaires'],
    conditions: ['Au moins un contrat non signé'],
    permissionMode: 'auto',
    dependencies: ['budget', 'securite'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },
  {
    id: 'contrats.esign',
    agentId: 'contrats',
    name: 'Signature électronique contractuelle',
    description: 'Connecteur eIDAS non connecté — signature humaine obligatoire.',
    inputs: ['contratId'],
    outputs: ['preuveSignature'],
    conditions: ['Connecteur eIDAS activé', 'Validation humaine'],
    permissionMode: 'bloque',
    dependencies: ['securite'],
    requiresHumanValidation: true,
    status: 'a_connecter',
    estimatedAiCostEur: 0,
  },

  // 8. Logistique
  {
    id: 'logistique.check_dependencies',
    agentId: 'logistique',
    name: 'Analyser l’impact navettes & flux',
    description: 'Vérifie les contraintes matérielles, rotations retour et repli météo.',
    inputs: ['deltaMinutes', 'zone'],
    outputs: ['alertesLogistiques'],
    conditions: ['Trajets actifs définis'],
    permissionMode: 'auto',
    dependencies: ['planning', 'securite'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 9. Musique
  {
    id: 'musique.adapt_set',
    agentId: 'musique',
    name: 'Adapter la séquence musicale',
    description: 'Propose la prolongation du cocktail ou le décalage des sets selon le planning.',
    inputs: ['deltaMinutes'],
    outputs: ['programmeMusicalAdapte'],
    conditions: ['Créneau cocktail ou soirée existant'],
    permissionMode: 'auto',
    dependencies: ['planning'],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 10. Communication
  {
    id: 'communication.draft_notice',
    agentId: 'communication',
    name: 'Soumettre un message à validation',
    description: 'Rédige un brouillon contextualisé soumis obligatoirement à validation humaine.',
    inputs: ['destinataire', 'sujet', 'corps'],
    outputs: ['brouillonEnAttente'],
    conditions: ['Destinataire identifié'],
    permissionMode: 'validation',
    dependencies: ['securite'],
    requiresHumanValidation: true,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },
  {
    id: 'communication.send_external',
    agentId: 'communication',
    name: 'Envoi réel Email / SMS (Resend)',
    description: 'Diffusion externe non connectée — aucune expédition réelle effectuée.',
    inputs: ['brouillonValide'],
    outputs: ['accuseEnvoi'],
    conditions: ['Connecteur Email/SMS activé', 'Validation humaine'],
    permissionMode: 'bloque',
    dependencies: ['securite'],
    requiresHumanValidation: true,
    status: 'a_connecter',
    estimatedAiCostEur: 0,
  },

  // 11. Souvenirs
  {
    id: 'souvenirs.log_event',
    agentId: 'souvenirs',
    name: 'Archiver la décision dans la mémoire',
    description: 'Conserve une note structurée dans la constellation locale des souvenirs.',
    inputs: ['titre', 'auteur'],
    outputs: ['noteArchivee'],
    conditions: ['Titre non vide'],
    permissionMode: 'auto',
    dependencies: [],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },

  // 12. Sécurité
  {
    id: 'securite.audit_gates',
    agentId: 'securite',
    name: 'Vérifier les garde-fous et doublons',
    description: 'Contrôle les permissions, les clés d’idempotence et les limites d’exécution.',
    inputs: ['formule'],
    outputs: ['rapportConformite'],
    conditions: ['Formule structurée'],
    permissionMode: 'auto',
    dependencies: [],
    requiresHumanValidation: false,
    status: 'operationnel',
    estimatedAiCostEur: 0,
  },
];

export function getCapabilityById(id: string): CapabilityDefinition | undefined {
  return CAPABILITY_REGISTRY.find((c) => c.id === id);
}

export function getCapabilitiesForAgent(agentId: AgentId): CapabilityDefinition[] {
  return CAPABILITY_REGISTRY.filter((c) => c.agentId === agentId);
}

export function getDefaultOperationalCapability(agentId: AgentId): CapabilityDefinition | undefined {
  return (
    CAPABILITY_REGISTRY.find((c) => c.agentId === agentId && c.status === 'operationnel') ??
    CAPABILITY_REGISTRY.find((c) => c.agentId === agentId && c.status === 'simule') ??
    CAPABILITY_REGISTRY.find((c) => c.agentId === agentId)
  );
}

export type TransversalCapabilityId =
  | 'anticipation_risques'
  | 'exploration_scenarios'
  | 'optimisation_contraintes'
  | 'protection_engagements'
  | 'memorisation_preferences'
  | 'coordination_consequences'
  | 'convergence_collective'
  | 'autopilot_supervise'
  | 'genesis_composition'
  | 'synapse_cumulative';

export const TRANSVERSAL_CAPABILITIES: Array<{
  id: TransversalCapabilityId;
  label: string;
  description: string;
  reusedCapabilityIds: string[];
  mobilizedAgents: AgentId[];
}> = [
  {
    id: 'anticipation_risques',
    label: 'Anticipation des risques',
    description: 'Détecte faits, prévisions et hypothèses avant qu’un blocage n’apparaisse.',
    reusedCapabilityIds: ['contrats.check_deadlines', 'logistique.check_dependencies', 'securite.audit_gates'],
    mobilizedAgents: ['budget', 'contrats', 'logistique', 'placement', 'securite'],
  },
  {
    id: 'exploration_scenarios',
    label: 'Exploration de scénarios',
    description: 'Clone la mémoire collective pour tester des futurs isolés sans effet réel.',
    reusedCapabilityIds: ['planning.shift_timeline', 'planning.activate_plan_b', 'invites.update_rsvp'],
    mobilizedAgents: ['planning', 'invites', 'placement', 'budget', 'musique', 'logistique'],
  },
  {
    id: 'optimisation_contraintes',
    label: 'Optimisation sous contraintes',
    description: 'Compare les options Économique, Équilibré et Confort selon vos priorités.',
    reusedCapabilityIds: ['budget.savings_plan', 'budget.recalc_catering', 'placement.rebalance_tables'],
    mobilizedAgents: ['budget', 'placement', 'prestataires', 'planning'],
  },
  {
    id: 'protection_engagements',
    label: 'Protection des engagements',
    description: 'Verrouille les contrats signés, acomptes payés et préférences indispensables.',
    reusedCapabilityIds: ['contrats.check_deadlines', 'securite.audit_gates'],
    mobilizedAgents: ['contrats', 'securite', 'budget'],
  },
  {
    id: 'memorisation_preferences',
    label: 'Mémorisation des préférences',
    description: 'Conserve ce qui est indispensable, souhaitable, flexible ou exclu dans le projet.',
    reusedCapabilityIds: ['souvenirs.log_event'],
    mobilizedAgents: ['souvenirs', 'securite'],
  },
  {
    id: 'coordination_consequences',
    label: 'Coordination des conséquences',
    description: 'Propage les impacts sur les 12 agents via le graphe de dépendances.',
    reusedCapabilityIds: ['prestataires.prepare_update', 'musique.adapt_set', 'communication.draft_notice'],
    mobilizedAgents: ['prestataires', 'musique', 'communication', 'logistique', 'planning'],
  },
  {
    id: 'convergence_collective',
    label: 'AIME CONVERGENCE',
    description: 'Recherche bornée déterministe de combinaisons réalisables sous contraintes entre les 12 agents.',
    reusedCapabilityIds: [
      'invites.update_rsvp',
      'placement.rebalance_tables',
      'budget.recalc_catering',
      'budget.savings_plan',
      'cagnotte.register_contribution',
      'planning.shift_timeline',
      'musique.adapt_set',
      'logistique.check_dependencies',
      'contrats.check_deadlines',
      'communication.draft_notice',
      'securite.audit_gates',
    ],
    mobilizedAgents: [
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
    ],
  },
  {
    id: 'autopilot_supervise',
    label: 'AIME AUTOPILOT',
    description: 'Boucle autonome supervisée (Observer → Vérifier) poursuivant les objectifs avec garde-fous et pause immédiate.',
    reusedCapabilityIds: [
      'invites.update_rsvp',
      'placement.rebalance_tables',
      'budget.recalc_catering',
      'budget.savings_plan',
      'contrats.check_deadlines',
      'planning.shift_timeline',
      'communication.draft_notice',
      'securite.audit_gates',
    ],
    mobilizedAgents: [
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
    ],
  },
  {
    id: 'genesis_composition',
    label: 'AIME GENESIS',
    description: 'Composition évolutive d’un mariage en 3 scénarios à partir d’une intention humaine, sans données fictives.',
    reusedCapabilityIds: [
      'planning.shift_timeline',
      'invites.update_rsvp',
      'placement.rebalance_tables',
      'budget.recalc_catering',
      'contrats.check_deadlines',
      'logistique.check_dependencies',
      'musique.adapt_set',
      'communication.draft_notice',
      'souvenirs.log_event',
      'securite.audit_gates',
    ],
    mobilizedAgents: [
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
    ],
  },
  {
    id: 'synapse_cumulative',
    label: 'AIME SYNAPSE',
    description: 'Capitalisation déterministe locale des expériences vérifiées et export/import anonyme versionné.',
    reusedCapabilityIds: [
      'souvenirs.log_event',
      'securite.audit_gates',
      'contrats.check_deadlines',
    ],
    mobilizedAgents: [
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
    ],
  },
];
