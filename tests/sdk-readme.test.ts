/**
 * Tests for SDK README.md documentation completeness.
 *
 * Validates that the SDK README contains:
 * - Full API reference
 * - Default tools documentation
 * - Tool restriction examples
 * - Migration guide from @shlomo/architect
 */

import { readFileSync, existsSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { describe, test, before } from "node:test";

const SDK_DIR = join(import.meta.dirname, "..", "sdk");
const README_PATH = join(SDK_DIR, "README.md");
let readmeContent: string;

before(() => {
  readmeContent = readFileSync(README_PATH, "utf-8");
});

describe("SDK README.md - File existence", () => {
  test("should exist at sdk/README.md", () => {
    assert.ok(existsSync(README_PATH), "sdk/README.md should exist");
  });

  test("should not be empty", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.length > 0, "README should not be empty");
  });
});

describe("SDK README.md - Full API Reference - Agent Class", () => {
  test("should have a Full API Reference section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("## Full API Reference"), "Should have Full API Reference section");
  });

  test("should document Agent class", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### Agent Class"), "Should document Agent class");
  });

  test("should document Agent.define() method", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### Agent.define(name, systemPrompt, options?)"), "Should document Agent.define()");
  });

  test("should document Agent.define() parameters table", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| `name` | `string` | Yes |"), "Should document name parameter");
    assert.ok(content.includes("| `systemPrompt` | `string` | Yes |"), "Should document systemPrompt parameter");
    assert.ok(content.includes("| `options` | `AgentDefineOptions` | No |"), "Should document options parameter");
  });

  test("should document AgentDefineOptions", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**AgentDefineOptions:**"), "Should document AgentDefineOptions");
    assert.ok(content.includes("| `workspaceKey` | `string` |"), "Should document workspaceKey option");
    assert.ok(content.includes("| `model` | `string` |"), "Should document model option");
  });

  test("should document Agent.resume() method", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### Agent.resume(name, options?)"), "Should document Agent.resume()");
  });

  test("should document agent.run() method", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### agent.run(prompt, options?)"), "Should document agent.run()");
  });

  test("should document AgentRunOptions", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**AgentRunOptions:**"), "Should document AgentRunOptions");
  });

  test("should document agent.getSessionId() method", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### agent.getSessionId()"), "Should document agent.getSessionId()");
  });

  test("should include code examples for Agent methods", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes('import { Agent } from "claude-swarm-code"'), "Should show Agent import");
    assert.ok(content.includes("await Agent.define("), "Should show Agent.define() example");
    assert.ok(content.includes("await Agent.resume("), "Should show Agent.resume() example");
  });
});

describe("SDK README.md - Full API Reference - Parallel Execution", () => {
  test("should have a Parallel Execution section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### Parallel Execution"), "Should have Parallel Execution section");
  });

  test("should document runParallelAgents function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### runParallelAgents(tasks, options?)"), "Should document runParallelAgents()");
  });

  test("should document ParallelAgentTask interface", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**ParallelAgentTask:**"), "Should document ParallelAgentTask");
    assert.ok(content.includes("| `name` | `string` | Yes | Agent name"), "Should document name field");
    assert.ok(content.includes("| `systemPrompt` | `string` | Yes |"), "Should document systemPrompt field");
    assert.ok(content.includes("| `prompt` | `string` | Yes |"), "Should document prompt field");
  });

  test("should document RunParallelAgentsOptions interface", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**RunParallelAgentsOptions:**"), "Should document RunParallelAgentsOptions");
    assert.ok(content.includes("| `cwd` | `string` |"), "Should document cwd option");
    assert.ok(content.includes("| `timeout` | `number` |"), "Should document timeout option");
    assert.ok(content.includes("| `continueOnError` | `boolean` |"), "Should document continueOnError option");
    assert.ok(content.includes("| `resume` | `boolean` |"), "Should document resume option");
    assert.ok(content.includes("| `onAgentComplete` |"), "Should document onAgentComplete option");
  });

  test("should document RunParallelAgentsResult interface", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**RunParallelAgentsResult:**"), "Should document RunParallelAgentsResult");
    assert.ok(content.includes("| `success` | `boolean` |"), "Should document success field");
    assert.ok(content.includes("| `results` | `ParallelAgentResult[]` |"), "Should document results field");
    assert.ok(content.includes("| `totalDuration` | `number` |"), "Should document totalDuration field");
    assert.ok(content.includes("| `sumOfDurations` | `number` |"), "Should document sumOfDurations field");
  });

  test("should include code example for runParallelAgents", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes('import { runParallelAgents } from "claude-swarm-code"'), "Should show import");
    assert.ok(content.includes("await runParallelAgents(["), "Should show usage example");
  });
});

