import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
  computeTableStats,
  formatEur,
} from '../../engine/calculations';
import { computeExplicitAgentMetric } from '../../engine/metrics';
import {
  describeAnnularSector,
  describeArc,
  minutesToAngle,
  polarToCartesian,
} from '../../engine/radial';
import { AgentDefinition, AgentId, WeddingDataState } from '../../engine/types';
import { AIME_COLORS } from '../../design/tokens';
import { humanName } from '@/lib/wedding/words';

interface SpecializedInstrumentProps {
  agent: AgentDefinition;
  wedding: WeddingDataState;
  cx: number;
  cy: number;
  radius: number;
  isDark: boolean;
  selectedElementId?: string | null;
  onSelectElement?: (elementId: string) => void;
}

/**
 * Enlarged, unmistakable, directly interactive radial instruments for the 12 AIME agents.
 * Every ring, arc, wedge, medallion, bar, dot, and node reads directly from the single
 * Collective Memory (WeddingDataState) and calls onSelectElement without closing the view.
 */
export function SpecializedInstrument({
  agent,
  wedding,
  cx,
  cy,
  radius,
  isDark,
  selectedElementId = null,
  onSelectElement,
}: SpecializedInstrumentProps) {
  const explicitMetric = computeExplicitAgentMetric(agent.id, wedding);

  const lensBg = isDark ? '#0B1220' : '#FFFFFF';
  const hubBg = isDark ? '#0E1728' : '#F8FAFD';
  const textMain = isDark ? '#F6F9FE' : '#0B1320';
  const textMuted = isDark ? '#9EB1CC' : '#4A5B75';
  const trackStroke = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.11)';
  const subtleRing = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.16)';
  const selectStroke = isDark ? '#FFFFFF' : '#0B1320';

  const cyan = AIME_COLORS.architecture;      // #61E9C8
  const sky = AIME_COLORS.intelligente;       // #50BFFF
  const lavender = AIME_COLORS.memoire;       // #B5A2FF
  const rose = AIME_COLORS.ensemble;          // #F68BC9
  const amber = isDark ? '#FBBF24' : '#D97706';
  const danger = isDark ? '#FB7185' : '#DC2626';

  const handleElementClick = (e: React.MouseEvent | React.KeyboardEvent, elementId: string) => {
    e.stopPropagation();
    onSelectElement?.(elementId);
  };

  const interactiveProps = (id: string, ariaLabel: string) => ({
    'data-interactive-node': 'true',
    'data-instrument-element': id,
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': ariaLabel,
    className: 'cursor-pointer focus-visible:outline-none',
    onClick: (e: React.MouseEvent) => handleElementClick(e, id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleElementClick(e, id);
      }
    },
  });

  const s = radius / 208; // proportional scale factor anchored to enlarged hero radius (208)

  const renderCenterHub = (
    primaryValue: string,
    subLabel: string,
    valueFontSize = 40 * s,
    hubR = 70 * s,
    strokeCol = subtleRing
  ) => (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={hubR}
        fill={hubBg}
        stroke={strokeCol}
        strokeWidth={1.6 * s}
      />
      <text
        x={cx}
        y={cy + 4 * s}
        textAnchor="middle"
        fill={textMain}
        fontSize={valueFontSize}
        fontWeight="700"
        className="aime-tabular"
      >
        {primaryValue}
      </text>
      <text
        x={cx}
        y={cy + 27 * s}
        textAnchor="middle"
        fill={textMuted}
        fontSize={12.5 * s}
        fontWeight="600"
      >
        {subLabel}
      </text>
      <text
        x={cx}
        y={cy - hubR + 24 * s}
        textAnchor="middle"
        fill={textMuted}
        fontSize={10 * s}
        fontWeight="600"
        letterSpacing="0.06em"
        opacity={0.9}
      >
        {humanName(agent.shortName).toUpperCase()}
      </text>
    </g>
  );

  const renderByAgent = (id: AgentId) => {
    switch (id) {
      case 'planning': {
        // Crisp 60-tick radial dial (#61E9C8) + interactive event arcs
        const tickCount = 60;
        const ticks = Array.from({ length: tickCount }).map((_, i) => {
          const ang = -90 + (i * 360) / tickCount;
          const isMajor = i % 5 === 0;
          const p1 = polarToCartesian(cx, cy, radius - (isMajor ? 34 : 28) * s, ang);
          const p2 = polarToCartesian(cx, cy, radius - 14 * s, ang);
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={cyan}
              strokeWidth={(isMajor ? 5 : 3.2) * s}
              strokeLinecap="butt"
              opacity={isMajor ? 0.98 : 0.78}
            />
          );
        });

        const shiftedCount = wedding.timeline.filter((e) => e.status === 'shifted').length;

        return (
          <g>
            <circle cx={cx} cy={cy} r={radius - 46 * s} fill="none" stroke={subtleRing} strokeWidth={1.6 * s} />
            <circle cx={cx} cy={cy} r={radius - 78 * s} fill="none" stroke={trackStroke} strokeWidth={16 * s} />
            {ticks}
            {wedding.timeline.map((ev) => {
              const startA = minutesToAngle(ev.startMinutes);
              const endA = minutesToAngle(ev.startMinutes + Math.max(28, ev.durationMinutes));
              const isSel = selectedElementId === ev.id;
              const col = ev.status === 'shifted' ? amber : cyan;
              return (
                <path
                  key={ev.id}
                  {...interactiveProps(ev.id, `Séquence ${ev.title}`)}
                  d={describeArc(cx, cy, radius - 78 * s, startA, endA > startA ? endA : endA + 360)}
                  fill="none"
                  stroke={isSel ? selectStroke : col}
                  strokeWidth={(isSel ? 17 : 12) * s}
                  strokeLinecap="round"
                  opacity={isSel ? 1 : ev.status === 'shifted' ? 0.98 : 0.84}
                />
              );
            })}
            {renderCenterHub(
              String(wedding.timeline.length),
              shiftedCount > 0 ? `${shiftedCount} décalée(s)` : `${explicitMetric.valueLabel}`,
              44 * s,
              74 * s
            )}
          </g>
        );
      }

      case 'invites': {
        // Golden-angle spiral constellation of individual clickable guest dots
        const stats = computeGuestStats(wedding);
        const total = wedding.guests.length;
        const goldenAngle = 137.508;

        const dots = wedding.guests.map((g, i) => {
          const norm = Math.sqrt((i + 0.5) / Math.max(1, total));
          const rDot = (80 + norm * 112) * s;
          const ang = -90 + i * goldenAngle;
          const p = polarToCartesian(cx, cy, rDot, ang);
          const isSel = selectedElementId === g.id;
          const color =
            g.rsvp === 'confirmed'
              ? rose
              : g.rsvp === 'pending'
              ? i % 3 === 0
                ? amber
                : sky
              : danger;

          return (
            <circle
              key={g.id}
              {...interactiveProps(g.id, `Invité ${g.name} (${g.rsvp})`)}
              cx={p.x}
              cy={p.y}
              r={(isSel ? 8.2 : g.rsvp === 'confirmed' ? 5.6 : 6.1) * s}
              fill={color}
              stroke={isSel ? selectStroke : 'none'}
              strokeWidth={isSel ? 2.4 * s : 0}
              opacity={g.rsvp === 'declined' ? 0.72 : 0.96}
            />
          );
        });

        return (
          <g>
            <circle cx={cx} cy={cy} r={radius - 16 * s} fill="none" stroke={trackStroke} strokeWidth={1.2 * s} />
            <circle cx={cx} cy={cy} r={radius - 66 * s} fill="none" stroke={trackStroke} strokeDasharray="3 6" strokeWidth={1 * s} />
            {total === 0 ? (
              <text x={cx} y={cy - 86 * s} textAnchor="middle" fill={textMuted} fontSize={12 * s}>
                Aucun invité saisi
              </text>
            ) : (
              dots
            )}
            {renderCenterHub(
              String(stats.confirmed),
              total > 0 ? `réponse ${explicitMetric.ratio}%` : '0 / 0',
              46 * s,
              64 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'placement': {
        // Outer ring of circular turquoise table medallions with seat count inside each medallion
        const tables = computeTableStats(wedding);
        const totalSeated = tables.reduce((sum, t) => sum + t.occupied, 0);
        const totalCap = tables.reduce((sum, t) => sum + t.capacity, 0);
        const ringR = tables.length <= 10 ? 138 * s : 144 * s;
        const medR = Math.max(20, Math.min(29, (2 * Math.PI * ringR) / Math.max(12, tables.length * 2.55)));

        return (
          <g>
            <circle cx={cx} cy={cy} r={ringR} fill="none" stroke={trackStroke} strokeWidth={1.4 * s} strokeDasharray="3 5" />
            {tables.map((t, i) => {
              const ang = -90 + (i * 360) / Math.max(1, tables.length);
              const p = polarToCartesian(cx, cy, ringR, ang);
              const isSel = selectedElementId === t.id;
              const strokeCol = t.overbooked ? danger : cyan;
              const fillCol = isDark ? 'rgba(97,233,200,0.22)' : 'rgba(97,233,200,0.24)';

              return (
                <g
                  key={t.id}
                  {...interactiveProps(t.id, `${t.name} : ${t.occupied}/${t.capacity} places`)}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={medR + (isSel ? 3.5 : 0)}
                    fill={fillCol}
                    stroke={isSel ? selectStroke : strokeCol}
                    strokeWidth={(isSel ? 3.2 : 2.2) * s}
                  />
                  <text
                    x={p.x}
                    y={p.y + 6 * s}
                    textAnchor="middle"
                    fill={textMain}
                    fontSize={16 * s}
                    fontWeight="700"
                    className="aime-tabular"
                  >
                    {t.occupied}
                  </text>
                </g>
              );
            })}
            {tables.length === 0 && (
              <text x={cx} y={cy - 108 * s} textAnchor="middle" fill={textMuted} fontSize={12 * s}>
                Aucune table configurée
              </text>
            )}
            {renderCenterHub(
              String(totalSeated || totalCap),
              totalCap > 0 ? `/ ${totalCap} places` : 'à configurer',
              44 * s,
              76 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'budget': {
        // Thick concentric progress arcs (#50BFFF, #B5A2FF, #61E9C8) with formatted currency center
        const totals = computeBudgetTotals(wedding);
        const topLines = wedding.budget.slice(0, 3);
        const colors = [sky, lavender, cyan];
        const radiiList = [164 * s, 134 * s, 104 * s];

        return (
          <g>
            {radiiList.map((rArc, i) => {
              const line = topLines[i];
              const pct = line ? Math.min(1, line.actual / Math.max(1, line.planned)) : 0;
              const startDeg = -90 + i * 32;
              const sweep = line ? Math.max(24, pct * 285) : 0;
              const isSel = line && selectedElementId === line.id;
              const arcCol = line && line.actual > line.planned ? amber : colors[i];

              return (
                <g
                  key={line?.id ?? `empty-${i}`}
                  {...(line
                    ? interactiveProps(line.id, `${line.category} : ${formatEur(line.actual)}`)
                    : {})}
                >
                  <circle cx={cx} cy={cy} r={rArc} fill="none" stroke={trackStroke} strokeWidth={18 * s} />
                  {sweep > 0 && (
                    <path
                      d={describeArc(cx, cy, rArc, startDeg, startDeg + sweep)}
                      fill="none"
                      stroke={isSel ? selectStroke : arcCol}
                      strokeWidth={(isSel ? 22 : 18) * s}
                      strokeLinecap="round"
                      opacity={0.96}
                    />
                  )}
                </g>
              );
            })}
            {renderCenterHub(
              formatEur(totals.actual),
              totals.overBudget ? `dépassement` : `engagé · ${explicitMetric.ratio}%`,
              27 * s,
              80 * s,
              totals.overBudget ? danger : subtleRing
            )}
          </g>
        );
      }

      case 'cagnotte': {
        // Thick concentric contribution wave arcs (#50BFFF, #B5A2FF, #61E9C8)
        const totals = computeCagnotteTotals(wedding);
        const confirmedRatio = Math.min(1, totals.confirmed / Math.max(1, totals.target));
        const promisedRatio = Math.min(1, totals.projected / Math.max(1, totals.target));
        const targetRatio = totals.target > 0 ? 0.78 : 0.08;
        const bands = [
          { r: 164 * s, col: sky, sweep: Math.max(14, targetRatio * 290), start: -135, label: 'Objectif' },
          { r: 134 * s, col: lavender, sweep: Math.max(14, promisedRatio * 270), start: -60, label: 'Promis + confirmé' },
          { r: 104 * s, col: cyan, sweep: Math.max(14, confirmedRatio * 260), start: 10, label: 'Confirmé simulé' },
        ];

        return (
          <g>
            {bands.map((b, i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r={b.r} fill="none" stroke={trackStroke} strokeWidth={18 * s} />
                <path
                  d={describeArc(cx, cy, b.r, b.start, b.start + b.sweep)}
                  fill="none"
                  stroke={b.col}
                  strokeWidth={18 * s}
                  strokeLinecap="round"
                  opacity={0.96}
                />
              </g>
            ))}
            {wedding.contributions.slice(0, 6).map((c, idx) => {
              const p = polarToCartesian(cx, cy, 164 * s, -90 + (idx * 360) / Math.max(1, Math.min(6, wedding.contributions.length)));
              const isSel = selectedElementId === c.id;
              return (
                <circle
                  key={c.id}
                  {...interactiveProps(c.id, `Contribution de ${c.contributor} : ${formatEur(c.amount)}`)}
                  cx={p.x}
                  cy={p.y}
                  r={(isSel ? 9 : 5.5) * s}
                  fill={isSel ? selectStroke : '#FFFFFF'}
                  stroke={sky}
                  strokeWidth={2 * s}
                />
              );
            })}
            {renderCenterHub(
              totals.confirmed > 0 ? formatEur(totals.confirmed) : '€',
              `couv. ${explicitMetric.ratio}% · simulé`,
              totals.confirmed > 0 ? 27 * s : 46 * s,
              80 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'prestataires': {
        // Hub-and-spoke radial network with rim dots (sky confirmed, amber pending/delayed)
        const count = wedding.vendors.length;
        const confirmed = wedding.vendors.filter((v) => v.status === 'confirmed').length;
        return (
          <g>
            <circle cx={cx} cy={cy} r={162 * s} fill="none" stroke={subtleRing} strokeWidth={1.3 * s} />
            <circle cx={cx} cy={cy} r={116 * s} fill="none" stroke={trackStroke} strokeWidth={1.2 * s} />
            {wedding.vendors.map((v, i) => {
              const ang = -90 + (i * 360) / Math.max(1, count);
              const rNode = i % 2 === 0 ? 156 * s : 138 * s;
              const p = polarToCartesian(cx, cy, rNode, ang);
              const isSel = selectedElementId === v.id;
              const col = v.status === 'confirmed' ? sky : v.status === 'delayed' ? amber : amber;
              return (
                <g key={v.id} {...interactiveProps(v.id, `${v.name} — ${v.status}`)}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={p.x}
                    y2={p.y}
                    stroke={col}
                    strokeWidth={(isSel ? 3.2 : 1.8) * s}
                    opacity={isSel ? 0.95 : 0.48}
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={(isSel ? 17 : 13) * s}
                    fill={col}
                    stroke={isSel ? selectStroke : lensBg}
                    strokeWidth={(isSel ? 3 : 2) * s}
                    opacity={0.96}
                  />
                </g>
              );
            })}
            {renderCenterHub(
              count > 0 ? String(count) : '0',
              count > 0 ? `${confirmed}/${count} confirmés` : 'aucun prestataire',
              46 * s,
              64 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'contrats': {
        // Thick segmented annular wedges (#B5A2FF lavender, #FBBF24 amber due_soon)
        const totals = computeContractTotals(wedding);
        const total = Math.max(1, wedding.contracts.length);
        const step = 360 / total;
        const gap = wedding.contracts.length > 1 ? 5.5 : 0;

        return (
          <g>
            <circle cx={cx} cy={cy} r={148 * s} fill="none" stroke={trackStroke} strokeWidth={40 * s} />
            {wedding.contracts.map((doc, i) => {
              const sDeg = -90 + i * step + gap / 2;
              const eDeg = -90 + (i + 1) * step - gap / 2;
              const isSel = selectedElementId === doc.id;
              const col = doc.status === 'due_soon' ? amber : lavender;
              const opacity = doc.status === 'signed' ? 0.98 : doc.status === 'due_soon' ? 0.98 : 0.56;

              return (
                <path
                  key={doc.id}
                  {...interactiveProps(doc.id, `${doc.title} — ${doc.status}`)}
                  d={describeAnnularSector(cx, cy, 120 * s, (isSel ? 182 : 174) * s, sDeg, eDeg)}
                  fill={col}
                  opacity={opacity}
                  stroke={isSel ? selectStroke : 'none'}
                  strokeWidth={isSel ? 3.2 * s : 0}
                />
              );
            })}
            {renderCenterHub(
              `${totals.signed}/${totals.total}`,
              totals.total > 0 ? `signés · ${explicitMetric.ratio}%` : 'aucun contrat',
              42 * s,
              84 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'logistique': {
        // Staggered concentric directional transit arcs (#61E9C8, #FBBF24, #50BFFF)
        const legs = wedding.logistics;
        const radiiPalette = [166 * s, 140 * s, 114 * s, 88 * s];

        return (
          <g>
            {legs.slice(0, 4).map((leg, i) => {
              const rArc = radiiPalette[i % radiiPalette.length];
              const startDeg = minutesToAngle(leg.timeMinutes) - 110;
              const sweep = leg.status === 'ready' ? 215 : leg.status === 'alert' ? 140 : 175;
              const isSel = selectedElementId === leg.id;
              const col =
                leg.status === 'ready'
                  ? cyan
                  : leg.status === 'alert'
                  ? amber
                  : sky;

              return (
                <g key={leg.id} {...interactiveProps(leg.id, `${leg.label} (${leg.status})`)}>
                  <circle cx={cx} cy={cy} r={rArc} fill="none" stroke={trackStroke} strokeWidth={10 * s} />
                  <path
                    d={describeArc(cx, cy, rArc, startDeg, startDeg + sweep)}
                    fill="none"
                    stroke={isSel ? selectStroke : col}
                    strokeWidth={(isSel ? 14 : 10) * s}
                    strokeLinecap="round"
                    opacity={0.96}
                  />
                </g>
              );
            })}
            {legs.length === 0 && (
              <circle cx={cx} cy={cy} r={140 * s} fill="none" stroke={trackStroke} strokeWidth={10 * s} />
            )}
            {renderCenterHub(
              String(legs.length),
              `${explicitMetric.valueLabel} prêts`,
              44 * s,
              68 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'musique': {
        // Alternating radial equalizer bars (#50BFFF sky & #F68BC9 rose)
        const barCount = 36;
        const hasCues = wedding.music.length > 0;
        const bars = Array.from({ length: barCount }).map((_, i) => {
          const ang = -90 + (i * 360) / barCount;
          const cue = hasCues ? wedding.music[i % wedding.music.length] : null;
          const energy = cue ? cue.energy : 1;
          const len = hasCues ? (30 + energy * 14 + ((i * 7) % 24)) * s : 18 * s;
          const p1 = polarToCartesian(cx, cy, 86 * s, ang);
          const p2 = polarToCartesian(cx, cy, 86 * s + len, ang);
          const isSel = cue !== null && selectedElementId === cue.id;
          const barCol = i % 2 === 0 ? sky : rose;

          return (
            <line
              key={i}
              {...(cue ? interactiveProps(cue.id, `${cue.title} (${cue.moment})`) : {})}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={isSel ? selectStroke : barCol}
              strokeWidth={(isSel ? 7.5 : 5.2) * s}
              strokeLinecap="round"
              opacity={isSel ? 1 : hasCues ? 0.94 : 0.35}
            />
          );
        });

        return (
          <g>
            <circle cx={cx} cy={cy} r={86 * s} fill="none" stroke={trackStroke} strokeWidth={1.2 * s} />
            {bars}
            {renderCenterHub(
              String(wedding.music.length),
              hasCues ? `${explicitMetric.ratio}% couverture` : 'aucune séquence',
              44 * s,
              64 * s,
              subtleRing
            )}
          </g>
        );
      }

      case 'communication': {
        // Radial hub-and-spoke message network (amber awaiting approval, sky sent)
        const awaiting = wedding.messages.filter((m) => m.status === 'awaiting_approval').length;
        const count = wedding.messages.length;
        return (
          <g>
            <circle cx={cx} cy={cy} r={162 * s} fill="none" stroke={subtleRing} strokeWidth={1.3 * s} />
            <circle cx={cx} cy={cy} r={116 * s} fill="none" stroke={trackStroke} strokeWidth={1.2 * s} />
            {wedding.messages.map((msg, i) => {
              const ang = -90 + (i * 360) / Math.max(1, count);
              const rNode = msg.status === 'awaiting_approval' ? 156 * s : 138 * s;
              const p = polarToCartesian(cx, cy, rNode, ang);
              const isSel = selectedElementId === msg.id;
              const col = msg.status === 'awaiting_approval' ? amber : sky;

              return (
                <g key={msg.id} {...interactiveProps(msg.id, `${msg.subject} (${msg.status})`)}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={p.x}
                    y2={p.y}
                    stroke={col}
                    strokeWidth={(isSel ? 3.2 : 1.8) * s}
                    opacity={isSel ? 0.95 : 0.48}
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={(isSel ? 17 : 13) * s}
                    fill={col}
                    stroke={isSel ? selectStroke : lensBg}
                    strokeWidth={(isSel ? 3 : 2) * s}
                    opacity={0.96}
                  />
                </g>
              );
            })}
            {renderCenterHub(
              String(awaiting),
              awaiting > 0 ? 'à valider' : count > 0 ? 'tout envoyé' : '0 brouillon',
              46 * s,
              64 * s,
              awaiting > 0 ? amber : subtleRing
            )}
          </g>
        );
      }

      case 'souvenirs': {
        // Woven spirograph / rose-petal lattice matching reference (#B5A2FF / #F68BC9)
        const petals = 24;
        const lattice = Array.from({ length: petals }).map((_, i) => {
          const ang = (i * 180) / petals;
          const isEven = i % 2 === 0;
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={164 * s}
              ry={58 * s}
              transform={`rotate(${ang} ${cx} ${cy})`}
              fill="none"
              stroke={isEven ? rose : lavender}
              strokeWidth={1.6 * s}
              opacity={isDark ? 0.62 : 0.52}
            />
          );
        });

        const memCount = wedding.memories.length;
        return (
          <g>
            {lattice}
            {wedding.memories.map((mem, i) => {
              const ang = -90 + (i * 360) / Math.max(1, memCount);
              const p = polarToCartesian(cx, cy, 134 * s, ang);
              const isSel = selectedElementId === mem.id;
              return (
                <circle
                  key={mem.id}
                  {...interactiveProps(mem.id, `Souvenir : ${mem.title}`)}
                  cx={p.x}
                  cy={p.y}
                  r={(isSel ? 11 : 7) * s}
                  fill={isSel ? selectStroke : mem.type === 'video' ? rose : lavender}
                  stroke={lensBg}
                  strokeWidth={2 * s}
                />
              );
            })}
            {renderCenterHub(
              memCount > 0 ? String(memCount) : '∞',
              memCount > 0 ? 'médias partagés' : 'prêt à collecter',
              memCount > 0 ? 44 * s : 48 * s,
              58 * s,
              lavender
            )}
          </g>
        );
      }

      case 'securite': {
        // Thick concentric verification rings (#50BFFF, #61E9C8, #B5A2FF)
        const okCount = wedding.securityChecks.filter((c) => c.status === 'ok').length;
        const checks = wedding.securityChecks.slice(0, 3);
        const palette = [sky, cyan, lavender];
        const ringRadii = [164 * s, 134 * s, 104 * s];

        return (
          <g>
            {ringRadii.map((rArc, i) => {
              const chk = checks[i];
              const isSel = chk && selectedElementId === chk.id;
              const col = !chk ? palette[i] : chk.status === 'ok' ? palette[i] : amber;
              const sweep = !chk ? 240 : chk.status === 'ok' ? 285 : 190;
              return (
                <g
                  key={chk?.id ?? `sec-${i}`}
                  {...(chk ? interactiveProps(chk.id, `${chk.label} — ${chk.status}`) : {})}
                >
                  <circle cx={cx} cy={cy} r={rArc} fill="none" stroke={trackStroke} strokeWidth={18 * s} />
                  <path
                    d={describeArc(cx, cy, rArc, -110 + i * 28, -110 + i * 28 + sweep)}
                    fill="none"
                    stroke={isSel ? selectStroke : col}
                    strokeWidth={(isSel ? 22 : 18) * s}
                    strokeLinecap="round"
                    opacity={0.96}
                  />
                </g>
              );
            })}
            {renderCenterHub(
              `${okCount}/${wedding.securityChecks.length}`,
              `conformité ${explicitMetric.ratio}%`,
              40 * s,
              76 * s,
              okCount === wedding.securityChecks.length ? cyan : amber
            )}
          </g>
        );
      }
    }
  };

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={radius + 3}
        fill={lensBg}
        stroke={agent.color}
        strokeWidth={2}
      />
      {renderByAgent(agent.id)}
      <text
        x={cx}
        y={cy + radius - 8 * s}
        textAnchor="middle"
        fill={textMuted}
        fontSize={10.5 * s}
        fontWeight="600"
        stroke={lensBg}
        strokeWidth={4}
        paintOrder="stroke"
        opacity={0.88}
      >
        ↩ Vue globale
      </text>
    </g>
  );
}
