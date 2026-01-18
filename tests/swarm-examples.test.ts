/**
 * Tests for swarm example files (04-sequential-swarm.ts and 05-parallel-swarm.ts)
 */

import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const EXAMPLES_DIR = join(ROOT_DIR, "examples");
const SEQUENTIAL_PATH = join(EXAMPLES_DIR, "04-sequential-swarm.ts");
const PARALLEL_PATH = join(EXAMPLES_DIR, "05-parallel-swarm.ts");
const WORKER_PATH = join(EXAMPLES_DIR, "lib", "agent-worker.ts");
const README_PATH = join(EXAMPLES_DIR, "README.md");

// Read file contents once for all tests
const sequentialContent = existsSync(SEQUENTIAL_PATH)
  ? readFileSync(SEQUENTIAL_PATH, "utf-8")
  : "";

const parallelContent = existsSync(PARALLEL_PATH)
  ? readFileSync(PARALLEL_PATH, "utf-8")
  : "";

const workerContent = existsSync(WORKER_PATH)
  ? readFileSync(WORKER_PATH, "utf-8")
  : "";

const readmeContent = existsSync(README_PATH)
  ? readFileSync(README_PATH, "utf-8")
  : "";

// =============================================================================
// 04-sequential-swarm.ts Existence tests
// =============================================================================

test("04-sequential-swarm.ts exists in examples directory", () => {
  assert.ok(existsSync(SEQUENTIAL_PATH), "04-sequential-swarm.ts should exist");
});

test("04-sequential-swarm.ts is not empty", () => {
  assert.ok(sequentialContent.length > 0, "04-sequential-swarm.ts should have content");
});

// =============================================================================
// 04-sequential-swarm.ts Content tests
// =============================================================================

test("04-sequential-swarm.ts has a comment header", () => {
  assert.ok(
    sequentialContent.startsWith("/**"),
    "04-sequential-swarm.ts should have a JSDoc comment header"
  );
});

test("04-sequential-swarm.ts is named 'Sequential Swarm' in the header", () => {
  assert.ok(
    sequentialContent.includes("Sequential Swarm"),
    "04-sequential-swarm.ts should be named 'Sequential Swarm' in header"
  );
});

test("04-sequential-swarm.ts documents sequential execution", () => {
  assert.ok(
    sequentialContent.includes("SEQUENTIAL"),
    "04-sequential-swarm.ts should document SEQUENTIAL execution"
  );
});

test("04-sequential-swarm.ts references the parallel version for comparison", () => {
  assert.ok(
    sequentialContent.includes("05-parallel-swarm.ts"),
    "04-sequential-swarm.ts should reference 05-parallel-swarm.ts for comparison"
  );
});

test("04-sequential-swarm.ts has correct usage command", () => {
  assert.ok(
    sequentialContent.includes("npx tsx examples/04-sequential-swarm.ts"),
    "04-sequential-swarm.ts should have correct usage command"
  );
});

test("04-sequential-swarm.ts imports Agent from claude-swarm-code", () => {
  assert.ok(
    sequentialContent.includes('import { Agent } from "claude-swarm-code"'),
    "04-sequential-swarm.ts should import Agent from claude-swarm-code"
  );
});

test("04-sequential-swarm.ts defines explorer agents", () => {
  assert.ok(
    sequentialContent.includes("Agent.define"),
    "04-sequential-swarm.ts should define explorer agents"
  );
});

test("04-sequential-swarm.ts defines a merger agent", () => {
  assert.ok(
    sequentialContent.includes("merger"),
    "04-sequential-swarm.ts should define a merger agent"
  );
});

test("04-sequential-swarm.ts has timing output", () => {
  assert.ok(
    sequentialContent.includes("Timing"),
    "04-sequential-swarm.ts should have timing output"
  );
});

// =============================================================================
// 05-parallel-swarm.ts Existence tests
// =============================================================================

test("05-parallel-swarm.ts exists in examples directory", () => {
  assert.ok(existsSync(PARALLEL_PATH), "05-parallel-swarm.ts should exist");
});

