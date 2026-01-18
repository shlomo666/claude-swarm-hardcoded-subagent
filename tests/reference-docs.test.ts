import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test, describe } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const REFERENCES_DIR = join(ROOT_DIR, "skills", "architect", "skill", "references");
const QUICKSTART_PATH = join(REFERENCES_DIR, "QUICKSTART.md");
const PATTERNS_PATH = join(REFERENCES_DIR, "PATTERNS.md");

// -----------------------------------------------------------------------------
// QUICKSTART.md Tests
// -----------------------------------------------------------------------------

describe("QUICKSTART.md", () => {
  test("QUICKSTART.md exists", () => {
    assert.ok(existsSync(QUICKSTART_PATH), "QUICKSTART.md should exist");
  });

  test("QUICKSTART.md is not empty", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(content.length > 0, "QUICKSTART.md should not be empty");
  });

  test("QUICKSTART.md has installation section", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("## Installation") || content.includes("# Installation"),
      "QUICKSTART.md should have an installation section"
    );
  });

  test("QUICKSTART.md documents npx install command", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("npx") && content.includes("install"),
      "QUICKSTART.md should document the npx install command"
    );
  });

  test("QUICKSTART.md documents running templates", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("npx tsx"),
      "QUICKSTART.md should document running scripts with npx tsx"
    );
  });

  test("QUICKSTART.md documents state file location", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes(".architect/workspaces") && content.includes("session.json"),
      "QUICKSTART.md should document state file location"
    );
  });

  test("QUICKSTART.md documents default workspace", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("default") && content.includes("workspace"),
      "QUICKSTART.md should mention default workspace"
    );
  });

  test("QUICKSTART.md has reset story section", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("## Reset") || content.includes("reset") || content.includes("Reset Story"),
      "QUICKSTART.md should have a reset section"
    );
  });

  test("QUICKSTART.md documents rm -rf for reset", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("rm -rf") && content.includes(".architect"),
      "QUICKSTART.md should document rm -rf for reset"
    );
  });

  test("QUICKSTART.md has troubleshooting section", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("## Troubleshooting") || content.includes("# Troubleshooting"),
      "QUICKSTART.md should have a troubleshooting section"
    );
  });

  test("QUICKSTART.md documents Agent not found error", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("Agent not found") || content.includes("agent not found"),
      "QUICKSTART.md should document 'Agent not found' error"
    );
  });

  test("QUICKSTART.md documents environment variables", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("ARCHITECT_WORKSPACE_KEY"),
      "QUICKSTART.md should document ARCHITECT_WORKSPACE_KEY"
    );
    assert.ok(
      content.includes("ARCHITECT_SESSION_FILE"),
      "QUICKSTART.md should document ARCHITECT_SESSION_FILE"
    );
  });

  test("QUICKSTART.md has prerequisites section", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("## Prerequisites") || content.includes("# Prerequisites"),
      "QUICKSTART.md should have a prerequisites section"
    );
  });

  test("QUICKSTART.md mentions Node.js requirement", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("Node.js") && content.includes("18"),
      "QUICKSTART.md should mention Node.js >= 18 requirement"
    );
  });

  test("QUICKSTART.md documents doctor command", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("doctor"),
      "QUICKSTART.md should document the doctor command"
    );
  });

  test("QUICKSTART.md references PATTERNS.md", () => {
    const content = readFileSync(QUICKSTART_PATH, "utf-8");
    assert.ok(
      content.includes("PATTERNS.md"),
      "QUICKSTART.md should reference PATTERNS.md"
    );
  });

  test("QUICKSTART.md does not have .gitkeep", () => {
    const gitkeepPath = join(REFERENCES_DIR, ".gitkeep");
    assert.ok(!existsSync(gitkeepPath), ".gitkeep should not exist now that we have real content");
  });
});

// -----------------------------------------------------------------------------
// PATTERNS.md Tests
// -----------------------------------------------------------------------------

