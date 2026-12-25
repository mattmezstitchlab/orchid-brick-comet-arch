// @ts-nocheck
/* Wedding radial instruments. Geometry and data bindings are this edition.
 * Weights follow Radial Design System V3 on a 200-unit face.
 * Official nacre only. No invented progress: shares and ratios come from real counts.
 */
import { radialTokens as T } from "./radial-tokens.ts";

export const polar = (r, a) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
const track = (r, w = T.ring, opacity = 0.16) =>
  `<circle cx="100" cy="100" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${opacity}"/>`;
const face = (r = 34) => `<circle cx="100" cy="100" r="${r}" fill="currentColor" opacity=".06"/>`;
const text = (s, y = 106, size = T.value) =>
  `<text x="100" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}" font-weight="600">${s}</text>`;
const arc = (r, start, len, color = "@G", w = T.ring, total = 100) =>
  `<circle cx="100" cy="100" r="${r}" pathLength="${total}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len} ${total - len}" stroke-dashoffset="${-start}" transform="rotate(-90 100 100)"/>`;
const solid = (r, a, fill, size) => {
  const [x, y] = polar(r, a);
  return `<circle cx="${x}" cy="${y}" r="${size}" fill="${fill}"/>`;
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => c === "&" ? "&amp;" : c === "<" ? "<" : c === ">" ? ">" : c === String.fromCharCode(34) ? "&quot;" : "&#39;");
const item = (row, shape, selected = "") =>
  `<g data-record="${esc(row.id)}" role="button" tabindex="0" aria-label="${esc(row.title)}" aria-pressed="${row.id === selected}"><title>${esc(row.title)}</title>${shape}</g>`;
const colors = ["#61E9C8", "#50BFFF", "#B5A2FF", "#F68BC9", "#8b72ff", "#ffbf57", "#e2a2ca"];

function ticks(r, n, inner = 5, w = T.tick) {
  let b = "";
  for (let j = 0; j < n; j++) {
    const a = (j * 2 * Math.PI) / n;
    const [x, y] = polar(r, a);
    const [u, v] = polar(r + inner, a);
    b += `<path d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-linecap="round" stroke-width="${j % 6 === 0 ? T.tickMajor : w}" opacity="${j % 6 === 0 ? 0.85 : 0.45}"/>`;
  }
  return b;
}

