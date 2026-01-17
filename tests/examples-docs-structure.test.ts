import { existsSync, statSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const EXAMPLES_DIR = join(ROOT_DIR, "examples");
const DOCS_DIR = join(ROOT_DIR, "docs");

// examples/ directory tests
test("examples/ directory exists", () => {
  assert.ok(existsSync(EXAMPLES_DIR), "examples/ directory should exist at repo root");
});

test("examples/ is a directory", () => {
  const stats = statSync(EXAMPLES_DIR);
  assert.ok(stats.isDirectory(), "examples/ should be a directory");
});

test("examples/.gitkeep exists to track empty directory", () => {
  const gitkeepPath = join(EXAMPLES_DIR, ".gitkeep");
  assert.ok(existsSync(gitkeepPath), "examples/.gitkeep should exist to track the directory in git");
});

// docs/ directory tests
test("docs/ directory exists", () => {
  assert.ok(existsSync(DOCS_DIR), "docs/ directory should exist at repo root");
});

test("docs/ is a directory", () => {
  const stats = statSync(DOCS_DIR);
  assert.ok(stats.isDirectory(), "docs/ should be a directory");
});

test("docs/.gitkeep exists to track empty directory", () => {
  const gitkeepPath = join(DOCS_DIR, ".gitkeep");
  assert.ok(existsSync(gitkeepPath), "docs/.gitkeep should exist to track the directory in git");
});
