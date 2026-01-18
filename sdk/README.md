# claude-swarm-code

Claude Swarm Code SDK - Jupyter-style persistence for Claude Agent SDK workflows.

## Overview

This SDK provides a minimal wrapper around the Claude Agent SDK that enables "notebook semantics" - agents automatically persist their state and can be resumed across script runs without manually managing session IDs.

## Installation

This package is not published to npm. It's consumed via pnpm workspaces during development or copied alongside the skill during installation.

---

## Full API Reference

### Agent Class

The `Agent` class is the core API for defining and running agents with automatic state persistence.

#### Agent.define(name, systemPrompt, options?)

Defines a new agent with the given name and system prompt. The definition is persisted to the state file.

```ts
import { Agent } from "claude-swarm-code";

const planner = await Agent.define(
  "planner",
  "You break down tasks into small, ordered steps. Keep it short.",
  { model: "claude-sonnet-4-5" }
);

const result = await planner.run("Analyze this codebase.");
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | Yes | Unique agent name within the workspace. Must start with a letter, contain only alphanumeric characters, dashes, and underscores. Max 64 characters. |
| `systemPrompt` | `string` | Yes | System prompt defining agent behavior |
| `options` | `AgentDefineOptions` | No | Optional configuration |

**AgentDefineOptions:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `workspaceKey` | `string` | `"default"` | Workspace key for state isolation |
| `model` | `string` | `"claude-sonnet-4-5"` | Model to use for this agent |

**Returns:** `Promise<Agent>` - Agent instance ready to run queries

**Behavior:**
- If an agent with the same name already exists, the system prompt is updated but the session ID is preserved (allowing prompt iteration while maintaining conversation history)
- Throws `Error` if name is invalid

#### Agent.resume(name, options?)

Resumes an existing agent by name. Automatically uses the persisted session ID for context continuity.

```ts
import { Agent } from "claude-swarm-code";

const planner = await Agent.resume("planner");
const result = await planner.run("Now write a detailed implementation plan.");
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | Yes | Name of the agent to resume |
| `options` | `AgentDefineOptions` | No | Optional configuration |

**Returns:** `Promise<Agent>` - Agent instance ready to run queries

**Throws:** `Error` if agent doesn't exist in the workspace

#### agent.run(prompt, options?)

Runs a prompt against the agent, streaming the response and persisting the session ID for future resumes.

```ts
const result = await agent.run("What files should I look at?", {
  model: "claude-sonnet-4-5"
});
console.log(result);
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prompt` | `string` | Yes | User prompt to send to the agent |
| `options` | `AgentRunOptions` | No | Optional query configuration |

**AgentRunOptions:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `model` | `string` | Agent's model | Model override for this query |

**Returns:** `Promise<string>` - Collected assistant text response

#### agent.getSessionId()

Gets the current session ID for this agent.

```ts
const sessionId = agent.getSessionId();
console.log(`Session: ${sessionId ?? "none"}`);
```

**Returns:** `string | undefined` - Session ID or undefined if no session exists

---

### Parallel Execution

#### runParallelAgents(tasks, options?)

Runs multiple agents in parallel using child processes.

```ts
import { runParallelAgents } from "claude-swarm-code";

const results = await runParallelAgents([
  { name: "explorer-1", systemPrompt: "Analyze code", prompt: "Find auth logic" },
  { name: "explorer-2", systemPrompt: "Find patterns", prompt: "Find API patterns" },
]);

if (results.success) {
  for (const r of results.results) {
    console.log(`${r.name}: ${r.result}`);
  }
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tasks` | `ParallelAgentTask[]` | Yes | Array of agent tasks to run |
| `options` | `RunParallelAgentsOptions` | No | Execution options |

**ParallelAgentTask:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | `string` | Yes | Agent name (must be unique) |
| `systemPrompt` | `string` | Yes | System prompt for the agent |
| `prompt` | `string` | Yes | User prompt to run |
| `model` | `string` | No | Model to use (default: `"haiku"`) |

**RunParallelAgentsOptions:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `cwd` | `string` | `process.cwd()` | Working directory for agent processes |
| `timeout` | `number` | `300000` | Timeout in ms for each agent (5 minutes) |
| `continueOnError` | `boolean` | `false` | If true, all agents run to completion even if some fail |
| `resume` | `boolean` | `false` | If true, resume existing agents instead of defining new ones |
| `onAgentComplete` | `(result: ParallelAgentResult) => void` | - | Callback invoked when an agent completes |

