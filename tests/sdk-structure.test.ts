import { existsSync, statSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const SDK_DIR = join(ROOT_DIR, "sdk");
const SDK_SRC_DIR = join(SDK_DIR, "src");

test("sdk/ directory exists", () => {
  assert.ok(existsSync(SDK_DIR), "sdk/ directory should exist at repo root");
});

test("sdk/ is a directory", () => {
  const stats = statSync(SDK_DIR);
  assert.ok(stats.isDirectory(), "sdk/ should be a directory");
});

test("sdk/src/ directory exists", () => {
  assert.ok(existsSync(SDK_SRC_DIR), "sdk/src/ directory should exist");
});

test("sdk/src/ is a directory", () => {
  const stats = statSync(SDK_SRC_DIR);
  assert.ok(stats.isDirectory(), "sdk/src/ should be a directory");
});

test("sdk/src/ has source files (index.ts)", () => {
  const indexPath = join(SDK_SRC_DIR, "index.ts");
  assert.ok(existsSync(indexPath), "sdk/src/index.ts should exist");
});
