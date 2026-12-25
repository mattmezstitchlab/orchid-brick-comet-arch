/** Published colour rules from Wedding js/lib/design-system.mjs, plus the V10 OKLCH reducer and the frozen 1,024 registry. */
import registry from "./data/couleurs-1024.json" with { type: "json" };

function channel(v: number) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export function contrast(a: string, b: string) {
  const l = luminance(a),
    m = luminance(b);
  return Math.round(((Math.max(l, m) + 0.05) / (Math.min(l, m) + 0.05)) * 100) / 100;
}
export const bestText = (hex: string) => (contrast(hex, "#ffffff") >= contrast(hex, "#111016") ? "#ffffff" : "#111016");

/** Exact OKLCH → sRGB reduction from Universal lib/v10-color-engine.js. */
function rgb(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180),
    b = c * Math.sin((h * Math.PI) / 180),
    x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
}
export function colorFromOklch(l: number, c: number, h: number) {
  let v = rgb(l, c, h);
  if (v.some((x) => x < 0 || x > 1)) {
    let lo = 0,
      hi = c;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (rgb(l, m, h).every((x) => x >= 0 && x <= 1)) lo = m;
      else hi = m;
    }
    v = rgb(l, lo, h);
  }
  const hex =
    "#" +
    v
      .map((x) =>
        Math.round(255 * Math.max(0, Math.min(1, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase();
  return hex;
}

export type ColorRef = { id: string; name: string; family: string; hex: string; coords: [number, number, number] | null };
export const colorRegistry = registry.colors as ColorRef[];
export const colorFamilies = [...new Set(colorRegistry.map((c) => c.family))];

export function colorById(id: string) {
  return colorRegistry.find((c) => c.id === id);
}

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Search the frozen registry. Does not invent colours. */
export function searchColors(raw: string, limit = 8) {
  const q = fold(raw.trim());
  if (q.length < 2) return [];
  return colorRegistry.filter((c) => fold(`${c.name} ${c.family} ${c.id} ${c.hex}`).includes(q)).slice(0, limit);
}
