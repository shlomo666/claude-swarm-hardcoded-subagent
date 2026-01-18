# @shlomo/architect

Architect Dynamic Swarm SDK - Jupyter-style persistence for Claude Agent SDK workflows.

## Overview

This SDK provides a minimal wrapper around the Claude Agent SDK that enables "notebook semantics" - agents automatically persist their state and can be resumed across script runs without manually managing session IDs.

## Installation

This package is not published to npm. It's consumed via pnpm workspaces during development or copied alongside the skill during installation.

## v0 API

### Agent.define(name, systemPrompt, options?)

Defines a new agent with the given name and system prompt. The definition is persisted to the state file.

```ts
import { Agent } from "@shlomo/architect";

const planner = Agent.define(
  "planner",
  "You break down tasks into small, ordered steps. Keep it short."
);

await planner.run("Analyze this codebase.");
```

### Agent.resume(name)

Resumes an existing agent by name. Automatically uses the persisted session ID for context continuity.

```ts
import { Agent } from "@shlomo/architect";

await Agent.resume("planner").run("Now write a detailed implementation plan.");
```

### agent.run(prompt, options?)

Runs a prompt against the agent, streaming the response and persisting the session ID for future resumes.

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

## Dependencies

- `@anthropic-ai/claude-agent-sdk` - The official Claude Agent SDK
