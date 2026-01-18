/**
 * Tests for AgentPattern - Abstract base class for building custom agent patterns.
 */

import { describe, it, expect } from "vitest";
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
      expect(existsSync(AGENTS_DIR)).toBe(true);
    });

    it("should have base.ts file", () => {
      expect(existsSync(BASE_FILE)).toBe(true);
    });

    it("should have index.ts file", () => {
      expect(existsSync(AGENTS_INDEX)).toBe(true);
    });
  });

  describe("base.ts module exports", () => {
    const content = readFileSync(BASE_FILE, "utf-8");

    it("should export AgentPattern abstract class", () => {
      expect(content).toContain("export abstract class AgentPattern");
    });

    it("should export AgentPatternResult interface", () => {
      expect(content).toContain("export interface AgentPatternResult");
    });

    it("should export AgentPatternOptions interface", () => {
      expect(content).toContain("export interface AgentPatternOptions");
    });

    it("should export WorkerResult interface", () => {
      expect(content).toContain("export interface WorkerResult");
    });

    it("should export WorkerTask interface", () => {
      expect(content).toContain("export interface WorkerTask");
    });

    it("should export RunWorkersOptions interface", () => {
      expect(content).toContain("export interface RunWorkersOptions");
    });

    it("should export RunWorkersResult interface", () => {
      expect(content).toContain("export interface RunWorkersResult");
    });
  });

  describe("agents/index.ts exports", () => {
    const content = readFileSync(AGENTS_INDEX, "utf-8");

    it("should re-export AgentPattern", () => {
      expect(content).toContain("AgentPattern");
    });

    it("should re-export AgentPatternResult", () => {
      expect(content).toContain("AgentPatternResult");
    });

    it("should re-export AgentPatternOptions", () => {
      expect(content).toContain("AgentPatternOptions");
    });

    it("should re-export WorkerResult", () => {
      expect(content).toContain("WorkerResult");
    });

    it("should re-export WorkerTask", () => {
      expect(content).toContain("WorkerTask");
    });

    it("should re-export RunWorkersOptions", () => {
      expect(content).toContain("RunWorkersOptions");
    });

    it("should re-export RunWorkersResult", () => {
      expect(content).toContain("RunWorkersResult");
    });

    it("should have PRD Section 3.4 comment", () => {
      expect(content).toContain("PRD Section 3.4");
    });
  });

  describe("sdk/src/index.ts exports", () => {
    const content = readFileSync(SDK_INDEX, "utf-8");

    it("should export from agents module", () => {
      expect(content).toContain('from "./agents/index.js"');
    });

    it("should export AgentPattern", () => {
      expect(content).toContain("AgentPattern");
    });

    it("should export AgentPatternResult type", () => {
      expect(content).toContain("type AgentPatternResult");
    });

    it("should export AgentPatternOptions type", () => {
      expect(content).toContain("type AgentPatternOptions");
    });

    it("should export WorkerResult type", () => {
      expect(content).toContain("type WorkerResult");
    });

    it("should export WorkerTask type", () => {
      expect(content).toContain("type WorkerTask");
    });

    it("should export RunWorkersOptions type", () => {
      expect(content).toContain("type RunWorkersOptions");
    });

    it("should export RunWorkersResult type", () => {
      expect(content).toContain("type RunWorkersResult");
    });

    it("should have PRD Section 3.4 comment", () => {
      expect(content).toContain("PRD Section 3.4");
    });
  });
});

describe("AgentPatternResult interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have response field", () => {
    expect(content).toMatch(/response:\s*string/);
  });

  it("should have totalDuration field", () => {
    expect(content).toMatch(/totalDuration:\s*number/);
  });

  it("should have timeSaved field", () => {
    expect(content).toMatch(/timeSaved:\s*number/);
  });

  it("should document as base result interface", () => {
    expect(content).toContain("Base result interface for all agent patterns");
  });
});

