import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AGENT_STATE_META, AIME_COLORS, RADIAL_DEFAULTS } from '../design/tokens';
import { AGENT_ORDER } from '../data/demoWedding';
import { humanName } from '@/lib/wedding/words';
import {
  agentIndexToAngle,
  describeAnnularSector,
  describeArc,
  describeNeuralCurve,
  formatMinutes,
  generateCrownTicks,
  generateWovenRosace,
  minutesToAngle,
  pointerAngleDeg,
  polarToCartesian,
  shortestAngleDelta,
} from '../engine/radial';
import {
  AgentDefinition,
  AgentId,
  ConvergenceSummary,
  CyclePhase,
  NeuralPulse,
  RosaceMode,
  TemporalEventView,
  TimelineEvent,
  WeddingDataState,
} from '../engine/types';
import { getLiveClockSummary } from '../engine/temporalEngine';
import { TwinRosaceSummary } from '../engine/consequenceSimulator';
import { AgentIcon } from './AgentIcons';
import { SpecializedInstrument } from './instruments/SpecializedInstruments';

export type RosaceLayoutMode = 'global' | 'agent' | 'detail';

interface RosaceCanvasProps {
  agents: Record<AgentId, AgentDefinition>;
  wedding: WeddingDataState;
  selectedAgentId: AgentId | null;
  highlightedAgentIds?: AgentId[];
  pulses: NeuralPulse[];
  activePhase: CyclePhase | null;
  layoutMode: RosaceLayoutMode;
  rosaceMode: RosaceMode;
  convergence: ConvergenceSummary;
  temporalEvents: TemporalEventView[];
  liveCurrentMinutes: number;
  liveRunning: boolean;
  weatherRain: boolean;
  compositionMode?: boolean;
  compositionAgents?: AgentId[];
  isDark: boolean;
  reducedMotion: boolean;
  onSelectAgent: (id: AgentId | null) => void;
  onChangeRosaceMode?: (mode: RosaceMode) => void;
  onOpenConvergence?: () => void;
  onOpenJourJ?: () => void;
  onSelectTimelineEvent?: (event: TimelineEvent) => void;
  selectedInstrumentElement?: string | null;
  onSelectInstrumentElement?: (elementId: string) => void;
  twinSummary?: TwinRosaceSummary | null;
}

