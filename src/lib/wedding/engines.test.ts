import assert from "node:assert/strict";
import test from "node:test";
import { colorById, colorFamilies, colorFromOklch, colorRegistry, contrast } from "./chromatic.ts";
import { gridFamilies, gridMarkup } from "./grid.ts";
import { concept, names } from "./radial-official.ts";

test("the frozen registry holds 1 024 unique colours", () => {
  assert.equal(colorRegistry.length, 1024);
  assert.equal(new Set(colorRegistry.map((c) => c.hex)).size, 1024);
  assert.equal(new Set(colorRegistry.map((c) => c.id)).size, 1024);
  assert.deepEqual(colorRegistry.slice(0, 4).map((c) => c.hex), ["#61E9C8", "#50BFFF", "#B5A2FF", "#F68BC9"]);
  assert.ok(colorFamilies.length >= 7);
  for (const item of colorRegistry) {
    if (item.coords) assert.equal(colorFromOklch(...item.coords), item.hex, item.id);
  }
  const known = colorById("AIME-0001");
  assert.equal(known?.name, "Architecture");
  assert.ok(contrast("#111016", "#fafaf8") >= 4.5);
});

test("sixteen grid families draw", () => {
  assert.equal(gridFamilies.length, 16);
  for (const [kind] of gridFamilies) {
    const svg = gridMarkup({ kind, step: 24, subdivision: 2, columns: 12, angle: 0, snap: true });
    assert.ok(svg.includes("<g"), kind);
  }
});

test("twenty-four official radials render", () => {
  assert.equal(names.length, 24);
  for (let i = 0; i < 24; i++) {
    const svg = concept(i);
    assert.ok(svg.startsWith("<svg"), names[i]);
    assert.ok(svg.includes("</svg>"));
  }
});
