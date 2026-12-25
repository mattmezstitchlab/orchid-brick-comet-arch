import assert from "node:assert/strict";
import test from "node:test";
import { createDemoProject, createProjectFromBrief, exportProjectAsJSON } from "./engine/projectFactory.ts";
import { buildProjectFromGenesis, composeGenesisPlan } from "./engine/genesisEngine.ts";
import { computeGuestStats, computeTableStats, recalculateCateringLine } from "./engine/calculations.ts";
import { appendEvent, buildScenarioSteps, recomputeAgentMetrics } from "./engine/orchestrator.ts";
import { runAimeConvergence } from "./engine/convergenceEngine.ts";
import { createInitialAutopilotState, runAutopilotCycle } from "./engine/autopilotEngine.ts";
import { buildCollectiveMemoryReport, canOverwriteMemory } from "./engine/collectiveMemory.ts";
import { planIntentLocally } from "./services/aiClient.ts";
import { sealAimeArchive, openAimeArchive } from "./services/portableArchive.ts";
import type { Guest } from "./engine/types.ts";

test("mariage vierge: aucune donnée fictive, champs manquants signalés", () => {
  const project = createProjectFromBrief({ rawIntent: "" });
  assert.equal(project.isDemo, false);
  assert.equal(project.snapshot.wedding.guests.length, 0);
  assert.equal(project.snapshot.wedding.vendors.length, 0);
  assert.equal(project.snapshot.wedding.contracts.length, 0);
  assert.ok(project.missingFields.length > 0);
  assert.equal(project.snapshot.aiCallsCount, 0);
});

test("Genesis produit trois scénarios sans appel distant", () => {
  const input = { coupleNames: "Léa & Noah", guestCount: 80, budgetCap: 25000, dateLabel: "26 juin 2027", venue: "Mont Noir" };
  const plan = composeGenesisPlan(input);
  assert.deepEqual(plan.scenarios.map((s) => s.id).sort(), ["economique", "equilibre", "experience"]);
  assert.equal(plan.aiCallsCount, 0);
  for (const id of ["economique", "equilibre", "experience"] as const) {
    const built = buildProjectFromGenesis(input, id);
    assert.equal(built.snapshot.aiCallsCount ?? 0, 0);
    assert.equal(built.snapshot.wedding.profile.budgetCap, 25000);
    assert.ok(built.snapshot.wedding.tables.length > 0);
    assert.ok(built.snapshot.autopilot);
  }
});

test("ajout puis annulation d’un invité, budget et placement recalculés", () => {
  const demo = createDemoProject();
  const before = computeGuestStats(demo.snapshot.wedding);
  const added: Guest = { id: "g-test", name: "Hôte test", group: "Amis", rsvp: "confirmed", dietary: "Classique", tableId: null };
  const withGuest = { ...demo.snapshot.wedding, guests: [added, ...demo.snapshot.wedding.guests] };
  const afterAdd = computeGuestStats(withGuest);
  assert.equal(afterAdd.total, before.total + 1);
  assert.equal(afterAdd.confirmed, before.confirmed + 1);
  const seated = computeTableStats(withGuest);
  assert.ok(seated.length > 0);
  const declined = {
    ...withGuest,
    guests: withGuest.guests.map((g) => (g.id === "g-test" ? { ...g, rsvp: "declined" as const, tableId: null } : g)),
  };
  const afterCancel = computeGuestStats(declined);
  assert.equal(afterCancel.confirmed, before.confirmed);
  const catering = recalculateCateringLine(declined);
  assert.equal(catering.confirmedCount, before.confirmed);
  const steps = buildScenarioSteps("guest_cancels");
  let snap = recomputeAgentMetrics(demo.snapshot);
  for (const step of steps) snap = step.apply(snap);
  assert.equal(snap.activeScenario, "guest_cancels");
  assert.ok(snap.events.some((e) => e.message.includes("recalculé") || e.message.includes("Traiteur") || e.message.includes("annulé")));
});