describe("AgentPatternOptions interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have workspaceKey option", () => {
    expect(content).toMatch(/workspaceKey\?:\s*string/);
  });

  it("should have timeout option", () => {
    expect(content).toMatch(/timeout\?:\s*number/);
  });

  it("should document default timeout as 5 minutes", () => {
    expect(content).toContain("Defaults to 300000 (5 minutes)");
  });

  it("should document as base options interface", () => {
    expect(content).toContain("Base options interface for all agent patterns");
  });
});

describe("WorkerResult interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have name field", () => {
    expect(content).toContain("WorkerResult");
    expect(content).toMatch(/name:\s*string/);
  });

  it("should have result field", () => {
    expect(content).toMatch(/result:\s*string/);
  });

  it("should have success field", () => {
    expect(content).toMatch(/success:\s*boolean/);
  });

  it("should have duration field", () => {
    expect(content).toMatch(/duration:\s*number/);
  });

  it("should have optional error field", () => {
    expect(content).toMatch(/error\?:\s*string/);
  });
});

describe("WorkerTask interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have name field", () => {
    expect(content).toContain("WorkerTask");
    // Verify it's in WorkerTask context
    const workerTaskSection = content.substring(
      content.indexOf("export interface WorkerTask"),
      content.indexOf("export interface WorkerTask") + 500
    );
    expect(workerTaskSection).toContain("name:");
  });

  it("should have systemPrompt field", () => {
    expect(content).toMatch(/systemPrompt:\s*string/);
  });

  it("should have prompt field", () => {
    expect(content).toMatch(/prompt:\s*string/);
  });

  it("should have optional model field", () => {
    expect(content).toMatch(/model\?:\s*string/);
  });
});

describe("RunWorkersOptions interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have timeout option", () => {
    expect(content).toContain("RunWorkersOptions");
    // Find the RunWorkersOptions section
    const optionsSection = content.substring(
      content.indexOf("export interface RunWorkersOptions"),
      content.indexOf("export interface RunWorkersOptions") + 600
    );
    expect(optionsSection).toContain("timeout?:");
  });

  it("should have continueOnError option", () => {
    expect(content).toContain("continueOnError?:");
  });

  it("should document continueOnError default as true", () => {
    expect(content).toContain("Defaults to true");
  });

  it("should have onWorkerComplete callback option", () => {
    expect(content).toContain("onWorkerComplete?:");
  });
});

describe("RunWorkersResult interface", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have results array", () => {
    expect(content).toContain("results: WorkerResult[]");
  });

  it("should have totalDuration field", () => {
    // Find in RunWorkersResult context
    const resultSection = content.substring(
      content.indexOf("export interface RunWorkersResult"),
      content.indexOf("export interface RunWorkersResult") + 600
    );
    expect(resultSection).toContain("totalDuration:");
  });

  it("should have timeSaved field", () => {
    const resultSection = content.substring(
      content.indexOf("export interface RunWorkersResult"),
      content.indexOf("export interface RunWorkersResult") + 600
    );
    expect(resultSection).toContain("timeSaved:");
  });

  it("should have successCount field", () => {
    expect(content).toMatch(/successCount:\s*number/);
  });

  it("should have failureCount field", () => {
    expect(content).toMatch(/failureCount:\s*number/);
  });
});

