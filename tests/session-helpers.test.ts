/**
 * Tests for agent session helper utilities (PRD Section 2.2).
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Path to SDK source files for validation
const SDK_SRC = join(import.meta.dirname, "..", "sdk", "src");
const SESSION_HELPERS_PATH = join(SDK_SRC, "session-helpers.ts");
const INDEX_PATH = join(SDK_SRC, "index.ts");

describe("Session Helpers Module Structure", () => {
  it("session-helpers.ts exists", () => {
    assert.strictEqual(existsSync(SESSION_HELPERS_PATH), true);
  });

  it("session-helpers.ts exports getOrCreateAgent function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export async function getOrCreateAgent"));
  });

  it("session-helpers.ts exports listAgents function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export function listAgents"));
  });

  it("session-helpers.ts exports listAgentsAsync function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export async function listAgentsAsync"));
  });

  it("session-helpers.ts exports resetWorkspace function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export function resetWorkspace"));
  });

  it("session-helpers.ts exports agentExists function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export function agentExists"));
  });

  it("session-helpers.ts exports agentExistsAsync function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export async function agentExistsAsync"));
  });

  it("session-helpers.ts exports getAgentInfo function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export function getAgentInfo"));
  });

  it("session-helpers.ts exports getAgentInfoAsync function", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export async function getAgentInfoAsync"));
  });
});

describe("Session Helpers Type Exports", () => {
  it("exports AgentInfo interface", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export interface AgentInfo"));
  });

  it("AgentInfo has name field", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface AgentInfo[\s\S]*?name:\s*string/.test(content));
  });

  it("AgentInfo has systemPromptPreview field", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface AgentInfo[\s\S]*?systemPromptPreview:\s*string/.test(content));
  });

  it("AgentInfo has hasSession field", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface AgentInfo[\s\S]*?hasSession:\s*boolean/.test(content));
  });

  it("AgentInfo has sessionId field", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface AgentInfo[\s\S]*?sessionId\?:\s*string/.test(content));
  });

  it("AgentInfo has createdAt field", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface AgentInfo[\s\S]*?createdAt\?:\s*string/.test(content));
  });

  it("AgentInfo has lastUsedAt field", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface AgentInfo[\s\S]*?lastUsedAt\?:\s*string/.test(content));
  });

  it("exports ListAgentsOptions interface", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export interface ListAgentsOptions"));
  });

  it("exports GetOrCreateAgentOptions interface", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("export interface GetOrCreateAgentOptions"));
  });

  it("GetOrCreateAgentOptions extends AgentDefineOptions", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("interface GetOrCreateAgentOptions extends AgentDefineOptions"));
  });

  it("GetOrCreateAgentOptions has updatePrompt option", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/interface GetOrCreateAgentOptions[\s\S]*?updatePrompt\?:\s*boolean/.test(content));
  });
});

describe("SDK Index Exports", () => {
  it("index.ts exports getOrCreateAgent", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("getOrCreateAgent"));
  });

  it("index.ts exports listAgents", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("listAgents"));
  });

  it("index.ts exports listAgentsAsync", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("listAgentsAsync"));
  });

  it("index.ts exports resetWorkspace", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("resetWorkspace"));
  });

  it("index.ts exports agentExists", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("agentExists"));
  });

  it("index.ts exports agentExistsAsync", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("agentExistsAsync"));
  });

  it("index.ts exports getAgentInfo", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("getAgentInfo"));
  });

  it("index.ts exports getAgentInfoAsync", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("getAgentInfoAsync"));
  });

  it("index.ts exports AgentInfo type", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("type AgentInfo"));
  });

  it("index.ts exports ListAgentsOptions type", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("type ListAgentsOptions"));
  });

  it("index.ts exports GetOrCreateAgentOptions type", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("type GetOrCreateAgentOptions"));
  });

  it("index.ts imports from session-helpers.js", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes('from "./session-helpers.js"'));
  });

  it("index.ts has PRD Section 2.2 comment", () => {
    const content = readFileSync(INDEX_PATH, "utf-8");
    assert.ok(content.includes("PRD Section 2.2"));
  });
});

describe("getOrCreateAgent Function", () => {
  it("function signature includes name parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getOrCreateAgent\(\s*name:\s*string/.test(content));
  });

  it("function signature includes systemPrompt parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getOrCreateAgent\([\s\S]*?systemPrompt:\s*string/.test(content));
  });

  it("function signature includes optional options parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getOrCreateAgent\([\s\S]*?options\?:\s*GetOrCreateAgentOptions/.test(content));
  });

  it("returns Promise<Agent>", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getOrCreateAgent[\s\S]*?:\s*Promise<Agent>/.test(content));
  });

  it("uses Agent.resume for existing agents", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("Agent.resume"));
  });

  it("uses Agent.define for new agents", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("Agent.define"));
  });

  it("checks for existing agent in state", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("state.agents[name]"));
  });

  it("respects updatePrompt option", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("updatePrompt"));
  });

  it("has JSDoc documentation", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/\/\*\*[\s\S]*?Gets an existing agent or creates a new one/.test(content));
  });

  it("has example in JSDoc", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    // Check for @example tag near getOrCreateAgent
    const getOrCreateSection = content.split("export async function getOrCreateAgent")[0];
    const lastDocComment = getOrCreateSection.lastIndexOf("/**");
    const docComment = getOrCreateSection.slice(lastDocComment);
    assert.ok(docComment.includes("@example"));
  });
});

describe("listAgents Function", () => {
  it("function signature includes optional options parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function listAgents\(\s*options\?:\s*ListAgentsOptions\)/.test(content));
  });

  it("returns AgentInfo[]", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function listAgents[\s\S]*?:\s*AgentInfo\[\]/.test(content));
  });

  it("uses readStateSync", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("readStateSync"));
  });

  it("sorts agents by name", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("sort"));
    assert.ok(content.includes("localeCompare"));
  });

  it("has JSDoc documentation", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/\/\*\*[\s\S]*?Lists all agents defined in a workspace/.test(content));
  });

  it("has example in JSDoc", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    // Check for @example tag near listAgents
    assert.ok(/\/\*\*[\s\S]*?@example[\s\S]*?listAgents\(\)/.test(content));
  });
});

describe("listAgentsAsync Function", () => {
  it("returns Promise<AgentInfo[]>", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function listAgentsAsync[\s\S]*?:\s*Promise<AgentInfo\[\]>/.test(content));
  });

  it("uses readState (async)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    // Find the listAgentsAsync function and check it uses await readState
    const funcMatch = content.match(/async function listAgentsAsync[\s\S]*?(?=export|$)/);
    assert.ok(funcMatch !== null);
    assert.ok(funcMatch[0].includes("await readState"));
  });
});

describe("resetWorkspace Function", () => {
  it("returns boolean", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function resetWorkspace[\s\S]*?:\s*boolean/.test(content));
  });

  it("calls deleteWorkspace", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("return deleteWorkspace"));
  });

  it("accepts optional workspaceKey parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function resetWorkspace\(\s*workspaceKey\?:\s*string\)/.test(content));
  });

  it("has JSDoc documentation", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/\/\*\*[\s\S]*?Resets a workspace by deleting it/.test(content));
  });

  it("is documented as alias for deleteWorkspace", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/alias for deleteWorkspace/i.test(content));
  });
});

describe("agentExists Function", () => {
  it("function signature includes name parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function agentExists\(\s*name:\s*string/.test(content));
  });

  it("function signature includes optional workspaceKey parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function agentExists\([\s\S]*?workspaceKey\?:\s*string/.test(content));
  });

  it("returns boolean", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function agentExists[\s\S]*?:\s*boolean/.test(content));
  });

  it("checks agent in state.agents", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    // Find the agentExists function
    const funcMatch = content.match(/export function agentExists[\s\S]*?(?=export|$)/);
    assert.ok(funcMatch !== null);
    assert.ok(/name\s+in\s+state\.agents/.test(funcMatch[0]));
  });

  it("has JSDoc documentation", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/\/\*\*[\s\S]*?Checks if an agent exists/.test(content));
  });
});

describe("agentExistsAsync Function", () => {
  it("returns Promise<boolean>", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function agentExistsAsync[\s\S]*?:\s*Promise<boolean>/.test(content));
  });

  it("uses readState (async)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    const funcMatch = content.match(/async function agentExistsAsync[\s\S]*?(?=export|$)/);
    assert.ok(funcMatch !== null);
    assert.ok(funcMatch[0].includes("await readState"));
  });
});

describe("getAgentInfo Function", () => {
  it("function signature includes name parameter", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getAgentInfo\(\s*name:\s*string/.test(content));
  });

  it("returns AgentInfo | null", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getAgentInfo[\s\S]*?:\s*AgentInfo\s*\|\s*null/.test(content));
  });

  it("returns null if agent doesn't exist", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    const funcMatch = content.match(/export function getAgentInfo[\s\S]*?(?=export|$)/);
    assert.ok(funcMatch !== null);
    assert.ok(funcMatch[0].includes("return null"));
  });

  it("has JSDoc documentation", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/\/\*\*[\s\S]*?Gets information about a specific agent/.test(content));
  });
});

describe("getAgentInfoAsync Function", () => {
  it("returns Promise<AgentInfo | null>", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/function getAgentInfoAsync[\s\S]*?:\s*Promise<AgentInfo\s*\|\s*null>/.test(content));
  });
});

describe("AgentInfo Conversion", () => {
  it("truncates long system prompts in preview", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("slice(0, 97)"));
    assert.ok(content.includes('+ "..."'));
  });

  it("checks prompt length before truncation", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("length > 100"));
  });

  it("preserves full systemPrompt in AgentInfo", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("systemPrompt: agentState.systemPrompt"));
  });

  it("sets hasSession based on sessionId presence", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("hasSession: !!agentState.sessionId"));
  });
});

describe("Module Documentation", () => {
  it("has module JSDoc comment", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/\/\*\*[\s\S]*?@module/.test(content));
  });

  it("describes purpose of session helpers", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/Agent session helper utilities/i.test(content));
  });

  it("mentions getOrCreateAgent pattern", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/Resume if exists, define if not/i.test(content));
  });

  it("mentions listAgents purpose", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(/See what agents are defined/i.test(content));
  });
});

describe("PRD Section 2.2 Compliance", () => {
  it("implements getOrCreateAgent (PRD: getOrCreateAgent)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("getOrCreateAgent"));
  });

  it("implements listAgents (PRD: listAgents)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("listAgents"));
  });

  it("implements resetWorkspace (PRD: resetWorkspace)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("resetWorkspace"));
  });

  it("defers exportSession to later (not implemented)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(!content.includes("export function exportSession"));
    assert.ok(!content.includes("export async function exportSession"));
  });

  it("defers importSession to later (not implemented)", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(!content.includes("export function importSession"));
    assert.ok(!content.includes("export async function importSession"));
  });
});

describe("Integration with Existing Code", () => {
  it("imports Agent from agent.js", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("import { Agent"));
    assert.ok(content.includes('from "./agent.js"'));
  });

  it("imports AgentDefineOptions from agent.js", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("type AgentDefineOptions"));
  });

  it("imports readState from state.js", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("readState"));
    assert.ok(content.includes('from "./state.js"'));
  });

  it("imports readStateSync from state.js", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("readStateSync"));
  });

  it("imports deleteWorkspace from state.js", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("deleteWorkspace"));
  });

  it("imports AgentState type from state.js", () => {
    const content = readFileSync(SESSION_HELPERS_PATH, "utf-8");
    assert.ok(content.includes("type AgentState"));
  });
});