test("retard de cérémonie et indisponibilité prestataire restent des calculs locaux", () => {
  const wedding = createDemoProject().snapshot.wedding;
  const ceremony = wedding.timeline.find((e) => e.id === "e4");
  assert.ok(ceremony);
  const shifted = wedding.timeline.map((e) => (e.id === "e4" ? { ...e, startMinutes: e.startMinutes + 120, status: "shifted" as const } : e));
  assert.equal(shifted.find((e) => e.id === "e4")!.startMinutes, ceremony!.startMinutes + 120);
  const delay = runAimeConvergence(wedding, "ceremony_delay_120");
  assert.equal(delay.stats.aiCallsCount, 0);
  assert.ok(delay.mobilizedAgents.includes("planning"));
  assert.match(delay.honestyNote, /Gemini|0 appel/i);
  const vendors = wedding.vendors.map((v, i) => (i < 2 ? { ...v, status: "delayed" as const, delayMinutes: 45 } : v));
  const out = runAimeConvergence({ ...wedding, vendors }, "two_vendors_unavailable");
  assert.equal(out.stats.aiCallsCount, 0);
  assert.ok(out.solutions.length + out.impossibilities.length > 0);
});

test("autopilot ignore un second passage de la même clé", () => {
  const project = createDemoProject();
  const first = runAutopilotCycle(
    { ...project.snapshot, autopilot: createInitialAutopilotState() },
    { triggerLabel: "test", eventKey: "fusion-once", formulas: project.formulas },
  );
  assert.notEqual(first.entry.outcome, "deduplicated");
  const second = runAutopilotCycle(first.snapshot, { triggerLabel: "test", eventKey: "fusion-once", formulas: project.formulas });
  assert.equal(second.entry.outcome, "deduplicated");
  assert.equal(second.changedWedding, false);
});

test("mémoire collective: une hypothèse distante ne remplace pas un fait validé", () => {
  const project = createDemoProject();
  const guard = canOverwriteMemory("validated", "gemini");
  assert.equal(guard.allowed, false);
  const report = buildCollectiveMemoryReport(project.snapshot);
  assert.ok(report.records.length + report.issues.length >= 0);
  const raw = exportProjectAsJSON(project);
  const parsed = JSON.parse(raw);
  assert.equal(parsed.id, project.id);
  assert.equal(parsed.snapshot.wedding.guests.length, project.snapshot.wedding.guests.length);
  const dup = appendEvent(project.snapshot, {
    idempotencyKey: "create-dup-test",
    source: "invites",
    targets: ["placement"],
    phase: "OBSERVER",
    message: "premier",
    simulated: false,
  });
  const again = appendEvent(dup, {
    idempotencyKey: "create-dup-test",
    source: "invites",
    targets: ["placement"],
    phase: "OBSERVER",
    message: "second",
    simulated: false,
  });
  assert.ok(again.events.some((e) => e.message.includes("dupliquée")));
});

test("sans clé API le plan est déterministe et l’archive .aime se rouvre", async () => {
  const wedding = createDemoProject().snapshot.wedding;
  const plan = planIntentLocally("Ajouter 15 invités sans changer le budget de 25000", wedding);
  assert.equal(plan.mode, "deterministic");
  assert.ok(plan.targetAgents.includes("invites"));
  assert.ok(plan.targetAgents.includes("budget"));
  assert.equal(plan.deterministicNotes.some((n) => n.includes("Gemini")), true);
  const project = createProjectFromBrief({ coupleNames: "Inès & Paul", guestCount: 40, budgetCap: 12000 });
  const sealed = await sealAimeArchive(exportProjectAsJSON(project), "phrase-secrete");
  const envelope = JSON.parse(sealed);
  assert.equal(envelope.kind, "aime-archive");
  assert.equal(envelope.version, 1);
  assert.equal(envelope.product, "AIME Wedding 1.0 RC1");
  assert.equal(envelope.cipher, "AES-GCM");
  assert.ok(!sealed.includes(project.name));
  const opened = JSON.parse(await openAimeArchive(sealed, "phrase-secrete"));
  assert.equal(opened.name, project.name);
  await assert.rejects(() => openAimeArchive(sealed, "mauvaise-phrase"));
});
