# Architect Skill - Quick Start Guide

Get up and running with the Architect dynamic swarm skill in minutes.

## Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** (or npm/yarn)
- **Claude API credentials** configured for `@anthropic-ai/claude-agent-sdk`

## Installation

Install the skill using npx:

```bash
npx @shlomo/architect-skill install --target ./.claude
```

This installs:
- `skills/architect/SKILL.md` - Main skill documentation
- `skills/architect/references/` - Reference documentation (this file)
- `skills/architect/assets/` - Workflow templates
- `skills/architect/node_modules/@shlomo/architect/` - SDK for workflow scripts

Verify the installation:

```bash
npx @shlomo/architect-skill doctor --target ./.claude
```

## Running Your First Workflow

### 1. Copy the Template

```bash
cp ./.claude/skills/architect/assets/workflow-template.ts my-workflow.ts
```

### 2. Edit the Workflow

Open `my-workflow.ts` and customize the agent's system prompt and the task:

```typescript
import { Agent } from "@shlomo/architect";

const agent = await Agent.define(
  "my-agent",
  "You are a helpful assistant that specializes in code review."
);

const result = await agent.run("Review this function for potential bugs.");
console.log(result);
```

### 3. Run the Workflow

```bash
npx tsx my-workflow.ts
```

## State File Location

Agent state is automatically persisted to enable conversation continuity:

| Location | Description |
|----------|-------------|
| `./.architect/workspaces/default/session.json` | Default state file |
| `./.architect/workspaces/<key>/session.json` | Custom workspace (via `ARCHITECT_WORKSPACE_KEY`) |
| Custom path | Override entirely with `ARCHITECT_SESSION_FILE` |

### View Current State

```bash
cat ./.architect/workspaces/default/session.json
```

The state file contains:
- Workspace ID
- Agent definitions (name, system prompt)
- Session IDs for conversation continuity

## Reset Story

### Reset a Single Workspace

```bash
rm -rf ./.architect/workspaces/default
```

### Reset All State

```bash
rm -rf ./.architect
```

### Reset and Re-run

A common pattern when iterating on workflows:

```bash
rm -rf ./.architect/workspaces/default && npx tsx my-workflow.ts
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ARCHITECT_WORKSPACE_KEY` | Isolate state for different projects/branches | `"default"` |
| `ARCHITECT_SESSION_FILE` | Override the state file path entirely | Computed |

### Example: Multiple Workspaces

```bash
# Work on feature A
ARCHITECT_WORKSPACE_KEY=feature-a npx tsx my-workflow.ts

# Work on feature B (separate state)
ARCHITECT_WORKSPACE_KEY=feature-b npx tsx my-workflow.ts
```

## Troubleshooting

### "Agent not found" Error

**Cause**: Trying to resume an agent that doesn't exist.

**Solution**: Use `Agent.define()` first to create the agent, then `Agent.resume()` in subsequent scripts.

```typescript
// First run - define the agent
const agent = await Agent.define("planner", "You plan tasks.");

// Subsequent runs - resume the agent
const agent = await Agent.resume("planner");
```

### "tsx: command not found" Error

**Cause**: `tsx` is not installed or not in PATH.

**Solution**: Install tsx globally or use npx:

```bash
# Option 1: Install globally
npm install -g tsx

# Option 2: Use npx (recommended)
npx tsx my-workflow.ts
```

### State File Corruption

**Cause**: Manual editing or interrupted writes.

**Solution**: Reset the workspace:

```bash
rm -rf ./.architect/workspaces/default
```

### Authentication Errors

**Cause**: Claude API credentials not configured.

**Solution**: Ensure your environment has valid credentials for `@anthropic-ai/claude-agent-sdk`. Check:
- API key environment variables
- Configuration files
- OAuth setup (if applicable)

### Permission Denied Errors

**Cause**: The SDK requires certain tool permissions.

**Solution**: Ensure your Claude Code session allows:
- `Bash(npx:*)` - For running workflow scripts
- `Read`, `Write`, `Edit` - For working with files

## Uninstalling

Remove the skill:

```bash
npx @shlomo/architect-skill uninstall --target ./.claude
```

This removes the skill files but preserves your `.architect/` state directory. To remove state as well:

```bash
rm -rf ./.architect
```

## Next Steps

- Read `PATTERNS.md` for common workflow patterns
- Check `../SKILL.md` for the complete SDK API reference
- Explore `../assets/workflow-template.ts` for a canonical starting point
