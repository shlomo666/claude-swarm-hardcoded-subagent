/**
 * Tests for Task 3.1: Skill package scaffolding
 *
 * Validates:
 * - skills/architect/package.json structure and configuration
 * - skills/architect/tsconfig.json configuration
 * - skills/architect/src/cli.ts CLI structure and argument parsing
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const REPO_ROOT = join(import.meta.dirname, "..");
const SKILL_DIR = join(REPO_ROOT, "skills", "architect");

// Pre-load JSON files for tests
const packageJsonContent = readFileSync(join(SKILL_DIR, "package.json"), "utf-8");
const packageJson = JSON.parse(packageJsonContent) as Record<string, unknown>;

const tsconfigContent = readFileSync(join(SKILL_DIR, "tsconfig.json"), "utf-8");
const tsconfig = JSON.parse(tsconfigContent) as Record<string, unknown>;

describe("Task 3.1: Skill package scaffolding", () => {
  describe("skills/architect/package.json", () => {
    it("should exist", () => {
      assert.ok(
        existsSync(join(SKILL_DIR, "package.json")),
        "package.json should exist"
      );
    });

    it("should have name @shlomo/architect-skill", () => {
      assert.strictEqual(packageJson["name"], "@shlomo/architect-skill");
    });

    it("should have type: module for ESM", () => {
      assert.strictEqual(packageJson["type"], "module");
    });

    it("should have bin entry for architect-skill", () => {
      const bin = packageJson["bin"] as Record<string, string> | undefined;
      assert.ok(bin, "bin should be defined");
      assert.strictEqual(bin["architect-skill"], "./dist/cli.js");
    });

    it("should include skill in files for payload", () => {
      const files = packageJson["files"] as string[] | undefined;
      assert.ok(files, "files should be defined");
      assert.ok(files.includes("skill"), "files should include 'skill'");
    });

    it("should include dist in files for compiled output", () => {
      const files = packageJson["files"] as string[] | undefined;
      assert.ok(files, "files should be defined");
      assert.ok(files.includes("dist"), "files should include 'dist'");
    });

    it("should have typecheck script", () => {
      const scripts = packageJson["scripts"] as Record<string, string> | undefined;
      assert.strictEqual(scripts?.["typecheck"], "tsc --noEmit");
    });

    it("should have build script", () => {
      const scripts = packageJson["scripts"] as Record<string, string> | undefined;
      assert.strictEqual(scripts?.["build"], "tsc");
    });

    it("should have typescript dev dependency", () => {
      const devDeps = packageJson["devDependencies"] as Record<string, string> | undefined;
      assert.ok(devDeps?.["typescript"], "typescript should be in devDependencies");
    });

    it("should have @types/node dev dependency", () => {
      const devDeps = packageJson["devDependencies"] as Record<string, string> | undefined;
      assert.ok(devDeps?.["@types/node"], "@types/node should be in devDependencies");
    });

    it("should require Node >= 18.0.0", () => {
      const engines = packageJson["engines"] as Record<string, string> | undefined;
      assert.strictEqual(engines?.["node"], ">=18.0.0");
    });
  });

  describe("skills/architect/tsconfig.json", () => {
    it("should exist", () => {
      assert.ok(
        existsSync(join(SKILL_DIR, "tsconfig.json")),
        "tsconfig.json should exist"
      );
    });

    it("should extend root tsconfig.json", () => {
      assert.strictEqual(tsconfig["extends"], "../../tsconfig.json");
    });

    it("should have rootDir set to src", () => {
      const compilerOptions = tsconfig["compilerOptions"] as Record<string, unknown> | undefined;
      assert.strictEqual(compilerOptions?.["rootDir"], "src");
    });

    it("should have outDir set to dist", () => {
      const compilerOptions = tsconfig["compilerOptions"] as Record<string, unknown> | undefined;
      assert.strictEqual(compilerOptions?.["outDir"], "dist");
    });

    it("should include src/**/*.ts", () => {
      const include = tsconfig["include"] as string[] | undefined;
      assert.ok(include?.includes("src/**/*.ts"), "include should contain 'src/**/*.ts'");
    });
  });

  describe("skills/architect/src/cli.ts", () => {
    it("should exist", () => {
      assert.ok(
        existsSync(join(SKILL_DIR, "src", "cli.ts")),
        "cli.ts should exist"
      );
    });

    it("should have shebang for node", () => {
      const content = readFileSync(
        join(SKILL_DIR, "src", "cli.ts"),
        "utf-8"
      );
      assert.ok(
        content.startsWith("#!/usr/bin/env node"),
        "cli.ts should start with shebang"
      );
    });

    it("should not have .gitkeep in src directory", () => {
      assert.ok(
        !existsSync(join(SKILL_DIR, "src", ".gitkeep")),
        ".gitkeep should not exist in src/"
      );
    });
  });

  describe("Skill payload directories", () => {
    it("should have skill/ directory", () => {
      assert.ok(
        existsSync(join(SKILL_DIR, "skill")),
        "skill/ directory should exist"
      );
    });

    it("should have skill/references/ directory", () => {
      assert.ok(
        existsSync(join(SKILL_DIR, "skill", "references")),
        "skill/references/ directory should exist"
      );
    });

    it("should have skill/assets/ directory", () => {
      assert.ok(
        existsSync(join(SKILL_DIR, "skill", "assets")),
        "skill/assets/ directory should exist"
      );
    });
  });
});

