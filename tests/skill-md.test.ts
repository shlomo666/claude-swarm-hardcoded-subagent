import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test, describe } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const SKILL_DIR = join(ROOT_DIR, "skills/architect/skill");
const SKILL_MD_PATH = join(SKILL_DIR, "SKILL.md");

describe("SKILL.md existence", () => {
  test("SKILL.md exists", () => {
    assert.ok(existsSync(SKILL_MD_PATH), "skills/architect/skill/SKILL.md should exist");
  });

  test(".gitkeep does not exist (replaced by SKILL.md)", () => {
    const gitkeepPath = join(SKILL_DIR, ".gitkeep");
    assert.ok(!existsSync(gitkeepPath), "skills/architect/skill/.gitkeep should not exist now that SKILL.md exists");
  });
});

describe("SKILL.md workflow script guidance", () => {
  test("focuses on generating workflow scripts", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(content.includes("workflow script"), "SKILL.md should mention workflow scripts");
    assert.ok(content.includes("Generate"), "SKILL.md should focus on generating scripts");
  });

  test("mentions running via npx tsx", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(content.includes("npx tsx"), "SKILL.md should explain running scripts via npx tsx");
  });
});

describe("SKILL.md template reference", () => {
  test("provides canonical template path", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("assets/workflow-template.ts"),
      "SKILL.md should reference the canonical template path"
    );
  });
});

describe("SKILL.md allowed tools", () => {
  test("lists minimal allowed tools", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(content.includes("Bash"), "SKILL.md should mention Bash tool");
    assert.ok(content.includes("npx"), "SKILL.md should mention npx execution");
    assert.ok(content.includes("Read"), "SKILL.md should mention Read tool");
    assert.ok(content.includes("Write"), "SKILL.md should mention Write tool");
    assert.ok(content.includes("Edit"), "SKILL.md should mention Edit tool");
  });

  test("has allowed tools section", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("## Allowed Tools") || content.includes("Allowed Tools"),
      "SKILL.md should have an Allowed Tools section"
    );
  });
});

describe("SKILL.md roadmap disclaimer", () => {
  test("states Redis and advanced orchestration are roadmap items", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(content.includes("Redis"), "SKILL.md should mention Redis");
    assert.ok(
      content.includes("roadmap") || content.includes("Roadmap"),
      "SKILL.md should mention roadmap"
    );
    assert.ok(
      content.includes("not available") || content.includes("Limitations"),
      "SKILL.md should clarify that advanced features are not available yet"
    );
  });
});

describe("SKILL.md notebook semantics", () => {
  test("explains state file location", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes(".architect/workspaces"),
      "SKILL.md should explain state file location"
    );
    assert.ok(
      content.includes("session.json"),
      "SKILL.md should mention session.json"
    );
  });

  test("explains default workspace", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("default"),
      "SKILL.md should mention default workspace"
    );
    assert.ok(
      content.includes(".architect/workspaces/default"),
      "SKILL.md should show default workspace path"
    );
  });

  test("explains environment variable overrides", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("ARCHITECT_WORKSPACE_KEY"),
      "SKILL.md should mention ARCHITECT_WORKSPACE_KEY env var"
    );
    assert.ok(
      content.includes("ARCHITECT_SESSION_FILE"),
      "SKILL.md should mention ARCHITECT_SESSION_FILE env var"
    );
  });

  test("explains agent name reuse resumes context", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("resume") || content.includes("Resume"),
      "SKILL.md should explain that reusing agent names resumes context"
    );
    assert.ok(
      content.includes("Agent.resume"),
      "SKILL.md should document Agent.resume() API"
    );
  });

  test("explains reset story", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("rm -rf ./.architect"),
      "SKILL.md should explain how to reset state"
    );
    assert.ok(
      content.includes("## Reset") || content.includes("### Reset"),
      "SKILL.md should have a reset section"
    );
  });
});

describe("SKILL.md Script 1/Script 2 example", () => {
  test("includes Agent.define() example", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Agent.define"),
      "SKILL.md should include Agent.define() example"
    );
    assert.ok(
      content.includes("planner") || content.includes('"planner"'),
      "SKILL.md should use 'planner' as example agent name"
    );
  });

  test("includes Agent.resume() example", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes('Agent.resume("planner")') || content.includes("Agent.resume('planner')"),
      "SKILL.md should include Agent.resume('planner') example"
    );
  });

  test("shows Script 1 then Script 2 pattern", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    // Check for script 1/script 2 or similar define-then-resume pattern
    const hasScriptPattern =
      (content.includes("Script 1") && content.includes("Script 2")) ||
      (content.includes("Define") && content.includes("Resume"));
    assert.ok(
      hasScriptPattern,
      "SKILL.md should demonstrate the define-then-resume pattern"
    );
  });

  test("shows npx tsx execution for examples", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    // Should show how to run the example scripts
    assert.ok(
      content.includes("npx tsx"),
      "SKILL.md should show npx tsx execution for examples"
    );
  });
});

describe("SKILL.md SDK documentation", () => {
  test("documents Agent.define() signature", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Agent.define(name, systemPrompt"),
      "SKILL.md should document Agent.define() signature"
    );
  });

  test("documents Agent.resume() signature", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Agent.resume(name)"),
      "SKILL.md should document Agent.resume() signature"
    );
  });

  test("documents .run() method", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes(".run("),
      "SKILL.md should document the .run() method"
    );
  });

  test("shows SDK import statement", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes('import { Agent } from "@shlomo/architect"'),
      "SKILL.md should show the SDK import statement"
    );
  });
});

describe("SKILL.md references section", () => {
  test("references QUICKSTART.md", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("QUICKSTART.md") || content.includes("references/QUICKSTART"),
      "SKILL.md should reference QUICKSTART.md"
    );
  });

  test("references PATTERNS.md", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("PATTERNS.md") || content.includes("references/PATTERNS"),
      "SKILL.md should reference PATTERNS.md"
    );
  });
});