describe("SDK README.md - Full API Reference - ResearchAgent", () => {
  test("should have a ResearchAgent section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### ResearchAgent"), "Should have ResearchAgent section");
  });

  test("should document ResearchAgentOptions", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### Constructor Options (ResearchAgentOptions)"), "Should document options");
    assert.ok(content.includes("| `maxExplorers` | `number` |"), "Should document maxExplorers");
    assert.ok(content.includes("| `explorerModel` | `string` |"), "Should document explorerModel");
    assert.ok(content.includes("| `mergerModel` | `string` |"), "Should document mergerModel");
    assert.ok(content.includes("| `depthVsBreadth` | `number` |"), "Should document depthVsBreadth");
    assert.ok(content.includes("| `context` | `string` |"), "Should document context");
  });

  test("should document researcher.research() method", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### researcher.research(prompt)"), "Should document research()");
  });

  test("should document ResearchResult interface", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**ResearchResult:**"), "Should document ResearchResult");
    assert.ok(content.includes("| `response` | `string` |"), "Should document response");
    assert.ok(content.includes("| `explorerCount` | `number` |"), "Should document explorerCount");
    assert.ok(content.includes("| `timeSaved` | `number` |"), "Should document timeSaved");
  });

  test("should include code example for ResearchAgent", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes('import { ResearchAgent } from "claude-swarm-code"'), "Should show import");
    assert.ok(content.includes("new ResearchAgent({"), "Should show constructor");
    assert.ok(content.includes("await researcher.research("), "Should show research()");
  });
});

describe("SDK README.md - Full API Reference - State Management", () => {
  test("should have a State Management Utilities section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### State Management Utilities"), "Should have State Management section");
  });

  test("should document readState function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### readState(workspaceKey?)"), "Should document readState");
  });

  test("should document writeState function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### writeState(state, workspaceKey?)"), "Should document writeState");
  });

  test("should document deleteWorkspace function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### deleteWorkspace(workspaceKey?)"), "Should document deleteWorkspace");
  });

  test("should document workspaceExists function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### workspaceExists(workspaceKey?)"), "Should document workspaceExists");
  });
});

describe("SDK README.md - Full API Reference - Stream Utilities", () => {
  test("should have a Stream Utilities section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### Stream Utilities"), "Should have Stream Utilities section");
  });

  test("should document extractTextBlocks function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### extractTextBlocks(message)"), "Should document extractTextBlocks");
  });

  test("should document captureSessionId function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### captureSessionId(messages)"), "Should document captureSessionId");
  });

  test("should document collectQueryResult function", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("#### collectQueryResult(messages)"), "Should document collectQueryResult");
  });
});

