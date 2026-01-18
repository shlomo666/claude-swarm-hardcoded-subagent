# Architect Dynamic Swarm Skill

Generate and execute TypeScript workflow scripts that orchestrate multiple Claude agents with automatic state persistence.

## Quick Start

1. Generate a workflow script based on your task
2. Save it to a `.ts` file
3. Run it with `npx tsx <script>.ts`

## Canonical Template

Use the template at `assets/workflow-template.ts` as a starting point for new workflows.

## SDK API

Import the SDK in your workflow scripts:

```typescript
import { Agent } from "claude-swarm-code";
```

### Agent.define(name, systemPrompt, options?)

Creates a new agent with the given name and system prompt. The definition is persisted to the state file.

```typescript
const planner = await Agent.define(
  "planner",
  "You break down tasks into small, ordered steps. Keep it short."
);

const result = await planner.run("Analyze this codebase.");
console.log(result);
```

### Agent.resume(name)

Resumes an existing agent by name. Automatically uses the persisted session ID for context continuity.

```typescript
const planner = await Agent.resume("planner");
const result = await planner.run("Now write a detailed implementation plan.");
console.log(result);
```

## Notebook Semantics (State Persistence)

Agents persist their state automatically, similar to Jupyter Notebook cells:

- **State file location**: `./.architect/workspaces/<workspaceKey>/session.json`
- **Default workspace**: `./.architect/workspaces/default/session.json`
- **Re-using agent names**: Automatically resumes prior context
- **No manual session IDs**: The SDK handles session management internally

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ARCHITECT_WORKSPACE_KEY` | Workspace identifier for state isolation | `"default"` |
| `ARCHITECT_SESSION_FILE` | Override the state file path entirely | Computed from workspace key |

### Reset Story

To start fresh, delete the workspace directory:

```bash
rm -rf ./.architect/workspaces/default
```

Or delete all state:

```bash
rm -rf ./.architect
```

## Resume Semantics and Constraints

Understanding when and how to use `Agent.define()` vs `Agent.resume()` is critical for building robust workflows.

### When to Use Each Method

| Method | Use When | Behavior |
|--------|----------|----------|
| `Agent.define(name, prompt)` | Creating a new agent OR updating an existing agent's system prompt | Creates/updates agent definition, preserves existing sessionId if agent exists |
| `Agent.resume(name)` | Continuing a conversation with an existing agent | Loads agent state, throws error if agent doesn't exist |

### How Resume Works

When you call `Agent.resume("planner")`:

1. The SDK reads the state file (`.architect/workspaces/default/session.json`)
2. It looks up the agent by name in the `agents` record
3. It loads the persisted `sessionId` for conversation continuity
4. Subsequent `.run()` calls include the sessionId, allowing Claude to access prior conversation history

```typescript
// Script 1: Define and interact
const planner = await Agent.define("planner", "You plan tasks.");
await planner.run("Remember: we use TypeScript.");  // Creates sessionId

// Script 2: Resume with full context
const planner = await Agent.resume("planner");
await planner.run("What language do we use?");  // Claude remembers "TypeScript"
```

### Redefining Existing Agents

Calling `Agent.define()` with an existing agent name preserves the sessionId:

```typescript
// First definition
const v1 = await Agent.define("helper", "You help with tasks.");
await v1.run("Remember my name is Alice.");

// Later, update the system prompt
const v2 = await Agent.define("helper", "You help with tasks. Be concise.");
await v2.run("What's my name?");  // Claude still remembers "Alice"
```

This allows iterating on system prompts without losing conversation history.

### Resume Error Handling

`Agent.resume()` throws an error if the agent doesn't exist:

```typescript
try {
  const agent = await Agent.resume("nonexistent");
} catch (error) {
  // Error: Agent "nonexistent" not found in workspace "default"
}
```

**Pattern: Safe Resume with Fallback**

```typescript
async function getOrDefineAgent(name: string, systemPrompt: string) {
  try {
    return await Agent.resume(name);
  } catch {
    return await Agent.define(name, systemPrompt);
  }
}