**Returns:** `Promise<RunParallelAgentsResult>`

**RunParallelAgentsResult:**

| Field | Type | Description |
|-------|------|-------------|
| `success` | `boolean` | Whether all agents completed successfully |
| `results` | `ParallelAgentResult[]` | Results from all agents |
| `totalDuration` | `number` | Total wall-clock time in ms |
| `sumOfDurations` | `number` | Sum of individual agent durations (for calculating parallel savings) |

**ParallelAgentResult:**

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Agent name |
| `success` | `boolean` | Whether the agent completed successfully |
| `result` | `string?` | Agent's response text (if successful) |
| `error` | `string?` | Error message (if failed) |
| `duration` | `number` | Duration in ms |

---

### ResearchAgent

A meta-agent that orchestrates multiple parallel explorers for research tasks.

```ts
import { ResearchAgent } from "claude-swarm-code";

const researcher = new ResearchAgent({
  maxExplorers: 5,
  explorerModel: "haiku",
  mergerModel: "sonnet",
});

const result = await researcher.research(
  "How does authentication work in this codebase?"
);

console.log(result.response);
console.log(`Explored ${result.explorerCount} aspects`);
console.log(`Time saved: ${result.timeSaved}ms`);
```

#### Constructor Options (ResearchAgentOptions)

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxExplorers` | `number` | `5` | Maximum number of parallel explorers |
| `explorerModel` | `string` | `"haiku"` | Model for explorer agents |
| `mergerModel` | `string` | `"sonnet"` | Model for merger/synthesis agent |
| `explorerPromptTemplate` | `string` | Built-in | Custom system prompt template (use `{topic}` placeholder) |
| `mergerSystemPrompt` | `string` | Built-in | Custom system prompt for merger |
| `workspaceKey` | `string` | `"default"` | Workspace key for state persistence |
| `context` | `string` | - | Additional context to inject into explorer prompts |
| `depthVsBreadth` | `number` | `0.5` | Range 0.0 (depth) to 1.0 (breadth) |
| `timeout` | `number` | `300000` | Timeout for parallel execution (5 minutes) |
| `onExplorerComplete` | `(name, result) => void` | - | Callback when an explorer completes |

#### researcher.research(prompt)

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prompt` | `string` | Yes | Research question or topic |

**Returns:** `Promise<ResearchResult>`

**ResearchResult:**

| Field | Type | Description |
|-------|------|-------------|
| `response` | `string` | Synthesized research response |
| `explorerResults` | `ExplorerResult[]` | Individual explorer results |
| `explorerCount` | `number` | Number of explorers spawned |
| `totalDuration` | `number` | Total duration in ms |
| `timeSaved` | `number` | Time saved via parallelization |

---

### State Management Utilities

#### readState(workspaceKey?)

Reads the workspace state from disk.

```ts
import { readState } from "claude-swarm-code";

const state = await readState("my-workspace");
console.log(state.agents);
```

#### writeState(state, workspaceKey?)

Writes the workspace state to disk (atomic write).

```ts
import { writeState, createEmptyState } from "claude-swarm-code";

const state = createEmptyState("my-workspace");
await writeState(state, "my-workspace");
```

#### deleteWorkspace(workspaceKey?)

Deletes a workspace directory and all its state.

```ts
import { deleteWorkspace } from "claude-swarm-code";

await deleteWorkspace("my-workspace");
```

#### workspaceExists(workspaceKey?)

Checks if a workspace directory exists.

```ts
import { workspaceExists } from "claude-swarm-code";

if (await workspaceExists("my-workspace")) {
  console.log("Workspace exists");
}
```

---

### Stream Utilities

Utilities for working with Claude Agent SDK message streams.

#### extractTextBlocks(message)

Extracts text content blocks from an assistant message.

```ts
import { extractTextBlocks } from "claude-swarm-code";

const texts = extractTextBlocks(assistantMessage);
console.log(texts.join(""));
```

#### captureSessionId(messages)

Captures session ID from a message stream.

```ts
import { captureSessionId, query } from "claude-swarm-code";

const messages = query({ prompt: "Hello" });
const sessionId = await captureSessionId(messages);
```

#### collectQueryResult(messages)

Collects text and session ID from a message stream in a single pass.

```ts
import { collectQueryResult, query } from "claude-swarm-code";

const messages = query({ prompt: "Hello" });
const { text, sessionId } = await collectQueryResult(messages);
```

