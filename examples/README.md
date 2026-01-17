# Examples

This directory contains runnable TypeScript workflow scripts demonstrating the Architect SDK.

## Prerequisites

- Node.js >= 18.0.0
- pnpm (for workspace management)

## Running Examples

From the repository root:

```bash
# Install dependencies
pnpm install

# Run an example
npx tsx examples/<example-name>.ts
```

## Available Examples

Examples will be added as part of Milestone 5 of the v0 implementation:

- `01-hello.ts` - Basic hello world demonstrating `Agent.define()` and `.run()`
- `02-define-planner.ts` - Defines a planner agent and seeds its memory
- `03-resume-planner.ts` - Resumes the planner agent from a previous session

## Notes

- Examples use the local `@shlomo/architect` SDK package via pnpm workspaces
- Agent state persists in `.architect/workspaces/default/session.json`
- To reset agent state, delete the `.architect/` directory