const agent = await getOrDefineAgent("planner", "You plan tasks.");
```

### Constraints and Limitations

#### 1. Session Continuity Depends on Claude API

The sessionId enables Claude to recall prior conversation context, but this depends on Claude's API behavior. Very long or old sessions may have reduced recall accuracy.

**Session Staleness**: Sessions that haven't been used for extended periods (>24 hours) may have degraded recall. Use the staleness check utilities to detect potentially stale sessions:

```typescript
import { checkSessionStaleness, checkAllSessionStaleness } from "claude-swarm-code";

// Check a single agent
const result = checkSessionStaleness("planner");
if (result.isStale) {
  console.warn(result.warning);
  // Consider resetting: deleteWorkspace() or Agent.define() with fresh context
}

// Check all agents in workspace
const allResults = checkAllSessionStaleness();
const staleAgents = allResults.filter(r => r.isStale);
if (staleAgents.length > 0) {
  console.warn(`${staleAgents.length} stale sessions detected`);
}
```

**Staleness Check Result**:
| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Agent name |
| `isStale` | boolean | Whether session exceeds staleness threshold |
| `ageMs` | number \| null | Age in milliseconds since last use |
| `ageHuman` | string \| null | Human-readable age (e.g., "2 hours ago") |
| `lastUsedAt` | string \| null | ISO timestamp of last use |
| `warning` | string \| null | Warning message if stale |

**Custom Threshold**: By default, sessions >24 hours are considered stale. Customize with:

```typescript
checkSessionStaleness("planner", undefined, {
  thresholdMs: 12 * 60 * 60 * 1000,  // 12 hours
});
```

#### 2. One Agent Instance Per Name Per Workspace

Each agent name maps to exactly one persisted state within a workspace. To run the same agent logic with different contexts, use:

- Different agent names: `planner-feature-a`, `planner-feature-b`
- Different workspaces: `ARCHITECT_WORKSPACE_KEY=feature-a`

#### 3. Parallel Execution Requires Unique Names

When using `runParallelAgents`, each agent must have a unique name to avoid race conditions when writing to the state file:

```typescript
// ✓ Safe - unique names
await runParallelAgents([
  { name: "explorer-1", systemPrompt: "...", prompt: "..." },
  { name: "explorer-2", systemPrompt: "...", prompt: "..." },
]);

// ✗ Unsafe - duplicate names cause state corruption
await runParallelAgents([
  { name: "explorer", systemPrompt: "...", prompt: "Query 1" },
  { name: "explorer", systemPrompt: "...", prompt: "Query 2" },
]);
```

#### 4. Resume Mode for Parallel Agents

To resume existing agents in parallel, use the `resume: true` option:

```typescript
// Define agents first (can be in a previous script)
await Agent.define("analyst-backend", "You analyze backend code.");
await Agent.define("analyst-frontend", "You analyze frontend code.");

// Later, resume in parallel
const results = await runParallelAgents(
  [
    { name: "analyst-backend", systemPrompt: "", prompt: "Continue analysis" },
    { name: "analyst-frontend", systemPrompt: "", prompt: "Continue analysis" },
  ],
  { resume: true }
);
```

**Note**: When `resume: true`, agents that don't exist will cause errors. All agents in a batch must exist, or the batch will fail.

## Example: Define Then Resume

### Script 1: Define and seed an agent

```typescript
// 01-define-planner.ts
import { Agent } from "claude-swarm-code";

const planner = await Agent.define(
  "planner",
  "You break down tasks into small, ordered steps. Keep it short."
);

const result = await planner.run(
  "Remember: the project uses React with TypeScript and pnpm for package management."
);
console.log("Planner response:", result);
```

Run with:
```bash
npx tsx 01-define-planner.ts
```

### Script 2: Resume and continue

```typescript
// 02-resume-planner.ts
import { Agent } from "claude-swarm-code";

const planner = await Agent.resume("planner");

const result = await planner.run(
  "What tech stack does this project use? (recall from our conversation)"
);
console.log("Planner recalled:", result);
```

Run with:
```bash
npx tsx 02-resume-planner.ts
```

The planner agent will recall the React/TypeScript/pnpm context from Script 1 without any manual session handling.

## Allowed Tools

When generating workflow scripts, you have access to:

- `Bash(npx:*)` - Execute workflow scripts via `npx tsx`
- `Read` - Read files to understand the codebase
- `Write` - Create new workflow scripts
- `Edit` - Modify existing workflow scripts

## Parallel Execution

Run multiple agents in parallel using the `runParallelAgents` utility:

```typescript
import { runParallelAgents } from "claude-swarm-code";

