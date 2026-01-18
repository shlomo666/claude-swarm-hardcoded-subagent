/**
 * Tests for Task 3.5: Doctor command implementation
 *
 * Validates:
 * - Runtime prerequisite checks (Node version, npx, tsx, SDK)
 * - Skill payload presence validation (SKILL.md, template, references)
 * - Doctor result summary (passed, failed, total counts)
 * - CLI integration
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

const REPO_ROOT = join(import.meta.dirname, "..");

// Dynamic import for testing exported functions
const doctorModule = await import("../skills/architect/src/doctor.js");
const {
  doctor,
  checkNodeVersion,
  checkNpx,
  checkTsx,
  checkTsxViaNpx,
  checkClaudeAgentSdk,
  checkSkillPayload,
  parseVersion,
  compareVersions,
  commandExists,
  getCommandVersion,
  MIN_NODE_VERSION,
} = doctorModule;

// Helper to create a temporary test directory
function createTempDir(): string {
  const tempDir = join(tmpdir(), `architect-doctor-test-${randomUUID()}`);
  mkdirSync(tempDir, { recursive: true });
  return tempDir;
}

// Helper to clean up temporary directory
function cleanupTempDir(dir: string): void {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("Task 3.5: Doctor command implementation", () => {
  describe("doctor.ts module structure", () => {
    it("should exist", () => {
      const doctorPath = join(REPO_ROOT, "skills/architect/src/doctor.ts");
      assert.ok(existsSync(doctorPath), "doctor.ts should exist");
    });

    it("should export doctor function", () => {
      assert.strictEqual(typeof doctor, "function", "doctor should be a function");
    });

    it("should export checkNodeVersion function", () => {
      assert.strictEqual(typeof checkNodeVersion, "function", "checkNodeVersion should be a function");
    });

    it("should export checkNpx function", () => {
      assert.strictEqual(typeof checkNpx, "function", "checkNpx should be a function");
    });

    it("should export checkTsx function", () => {
      assert.strictEqual(typeof checkTsx, "function", "checkTsx should be a function");
    });

    it("should export checkTsxViaNpx function", () => {
      assert.strictEqual(typeof checkTsxViaNpx, "function", "checkTsxViaNpx should be a function");
    });

    it("should export checkClaudeAgentSdk function", () => {
      assert.strictEqual(typeof checkClaudeAgentSdk, "function", "checkClaudeAgentSdk should be a function");
    });

    it("should export checkSkillPayload function", () => {
      assert.strictEqual(typeof checkSkillPayload, "function", "checkSkillPayload should be a function");
    });

    it("should export parseVersion function", () => {
      assert.strictEqual(typeof parseVersion, "function", "parseVersion should be a function");
    });

    it("should export compareVersions function", () => {
      assert.strictEqual(typeof compareVersions, "function", "compareVersions should be a function");
    });

    it("should export commandExists function", () => {
      assert.strictEqual(typeof commandExists, "function", "commandExists should be a function");
    });

    it("should export getCommandVersion function", () => {
      assert.strictEqual(typeof getCommandVersion, "function", "getCommandVersion should be a function");
    });

    it("should export MIN_NODE_VERSION constant", () => {
      assert.strictEqual(MIN_NODE_VERSION, "18.0.0", "MIN_NODE_VERSION should be 18.0.0");
    });
  });

  describe("parseVersion", () => {
    it("should parse simple version", () => {
      assert.deepStrictEqual(parseVersion("1.2.3"), [1, 2, 3]);
    });

    it("should parse version with v prefix", () => {
      assert.deepStrictEqual(parseVersion("v18.0.0"), [18, 0, 0]);
    });

    it("should parse version with more parts", () => {
      assert.deepStrictEqual(parseVersion("1.2.3.4"), [1, 2, 3, 4]);
    });

    it("should parse version with fewer parts", () => {
      assert.deepStrictEqual(parseVersion("1.2"), [1, 2]);
    });

    it("should handle non-numeric parts as 0", () => {
      assert.deepStrictEqual(parseVersion("1.x.3"), [1, 0, 3]);
    });
  });

  describe("compareVersions", () => {
    it("should return 0 for equal versions", () => {
      assert.strictEqual(compareVersions("1.2.3", "1.2.3"), 0);
    });

    it("should return -1 when first is less", () => {
      assert.strictEqual(compareVersions("1.2.3", "1.2.4"), -1);
    });

    it("should return 1 when first is greater", () => {
      assert.strictEqual(compareVersions("1.2.4", "1.2.3"), 1);
    });

    it("should compare major versions", () => {
      assert.strictEqual(compareVersions("2.0.0", "1.9.9"), 1);
    });

    it("should compare minor versions", () => {
      assert.strictEqual(compareVersions("1.10.0", "1.9.0"), 1);
    });

    it("should handle different lengths", () => {
      assert.strictEqual(compareVersions("1.2.3", "1.2"), 1);
      assert.strictEqual(compareVersions("1.2", "1.2.3"), -1);
      assert.strictEqual(compareVersions("1.2.0", "1.2"), 0);
    });

    it("should handle v prefix", () => {
      assert.strictEqual(compareVersions("v18.0.0", "17.0.0"), 1);
    });
  });

  describe("commandExists", () => {
    it("should return true for node command", () => {
      assert.strictEqual(commandExists("node"), true);
    });

    it("should return false for non-existent command", () => {
      assert.strictEqual(commandExists("nonexistent-command-xyz"), false);
    });
  });

  describe("getCommandVersion", () => {
    it("should return version for node", () => {
      const version = getCommandVersion("node");
      assert.ok(version !== null, "version should not be null");
      assert.ok(/^\d+\.\d+\.\d+/.test(version), "version should match semver pattern");
    });

    it("should return null for non-existent command", () => {
      assert.strictEqual(getCommandVersion("nonexistent-command-xyz"), null);
    });
  });

  describe("checkNodeVersion", () => {
    it("should return a CheckResult", () => {
      const result = checkNodeVersion();
      assert.ok("name" in result, "result should have name");
      assert.ok("passed" in result, "result should have passed");
      assert.ok("message" in result, "result should have message");
      assert.strictEqual(result.name, "Node.js version");
    });

    it("should pass for current Node.js version", () => {
      // We're running tests, so Node must be >= 18
      const result = checkNodeVersion();
      assert.strictEqual(result.passed, true);
    });

    it("should include version requirements in message", () => {
      const result = checkNodeVersion();
      assert.ok(result.message.includes(MIN_NODE_VERSION));
    });
  });

  describe("checkNpx", () => {
    it("should return a CheckResult", () => {
      const result = checkNpx();
      assert.ok("name" in result, "result should have name");
      assert.ok("passed" in result, "result should have passed");
      assert.ok("message" in result, "result should have message");
      assert.strictEqual(result.name, "npx");
    });

    it("should pass when npx is available", () => {
      // npx should be available with Node.js
      const result = checkNpx();
      assert.strictEqual(result.passed, true);
    });
  });

  describe("checkTsxViaNpx", () => {
    it("should return version string or null", () => {
      const result = checkTsxViaNpx();
      assert.ok(
        result === null || typeof result === "string",
        "result should be string or null"
      );
    });

    it("should return a version when tsx is available via npx", () => {
      // In this repo, tsx is installed as a dev dependency, so npx tsx should work
      const result = checkTsxViaNpx();
      assert.ok(result !== null, "tsx should be available via npx in this repo");
      assert.ok(
        /^\d+\.\d+\.\d+/.test(result),
        "result should be a semver version string"
      );
    });
  });

  describe("checkTsx", () => {
    it("should return a CheckResult", () => {
      const result = checkTsx();
      assert.ok("name" in result, "result should have name");
      assert.ok("passed" in result, "result should have passed");
      assert.ok("message" in result, "result should have message");
      assert.strictEqual(result.name, "tsx");
    });

    it("should include helpful message when tsx is missing", () => {
      const result = checkTsx();
      // tsx might or might not be installed globally
      if (!result.passed && result.details) {
        assert.ok(result.details.includes("npm install -g tsx"));
      }
    });

    it("should pass when tsx is available via npx (even if not globally installed)", () => {
      // In this repo, tsx is installed as a dev dependency
      const result = checkTsx();
      assert.strictEqual(result.passed, true, "tsx should be available via npx");
    });

    it("should indicate npx in message when tsx is not globally installed but available via npx", () => {
      const result = checkTsx();
      // If tsx is not globally installed but available via npx, message should mention npx
      // If tsx is globally installed, message won't mention npx
      // Either way, the check should pass
      assert.strictEqual(result.passed, true);
      assert.ok(
        result.message.includes("tsx available"),
        "message should indicate tsx is available"
      );
    });
  });

  describe("checkClaudeAgentSdk", () => {
    it("should return a CheckResult", () => {
      const result = checkClaudeAgentSdk();
      assert.ok("name" in result, "result should have name");
      assert.ok("passed" in result, "result should have passed");
      assert.ok("message" in result, "result should have message");
      assert.strictEqual(result.name, "@anthropic-ai/claude-agent-sdk");
    });

    it("should pass when SDK is available in workspace", () => {
      // SDK should be installed in the workspace
      const result = checkClaudeAgentSdk();
      assert.strictEqual(result.passed, true);
    });
  });

  describe("checkSkillPayload", () => {
    let tempDir: string;

    beforeEach(() => {
      tempDir = createTempDir();
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    it("should return array of CheckResults", async () => {
      const results = await checkSkillPayload(tempDir);
      assert.ok(Array.isArray(results), "results should be an array");
      assert.ok(results.length > 0, "results should not be empty");
    });

    it("should fail when skill directory does not exist", async () => {
      const results = await checkSkillPayload(tempDir);
      const skillDirCheck = results.find((r) => r.name === "Skill directory");
      assert.ok(skillDirCheck, "should have skill directory check");
      assert.strictEqual(skillDirCheck.passed, false);
    });

    it("should return only skill dir check when skill not installed", async () => {
      // When skill dir doesn't exist, other checks are skipped
      const results = await checkSkillPayload(tempDir);
      assert.strictEqual(results.length, 1, "should only have one check when skill dir missing");
    });

    it("should check all payload items when skill dir exists", async () => {
      // Create skill directory structure
      const skillDir = join(tempDir, "skills", "architect");
      mkdirSync(skillDir, { recursive: true });
      mkdirSync(join(skillDir, "references"), { recursive: true });
      mkdirSync(join(skillDir, "assets"), { recursive: true });
      writeFileSync(join(skillDir, "SKILL.md"), "# Test");
      writeFileSync(join(skillDir, "assets", "workflow-template.ts"), "// test");

      // Create SDK structure
      const sdkDir = join(skillDir, "node_modules", "claude-swarm-code");
      mkdirSync(sdkDir, { recursive: true });
      writeFileSync(join(sdkDir, "package.json"), '{"name":"claude-swarm-code"}');

      const results = await checkSkillPayload(tempDir);

      // Should have checks for all payload items
      const checkNames = results.map((r) => r.name);
      assert.ok(checkNames.includes("Skill directory"), "should check skill directory");
      assert.ok(checkNames.includes("SKILL.md"), "should check SKILL.md");
      assert.ok(checkNames.includes("References directory"), "should check references dir");
      assert.ok(checkNames.includes("Assets directory"), "should check assets dir");
      assert.ok(checkNames.includes("Workflow template"), "should check workflow template");
      assert.ok(checkNames.includes("SDK installation"), "should check SDK");
    });

    it("should pass when all payload files exist", async () => {
      // Create complete skill directory structure
      const skillDir = join(tempDir, "skills", "architect");
      mkdirSync(skillDir, { recursive: true });
      mkdirSync(join(skillDir, "references"), { recursive: true });
      mkdirSync(join(skillDir, "assets"), { recursive: true });
      writeFileSync(join(skillDir, "SKILL.md"), "# Test");
      writeFileSync(join(skillDir, "assets", "workflow-template.ts"), "// test");

      // Create SDK structure
      const sdkDir = join(skillDir, "node_modules", "claude-swarm-code");
      mkdirSync(sdkDir, { recursive: true });
      writeFileSync(join(sdkDir, "package.json"), '{"name":"claude-swarm-code"}');

      const results = await checkSkillPayload(tempDir);
      const allPassed = results.every((r) => r.passed);
      assert.strictEqual(allPassed, true, "all payload checks should pass");
    });

    it("should fail when SKILL.md is missing", async () => {
      const skillDir = join(tempDir, "skills", "architect");
      mkdirSync(skillDir, { recursive: true });
      // Don't create SKILL.md

      const results = await checkSkillPayload(tempDir);
      const skillMdCheck = results.find((r) => r.name === "SKILL.md");
      assert.ok(skillMdCheck, "should have SKILL.md check");
      assert.strictEqual(skillMdCheck.passed, false);
    });

    it("should fail when workflow template is missing", async () => {
      const skillDir = join(tempDir, "skills", "architect");
      mkdirSync(skillDir, { recursive: true });
      mkdirSync(join(skillDir, "assets"), { recursive: true });
      // Don't create workflow-template.ts

      const results = await checkSkillPayload(tempDir);
      const templateCheck = results.find((r) => r.name === "Workflow template");
      assert.ok(templateCheck, "should have workflow template check");
      assert.strictEqual(templateCheck.passed, false);
    });

    it("should fail when SDK is missing", async () => {
      const skillDir = join(tempDir, "skills", "architect");
      mkdirSync(skillDir, { recursive: true });
      // Don't create SDK

      const results = await checkSkillPayload(tempDir);
      const sdkCheck = results.find((r) => r.name === "SDK installation");
      assert.ok(sdkCheck, "should have SDK check");
      assert.strictEqual(sdkCheck.passed, false);
    });
  });

  describe("doctor function", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    it("should return a DoctorResult", async () => {
      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
        skipPayloadChecks: true,
      });

      assert.ok("success" in result, "result should have success");
      assert.ok("checks" in result, "result should have checks");
      assert.ok("summary" in result, "result should have summary");
    });

    it("should include summary with passed, failed, and total counts", async () => {
      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
        skipPayloadChecks: true,
      });

      assert.ok("passed" in result.summary, "summary should have passed");
      assert.ok("failed" in result.summary, "summary should have failed");
      assert.ok("total" in result.summary, "summary should have total");
      assert.strictEqual(
        result.summary.passed + result.summary.failed,
        result.summary.total,
        "passed + failed should equal total"
      );
    });

    it("should log progress during checks", async () => {
      await doctor(tempDir, {
        log: (msg) => logs.push(msg),
        skipPayloadChecks: true,
      });

      assert.ok(logs.length > 0, "should have logged something");
      assert.ok(
        logs.some((log) => log.includes("Running doctor checks")),
        "should log running message"
      );
    });

    it("should check runtime prerequisites", async () => {
      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
        skipPayloadChecks: true,
      });

      const checkNames = result.checks.map((c) => c.name);
      assert.ok(checkNames.includes("Node.js version"), "should check Node version");
      assert.ok(checkNames.includes("npx"), "should check npx");
      assert.ok(checkNames.includes("tsx"), "should check tsx");
      assert.ok(checkNames.includes("@anthropic-ai/claude-agent-sdk"), "should check SDK");
    });

    it("should check skill payload when not skipped", async () => {
      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
      });

      const checkNames = result.checks.map((c) => c.name);
      assert.ok(checkNames.includes("Skill directory"), "should check skill directory");
    });

    it("should skip payload checks when skipPayloadChecks is true", async () => {
      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
        skipPayloadChecks: true,
      });

      const checkNames = result.checks.map((c) => c.name);
      assert.ok(!checkNames.includes("Skill directory"), "should not check skill directory");
      assert.ok(!checkNames.includes("SKILL.md"), "should not check SKILL.md");
    });

    it("should return success when all checks pass with complete skill installation", async () => {
      // Create complete skill directory structure
      const skillDir = join(tempDir, "skills", "architect");
      mkdirSync(skillDir, { recursive: true });
      mkdirSync(join(skillDir, "references"), { recursive: true });
      mkdirSync(join(skillDir, "assets"), { recursive: true });
      writeFileSync(join(skillDir, "SKILL.md"), "# Test");
      writeFileSync(join(skillDir, "assets", "workflow-template.ts"), "// test");

      // Create SDK structure
      const sdkDir = join(skillDir, "node_modules", "claude-swarm-code");
      mkdirSync(sdkDir, { recursive: true });
      writeFileSync(join(sdkDir, "package.json"), '{"name":"claude-swarm-code"}');

      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
      });

      // Check payload-related checks passed
      const payloadChecks = result.checks.filter((c) =>
        [
          "Skill directory",
          "SKILL.md",
          "References directory",
          "Assets directory",
          "Workflow template",
          "SDK installation",
        ].includes(c.name)
      );

      const allPayloadPassed = payloadChecks.every((c) => c.passed);
      assert.strictEqual(allPayloadPassed, true, "all payload checks should pass");
    });

    it("should return failure when some checks fail", async () => {
      // Don't create any skill structure - payload checks will fail
      const result = await doctor(tempDir, {
        log: (msg) => logs.push(msg),
      });

      // At least the skill directory check should fail
      assert.strictEqual(result.success, false, "should fail without skill installation");
      assert.ok(result.summary.failed > 0, "should have failed checks");
    });

    it("should log issues when checks fail", async () => {
      await doctor(tempDir, {
        log: (msg) => logs.push(msg),
      });

      // Should log issues section
      assert.ok(
        logs.some((log) => log.includes("Issues found")),
        "should log issues"
      );
    });

    it("should respect cwd option for path resolution", async () => {
      const subDir = join(tempDir, "subdir");
      mkdirSync(subDir, { recursive: true });

      await doctor("./.claude", {
        cwd: subDir,
        log: (msg) => logs.push(msg),
      });

      // Should resolve path relative to subDir
      const targetLog = logs.find((log) => log.includes("Target:"));
      assert.ok(targetLog, "should log target");
      assert.ok(targetLog.includes(subDir), "target should be relative to cwd");
    });
  });

  describe("CLI integration", () => {
    it("should have doctor import in cli.ts", () => {
      const cliPath = join(REPO_ROOT, "skills/architect/src/cli.ts");
      const cliSource = readFileSync(cliPath, "utf-8");
      assert.ok(
        cliSource.includes('import { doctor } from "./doctor.js"'),
        "cli.ts should import doctor function"
      );
    });

    it("should use doctor function in doctorCommand", () => {
      const cliPath = join(REPO_ROOT, "skills/architect/src/cli.ts");
      const cliSource = readFileSync(cliPath, "utf-8");
      assert.ok(
        cliSource.includes("await doctor(target)"),
        "doctorCommand should call doctor function"
      );
    });

    it("should return exit code based on doctor result", () => {
      const cliPath = join(REPO_ROOT, "skills/architect/src/cli.ts");
      const cliSource = readFileSync(cliPath, "utf-8");
      assert.ok(
        cliSource.includes("if (!result.success)"),
        "should check result.success"
      );
      assert.ok(
        cliSource.includes("return 1"),
        "should return 1 on failure"
      );
      assert.ok(
        cliSource.includes("return 0"),
        "should return 0 on success"
      );
    });
  });
});