describe("PATTERNS.md", () => {
  test("PATTERNS.md exists", () => {
    assert.ok(existsSync(PATTERNS_PATH), "PATTERNS.md should exist");
  });

  test("PATTERNS.md is not empty", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(content.length > 0, "PATTERNS.md should not be empty");
  });

  test("PATTERNS.md documents define once/resume later pattern", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    const hasDefine = content.includes("Agent.define") || content.includes("define");
    const hasResume = content.includes("Agent.resume") || content.includes("resume");
    assert.ok(
      hasDefine && hasResume,
      "PATTERNS.md should document define once/resume later pattern"
    );
  });

  test("PATTERNS.md has Define Once, Resume Later section", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("Define Once") || content.includes("Resume Later") || content.includes("define once"),
      "PATTERNS.md should have a section about Define Once, Resume Later"
    );
  });

  test("PATTERNS.md documents parallel queries pattern", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("parallel") || content.includes("Parallel"),
      "PATTERNS.md should document parallel queries pattern"
    );
  });

  test("PATTERNS.md shows runParallelAgents usage", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("runParallelAgents"),
      "PATTERNS.md should show runParallelAgents utility usage"
    );
  });

  test("PATTERNS.md documents unique names constraint for parallel execution", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("Unique Names Required") || content.includes("unique name"),
      "PATTERNS.md should document unique names constraint"
    );
  });

  test("PATTERNS.md shows race condition warning for parallel agents", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("race condition"),
      "PATTERNS.md should warn about race conditions with duplicate names"
    );
  });

  test("PATTERNS.md shows example of unique name suffix pattern", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    // Look for the pattern like `explorer-${i}` or explorer-1, explorer-2
    assert.ok(
      content.includes("explorer-") || content.includes("${i}"),
      "PATTERNS.md should show unique name suffix pattern"
    );
  });

  test("PATTERNS.md documents resume option for parallel agents", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("resume: true") || content.includes("Resume Parallel"),
      "PATTERNS.md should document resume option for parallel agents"
    );
  });

  test("PATTERNS.md documents iterating on scripts pattern", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("iterat") || content.includes("Iterat"),
      "PATTERNS.md should document iterating on scripts pattern"
    );
  });

  test("PATTERNS.md has code examples", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("```typescript") || content.includes("```ts"),
      "PATTERNS.md should have TypeScript code examples"
    );
  });

  test("PATTERNS.md shows Agent import", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes('import { Agent }') || content.includes("from \"claude-swarm-code\""),
      "PATTERNS.md should show how to import Agent"
    );
  });

  test("PATTERNS.md documents workspace isolation pattern", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("workspace") || content.includes("Workspace"),
      "PATTERNS.md should mention workspace isolation"
    );
  });

  test("PATTERNS.md shows multiple scripts example", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    // Check for numbered scripts pattern like Script 1, Script 2 or 01-, 02-
    const hasMultipleScripts =
      (content.includes("Script 1") && content.includes("Script 2")) ||
      (content.includes("01-") && content.includes("02-"));
    assert.ok(
      hasMultipleScripts,
      "PATTERNS.md should show multiple scripts example"
    );
  });

  test("PATTERNS.md documents best practices", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("Best Practice") || content.includes("best practice") || content.includes("Best Practices"),
      "PATTERNS.md should document best practices"
    );
  });

  test("PATTERNS.md mentions reset workflow", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("reset") || content.includes("Reset") || content.includes("rm -rf"),
      "PATTERNS.md should mention reset as part of iteration workflow"
    );
  });

  test("PATTERNS.md documents multi-agent patterns", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    assert.ok(
      content.includes("multi-agent") || content.includes("Multi-Agent") || content.includes("multiple agents"),
      "PATTERNS.md should document multi-agent patterns"
    );
  });

  test("PATTERNS.md has at least 3 distinct patterns", () => {
    const content = readFileSync(PATTERNS_PATH, "utf-8");
    // Count pattern headings (## Pattern or Pattern N:)
    const patternMatches = content.match(/## Pattern \d|Pattern \d:/g) || [];
    assert.ok(
      patternMatches.length >= 3,
      `PATTERNS.md should have at least 3 distinct patterns, found ${patternMatches.length}`
    );
  });
});

// -----------------------------------------------------------------------------
// Cross-reference Tests
// -----------------------------------------------------------------------------

describe("Reference docs cross-references", () => {
  test("SKILL.md references QUICKSTART.md", () => {
    const skillMdPath = join(ROOT_DIR, "skills", "architect", "skill", "SKILL.md");
    const content = readFileSync(skillMdPath, "utf-8");
    assert.ok(
      content.includes("QUICKSTART.md"),
      "SKILL.md should reference QUICKSTART.md"
    );
  });

  test("SKILL.md references PATTERNS.md", () => {
    const skillMdPath = join(ROOT_DIR, "skills", "architect", "skill", "SKILL.md");
    const content = readFileSync(skillMdPath, "utf-8");
    assert.ok(
      content.includes("PATTERNS.md"),
      "SKILL.md should reference PATTERNS.md"
    );
  });

  test("References are in references/ directory path", () => {
    const skillMdPath = join(ROOT_DIR, "skills", "architect", "skill", "SKILL.md");
    const content = readFileSync(skillMdPath, "utf-8");
    assert.ok(
      content.includes("references/QUICKSTART.md") || content.includes("references/PATTERNS.md"),
      "SKILL.md should reference docs in references/ path"
    );
  });
});
