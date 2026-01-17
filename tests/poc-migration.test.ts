import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const POC_DIR = join(ROOT_DIR, "poc");
const EXAMPLES_DIR = join(ROOT_DIR, "examples");

// Verify no poc/ directory exists (nothing to migrate)
test("poc/ directory does not exist", () => {
  assert.ok(!existsSync(POC_DIR), "poc/ directory should not exist - no POC assets to migrate");
});

// examples/README.md content tests
test("examples/README.md exists", () => {
  const readmePath = join(EXAMPLES_DIR, "README.md");
  assert.ok(existsSync(readmePath), "examples/README.md should exist");
});

test("examples/README.md contains prerequisites section", () => {
  const readmePath = join(EXAMPLES_DIR, "README.md");
  const content = readFileSync(readmePath, "utf-8");
  assert.ok(content.includes("## Prerequisites"), "README should have Prerequisites section");
  assert.ok(content.includes("Node.js"), "README should mention Node.js requirement");
  assert.ok(content.includes("pnpm"), "README should mention pnpm requirement");
});

test("examples/README.md contains running instructions", () => {
  const readmePath = join(EXAMPLES_DIR, "README.md");
  const content = readFileSync(readmePath, "utf-8");
  assert.ok(content.includes("## Running Examples"), "README should have Running Examples section");
  assert.ok(content.includes("pnpm install"), "README should include pnpm install command");
  assert.ok(content.includes("npx tsx"), "README should include npx tsx command");
});

test("examples/README.md lists planned examples", () => {
  const readmePath = join(EXAMPLES_DIR, "README.md");
  const content = readFileSync(readmePath, "utf-8");
  assert.ok(content.includes("## Available Examples"), "README should have Available Examples section");
  assert.ok(content.includes("01-hello.ts"), "README should mention 01-hello.ts example");
  assert.ok(content.includes("02-define-planner.ts"), "README should mention 02-define-planner.ts example");
  assert.ok(content.includes("03-resume-planner.ts"), "README should mention 03-resume-planner.ts example");
});

test("examples/README.md explains SDK usage", () => {
  const readmePath = join(EXAMPLES_DIR, "README.md");
  const content = readFileSync(readmePath, "utf-8");
  assert.ok(content.includes("@shlomo/architect"), "README should mention the SDK package");
  assert.ok(content.includes(".architect/"), "README should mention the state directory");
});

test("examples/README.md explains reset story", () => {
  const readmePath = join(EXAMPLES_DIR, "README.md");
  const content = readFileSync(readmePath, "utf-8");
  assert.ok(content.includes("reset"), "README should explain how to reset agent state");
});

test("examples/.gitkeep does not exist (replaced by README.md)", () => {
  const gitkeepPath = join(EXAMPLES_DIR, ".gitkeep");
  assert.ok(!existsSync(gitkeepPath), "examples/.gitkeep should not exist now that README.md exists");
});
