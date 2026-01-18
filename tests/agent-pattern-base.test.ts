/**
 * Tests for AgentPattern - Abstract base class for building custom agent patterns.
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

// Test file paths
const SDK_SRC = join(process.cwd(), "sdk", "src");
const AGENTS_DIR = join(SDK_SRC, "agents");
const BASE_FILE = join(AGENTS_DIR, "base.ts");
const AGENTS_INDEX = join(AGENTS_DIR, "index.ts");
const SDK_INDEX = join(SDK_SRC, "index.ts");

describe("AgentPattern Module Structure", () => {
  describe("sdk/src/agents/ directory", () => {
    it("should have agents directory", () => {
      assert.strictEqual(existsSync(AGENTS_DIR), true);
    });

    it("should have base.ts file", () => {
      assert.strictEqual(existsSync(BASE_FILE), true);
    });

    it("should have index.ts file", () => {
      assert.strictEqual(existsSync(AGENTS_INDEX), true);
    });
  });

  describe("base.ts module exports", () => {
    const content = readFileSync(BASE_FILE, "utf-8");

    it("should export AgentPattern abstract class", () => {
      assert.ok(content.includes("export abstract class AgentPattern"));
    });

    it("should export AgentPatternResult interface", () => {
      assert.ok(content.includes("export interface AgentPatternResult"));
    });

    it("should export AgentPatternOptions interface", () => {
      assert.ok(content.includes("export interface AgentPatternOptions"));
    });

    it("should export WorkerResult interface", () => {
      assert.ok(content.includes("export interface WorkerResult"));
    });

    it("should export WorkerTask interface", () => {
      assert.ok(content.includes("export interface WorkerTask"));
    });

    it("should export RunWorkersOptions interface", () => {
      assert.ok(content.includes("export interface RunWorkersOptions"));
    });

    it("should export RunWorkersResult interface", () => {
      assert.ok(content.includes("export interface RunWorkersResult"));
    });
  });

  describe("agents/index.ts exports", () => {
    const content = readFileSync(AGENTS_INDEX, "utf-8");

    it("should re-export AgentPattern", () => {
      assert.ok(content.includes("AgentPattern"));
    });

    it("should re-export AgentPatternResult", () => {
      assert.ok(content.includes("AgentPatternResult"));
    });

    it("should re-export AgentPatternOptions", () => {
      assert.ok(content.includes("AgentPatternOptions"));
    });

    it("should re-export WorkerResult", () => {
      assert.ok(content.includes("WorkerResult"));
    });

    it("should re-export WorkerTask", () => {
      assert.ok(content.includes("WorkerTask"));
    });

    it("should re-export RunWorkersOptions", () => {
      assert.ok(content.includes("RunWorkersOptions"));
    });

    it("should re-export RunWorkersResult", () => {
      assert.ok(content.includes("RunWorkersResult"));
    });

    it("should have PRD Section 3.4 comment", () => {
      assert.ok(content.includes("PRD Section 3.4"));
    });
  });

  describe("sdk/src/index.ts exports", () => {
    const content = readFileSync(SDK_INDEX, "utf-8");

    it("should export from agents module", () => {
      assert.ok(content.includes('from "./agents/index.js"'));
    });

    it("should export AgentPattern", () => {
      assert.ok(content.includes("AgentPattern"));
    });

    it("should export AgentPatternResult type", () => {
      assert.ok(content.includes("type AgentPatternResult"));
    });

    it("should export AgentPatternOptions type", () => {
      assert.ok(content.includes("type AgentPatternOptions"));
    });

    it("should export WorkerResult type", () => {
      assert.ok(content.includes("type WorkerResult"));
    });

    it("should export WorkerTask type", () => {
      assert.ok(content.includes("type WorkerTask"));
    });

    it("should export RunWorkersOptions type", () => {
      assert.ok(content.includes("type RunWorkersOptions"));
    });

    it("should export RunWorkersResult type", () => {
      assert.ok(content.includes("type RunWorkersResult"));
    });

    it("should have PRD Section 3.4 comment", () => {
      assert.ok(content.includes("PRD Section 3.4"));
    });
  });
});

describe("AgentPatternResult interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have response field", () => {
    assert.ok(/response:\s*string/.test(content));
  });

  it("should have totalDuration field", () => {
    assert.ok(/totalDuration:\s*number/.test(content));
  });

  it("should have timeSaved field", () => {
    assert.ok(/timeSaved:\s*number/.test(content));
  });

  it("should document as base result interface", () => {
    assert.ok(content.includes("Base result interface for all agent patterns"));
  });
});

describe("AgentPatternOptions interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have workspaceKey option", () => {
    assert.ok(/workspaceKey\?:\s*string/.test(content));
  });

  it("should have timeout option", () => {
    assert.ok(/timeout\?:\s*number/.test(content));
  });

  it("should document default timeout as 5 minutes", () => {
    assert.ok(content.includes("Defaults to 300000 (5 minutes)"));
  });

  it("should document as base options interface", () => {
    assert.ok(content.includes("Base options interface for all agent patterns"));
  });
});

describe("WorkerResult interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have name field", () => {
    assert.ok(content.includes("WorkerResult"));
    assert.ok(/name:\s*string/.test(content));
  });

  it("should have result field", () => {
    assert.ok(/result:\s*string/.test(content));
  });

  it("should have success field", () => {
    assert.ok(/success:\s*boolean/.test(content));
  });

  it("should have duration field", () => {
    assert.ok(/duration:\s*number/.test(content));
  });

  it("should have optional error field", () => {
    assert.ok(/error\?:\s*string/.test(content));
  });
});

describe("WorkerTask interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have name field", () => {
    assert.ok(content.includes("WorkerTask"));
    // Verify it's in WorkerTask context
    const workerTaskSection = content.substring(
      content.indexOf("export interface WorkerTask"),
      content.indexOf("export interface WorkerTask") + 500
    );
    assert.ok(workerTaskSection.includes("name:"));
  });

  it("should have systemPrompt field", () => {
    assert.ok(/systemPrompt:\s*string/.test(content));
  });

  it("should have prompt field", () => {
    assert.ok(/prompt:\s*string/.test(content));
  });

  it("should have optional model field", () => {
    assert.ok(/model\?:\s*string/.test(content));
  });
});

describe("RunWorkersOptions interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have timeout option", () => {
    assert.ok(content.includes("RunWorkersOptions"));
    // Find the RunWorkersOptions section
    const optionsSection = content.substring(
      content.indexOf("export interface RunWorkersOptions"),
      content.indexOf("export interface RunWorkersOptions") + 600
    );
    assert.ok(optionsSection.includes("timeout?:"));
  });

  it("should have continueOnError option", () => {
    assert.ok(content.includes("continueOnError?:"));
  });

  it("should document continueOnError default as true", () => {
    assert.ok(content.includes("Defaults to true"));
  });

  it("should have onWorkerComplete callback option", () => {
    assert.ok(content.includes("onWorkerComplete?:"));
  });
});

describe("RunWorkersResult interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have results array", () => {
    assert.ok(content.includes("results: WorkerResult[]"));
  });

  it("should have totalDuration field", () => {
    // Find in RunWorkersResult context
    const resultSection = content.substring(
      content.indexOf("export interface RunWorkersResult"),
      content.indexOf("export interface RunWorkersResult") + 600
    );
    assert.ok(resultSection.includes("totalDuration:"));
  });

  it("should have timeSaved field", () => {
    const resultSection = content.substring(
      content.indexOf("export interface RunWorkersResult"),
      content.indexOf("export interface RunWorkersResult") + 600
    );
    assert.ok(resultSection.includes("timeSaved:"));
  });

  it("should have successCount field", () => {
    assert.ok(/successCount:\s*number/.test(content));
  });

  it("should have failureCount field", () => {
    assert.ok(/failureCount:\s*number/.test(content));
  });
});

describe("AgentPattern abstract class", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  describe("class structure", () => {
    it("should be abstract", () => {
      assert.ok(content.includes("export abstract class AgentPattern"));
    });

    it("should have generic type parameters", () => {
      assert.ok(content.includes("AgentPattern<"));
      assert.ok(content.includes("TResult extends AgentPatternResult"));
      assert.ok(content.includes("TOptions extends AgentPatternOptions"));
    });

    it("should have protected options field", () => {
      assert.ok(content.includes("protected options: TOptions"));
    });

    it("should have static DEFAULT_TIMEOUT constant", () => {
      assert.ok(content.includes("static readonly DEFAULT_TIMEOUT = 300000"));
    });
  });

  describe("constructor", () => {
    it("should accept optional TOptions parameter", () => {
      assert.ok(content.includes("constructor(options?: TOptions)"));
    });

    it("should set default timeout", () => {
      assert.ok(content.includes("timeout: AgentPattern.DEFAULT_TIMEOUT"));
    });

    it("should spread provided options", () => {
      assert.ok(content.includes("...options"));
    });
  });

  describe("execute method", () => {
    it("should be abstract", () => {
      assert.ok(content.includes("abstract execute(input: string)"));
    });

    it("should return Promise<TResult>", () => {
      assert.ok(content.includes("Promise<TResult>"));
    });

    it("should be documented as main entry point", () => {
      assert.ok(content.includes("main entry point that subclasses must implement"));
    });
  });

  describe("runWorkers method", () => {
    it("should be protected", () => {
      assert.ok(content.includes("protected async runWorkers"));
    });

    it("should accept WorkerTask array and options", () => {
      assert.ok(content.includes(
        "runWorkers(\n    tasks: WorkerTask[],\n    options?: RunWorkersOptions\n  )"
      ));
    });

    it("should return Promise<RunWorkersResult>", () => {
      assert.ok(content.includes("Promise<RunWorkersResult>"));
    });

    it("should convert to ParallelAgentTask format", () => {
      assert.ok(content.includes("ParallelAgentTask[]"));
    });

    it("should call runParallelAgents", () => {
      assert.ok(content.includes("runParallelAgents(parallelTasks"));
    });

    it("should calculate timing metrics", () => {
      assert.ok(content.includes("const totalDuration = Date.now() - startTime"));
      assert.ok(content.includes("const sumOfDurations = results.reduce"));
    });

    it("should count successes and failures", () => {
      assert.ok(content.includes("const successCount = results.filter"));
      assert.ok(content.includes("const failureCount = results.length - successCount"));
    });

    it("should have example in documentation", () => {
      assert.ok(content.includes("@example"));
      assert.ok(content.includes("const result = await this.runWorkers(tasks"));
    });
  });

  describe("merge method", () => {
    it("should be protected", () => {
      assert.ok(content.includes("protected async merge"));
    });

    it("should accept context, results, systemPrompt, and model", () => {
      assert.ok(content.includes("merge(\n    context: string,"));
      assert.ok(content.includes("workerResults: WorkerResult[]"));
      assert.ok(content.includes("mergerSystemPrompt: string"));
      assert.ok(content.includes("mergerModel: string"));
    });

    it("should return Promise<string>", () => {
      // Find in merge method context
      const mergeMethod = content.substring(
        content.indexOf("protected async merge"),
        content.indexOf("protected async merge") + 400
      );
      assert.ok(mergeMethod.includes("Promise<string>"));
    });

    it("should have default model of sonnet", () => {
      assert.ok(content.includes('mergerModel: string = "sonnet"'));
    });

    it("should format worker findings", () => {
      assert.ok(content.includes("const findings = workerResults"));
    });

    it("should use Agent.define for merger", () => {
      assert.ok(content.includes("Agent.define("));
      assert.ok(content.includes("`merger-${Date.now()}`"));
    });

    it("should handle failed workers in output", () => {
      assert.ok(content.includes("[Failed:"));
    });
  });

  describe("runSingleAgent method", () => {
    it("should be protected", () => {
      assert.ok(content.includes("protected async runSingleAgent"));
    });

    it("should accept name, systemPrompt, prompt, and optional model", () => {
      assert.ok(content.includes("runSingleAgent(\n    name: string,"));
      assert.ok(content.includes("systemPrompt: string,"));
      assert.ok(content.includes("prompt: string,"));
      assert.ok(content.includes("model?: string"));
    });

    it("should return Promise<string>", () => {
      // Find in runSingleAgent method context
      const methodStart = content.indexOf("protected async runSingleAgent");
      const methodSection = content.substring(methodStart, methodStart + 300);
      assert.ok(methodSection.includes("Promise<string>"));
    });

    it("should use Agent.define", () => {
      assert.ok(content.includes("Agent.define(`${name}-${Date.now()}`"));
    });

    it("should use workspaceKey from options", () => {
      assert.ok(content.includes("workspaceKey: this.options.workspaceKey"));
    });
  });

  describe("calculateTimingMetrics method", () => {
    it("should be protected", () => {
      assert.ok(content.includes("protected calculateTimingMetrics"));
    });

    it("should accept startTime and workerDurations", () => {
      assert.ok(content.includes("calculateTimingMetrics(\n    startTime: number,"));
      assert.ok(content.includes("workerDurations: number[]"));
    });

    it("should return object with totalDuration and timeSaved", () => {
      assert.ok(content.includes("{ totalDuration: number; timeSaved: number }"));
    });

    it("should calculate timeSaved as max of 0", () => {
      assert.ok(content.includes("Math.max(0, sumOfDurations - totalDuration)"));
    });
  });

  describe("getter methods", () => {
    it("should have timeout getter", () => {
      assert.ok(content.includes("protected get timeout()"));
    });

    it("should have workspaceKey getter", () => {
      assert.ok(content.includes("protected get workspaceKey()"));
    });
  });
});

describe("Imports and dependencies", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should import Agent from agent.js", () => {
    assert.ok(content.includes('import { Agent } from "../agent.js"'));
  });

  it("should import runParallelAgents from parallel.js", () => {
    assert.ok(content.includes("runParallelAgents"));
    assert.ok(content.includes('from "../parallel.js"'));
  });

  it("should import ParallelAgentTask type", () => {
    assert.ok(content.includes("type ParallelAgentTask"));
  });

  it("should import RunParallelAgentsOptions type", () => {
    assert.ok(content.includes("type RunParallelAgentsOptions"));
  });

  it("should import ParallelAgentResult type", () => {
    assert.ok(content.includes("type ParallelAgentResult"));
  });
});

describe("Documentation", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have module documentation", () => {
    assert.ok(content.includes("@module"));
  });

  it("should have JSDoc for AgentPattern class", () => {
    assert.ok(content.includes("Abstract base class for building custom agent patterns"));
  });

  it("should document what agent patterns are", () => {
    assert.ok(content.includes("meta-agents that orchestrate multiple agents"));
  });

  it("should list common functionality provided", () => {
    assert.ok(content.includes("Parallel worker execution via `runWorkers()`"));
    assert.ok(content.includes("Result merging via `merge()`"));
    assert.ok(content.includes("Single agent execution via `runSingleAgent()`"));
    assert.ok(content.includes("Timing metrics calculation"));
  });

  it("should document what subclasses must implement", () => {
    assert.ok(content.includes("Subclasses must implement:"));
    assert.ok(content.includes("`execute(input: string): Promise<T>`"));
  });

  it("should have example usage showing inheritance", () => {
    assert.ok(content.includes("@example"));
    assert.ok(content.includes("extends AgentPattern<MyResult, MyOptions>"));
  });

  it("should show example result interface extension", () => {
    assert.ok(content.includes("interface MyResult extends AgentPatternResult"));
  });

  it("should show example options interface extension", () => {
    assert.ok(content.includes("interface MyOptions extends AgentPatternOptions"));
  });

  it("should show example execute method implementation", () => {
    assert.ok(content.includes("async execute(input: string)"));
  });
});

describe("PRD Section 3.4 compliance", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should be an abstract class", () => {
    assert.ok(content.includes("abstract class AgentPattern"));
  });

  it("should have execute abstract method", () => {
    assert.ok(content.includes("abstract execute(input: string): Promise<TResult>"));
  });

  it("should have protected runParallel-like method (runWorkers)", () => {
    assert.ok(content.includes("protected async runWorkers"));
  });

  it("should have protected merge method", () => {
    assert.ok(content.includes("protected async merge"));
  });

  it("should support generic result types", () => {
    assert.ok(content.includes("TResult extends AgentPatternResult"));
  });

  it("should support generic options types", () => {
    assert.ok(content.includes("TOptions extends AgentPatternOptions"));
  });

  it("should provide base interfaces for extension", () => {
    assert.ok(content.includes("export interface AgentPatternResult"));
    assert.ok(content.includes("export interface AgentPatternOptions"));
  });
});

describe("Design patterns", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should use composition over inheritance for parallel execution", () => {
    // Uses runParallelAgents internally rather than inheriting from it
    assert.ok(content.includes("runParallelAgents(parallelTasks"));
  });

  it("should use template method pattern (execute as abstract)", () => {
    assert.ok(content.includes("abstract execute"));
  });

  it("should provide protected utility methods for subclasses", () => {
    assert.ok(content.includes("protected async runWorkers"));
    assert.ok(content.includes("protected async merge"));
    assert.ok(content.includes("protected async runSingleAgent"));
    assert.ok(content.includes("protected calculateTimingMetrics"));
  });

  it("should encapsulate options with protected access", () => {
    assert.ok(content.includes("protected options: TOptions"));
  });
});
