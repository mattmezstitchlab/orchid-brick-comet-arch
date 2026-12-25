import { AgentId } from '../engine/types';

interface AgentIconProps {
  id: AgentId;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

/**
 * 12 bespoke geometric SVG pictograms integrated directly inside Orbit 4.
 * Strictly zero star/sparkle icons.
 */
export function AgentIcon({ id, size = 24, className = '', strokeWidth = 1.65 }: AgentIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'planning':
      // Horological dial with two hands
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5l3.5 2" />
          <path d="M12 3.5v1.4M12 19.1v1.4M3.5 12h1.4M19.1 12h1.4" />
        </svg>
      );
    case 'invites':
      // Constellation of two linked people arcs
      return (
        <svg {...common}>
          <circle cx="9.2" cy="8.5" r="2.6" />
          <circle cx="15.8" cy="9.5" r="2" />
          <path d="M4.5 18.2c.6-2.9 2.5-4.4 4.7-4.4s4.1 1.5 4.7 4.4" />
          <path d="M14.3 14.3c2-.1 3.7 1.1 4.4 3.4" />
        </svg>
      );
    case 'placement':
      // Round table with four polar seats
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4.8" />
          <circle cx="12" cy="4.2" r="1.35" />
          <circle cx="19.8" cy="12" r="1.35" />
          <circle cx="12" cy="19.8" r="1.35" />
          <circle cx="4.2" cy="12" r="1.35" />
        </svg>
      );
    case 'budget':
      // Concentric instrument gauge arcs
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 6.5v11" />
          <path d="M14.8 9.1c-.6-.9-1.6-1.4-2.8-1.4-1.7 0-2.9.9-2.9 2.1 0 1.4 1.3 1.9 2.9 2.2 1.7.3 3 .9 3 2.3 0 1.3-1.3 2.1-3 2.1-1.3 0-2.4-.5-3-1.5" />
        </svg>
      );
    case 'cagnotte':
      // Concentric ripples inside a vessel ring
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="13.2" r="4.8" />
          <path d="M12 6v4" />
          <path d="M10.2 8.2 12 10l1.8-1.8" />
        </svg>
      );
    case 'prestataires':
      // Network of 3 connected artisan nodes
      return (
        <svg {...common}>
          <circle cx="12" cy="5.5" r="2.1" />
          <circle cx="6.2" cy="16.5" r="2.1" />
          <circle cx="17.8" cy="16.5" r="2.1" />
          <path d="M10.9 7.3 7.3 14.6M13.1 7.3l3.6 7.3M8.3 16.5h7.4" />
        </svg>
      );
    case 'contrats':
      // Minimal document seal lines
      return (
        <svg {...common}>
          <rect x="6" y="4" width="12" height="16" rx="2" />
          <path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3" />
          <circle cx="15" cy="16" r="1.2" />
        </svg>
      );
    case 'logistique':
      // Orbital route arc with origin and destination
      return (
        <svg {...common}>
          <circle cx="6.5" cy="16.5" r="2" />
          <circle cx="17.5" cy="7.5" r="2" />
          <path d="M8.3 15.2C10 10.2 12 10.2 15.6 8.3" />
          <path d="M4.5 11a8 8 0 0 1 8-6.5" strokeDasharray="2 2.2" />
        </svg>
      );
    case 'musique':
      // Clean radial acoustic bars
      return (
        <svg {...common}>
          <path d="M5 12v1M8.5 8.5v7M12 5.5v13M15.5 9v6M19 11v2" />
        </svg>
      );
    case 'communication':
      // Dual curved transmission waves
      return (
        <svg {...common}>
          <path d="M4.8 11.2a7.5 7.5 0 0 1 14.4 0c-.8 4.4-4 7-7.2 7-1.4 0-2.6-.3-3.7-.9L5 18.6l.9-3.1a7.4 7.4 0 0 1-1.1-4.3Z" />
          <path d="M9.2 11.5h5.6M9.2 14.2h3.4" />
        </svg>
      );
    case 'souvenirs':
      // Aperture lens representing captured memories
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3.4" />
          <path d="M12 3.5l3 5.2M19.4 7.8l-5.8 1.5M19.4 16.2l-3-5.2M12 20.5l-3-5.2M4.6 16.2l5.8-1.5M4.6 7.8l3 5.2" strokeOpacity="0.6" />
        </svg>
      );
    case 'securite':
      // Concentric protective shield ring
      return (
        <svg {...common}>
          <path d="M12 3.5 18.8 6.3v5.4c0 4.3-2.9 7.6-6.8 8.9-3.9-1.3-6.8-4.6-6.8-8.9V6.3L12 3.5Z" />
          <circle cx="12" cy="11.8" r="2.2" />
        </svg>
      );
  }
}
