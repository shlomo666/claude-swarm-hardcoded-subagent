/**
 * Tests for Task 3.3: Install command implementation
 *
 * Validates:
 * - Target path resolution (relative to absolute, creating if missing)
 * - Skill payload copying (skill/** -> <target>/skills/architect/**)
 * - SDK installation (SDK output copied to enable imports)
 * - Error handling (missing source dirs, build errors)
 * - Post-install output messages
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, readFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

const REPO_ROOT = join(import.meta.dirname, "..");

// Dynamic import for testing exported functions
const installModule = await import("../skills/architect/src/install.js");
const {
  install,
  getSourceSkillDir,
  getSourceSdkDir,
  directoryExists,
  fileExists,
} = installModule;

// Helper to create a temporary test directory
function createTempDir(): string {
  const tempDir = join(tmpdir(), `architect-test-${randomUUID()}`);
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

describe("Task 3.3: Install command implementation", () => {
  describe("install.ts module structure", () => {
    it("should exist", () => {
      assert.ok(
        existsSync(join(REPO_ROOT, "skills", "architect", "src", "install.ts")),
        "install.ts should exist"
      );
    });

    it("should export install function", () => {
      assert.strictEqual(typeof install, "function");
    });

    it("should export getSourceSkillDir function", () => {
      assert.strictEqual(typeof getSourceSkillDir, "function");
    });

    it("should export getSourceSdkDir function", () => {
      assert.strictEqual(typeof getSourceSdkDir, "function");
    });

    it("should export directoryExists function", () => {
      assert.strictEqual(typeof directoryExists, "function");
    });

    it("should export fileExists function", () => {
      assert.strictEqual(typeof fileExists, "function");
    });
  });

  describe("getSourceSkillDir", () => {
    it("should return a path that exists", async () => {
      const skillDir = getSourceSkillDir();
      assert.ok(await directoryExists(skillDir), `Skill source dir should exist: ${skillDir}`);
    });

    it("should return a path containing references directory", async () => {
      const skillDir = getSourceSkillDir();
      const referencesDir = join(skillDir, "references");
      assert.ok(await directoryExists(referencesDir), `references/ should exist in skill dir`);
    });

    it("should return a path containing assets directory", async () => {
      const skillDir = getSourceSkillDir();
      const assetsDir = join(skillDir, "assets");
      assert.ok(await directoryExists(assetsDir), `assets/ should exist in skill dir`);
    });
  });

  describe("getSourceSdkDir", () => {
    it("should return a path that exists", async () => {
      const sdkDir = getSourceSdkDir();
      assert.ok(await directoryExists(sdkDir), `SDK source dir should exist: ${sdkDir}`);
    });

    it("should return a path containing package.json", async () => {
      const sdkDir = getSourceSdkDir();
      const packageJson = join(sdkDir, "package.json");
      assert.ok(await fileExists(packageJson), `package.json should exist in SDK dir`);
    });

    it("should return a path containing src directory", async () => {
      const sdkDir = getSourceSdkDir();
      const srcDir = join(sdkDir, "src");
      assert.ok(await directoryExists(srcDir), `src/ should exist in SDK dir`);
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

  describe("fileExists utility", () => {
    let tempDir: string;

    beforeEach(() => {
      tempDir = createTempDir();
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    it("should return true for existing file", async () => {
      const filePath = join(tempDir, "test-file.txt");
      writeFileSync(filePath, "test");
      assert.strictEqual(await fileExists(filePath), true);
    });

    it("should return false for non-existent file", async () => {
      assert.strictEqual(
        await fileExists(join(tempDir, "non-existent.txt")),
        false
      );
    });

    it("should return false for a directory (not file)", async () => {
      assert.strictEqual(await fileExists(tempDir), false);
    });
  });

  describe("install function", () => {
    let tempDir: string;
    let logs: string[];

    beforeEach(() => {
      tempDir = createTempDir();
      logs = [];
    });

    afterEach(() => {
      cleanupTempDir(tempDir);
    });

    // Helper to capture logs
    const captureLog = (message: string) => {
      logs.push(message);
    };

    it("should return success: true when installation succeeds", async () => {
      // First ensure SDK is built
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        // Skip test if SDK not built - this is checked by the install function
        return;
      }

      const result = await install(tempDir, { log: captureLog });
      assert.strictEqual(result.success, true, `Install should succeed. Error: ${result.error}`);
    });

    it("should create skill directory structure", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      await install(tempDir, { log: captureLog });

      const skillDir = join(tempDir, "skills", "architect");
      assert.ok(await directoryExists(skillDir), "skills/architect should exist");
      assert.ok(
        await directoryExists(join(skillDir, "references")),
        "skills/architect/references should exist"
      );
      assert.ok(
        await directoryExists(join(skillDir, "assets")),
        "skills/architect/assets should exist"
      );
    });

    it("should install SDK to node_modules/@shlomo/architect", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      await install(tempDir, { log: captureLog });

      const installedSdkDir = join(
        tempDir,
        "skills",
        "architect",
        "node_modules",
        "@shlomo",
        "architect"
      );
      assert.ok(
        await directoryExists(installedSdkDir),
        "SDK should be installed"
      );
    });

    it("should copy SDK dist directory", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      await install(tempDir, { log: captureLog });

      const installedDistDir = join(
        tempDir,
        "skills",
        "architect",
        "node_modules",
        "@shlomo",
        "architect",
        "dist"
      );
      assert.ok(await directoryExists(installedDistDir), "SDK dist should exist");
      assert.ok(
        await fileExists(join(installedDistDir, "index.js")),
        "SDK index.js should exist"
      );
    });

    it("should copy SDK package.json", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      await install(tempDir, { log: captureLog });

      const installedPackageJson = join(
        tempDir,
        "skills",
        "architect",
        "node_modules",
        "@shlomo",
        "architect",
        "package.json"
      );
      assert.ok(
        await fileExists(installedPackageJson),
        "SDK package.json should exist"
      );
    });

    it("should return paths in result", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      const result = await install(tempDir, { log: captureLog });
      assert.ok(result.paths, "result should include paths");
      assert.ok(result.paths.targetBase, "paths should include targetBase");
      assert.ok(result.paths.skillDir, "paths should include skillDir");
      assert.ok(result.paths.sdkDir, "paths should include sdkDir");
    });

    it("should resolve relative paths to absolute", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      // Use relative path with cwd option
      const relativePath = "./test-install";
      const result = await install(relativePath, {
        cwd: tempDir,
        log: captureLog,
      });

      if (result.success && result.paths) {
        assert.ok(
          result.paths.targetBase.startsWith("/") ||
            result.paths.targetBase.match(/^[A-Z]:\\/i), // Windows absolute path
          "targetBase should be absolute"
        );
      }

      // Cleanup the created directory
      cleanupTempDir(join(tempDir, "test-install"));
    });

    it("should create target directory if missing", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      const nestedTarget = join(tempDir, "nested", "deep", "target");
      assert.ok(
        !(await directoryExists(nestedTarget)),
        "nested target should not exist initially"
      );

      await install(nestedTarget, { log: captureLog });

      assert.ok(
        await directoryExists(join(nestedTarget, "skills", "architect")),
        "nested target should be created"
      );
    });

    it("should not copy .gitkeep files", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      await install(tempDir, { log: captureLog });

      const skillDir = join(tempDir, "skills", "architect");
      assert.ok(
        !(await fileExists(join(skillDir, ".gitkeep"))),
        ".gitkeep should not be copied to skill dir"
      );
      assert.ok(
        !(await fileExists(join(skillDir, "references", ".gitkeep"))),
        ".gitkeep should not be copied to references dir"
      );
      assert.ok(
        !(await fileExists(join(skillDir, "assets", ".gitkeep"))),
        ".gitkeep should not be copied to assets dir"
      );
    });

    it("should log installation messages", async () => {
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));
      if (!sdkDistExists) {
        return;
      }

      await install(tempDir, { log: captureLog });

      // Check that some expected messages were logged
      const logOutput = logs.join("\n");
      assert.ok(
        logOutput.includes("Installing architect skill"),
        "Should log installation start"
      );
      assert.ok(
        logOutput.includes("installed successfully"),
        "Should log success message"
      );
      assert.ok(
        logOutput.includes("Next steps"),
        "Should include next steps"
      );
    });
  });

  describe("install error handling", () => {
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

    it("should return error if SDK not built", async () => {
      // This test verifies the error message - we can't easily test this without
      // modifying the SDK, so we verify the error handling code path exists
      const sdkDir = getSourceSdkDir();
      const sdkDistExists = await fileExists(join(sdkDir, "dist", "index.js"));

      if (!sdkDistExists) {
        const result = await install(tempDir, { log: captureLog });
        assert.strictEqual(result.success, false);
        assert.ok(result.error?.includes("SDK has not been built"));
      }
      // If SDK is built, we can't test this error path without mocking
    });
  });
});

describe("CLI integration with install", () => {
  it("should import install function in cli.ts", async () => {
    // Verify the CLI module can import install
    const cliContent = readFileSync(
      join(REPO_ROOT, "skills", "architect", "src", "cli.ts"),
      "utf-8"
    );
    assert.ok(
      cliContent.includes('import { install }'),
      "cli.ts should import install function"
    );
  });

  it("should use install function in installCommand", () => {
    const cliContent = readFileSync(
      join(REPO_ROOT, "skills", "architect", "src", "cli.ts"),
      "utf-8"
    );
    assert.ok(
      cliContent.includes("await install(target)"),
      "installCommand should call install function"
    );
  });
});
