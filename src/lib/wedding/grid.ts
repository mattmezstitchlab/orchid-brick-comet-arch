/** Sixteen official families. Names from Universal src/lib/grid-system.ts. Geometry from Wedding design-system.mjs. */
export const gridFamilies: [string, string, string][] = [
  ["orthogonal", "Orthogonale", "Plans et alignements architecturaux"],
  ["dots", "Points", "Ancrages typographiques et dessin"],
  ["magnetic", "Magnétique", "Accrochage logiciel de repères"],
  ["radial", "Radiale", "Répartition angulaire et cadrans"],
  ["concentric", "Concentrique", "Orbites, distances et niveaux"],
  ["polar", "Polaire", "Coordonnées rayon et angle"],
  ["isometric", "Isométrique", "Volumes et schémas techniques"],
  ["proportional", "Proportionnelle", "Découpage selon un rapport choisi"],
  ["modular", "Modulaire", "Assemblage de composants"],
  ["editorial", "Éditoriale", "Colonnes, publication et mise en page"],
  ["textile", "Textile", "Trame et chaîne, étude de motif"],
  ["embroidery", "Broderie", "Points comptés et chemin de fil"],
  ["data", "Données", "Cellules et repères de tableau"],
  ["composition", "Composition", "Alignement d’éléments hétérogènes"],
  ["spiral", "Spirale", "Parcours croissant, non métrique"],
  ["time", "Temporelle", "Séquence et rythme"],
];

/** Geometry excerpt from AIME Wedding js/lib/design-system.mjs (public reference, 2026-12-24). */
type Settings = {
  kind: string;
  step: number;
  subdivision: number;
  columns: number;
  angle: number;
  snap: boolean;
};
export const rotate = (x: number, y: number, degrees: number) => {
  const a = degrees * Math.PI / 180;
  return {
    x: x * Math.cos(a) - y * Math.sin(a),
    y: x * Math.sin(a) + y * Math.cos(a)
  };
};
export function snapPoint(x: number, y: number, s: Settings) {
  const p = rotate(x - 300, y - 160, -s.angle),
    step = s.step / s.subdivision;
  if (s.snap) {
    if (['radial', 'polar', 'concentric'].includes(s.kind)) {
      const r = Math.round(Math.hypot(p.x, p.y) / step) * step;
      let a = Math.atan2(p.y, p.x);
      if (s.kind !== 'concentric') a = Math.round(a / (2 * Math.PI / s.columns)) * 2 * Math.PI / s.columns;
      p.x = r * Math.cos(a);
      p.y = r * Math.sin(a);
    } else if (s.kind === 'isometric') {
      const v = Math.round(p.y / (step * Math.sqrt(3) / 2)),
        u = Math.round(p.x / step - v / 2);
      p.x = (u + v / 2) * step;
      p.y = v * step * Math.sqrt(3) / 2;
    } else {
      p.x = Math.round(p.x / step) * step;
      p.y = Math.round(p.y / step) * step;
    }
  }
  const q = rotate(p.x, p.y, s.angle);
  return {
    x: Math.max(12, Math.min(588, q.x + 300)),
    y: Math.max(12, Math.min(308, q.y + 160))
  };
}
export function gridMarkup(s: Settings) {
  const step = s.step / s.subdivision;
  let out = '';
  const line = (x: number, y: number, X: number, Y: number) => `<path d="M${x} ${y}L${X} ${Y}"/>`;
  if (['radial', 'concentric', 'polar'].includes(s.kind)) {
    for (let r = step; r <= 300; r += step) out += `<circle cx="300" cy="160" r="${r}"/>`;
    if (s.kind !== 'concentric') for (let i = 0; i < s.columns; i++) {
      const a = i * 2 * Math.PI / s.columns;
      out += line(300, 160, 300 + 400 * Math.cos(a), 160 + 400 * Math.sin(a));
    }
  } else if (s.kind === 'spiral') {
    const p = Array.from({
      length: 200
    }, (_, i) => {
      const a = i * .12,
        r = i * .72;
      return `${300 + r * Math.cos(a)},${160 + r * Math.sin(a)}`;
    });
    out += `<polyline points="${p.join(' ')}"/>`;
  } else if (s.kind === 'isometric') {
    for (let x = -600; x <= 900; x += step) out += line(x, 0, x + 320 / Math.sqrt(3), 320) + line(x, 0, x - 320 / Math.sqrt(3), 320);
    for (let y = 0; y <= 320; y += step * Math.sqrt(3) / 2) out += line(0, y, 600, y);
  } else if (['editorial', 'composition', 'modular', 'proportional', 'data'].includes(s.kind)) {
    const w = 600 / s.columns;
    for (let i = 0; i <= s.columns; i++) out += line(i * w, 0, i * w, 320);
    const row = s.kind === 'proportional' ? 600 / s.columns : step * 2;
    for (let y = 0; y <= 320; y += row) out += line(0, y, 600, y);
  } else {
    const startX = 300 - Math.ceil(300 / step) * step,
      startY = 160 - Math.ceil(160 / step) * step;
    if (['dots', 'magnetic'].includes(s.kind)) {
      for (let x = startX; x <= 600; x += step) for (let y = startY; y <= 320; y += step) out += `<circle cx="${x}" cy="${y}" r="1.5" fill="currentColor" stroke="none"/>`;
    } else {
      for (let x = startX; x <= 600; x += step) out += line(x, 0, x, 320);
      for (let y = startY; y <= 320; y += step) out += line(0, y, 600, y);
    }
  }
  return `<g transform="rotate(${s.angle} 300 160)" fill="none" stroke="currentColor" stroke-width="1" opacity=".5">${out}</g>`;
}
