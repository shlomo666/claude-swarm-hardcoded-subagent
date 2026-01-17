import { readFileSync, existsSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const TSCONFIG_PATH = join(ROOT_DIR, "tsconfig.json");

test("tsconfig.json exists", () => {
  assert.ok(existsSync(TSCONFIG_PATH), "tsconfig.json should exist at repo root");
});

test("tsconfig.json is valid JSON", () => {
  const content = readFileSync(TSCONFIG_PATH, "utf-8");
  let config: unknown;
  assert.doesNotThrow(() => {
    config = JSON.parse(content);
  }, "tsconfig.json should be valid JSON");
  assert.ok(typeof config === "object" && config !== null, "tsconfig.json should be an object");
});

test("tsconfig.json has compilerOptions", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  assert.ok(config.compilerOptions, "tsconfig.json should have compilerOptions");
});

test("tsconfig.json has standardized target", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.ok(compilerOptions.target, "should have target set");
  assert.ok(
    compilerOptions.target.startsWith("ES202"),
    "target should be ES2020 or later for modern Node.js support"
  );
});

test("tsconfig.json has standardized module settings for ESM", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.ok(compilerOptions.module, "should have module set");
  assert.ok(compilerOptions.moduleResolution, "should have moduleResolution set");

  // NodeNext is the recommended setting for ESM packages in Node.js
  assert.ok(
    compilerOptions.module === "NodeNext" || compilerOptions.module === "Node16",
    "module should be NodeNext or Node16 for ESM support"
  );
  assert.ok(
    compilerOptions.moduleResolution === "NodeNext" || compilerOptions.moduleResolution === "Node16",
    "moduleResolution should be NodeNext or Node16 for ESM support"
  );
});

test("tsconfig.json has strict mode enabled", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.strictEqual(compilerOptions.strict, true, "strict mode should be enabled");
});

test("tsconfig.json has types configured", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.ok(Array.isArray(compilerOptions.types), "types should be an array");
  assert.ok(compilerOptions.types.includes("node"), "types should include 'node'");
});

test("tsconfig.json has recommended settings for modern TypeScript", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.strictEqual(
    compilerOptions.esModuleInterop,
    true,
    "esModuleInterop should be enabled for CJS interop"
  );
  assert.strictEqual(
    compilerOptions.skipLibCheck,
    true,
    "skipLibCheck should be enabled for faster builds"
  );
  assert.strictEqual(
    compilerOptions.forceConsistentCasingInFileNames,
    true,
    "forceConsistentCasingInFileNames should be enabled"
  );
});

test("tsconfig.json has declaration and source map settings", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.strictEqual(compilerOptions.declaration, true, "declaration should be enabled for .d.ts generation");
  assert.strictEqual(compilerOptions.sourceMap, true, "sourceMap should be enabled for debugging");
});

test("tsconfig.json has isolatedModules for bundler compatibility", () => {
  const config = JSON.parse(readFileSync(TSCONFIG_PATH, "utf-8"));
  const { compilerOptions } = config;

  assert.strictEqual(
    compilerOptions.isolatedModules,
    true,
    "isolatedModules should be enabled for single-file transpilation compatibility"
  );
});
