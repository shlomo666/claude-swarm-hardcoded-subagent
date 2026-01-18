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

### Authentication errors

Ensure your Claude API credentials are configured. The SDK uses the same authentication as `@anthropic-ai/claude-agent-sdk`.
