/**
 * Acceptance test 8: v0 boundary verification
 *
 * Verifies that v0 stays within scope:
 * - No Redis dependency introduced
 * - No new tool registry/MCP wiring beyond SDK
 * - No additional orchestration abstraction layer beyond minimal Agent wrapper
 * - Roadmap captured only in docs/ROADMAP.md
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import assert from "node:assert";
import { test, describe } from "node:test";

const ROOT_DIR = resolve(import.meta.dirname, "..");

describe("Task 8: v0 boundary verification", () => {
  describe("No Redis dependency", () => {
    test("package.json has no Redis dependency", () => {
      const pkgPath = join(ROOT_DIR, "package.json");
      const content = readFileSync(pkgPath, "utf-8");
      const pkg = JSON.parse(content);

      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      };

      const redisPackages = Object.keys(allDeps).filter(
        (name) =>
          name.includes("redis") || name.includes("ioredis") || name.includes("bull")
      );

      assert.strictEqual(
        redisPackages.length,
        0,
        `Found Redis-related packages: ${redisPackages.join(", ")}`
      );
    });

    test("sdk/package.json has no Redis dependency", () => {
      const pkgPath = join(ROOT_DIR, "sdk/package.json");
      const content = readFileSync(pkgPath, "utf-8");
      const pkg = JSON.parse(content);

      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      };

      const redisPackages = Object.keys(allDeps).filter(
        (name) =>
          name.includes("redis") || name.includes("ioredis") || name.includes("bull")
      );

      assert.strictEqual(
        redisPackages.length,
        0,
        `Found Redis-related packages in SDK: ${redisPackages.join(", ")}`
      );
    });

    test("skills/architect/package.json has no Redis dependency", () => {
      const pkgPath = join(ROOT_DIR, "skills/architect/package.json");
      const content = readFileSync(pkgPath, "utf-8");
      const pkg = JSON.parse(content);

      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      };

      const redisPackages = Object.keys(allDeps).filter(
        (name) =>
          name.includes("redis") || name.includes("ioredis") || name.includes("bull")
      );

      assert.strictEqual(
        redisPackages.length,
        0,
        `Found Redis-related packages in skill: ${redisPackages.join(", ")}`
      );
    });

    test("SDK source files do not import Redis", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(sdkSrcDir, file), "utf-8");
        assert.ok(
          !content.toLowerCase().includes("import") ||
            !content.toLowerCase().includes("redis"),
          `SDK file ${file} should not import Redis`
        );
      }
    });
  });

  describe("No tool registry/MCP wiring beyond SDK", () => {
    test("SDK does not define custom tool registry", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(sdkSrcDir, file), "utf-8");
        assert.ok(
          !content.includes("toolRegistry") && !content.includes("ToolRegistry"),
          `SDK file ${file} should not define tool registry`
        );
      }
    });

    test("SDK does not define MCP server wiring", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(sdkSrcDir, file), "utf-8");
        const hasMcpSetup =
          content.includes("McpServer") &&
          (content.includes("new McpServer") || content.includes("extends McpServer"));
        assert.ok(
          !hasMcpSetup,
          `SDK file ${file} should not set up MCP server`
        );
      }
    });

    test("SDK only re-exports MCP types from Claude Agent SDK", () => {
      const indexPath = join(ROOT_DIR, "sdk/src/index.ts");
      const content = readFileSync(indexPath, "utf-8");

      // It's OK to re-export types from the SDK
      // But should not define new MCP infrastructure
      if (content.includes("Mcp")) {
        // Should be type exports, not implementations
        assert.ok(
          content.includes("type Mcp") || content.includes("McpServerConfig"),
          "MCP references should be type re-exports only"
        );
      }
    });
  });

  describe("No additional orchestration layer beyond Agent wrapper", () => {
    test("SDK exports minimal API surface", () => {
      const indexPath = join(ROOT_DIR, "sdk/src/index.ts");
      const content = readFileSync(indexPath, "utf-8");

      // Should export Agent class
      assert.ok(
        content.includes("export {") && content.includes("Agent"),
        "SDK should export Agent class"
      );

      // Should NOT export complex orchestration classes (post-v0 features)
      const forbiddenClasses = [
        "Workflow",
        "Pipeline",
        "Orchestrator",
        "Scheduler",
        "Channel",
        "Inspector",
      ];

      for (const className of forbiddenClasses) {
        assert.ok(
          !content.includes(`export class ${className}`) &&
            !content.includes(`export { ${className}`),
          `SDK should not export ${className} class (v0 boundary)`
        );
      }
    });

    test("SDK has expected number of source files", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      // v0 scope expanded to include:
      // - Core: index.ts, agent.ts, state.ts, utils.ts
      // - Parallel execution: parallel.ts, worker.ts
      // - Session helpers: session-helpers.ts
      // Total: 7 files + agents/ directory
      assert.ok(
        files.length <= 10,
        `SDK should have <= 10 source files, found ${files.length}: ${files.join(", ")}`
      );
    });

    test("Agent class has minimal public methods", () => {
      const agentPath = join(ROOT_DIR, "sdk/src/agent.ts");
      const content = readFileSync(agentPath, "utf-8");

      // Count public methods in the Agent class
      // Look for method declarations that are not private
      const publicStaticMethods = (content.match(/static\s+(async\s+)?\w+\s*\(/g) || []).length;
      const publicInstanceMethods = (
        content.match(/^\s+(async\s+)?(?!private\s)\w+\s*\([^)]*\)\s*:\s*\w+/gm) || []
      ).length;

      // Expected: define, resume (static), run, getSessionId (instance) = ~4 public methods
      // Allow some flexibility for helper methods
      const totalPublicMethods = publicStaticMethods + publicInstanceMethods;

      // Verify the key public methods exist
      assert.ok(content.includes("static async define"), "Agent should have define method");
      assert.ok(content.includes("static async resume"), "Agent should have resume method");
      assert.ok(content.includes("async run"), "Agent should have run method");
      assert.ok(content.includes("getSessionId"), "Agent should have getSessionId method");

      // The class should remain focused (not a god class)
      assert.ok(
        totalPublicMethods <= 15,
        `Agent class should have limited public methods for v0, found: ${totalPublicMethods}`
      );
    });
  });

  describe("Roadmap captured in docs/ROADMAP.md", () => {
    test("docs/ROADMAP.md exists", () => {
      const roadmapPath = join(ROOT_DIR, "docs/ROADMAP.md");
      assert.ok(existsSync(roadmapPath), "docs/ROADMAP.md should exist");
    });

    test("docs/ROADMAP.md contains post-v0 content", () => {
      const roadmapPath = join(ROOT_DIR, "docs/ROADMAP.md");
      const content = readFileSync(roadmapPath, "utf-8");

      assert.ok(
        content.includes("Redis") || content.includes("roadmap"),
        "ROADMAP.md should contain post-v0 content"
      );
    });

    test("docs/ROADMAP.md warns not to implement in v0", () => {
      const roadmapPath = join(ROOT_DIR, "docs/ROADMAP.md");
      const content = readFileSync(roadmapPath, "utf-8");

      assert.ok(
        content.toLowerCase().includes("do not implement") ||
          content.toLowerCase().includes("not available"),
        "ROADMAP.md should warn not to implement features in v0"
      );
    });

    test("SKILL.md mentions roadmap items", () => {
      const skillMdPath = join(ROOT_DIR, "skills/architect/skill/SKILL.md");
      const content = readFileSync(skillMdPath, "utf-8");

      assert.ok(
        content.toLowerCase().includes("roadmap") ||
          content.toLowerCase().includes("future"),
        "SKILL.md should reference roadmap items"
      );
    });

    test("docs directory only contains expected files", () => {
      const docsDir = join(ROOT_DIR, "docs");
      const files = readdirSync(docsDir);

      // v0 should only have ROADMAP.md
      assert.ok(
        files.includes("ROADMAP.md"),
        "docs should contain ROADMAP.md"
      );

      // Should not have excessive documentation for v0
      assert.ok(
        files.length <= 3,
        `docs directory should have minimal files for v0, found: ${files.join(", ")}`
      );
    });
  });

  describe("v0 scope boundaries verified", () => {
    test("no Channel class defined", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(sdkSrcDir, file), "utf-8");
        assert.ok(
          !content.includes("class Channel"),
          `SDK file ${file} should not define Channel class (post-v0 feature)`
        );
      }
    });

    test("no Workflow class defined", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(sdkSrcDir, file), "utf-8");
        assert.ok(
          !content.includes("class Workflow"),
          `SDK file ${file} should not define Workflow class (post-v0 feature)`
        );
      }
    });

    test("no Inspector class defined", () => {
      const sdkSrcDir = join(ROOT_DIR, "sdk/src");
      const files = readdirSync(sdkSrcDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(sdkSrcDir, file), "utf-8");
        assert.ok(
          !content.includes("class Inspector"),
          `SDK file ${file} should not define Inspector class (post-v0 feature)`
        );
      }
    });

    test("examples use simple Agent API only", () => {
      const examplesDir = join(ROOT_DIR, "examples");
      const files = readdirSync(examplesDir).filter((f) => f.endsWith(".ts"));

      for (const file of files) {
        const content = readFileSync(join(examplesDir, file), "utf-8");

        // Examples should only use Agent.define, Agent.resume, and .run()
        assert.ok(
          content.includes("Agent"),
          `Example ${file} should use Agent class`
        );

        // Should not use post-v0 features
        const postV0Features = ["Channel", "Workflow", "Inspector", "Redis"];
        for (const feature of postV0Features) {
          assert.ok(
            !content.includes(feature),
            `Example ${file} should not use ${feature} (post-v0 feature)`
          );
        }
      }
    });
  });
});
