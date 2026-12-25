/**
 * Audited, local extract of the public AIME Wedding radial.mjs, 2026-12-24.
 * Source: https://aime-wedding-preview.omnibar.workers.dev/aime/wedding/js/lib/radial.mjs
 * The original 320-unit drawing, 144 ticks, 24 labels, mark radii, orbit spacing
 * and gradient are preserved. The adapter adds descriptive labels and React events.
 */
import { minute, ordered, type Memory } from './model.ts';
import { radialTokens as T } from './radial-tokens.ts';
const polar = (r: number, a: number) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
const safe = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]!);
export function officialDay(m: Memory, selected: string, uid: string) {
  const grad = 'aime-radial-' + uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const events = ordered(m),
    active = events.find(e => e.id === selected) || events[0];
  const ends: number[] = [],
    lanes: Record<string, number> = Object.create(null);
  for (const e of events) {
    const start = minute(e.time);
    let lane = ends.findIndex(end => end <= start);
    if (lane < 0) lane = ends.length;
    ends[lane] = start + e.duration;
    lanes[e.id] = lane;
  }
  const count = Math.max(1, ends.length),
    gap = Math.min(10, 40 / Math.max(1, count - 1));
  let body = '';
  for (let i = 0; i < 144; i++) {
    const a = i * 2 * Math.PI / 144,
      major = i % 6 === 0;
    const [x, y] = polar(major ? 78 : 84, a),
      [u, v] = polar(92, a);
    body += `<path data-graduation="${i}" d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-linecap="round" stroke-width="${major ? T.tickMajor : T.tick}" opacity="${major ? .9 : .42}"/>`;
  }
  for (let i = 0; i < 24; i++) {
    const [x, y] = polar(70, i * Math.PI / 12);
    body += `<text x="${x}" y="${y + 2.4}" text-anchor="middle" font-size="6.5" fill="currentColor" opacity=".9">${String(i).padStart(2, '0')}</text>`;
  }
  for (let i = 0; i < count; i++) body += `<circle cx="100" cy="100" r="${64 - i * gap}" fill="none" stroke="currentColor" stroke-width="2" opacity=".24"/>`;
  for (const e of events) {
    const radius = 64 - lanes[e.id] * gap;
    const [x, y] = polar(radius, minute(e.time) / 720 * Math.PI),
      duration = Math.min(24, Number(e.duration) / 60),
      chosen = e.id === active?.id;
    body += `<g data-radial-item="${safe(e.id)}" class="dial-node" role="button" tabindex="0" aria-label="${safe(e.time + ' · ' + e.title + ' · ' + e.lane)}" aria-pressed="${chosen}"><title>${safe(e.time + ' · ' + e.title)}</title><circle cx="100" cy="100" r="${radius}" pathLength="24" fill="none" stroke="url(#${grad})" stroke-width="${chosen ? T.momentOn : T.moment}" stroke-linecap="round" stroke-dasharray="${duration} ${24 - duration}" stroke-dashoffset="${-minute(e.time) / 60}" transform="rotate(-90 100 100)"/><circle cx="${x}" cy="${y}" r="${chosen ? 7 : 5.5}" fill="url(#${grad})"/><circle cx="${x}" cy="${y}" r="12" fill="transparent"/></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="group" aria-label="Cadran Jour J officiel : 24 heures, 144 graduations. Entrée sélectionne un moment ; les flèches proposent un déplacement de dix minutes."><defs><linearGradient id="${grad}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#61e9c8"/><stop offset=".28" stop-color="#50bfff"/><stop offset=".52" stop-color="#8b72ff"/><stop offset=".76" stop-color="#f16cb9"/><stop offset="1" stop-color="#ffbf57"/></linearGradient></defs>${body}<text x="100" y="86" class="radial-label" text-anchor="middle">JOUR J</text><text x="100" y="108" class="dial-time" text-anchor="middle">${safe(active?.time || '—')}</text><text x="100" y="122" class="dial-caption" text-anchor="middle">${safe(active?.title.slice(0, 22) || 'À composer')}</text></svg>`;
}