describe("AgentPattern abstract class", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  describe("class structure", () => {
    it("should be abstract", () => {
      expect(content).toContain("export abstract class AgentPattern");
    });

    it("should have generic type parameters", () => {
      expect(content).toContain("AgentPattern<");
      expect(content).toContain("TResult extends AgentPatternResult");
      expect(content).toContain("TOptions extends AgentPatternOptions");
    });

    it("should have protected options field", () => {
      expect(content).toContain("protected options: TOptions");
    });

    it("should have static DEFAULT_TIMEOUT constant", () => {
      expect(content).toContain("static readonly DEFAULT_TIMEOUT = 300000");
    });
  });

  describe("constructor", () => {
    it("should accept optional TOptions parameter", () => {
      expect(content).toContain("constructor(options?: TOptions)");
    });

    it("should set default timeout", () => {
      expect(content).toContain("timeout: AgentPattern.DEFAULT_TIMEOUT");
    });

    it("should spread provided options", () => {
      expect(content).toContain("...options");
    });
  });

  describe("execute method", () => {
    it("should be abstract", () => {
      expect(content).toContain("abstract execute(input: string)");
    });

    it("should return Promise<TResult>", () => {
      expect(content).toContain("Promise<TResult>");
    });

    it("should be documented as main entry point", () => {
      expect(content).toContain("main entry point that subclasses must implement");
    });
  });

  describe("runWorkers method", () => {
    it("should be protected", () => {
      expect(content).toContain("protected async runWorkers");
    });

    it("should accept WorkerTask array and options", () => {
      expect(content).toContain(
        "runWorkers(\n    tasks: WorkerTask[],\n    options?: RunWorkersOptions\n  )"
      );
    });

    it("should return Promise<RunWorkersResult>", () => {
      expect(content).toContain("Promise<RunWorkersResult>");
    });

    it("should convert to ParallelAgentTask format", () => {
      expect(content).toContain("ParallelAgentTask[]");
    });

    it("should call runParallelAgents", () => {
      expect(content).toContain("runParallelAgents(parallelTasks");
    });

    it("should calculate timing metrics", () => {
      expect(content).toContain("const totalDuration = Date.now() - startTime");
      expect(content).toContain("const sumOfDurations = results.reduce");
    });

    it("should count successes and failures", () => {
      expect(content).toContain("const successCount = results.filter");
      expect(content).toContain("const failureCount = results.length - successCount");
    });

    it("should have example in documentation", () => {
      expect(content).toContain("@example");
      expect(content).toContain("const result = await this.runWorkers(tasks");
    });
  });

  describe("merge method", () => {
    it("should be protected", () => {
      expect(content).toContain("protected async merge");
    });

    it("should accept context, results, systemPrompt, and model", () => {
      expect(content).toContain("merge(\n    context: string,");
      expect(content).toContain("workerResults: WorkerResult[]");
      expect(content).toContain("mergerSystemPrompt: string");
      expect(content).toContain("mergerModel: string");
    });

    it("should return Promise<string>", () => {
      // Find in merge method context
      const mergeMethod = content.substring(
        content.indexOf("protected async merge"),
        content.indexOf("protected async merge") + 400
      );
      expect(mergeMethod).toContain("Promise<string>");
    });

    it("should have default model of sonnet", () => {
      expect(content).toContain('mergerModel: string = "sonnet"');
    });

    it("should format worker findings", () => {
      expect(content).toContain("const findings = workerResults");
    });

    it("should use Agent.define for merger", () => {
      expect(content).toContain("Agent.define(");
      expect(content).toContain("`merger-${Date.now()}`");
    });

    it("should handle failed workers in output", () => {
      expect(content).toContain("[Failed:");
    });
  });

  describe("runSingleAgent method", () => {
    it("should be protected", () => {
      expect(content).toContain("protected async runSingleAgent");
    });

    it("should accept name, systemPrompt, prompt, and optional model", () => {
      expect(content).toContain("runSingleAgent(\n    name: string,");
      expect(content).toContain("systemPrompt: string,");
      expect(content).toContain("prompt: string,");
      expect(content).toContain("model?: string");
    });

    it("should return Promise<string>", () => {
      // Find in runSingleAgent method context
      const methodStart = content.indexOf("protected async runSingleAgent");
      const methodSection = content.substring(methodStart, methodStart + 300);
      expect(methodSection).toContain("Promise<string>");
    });

    it("should use Agent.define", () => {
      expect(content).toContain("Agent.define(`${name}-${Date.now()}`");
    });

    it("should use workspaceKey from options", () => {
      expect(content).toContain("workspaceKey: this.options.workspaceKey");
    });
  });

  describe("calculateTimingMetrics method", () => {
    it("should be protected", () => {
      expect(content).toContain("protected calculateTimingMetrics");
    });

    it("should accept startTime and workerDurations", () => {
      expect(content).toContain("calculateTimingMetrics(\n    startTime: number,");
      expect(content).toContain("workerDurations: number[]");
    });

    it("should return object with totalDuration and timeSaved", () => {
      expect(content).toContain("{ totalDuration: number; timeSaved: number }");
    });

    it("should calculate timeSaved as max of 0", () => {
      expect(content).toContain("Math.max(0, sumOfDurations - totalDuration)");
    });
  });

  describe("getter methods", () => {
    it("should have timeout getter", () => {
      expect(content).toContain("protected get timeout()");
    });

    it("should have workspaceKey getter", () => {
      expect(content).toContain("protected get workspaceKey()");
    });
  });
});

