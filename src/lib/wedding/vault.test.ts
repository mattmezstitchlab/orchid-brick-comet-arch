import assert from "node:assert/strict";
import test from "node:test";
import { officialDay } from "./dial.ts";
import { openFile, openVault, sealFile, sealVault } from "./privacy.ts";
import { demonstration } from "./seed.ts";

test("local vault is not an encrypted export", async () => {
  const pass = "phrase-secrete-locale";
  const vault = await sealVault({ ok: true }, pass);
  const file = await sealFile({ ok: true }, pass);
  assert.equal(vault.kind, "vault");
  assert.equal(file.kind, "file");
  assert.equal(vault.cipher, "AES-256-GCM");
  const opened = await openVault(vault, pass);
  assert.deepEqual(opened.value, { ok: true });
  await assert.rejects(() => openVault(file, pass));
  await assert.rejects(() => openFile(vault, pass));
});

test("jour j keeps 144 graduations", () => {
  const svg = officialDay(demonstration, "ceremonie", "tick");
  assert.equal(svg.match(/data-graduation=/g)?.length, 144);
  assert.match(svg, /#61e9c8/);
});
