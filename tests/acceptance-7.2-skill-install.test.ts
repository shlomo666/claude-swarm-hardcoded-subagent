/**
 * Acceptance tests for Task 7.2: Skill install via npx verification
 *
 * These tests verify the acceptance criteria:
 * - npx <github-repo-or-local-path> install --target ./.claude works
 * - Files exist:
 *   - ./.claude/skills/architect/SKILL.md
 *   - ./.claude/skills/architect/references/QUICKSTART.md
 *   - ./.claude/skills/architect/assets/workflow-template.ts
 * - Run doctor and ensure it passes
 *
 * Note: Since we can't run `npx <github-repo>` in tests (package not published),
 * we test by directly invoking the install function and CLI programmatically.
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "..");

// Use a temporary test directory to avoid conflicts
const TEST_TARGET = resolve(ROOT_DIR, ".test-claude-install");

describe("Task 7.2: Skill install via npx verification", () => {
  // Clean up test directory before and after tests
  beforeEach(() => {
    if (existsSync(TEST_TARGET)) {
      rmSync(TEST_TARGET, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    if (existsSync(TEST_TARGET)) {
      rmSync(TEST_TARGET, { recursive: true, force: true });
    }
  });

  describe("skill install via CLI", () => {
    it("should have skill installer built (dist/cli.js exists)", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/dist/cli.js")),
        true,
        "skills/architect/dist/cli.js should exist"
      );
    });

    it("should have skill payload in source (skill/ directory)", () => {
      assert.strictEqual(
        existsSync(resolve(ROOT_DIR, "skills/architect/skill/SKILL.md")),
        true,
        "skills/architect/skill/SKILL.md should exist"
      );
      assert.strictEqual(
        existsSync(
          resolve(ROOT_DIR, "skills/architect/skill/references/QUICKSTART.md")
        ),
        true,
        "skills/architect/skill/references/QUICKSTART.md should exist"
      );
      assert.strictEqual(
        existsSync(
          resolve(ROOT_DIR, "skills/architect/skill/assets/workflow-template.ts")
        ),
        true,
        "skills/architect/skill/assets/workflow-template.ts should exist"
      );
    });

    it("should run install command successfully via node dist/cli.js", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "install",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      // Log output for debugging if test fails
      if (result.status !== 0) {
        console.error("stdout:", result.stdout);
        console.error("stderr:", result.stderr);
      }

      assert.strictEqual(result.status, 0, "install command should succeed");
    });

    it("should create target directory structure after install", () => {
      // Run install first
      spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "install",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      // Verify directory structure
      assert.strictEqual(
        existsSync(resolve(TEST_TARGET, "skills/architect")),
        true,
        "skills/architect directory should exist"
      );
    });
  });

  describe("installed files verification", () => {
    // Run install before all tests in this group
    beforeEach(() => {
      if (existsSync(TEST_TARGET)) {
        rmSync(TEST_TARGET, { recursive: true, force: true });
      }
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "install",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );
      assert.strictEqual(result.status, 0, "install should succeed");
    });

    it("should have SKILL.md at ./.claude/skills/architect/SKILL.md", () => {
      const skillMdPath = resolve(TEST_TARGET, "skills/architect/SKILL.md");
      assert.strictEqual(existsSync(skillMdPath), true, "SKILL.md should exist");
    });

    it("should have SKILL.md with expected content", () => {
      const skillMdPath = resolve(TEST_TARGET, "skills/architect/SKILL.md");
      const content = readFileSync(skillMdPath, "utf-8");
      assert.ok(
        content.includes("Architect Dynamic Swarm"),
        "SKILL.md should contain skill name"
      );
      assert.ok(
        content.includes("Agent.define"),
        "SKILL.md should document Agent.define"
      );
      assert.ok(
        content.includes("Agent.resume"),
        "SKILL.md should document Agent.resume"
      );
    });

    it("should have QUICKSTART.md at ./.claude/skills/architect/references/QUICKSTART.md", () => {
      const quickstartPath = resolve(
        TEST_TARGET,
        "skills/architect/references/QUICKSTART.md"
      );
      assert.strictEqual(
        existsSync(quickstartPath),
        true,
        "QUICKSTART.md should exist"
      );
    });

    it("should have QUICKSTART.md with expected content", () => {
      const quickstartPath = resolve(
        TEST_TARGET,
        "skills/architect/references/QUICKSTART.md"
      );
      const content = readFileSync(quickstartPath, "utf-8");
      assert.ok(
        content.includes("Quick Start"),
        "QUICKSTART.md should have Quick Start header"
      );
      assert.ok(
        content.includes("npx tsx"),
        "QUICKSTART.md should mention npx tsx"
      );
    });

    it("should have PATTERNS.md at ./.claude/skills/architect/references/PATTERNS.md", () => {
      const patternsPath = resolve(
        TEST_TARGET,
        "skills/architect/references/PATTERNS.md"
      );
      assert.strictEqual(
        existsSync(patternsPath),
        true,
        "PATTERNS.md should exist"
      );
    });

    it("should have workflow-template.ts at ./.claude/skills/architect/assets/workflow-template.ts", () => {
      const templatePath = resolve(
        TEST_TARGET,
        "skills/architect/assets/workflow-template.ts"
      );
      assert.strictEqual(
        existsSync(templatePath),
        true,
        "workflow-template.ts should exist"
      );
    });

    it("should have workflow-template.ts with expected content", () => {
      const templatePath = resolve(
        TEST_TARGET,
        "skills/architect/assets/workflow-template.ts"
      );
      const content = readFileSync(templatePath, "utf-8");
      assert.ok(
        content.includes('import { Agent } from "@shlomo/architect"'),
        "template should import Agent from SDK"
      );
      assert.ok(
        content.includes("Agent.define"),
        "template should use Agent.define"
      );
      assert.ok(content.includes(".run("), "template should use .run()");
    });

    it("should have SDK installed at ./.claude/skills/architect/node_modules/@shlomo/architect", () => {
      const sdkPath = resolve(
        TEST_TARGET,
        "skills/architect/node_modules/@shlomo/architect"
      );
      assert.strictEqual(existsSync(sdkPath), true, "SDK directory should exist");
    });

    it("should have SDK package.json", () => {
      const packageJsonPath = resolve(
        TEST_TARGET,
        "skills/architect/node_modules/@shlomo/architect/package.json"
      );
      assert.strictEqual(
        existsSync(packageJsonPath),
        true,
        "SDK package.json should exist"
      );
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
      assert.strictEqual(
        packageJson.name,
        "@shlomo/architect",
        "SDK package name should be correct"
      );
    });

    it("should have SDK dist files", () => {
      const distPath = resolve(
        TEST_TARGET,
        "skills/architect/node_modules/@shlomo/architect/dist"
      );
      assert.strictEqual(existsSync(distPath), true, "SDK dist should exist");
      assert.strictEqual(
        existsSync(join(distPath, "index.js")),
        true,
        "SDK index.js should exist"
      );
      assert.strictEqual(
        existsSync(join(distPath, "agent.js")),
        true,
        "SDK agent.js should exist"
      );
    });

    it("should have SDK README.md", () => {
      const readmePath = resolve(
        TEST_TARGET,
        "skills/architect/node_modules/@shlomo/architect/README.md"
      );
      assert.strictEqual(existsSync(readmePath), true, "SDK README should exist");
    });
  });

  describe("doctor command verification", () => {
    // Run install before tests
    beforeEach(() => {
      if (existsSync(TEST_TARGET)) {
        rmSync(TEST_TARGET, { recursive: true, force: true });
      }
      const installResult = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "install",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );
      assert.strictEqual(installResult.status, 0, "install should succeed");
    });

    it("should run doctor command successfully after install", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "doctor",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      // Log output for debugging if test fails
      if (result.status !== 0) {
        console.error("stdout:", result.stdout);
        console.error("stderr:", result.stderr);
      }

      assert.strictEqual(result.status, 0, "doctor command should pass");
    });

    it("should report all checks passed", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "doctor",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.ok(
        result.stdout.includes("checks passed"),
        "doctor should report checks passed"
      );
    });

    it("should verify SKILL.md in doctor output", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "doctor",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.ok(
        result.stdout.includes("SKILL.md found"),
        "doctor should verify SKILL.md"
      );
    });

    it("should verify workflow template in doctor output", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "doctor",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.ok(
        result.stdout.includes("workflow-template.ts") ||
          result.stdout.includes("Workflow template"),
        "doctor should verify workflow template"
      );
    });

    it("should verify SDK installation in doctor output", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "doctor",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.ok(
        result.stdout.includes("@shlomo/architect") &&
          result.stdout.includes("installed"),
        "doctor should verify SDK is installed"
      );
    });
  });

  describe("npx invocation simulation", () => {
    it("should support --target option with relative path", () => {
      const relativePath = ".test-relative-install";
      const absolutePath = resolve(ROOT_DIR, relativePath);

      // Clean up first
      if (existsSync(absolutePath)) {
        rmSync(absolutePath, { recursive: true, force: true });
      }

      try {
        const result = spawnSync(
          "node",
          [
            resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
            "install",
            "--target",
            relativePath,
          ],
          {
            cwd: ROOT_DIR,
            encoding: "utf-8",
          }
        );

        assert.strictEqual(
          result.status,
          0,
          "install with relative path should succeed"
        );
        assert.strictEqual(
          existsSync(resolve(absolutePath, "skills/architect/SKILL.md")),
          true,
          "SKILL.md should exist at relative path"
        );
      } finally {
        // Clean up
        if (existsSync(absolutePath)) {
          rmSync(absolutePath, { recursive: true, force: true });
        }
      }
    });

    it("should support -t shorthand for --target", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "install",
          "-t",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.strictEqual(result.status, 0, "install with -t should succeed");
      assert.strictEqual(
        existsSync(resolve(TEST_TARGET, "skills/architect/SKILL.md")),
        true,
        "SKILL.md should exist"
      );
    });

    it("should use default target (./.claude) when --target not specified", () => {
      const defaultTarget = resolve(ROOT_DIR, ".claude");

      // Clean up first
      if (existsSync(defaultTarget)) {
        rmSync(defaultTarget, { recursive: true, force: true });
      }

      try {
        const result = spawnSync(
          "node",
          [resolve(ROOT_DIR, "skills/architect/dist/cli.js"), "install"],
          {
            cwd: ROOT_DIR,
            encoding: "utf-8",
          }
        );

        assert.strictEqual(
          result.status,
          0,
          "install with default target should succeed"
        );
        assert.strictEqual(
          existsSync(resolve(defaultTarget, "skills/architect/SKILL.md")),
          true,
          "SKILL.md should exist at default target"
        );
      } finally {
        // Clean up
        if (existsSync(defaultTarget)) {
          rmSync(defaultTarget, { recursive: true, force: true });
        }
      }
    });
  });

  describe("uninstall verification", () => {
    beforeEach(() => {
      if (existsSync(TEST_TARGET)) {
        rmSync(TEST_TARGET, { recursive: true, force: true });
      }
      // Install first
      spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "install",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );
    });

    it("should run uninstall command successfully", () => {
      const result = spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "uninstall",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.strictEqual(result.status, 0, "uninstall should succeed");
    });

    it("should remove skill directory after uninstall", () => {
      spawnSync(
        "node",
        [
          resolve(ROOT_DIR, "skills/architect/dist/cli.js"),
          "uninstall",
          "--target",
          TEST_TARGET,
        ],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.strictEqual(
        existsSync(resolve(TEST_TARGET, "skills/architect")),
        false,
        "skills/architect directory should be removed"
      );
    });
  });

  describe("help and version commands", () => {
    it("should display help message", () => {
      const result = spawnSync(
        "node",
        [resolve(ROOT_DIR, "skills/architect/dist/cli.js"), "help"],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.strictEqual(result.status, 0, "help command should succeed");
      assert.ok(
        result.stdout.includes("install"),
        "help should mention install"
      );
      assert.ok(
        result.stdout.includes("uninstall"),
        "help should mention uninstall"
      );
      assert.ok(result.stdout.includes("doctor"), "help should mention doctor");
    });

    it("should display version", () => {
      const result = spawnSync(
        "node",
        [resolve(ROOT_DIR, "skills/architect/dist/cli.js"), "version"],
        {
          cwd: ROOT_DIR,
          encoding: "utf-8",
        }
      );

      assert.strictEqual(result.status, 0, "version command should succeed");
      assert.ok(
        result.stdout.includes("architect-skill"),
        "version should include CLI name"
      );
    });
  });
});