---

## Default Tools

Agents created with this SDK have access to all Claude Code tools by default:

| Category | Tools |
|----------|-------|
| **File** | `Read`, `Edit`, `Write`, `Glob`, `Grep`, `NotebookEdit` |
| **Execution** | `Bash`, `KillShell`, `TaskOutput` |
| **Web** | `WebFetch`, `WebSearch` |
| **Agent** | `Task` (subagents) |
| **User** | `AskUserQuestion`, `TodoWrite` |
| **Config** | `Config`, `ExitPlanMode` |
| **MCP** | `Mcp`, `ListMcpResources`, `ReadMcpResource` |

### Tool Restriction Examples

To restrict tools, use the underlying `query()` function directly with tool configuration:

```ts
import { query } from "claude-swarm-code";

// Whitelist specific tools only
const response = query({
  prompt: "Read the package.json file",
  options: {
    systemPrompt: "You are a file reader.",
    tools: ["Read", "Glob"], // Only allow these tools
  },
});

// Blacklist specific tools
const response2 = query({
  prompt: "Analyze the code",
  options: {
    systemPrompt: "You are a code analyst.",
    disallowedTools: ["Bash", "Write", "Edit"], // Block these tools
  },
});

// Auto-approve tools without permission prompts
const response3 = query({
  prompt: "Search the codebase",
  options: {
    systemPrompt: "You are a search assistant.",
    allowedTools: ["Glob", "Grep", "Read"], // Auto-approve these
  },
});
```

**Tool Configuration Options:**

| Option | Type | Description |
|--------|------|-------------|
| `tools` | `string[]` | Whitelist: only allow these specific tools |
| `disallowedTools` | `string[]` | Blacklist: block these specific tools |
| `allowedTools` | `string[]` | Auto-approve: these tools don't prompt for permission |

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ARCHITECT_WORKSPACE_KEY` | Workspace identifier for state isolation | `"default"` |
| `ARCHITECT_SESSION_FILE` | Override the state file path entirely | Computed from workspace key |

## State File Location

Default: `./.architect/workspaces/<workspaceKey>/session.json`

The state file contains:
- `workspaceId`: Workspace identifier
- `agents`: Record of agent definitions with `name`, `systemPrompt`, and `sessionId`

## Reset Story

To start fresh, delete the workspace directory:

```bash
rm -rf ./.architect/workspaces/default
```

Or delete the entire state directory:

```bash
rm -rf ./.architect
```

---

## Migration Guide from @shlomo/architect

If you're migrating from the old `@shlomo/architect` package, follow these steps:

### 1. Update Import Statements

```diff
- import { Agent } from "@shlomo/architect";
+ import { Agent } from "claude-swarm-code";
```

### 2. Update Package Dependencies

```diff
// package.json
{
  "dependencies": {
-   "@shlomo/architect": "workspace:*"
+   "claude-swarm-code": "workspace:*"
  }
}
```

### 3. Update SDK Path in Skills

If you've installed the skill, the SDK path has changed:

```diff
- .claude/skills/architect/node_modules/@shlomo/architect/
+ .claude/skills/architect/node_modules/claude-swarm-code/
```

### 4. Re-install the Skill

```bash
# Uninstall old skill
npx claude-swarm-code-skill uninstall

# Install new skill
npx claude-swarm-code-skill install
```

### 5. API Compatibility

The API is fully backward compatible. All method signatures remain the same:

| Method | Status |
|--------|--------|
| `Agent.define(name, systemPrompt, options?)` | No changes |
| `Agent.resume(name, options?)` | No changes |
| `agent.run(prompt, options?)` | No changes |
| `agent.getSessionId()` | No changes |

### 6. State File Compatibility

State files are compatible between versions. Your existing agent state at `.architect/workspaces/<key>/session.json` will continue to work.

---

## Dependencies

- `@anthropic-ai/claude-agent-sdk` - The official Claude Agent SDK

## Type Exports

The SDK re-exports core types from the Claude Agent SDK:

```ts
export type {
  SDKMessage,
  SDKUserMessage,
  SDKAssistantMessage,
  SDKResultMessage,
  SDKSystemMessage,
  Query,
  Options,
  PermissionResult,
  PermissionMode,
  McpServerConfig,
  McpStdioServerConfig,
  McpSSEServerConfig,
  McpHttpServerConfig,
  AgentDefinition,
} from "@anthropic-ai/claude-agent-sdk";
```