export function RosaceCanvas({
  agents,
  wedding,
  selectedAgentId,
  highlightedAgentIds = [],
  pulses,
  activePhase,
  layoutMode,
  rosaceMode,
  convergence,
  temporalEvents,
  liveCurrentMinutes,
  liveRunning,
  weatherRain,
  compositionMode = false,
  compositionAgents = [],
  isDark,
  reducedMotion,
  onSelectAgent,
  onOpenConvergence,
  onOpenJourJ,
  onSelectTimelineEvent,
  selectedInstrumentElement = null,
  onSelectInstrumentElement,
  twinSummary = null,
}: RosaceCanvasProps) {
  const { viewBoxSize, center, radii, rosaceCircles, crownTicks, agentCount } = RADIAL_DEFAULTS;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 420, h: 420 });
  const [dragRotationOffset, setDragRotationOffset] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [hoveredAgentId, setHoveredAgentId] = useState<AgentId | null>(null);
  const [hoveredEvent, setHoveredEvent] = useState<TemporalEventView | null>(null);

  const dragState = useRef<{ active: boolean; startAngle: number; startOffset: number; moved: boolean }>({
    active: false,
    startAngle: 0,
    startOffset: 0,
    moved: false,
  });

  // Measure the real radial zone dimensions via ResizeObserver so the entire rosace
  // maximizes available space with minimal margin and zero clipping.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Minimal outer margin so the dial maximizes real viewport area
  const availW = containerSize.w - (layoutMode === 'detail' ? 4 : 8);
  const availH = containerSize.h - (layoutMode === 'detail' ? 4 : 8);
  const fittedPx = Math.max(175, Math.floor(Math.min(availW, availH)));

  // Independent non-uniform responsive scaling!
  // Carefully capped so Orbit 4 pictograms, badges, and upright labels NEVER collide
  // with each other or with the Orbit 5 temporal ticks (inner = 396).
  const compactRatio = Math.max(0, Math.min(1, (420 - fittedPx) / 220));
  const nodeBaseR = fittedPx >= 520 ? 38 : 28 + compactRatio * 3;
  const nodeSelectedR = nodeBaseR + 4;
  const iconBaseSize = Math.round(nodeBaseR * 1.15);
  const iconSelectedSize = Math.round(nodeSelectedR * 1.12);
  const nodeStrokeBase = 1.9 + compactRatio * 0.9;
  const outerLabelFont = 13.5 + compactRatio * 3.2;
  const crownLabelFont = 14 + compactRatio * 4.5;
  const centerPrimaryFont = 26 + compactRatio * 10;
  const centerTitleFont = 11.5 + compactRatio * 4;
  const centerSubFont = 9 + compactRatio * 3.4;
  const touchHitboxR = Math.min(92, Math.max(76, Math.round((24 / fittedPx) * viewBoxSize)));
  const showOuterLabels = fittedPx >= 215;

  // Shortest-path orbital rotation placing selected agent cleanly at 12 o'clock (-90°).
  const targetRotation = useMemo(() => {
    if (!selectedAgentId) return dragRotationOffset;
    const idx = agents[selectedAgentId].index;
    const baseAngle = agentIndexToAngle(idx, agentCount);
    const delta = shortestAngleDelta(baseAngle + dragRotationOffset, -90);
    return dragRotationOffset + delta;
  }, [selectedAgentId, agents, agentCount, dragRotationOffset]);

  const wovenCircles = useMemo(
    () => generateWovenRosace(center, center, rosaceCircles, radii.rosaceOrbit, radii.rosaceCircleR),
    [center, rosaceCircles, radii.rosaceOrbit, radii.rosaceCircleR]
  );

  const ticks = useMemo(
    () => generateCrownTicks(center, center, radii.orbit5Inner, radii.orbit5Outer, crownTicks),
    [center, radii.orbit5Inner, radii.orbit5Outer, crownTicks]
  );

  const highlightedSet = useMemo(() => new Set<AgentId>(highlightedAgentIds), [highlightedAgentIds]);
  const hasHighlight = highlightedSet.size > 0;
  const focusedId = hoveredAgentId ?? selectedAgentId;
  const focusedAgent = focusedId ? agents[focusedId] : null;

  const urgentSet = useMemo(() => {
    const s = new Set<AgentId>(convergence.convergingAgents);
    for (const id of AGENT_ORDER) {
      if (agents[id].state === 'conflict' || agents[id].state === 'needs_human') s.add(id);
    }
    return s;
  }, [convergence.convergingAgents, agents]);

  const liveClock = useMemo(
    () => getLiveClockSummary(temporalEvents, liveCurrentMinutes),
    [temporalEvents, liveCurrentMinutes]
  );

  // Intelligent filtered neural edges: NEVER dump all edges simultaneously!
  // Classify each rendered link strictly into:
  //   'dependency' | 'active_mission' | 'simulated_impact' | 'decision'
  type LinkKind = 'dependency' | 'active_mission' | 'simulated_impact' | 'decision';
  const contextualEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: Array<{ key: string; from: AgentId; to: AgentId; path: string; kind: LinkKind }> = [];

    for (const fromId of AGENT_ORDER) {
      const fromAgent = agents[fromId];
      for (const toId of fromAgent.dependencies) {
        const pairKey = [fromId, toId].sort().join('--');
        if (seen.has(pairKey)) continue;

        const isPulsing = pulses.some(
          (p) => (p.from === fromId && p.to === toId) || (p.from === toId && p.to === fromId)
        );
        const bothHighlighted = highlightedSet.has(fromId) && highlightedSet.has(toId);
        const touchesFocused = focusedId !== null && (fromId === focusedId || toId === focusedId);
        const touchesUrgent = urgentSet.has(fromId) && urgentSet.has(toId);
        const touchesActiveLive =
          rosaceMode === 'jour_j' &&
          liveClock.active !== null &&
          (fromId === liveClock.active.ownerAgent || toId === liveClock.active.ownerAgent);

        let kind: LinkKind | null = null;

        if (isPulsing) {
          kind = 'active_mission';
        } else if (rosaceMode === 'impact') {
          if (bothHighlighted) kind = 'simulated_impact';
        } else if (rosaceMode === 'agent') {
          if (touchesFocused) {
            kind =
              agents[fromId].state === 'conflict' || agents[toId].state === 'conflict'
                ? 'decision'
                : 'dependency';
          }
        } else if (rosaceMode === 'jour_j') {
          if (touchesActiveLive) {
            kind = liveClock.conflictCount > 0 ? 'decision' : 'active_mission';
          }
        } else {
          // Global mode: show only relevant urgent/decision/highlighted links (clean clarity)
          if (bothHighlighted) kind = 'simulated_impact';
          else if (touchesUrgent) kind = 'decision';
          else if (touchesFocused) kind = 'dependency';
        }

        if (!kind) continue;
        seen.add(pairKey);
        const a1 = agentIndexToAngle(fromAgent.index, agentCount);
        const a2 = agentIndexToAngle(agents[toId].index, agentCount);
        edges.push({
          key: pairKey,
          from: fromId,
          to: toId,
          path: describeNeuralCurve(center, center, radii.orbit2Outer - 2, a1, a2, 0.42),
          kind,
        });
      }
    }
    return edges;
  }, [agents, agentCount, center, radii.orbit2Outer, pulses, highlightedSet, focusedId, urgentSet, rosaceMode, liveClock]);

  const relatedSet = useMemo(() => {
    const set = new Set<AgentId>();
    if (rosaceMode === 'impact' && hasHighlight) {
      for (const id of highlightedSet) set.add(id);
      return set;
    }
    if (hasHighlight) {
      for (const id of highlightedSet) set.add(id);
      if (focusedId) set.add(focusedId);
      return set;
    }
    if (!focusedAgent) return set;
    set.add(focusedAgent.id);
    for (const dep of focusedAgent.dependencies) set.add(dep);
    for (const otherId of AGENT_ORDER) {
      if (agents[otherId].dependencies.includes(focusedAgent.id)) set.add(otherId);
    }
    return set;
  }, [focusedAgent, agents, hasHighlight, highlightedSet, focusedId, rosaceMode]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    if ((e.target as HTMLElement).closest('[data-interactive-node="true"]')) return;
    const rect = svgRef.current.getBoundingClientRect();
    dragState.current = {
      active: true,
      startAngle: pointerAngleDeg(e.clientX, e.clientY, rect),
      startOffset: targetRotation,
      moved: false,
    };
    svgRef.current.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const ang = pointerAngleDeg(e.clientX, e.clientY, rect);
    const delta = shortestAngleDelta(dragState.current.startAngle, ang);
    if (Math.abs(delta) > 2) {
      dragState.current.moved = true;
      setDragRotationOffset(dragState.current.startOffset + delta);
    }
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom((prev) => Math.max(0.88, Math.min(1.45, Number((prev - e.deltaY * 0.0015).toFixed(2)))));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'Escape' && selectedAgentId) {
      onSelectAgent(null);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const currentIdx = selectedAgentId ? agents[selectedAgentId].index : 0;
      const step = e.key === 'ArrowRight' ? 1 : -1;
      const nextIdx = (currentIdx + step + agentCount) % agentCount;
      onSelectAgent(AGENT_ORDER[nextIdx]);
    }
  };

  const selectedAgent = selectedAgentId ? agents[selectedAgentId] : null;
  const textMain = isDark ? '#F5F8FD' : '#0B1320';
  const textSecondary = isDark ? '#D5E0F0' : '#24344C';
  const textMuted = isDark ? '#A5B6CF' : '#4A5B75';
  const labelHalo = isDark ? '#060A12' : '#F6F8FC';
  const ringTrack = isDark ? 'rgba(226,232,240,0.09)' : 'rgba(15,23,42,0.07)';
  const ringBorder = isDark ? 'rgba(226,232,240,0.2)' : 'rgba(15,23,42,0.16)';
  const tickMinor = isDark ? 'rgba(226,232,240,0.28)' : 'rgba(15,23,42,0.24)';
  const tickMajor = isDark ? 'rgba(241,245,251,0.84)' : 'rgba(11,19,32,0.78)';
  const amber = isDark ? '#FBBF24' : '#C96D07';
  const danger = isDark ? '#FB7185' : '#C92A2A';
  const impactViolet = AIME_COLORS.memoire;
  const liveCyan = isDark ? AIME_COLORS.architecture : '#0E7C6B';

  const needleAngle = minutesToAngle(liveCurrentMinutes % 1440);
  const needleOuter = polarToCartesian(center, center, radii.orbit5Outer - 19, needleAngle);
  const needleInner = polarToCartesian(center, center, radii.orbit4Outer + 3, needleAngle);

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full flex-col items-center justify-center select-none overflow-hidden"
      onWheel={handleWheel}
    >
      {/* Top bar removed: the Rosace itself is the primary navigation; accessible switcher lives in ME capsule */}

      {/* Subtle zoom controls only when enough horizontal room exists */}
      {fittedPx >= 310 && (
        <div className="absolute right-2 bottom-1.5 z-10 hidden sm:flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.14).toFixed(2))))}
            aria-label="Zoom avant sur la rosace"
            className="aime-surface flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold text-[var(--text-primary)] transition hover:scale-105"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Réinitialiser le zoom"
            className="aime-surface flex h-7 w-7 items-center justify-center rounded-full font-mono text-[9px] text-[var(--text-secondary)] transition hover:scale-105"
          >
            {Math.round(zoom * 100)}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.88, Number((z - 0.14).toFixed(2))))}
            aria-label="Zoom arrière sur la rosace"
            className="aime-surface flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold text-[var(--text-primary)] transition hover:scale-105"
          >
            −
          </button>
        </div>
      )}

      {/* Subtle link legend shown strictly in Impact / Jour J modes */}
      {(rosaceMode === 'impact' || rosaceMode === 'jour_j') && fittedPx >= 260 && (
        <div className="pointer-events-none absolute bottom-1.5 left-2 z-10 hidden sm:flex items-center gap-2.5 text-[10px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-[#B5A2FF]" /> Simulé
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-[#61E9C8]" /> Actif
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-[#FBBF24]" /> Décision
          </span>
        </div>
      )}

      {/* Quiet timeline readout on hover */}
      {hoveredEvent && (
        <div className="aime-surface pointer-events-none absolute top-9 left-1/2 z-20 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] text-[var(--text-primary)] whitespace-nowrap">
          <span className="font-mono aime-tabular font-semibold" style={{ color: liveCyan }}>
            {formatMinutes(hoveredEvent.recalculatedStartMinutes)}
          </span>
          {hoveredEvent.deltaMinutes !== 0 && (
            <span className="ml-1 font-mono text-[10px] text-[#C96D07] dark:text-[#FBBF24]">
              (prévu {formatMinutes(hoveredEvent.plannedStartMinutes)})
            </span>
          )}
          <span className="mx-1.5 text-[var(--text-muted)]">·</span>
          <span className="font-medium">{hoveredEvent.title}</span>
          <span className="mx-1.5 text-[var(--text-muted)]">·</span>
          <span className="text-[var(--text-muted)]">{hoveredEvent.zone}</span>
        </div>
      )}

      {/* Main Pure Mathematical SVG Rosace sized tightly from ResizeObserver */}
      <div
        className="flex items-center justify-center transition-[width,height] duration-300 ease-out"
        style={{
          width: `${fittedPx}px`,
          height: `${fittedPx}px`,
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing focus-visible:outline-none"
          style={{
            transform: `scale(${zoom})`,
            transition: reducedMotion ? 'none' : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          role="application"
          tabIndex={0}
          aria-label={`Rosace AIME Wedding — mode ${rosaceMode}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
        >
          <defs>
            <linearGradient id="aimeGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={AIME_COLORS.architecture} />
              <stop offset="35%" stopColor={AIME_COLORS.intelligente} />
              <stop offset="70%" stopColor={AIME_COLORS.memoire} />
              <stop offset="100%" stopColor={AIME_COLORS.ensemble} />
            </linearGradient>
            <linearGradient id="aimeGradPearl" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor={AIME_COLORS.architecture} stopOpacity={isDark ? 0.72 : 0.85} />
              <stop offset="50%" stopColor={AIME_COLORS.memoire} stopOpacity={isDark ? 0.62 : 0.72} />
              <stop offset="100%" stopColor={AIME_COLORS.ensemble} stopOpacity={isDark ? 0.68 : 0.82} />
            </linearGradient>
            <radialGradient id="aimeCoreGlow" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={rosaceMode === 'impact' ? AIME_COLORS.memoire : AIME_COLORS.intelligente}
                stopOpacity={isDark ? 0.16 : 0.11}
              />
              <stop offset="100%" stopColor={AIME_COLORS.ensemble} stopOpacity="0" />
            </radialGradient>
            <filter id="aimeSoftGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle cx={center} cy={center} r={474} fill="url(#aimeCoreGlow)" />

          {/* === ORBITE 5 : Couronne temporelle de 144 graduations — cliquable pour ouvrir Jour J Live === */}
          <g
            id="orbit-5-temporal-crown"
            data-interactive-node="true"
            role="button"
            tabIndex={0}
            aria-label="Couronne horaire 24 heures — ouvrir Jour J Live"
            className="cursor-pointer focus-visible:outline-none"
            opacity={rosaceMode === 'agent' ? 0.68 : 1}
            onClick={(e) => {
              if ((e.target as Element).closest('[data-timeline-event="true"]')) return;
              onOpenJourJ?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenJourJ?.();
              }
            }}
          >
            {/* Invisible clickable ring band matching the 144-tick crown */}
            <circle
              cx={center}
              cy={center}
              r={(radii.orbit5Inner + radii.orbit5Outer - 18) / 2}
              fill="none"
              stroke="transparent"
              strokeWidth={radii.orbit5Outer - 18 - radii.orbit5Inner + 14}
            />
            <circle
              cx={center}
              cy={center}
              r={radii.orbit5Outer - 18}
              fill="none"
              stroke={rosaceMode === 'jour_j' ? liveCyan : ringBorder}
              strokeWidth={rosaceMode === 'jour_j' ? 2 : 1.2}
            />
            <circle cx={center} cy={center} r={radii.orbit5Inner} fill="none" stroke={ringBorder} strokeWidth={1.2} />
            <circle
              cx={center}
              cy={center}
              r={(radii.orbit5Inner + radii.orbit5Outer - 18) / 2}
              fill="none"
              stroke={ringTrack}
              strokeWidth={radii.orbit5Outer - 18 - radii.orbit5Inner}
            />

            {ticks.map((t) => (
              <g key={t.index}>
                <line
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.isQuarterDay ? tickMajor : t.isHour ? textMuted : tickMinor}
                  strokeWidth={t.isQuarterDay ? 2.4 : t.isHour ? 1.5 : 0.9}
                  strokeLinecap="round"
                />
                {t.label && t.labelPos && (
                  <text
                    x={t.labelPos.x}
                    y={t.labelPos.y + 5}
                    textAnchor="middle"
                    fill={textMain}
                    fontSize={crownLabelFont}
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                    opacity={isDark ? 0.9 : 0.85}
                  >
                    {t.label}
                  </text>
                )}
              </g>
            ))}

            {/* Planned vs Recalculated arcs on the 24h crown */}
            {temporalEvents.map((ev) => {
              const pStart = minutesToAngle(ev.plannedStartMinutes % 1440);
              const pEnd = minutesToAngle((ev.plannedStartMinutes + Math.max(22, ev.plannedDurationMinutes)) % 1440);
              const rStart = minutesToAngle(ev.recalculatedStartMinutes % 1440);
              const rEnd = minutesToAngle((ev.recalculatedStartMinutes + Math.max(22, ev.recalculatedDurationMinutes)) % 1440);
              const shifted = ev.deltaMinutes !== 0 || ev.recalculatedDurationMinutes !== ev.plannedDurationMinutes;

              const mid = polarToCartesian(center, center, radii.orbit5Inner + 9, (rStart + rEnd) / 2);
              const evColor =
                ev.status === 'conflict'
                  ? danger
                  : ev.status === 'delayed' || ev.status === 'compressed'
                  ? amber
                  : ev.status === 'active'
                  ? liveCyan
                  : agents[ev.ownerAgent]?.color ?? AIME_COLORS.architecture;

              return (
                <g
                  key={ev.id}
                  data-interactive-node="true"
                  data-timeline-event="true"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredEvent(ev)}
                  onMouseLeave={() => setHoveredEvent(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    const raw = wedding.timeline.find((t) => t.id === ev.id);
                    if (raw) onSelectTimelineEvent?.(raw);
                  }}
                >
                  {/* Ghost planned arc when recalculated differs from planned */}
                  {shifted && pEnd > pStart && (
                    <path
                      d={describeArc(center, center, radii.orbit5Inner + 4, pStart, pEnd)}
                      fill="none"
                      stroke={textMuted}
                      strokeWidth={3.5}
                      strokeDasharray="4 4"
                      opacity={0.55}
                    />
                  )}
                  {/* Recalculated / Live arc */}
                  <path
                    d={describeArc(
                      center,
                      center,
                      radii.orbit5Inner + 9,
                      rStart,
                      rEnd > rStart ? rEnd : rEnd + 360
                    )}
                    fill="none"
                    stroke={evColor}
                    strokeWidth={rosaceMode === 'jour_j' ? 9.5 : 7}
                    strokeLinecap="round"
                    opacity={ev.status === 'done' ? 0.42 : 0.94}
                  />
                  <circle
                    cx={mid.x}
                    cy={mid.y}
                    r={ev.fixed ? 5 : 4}
                    fill={ev.fixed ? evColor : isDark ? '#060A12' : '#FFFFFF'}
                    stroke={evColor}
                    strokeWidth={2}
                  />
                </g>
              );
            })}

            {/* Live Jour J clock needle on the 144-tick crown */}
            {(rosaceMode === 'jour_j' || liveRunning) && (
              <g filter="url(#aimeSoftGlow)">
                <line
                  x1={needleInner.x}
                  y1={needleInner.y}
                  x2={needleOuter.x}
                  y2={needleOuter.y}
                  stroke={liveCyan}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <circle
                  cx={needleOuter.x}
                  cy={needleOuter.y}
                  r={6.5}
                  fill="#FFFFFF"
                  stroke={liveCyan}
                  strokeWidth={2.5}
                />
              </g>
            )}
          </g>

          {/* === ROTATING ORBITAL ASSEMBLY (Orbits 1, 2, 3, 4) === */}
          <g
            className="aime-transition-rotate"
            style={{
              transform: `rotate(${targetRotation}deg)`,
              transformOrigin: `${center}px ${center}px`,
            }}
          >
            {/* Orbit 4 crisp rails */}
            <circle cx={center} cy={center} r={radii.orbit4Outer} fill="none" stroke={ringBorder} strokeWidth={1.1} />
            <circle cx={center} cy={center} r={radii.orbit4Inner} fill="none" stroke={ringBorder} strokeWidth={1.1} />

            {/* === ORBITE 3 : Progression et activité calculées === */}
            <g id="orbit-3-agent-activity">
              <circle
                cx={center}
                cy={center}
                r={(radii.orbit3Inner + radii.orbit3Outer) / 2}
                fill="none"
                stroke={ringTrack}
                strokeWidth={radii.orbit3Outer - radii.orbit3Inner}
              />
              {AGENT_ORDER.map((id) => {
                const agent = agents[id];
                const centerAng = agentIndexToAngle(agent.index, agentCount);
                const sectorStart = centerAng - 13.5;
                const sectorEnd = centerAng + 13.5;
                const fullSweep = sectorEnd - sectorStart;
                const progressSweep = Math.max(2.5, (agent.progress / 100) * fullSweep);
                const isRelated =
                  rosaceMode === 'global' && !focusedId && !hasHighlight ? true : relatedSet.has(id);
                const isSelected = selectedAgentId === id;
                const isMobilized = highlightedSet.has(id);

                const twinPos =
                  rosaceMode === 'impact' && twinSummary?.positiveAgents.includes(id);
                const twinNeg =
                  rosaceMode === 'impact' && twinSummary?.negativeAgents.includes(id);
                const twinDec =
                  rosaceMode === 'impact' && twinSummary?.decisionAgents.includes(id);

                const stateColor =
                  rosaceMode === 'impact' && isMobilized
                    ? twinNeg
                      ? danger
                      : twinDec
                      ? amber
                      : twinPos
                      ? liveCyan
                      : impactViolet
                    : agent.state === 'conflict'
                    ? danger
                    : agent.state === 'needs_human'
                    ? amber
                    : agent.color;

                return (
                  <g key={id} opacity={isRelated ? 1 : 0.28}>
                    <path
                      d={describeAnnularSector(center, center, radii.orbit3Inner, radii.orbit3Outer, sectorStart, sectorEnd)}
                      fill={isDark ? 'rgba(226,232,240,0.06)' : 'rgba(15,23,42,0.05)'}
                      stroke={isSelected || isMobilized ? stateColor : 'transparent'}
                      strokeWidth={isSelected || isMobilized ? 2.2 : 0}
                    />
                    <path
                      d={describeAnnularSector(
                        center,
                        center,
                        radii.orbit3Inner + 4,
                        radii.orbit3Outer - 4,
                        sectorStart + 1.2,
                        sectorStart + progressSweep - 1.2
                      )}
                      fill={stateColor}
                      opacity={isSelected || isMobilized ? 1 : agent.state === 'completed' ? 0.94 : 0.8}
                      className={agent.state === 'processing' ? 'aime-breath' : undefined}
                    />
                    {(agent.state === 'needs_human' || agent.state === 'conflict' || isMobilized) && (
                      <path
                        d={describeArc(center, center, radii.orbit3Outer + 5, sectorStart, sectorEnd)}
                        fill="none"
                        stroke={
                          rosaceMode === 'impact' && isMobilized
                            ? impactViolet
                            : agent.state === 'conflict'
                            ? danger
                            : amber
                        }
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        filter="url(#aimeSoftGlow)"
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* === ORBITE 2 : Connexions intelligentes filtrées (anti-surcharge) === */}
            <g id="orbit-2-neural-links">
              <circle cx={center} cy={center} r={radii.orbit2Outer} fill="none" stroke={ringBorder} strokeWidth={1.1} />

              {contextualEdges.map((edge) => {
                const strokeColor =
                  edge.kind === 'simulated_impact'
                    ? impactViolet
                    : edge.kind === 'decision'
                    ? amber
                    : edge.kind === 'active_mission'
                    ? liveCyan
                    : ringBorder;
                const strokeWidth =
                  edge.kind === 'active_mission'
                    ? 3.4
                    : edge.kind === 'simulated_impact'
                    ? 3
                    : edge.kind === 'decision'
                    ? 2.8
                    : 1.8;
                const dash =
                  edge.kind === 'simulated_impact'
                    ? '7 5'
                    : edge.kind === 'active_mission'
                    ? '8 5'
                    : undefined;
                return (
                  <path
                    key={edge.key}
                    d={edge.path}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dash}
                    opacity={edge.kind === 'dependency' ? 0.72 : 0.96}
                    className={
                      (edge.kind === 'active_mission' || edge.kind === 'simulated_impact') && !reducedMotion
                        ? 'aime-dash-flow'
                        : undefined
                    }
                  />
                );
              })}

              {/* Animated curved impulses strictly bound to real events / propagation */}
              {pulses.map((pulse) => {
                const fromA = agentIndexToAngle(agents[pulse.from].index, agentCount);
                const toA = agentIndexToAngle(agents[pulse.to].index, agentCount);
                const path = describeNeuralCurve(center, center, radii.orbit2Outer - 2, fromA, toA, 0.42);
                return (
                  <g key={pulse.id} filter="url(#aimeSoftGlow)">
                    <path d={path} fill="none" stroke={pulse.color} strokeWidth={3.6} opacity={0.94} />
                    {!reducedMotion && (
                      <circle r={7} fill="#FFFFFF" stroke={pulse.color} strokeWidth={2.5}>
                        <animateMotion dur="1.15s" repeatCount="1" fill="freeze" path={path} />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Converging rays in global mode for urgent decisions/conflicts */}
              {rosaceMode === 'global' &&
                !selectedAgentId &&
                convergence.convergingAgents.map((agentId) => {
                  const a = agents[agentId];
                  const ang = agentIndexToAngle(a.index, agentCount);
                  const outer = polarToCartesian(center, center, radii.orbit4Node - 30, ang);
                  const inner = polarToCartesian(center, center, radii.coreInner + 6, ang);
                  const rayColor = a.state === 'conflict' ? danger : amber;
                  const rayPath = `M ${outer.x} ${outer.y} L ${inner.x} ${inner.y}`;
                  return (
                    <g key={`conv-${agentId}`} opacity={0.85}>
                      <path
                        d={rayPath}
                        fill="none"
                        stroke={rayColor}
                        strokeWidth={2.2}
                        strokeDasharray="6 6"
                        className={!reducedMotion ? 'aime-dash-flow' : undefined}
                      />
                      {!reducedMotion && (
                        <circle r={4.2} fill={rayColor}>
                          <animateMotion dur="2.6s" repeatCount="indefinite" path={rayPath} />
                        </circle>
                      )}
                    </g>
                  );
                })}

              {/* Composition rays connecting chosen agents visually to the center */}
              {compositionMode &&
                compositionAgents.map((agentId) => {
                  const a = agents[agentId];
                  const ang = agentIndexToAngle(a.index, agentCount);
                  const outer = polarToCartesian(center, center, radii.orbit4Node - 28, ang);
                  const inner = polarToCartesian(center, center, radii.coreInner + 4, ang);
                  return (
                    <line
                      key={`comp-${agentId}`}
                      x1={outer.x}
                      y1={outer.y}
                      x2={inner.x}
                      y2={inner.y}
                      stroke="url(#aimeGradPrimary)"
                      strokeWidth={3.4}
                      strokeLinecap="round"
                      opacity={0.95}
                    />
                  );
                })}
            </g>

            {/* === ORBITE 1 : Circulation des informations === */}
            <g id="orbit-1-info-flow">
              <circle
                cx={center}
                cy={center}
                r={(radii.orbit1Inner + radii.orbit1Outer) / 2}
                fill="none"
                stroke={ringTrack}
                strokeWidth={radii.orbit1Outer - radii.orbit1Inner}
              />
              <circle
                cx={center}
                cy={center}
                r={(radii.orbit1Inner + radii.orbit1Outer) / 2}
                fill="none"
                stroke={rosaceMode === 'impact' ? impactViolet : 'url(#aimeGradPrimary)'}
                strokeWidth={activePhase || hasHighlight || liveRunning ? 5.8 : 3.6}
                strokeDasharray="38 20 14 24"
                opacity={activePhase || hasHighlight || liveRunning ? 1 : 0.65}
                className={
                  (activePhase || hasHighlight || liveRunning) && !reducedMotion
                    ? 'aime-dash-flow'
                    : undefined
                }
              />
              <circle cx={center} cy={center} r={radii.orbit1Inner} fill="none" stroke={ringBorder} strokeWidth={1.1} />
            </g>

            {/* === ORBITE 4 : Douze pictogrammes à taille adaptative indépendante === */}
            <g id="orbit-4-agent-nodes">
              {AGENT_ORDER.map((id) => {
                const agent = agents[id];
                const ang = agentIndexToAngle(agent.index, agentCount);
                const pos = polarToCartesian(center, center, radii.orbit4Node, ang);
                const isSelected = selectedAgentId === id;
                const isMobilized = highlightedSet.has(id);
                const isRelated =
                  rosaceMode === 'global' && !focusedId && !hasHighlight ? true : relatedSet.has(id);
                const stateMeta = AGENT_STATE_META[agent.state];
                const twinPos =
                  rosaceMode === 'impact' && twinSummary?.positiveAgents.includes(id);
                const twinNeg =
                  rosaceMode === 'impact' && twinSummary?.negativeAgents.includes(id);
                const twinDec =
                  rosaceMode === 'impact' && twinSummary?.decisionAgents.includes(id);

                const nodeColor =
                  rosaceMode === 'impact' && isMobilized
                    ? twinNeg
                      ? danger
                      : twinDec
                      ? amber
                      : twinPos
                      ? liveCyan
                      : impactViolet
                    : agent.state === 'conflict'
                    ? danger
                    : agent.state === 'needs_human'
                    ? amber
                    : isMobilized
                    ? AIME_COLORS.intelligente
                    : agent.color;

                const rBody = isSelected ? nodeSelectedR : nodeBaseR;
                const iconSz = isSelected ? iconSelectedSize : iconBaseSize;

                // Place upright label cleanly inside the outer margin (clamped <= 380 so never hitting Orbit 5 ticks at 396)
                const labelRadius = Math.min(380, radii.orbit4Node + rBody + 14);
                const labelPos = polarToCartesian(center, center, labelRadius, ang);
                const lx =
                  (labelPos.x - pos.x) * Math.cos((-targetRotation * Math.PI) / 180) -
                  (labelPos.y - pos.y) * Math.sin((-targetRotation * Math.PI) / 180);
                const ly =
                  (labelPos.x - pos.x) * Math.sin((-targetRotation * Math.PI) / 180) +
                  (labelPos.y - pos.y) * Math.cos((-targetRotation * Math.PI) / 180);

                // Place non-hue status badge mathematically opposite the label direction (zero overlap at all 12 angles)
                const worldBadgeAngRad = ((ang + 135) * Math.PI) / 180;
                const badgeX =
                  Math.cos(worldBadgeAngRad + (targetRotation * Math.PI) / 180) * (rBody * 0.88);
                const badgeY =
                  Math.sin(worldBadgeAngRad + (targetRotation * Math.PI) / 180) * (rBody * 0.88);

                return (
                  <g
                    key={id}
                    data-interactive-node="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`${humanName(agent.name)} — ${stateMeta.label} — ${agent.summaryMetric} ${agent.summaryLabel}`}
                    className="cursor-pointer focus-visible:outline-none"
                    opacity={isRelated ? 1 : 0.36}
                    transform={`translate(${pos.x}, ${pos.y}) rotate(${-targetRotation})`}
                    style={{
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 640ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease',
                    }}
                    onClick={() => onSelectAgent(isSelected ? null : id)}
                    onMouseEnter={() => setHoveredAgentId(id)}
                    onMouseLeave={() => setHoveredAgentId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAgent(isSelected ? null : id);
                      }
                    }}
                  >
                    {/* Guaranteed >=44px screen-pixel touch hitbox */}
                    <circle r={touchHitboxR} fill="transparent" />

                    {(agent.state === 'processing' || isMobilized) && (
                      <circle
                        r={rBody + 8}
                        fill="none"
                        stroke={nodeColor}
                        strokeWidth={2.5}
                        className="aime-pulse"
                      />
                    )}
                    {(agent.state === 'needs_human' || agent.state === 'conflict') && (
                      <circle
                        r={rBody + 6}
                        fill="none"
                        stroke={nodeColor}
                        strokeWidth={2.8}
                        strokeDasharray={agent.state === 'conflict' ? '6 3' : undefined}
                      />
                    )}

                    {/* High-contrast circular body */}
                    <circle
                      r={rBody}
                      fill={isDark ? '#0C1423' : '#FFFFFF'}
                      stroke={isSelected || isMobilized || hoveredAgentId === id ? nodeColor : ringBorder}
                      strokeWidth={isSelected || isMobilized ? nodeStrokeBase + 1.4 : nodeStrokeBase}
                    />

                    {/* Crisp accent rim */}
                    <circle
                      r={rBody - 5.5}
                      fill="none"
                      stroke={nodeColor}
                      strokeWidth={1.8}
                      opacity={isSelected || isMobilized ? 0.78 : 0.34}
                    />

                    {/* Independently scaled bespoke SVG pictogram */}
                    <g
                      transform={`translate(${-iconSz / 2}, ${-iconSz / 2})`}
                      style={{ color: isSelected || isMobilized ? nodeColor : isDark ? '#F5F8FD' : '#0B1320' }}
                    >
                      <AgentIcon id={id} size={iconSz} strokeWidth={isSelected ? 2.2 : 1.9} />
                    </g>

                    {/* Order badge when composing a Formule AIME */}
                    {compositionMode && compositionAgents.includes(id) && (
                      <g transform={`translate(${-rBody * 0.72}, ${-rBody * 0.72})`}>
                        <circle r={12} fill="url(#aimeGradPrimary)" stroke={isDark ? '#060A12' : '#FFFFFF'} strokeWidth={1.8} />
                        <text y={4.2} textAnchor="middle" fill="#060A12" fontSize="12" fontWeight="700" className="aime-tabular">
                          {compositionAgents.indexOf(id) + 1}
                        </text>
                      </g>
                    )}

                    {/* Non-hue semantic indicator glyph placed opposite the label */}
                    {(agent.state === 'needs_human' || agent.state === 'conflict' || agent.state === 'completed') && (
                      <g transform={`translate(${badgeX}, ${badgeY})`}>
                        <circle r={9.5} fill={nodeColor} stroke={isDark ? '#060A12' : '#FFFFFF'} strokeWidth={1.6} />
                        <text y={3.6} textAnchor="middle" fill="#060A12" fontSize="10.5" fontWeight="700">
                          {stateMeta.symbol}
                        </text>
                      </g>
                    )}

                    {/* Counter-scaled upright label with clean halo */}
                    {showOuterLabels && (
                      <text
                        x={lx}
                        y={ly + 4.5}
                        textAnchor="middle"
                        fill={isSelected || isMobilized ? textMain : textSecondary}
                        fontSize={isSelected || isMobilized ? outerLabelFont + 1.5 : outerLabelFont}
                        fontWeight={isSelected || isMobilized ? '700' : '600'}
                        stroke={labelHalo}
                        strokeWidth={4}
                        paintOrder="stroke"
                        className="pointer-events-none"
                      >
                        {humanName(agent.shortName)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </g>

          {/* === CENTRE : Adaptatif selon les 4 modes === */}
          <g
            id="aime-center-core"
            data-interactive-node="true"
            role="button"
            tabIndex={0}
            aria-label={
              rosaceMode === 'agent' && selectedAgent
                ? `Revenir à la rosace globale depuis ${selectedAgent.name}`
                : rosaceMode === 'jour_j'
                ? `Jour J Live ${liveClock.clockLabel} — ouvrir le panneau temporel`
                : `${convergence.headline} — ouvrir le centre intelligent`
            }
            className="cursor-pointer focus-visible:outline-none"
            onClick={() => {
              if (rosaceMode === 'jour_j') onOpenJourJ?.();
              else if (selectedAgentId) onSelectAgent(null);
              else onOpenConvergence?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (rosaceMode === 'jour_j') onOpenJourJ?.();
                else if (selectedAgentId) onSelectAgent(null);
                else onOpenConvergence?.();
              }
            }}
          >
            {rosaceMode === 'agent' && selectedAgent ? (
              <SpecializedInstrument
                agent={selectedAgent}
                wedding={wedding}
                cx={center}
                cy={center}
                radius={208}
                isDark={isDark}
                selectedElementId={selectedInstrumentElement}
                onSelectElement={onSelectInstrumentElement}
              />
            ) : (
              <g>
                <circle
                  cx={center}
                  cy={center}
                  r={radii.coreInner + 3}
                  fill={isDark ? '#090F1C' : '#FFFFFF'}
                  stroke={
                    rosaceMode === 'impact'
                      ? impactViolet
                      : rosaceMode === 'jour_j'
                      ? liveClock.conflictCount > 0
                        ? danger
                        : liveCyan
                      : convergence.overallHealth === 'critical'
                      ? danger
                      : convergence.overallHealth === 'attention'
                      ? amber
                      : 'url(#aimeGradPrimary)'
                  }
                  strokeWidth={rosaceMode === 'global' && convergence.overallHealth === 'calm' ? 1.8 : 2.8}
                />
                <g className={(activePhase || liveRunning) && !reducedMotion ? 'aime-breath' : undefined}>
                  {wovenCircles.map((circle) => (
                    <circle
                      key={circle.index}
                      cx={circle.cx}
                      cy={circle.cy}
                      r={circle.r}
                      fill="none"
                      stroke={rosaceMode === 'impact' ? impactViolet : 'url(#aimeGradPearl)'}
                      strokeWidth={isDark ? 1.05 : 1.15}
                      opacity={isDark ? 0.5 : 0.56}
                    />
                  ))}
                </g>
                <circle
                  cx={center}
                  cy={center}
                  r={66}
                  fill={isDark ? 'rgba(6,10,18,0.95)' : 'rgba(255,255,255,0.97)'}
                  stroke={
                    rosaceMode === 'impact'
                      ? impactViolet
                      : rosaceMode === 'jour_j'
                      ? liveCyan
                      : convergence.overallHealth === 'critical'
                      ? danger
                      : convergence.overallHealth === 'attention'
                      ? amber
                      : ringBorder
                  }
                  strokeWidth={2}
                />

                {compositionMode ? (
                  <>
                    <text x={center} y={center - 10} textAnchor="middle" fill={textMain} fontSize={centerPrimaryFont} fontWeight="700" className="aime-tabular">
                      {compositionAgents.length}
                    </text>
                    <text x={center} y={center + 14} textAnchor="middle" fill={textMain} fontSize={centerTitleFont} fontWeight="600">
                      Formule
                    </text>
                    <text x={center} y={center + 30} textAnchor="middle" fill={textMuted} fontSize={centerSubFont}>
                      touchez les agents
                    </text>
                  </>
                ) : rosaceMode === 'jour_j' ? (
                  <>
                    <text x={center} y={center - 20} textAnchor="middle" fill={textMuted} fontSize={centerSubFont} fontWeight="600">
                      {weatherRain ? 'JOUR J · PLUIE' : 'JOUR J · SIMULÉ'}
                    </text>
                    <text
                      x={center}
                      y={center + 3}
                      textAnchor="middle"
                      fill={liveClock.conflictCount > 0 ? danger : liveCyan}
                      fontSize={centerPrimaryFont - 2}
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      className="aime-tabular"
                    >
                      {liveClock.clockLabel}
                    </text>
                    <text x={center} y={center + 21} textAnchor="middle" fill={textMain} fontSize={centerSubFont + 1} fontWeight="600">
                      {liveClock.next ? `Suiv. ${liveClock.remainingToNextLabel}` : `Reste ${liveClock.remainingDayLabel}`}
                    </text>
                    <text x={center} y={center + 36} textAnchor="middle" fill={textMuted} fontSize={centerSubFont - 0.5}>
                      {liveClock.active
                        ? liveClock.active.title.slice(0, 18)
                        : liveClock.next?.title.slice(0, 18) ?? 'Programme terminé'}
                    </text>
                  </>
                ) : rosaceMode === 'impact' ? (
                  <>
                    <text
                      x={center}
                      y={center - 20}
                      textAnchor="middle"
                      fill={textMuted}
                      fontSize={centerSubFont}
                      fontWeight="600"
                    >
                      {twinSummary ? twinSummary.badgeLabel ?? 'JUMEAU NUMÉRIQUE' : 'MODE IMPACT'}
                    </text>
                    <text
                      x={center}
                      y={center + 3}
                      textAnchor="middle"
                      fill={
                        twinSummary && twinSummary.conflictCount > 0
                          ? danger
                          : impactViolet
                      }
                      fontSize={
                        twinSummary && twinSummary.primaryValue.length > 7
                          ? Math.max(15, centerPrimaryFont - 9)
                          : centerPrimaryFont - 3
                      }
                      fontWeight="700"
                      className="aime-tabular"
                    >
                      {twinSummary ? twinSummary.primaryValue : highlightedAgentIds.length}
                    </text>
                    <text x={center} y={center + 21} textAnchor="middle" fill={textMain} fontSize={centerSubFont + 0.8} fontWeight="600">
                      {twinSummary ? twinSummary.subtitle : 'impactés'}
                    </text>
                    <text x={center} y={center + 36} textAnchor="middle" fill={textMuted} fontSize={centerSubFont - 0.6}>
                      {twinSummary
                        ? `+${twinSummary.positiveAgents.length} / −${twinSummary.negativeAgents.length} / ${twinSummary.decisionAgents.length} déc.`
                        : 'simulation sans effet'}
                    </text>
                  </>
                ) : convergence.overallHealth === 'calm' ? (
                  <>
                    <text x={center} y={center - 12} textAnchor="middle" fill={textMain} fontSize={18 + compactRatio * 4} fontWeight="700" letterSpacing="0.1em">
                      AIME
                    </text>
                    <text x={center} y={center + 8} textAnchor="middle" fill={liveCyan} fontSize={centerSubFont + 1.2} fontWeight="600">
                      Tout est sous
                    </text>
                    <text x={center} y={center + 21} textAnchor="middle" fill={liveCyan} fontSize={centerSubFont + 1.2} fontWeight="600">
                      contrôle
                    </text>
                    <text x={center} y={center + 36} textAnchor="middle" fill={textMuted} fontSize={centerSubFont - 0.4}>
                      {convergence.predictiveAlerts.length} prévision(s)
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      x={center}
                      y={center - 13}
                      textAnchor="middle"
                      fill={convergence.overallHealth === 'critical' ? danger : amber}
                      fontSize={centerPrimaryFont}
                      fontWeight="700"
                      className="aime-tabular"
                    >
                      {convergence.decisionsCount + convergence.conflictsCount}
                    </text>
                    <text x={center} y={center + 8} textAnchor="middle" fill={textMain} fontSize={centerTitleFont} fontWeight="600">
                      {convergence.conflictsCount > 0
                        ? `${convergence.conflictsCount} alerte · ${convergence.decisionsCount} déc.`
                        : convergence.decisionsCount > 1
                        ? 'décisions'
                        : 'décision'}
                    </text>
                    <text
                      x={center}
                      y={center + 25}
                      textAnchor="middle"
                      fill={textMuted}
                      fontSize={centerSubFont}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {convergence.nextDeadline ?? `${convergence.missionsCount} missions`}
                    </text>
                    <text x={center} y={center + 39} textAnchor="middle" fill={textMuted} fontSize={centerSubFont - 0.5}>
                      voir priorités
                    </text>
                  </>
                )}
              </g>
            )}
          </g>

          {/* Noon indicator marker */}
          <polygon
            points={`${center - 6},10 ${center + 6},10 ${center},22`}
            fill={selectedAgent ? selectedAgent.color : 'url(#aimeGradPrimary)'}
          />
        </svg>
      </div>
    </div>
  );
}