test("05-parallel-swarm.ts is not empty", () => {
  assert.ok(parallelContent.length > 0, "05-parallel-swarm.ts should have content");
});

// =============================================================================
// 05-parallel-swarm.ts Content tests
// =============================================================================

test("05-parallel-swarm.ts has a comment header", () => {
  assert.ok(
    parallelContent.startsWith("/**"),
    "05-parallel-swarm.ts should have a JSDoc comment header"
  );
});

test("05-parallel-swarm.ts is named 'Parallel Swarm' in the header", () => {
  assert.ok(
    parallelContent.includes("Parallel Swarm"),
    "05-parallel-swarm.ts should be named 'Parallel Swarm' in header"
  );
});

test("05-parallel-swarm.ts documents parallel execution", () => {
  assert.ok(
    parallelContent.includes("PARALLEL"),
    "05-parallel-swarm.ts should document PARALLEL execution"
  );
});

test("05-parallel-swarm.ts references the sequential version for comparison", () => {
  assert.ok(
    parallelContent.includes("04-sequential-swarm.ts"),
    "05-parallel-swarm.ts should reference 04-sequential-swarm.ts for comparison"
  );
});

test("05-parallel-swarm.ts has correct usage command", () => {
  assert.ok(
    parallelContent.includes("npx tsx examples/05-parallel-swarm.ts"),
    "05-parallel-swarm.ts should have correct usage command"
  );
});

test("05-parallel-swarm.ts imports Agent and runParallelAgents from claude-swarm-code", () => {
  assert.ok(
    parallelContent.includes('import { Agent, runParallelAgents } from "claude-swarm-code"'),
    "05-parallel-swarm.ts should import Agent and runParallelAgents from claude-swarm-code"
  );
});

test("05-parallel-swarm.ts uses runParallelAgents library utility", () => {
  assert.ok(
    parallelContent.includes("runParallelAgents("),
    "05-parallel-swarm.ts should use runParallelAgents library utility"
  );
});

test("05-parallel-swarm.ts uses onAgentComplete callback", () => {
  assert.ok(
    parallelContent.includes("onAgentComplete"),
    "05-parallel-swarm.ts should use onAgentComplete callback for progress tracking"
  );
});

test("05-parallel-swarm.ts tracks timing for parallel comparison", () => {
  assert.ok(
    parallelContent.includes("parallelSavings"),
    "05-parallel-swarm.ts should track parallel savings timing"
  );
});

test("05-parallel-swarm.ts uses results.sumOfDurations", () => {
  assert.ok(
    parallelContent.includes("results.sumOfDurations"),
    "05-parallel-swarm.ts should use results.sumOfDurations from runParallelAgents"
  );
});

test("05-parallel-swarm.ts uses results.totalDuration", () => {
  assert.ok(
    parallelContent.includes("results.totalDuration"),
    "05-parallel-swarm.ts should use results.totalDuration from runParallelAgents"
  );
});

// =============================================================================
// lib/agent-worker.ts tests
// =============================================================================

test("lib/agent-worker.ts exists", () => {
  assert.ok(existsSync(WORKER_PATH), "lib/agent-worker.ts should exist");
});

test("lib/agent-worker.ts is not empty", () => {
  assert.ok(workerContent.length > 0, "lib/agent-worker.ts should have content");
});

test("lib/agent-worker.ts imports Agent from claude-swarm-code", () => {
  assert.ok(
    workerContent.includes('import { Agent } from "claude-swarm-code"'),
    "lib/agent-worker.ts should import Agent from claude-swarm-code"
  );
});

test("lib/agent-worker.ts reads AGENT_NAME from environment", () => {
  assert.ok(
    workerContent.includes("process.env.AGENT_NAME"),
    "lib/agent-worker.ts should read AGENT_NAME from environment"
  );
});

test("lib/agent-worker.ts reads AGENT_SYSTEM_PROMPT from environment", () => {
  assert.ok(
    workerContent.includes("process.env.AGENT_SYSTEM_PROMPT"),
    "lib/agent-worker.ts should read AGENT_SYSTEM_PROMPT from environment"
  );
});