describe("SDK README.md - Default Tools Documentation", () => {
  test("should have a Default Tools section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("## Default Tools"), "Should have Default Tools section");
  });

  test("should document File tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **File** |"), "Should document File category");
    assert.ok(content.includes("`Read`"), "Should include Read tool");
    assert.ok(content.includes("`Edit`"), "Should include Edit tool");
    assert.ok(content.includes("`Write`"), "Should include Write tool");
    assert.ok(content.includes("`Glob`"), "Should include Glob tool");
    assert.ok(content.includes("`Grep`"), "Should include Grep tool");
  });

  test("should document Execution tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **Execution** |"), "Should document Execution category");
    assert.ok(content.includes("`Bash`"), "Should include Bash tool");
    assert.ok(content.includes("`KillShell`"), "Should include KillShell tool");
    assert.ok(content.includes("`TaskOutput`"), "Should include TaskOutput tool");
  });

  test("should document Web tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **Web** |"), "Should document Web category");
    assert.ok(content.includes("`WebFetch`"), "Should include WebFetch tool");
    assert.ok(content.includes("`WebSearch`"), "Should include WebSearch tool");
  });

  test("should document Agent tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **Agent** |"), "Should document Agent category");
    assert.ok(content.includes("`Task`"), "Should include Task tool");
  });

  test("should document User tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **User** |"), "Should document User category");
    assert.ok(content.includes("`AskUserQuestion`"), "Should include AskUserQuestion tool");
    assert.ok(content.includes("`TodoWrite`"), "Should include TodoWrite tool");
  });

  test("should document Config tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **Config** |"), "Should document Config category");
    assert.ok(content.includes("`Config`"), "Should include Config tool");
    assert.ok(content.includes("`ExitPlanMode`"), "Should include ExitPlanMode tool");
  });

  test("should document MCP tools category", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| **MCP** |"), "Should document MCP category");
    assert.ok(content.includes("`Mcp`"), "Should include Mcp tool");
    assert.ok(content.includes("`ListMcpResources`"), "Should include ListMcpResources tool");
    assert.ok(content.includes("`ReadMcpResource`"), "Should include ReadMcpResource tool");
  });
});

describe("SDK README.md - Tool Restriction Examples", () => {
  test("should have a Tool Restriction Examples section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### Tool Restriction Examples"), "Should have Tool Restriction Examples section");
  });

  test("should document tools whitelist option", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("// Whitelist specific tools only"), "Should show whitelist comment");
    assert.ok(content.includes('tools: ["Read", "Glob"]'), "Should show tools whitelist example");
  });

  test("should document disallowedTools blacklist option", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("// Blacklist specific tools"), "Should show blacklist comment");
    assert.ok(content.includes('disallowedTools: ["Bash", "Write", "Edit"]'), "Should show disallowedTools example");
  });

  test("should document allowedTools auto-approve option", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("// Auto-approve tools without permission prompts"), "Should show auto-approve comment");
    assert.ok(content.includes('allowedTools: ["Glob", "Grep", "Read"]'), "Should show allowedTools example");
  });

  test("should have a Tool Configuration Options table", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("**Tool Configuration Options:**"), "Should have options table header");
    assert.ok(content.includes("| `tools` | `string[]` | Whitelist"), "Should document tools option");
    assert.ok(content.includes("| `disallowedTools` | `string[]` | Blacklist"), "Should document disallowedTools option");
    assert.ok(content.includes("| `allowedTools` | `string[]` | Auto-approve"), "Should document allowedTools option");
  });

  test("should show query() import for tool restriction", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes('import { query } from "claude-swarm-code"'), "Should show query import");
  });
});

