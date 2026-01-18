/**
 * Tests for ResearchAgent - Pre-built agent pattern for research tasks.
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, existsSync, rmSync } from "fs";
import { join } from "path";

// Test file paths
const SDK_SRC = join(process.cwd(), "sdk", "src");
const AGENTS_DIR = join(SDK_SRC, "agents");
const RESEARCH_FILE = join(AGENTS_DIR, "research.ts");
const AGENTS_INDEX = join(AGENTS_DIR, "index.ts");
const SDK_INDEX = join(SDK_SRC, "index.ts");

describe("ResearchAgent Module Structure", () => {
  describe("sdk/src/agents/ directory", () => {
    it("should have agents directory", () => {
      expect(existsSync(AGENTS_DIR)).toBe(true);
    });

    it("should have research.ts file", () => {
      expect(existsSync(RESEARCH_FILE)).toBe(true);
    });

    it("should have index.ts file", () => {
      expect(existsSync(AGENTS_INDEX)).toBe(true);
    });
  });

  describe("research.ts module exports", () => {
    const content = readFileSync(RESEARCH_FILE, "utf-8");

    it("should export ResearchAgent class", () => {
      expect(content).toContain("export class ResearchAgent");
    });

    it("should export ResearchAgentOptions interface", () => {
      expect(content).toContain("export interface ResearchAgentOptions");
    });

    it("should export ResearchResult interface", () => {
      expect(content).toContain("export interface ResearchResult");
    });

    it("should export ExplorerResult interface", () => {
      expect(content).toContain("export interface ExplorerResult");
    });

    it("should export analyzePrompt function", () => {
      expect(content).toContain("export function analyzePrompt");
    });

    it("should export generateTopics function", () => {
      expect(content).toContain("export function generateTopics");
    });
  });

  describe("agents/index.ts exports", () => {
    const content = readFileSync(AGENTS_INDEX, "utf-8");

    it("should re-export ResearchAgent", () => {
      expect(content).toContain("ResearchAgent");
    });

    it("should re-export ResearchAgentOptions", () => {
      expect(content).toContain("ResearchAgentOptions");
    });

    it("should re-export ResearchResult", () => {
      expect(content).toContain("ResearchResult");
    });

    it("should re-export ExplorerResult", () => {
      expect(content).toContain("ExplorerResult");
    });

    it("should re-export analyzePrompt", () => {
      expect(content).toContain("analyzePrompt");
    });

    it("should re-export generateTopics", () => {
      expect(content).toContain("generateTopics");
    });
  });

  describe("sdk/src/index.ts exports", () => {
    const content = readFileSync(SDK_INDEX, "utf-8");

    it("should export from agents module", () => {
      expect(content).toContain('from "./agents/index.js"');
    });

    it("should export ResearchAgent", () => {
      expect(content).toContain("ResearchAgent");
    });

    it("should export ResearchAgentOptions type", () => {
      expect(content).toContain("type ResearchAgentOptions");
    });

    it("should export ResearchResult type", () => {
      expect(content).toContain("type ResearchResult");
    });

    it("should export ExplorerResult type", () => {
      expect(content).toContain("type ExplorerResult");
    });

    it("should have PRD Section 3 comment", () => {
      expect(content).toContain("PRD Section 3");
    });
  });
});

describe("ResearchAgentOptions interface", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have maxExplorers option", () => {
    expect(content).toMatch(/maxExplorers\?:\s*number/);
  });

  it("should have explorerModel option", () => {
    expect(content).toMatch(/explorerModel\?:\s*string/);
  });

  it("should have mergerModel option", () => {
    expect(content).toMatch(/mergerModel\?:\s*string/);
  });

  it("should have explorerPromptTemplate option", () => {
    expect(content).toMatch(/explorerPromptTemplate\?:\s*string/);
  });

  it("should have mergerSystemPrompt option", () => {
    expect(content).toMatch(/mergerSystemPrompt\?:\s*string/);
  });

  it("should have workspaceKey option", () => {
    expect(content).toMatch(/workspaceKey\?:\s*string/);
  });

  it("should have context option for injecting context", () => {
    expect(content).toMatch(/context\?:\s*string/);
  });

  it("should have depthVsBreadth option", () => {
    expect(content).toMatch(/depthVsBreadth\?:\s*number/);
  });

  it("should have timeout option", () => {
    expect(content).toMatch(/timeout\?:\s*number/);
  });

  it("should have onExplorerComplete callback option", () => {
    expect(content).toContain("onExplorerComplete");
  });
});

describe("ResearchResult interface", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have response field", () => {
    expect(content).toMatch(/response:\s*string/);
  });

  it("should have explorerResults field", () => {
    expect(content).toContain("explorerResults: ExplorerResult[]");
  });

  it("should have explorerCount field", () => {
    expect(content).toMatch(/explorerCount:\s*number/);
  });

  it("should have totalDuration field", () => {
    expect(content).toMatch(/totalDuration:\s*number/);
  });

  it("should have timeSaved field", () => {
    expect(content).toMatch(/timeSaved:\s*number/);
  });
});

describe("ExplorerResult interface", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have name field", () => {
    // Match within ExplorerResult context
    expect(content).toContain("ExplorerResult");
    expect(content).toMatch(/name:\s*string/);
  });

  it("should have topic field", () => {
    expect(content).toMatch(/topic:\s*string/);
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
});

describe("ResearchAgent class", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  describe("constructor", () => {
    it("should accept optional ResearchAgentOptions", () => {
      expect(content).toContain("constructor(options?: ResearchAgentOptions)");
    });

    it("should set default maxExplorers to 5", () => {
      expect(content).toContain("maxExplorers: 5");
    });

    it("should set default explorerModel to haiku", () => {
      expect(content).toContain('explorerModel: "haiku"');
    });

    it("should set default mergerModel to sonnet", () => {
      expect(content).toContain('mergerModel: "sonnet"');
    });

    it("should set default depthVsBreadth to 0.5", () => {
      expect(content).toContain("depthVsBreadth: 0.5");
    });

    it("should set default timeout to 300000", () => {
      expect(content).toContain("timeout: 300000");
    });
  });

  describe("research method", () => {
    it("should have research method", () => {
      expect(content).toContain("async research(prompt: string)");
    });

    it("should return Promise<ResearchResult>", () => {
      expect(content).toContain("Promise<ResearchResult>");
    });

    it("should call analyzePrompt", () => {
      expect(content).toContain("analyzePrompt(prompt");
    });

    it("should handle single topic case", () => {
      expect(content).toContain("singleExplorerResearch");
    });

    it("should call runExplorers for multiple topics", () => {
      expect(content).toContain("runExplorers(topics)");
    });

    it("should call mergeResults after explorers complete", () => {
      expect(content).toContain("mergeResults(prompt, explorerResults)");
    });
  });

  describe("runExplorers method", () => {
    it("should have runExplorers method", () => {
      expect(content).toContain("runExplorers(topics: string[])");
    });

    it("should use runParallelAgents", () => {
      expect(content).toContain("runParallelAgents(tasks");
    });

    it("should build ParallelAgentTask for each topic", () => {
      expect(content).toContain("ParallelAgentTask[]");
    });

    it("should set continueOnError to true", () => {
      expect(content).toContain("continueOnError: true");
    });
  });

  describe("mergeResults method", () => {
    it("should have mergeResults method", () => {
      expect(content).toContain("mergeResults(");
    });

    it("should use Agent.define for merger", () => {
      expect(content).toContain("Agent.define(");
    });

    it("should use mergerModel for synthesis", () => {
      expect(content).toContain("this.options.mergerModel");
    });
  });
});

describe("analyzePrompt function", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should be exported", () => {
    expect(content).toContain("export function analyzePrompt");
  });

  it("should accept prompt string and options", () => {
    expect(content).toContain(
      "analyzePrompt(\n  prompt: string,\n  options?: ResearchAgentOptions\n)"
    );
  });

  it("should return topics array and complexity", () => {
    expect(content).toContain("{ topics: string[]; complexity: number }");
  });

  it("should use maxExplorers from options", () => {
    expect(content).toContain("options?.maxExplorers ?? 5");
  });

  it("should use depthVsBreadth from options", () => {
    expect(content).toContain("options?.depthVsBreadth ?? 0.5");
  });

  it("should detect multiple questions pattern", () => {
    expect(content).toContain("multipleQuestions");
  });

  it("should detect conjunctions", () => {
    expect(content).toContain("conjunctions");
  });

  it("should detect comparison keywords", () => {
    expect(content).toContain("comparisons");
  });

  it("should call generateTopics", () => {
    expect(content).toContain("generateTopics(prompt, explorerCount)");
  });
});

describe("generateTopics function", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should be exported", () => {
    expect(content).toContain("export function generateTopics");
  });

  it("should accept prompt and count", () => {
    expect(content).toContain(
      "generateTopics(prompt: string, count: number)"
    );
  });

  it("should return string array", () => {
    expect(content).toContain("string[]");
  });

  it("should handle single topic case", () => {
    expect(content).toContain('if (count === 1)');
    expect(content).toContain("return [prompt]");
  });

  it("should split by conjunctions", () => {
    expect(content).toContain("/\\band\\b/gi");
    expect(content).toContain("/\\bor\\b/gi");
  });

  it("should create aspect-based topics when natural splits insufficient", () => {
    expect(content).toContain("Overview and main concepts");
    expect(content).toContain("Implementation details");
    expect(content).toContain("Common patterns and best practices");
  });
});

describe("Default prompts", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  describe("DEFAULT_EXPLORER_PROMPT_TEMPLATE", () => {
    it("should be defined", () => {
      expect(content).toContain("DEFAULT_EXPLORER_PROMPT_TEMPLATE");
    });

    it("should contain {topic} placeholder", () => {
      expect(content).toContain("{topic}");
    });

    it("should instruct explorer to focus on assigned topic", () => {
      expect(content).toContain("Focus ONLY on your assigned topic");
    });
  });

  describe("DEFAULT_MERGER_SYSTEM_PROMPT", () => {
    it("should be defined", () => {
      expect(content).toContain("DEFAULT_MERGER_SYSTEM_PROMPT");
    });

    it("should instruct synthesis of findings", () => {
      expect(content).toContain("Synthesize the findings");
    });

    it("should instruct to eliminate redundancy", () => {
      expect(content).toContain("Eliminate redundancy");
    });
  });
});

describe("Context injection", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should support context option in ResearchAgentOptions", () => {
    // Context option documented
    expect(content).toContain(
      "Additional context to inject into explorer prompts"
    );
  });

  it("should build context prefix when context is provided", () => {
    expect(content).toContain("const contextPrefix = this.options.context");
  });

  it("should include context in explorer prompts", () => {
    expect(content).toContain("${contextPrefix}");
  });
});

describe("Depth vs Breadth tradeoff", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should document depthVsBreadth option", () => {
    expect(content).toContain(
      "Bias towards more explorers (breadth) or fewer but deeper exploration (depth)"
    );
  });

  it("should document range 0.0 to 1.0", () => {
    expect(content).toContain("Range: 0.0 (depth-focused) to 1.0 (breadth-focused)");
  });

  it("should use depthVsBreadth in explorer count calculation", () => {
    expect(content).toContain("depthVsBreadth * 0.5");
  });
});

describe("Imports and dependencies", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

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
});

describe("Documentation", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have module documentation", () => {
    expect(content).toContain("@module");
  });

  it("should have JSDoc for ResearchAgent class", () => {
    expect(content).toContain(
      "A meta-agent that orchestrates multiple parallel explorers"
    );
  });

  it("should have example usage", () => {
    expect(content).toContain("@example");
    expect(content).toContain('import { ResearchAgent } from "claude-swarm-code/agents"');
  });

  it("should document research method", () => {
    expect(content).toContain("Performs research on a given prompt");
  });
});

describe("PRD Section 3.1 compliance", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should analyze prompt complexity", () => {
    expect(content).toContain("analyzePrompt");
    expect(content).toContain("complexity");
  });

  it("should decide explorer count based on complexity", () => {
    expect(content).toContain("explorerCount");
  });

  it("should generate focused sub-prompts", () => {
    expect(content).toContain("generateTopics");
  });

  it("should spawn explorers in parallel", () => {
    expect(content).toContain("runParallelAgents");
  });

  it("should merge results via synthesis agent", () => {
    expect(content).toContain("mergeResults");
    expect(content).toContain("merger");
  });

  it("should return unified response", () => {
    expect(content).toContain("ResearchResult");
    expect(content).toContain("response");
  });

  it("should support maxExplorers configuration", () => {
    expect(content).toContain("maxExplorers");
  });

  it("should support explorerModel configuration", () => {
    expect(content).toContain("explorerModel");
  });

  it("should support mergerModel configuration", () => {
    expect(content).toContain("mergerModel");
  });

  it("should support explorerPromptTemplate override", () => {
    expect(content).toContain("explorerPromptTemplate");
  });

  it("should support context injection", () => {
    expect(content).toContain("context");
  });

  it("should support depth vs breadth tradeoff", () => {
    expect(content).toContain("depthVsBreadth");
  });
});