export function instrumentDrawing(kind, m, c, tables, selected, id, euro) {
  let b = "";
  let name = "";
  const n = Math.max;
  if (kind === "compte-a-rebours") {
    name = c.days > 0 ? "J − " + c.days : c.days < 0 ? "J + " + Math.abs(c.days) : "Jour J";
    b = ticks(86, 36, 7, T.tick) + track(72, T.ring, 0.18) + arc(72, 0, Math.min(100, 100 / (Math.abs(c.days) + 1)), "@G", T.ring) + face() + text(esc(name), 108, name.length > 7 ? 26 : 36) + text(c.days >= 0 ? "JOUR J" : "PASSÉ", 124, 9);
  }
  if (kind === "budget") {
    name = euro(c.cost);
    b = track(68, T.ring, 0.16);
    let offset = 0;
    m.vendors.forEach((s, i) => {
      const part = c.cost > 0 ? Math.max(0, Number(s.amount) / c.cost * 100) : 0;
      if (part > 0.2) b += item(s, arc(68, offset, part, colors[i % colors.length], T.ring), selected);
      offset += part;
    });
    b += face() + text(esc(name), 108, name.length > 10 ? 22 : 30);
  }
  if (kind === "cagnotte" || kind === "organisation") {
    const task = kind === "organisation";
    const total = task ? m.tasks.length : m.profile.fund_goal;
    const done = task ? c.done : c.pledged;
    const ratio = total > 0 ? Math.min(1, done / total) : 0;
    name = task ? c.done + "/" + m.tasks.length : euro(c.pledged);
    b = track(68, T.ring, 0.16) + (ratio > 0 ? arc(68, 0, ratio * 100, "@G", T.ring) : "") + face() + text(esc(name), 106, 28) + text(task ? "ACCOMPLI" : "PROMESSES", 122, 9);
    const rows = task ? m.tasks : m.pledges;
    rows.forEach((r, i) => { b += item(r, arc(68, (i / rows.length) * 100, 100 / rows.length, "transparent", T.ring + 6), selected); });
  }
  if (kind === "invites") {
    name = String(c.guests);
    const rows = m.guests.slice(0, 13);
    b = face(36);
    rows.forEach((r, i) => {
      const a = (i * 2 * Math.PI) / n(1, rows.length);
      const [x, y] = polar(70, a);
      const size = Math.min(9, 5 + Math.log2(n(1, r.count || 1)));
      b += `<path d="M100 100L${x} ${y}" stroke="currentColor" stroke-width="${T.link}" stroke-linecap="round" opacity=".28"/>`;
      b += item(r, solid(70, a, r.id === selected ? "@G" : "currentColor", size) + `<circle cx="${x}" cy="${y}" r="${size + 3}" fill="transparent"/>`, selected);
    });
    b += `<circle cx="100" cy="100" r="28" fill="@G" opacity=".16"/><circle cx="100" cy="100" r="28" fill="none" stroke="@G" stroke-width="3"/>` + text(name, 108, name.length > 4 ? 22 : 34);
  }
  if (kind === "confirmations") {
    name = c.confirmed + "/" + c.guests;
    b = track(70, T.secondary, 0.2);
    let offset = 0;
    for (const [count, color] of [[c.confirmed, colors[0]], [c.pending, colors[2]], [c.declined, colors[3]]]) {
      const part = (count / n(1, c.guests)) * 100;
      if (part > 0) b += arc(70, offset, part, color, T.secondary);
      offset += part;
    }
    let i = 0;
    for (const row of m.guests) {
      for (let j = 0; j < row.count && i < 24; j++, i++) {
        const a = (i * 2 * Math.PI) / n(1, Math.min(c.guests, 24));
        const yes = j < row.confirmed;
        b += item(row, solid(52, a, yes ? "@G" : "currentColor", yes ? 5.5 : 3.5), selected);
      }
      if (i >= 24) break;
    }
    b += face() + text(name, 106, name.length > 7 ? 22 : 30) + text("RÉPONSES", 122, 9);
  }
  if (kind === "prestataires") {
    name = String(m.vendors.length);
    b = face(32);
    m.vendors.slice(0, 10).forEach((r, i) => {
      const linked = m.moments.some((e) => e.vendor_id === r.id);
      const a = (i * 2 * Math.PI) / n(1, m.vendors.length);
      const [x, y] = polar(68, a);
      const size = linked ? 9 : 7;
      b += `<path d="M100 100L${x} ${y}" stroke="currentColor" stroke-width="${T.link}" stroke-linecap="round" opacity=".4"/>`;
      b += item(r, `<circle cx="${x}" cy="${y}" r="${size}" fill="${linked || r.id === selected ? "@G" : "currentColor"}"/><circle cx="${x}" cy="${y}" r="${size + 4}" fill="transparent"/>`, selected);
    });
    b += `<circle cx="100" cy="100" r="26" fill="@G" opacity=".18"/><circle cx="100" cy="100" r="26" fill="none" stroke="@G" stroke-width="3"/>` + text(name, 108, 32);
  }
  if (kind === "musique") {
    name = String(m.tracks.length);
    b = ticks(86, 48, 6, T.tick) + track(62, T.secondary, 0.22);
    m.tracks.slice(0, 12).forEach((r, i) => {
      const a = (i * 2 * Math.PI) / n(1, Math.min(m.tracks.length, 12));
      b += item(r, solid(62, a, r.id === selected ? "@G" : "currentColor", 6.5), selected);
    });
    b += face() + text(name, 108, 34) + text("MUSIQUE", 124, 9);
  }
  if (kind === "placement") {
    name = c.confirmed + "/" + c.guests;
    b = face(30);
    tables.forEach((t, i) => {
      const a = (i * 2 * Math.PI) / n(1, tables.length);
      const [x, y] = polar(66, a);
      const id = String(t.number);
      const fill = Math.min(1, t.seats.length / n(1, m.profile.table_size));
      b += item(
        { id, title: "Table " + id },
        `<circle cx="${x}" cy="${y}" r="15" fill="@G" opacity="${0.12 + fill * 0.55}"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="@G" stroke-width="${id === selected ? 7 : 5}" stroke-linecap="round"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="600">${i + 1}</text>`,
        selected,
      );
    });
    b += text(name, 106, 26) + text("PLACÉS", 122, 9);
  }
  if (kind === "documents") {
    name = String(m.documents.length);
    b = face(30);
    m.documents.slice(0, 10).forEach((r, i) => {
      const a = -Math.PI / 2 + (i - 4) * 0.16;
      const [x, y] = polar(62, a);
      b += item(
        r,
        `<rect x="${x - 9}" y="${y - 14}" width="18" height="28" rx="3" fill="@G" opacity=".28" stroke="currentColor" stroke-width="2.5" transform="rotate(${(i - 4) * 8} ${x} ${y})"/>`,
        selected,
      );
    });
    b += `<circle cx="100" cy="100" r="26" fill="@G" opacity=".16"/>` + text(name, 108, 32);
  }
  if (kind === "souvenirs") {
    name = String(m.souvenirs.length);
    for (const [r, w] of [[24, 6], [40, 7], [56, 8], [72, 8], [88, 6]]) b += track(r, w, 0.28);
    m.souvenirs.slice(0, 40).forEach((r, i) => {
      const a = (i * 2 * Math.PI) / n(1, Math.min(m.souvenirs.length, 40));
      b += item(r, solid(24 + (i % 5) * 16, a, "@G", 4.2), selected);
    });
    b += `<circle cx="100" cy="100" r="10" fill="@G"/>` + text(name, 108, 30) + text("MÉMOIRE", 124, 9);
  }
  const gid = "aime-radial-" + String(id).replace(/[^a-zA-Z0-9_-]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="group" aria-label="${esc(kind)} · ${esc(name)}" style="color:inherit"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#61e9c8"/><stop offset=".28" stop-color="#50bfff"/><stop offset=".52" stop-color="#8b72ff"/><stop offset=".76" stop-color="#f16cb9"/><stop offset="1" stop-color="#ffbf57"/></linearGradient></defs>${b.replaceAll("@G", `url(#${gid})`).replace(/stroke="currentColor" stroke="([^"]+)"/g, 'stroke="$1"')}</svg>`;
}