const results = await runParallelAgents(
  [
    { name: "explorer-1", systemPrompt: "You explore codebases.", prompt: "Find auth code" },
    { name: "explorer-2", systemPrompt: "You explore codebases.", prompt: "Find API routes" },
    { name: "explorer-3", systemPrompt: "You explore codebases.", prompt: "Find tests" },
  ],
  {
    model: "haiku",  // Optional, defaults to "haiku"
    timeout: 300000, // Optional, defaults to 5 minutes
    onAgentComplete: (result) => {
      console.log(`${result.name} finished in ${result.duration}ms`);
    },
  }
);

console.log(`Total time: ${results.totalDuration}ms`);
console.log(`Sum of durations: ${results.sumOfDurations}ms`);
console.log(`Time saved: ${results.sumOfDurations - results.totalDuration}ms`);
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `model` | string | `"haiku"` | Model to use for agents |
| `timeout` | number | `300000` | Timeout per agent in ms |
| `continueOnError` | boolean | `false` | Continue if an agent fails |
| `resume` | boolean | `false` | Resume existing agents instead of defining new ones |
| `onAgentComplete` | function | - | Callback when each agent completes |

### Important: Unique Names Required

Each parallel agent must have a unique name to avoid race conditions:

```typescript
// ✓ Correct - unique names
const tasks = [
  { name: "explorer-1", systemPrompt: "...", prompt: "..." },
  { name: "explorer-2", systemPrompt: "...", prompt: "..." },
];

// ✗ Wrong - duplicate names cause race conditions
const tasks = [
  { name: "explorer", systemPrompt: "...", prompt: "..." },
  { name: "explorer", systemPrompt: "...", prompt: "..." },
];
```

## Pre-built Agent Patterns

### ResearchAgent

The `ResearchAgent` is a meta-agent that orchestrates multiple parallel explorers for research tasks:

```typescript
import { ResearchAgent } from "claude-swarm-code";

const researcher = new ResearchAgent({
  maxExplorers: 5,        // Max parallel explorers (default: 5)
  explorerModel: "haiku", // Model for explorers (default: "haiku")
  mergerModel: "sonnet",  // Model for synthesis (default: "sonnet")
  depthVsBreadth: 0.5,    // 0.0 = depth, 1.0 = breadth (default: 0.5)
  context: "Additional context here...", // Optional context for explorers
  onExplorerComplete: (name, result) => {
    console.log(`${name} completed`);
  },
});

const result = await researcher.research(
  "How does authentication work in this codebase?"
);

console.log(result.response);       // Synthesized research response
console.log(result.explorerCount);  // Number of explorers spawned
console.log(result.timeSaved);      // Time saved via parallelization
```

The ResearchAgent automatically:
1. Analyzes prompt complexity to determine explorer count
2. Generates focused sub-prompts for each explorer
3. Spawns explorers in parallel
4. Merges results via a synthesis agent
5. Returns a unified response

### ResearchAgent Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxExplorers` | number | `5` | Maximum number of parallel explorers |
| `explorerModel` | string | `"haiku"` | Model for explorer agents |
| `mergerModel` | string | `"sonnet"` | Model for synthesis agent |
| `depthVsBreadth` | number | `0.5` | Exploration strategy (0.0-1.0) |
| `context` | string | - | Additional context for explorers |
| `workspaceKey` | string | - | Workspace for state persistence |
| `timeout` | number | - | Timeout for parallel execution |
| `onExplorerComplete` | function | - | Callback when each explorer completes |

## Limitations (v0)

Redis channels and advanced multi-agent orchestration are roadmap items, not available in v0. This version focuses on:

- Single-agent workflows with state persistence
- Sequential script execution via `npx tsx`
- Parallel execution via `runParallelAgents`
- Pre-built patterns like `ResearchAgent`

## References

- `references/QUICKSTART.md` - Installation and first run guide
- `references/PATTERNS.md` - Common workflow patterns

## Troubleshooting

### Agent not found error

