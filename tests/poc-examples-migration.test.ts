/**
 * Tests for Task 5.3: Optional: migrate/curate POC examples
 *
 * Decision: No migration needed - poc/ directory does not exist in this repository.
 * This test file documents and validates this decision.
 */

import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test, describe } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");

describe("Task 5.3: POC Examples Migration", () => {
  describe("POC directory verification", () => {
    test("poc/ directory should not exist", () => {
      const pocDir = join(ROOT_DIR, "poc");
      assert.strictEqual(existsSync(pocDir), false, "poc/ directory should not exist");
    });

    test("poc/examples/ directory should not exist", () => {
      const pocExamplesDir = join(ROOT_DIR, "poc", "examples");
      assert.strictEqual(existsSync(pocExamplesDir), false, "poc/examples/ should not exist");
    });
  });

  describe("examples/ directory has required content", () => {
    test("examples/ directory should exist", () => {
      const examplesDir = join(ROOT_DIR, "examples");
      assert.ok(existsSync(examplesDir), "examples/ should exist");
    });

    test("examples/README.md should exist", () => {
      const readmePath = join(ROOT_DIR, "examples", "README.md");
      assert.ok(existsSync(readmePath), "examples/README.md should exist");
    });

    test("examples/01-hello.ts should exist", () => {
      const helloPath = join(ROOT_DIR, "examples", "01-hello.ts");
      assert.ok(existsSync(helloPath), "examples/01-hello.ts should exist");
    });

    test("examples/02-define-planner.ts should exist", () => {
      const definePath = join(ROOT_DIR, "examples", "02-define-planner.ts");
      assert.ok(existsSync(definePath), "examples/02-define-planner.ts should exist");
    });

    test("examples/03-resume-planner.ts should exist", () => {
      const resumePath = join(ROOT_DIR, "examples", "03-resume-planner.ts");
      assert.ok(existsSync(resumePath), "examples/03-resume-planner.ts should exist");
    });

    test("examples/ should contain expected files", () => {
      const examplesDir = join(ROOT_DIR, "examples");
      const files = readdirSync(examplesDir);
      const expectedFiles = [
        "README.md",
        "01-hello.ts",
        "02-define-planner.ts",
        "03-resume-planner.ts",
      ];
      for (const expected of expectedFiles) {
        assert.ok(files.includes(expected), `examples/ should contain ${expected}`);
      }
    });
  });

  describe("decision documentation", () => {
    test("examples/README.md should document SDK usage", () => {
      const readmePath = join(ROOT_DIR, "examples", "README.md");
      const content = readFileSync(readmePath, "utf-8");
      assert.ok(content.includes("@shlomo/architect"), "README should reference SDK package");
    });

    test("examples/README.md should document how to run examples", () => {
      const readmePath = join(ROOT_DIR, "examples", "README.md");
      const content = readFileSync(readmePath, "utf-8");
      assert.ok(content.includes("npx tsx"), "README should document npx tsx usage");
    });
  });
});
