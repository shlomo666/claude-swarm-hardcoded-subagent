/**
 * Acceptance tests for Task 7.1: Fresh clone dev workflow verification
 *
 * These tests verify the acceptance criteria:
 * - pnpm install at repo root succeeds
 * - pnpm -r typecheck succeeds
 * - npx tsx examples/01-hello.ts succeeds and prints assistant output
 *
 * Note: The actual "prints assistant output" verification is limited in tests
 * since it requires valid Claude API credentials. Tests verify that:
 * 1. The script is valid TypeScript
 * 2. Module resolution works (SDK can be imported)
 * 3. The script structure follows the expected pattern
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "..");

describe("Task 7.1: Fresh clone dev workflow verification", () => {
  describe("pnpm install verification", () => {
    it("should have pnpm-lock.yaml at root", () => {
      assert.strictEqual(existsSync(resolve(ROOT_DIR, "pnpm-lock.yaml")), true);
    });

    it("should have node_modules at root", () => {
      assert.strictEqual(existsSync(resolve(ROOT_DIR, "node_modules")), true);
    });

    it("should have sdk linked in node_modules", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "node_modules/@shlomo/architect")),
        true
      );
    });

    it("should have pnpm-workspace.yaml configured", () => {
      const content = readFileSync(
        resolve(ROOT_DIR, "pnpm-workspace.yaml"),
        "utf-8"
      );
      assert.ok(content.includes("sdk"));
      assert.ok(content.includes("skills/*"));
    });

    it("should run pnpm install successfully", () => {
      const result = spawnSync("pnpm", ["install"], {
        cwd: ROOT_DIR,
        encoding: "utf-8",
      });
      // Exit code 0 means success
      assert.strictEqual(result.status, 0);
    });
  });

  describe("pnpm -r typecheck verification", () => {
    it("should have typescript installed", () => {
      const packageJson = JSON.parse(
        readFileSync(resolve(ROOT_DIR, "package.json"), "utf-8")
      );
      assert.ok("typescript" in packageJson.devDependencies);
    });

    it("should have tsconfig.json at root", () => {
      assert.strictEqual(existsSync(resolve(ROOT_DIR, "tsconfig.json")), true);
    });

    it("should have sdk/tsconfig.json", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/tsconfig.json")),
        true
      );
    });

    it("should have skills/architect/tsconfig.json", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/tsconfig.json")),
        true
      );
    });

    it("should run pnpm -r typecheck successfully", () => {
      const result = spawnSync("pnpm", ["-r", "typecheck"], {
        cwd: ROOT_DIR,
        encoding: "utf-8",
      });
      // Exit code 0 means success
      assert.strictEqual(result.status, 0);
    });

    it("should have sdk source files", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/src/index.ts")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/src/agent.ts")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/src/state.ts")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/src/utils.ts")),
        true
      );
    });

    it("should have skill installer source files", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/src/cli.ts")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/src/install.ts")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/src/uninstall.ts")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/src/doctor.ts")),
        true
      );
    });
  });

  describe("npx tsx examples/01-hello.ts verification", () => {
    it("should have examples/01-hello.ts", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "examples/01-hello.ts")),
        true
      );
    });

    it("should have tsx installed", () => {
      const packageJson = JSON.parse(
        readFileSync(resolve(ROOT_DIR, "package.json"), "utf-8")
      );
      assert.ok("tsx" in packageJson.devDependencies);
    });

    it("should have @shlomo/architect as workspace dependency", () => {
      const packageJson = JSON.parse(
        readFileSync(resolve(ROOT_DIR, "package.json"), "utf-8")
      );
      assert.ok("@shlomo/architect" in packageJson.dependencies);
      assert.strictEqual(
        packageJson.dependencies["@shlomo/architect"],
        "workspace:*"
      );
    });

    it("should have example that imports from SDK", () => {
      const content = readFileSync(
        resolve(ROOT_DIR, "examples/01-hello.ts"),
        "utf-8"
      );
      assert.ok(content.includes('import { Agent } from "@shlomo/architect"'));
    });

    it("should have example that uses Agent.define()", () => {
      const content = readFileSync(
        resolve(ROOT_DIR, "examples/01-hello.ts"),
        "utf-8"
      );
      assert.ok(content.includes("Agent.define("));
    });

    it("should have example that uses .run()", () => {
      const content = readFileSync(
        resolve(ROOT_DIR, "examples/01-hello.ts"),
        "utf-8"
      );
      assert.ok(content.includes(".run("));
    });

    it("should have example that accepts argv prompt", () => {
      const content = readFileSync(
        resolve(ROOT_DIR, "examples/01-hello.ts"),
        "utf-8"
      );
      assert.ok(content.includes("process.argv"));
    });

    it("should have example that prints output with console.log", () => {
      const content = readFileSync(
        resolve(ROOT_DIR, "examples/01-hello.ts"),
        "utf-8"
      );
      assert.ok(content.includes("console.log"));
    });

    it("should have sdk built (dist directory exists)", () => {
      assert.strictEqual(existsSync(resolve(ROOT_DIR, "sdk/dist")), true);
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/dist/index.js")),
        true
      );
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "sdk/dist/agent.js")),
        true
      );
    });

    it("should be able to resolve SDK module from examples directory", () => {
      // Verify SDK is linked in node_modules and has correct exports
      const sdkPackageJson = JSON.parse(
        readFileSync(
          resolve(ROOT_DIR, "node_modules/@shlomo/architect/package.json"),
          "utf-8"
        )
      );
      assert.strictEqual(sdkPackageJson.name, "@shlomo/architect");
      assert.ok(sdkPackageJson.exports);
      assert.ok(sdkPackageJson.exports["."].import);

      // Verify the main export file exists
      const mainExportPath = resolve(
        ROOT_DIR,
        "node_modules/@shlomo/architect",
        sdkPackageJson.exports["."].import
      );
      assert.strictEqual(existsSync(mainExportPath), true);

      // Verify the Agent class is exported in the dist/index.js
      const indexContent = readFileSync(mainExportPath, "utf-8");
      assert.ok(indexContent.includes("Agent"));
    });

    it("should document running example in README", () => {
      const readme = readFileSync(
        resolve(ROOT_DIR, "examples/README.md"),
        "utf-8"
      );
      assert.ok(readme.includes("npx tsx examples/01-hello.ts"));
    });
  });

  describe("full workflow documentation", () => {
    it("should document pnpm install in README", () => {
      const readme = readFileSync(
        resolve(ROOT_DIR, "examples/README.md"),
        "utf-8"
      );
      assert.ok(readme.includes("pnpm install"));
    });

    it("should document prerequisites in README", () => {
      const readme = readFileSync(
        resolve(ROOT_DIR, "examples/README.md"),
        "utf-8"
      );
      assert.ok(/Node\.js|node/i.test(readme));
      assert.ok(/pnpm/i.test(readme));
    });

    it("should have sdk README documenting API", () => {
      const readme = readFileSync(resolve(ROOT_DIR, "sdk/README.md"), "utf-8");
      assert.ok(readme.includes("Agent.define"));
      assert.ok(readme.includes("Agent.resume"));
      assert.ok(readme.includes(".run("));
    });
  });
});
