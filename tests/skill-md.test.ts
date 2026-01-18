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
      content.includes('import { Agent } from "claude-swarm-code"'),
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

describe("SKILL.md parallel execution documentation", () => {
  test("has parallel execution section", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("## Parallel Execution"),
      "SKILL.md should have a Parallel Execution section"
    );
  });

  test("documents runParallelAgents import", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes('import { runParallelAgents } from "claude-swarm-code"'),
      "SKILL.md should show runParallelAgents import"
    );
  });

  test("shows runParallelAgents usage example", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("await runParallelAgents("),
      "SKILL.md should show runParallelAgents usage"
    );
  });

  test("documents task configuration", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("name:") && content.includes("systemPrompt:") && content.includes("prompt:"),
      "SKILL.md should document task configuration"
    );
  });

  test("documents timing metrics", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("totalDuration") && content.includes("sumOfDurations"),
      "SKILL.md should document timing metrics"
    );
  });

  test("has options table", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("| `model`") &&
      content.includes("| `timeout`") &&
      content.includes("| `continueOnError`"),
      "SKILL.md should have options table for runParallelAgents"
    );
  });

  test("documents resume option", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("| `resume`") &&
      content.includes("Resume existing agents"),
      "SKILL.md should document resume option"
    );
  });

  test("documents onAgentComplete callback", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("onAgentComplete"),
      "SKILL.md should document onAgentComplete callback"
    );
  });

  test("documents unique names requirement", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Unique Names Required"),
      "SKILL.md should document unique names requirement"
    );
  });

  test("shows unique names example", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("explorer-1") && content.includes("explorer-2"),
      "SKILL.md should show unique names example"
    );
  });

  test("warns about race conditions", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("race condition"),
      "SKILL.md should warn about race conditions with duplicate names"
    );
  });
});

describe("SKILL.md pre-built agent patterns documentation", () => {
  test("has pre-built agent patterns section", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("## Pre-built Agent Patterns"),
      "SKILL.md should have a Pre-built Agent Patterns section"
    );
  });

  test("documents ResearchAgent", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### ResearchAgent"),
      "SKILL.md should have a ResearchAgent subsection"
    );
  });

  test("shows ResearchAgent import", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes('import { ResearchAgent } from "claude-swarm-code"'),
      "SKILL.md should show ResearchAgent import"
    );
  });

  test("shows ResearchAgent instantiation", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("new ResearchAgent({"),
      "SKILL.md should show ResearchAgent instantiation"
    );
  });

  test("documents maxExplorers option", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("maxExplorers"),
      "SKILL.md should document maxExplorers option"
    );
  });

  test("documents explorerModel option", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("explorerModel"),
      "SKILL.md should document explorerModel option"
    );
  });

  test("documents mergerModel option", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("mergerModel"),
      "SKILL.md should document mergerModel option"
    );
  });

  test("documents depthVsBreadth option", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("depthVsBreadth"),
      "SKILL.md should document depthVsBreadth option"
    );
  });

  test("documents context option", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("context:") || content.includes("| `context`"),
      "SKILL.md should document context option"
    );
  });

  test("shows research() method usage", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("researcher.research("),
      "SKILL.md should show research() method usage"
    );
  });

  test("documents result properties", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("result.response") &&
      content.includes("result.explorerCount") &&
      content.includes("result.timeSaved"),
      "SKILL.md should document result properties"
    );
  });

  test("explains ResearchAgent behavior", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Analyzes prompt complexity") &&
      content.includes("parallel"),
      "SKILL.md should explain ResearchAgent behavior"
    );
  });

  test("has ResearchAgent options table", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### ResearchAgent Options"),
      "SKILL.md should have ResearchAgent Options table"
    );
  });
});

describe("SKILL.md limitations section updated", () => {
  test("mentions parallel execution in limitations", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Parallel execution via `runParallelAgents`"),
      "SKILL.md limitations should mention parallel execution"
    );
  });

  test("mentions pre-built patterns in limitations", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Pre-built patterns like `ResearchAgent`"),
      "SKILL.md limitations should mention pre-built patterns"
    );
  });
});