describe("Imports and dependencies", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should import Agent from agent.js", () => {
    expect(content).toContain('import { Agent } from "../agent.js"');
  });

  it("should import runParallelAgents from parallel.js", () => {
    expect(content).toContain("runParallelAgents");
    expect(content).toContain('from "../parallel.js"');
  });

  it("should import ParallelAgentTask type", () => {
    expect(content).toContain("type ParallelAgentTask");
  });

  it("should import RunParallelAgentsOptions type", () => {
    expect(content).toContain("type RunParallelAgentsOptions");
  });

  it("should import ParallelAgentResult type", () => {
    expect(content).toContain("type ParallelAgentResult");
  });
});

describe("Documentation", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should have module documentation", () => {
    expect(content).toContain("@module");
  });

  it("should have JSDoc for AgentPattern class", () => {
    expect(content).toContain("Abstract base class for building custom agent patterns");
  });

  it("should document what agent patterns are", () => {
    expect(content).toContain("meta-agents that orchestrate multiple agents");
  });

  it("should list common functionality provided", () => {
    expect(content).toContain("Parallel worker execution via `runWorkers()`");
    expect(content).toContain("Result merging via `merge()`");
    expect(content).toContain("Single agent execution via `runSingleAgent()`");
    expect(content).toContain("Timing metrics calculation");
  });

  it("should document what subclasses must implement", () => {
    expect(content).toContain("Subclasses must implement:");
    expect(content).toContain("`execute(input: string): Promise<T>`");
  });

  it("should have example usage showing inheritance", () => {
    expect(content).toContain("@example");
    expect(content).toContain("extends AgentPattern<MyResult, MyOptions>");
  });

  it("should show example result interface extension", () => {
    expect(content).toContain("interface MyResult extends AgentPatternResult");
  });

  it("should show example options interface extension", () => {
    expect(content).toContain("interface MyOptions extends AgentPatternOptions");
  });

  it("should show example execute method implementation", () => {
    expect(content).toContain("async execute(input: string)");
  });
});

describe("PRD Section 3.4 compliance", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should be an abstract class", () => {
    expect(content).toContain("abstract class AgentPattern");
  });

  it("should have execute abstract method", () => {
    expect(content).toContain("abstract execute(input: string): Promise<TResult>");
  });

  it("should have protected runParallel-like method (runWorkers)", () => {
    expect(content).toContain("protected async runWorkers");
  });

  it("should have protected merge method", () => {
    expect(content).toContain("protected async merge");
  });

  it("should support generic result types", () => {
    expect(content).toContain("TResult extends AgentPatternResult");
  });

  it("should support generic options types", () => {
    expect(content).toContain("TOptions extends AgentPatternOptions");
  });

  it("should provide base interfaces for extension", () => {
    expect(content).toContain("export interface AgentPatternResult");
    expect(content).toContain("export interface AgentPatternOptions");
  });
});

describe("Design patterns", () => {
  const content = readFileSync(BASE_FILE, "utf-8");

  it("should use composition over inheritance for parallel execution", () => {
    // Uses runParallelAgents internally rather than inheriting from it
    expect(content).toContain("runParallelAgents(parallelTasks");
  });

  it("should use template method pattern (execute as abstract)", () => {
    expect(content).toContain("abstract execute");
  });

  it("should provide protected utility methods for subclasses", () => {
    expect(content).toContain("protected async runWorkers");
    expect(content).toContain("protected async merge");
    expect(content).toContain("protected async runSingleAgent");
    expect(content).toContain("protected calculateTimingMetrics");
  });

  it("should encapsulate options with protected access", () => {
    expect(content).toContain("protected options: TOptions");
  });
});