If you see `Agent "name" not found in workspace`, the agent hasn't been defined yet. Use `Agent.define()` first, then `Agent.resume()` in subsequent scripts.

### State file corruption

If you encounter state file errors, reset by deleting the workspace:

```bash
rm -rf ./.architect/workspaces/default
```

### Session appears stale or Claude doesn't remember context

If Claude seems to have forgotten prior conversation context:

1. **Check session staleness**:
   ```typescript
   import { checkSessionStaleness } from "claude-swarm-code";

   const result = checkSessionStaleness("planner");
   console.log(`Session age: ${result.ageHuman}`);
   console.log(`Is stale: ${result.isStale}`);
   ```

2. **Reset and re-seed if stale** (sessions >24 hours may have degraded recall):
   ```typescript
   import { deleteWorkspace, Agent } from "claude-swarm-code";

   deleteWorkspace();  // Reset state
   const agent = await Agent.define("planner", "Your system prompt...");
   await agent.run("Re-seed important context here...");
   ```

3. **Touch timestamp to mark as active** (for sessions you know are still valid):
   ```typescript
   import { touchAgentTimestampSync } from "claude-swarm-code";

   touchAgentTimestampSync("planner");  // Updates lastUsedAt to now
   ```

### Authentication errors

Ensure your Claude API credentials are configured. The SDK uses the same authentication as `@anthropic-ai/claude-agent-sdk`.

### Parallel execution timeout

If parallel agents are timing out, increase the timeout option:

```typescript
const results = await runParallelAgents(tasks, {
  timeout: 600000,  // 10 minutes (default is 5 minutes)
});
```

### Parallel agent failures

By default, if one agent fails, the entire batch fails. Use `continueOnError` to allow partial success:

```typescript
const results = await runParallelAgents(tasks, {
  continueOnError: true,
});

// Check which agents succeeded
results.results.forEach((r) => {
  if (r.success) {
    console.log(`${r.name}: ${r.response}`);
  } else {
    console.error(`${r.name} failed: ${r.error}`);
  }
});
```

### Race conditions with duplicate agent names

If you see inconsistent state or missing responses in parallel execution, ensure all agent names are unique:

```typescript
// ✓ Correct - unique names
const tasks = topics.map((topic, i) => ({
  name: `explorer-${i}`,  // Unique per task
  systemPrompt: "...",
  prompt: topic,
}));

// ✗ Wrong - will cause race conditions
const tasks = topics.map((topic) => ({
  name: "explorer",  // Same name = state corruption
  systemPrompt: "...",
  prompt: topic,
}));
```

### ResearchAgent returns empty or incomplete results

If ResearchAgent produces poor results:

1. **Increase maxExplorers** for broader coverage:
   ```typescript
   new ResearchAgent({ maxExplorers: 8 });
   ```

2. **Adjust depthVsBreadth** (0.0 = deep, 1.0 = broad):
   ```typescript
   new ResearchAgent({ depthVsBreadth: 0.3 });  // More focused
   ```

3. **Add context** to guide explorers:
   ```typescript
   new ResearchAgent({
     context: "Focus on the src/auth/ directory. The codebase uses JWT tokens.",
   });
   ```

### Worker script not found

If you see "Worker script not found" errors when using `runParallelAgents`, ensure the SDK is properly built:

```bash
cd sdk && pnpm build
```

The worker script (`worker.js`) must exist in the SDK's `dist/` directory.

### tsx: command not found

Install tsx globally or use npx:

```bash
# Option 1: Install globally
npm install -g tsx

# Option 2: Use npx (recommended)
npx tsx my-workflow.ts
```

### Model rate limiting

If you hit API rate limits with parallel execution, reduce concurrency by splitting batches:

```typescript
// Instead of 10 agents at once
const allTasks = [...];  // 10 tasks

// Split into smaller batches
const batch1 = allTasks.slice(0, 5);
const batch2 = allTasks.slice(5, 10);

const results1 = await runParallelAgents(batch1);
const results2 = await runParallelAgents(batch2);
```

Or use a slower model which may have higher rate limits:

```typescript
const results = await runParallelAgents(tasks, {
  model: "haiku",  // Typically higher rate limits than sonnet/opus
});
```