describe("SKILL.md resume semantics and constraints", () => {
  test("has resume semantics section", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("## Resume Semantics and Constraints"),
      "SKILL.md should have a Resume Semantics and Constraints section"
    );
  });

  test("has when to use each method table", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### When to Use Each Method"),
      "SKILL.md should have a When to Use Each Method subsection"
    );
    assert.ok(
      content.includes("| Method | Use When | Behavior |"),
      "SKILL.md should have a method comparison table"
    );
  });

  test("explains how resume works", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### How Resume Works"),
      "SKILL.md should have a How Resume Works subsection"
    );
    assert.ok(
      content.includes("reads the state file"),
      "SKILL.md should explain that resume reads state file"
    );
    assert.ok(
      content.includes("sessionId"),
      "SKILL.md should mention sessionId in resume explanation"
    );
  });

  test("explains redefining existing agents", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Redefining Existing Agents"),
      "SKILL.md should have a Redefining Existing Agents subsection"
    );
    assert.ok(
      content.includes("preserves the sessionId"),
      "SKILL.md should explain that redefining preserves sessionId"
    );
  });

  test("documents resume error handling", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Resume Error Handling"),
      "SKILL.md should have a Resume Error Handling subsection"
    );
    assert.ok(
      content.includes("throws an error"),
      "SKILL.md should explain that resume throws on nonexistent agent"
    );
  });

  test("shows safe resume with fallback pattern", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Safe Resume with Fallback"),
      "SKILL.md should show Safe Resume with Fallback pattern"
    );
    assert.ok(
      content.includes("getOrDefineAgent"),
      "SKILL.md should show getOrDefineAgent helper function"
    );
  });

  test("documents constraints and limitations", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Constraints and Limitations"),
      "SKILL.md should have a Constraints and Limitations subsection"
    );
  });

  test("explains session continuity constraint", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("Session Continuity Depends on Claude API"),
      "SKILL.md should explain session continuity constraint"
    );
    assert.ok(
      content.includes("reduced recall accuracy"),
      "SKILL.md should mention potential reduced recall"
    );
  });

  test("explains one agent per name constraint", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("One Agent Instance Per Name Per Workspace"),
      "SKILL.md should explain one agent per name constraint"
    );
  });

  test("documents parallel unique names constraint in resume section", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("#### 3. Parallel Execution Requires Unique Names"),
      "SKILL.md should document parallel unique names constraint"
    );
  });

  test("documents resume mode for parallel agents", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("#### 4. Resume Mode for Parallel Agents"),
      "SKILL.md should document resume mode for parallel agents"
    );
    assert.ok(
      content.includes("resume: true"),
      "SKILL.md should show resume: true example"
    );
  });

  test("notes batch failure behavior", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("All agents in a batch must exist"),
      "SKILL.md should note batch failure behavior for resume mode"
    );
  });
});

describe("SKILL.md troubleshooting section", () => {
  test("has troubleshooting section", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("## Troubleshooting"),
      "SKILL.md should have a Troubleshooting section"
    );
  });

  test("has agent not found error troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Agent not found error"),
      "SKILL.md should have agent not found troubleshooting"
    );
  });

  test("has state file corruption troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### State file corruption"),
      "SKILL.md should have state file corruption troubleshooting"
    );
  });

  test("has authentication errors troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Authentication errors"),
      "SKILL.md should have authentication errors troubleshooting"
    );
  });

  test("has parallel execution timeout troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Parallel execution timeout"),
      "SKILL.md should have parallel execution timeout troubleshooting"
    );
    assert.ok(
      content.includes("timeout: 600000"),
      "SKILL.md should show how to increase timeout"
    );
  });

  test("has parallel agent failures troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Parallel agent failures"),
      "SKILL.md should have parallel agent failures troubleshooting"
    );
    assert.ok(
      content.includes("continueOnError: true"),
      "SKILL.md should show continueOnError option"
    );
  });

  test("has race conditions troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Race conditions with duplicate agent names"),
      "SKILL.md should have race conditions troubleshooting"
    );
    assert.ok(
      content.includes("explorer-${i}"),
      "SKILL.md should show unique name pattern"
    );
  });

  test("has ResearchAgent troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### ResearchAgent returns empty or incomplete results"),
      "SKILL.md should have ResearchAgent troubleshooting"
    );
    assert.ok(
      content.includes("Increase maxExplorers"),
      "SKILL.md should suggest increasing maxExplorers"
    );
    assert.ok(
      content.includes("Adjust depthVsBreadth"),
      "SKILL.md should suggest adjusting depthVsBreadth"
    );
    assert.ok(
      content.includes("Add context"),
      "SKILL.md should suggest adding context"
    );
  });

  test("has worker script not found troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Worker script not found"),
      "SKILL.md should have worker script not found troubleshooting"
    );
    assert.ok(
      content.includes("pnpm build"),
      "SKILL.md should show how to build SDK"
    );
  });

  test("has tsx command not found troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### tsx: command not found"),
      "SKILL.md should have tsx command not found troubleshooting"
    );
    assert.ok(
      content.includes("npm install -g tsx"),
      "SKILL.md should show how to install tsx"
    );
  });

  test("has model rate limiting troubleshooting", () => {
    const content = readFileSync(SKILL_MD_PATH, "utf-8");
    assert.ok(
      content.includes("### Model rate limiting"),
      "SKILL.md should have model rate limiting troubleshooting"
    );
    assert.ok(
      content.includes("Split into smaller batches"),
      "SKILL.md should suggest splitting batches"
    );
  });
});
