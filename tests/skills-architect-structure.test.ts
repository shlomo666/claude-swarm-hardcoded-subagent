import { existsSync, statSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const SKILLS_DIR = join(ROOT_DIR, "skills");
const ARCHITECT_DIR = join(SKILLS_DIR, "architect");
const ARCHITECT_SRC_DIR = join(ARCHITECT_DIR, "src");
const SKILL_DIR = join(ARCHITECT_DIR, "skill");
const REFERENCES_DIR = join(SKILL_DIR, "references");
const ASSETS_DIR = join(SKILL_DIR, "assets");

test("skills/ directory exists", () => {
  assert.ok(existsSync(SKILLS_DIR), "skills/ directory should exist at repo root");
});

test("skills/ is a directory", () => {
  const stats = statSync(SKILLS_DIR);
  assert.ok(stats.isDirectory(), "skills/ should be a directory");
});

test("skills/architect/ directory exists", () => {
  assert.ok(existsSync(ARCHITECT_DIR), "skills/architect/ directory should exist");
});

test("skills/architect/ is a directory", () => {
  const stats = statSync(ARCHITECT_DIR);
  assert.ok(stats.isDirectory(), "skills/architect/ should be a directory");
});

test("skills/architect/src/ directory exists", () => {
  assert.ok(existsSync(ARCHITECT_SRC_DIR), "skills/architect/src/ directory should exist");
});

test("skills/architect/src/ is a directory", () => {
  const stats = statSync(ARCHITECT_SRC_DIR);
  assert.ok(stats.isDirectory(), "skills/architect/src/ should be a directory");
});

test("skills/architect/src/cli.ts exists as CLI entry point", () => {
  const cliPath = join(ARCHITECT_SRC_DIR, "cli.ts");
  assert.ok(existsSync(cliPath), "skills/architect/src/cli.ts should exist as CLI entry point");
});

test("skills/architect/skill/ directory exists", () => {
  assert.ok(existsSync(SKILL_DIR), "skills/architect/skill/ directory should exist");
});

test("skills/architect/skill/ is a directory", () => {
  const stats = statSync(SKILL_DIR);
  assert.ok(stats.isDirectory(), "skills/architect/skill/ should be a directory");
});

test("skills/architect/skill/SKILL.md exists", () => {
  const skillMdPath = join(SKILL_DIR, "SKILL.md");
  assert.ok(existsSync(skillMdPath), "skills/architect/skill/SKILL.md should exist");
});

test("skills/architect/skill/references/ directory exists", () => {
  assert.ok(existsSync(REFERENCES_DIR), "skills/architect/skill/references/ directory should exist");
});

test("skills/architect/skill/references/ is a directory", () => {
  const stats = statSync(REFERENCES_DIR);
  assert.ok(stats.isDirectory(), "skills/architect/skill/references/ should be a directory");
});

test("skills/architect/skill/references/QUICKSTART.md exists", () => {
  const quickstartPath = join(REFERENCES_DIR, "QUICKSTART.md");
  assert.ok(existsSync(quickstartPath), "skills/architect/skill/references/QUICKSTART.md should exist");
});

test("skills/architect/skill/references/PATTERNS.md exists", () => {
  const patternsPath = join(REFERENCES_DIR, "PATTERNS.md");
  assert.ok(existsSync(patternsPath), "skills/architect/skill/references/PATTERNS.md should exist");
});

test("skills/architect/skill/assets/ directory exists", () => {
  assert.ok(existsSync(ASSETS_DIR), "skills/architect/skill/assets/ directory should exist");
});

test("skills/architect/skill/assets/ is a directory", () => {
  const stats = statSync(ASSETS_DIR);
  assert.ok(stats.isDirectory(), "skills/architect/skill/assets/ should be a directory");
});

test("skills/architect/skill/assets/workflow-template.ts exists", () => {
  const templatePath = join(ASSETS_DIR, "workflow-template.ts");
  assert.ok(existsSync(templatePath), "skills/architect/skill/assets/workflow-template.ts should exist as canonical template");
});
