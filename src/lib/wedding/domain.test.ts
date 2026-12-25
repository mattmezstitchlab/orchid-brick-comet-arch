import assert from "node:assert/strict";
import test from "node:test";
import { buildComposition } from "./composition.ts";
import { impactOf } from "./convergence.ts";
import { counts, importCheck, tables } from "./model.ts";
import { projectView } from "./project.ts";
import { demonstration } from "./seed.ts";

test("each confirmed person has one seat and capacity holds", () => {
  const plan = tables(demonstration);
  const seats = plan.flatMap((t) => t.seats);
  assert.equal(seats.length, counts(demonstration).confirmed);
  assert.equal(new Set(seats).size, seats.length);
  assert.ok(plan.every((t) => t.seats.length <= demonstration.profile.table_size));
});

test("a date change does not move tasks", () => {
  const next = structuredClone(demonstration);
  next.profile.date = "2027-07-03";
  const plan = impactOf(demonstration, next);
  assert.equal(plan.changed, true);
  assert.ok(plan.targets.includes("Compte à rebours"));
  assert.ok(plan.notes.some((n) => n.includes("ne sont pas déplacés")));
  assert.deepEqual(next.tasks, demonstration.tasks);
});

test("public programme hides backstage and escapes names", () => {
  const copy = structuredClone(demonstration);
  copy.profile.first = "A & B <C>";
  const program = buildComposition(copy, "programme");
  const html = program.pages.join("\n");
  assert.ok(html.includes("Cérémonie"));
  assert.equal(html.includes("Préparatifs"), false);
  const escaped = "&" + "lt;C" + "&" + "gt;";
  assert.ok(html.includes(escaped));
});

test("guest projection has no budget", () => {
  const view = projectView(demonstration, "invite", "martin");
  assert.equal("memory" in view, false);
  assert.equal(JSON.stringify(view).includes("28000"), false);
  assert.equal(JSON.stringify(view).includes("Coulisses"), false);
  if ("guest" in view && view.guest) assert.equal(view.guest.confirmed, 6);
});

test("import rejects a broken date", () => {
  const bad = structuredClone(demonstration);
  bad.profile.date = "juin";
  assert.equal(importCheck(bad), false);
  assert.equal(importCheck(demonstration), true);
});
