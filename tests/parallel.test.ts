/**
 * Tests for parallel agent execution utility (PRD Section 2.1)
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Get the project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, "..");

// -----------------------------------------------------------------------------
// Module Structure Tests
// -----------------------------------------------------------------------------

describe("parallel module structure", () => {
  it("should have parallel.ts in sdk/src/", () => {
    const filePath = join(projectRoot, "sdk", "src", "parallel.ts");
    assert.ok(existsSync(filePath), "sdk/src/parallel.ts should exist");
  });

  it("should have worker.ts in sdk/src/", () => {
    const filePath = join(projectRoot, "sdk", "src", "worker.ts");
    assert.ok(existsSync(filePath), "sdk/src/worker.ts should exist");
  });

  it("should export runParallelAgents from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export async function runParallelAgents"), "should export runParallelAgents");
  });

  it("should export runAgentProcess from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export function runAgentProcess"), "should export runAgentProcess");
  });

  it("should export getWorkerScriptPath from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export function getWorkerScriptPath"), "should export getWorkerScriptPath");
  });

  it("should export ParallelAgentTask type from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export interface ParallelAgentTask"), "should export ParallelAgentTask");
  });

  it("should export ParallelAgentResult type from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export interface ParallelAgentResult"), "should export ParallelAgentResult");
  });

  it("should export RunParallelAgentsOptions type from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export interface RunParallelAgentsOptions"), "should export RunParallelAgentsOptions");
  });

  it("should export RunParallelAgentsResult type from parallel.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("export interface RunParallelAgentsResult"), "should export RunParallelAgentsResult");
  });
});

// -----------------------------------------------------------------------------
// ParallelAgentTask Interface Tests
// -----------------------------------------------------------------------------

describe("ParallelAgentTask interface", () => {
  it("should require name field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("name: string"), "should have name field");
  });

  it("should require systemPrompt field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("systemPrompt: string"), "should have systemPrompt field");
  });

  it("should require prompt field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    // Look for the prompt field definition, not just any mention of "prompt"
    const taskInterface = content.match(/export interface ParallelAgentTask[\s\S]*?^\}/m);
    assert.ok(taskInterface && taskInterface[0].includes("prompt: string"), "should have prompt field");
  });

  it("should have optional model field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("model?: string"), "should have optional model field");
  });
});

// -----------------------------------------------------------------------------
// ParallelAgentResult Interface Tests
// -----------------------------------------------------------------------------

describe("ParallelAgentResult interface", () => {
  it("should have name field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface ParallelAgentResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("name: string"), "should have name field");
  });

  it("should have success field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface ParallelAgentResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("success: boolean"), "should have success field");
  });

  it("should have optional result field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface ParallelAgentResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("result?: string"), "should have optional result field");
  });

  it("should have optional error field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface ParallelAgentResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("error?: string"), "should have optional error field");
  });

  it("should have duration field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface ParallelAgentResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("duration: number"), "should have duration field");
  });
});

// -----------------------------------------------------------------------------
// RunParallelAgentsOptions Interface Tests
// -----------------------------------------------------------------------------

describe("RunParallelAgentsOptions interface", () => {
  it("should have optional cwd field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const optionsInterface = content.match(/export interface RunParallelAgentsOptions[\s\S]*?^\}/m);
    assert.ok(optionsInterface && optionsInterface[0].includes("cwd?: string"), "should have optional cwd field");
  });

  it("should have optional timeout field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const optionsInterface = content.match(/export interface RunParallelAgentsOptions[\s\S]*?^\}/m);
    assert.ok(optionsInterface && optionsInterface[0].includes("timeout?: number"), "should have optional timeout field");
  });

  it("should have optional continueOnError field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const optionsInterface = content.match(/export interface RunParallelAgentsOptions[\s\S]*?^\}/m);
    assert.ok(optionsInterface && optionsInterface[0].includes("continueOnError?: boolean"), "should have optional continueOnError field");
  });

  it("should have optional resume field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const optionsInterface = content.match(/export interface RunParallelAgentsOptions[\s\S]*?^\}/m);
    assert.ok(optionsInterface && optionsInterface[0].includes("resume?: boolean"), "should have optional resume field");
  });

  it("should have optional onAgentComplete callback", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const optionsInterface = content.match(/export interface RunParallelAgentsOptions[\s\S]*?^\}/m);
    assert.ok(optionsInterface && optionsInterface[0].includes("onAgentComplete?"), "should have optional onAgentComplete callback");
  });
});

// -----------------------------------------------------------------------------
// RunParallelAgentsResult Interface Tests
// -----------------------------------------------------------------------------

describe("RunParallelAgentsResult interface", () => {
  it("should have success field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface RunParallelAgentsResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("success: boolean"), "should have success field");
  });

  it("should have results array", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface RunParallelAgentsResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("results: ParallelAgentResult[]"), "should have results array");
  });

  it("should have totalDuration field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface RunParallelAgentsResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("totalDuration: number"), "should have totalDuration field");
  });

  it("should have sumOfDurations field", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    const resultInterface = content.match(/export interface RunParallelAgentsResult[\s\S]*?^\}/m);
    assert.ok(resultInterface && resultInterface[0].includes("sumOfDurations: number"), "should have sumOfDurations field");
  });
});

// -----------------------------------------------------------------------------
// Worker Script Tests
// -----------------------------------------------------------------------------

describe("worker.ts script", () => {
  it("should import Agent from agent module", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes('import { Agent } from "./agent.js"'), "should import Agent");
  });

  it("should read AGENT_NAME from environment", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes('process.env["AGENT_NAME"]'), "should read AGENT_NAME");
  });

  it("should read AGENT_SYSTEM_PROMPT from environment", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes('process.env["AGENT_SYSTEM_PROMPT"]'), "should read AGENT_SYSTEM_PROMPT");
  });

  it("should read AGENT_USER_PROMPT from environment", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes('process.env["AGENT_USER_PROMPT"]'), "should read AGENT_USER_PROMPT");
  });

  it("should read AGENT_MODEL from environment", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes('process.env["AGENT_MODEL"]'), "should read AGENT_MODEL");
  });

  it("should read AGENT_RESUME from environment", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes('process.env["AGENT_RESUME"]'), "should read AGENT_RESUME");
  });

  it("should support resume mode", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes("Agent.resume"), "should use Agent.resume when resuming");
  });

  it("should output result to stdout", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes("console.log(result)"), "should output result to stdout");
  });

  it("should exit with code 1 on missing AGENT_NAME", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes("process.exit(1)"), "should exit with code 1");
    assert.ok(content.includes("Missing required environment variable: AGENT_NAME"), "should show AGENT_NAME error");
  });

  it("should exit with code 1 on missing AGENT_USER_PROMPT", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "worker.ts"), "utf-8");
    assert.ok(content.includes("Missing required environment variable: AGENT_USER_PROMPT"), "should show AGENT_USER_PROMPT error");
  });
});

// -----------------------------------------------------------------------------
// getWorkerScriptPath Tests
// -----------------------------------------------------------------------------

describe("getWorkerScriptPath function", () => {
  it("should use fileURLToPath to resolve module path", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("fileURLToPath(import.meta.url)"), "should use fileURLToPath");
  });

  it("should return path to worker.js", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('"worker.js"'), "should return path to worker.js");
  });
});

// -----------------------------------------------------------------------------
// runAgentProcess Function Tests
// -----------------------------------------------------------------------------

describe("runAgentProcess function", () => {
  it("should spawn node process with worker script", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('spawn("node"'), "should spawn node process");
  });

  it("should set AGENT_NAME environment variable", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("AGENT_NAME: task.name"), "should set AGENT_NAME");
  });

  it("should set AGENT_SYSTEM_PROMPT environment variable", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("AGENT_SYSTEM_PROMPT: task.systemPrompt"), "should set AGENT_SYSTEM_PROMPT");
  });

  it("should set AGENT_USER_PROMPT environment variable", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("AGENT_USER_PROMPT: task.prompt"), "should set AGENT_USER_PROMPT");
  });

  it("should set AGENT_MODEL environment variable", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('AGENT_MODEL: task.model ?? "haiku"'), "should set AGENT_MODEL with default haiku");
  });

  it("should set AGENT_RESUME environment variable", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('AGENT_RESUME: resume ? "true" : "false"'), "should set AGENT_RESUME");
  });

  it("should capture stdout from worker process", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('child.stdout.on("data"'), "should capture stdout");
  });

  it("should capture stderr from worker process", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('child.stderr.on("data"'), "should capture stderr");
  });

  it("should handle process close event", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('child.on("close"'), "should handle close event");
  });

  it("should handle process error event", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('child.on("error"'), "should handle error event");
  });

  it("should support timeout option", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("timeout ?? 300000"), "should support timeout with 5 minute default");
  });

  it("should track duration", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("Date.now() - startTime"), "should track duration");
  });
});

// -----------------------------------------------------------------------------
// runParallelAgents Function Tests
// -----------------------------------------------------------------------------

describe("runParallelAgents function", () => {
  it("should handle empty tasks array", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("if (tasks.length === 0)"), "should handle empty array");
    assert.ok(content.includes("totalDuration: 0"), "should return 0 totalDuration for empty");
    assert.ok(content.includes("sumOfDurations: 0"), "should return 0 sumOfDurations for empty");
  });

  it("should start all agents in parallel", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("tasks.map((task) => runAgentProcess"), "should map tasks to processes");
  });

  it("should support continueOnError option", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("continueOnError ?? false"), "should support continueOnError with default false");
  });

  it("should calculate totalDuration", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("totalDuration"), "should calculate totalDuration");
  });

  it("should calculate sumOfDurations", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("sumOfDurations"), "should calculate sumOfDurations");
  });

  it("should call onAgentComplete callback when provided", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("options?.onAgentComplete"), "should call onAgentComplete callback");
  });

  it("should return success: true when all agents succeed", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("results.every((r) => r.success)"), "should check all successes");
  });
});

// -----------------------------------------------------------------------------
// SDK Index Exports Tests
// -----------------------------------------------------------------------------

describe("SDK index exports parallel utilities", () => {
  it("should export runParallelAgents from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("runParallelAgents"), "should export runParallelAgents");
  });

  it("should export runAgentProcess from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("runAgentProcess"), "should export runAgentProcess");
  });

  it("should export getWorkerScriptPath from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("getWorkerScriptPath"), "should export getWorkerScriptPath");
  });

  it("should export ParallelAgentTask type from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("type ParallelAgentTask"), "should export ParallelAgentTask type");
  });

  it("should export ParallelAgentResult type from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("type ParallelAgentResult"), "should export ParallelAgentResult type");
  });

  it("should export RunParallelAgentsOptions type from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("type RunParallelAgentsOptions"), "should export RunParallelAgentsOptions type");
  });

  it("should export RunParallelAgentsResult type from index.ts", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes("type RunParallelAgentsResult"), "should export RunParallelAgentsResult type");
  });

  it("should import from parallel.js module", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "index.ts"), "utf-8");
    assert.ok(content.includes('from "./parallel.js"'), "should import from parallel.js");
  });
});

// -----------------------------------------------------------------------------
// API Contract Tests (Matches PRD Section 2.1)
// -----------------------------------------------------------------------------

describe("API contract matches PRD Section 2.1", () => {
  it("should support the documented API signature", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    // Check for the desired API shape from PRD
    assert.ok(content.includes("runParallelAgents("), "should have runParallelAgents function");
    assert.ok(content.includes("tasks: ParallelAgentTask[]"), "should accept tasks array");
    assert.ok(content.includes("options?: RunParallelAgentsOptions"), "should accept optional options");
    assert.ok(content.includes("Promise<RunParallelAgentsResult>"), "should return Promise<RunParallelAgentsResult>");
  });

  it("should document model option with default haiku", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes('Defaults to "haiku"'), "should document haiku default");
  });

  it("should document timeout option with default 5 minutes", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("300000"), "should have 5 minute (300000ms) default timeout");
    assert.ok(content.includes("Defaults to 300000"), "should document timeout default");
  });

  it("should support resume mode for existing agents", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("resume?: boolean"), "should have resume option");
    assert.ok(content.includes("resume existing agents"), "should document resume functionality");
  });

  it("should bundle worker script with the package", async () => {
    const content = await readFile(join(projectRoot, "sdk", "src", "parallel.ts"), "utf-8");
    assert.ok(content.includes("bundled with the SDK"), "should document bundling");
    assert.ok(existsSync(join(projectRoot, "sdk", "src", "worker.ts")), "worker script should exist");
  });
});
