/**
 * Tests for Task 3.2: CLI argument contract
 *
 * Validates:
 * - Path utilities and constants
 * - CLI usage strings
 * - Target path resolution
 * - Skill and SDK directory path derivation
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { join, sep } from "node:path";

// Dynamic import for testing exported functions
const cliModule = await import("../skills/architect/src/cli.ts");

const {
  DEFAULT_TARGET,
  SKILL_NAME,
  SDK_PACKAGE_NAME,
  SKILL_DIR_NAME,
  SKILLS_SUBDIR,
  CLI_USAGE,
  resolveTargetPath,
  getSkillDirPath,
  getSdkDirPath,
  getSkillPayloadPaths,
} = cliModule;

describe("Task 3.2: CLI argument contract", () => {
  describe("Constants", () => {
    it("should have DEFAULT_TARGET as ./.claude", () => {
      assert.strictEqual(DEFAULT_TARGET, "./.claude");
    });

    it("should have SKILL_NAME as architect", () => {
      assert.strictEqual(SKILL_NAME, "architect");
    });

    it("should have SDK_PACKAGE_NAME as @shlomo/architect", () => {
      assert.strictEqual(SDK_PACKAGE_NAME, "@shlomo/architect");
    });

    it("should have SKILL_DIR_NAME as architect", () => {
      assert.strictEqual(SKILL_DIR_NAME, "architect");
    });

    it("should have SKILLS_SUBDIR as skills", () => {
      assert.strictEqual(SKILLS_SUBDIR, "skills");
    });
  });

  describe("CLI_USAGE strings", () => {
    it("should have install usage string", () => {
      assert.strictEqual(CLI_USAGE.install, "install [--target <path>]");
    });

    it("should have uninstall usage string", () => {
      assert.strictEqual(CLI_USAGE.uninstall, "uninstall [--target <path>]");
    });

    it("should have doctor usage string", () => {
      assert.strictEqual(CLI_USAGE.doctor, "doctor [--target <path>]");
    });

    it("should have targetDescription explaining what target means", () => {
      assert.ok(
        CLI_USAGE.targetDescription.includes("base dir"),
        "targetDescription should mention 'base dir'"
      );
      assert.ok(
        CLI_USAGE.targetDescription.includes("skills/architect"),
        "targetDescription should mention 'skills/architect'"
      );
      assert.ok(
        CLI_USAGE.targetDescription.includes(DEFAULT_TARGET),
        "targetDescription should mention default target"
      );
    });
  });

  describe("resolveTargetPath", () => {
    it("should return absolute path unchanged", () => {
      const absPath = "/absolute/path/to/target";
      assert.strictEqual(resolveTargetPath(absPath), absPath);
    });

    it("should resolve relative path against cwd", () => {
      const cwd = "/home/user/project";
      const result = resolveTargetPath("./.claude", cwd);
      assert.strictEqual(result, join(cwd, ".claude"));
    });

    it("should resolve relative path without leading ./", () => {
      const cwd = "/home/user/project";
      const result = resolveTargetPath("custom-target", cwd);
      assert.strictEqual(result, join(cwd, "custom-target"));
    });

    it("should handle parent directory references", () => {
      const cwd = "/home/user/project/subdir";
      const result = resolveTargetPath("../target", cwd);
      assert.strictEqual(result, "/home/user/project/target");
    });

    it("should use process.cwd() when no cwd provided", () => {
      const result = resolveTargetPath("./test");
      assert.ok(result.endsWith("test"), "should end with 'test'");
      assert.ok(
        result.startsWith(sep),
        "should start with path separator (absolute)"
      );
    });
  });

  describe("getSkillDirPath", () => {
    const cwd = "/home/user/project";

    it("should derive skill dir from target path", () => {
      const result = getSkillDirPath("./.claude", cwd);
      assert.strictEqual(result, join(cwd, ".claude", "skills", "architect"));
    });

    it("should handle absolute target path", () => {
      const result = getSkillDirPath("/custom/target", cwd);
      assert.strictEqual(result, "/custom/target/skills/architect");
    });

    it("should use default target when called with DEFAULT_TARGET", () => {
      const result = getSkillDirPath(DEFAULT_TARGET, cwd);
      assert.strictEqual(result, join(cwd, ".claude", "skills", "architect"));
    });

    it("should produce path containing skills/architect", () => {
      const result = getSkillDirPath("./any-target", cwd);
      assert.ok(
        result.includes(`skills${sep}architect`),
        "path should contain skills/architect"
      );
    });
  });

  describe("getSdkDirPath", () => {
    const cwd = "/home/user/project";

    it("should derive SDK dir from target path", () => {
      const result = getSdkDirPath("./.claude", cwd);
      assert.strictEqual(
        result,
        join(
          cwd,
          ".claude",
          "skills",
          "architect",
          "node_modules",
          "@shlomo",
          "architect"
        )
      );
    });

    it("should place SDK under skill directory", () => {
      const skillDir = getSkillDirPath("./.claude", cwd);
      const sdkDir = getSdkDirPath("./.claude", cwd);
      assert.ok(
        sdkDir.startsWith(skillDir),
        "SDK dir should be under skill dir"
      );
    });

    it("should use @shlomo/architect package path", () => {
      const result = getSdkDirPath("./target", cwd);
      assert.ok(
        result.endsWith(join("@shlomo", "architect")),
        "should end with @shlomo/architect"
      );
    });

    it("should include node_modules in path", () => {
      const result = getSdkDirPath("./target", cwd);
      assert.ok(result.includes("node_modules"), "should include node_modules");
    });
  });

  describe("getSkillPayloadPaths", () => {
    const cwd = "/home/user/project";

    it("should return all expected paths", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);

      assert.ok(paths.skillDir, "should have skillDir");
      assert.ok(paths.skillMd, "should have skillMd");
      assert.ok(paths.referencesDir, "should have referencesDir");
      assert.ok(paths.assetsDir, "should have assetsDir");
      assert.ok(paths.templateFile, "should have templateFile");
      assert.ok(paths.sdkDir, "should have sdkDir");
    });

    it("should have skillMd as SKILL.md under skillDir", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);
      assert.strictEqual(paths.skillMd, join(paths.skillDir, "SKILL.md"));
    });

    it("should have referencesDir as references/ under skillDir", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);
      assert.strictEqual(
        paths.referencesDir,
        join(paths.skillDir, "references")
      );
    });

    it("should have assetsDir as assets/ under skillDir", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);
      assert.strictEqual(paths.assetsDir, join(paths.skillDir, "assets"));
    });

    it("should have templateFile as workflow-template.ts under assetsDir", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);
      assert.strictEqual(
        paths.templateFile,
        join(paths.assetsDir, "workflow-template.ts")
      );
    });

    it("should have consistent skillDir with getSkillDirPath", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);
      const directSkillDir = getSkillDirPath("./.claude", cwd);
      assert.strictEqual(paths.skillDir, directSkillDir);
    });

    it("should have consistent sdkDir with getSdkDirPath", () => {
      const paths = getSkillPayloadPaths("./.claude", cwd);
      const directSdkDir = getSdkDirPath("./.claude", cwd);
      assert.strictEqual(paths.sdkDir, directSdkDir);
    });
  });

  describe("Path contract for install/uninstall/doctor", () => {
    const cwd = "/home/user/project";

    it("install should target skills/architect/ under base dir", () => {
      const paths = getSkillPayloadPaths(DEFAULT_TARGET, cwd);
      assert.ok(
        paths.skillDir.endsWith(join("skills", "architect")),
        "skill dir should end with skills/architect"
      );
    });

    it("uninstall should target same path as install", () => {
      const installPaths = getSkillPayloadPaths(DEFAULT_TARGET, cwd);
      const uninstallTarget = getSkillDirPath(DEFAULT_TARGET, cwd);
      assert.strictEqual(installPaths.skillDir, uninstallTarget);
    });

    it("doctor should check same paths as install creates", () => {
      const installPaths = getSkillPayloadPaths(DEFAULT_TARGET, cwd);
      const doctorPaths = getSkillPayloadPaths(DEFAULT_TARGET, cwd);

      assert.strictEqual(installPaths.skillDir, doctorPaths.skillDir);
      assert.strictEqual(installPaths.skillMd, doctorPaths.skillMd);
      assert.strictEqual(installPaths.sdkDir, doctorPaths.sdkDir);
    });
  });
});
