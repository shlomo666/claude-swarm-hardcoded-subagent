import { readFileSync, existsSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const GITIGNORE_PATH = join(ROOT_DIR, ".gitignore");

test(".gitignore exists", () => {
  assert.ok(existsSync(GITIGNORE_PATH), ".gitignore should exist at repo root");
});

test(".gitignore ignores node_modules/", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes("node_modules/"), ".gitignore should ignore node_modules/");
});

test(".gitignore ignores dist/", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes("dist/"), ".gitignore should ignore dist/");
});

test(".gitignore ignores *.tsbuildinfo", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes("*.tsbuildinfo"), ".gitignore should ignore *.tsbuildinfo");
});

test(".gitignore ignores v0 state dirs (.architect/)", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes(".architect/"), ".gitignore should ignore .architect/ state directory");
});

test(".gitignore ignores local skill install dirs (.claude/)", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes(".claude/"), ".gitignore should ignore .claude/ skill install directory");
});

test(".gitignore ignores .DS_Store", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes(".DS_Store"), ".gitignore should ignore .DS_Store (macOS)");
});

test(".gitignore ignores environment files", () => {
  const content = readFileSync(GITIGNORE_PATH, "utf-8");
  assert.ok(content.includes(".env"), ".gitignore should ignore .env files");
});