// CLI argument parsing tests - separate describe block with async import
describe("CLI argument parsing", async () => {
  // Dynamic import for testing exported functions
  const cliModule = await import("../skills/architect/src/cli.ts");
  const { parseCliArgs, DEFAULT_TARGET, VERSION } = cliModule;

  it("should export DEFAULT_TARGET as ./.claude", () => {
    assert.strictEqual(DEFAULT_TARGET, "./.claude");
  });

  it("should export VERSION", () => {
    assert.ok(VERSION, "VERSION should be defined");
    assert.strictEqual(typeof VERSION, "string");
  });

  it("should parse install command", () => {
    const result = parseCliArgs(["install"]);
    assert.strictEqual(result.command, "install");
    assert.strictEqual(result.target, DEFAULT_TARGET);
  });

  it("should parse uninstall command", () => {
    const result = parseCliArgs(["uninstall"]);
    assert.strictEqual(result.command, "uninstall");
    assert.strictEqual(result.target, DEFAULT_TARGET);
  });

  it("should parse doctor command", () => {
    const result = parseCliArgs(["doctor"]);
    assert.strictEqual(result.command, "doctor");
    assert.strictEqual(result.target, DEFAULT_TARGET);
  });

  it("should parse help command", () => {
    const result = parseCliArgs(["help"]);
    assert.strictEqual(result.command, "help");
  });

  it("should parse version command", () => {
    const result = parseCliArgs(["version"]);
    assert.strictEqual(result.command, "version");
  });

  it("should default to help when no command given", () => {
    const result = parseCliArgs([]);
    assert.strictEqual(result.command, "help");
  });

  it("should parse --target option", () => {
    const result = parseCliArgs(["install", "--target", "./custom"]);
    assert.strictEqual(result.command, "install");
    assert.strictEqual(result.target, "./custom");
  });

  it("should parse -t short option", () => {
    const result = parseCliArgs(["install", "-t", "./short"]);
    assert.strictEqual(result.command, "install");
    assert.strictEqual(result.target, "./short");
  });

  it("should parse --help flag", () => {
    const result = parseCliArgs(["--help"]);
    assert.strictEqual(result.command, "help");
  });

  it("should parse -h short flag", () => {
    const result = parseCliArgs(["-h"]);
    assert.strictEqual(result.command, "help");
  });

  it("should parse --version flag", () => {
    const result = parseCliArgs(["--version"]);
    assert.strictEqual(result.command, "version");
  });

  it("should parse -v short flag", () => {
    const result = parseCliArgs(["-v"]);
    assert.strictEqual(result.command, "version");
  });

  it("should handle case-insensitive commands", () => {
    const result = parseCliArgs(["INSTALL"]);
    assert.strictEqual(result.command, "install");
  });

  it("should default to help for unknown commands", () => {
    const result = parseCliArgs(["unknown"]);
    assert.strictEqual(result.command, "help");
  });
});
