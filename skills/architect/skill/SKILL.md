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

## Limitations (v0)

Redis channels and advanced multi-agent orchestration are roadmap items, not available in v0. This version focuses on:

- Single-agent workflows with state persistence
- Sequential script execution via `npx tsx`
- Manual coordination between agents (define multiple agents, run them in sequence)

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
