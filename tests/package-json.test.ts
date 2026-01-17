import { readFileSync, existsSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const PACKAGE_JSON_PATH = join(ROOT_DIR, "package.json");

test("package.json exists", () => {
  assert.ok(existsSync(PACKAGE_JSON_PATH), "package.json should exist at repo root");
});

test("package.json is valid JSON", () => {
  const content = readFileSync(PACKAGE_JSON_PATH, "utf-8");
  let pkg: unknown;
  assert.doesNotThrow(() => {
    pkg = JSON.parse(content);
  }, "package.json should be valid JSON");
  assert.ok(typeof pkg === "object" && pkg !== null, "package.json should be an object");
});

test("package.json has required fields", () => {
  const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf-8"));

  assert.ok(pkg.name, "package.json should have a name field");
  assert.ok(pkg.version, "package.json should have a version field");
  assert.strictEqual(pkg.private, true, "package.json should be private");
  assert.strictEqual(pkg.type, "module", "package.json should use ESM (type: module)");
});

test("package.json has workspace scripts", () => {
  const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf-8"));

  assert.ok(pkg.scripts, "package.json should have scripts");
  assert.ok(pkg.scripts.typecheck, "package.json should have typecheck script");
  assert.ok(pkg.scripts.build, "package.json should have build script");

  assert.ok(
    pkg.scripts.typecheck.includes("pnpm -r"),
    "typecheck script should use pnpm -r for workspace recursion"
  );
  assert.ok(
    pkg.scripts.build.includes("pnpm -r"),
    "build script should use pnpm -r for workspace recursion"
  );
});

test("package.json has required devDependencies", () => {
  const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf-8"));

  assert.ok(pkg.devDependencies, "package.json should have devDependencies");
  assert.ok(pkg.devDependencies.typescript, "should have typescript devDependency");
  assert.ok(pkg.devDependencies.tsx, "should have tsx devDependency for running TS scripts");
  assert.ok(pkg.devDependencies["@types/node"], "should have @types/node devDependency");
});

test("package.json has appropriate engine constraints", () => {
  const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf-8"));

  assert.ok(pkg.engines, "package.json should have engines field");
  assert.ok(pkg.engines.node, "should specify node engine version");
  assert.ok(
    pkg.engines.node.includes("18") || pkg.engines.node.includes("20"),
    "should require Node 18+ for ESM support"
  );
});
