import assert from "node:assert/strict";
import test from "node:test";
import { humanName } from "./words.ts";

test("visible names stay human", () => {
  assert.equal(humanName("Planning"), "Calendrier");
  assert.equal(humanName("Placement"), "Plan de table");
  assert.equal(humanName("Communication"), "Messages");
  assert.equal(humanName("Invités"), "Invités");
});
