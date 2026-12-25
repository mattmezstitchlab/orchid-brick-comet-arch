export type AimePillar = 'architecture' | 'intelligente' | 'memoire' | 'ensemble';

export const AIME_COLORS = {
  architecture: '#61E9C8',
  intelligente: '#50BFFF',
  memoire: '#B5A2FF',
  ensemble: '#F68BC9',
  amber: '#F59E0B',
  amberLight: '#E58517',
  danger: '#EF4444',
  dangerLight: '#DC3545',
} as const;

export const PILLAR_LABELS: Record<AimePillar, string> = {
  architecture: 'Architecture',
  intelligente: 'Intelligente',
  memoire: 'Mémoire',
  ensemble: 'Ensemble',
};

export type AgentVisualState =
  | 'idle'
  | 'ready'
  | 'processing'
  | 'in_progress'
  | 'needs_human'
  | 'completed'
  | 'conflict';

export const AGENT_STATE_META: Record<
  AgentVisualState,
  { label: string; symbol: string; colorLight: string; colorDark: string; description: string }
> = {
  idle: {
    label: 'En veille',
    symbol: '○',
    colorLight: '#7A8CA5',
    colorDark: '#6E819D',
    description: 'Aucune tâche active',
  },
  ready: {
    label: 'Disponible',
    symbol: '●',
    colorLight: '#0E7C6B',
    colorDark: '#61E9C8',
    description: 'Prêt à orchestrer',
  },
  processing: {
    label: 'Traitement',
    symbol: '◎',
    colorLight: '#0077C2',
    colorDark: '#50BFFF',
    description: 'Analyse et calcul en cours',
  },
  in_progress: {
    label: 'En cours',
    symbol: '◐',
    colorLight: '#6A4FE0',
    colorDark: '#B5A2FF',
    description: 'Mission active',
  },
  needs_human: {
    label: 'Décision requise',
    symbol: '▲',
    colorLight: '#C96D07',
    colorDark: '#F59E0B',
    description: 'Validation humaine attendue',
  },
  completed: {
    label: 'Terminé',
    symbol: '✓',
    colorLight: '#0E8A6E',
    colorDark: '#61E9C8',
    description: 'Mission synchronisée',
  },
  conflict: {
    label: 'Anomalie',
    symbol: '!',
    colorLight: '#C92A2A',
    colorDark: '#F87171',
    description: 'Conflit à résoudre',
  },
};

export const RADIAL_DEFAULTS = {
  viewBoxSize: 1000,
  center: 500,
  agentCount: 12,
  crownTicks: 144, // 24h × 6 ticks/h = 10 min precision
  rosaceCircles: 30,
  radii: {
    rosaceOrbit: 46,       // offset of the 30 circle centers
    rosaceCircleR: 60,     // radius of each of the 30 interlaced circles
    coreInner: 112,        // central lens boundary
    orbit1Inner: 126,      // information flow ring
    orbit1Outer: 158,
    orbit2Inner: 170,      // neural connections zone
    orbit2Outer: 222,
    orbit3Inner: 234,      // agent progression & activity thick instrument ring
    orbit3Outer: 274,
    orbit4Inner: 288,      // 12 functional icons ring
    orbit4Node: 334,       // icon center radius
    orbit4Outer: 378,
    orbit5Inner: 396,      // 144-tick 24h temporal crown
    orbit5Outer: 468,
  },
} as const;
