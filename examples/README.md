# Examples

This directory contains runnable TypeScript workflow scripts demonstrating the Architect SDK.

## Prerequisites

- Node.js >= 18.0.0
- pnpm (for workspace management)
- Valid Claude API credentials (via `ANTHROPIC_API_KEY` environment variable)

## Running Examples

From the repository root:

```bash
# Install dependencies
pnpm install

# Run an example
npx tsx examples/<example-name>.ts
```

## Available Examples

### 01-hello.ts

Basic hello world demonstrating `Agent.define()` and `.run()`.

```bash
# Run with default prompt
npx tsx examples/01-hello.ts

# Run with custom prompt
npx tsx examples/01-hello.ts "Hello! What's 2 + 2?"
```

### 02-define-planner.ts

Defines a planner agent and seeds its memory with project context. This demonstrates the first half of "notebook semantics" - creating an agent and giving it information to remember.

```bash
npx tsx examples/02-define-planner.ts
```

### 03-resume-planner.ts

Resumes the planner agent from a previous session and asks it to recall seeded memory. This demonstrates the second half of "notebook semantics" - resuming an agent in a separate process and verifying context persistence.

```bash
# Run after 02-define-planner.ts
npx tsx examples/03-resume-planner.ts
```

### Running the notebook semantics demonstration

To verify state persistence across process runs:

```bash
# 1. Define the planner and seed its memory
npx tsx examples/02-define-planner.ts

# 2. Resume in a new process and recall the context
npx tsx examples/03-resume-planner.ts

# 3. (Optional) Reset and try again
rm -rf .architect/workspaces/default
npx tsx examples/02-define-planner.ts
npx tsx examples/03-resume-planner.ts
```

### 04-sequential-swarm.ts

Demonstrates a multi-agent "swarm" pattern running **sequentially**:
- Three "explorer" agents analyze different parts of the codebase one at a time
- A "merger" agent synthesizes their findings

```bash
npx tsx examples/04-sequential-swarm.ts
```

### 05-parallel-swarm.ts

Demonstrates the same swarm pattern running in **parallel** using the `runParallelAgents` library utility:
- Three explorers run concurrently via the SDK's built-in parallel execution
- Achieves significant time savings over sequential execution
- Uses `onAgentComplete` callback for progress tracking

```bash
npx tsx examples/05-parallel-swarm.ts
```

### Sequential vs Parallel comparison

Run both examples to see the timing difference:

```bash
# Sequential: explorers run one after another
npx tsx examples/04-sequential-swarm.ts

# Parallel: explorers run concurrently
npx tsx examples/05-parallel-swarm.ts
```

The parallel version uses the `runParallelAgents()` utility from the SDK, which spawns separate Node.js processes for each explorer agent internally. The API is simple:

```typescript
import { runParallelAgents } from "claude-swarm-code";

const results = await runParallelAgents([
  { name: "agent-1", systemPrompt: "...", prompt: "..." },
  { name: "agent-2", systemPrompt: "...", prompt: "..." },
]);
```

This pattern is useful when you have multiple independent analysis tasks.

### 06-research-agent.ts

Demonstrates the `ResearchAgent` pre-built agent pattern:
- Automatically analyzes prompt complexity to determine how many explorers to spawn
- Generates focused sub-topics for each explorer
- Runs explorers in parallel
- Synthesizes findings via a merger agent
- Reports timing metrics including parallel efficiency

```bash
# Run with default research question
npx tsx examples/06-research-agent.ts

# Run with custom question
npx tsx examples/06-research-agent.ts "How does authentication work in this codebase?"
```

The `ResearchAgent` provides a high-level API that handles all the orchestration internally:

```typescript
import { ResearchAgent } from "claude-swarm-code";

const researcher = new ResearchAgent({
  maxExplorers: 5,          // Maximum parallel explorers
  explorerModel: "haiku",   // Fast model for exploration
  mergerModel: "sonnet",    // Better model for synthesis
  depthVsBreadth: 0.5,      // Balance between depth and breadth
});

const result = await researcher.research(
  "How does authentication work in this codebase?"
);

console.log(result.response);           // Synthesized answer
console.log(result.explorerCount);      // Number of explorers used
console.log(result.timeSaved);          // Milliseconds saved via parallelization
```

## Notes

- Examples use the local `claude-swarm-code` SDK package via pnpm workspaces
- Agent state persists in `.architect/workspaces/default/session.json`
- To reset agent state, delete the `.architect/` directory
