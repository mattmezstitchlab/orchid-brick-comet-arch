import { RADIAL_DEFAULTS } from '../design/tokens';

export interface PolarPoint {
  x: number;
  y: number;
}

/**
 * Convert polar coordinates (radius, angle in degrees where -90° is 12 o'clock / top)
 * to SVG Cartesian coordinates around a single center.
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): PolarPoint {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(3)),
    y: Number((cy + radius * Math.sin(rad)).toFixed(3)),
  };
}

/**
 * Normalize an angle to [-180, 180) for shortest-path orbital rotation.
 */
export function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let diff = ((toDeg - fromDeg + 180) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

/**
 * Agent index (0..count-1) to polar angle in degrees with index 0 at 12 o'clock (-90°).
 */
export function agentIndexToAngle(index: number, count: number = RADIAL_DEFAULTS.agentCount): number {
  return -90 + index * (360 / count);
}

/**
 * Build an SVG arc stroke path from startAngle to endAngle (degrees).
 */
export function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const clampedSweep = Math.min(Math.abs(endAngleDeg - startAngleDeg), 359.99);
  const adjustedEnd =
    endAngleDeg >= startAngleDeg ? startAngleDeg + clampedSweep : startAngleDeg - clampedSweep;

  const start = polarToCartesian(cx, cy, radius, adjustedEnd);
  const end = polarToCartesian(cx, cy, radius, startAngleDeg);
  const largeArcFlag = clampedSweep <= 180 ? '0' : '1';
  const sweepFlag = adjustedEnd >= startAngleDeg ? '0' : '1';

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}`;
}

/**
 * Build a thick annular ring sector (donut slice) path for instrument rings.
 */
export function describeAnnularSector(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const sweep = Math.min(Math.abs(endAngleDeg - startAngleDeg), 359.99);
  const s = startAngleDeg;
  const e = endAngleDeg >= startAngleDeg ? startAngleDeg + sweep : startAngleDeg - sweep;

  const p1 = polarToCartesian(cx, cy, outerRadius, s);
  const p2 = polarToCartesian(cx, cy, outerRadius, e);
  const p3 = polarToCartesian(cx, cy, innerRadius, e);
  const p4 = polarToCartesian(cx, cy, innerRadius, s);
  const largeArc = sweep > 180 ? 1 : 0;

  return [
    `M ${p1.x} ${p1.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

/**
 * Build a curved neural connection path between two polar nodes through an inward tension point.
 */
export function describeNeuralCurve(
  cx: number,
  cy: number,
  radius: number,
  fromAngleDeg: number,
  toAngleDeg: number,
  pullFactor: number = 0.38
): string {
  const a = polarToCartesian(cx, cy, radius, fromAngleDeg);
  const b = polarToCartesian(cx, cy, radius, toAngleDeg);
  const delta = shortestAngleDelta(fromAngleDeg, toAngleDeg);
  const midAngle = fromAngleDeg + delta / 2;
  const angularDist = Math.abs(delta) / 180; // 0..1
  const ctrlRadius = radius * (1 - pullFactor * (0.55 + angularDist * 0.45));
  const ctrl = polarToCartesian(cx, cy, Math.max(24, ctrlRadius), midAngle);
  return `M ${a.x} ${a.y} Q ${ctrl.x} ${ctrl.y} ${b.x} ${b.y}`;
}

/**
 * Generate the 30 interlaced circles forming the woven AIME center rosace.
 */
export function generateWovenRosace(
  cx: number,
  cy: number,
  count: number = RADIAL_DEFAULTS.rosaceCircles,
  orbitRadius: number = RADIAL_DEFAULTS.radii.rosaceOrbit,
  circleRadius: number = RADIAL_DEFAULTS.radii.rosaceCircleR
): Array<{ index: number; cx: number; cy: number; r: number; angle: number }> {
  const circles = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * 360) / count;
    const p = polarToCartesian(cx, cy, orbitRadius, angle);
    circles.push({ index: i, cx: p.x, cy: p.y, r: circleRadius, angle });
  }
  return circles;
}

/**
 * Generate the 144 graduations (10-minute precision across 24 hours).
 */
export function generateCrownTicks(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  tickCount: number = RADIAL_DEFAULTS.crownTicks
): Array<{
  index: number;
  minutes: number;
  angle: number;
  isHour: boolean;
  isQuarterDay: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  labelPos?: PolarPoint;
}> {
  const ticks = [];
  for (let i = 0; i < tickCount; i++) {
    const minutes = i * (1440 / tickCount);
    const angle = -90 + (i * 360) / tickCount;
    const isHour = i % 6 === 0;
    const isHalfHour = i % 3 === 0;
    const isQuarterDay = i % 18 === 0; // every 3 hours

    const len = isQuarterDay ? 22 : isHour ? 15 : isHalfHour ? 9 : 5;
    const pOuter = polarToCartesian(cx, cy, outerRadius - 22, angle);
    const pInner = polarToCartesian(cx, cy, outerRadius - 22 - len, angle);

    let label: string | undefined;
    let labelPos: PolarPoint | undefined;
    if (isQuarterDay) {
      const hour = Math.floor(minutes / 60);
      label = `${String(hour).padStart(2, '0')}h`;
      labelPos = polarToCartesian(cx, cy, outerRadius - 6, angle);
    }

    ticks.push({
      index: i,
      minutes,
      angle,
      isHour,
      isQuarterDay,
      x1: pInner.x,
      y1: pInner.y,
      x2: pOuter.x,
      y2: pOuter.y,
      label,
      labelPos,
    });
  }
  return ticks;
}

/**
 * Convert minutes from midnight (0..1439) to polar angle (-90° = 00:00).
 */
export function minutesToAngle(minutes: number): number {
  const wrapped = ((minutes % 1440) + 1440) % 1440;
  return -90 + (wrapped / 1440) * 360;
}

export function formatMinutes(minutes: number): string {
  const wrapped = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`;
}

/**
 * Compute pointer angle around a DOM rect center (degrees).
 */
export function pointerAngleDeg(clientX: number, clientY: number, rect: DOMRect): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
}

export { RADIAL_DEFAULTS };
