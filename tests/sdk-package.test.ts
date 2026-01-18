import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const SDK_DIR = join(ROOT_DIR, "sdk");

test("sdk/package.json exists", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  assert.ok(existsSync(packageJsonPath), "sdk/package.json should exist");
});

test("sdk/package.json has correct name", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.strictEqual(packageJson.name, "claude-swarm-code", "Package name should be claude-swarm-code");
});

test("sdk/package.json has @anthropic-ai/claude-agent-sdk dependency", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.ok(
    packageJson.dependencies?.["@anthropic-ai/claude-agent-sdk"],
    "Should have @anthropic-ai/claude-agent-sdk as a dependency"
  );
});

test("sdk/package.json has ESM type", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.strictEqual(packageJson.type, "module", "Package type should be module (ESM)");
});

test("sdk/package.json has types field", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.ok(packageJson.types, "Package should have types field");
  assert.ok(packageJson.types.includes("dist"), "Types should point to dist directory");
});

test("sdk/package.json has exports field", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.ok(packageJson.exports, "Package should have exports field");
  assert.ok(packageJson.exports["."], "Exports should have root entry");
  assert.ok(packageJson.exports["."].types, "Root export should have types");
  assert.ok(packageJson.exports["."].import, "Root export should have import");
});

test("sdk/package.json has typecheck script", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.ok(packageJson.scripts?.typecheck, "Should have typecheck script");
});

test("sdk/package.json has build script", () => {
  const packageJsonPath = join(SDK_DIR, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  assert.ok(packageJson.scripts?.build, "Should have build script");
});

test("sdk/tsconfig.json exists", () => {
  const tsconfigPath = join(SDK_DIR, "tsconfig.json");
  assert.ok(existsSync(tsconfigPath), "sdk/tsconfig.json should exist");
});

test("sdk/tsconfig.json extends root config", () => {
  const tsconfigPath = join(SDK_DIR, "tsconfig.json");
  const tsconfig = JSON.parse(readFileSync(tsconfigPath, "utf-8"));
  assert.strictEqual(tsconfig.extends, "../tsconfig.json", "Should extend root tsconfig.json");
});

test("sdk/tsconfig.json has rootDir set to src", () => {
  const tsconfigPath = join(SDK_DIR, "tsconfig.json");
  const tsconfig = JSON.parse(readFileSync(tsconfigPath, "utf-8"));
  assert.strictEqual(tsconfig.compilerOptions?.rootDir, "src", "rootDir should be src");
});

test("sdk/tsconfig.json has outDir set to dist", () => {
  const tsconfigPath = join(SDK_DIR, "tsconfig.json");
  const tsconfig = JSON.parse(readFileSync(tsconfigPath, "utf-8"));
  assert.strictEqual(tsconfig.compilerOptions?.outDir, "dist", "outDir should be dist");
});

test("sdk/README.md exists", () => {
  const readmePath = join(SDK_DIR, "README.md");
  assert.ok(existsSync(readmePath), "sdk/README.md should exist");
});

test("sdk/README.md documents v0 API", () => {
  const readmePath = join(SDK_DIR, "README.md");
  const readme = readFileSync(readmePath, "utf-8");
  assert.ok(readme.includes("Agent.define"), "README should document Agent.define");
  assert.ok(readme.includes("Agent.resume"), "README should document Agent.resume");
});

test("sdk/README.md documents env vars", () => {
  const readmePath = join(SDK_DIR, "README.md");
  const readme = readFileSync(readmePath, "utf-8");
  assert.ok(readme.includes("ARCHITECT_WORKSPACE_KEY"), "README should document ARCHITECT_WORKSPACE_KEY");
  assert.ok(readme.includes("ARCHITECT_SESSION_FILE"), "README should document ARCHITECT_SESSION_FILE");
});

test("sdk/README.md documents state file path", () => {
  const readmePath = join(SDK_DIR, "README.md");
  const readme = readFileSync(readmePath, "utf-8");
  assert.ok(
    readme.includes(".architect/workspaces"),
    "README should document state file location"
  );
});

test("sdk/README.md documents reset story", () => {
  const readmePath = join(SDK_DIR, "README.md");
  const readme = readFileSync(readmePath, "utf-8");
  assert.ok(readme.includes("reset") || readme.includes("Reset"), "README should document reset story");
  assert.ok(readme.includes("rm -rf"), "README should show how to delete state");
});

test("sdk/src/index.ts exists", () => {
  const indexPath = join(SDK_DIR, "src", "index.ts");
  assert.ok(existsSync(indexPath), "sdk/src/index.ts should exist");
});