test("lib/agent-worker.ts reads AGENT_USER_PROMPT from environment", () => {
  assert.ok(
    workerContent.includes("process.env.AGENT_USER_PROMPT"),
    "lib/agent-worker.ts should read AGENT_USER_PROMPT from environment"
  );
});

test("lib/agent-worker.ts reads AGENT_MODEL from environment", () => {
  assert.ok(
    workerContent.includes("process.env.AGENT_MODEL"),
    "lib/agent-worker.ts should read AGENT_MODEL from environment"
  );
});

test("lib/agent-worker.ts uses Agent.define", () => {
  assert.ok(
    workerContent.includes("Agent.define"),
    "lib/agent-worker.ts should use Agent.define"
  );
});

test("lib/agent-worker.ts outputs result to stdout", () => {
  assert.ok(
    workerContent.includes("console.log(result)"),
    "lib/agent-worker.ts should output result to stdout"
  );
});

// =============================================================================
// Old example files should not exist
// =============================================================================

test("04-swarm-analysis.ts (old name) should not exist", () => {
  const oldPath = join(EXAMPLES_DIR, "04-swarm-analysis.ts");
  assert.ok(
    !existsSync(oldPath),
    "04-swarm-analysis.ts (old name) should not exist"
  );
});

test("05-parallel-swarm.ts should use runParallelAgents, not manual patterns", () => {
  // Old 05-parallel-swarm.ts used writeFile to create temp scripts
  assert.ok(
    !parallelContent.includes("writeFile(tempScript"),
    "05-parallel-swarm.ts should not use temp file pattern"
  );
  // Should not manually import spawn
  assert.ok(
    !parallelContent.includes('import { spawn } from "child_process"'),
    "05-parallel-swarm.ts should not manually import spawn (uses runParallelAgents instead)"
  );
  // New version uses runParallelAgents library utility
  assert.ok(
    parallelContent.includes("runParallelAgents"),
    "05-parallel-swarm.ts should use runParallelAgents library utility"
  );
});

test("06-parallel-swarm-clean.ts (old name) should not exist", () => {
  const oldPath = join(EXAMPLES_DIR, "06-parallel-swarm-clean.ts");
  assert.ok(
    !existsSync(oldPath),
    "06-parallel-swarm-clean.ts (old name) should not exist"
  );
});

// =============================================================================
// README.md documentation tests
// =============================================================================

test("README.md documents 04-sequential-swarm.ts", () => {
  assert.ok(
    readmeContent.includes("04-sequential-swarm.ts"),
    "README.md should document 04-sequential-swarm.ts"
  );
});

test("README.md documents 05-parallel-swarm.ts", () => {
  assert.ok(
    readmeContent.includes("05-parallel-swarm.ts"),
    "README.md should document 05-parallel-swarm.ts"
  );
});

test("README.md explains sequential execution", () => {
  assert.ok(
    readmeContent.toLowerCase().includes("sequential"),
    "README.md should explain sequential execution"
  );
});

test("README.md explains parallel execution", () => {
  assert.ok(
    readmeContent.toLowerCase().includes("parallel"),
    "README.md should explain parallel execution"
  );
});

test("README.md mentions runParallelAgents for parallel execution", () => {
  assert.ok(
    readmeContent.includes("runParallelAgents"),
    "README.md should mention runParallelAgents for parallel execution"
  );
});

test("README.md has usage commands for sequential example", () => {
  assert.ok(
    readmeContent.includes("npx tsx examples/04-sequential-swarm.ts"),
    "README.md should have usage command for 04-sequential-swarm.ts"
  );
});

test("README.md has usage commands for parallel example", () => {
  assert.ok(
    readmeContent.includes("npx tsx examples/05-parallel-swarm.ts"),
    "README.md should have usage command for 05-parallel-swarm.ts"
  );
});

test("README.md does not reference old file names", () => {
  assert.ok(
    !readmeContent.includes("04-swarm-analysis.ts"),
    "README.md should not reference old 04-swarm-analysis.ts"
  );
  assert.ok(
    !readmeContent.includes("06-parallel-swarm-clean.ts"),
    "README.md should not reference old 06-parallel-swarm-clean.ts"
  );
});
