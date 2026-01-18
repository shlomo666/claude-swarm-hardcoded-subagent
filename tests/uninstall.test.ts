/**
 * Tests for Task 3.4: Uninstall command implementation
 *
 * Validates:
 * - Safe removal of skill directory (no-op if missing, recursive delete if exists)
 * - SDK/runtime payload removal
 * - Reporting what was removed and what was left behind
 * - Cleanup of empty parent directories (skills/)
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, readFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

const REPO_ROOT = join(import.meta.dirname, "..");

// Dynamic import for testing exported functions
const uninstallModule = await import("../skills/architect/src/uninstall.js");
const { uninstall, directoryExists, isDirectoryEmpty } = uninstallModule;

// Helper to create a temporary test directory
function createTempDir(): string {
  const tempDir = join(tmpdir(), `architect-uninstall-test-${randomUUID()}`);
  mkdirSync(tempDir, { recursive: true });
  return tempDir;
}

// Helper to clean up temporary directory
function cleanupTempDir(dir: string): void {
  try {
    if (existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  } catch {
    // Ignore cleanup errors
  }
}

// Helper to create a mock skill installation
function createMockInstallation(baseDir: string): void {
  const skillDir = join(baseDir, "skills", "architect");
  const referencesDir = join(skillDir, "references");
  const assetsDir = join(skillDir, "assets");
  const sdkDir = join(skillDir, "node_modules", "@shlomo", "architect");
  const sdkDistDir = join(sdkDir, "dist");

  // Create directory structure
  mkdirSync(referencesDir, { recursive: true });
  mkdirSync(assetsDir, { recursive: true });
  mkdirSync(sdkDistDir, { recursive: true });

  // Create mock files
  writeFileSync(join(skillDir, "SKILL.md"), "# Architect Skill\n");
  writeFileSync(join(referencesDir, "QUICKSTART.md"), "# Quickstart\n");
  writeFileSync(join(assetsDir, "workflow-template.ts"), "// Template\n");
  writeFileSync(join(sdkDir, "package.json"), '{"name": "@shlomo/architect"}\n');
  writeFileSync(join(sdkDistDir, "index.js"), "// SDK\n");
}

describe("Task 3.4: Uninstall command implementation", () => {
  describe("uninstall.ts module structure", () => {
    it("should exist", () => {
      assert.ok(
        existsSync(join(REPO_ROOT, "skills", "architect", "src", "uninstall.ts")),
        "uninstall.ts should exist"
      );
    });

    it("should export uninstall function", () => {
      assert.strictEqual(typeof uninstall, "function");
    });

    it("should export directoryExists function", () => {
      assert.strictEqual(typeof directoryExists, "function");
    });

    it("should export isDirectoryEmpty function", () => {
      assert.strictEqual(typeof isDirectoryEmpty, "function");
    });
  });

  describe("directoryExists utility", () => {
    let tempDir: string;

    beforeEach(() => {
      tempDir = createTempDir();
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    it("should return true for existing directory", async () => {
      assert.strictEqual(await directoryExists(tempDir), true);
    });

    it("should return false for non-existent directory", async () => {
      assert.strictEqual(
        await directoryExists(join(tempDir, "non-existent")),
        false
      );
    });

    it("should return false for a file (not directory)", async () => {
      const filePath = join(tempDir, "test-file.txt");
      writeFileSync(filePath, "test");
      assert.strictEqual(await directoryExists(filePath), false);
    });
  });

  describe("isDirectoryEmpty utility", () => {
    let tempDir: string;

    beforeEach(() => {
      tempDir = createTempDir();
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    it("should return true for empty directory", async () => {
      const emptyDir = join(tempDir, "empty");
      mkdirSync(emptyDir);
      assert.strictEqual(await isDirectoryEmpty(emptyDir), true);
    });

    it("should return false for non-empty directory", async () => {
      writeFileSync(join(tempDir, "file.txt"), "content");
      assert.strictEqual(await isDirectoryEmpty(tempDir), false);
    });

    it("should return false for non-existent directory", async () => {
      assert.strictEqual(
        await isDirectoryEmpty(join(tempDir, "non-existent")),
        false
      );
    });
  });

  describe("uninstall function - basic behavior", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should return success: true when uninstallation succeeds", async () => {
      createMockInstallation(tempDir);
      const result = await uninstall(tempDir, { log: captureLog });
      assert.strictEqual(result.success, true, `Uninstall should succeed. Error: ${result.error}`);
    });

    it("should remove skill directory", async () => {
      createMockInstallation(tempDir);
      const skillDir = join(tempDir, "skills", "architect");

      // Verify it exists before uninstall
      assert.ok(await directoryExists(skillDir), "skill directory should exist before uninstall");

      await uninstall(tempDir, { log: captureLog });

      // Verify it's removed after uninstall
      assert.ok(!(await directoryExists(skillDir)), "skill directory should be removed after uninstall");
    });

    it("should remove SDK directory within skill directory", async () => {
      createMockInstallation(tempDir);
      const sdkDir = join(tempDir, "skills", "architect", "node_modules", "@shlomo", "architect");

      // Verify it exists before uninstall
      assert.ok(await directoryExists(sdkDir), "SDK directory should exist before uninstall");

      await uninstall(tempDir, { log: captureLog });

      // Verify it's removed after uninstall
      assert.ok(!(await directoryExists(sdkDir)), "SDK directory should be removed after uninstall");
    });

    it("should remove references directory", async () => {
      createMockInstallation(tempDir);
      const referencesDir = join(tempDir, "skills", "architect", "references");

      assert.ok(await directoryExists(referencesDir), "references dir should exist before uninstall");
      await uninstall(tempDir, { log: captureLog });
      assert.ok(!(await directoryExists(referencesDir)), "references dir should be removed");
    });

    it("should remove assets directory", async () => {
      createMockInstallation(tempDir);
      const assetsDir = join(tempDir, "skills", "architect", "assets");

      assert.ok(await directoryExists(assetsDir), "assets dir should exist before uninstall");
      await uninstall(tempDir, { log: captureLog });
      assert.ok(!(await directoryExists(assetsDir)), "assets dir should be removed");
    });
  });

  describe("uninstall function - no-op when missing", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should return success when skill directory does not exist", async () => {
      // Don't create installation - just run uninstall on empty directory
      const result = await uninstall(tempDir, { log: captureLog });
      assert.strictEqual(result.success, true);
    });

    it("should report no changes when skill directory does not exist", async () => {
      const result = await uninstall(tempDir, { log: captureLog });
      assert.strictEqual(result.removed?.skillDir, false);
      assert.strictEqual(result.removed?.skillsDirCleaned, false);
    });

    it("should log appropriate message when nothing to remove", async () => {
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("nothing to remove") || logOutput.includes("not found"),
        "Should indicate nothing to remove"
      );
    });
  });

  describe("uninstall function - result reporting", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should report skillDir as removed when it existed", async () => {
      createMockInstallation(tempDir);
      const result = await uninstall(tempDir, { log: captureLog });
      assert.strictEqual(result.removed?.skillDir, true);
    });

    it("should include leftBehind array in result", async () => {
      createMockInstallation(tempDir);
      const result = await uninstall(tempDir, { log: captureLog });
      assert.ok(Array.isArray(result.leftBehind), "leftBehind should be an array");
    });

    it("should mention .architect state directory in leftBehind", async () => {
      createMockInstallation(tempDir);
      const result = await uninstall(tempDir, { log: captureLog });
      const hasArchitectMention = result.leftBehind?.some(
        (item) => item.includes(".architect") || item.includes("state")
      );
      assert.ok(hasArchitectMention, "Should mention .architect state directory");
    });

    it("should log what was removed", async () => {
      createMockInstallation(tempDir);
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("Removed") || logOutput.includes("removed"),
        "Should log what was removed"
      );
    });

    it("should log what was left behind", async () => {
      createMockInstallation(tempDir);
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("Left behind") || logOutput.includes("left behind"),
        "Should log what was left behind"
      );
    });
  });

  describe("uninstall function - skills directory cleanup", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should remove empty skills/ directory after uninstall", async () => {
      createMockInstallation(tempDir);
      const skillsDir = join(tempDir, "skills");

      await uninstall(tempDir, { log: captureLog });

      // skills/ should be removed since it's empty after architect removal
      assert.ok(!(await directoryExists(skillsDir)), "skills/ directory should be removed when empty");
    });

    it("should report skillsDirCleaned when skills/ was removed", async () => {
      createMockInstallation(tempDir);
      const result = await uninstall(tempDir, { log: captureLog });
      assert.strictEqual(result.removed?.skillsDirCleaned, true);
    });

    it("should keep skills/ directory if it contains other skills", async () => {
      createMockInstallation(tempDir);

      // Create another skill in the skills directory
      const otherSkillDir = join(tempDir, "skills", "other-skill");
      mkdirSync(otherSkillDir, { recursive: true });
      writeFileSync(join(otherSkillDir, "SKILL.md"), "# Other Skill\n");

      await uninstall(tempDir, { log: captureLog });

      // skills/ should still exist because it has other content
      const skillsDir = join(tempDir, "skills");
      assert.ok(await directoryExists(skillsDir), "skills/ should remain when it has other content");
      assert.ok(await directoryExists(otherSkillDir), "other-skill should remain");
    });

    it("should report skillsDirCleaned as false when other skills exist", async () => {
      createMockInstallation(tempDir);

      const otherSkillDir = join(tempDir, "skills", "other-skill");
      mkdirSync(otherSkillDir, { recursive: true });
      writeFileSync(join(otherSkillDir, "SKILL.md"), "# Other Skill\n");

      const result = await uninstall(tempDir, { log: captureLog });
      assert.strictEqual(result.removed?.skillsDirCleaned, false);
    });

    it("should mention other skills in leftBehind when they exist", async () => {
      createMockInstallation(tempDir);

      const otherSkillDir = join(tempDir, "skills", "other-skill");
      mkdirSync(otherSkillDir, { recursive: true });
      writeFileSync(join(otherSkillDir, "SKILL.md"), "# Other Skill\n");

      const result = await uninstall(tempDir, { log: captureLog });
      const hasOtherSkillsMention = result.leftBehind?.some(
        (item) => item.includes("skills") && item.includes("other")
      );
      assert.ok(hasOtherSkillsMention, "Should mention other skills in leftBehind");
    });
  });

  describe("uninstall function - cwd option", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should resolve relative paths using cwd option", async () => {
      // Create installation in a subdirectory
      const subDir = join(tempDir, "project");
      mkdirSync(subDir, { recursive: true });
      createMockInstallation(join(subDir, ".claude"));

      // Use relative path with cwd
      const result = await uninstall("./.claude", { cwd: subDir, log: captureLog });
      assert.strictEqual(result.success, true);
      assert.ok(
        !(await directoryExists(join(subDir, ".claude", "skills", "architect"))),
        "skill should be uninstalled using relative path"
      );
    });
  });

  describe("uninstall function - logging", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should log uninstallation start message", async () => {
      createMockInstallation(tempDir);
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("Uninstalling architect skill"),
        "Should log uninstall start message"
      );
    });

    it("should log target base path", async () => {
      createMockInstallation(tempDir);
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("Target base"),
        "Should log target base path"
      );
    });

    it("should log completion message", async () => {
      createMockInstallation(tempDir);
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("complete") || logOutput.includes("Complete"),
        "Should log completion message"
      );
    });

    it("should mention how to remove state data", async () => {
      createMockInstallation(tempDir);
      await uninstall(tempDir, { log: captureLog });
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes(".architect") && logOutput.includes("delete"),
        "Should mention how to remove state data"
      );
    });
  });
});

describe("CLI integration with uninstall", () => {
  it("should import uninstall function in cli.ts", async () => {
    const cliContent = readFileSync(
      join(REPO_ROOT, "skills", "architect", "src", "cli.ts"),
      "utf-8"
    );
    assert.ok(
      cliContent.includes('import { uninstall }'),
      "cli.ts should import uninstall function"
    );
  });

  it("should use uninstall function in uninstallCommand", () => {
    const cliContent = readFileSync(
      join(REPO_ROOT, "skills", "architect", "src", "cli.ts"),
      "utf-8"
    );
    assert.ok(
      cliContent.includes("await uninstall(target)"),
      "uninstallCommand should call uninstall function"
    );
  });

  it("should handle uninstall errors with exit code 1", () => {
    const cliContent = readFileSync(
      join(REPO_ROOT, "skills", "architect", "src", "cli.ts"),
      "utf-8"
    );
    // Check that error handling returns non-zero exit code
    assert.ok(
      cliContent.includes("return 1") && cliContent.includes("uninstallCommand"),
      "uninstallCommand should return 1 on error"
    );
  });
});
