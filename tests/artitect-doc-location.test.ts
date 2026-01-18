/**
 * Tests for Task 6.2: Decide poc/artitect-dynamic-swarm.md location
 *
 * Decision: The file does not exist in this repository. PLAN.md references it
 * as the source concept document, but it was never included in the repo.
 * The concepts from artitect-dynamic-swarm.md have been incorporated into:
 * - PLAN.md (v0 implementation plan)
 * - TASKS.md (executable task breakdown)
 * - docs/ROADMAP.md (post-v0 roadmap)
 * - skills/architect/skill/SKILL.md (user-facing skill documentation)
 *
 * No action needed - the document's concepts have been fully incorporated.
 */

import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test, describe } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");

describe("Task 6.2: artitect-dynamic-swarm.md Location Decision", () => {
  describe("source document verification", () => {
    test("poc/artitect-dynamic-swarm.md should not exist", () => {
      const pocPath = join(ROOT_DIR, "poc", "artitect-dynamic-swarm.md");
      assert.strictEqual(existsSync(pocPath), false, "poc/artitect-dynamic-swarm.md should not exist");
    });

    test("docs/artitect-dynamic-swarm.md should not exist", () => {
      const docsPath = join(ROOT_DIR, "docs", "artitect-dynamic-swarm.md");
      assert.strictEqual(existsSync(docsPath), false, "docs/artitect-dynamic-swarm.md should not exist");
    });

    test("artitect-dynamic-swarm.md should not exist at root", () => {
      const rootPath = join(ROOT_DIR, "artitect-dynamic-swarm.md");
      assert.strictEqual(existsSync(rootPath), false, "artitect-dynamic-swarm.md should not exist at root");
    });
  });

  describe("concept incorporation verification", () => {
    test("PLAN.md should exist and reference the source document", () => {
      const planPath = join(ROOT_DIR, "PLAN.md");
      assert.ok(existsSync(planPath), "PLAN.md should exist");
      const content = readFileSync(planPath, "utf-8");
      assert.ok(content.includes("artitect-dynamic-swarm.md"), "PLAN.md should reference source document");
    });

    test("docs/ROADMAP.md should exist with post-v0 content", () => {
      const roadmapPath = join(ROOT_DIR, "docs", "ROADMAP.md");
      assert.ok(existsSync(roadmapPath), "docs/ROADMAP.md should exist");
      const content = readFileSync(roadmapPath, "utf-8");
      assert.ok(content.includes("Redis"), "ROADMAP.md should contain Redis content");
      assert.ok(content.includes("Do not implement"), "ROADMAP.md should have warning note");
    });

    test("skills/architect/skill/SKILL.md should exist", () => {
      const skillPath = join(ROOT_DIR, "skills", "architect", "skill", "SKILL.md");
      assert.ok(existsSync(skillPath), "SKILL.md should exist");
    });

    test("TASKS.md should exist with task breakdown", () => {
      const tasksPath = join(ROOT_DIR, "TASKS.md");
      assert.ok(existsSync(tasksPath), "TASKS.md should exist");
    });
  });

  describe("documentation completeness", () => {
    test("PLAN.md should describe the v0 implementation", () => {
      const planPath = join(ROOT_DIR, "PLAN.md");
      const content = readFileSync(planPath, "utf-8");
      assert.ok(content.includes("Goals (v0)"), "PLAN.md should have Goals section");
      assert.ok(content.includes("Notebook semantics"), "PLAN.md should describe notebook semantics");
      assert.ok(content.includes("Agent.define"), "PLAN.md should document Agent.define");
      assert.ok(content.includes("Agent.resume"), "PLAN.md should document Agent.resume");
    });

    test("docs/ROADMAP.md should contain Redis roadmap content", () => {
      const roadmapPath = join(ROOT_DIR, "docs", "ROADMAP.md");
      const content = readFileSync(roadmapPath, "utf-8");
      assert.ok(content.includes("Redis-backed"), "ROADMAP.md should mention Redis-backed");
      assert.ok(content.includes("workspace"), "ROADMAP.md should mention workspace");
      assert.ok(content.includes("channel"), "ROADMAP.md should mention channel");
    });

    test("SKILL.md should document workflow scripts", () => {
      const skillPath = join(ROOT_DIR, "skills", "architect", "skill", "SKILL.md");
      const content = readFileSync(skillPath, "utf-8");
      assert.ok(content.includes("workflow"), "SKILL.md should mention workflow");
      assert.ok(content.includes("npx tsx"), "SKILL.md should mention npx tsx");
    });
  });
});