describe("SDK README.md - Migration Guide from @shlomo/architect", () => {
  test("should have a Migration Guide section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("## Migration Guide from @shlomo/architect"), "Should have Migration Guide section");
  });

  test("should document step 1: Update Import Statements", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### 1. Update Import Statements"), "Should have step 1");
    assert.ok(content.includes('- import { Agent } from "@shlomo/architect"'), "Should show old import");
    assert.ok(content.includes('+ import { Agent } from "claude-swarm-code"'), "Should show new import");
  });

  test("should document step 2: Update Package Dependencies", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### 2. Update Package Dependencies"), "Should have step 2");
    assert.ok(content.includes('-   "@shlomo/architect": "workspace:*"'), "Should show old dependency");
    assert.ok(content.includes('+   "claude-swarm-code": "workspace:*"'), "Should show new dependency");
  });

  test("should document step 3: Update SDK Path in Skills", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### 3. Update SDK Path in Skills"), "Should have step 3");
    assert.ok(content.includes("- .claude/skills/architect/node_modules/@shlomo/architect/"), "Should show old path");
    assert.ok(content.includes("+ .claude/skills/architect/node_modules/claude-swarm-code/"), "Should show new path");
  });

  test("should document step 4: Re-install the Skill", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### 4. Re-install the Skill"), "Should have step 4");
    assert.ok(content.includes("npx claude-swarm-code-skill uninstall"), "Should show uninstall command");
    assert.ok(content.includes("npx claude-swarm-code-skill install"), "Should show install command");
  });

  test("should document step 5: API Compatibility", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### 5. API Compatibility"), "Should have step 5");
    assert.ok(content.includes("fully backward compatible"), "Should mention backward compatibility");
    assert.ok(content.includes("| `Agent.define(name, systemPrompt, options?)` | No changes |"), "Should show define() compatibility");
    assert.ok(content.includes("| `Agent.resume(name, options?)` | No changes |"), "Should show resume() compatibility");
    assert.ok(content.includes("| `agent.run(prompt, options?)` | No changes |"), "Should show run() compatibility");
    assert.ok(content.includes("| `agent.getSessionId()` | No changes |"), "Should show getSessionId() compatibility");
  });

  test("should document step 6: State File Compatibility", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("### 6. State File Compatibility"), "Should have step 6");
    assert.ok(content.includes("State files are compatible between versions"), "Should mention state file compatibility");
  });
});

describe("SDK README.md - Environment Variables", () => {
  test("should document ARCHITECT_WORKSPACE_KEY", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| `ARCHITECT_WORKSPACE_KEY` |"), "Should document ARCHITECT_WORKSPACE_KEY");
    assert.ok(content.includes('| `"default"` |'), "Should show default value");
  });

  test("should document ARCHITECT_SESSION_FILE", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("| `ARCHITECT_SESSION_FILE` |"), "Should document ARCHITECT_SESSION_FILE");
  });
});

describe("SDK README.md - State File Location", () => {
  test("should document default state file path", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("`./.architect/workspaces/<workspaceKey>/session.json`"), "Should show default path");
  });

  test("should document state file contents", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("- `workspaceId`: Workspace identifier"), "Should document workspaceId");
    assert.ok(content.includes("- `agents`: Record of agent definitions"), "Should document agents record");
  });
});

describe("SDK README.md - Reset Story", () => {
  test("should document how to delete single workspace", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("rm -rf ./.architect/workspaces/default"), "Should show single workspace delete");
  });

  test("should document how to delete all state", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("rm -rf ./.architect"), "Should show full state delete");
  });
});

describe("SDK README.md - Type Exports", () => {
  test("should document type exports section", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("## Type Exports"), "Should have Type Exports section");
  });

  test("should list re-exported SDK types", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("SDKMessage"), "Should list SDKMessage");
    assert.ok(content.includes("SDKUserMessage"), "Should list SDKUserMessage");
    assert.ok(content.includes("SDKAssistantMessage"), "Should list SDKAssistantMessage");
    assert.ok(content.includes("Query"), "Should list Query");
    assert.ok(content.includes("Options"), "Should list Options");
    assert.ok(content.includes("McpServerConfig"), "Should list McpServerConfig");
    assert.ok(content.includes("AgentDefinition"), "Should list AgentDefinition");
  });
});

describe("SDK README.md - Dependencies", () => {
  test("should document Claude Agent SDK dependency", () => {
    const content = readFileSync(README_PATH, "utf-8");
    assert.ok(content.includes("@anthropic-ai/claude-agent-sdk"), "Should document Claude Agent SDK dependency");
  });
});
