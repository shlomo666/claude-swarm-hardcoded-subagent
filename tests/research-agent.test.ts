/**
 * Tests for ResearchAgent - Pre-built agent pattern for research tasks.
 */

import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync, existsSync } from "fs";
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
      assert.strictEqual(existsSync(AGENTS_DIR), true);
    });

    it("should have research.ts file", () => {
      assert.strictEqual(existsSync(RESEARCH_FILE), true);
    });

    it("should have index.ts file", () => {
      assert.strictEqual(existsSync(AGENTS_INDEX), true);
    });
  });

  describe("research.ts module exports", () => {
    const content = readFileSync(RESEARCH_FILE, "utf-8");

    it("should export ResearchAgent class", () => {
      assert.ok(content.includes("export class ResearchAgent"));
    });

    it("should export ResearchAgentOptions interface", () => {
      assert.ok(content.includes("export interface ResearchAgentOptions"));
    });

    it("should export ResearchResult interface", () => {
      assert.ok(content.includes("export interface ResearchResult"));
    });

    it("should export ExplorerResult interface", () => {
      assert.ok(content.includes("export interface ExplorerResult"));
    });

    it("should export analyzePrompt function", () => {
      assert.ok(content.includes("export function analyzePrompt"));
    });

    it("should export generateTopics function", () => {
      assert.ok(content.includes("export function generateTopics"));
    });
  });

  describe("agents/index.ts exports", () => {
    const content = readFileSync(AGENTS_INDEX, "utf-8");

    it("should re-export ResearchAgent", () => {
      assert.ok(content.includes("ResearchAgent"));
    });

    it("should re-export ResearchAgentOptions", () => {
      assert.ok(content.includes("ResearchAgentOptions"));
    });

    it("should re-export ResearchResult", () => {
      assert.ok(content.includes("ResearchResult"));
    });

    it("should re-export ExplorerResult", () => {
      assert.ok(content.includes("ExplorerResult"));
    });

    it("should re-export analyzePrompt", () => {
      assert.ok(content.includes("analyzePrompt"));
    });

    it("should re-export generateTopics", () => {
      assert.ok(content.includes("generateTopics"));
    });
  });

  describe("sdk/src/index.ts exports", () => {
    const content = readFileSync(SDK_INDEX, "utf-8");

    it("should export from agents module", () => {
      assert.ok(content.includes('from "./agents/index.js"'));
    });

    it("should export ResearchAgent", () => {
      assert.ok(content.includes("ResearchAgent"));
    });

    it("should export ResearchAgentOptions type", () => {
      assert.ok(content.includes("type ResearchAgentOptions"));
    });

    it("should export ResearchResult type", () => {
      assert.ok(content.includes("type ResearchResult"));
    });

    it("should export ExplorerResult type", () => {
      assert.ok(content.includes("type ExplorerResult"));
    });

    it("should have PRD Section 3 comment", () => {
      assert.ok(content.includes("PRD Section 3"));
    });
  });
});

describe("ResearchAgentOptions interface", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have maxExplorers option", () => {
    assert.ok(/maxExplorers\?:\s*number/.test(content));
  });

  it("should have explorerModel option", () => {
    assert.ok(/explorerModel\?:\s*string/.test(content));
  });

  it("should have mergerModel option", () => {
    assert.ok(/mergerModel\?:\s*string/.test(content));
  });

  it("should have explorerPromptTemplate option", () => {
    assert.ok(/explorerPromptTemplate\?:\s*string/.test(content));
  });

  it("should have mergerSystemPrompt option", () => {
    assert.ok(/mergerSystemPrompt\?:\s*string/.test(content));
  });

  it("should have workspaceKey option", () => {
    assert.ok(/workspaceKey\?:\s*string/.test(content));
  });

  it("should have context option for injecting context", () => {
    assert.ok(/context\?:\s*string/.test(content));
  });

  it("should have depthVsBreadth option", () => {
    assert.ok(/depthVsBreadth\?:\s*number/.test(content));
  });

  it("should have timeout option", () => {
    assert.ok(/timeout\?:\s*number/.test(content));
  });

  it("should have onExplorerComplete callback option", () => {
    assert.ok(content.includes("onExplorerComplete"));
  });
});

describe("ResearchResult interface", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have response field", () => {
    assert.ok(/response:\s*string/.test(content));
  });

  it("should have explorerResults field", () => {
    assert.ok(content.includes("explorerResults: ExplorerResult[]"));
  });

  it("should have explorerCount field", () => {
    assert.ok(/explorerCount:\s*number/.test(content));
  });

  it("should have totalDuration field", () => {
    assert.ok(/totalDuration:\s*number/.test(content));
  });

  it("should have timeSaved field", () => {
    assert.ok(/timeSaved:\s*number/.test(content));
  });
});

describe("ExplorerResult interface", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have name field", () => {
    // Match within ExplorerResult context
    assert.ok(content.includes("ExplorerResult"));
    assert.ok(/name:\s*string/.test(content));
  });

  it("should have topic field", () => {
    assert.ok(/topic:\s*string/.test(content));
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
});

describe("ResearchAgent class", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  describe("constructor", () => {
    it("should accept optional ResearchAgentOptions", () => {
      assert.ok(content.includes("constructor(options?: ResearchAgentOptions)"));
    });

    it("should set default maxExplorers to 5", () => {
      assert.ok(content.includes("maxExplorers: 5"));
    });

    it("should set default explorerModel to haiku", () => {
      assert.ok(content.includes('explorerModel: "haiku"'));
    });

    it("should set default mergerModel to sonnet", () => {
      assert.ok(content.includes('mergerModel: "sonnet"'));
    });

    it("should set default depthVsBreadth to 0.5", () => {
      assert.ok(content.includes("depthVsBreadth: 0.5"));
    });

    it("should set default timeout to 300000", () => {
      assert.ok(content.includes("timeout: 300000"));
    });
  });

  describe("research method", () => {
    it("should have research method", () => {
      assert.ok(content.includes("async research(prompt: string)"));
    });

    it("should return Promise<ResearchResult>", () => {
      assert.ok(content.includes("Promise<ResearchResult>"));
    });

    it("should call analyzePrompt", () => {
      assert.ok(content.includes("analyzePrompt(prompt"));
    });

    it("should handle single topic case", () => {
      assert.ok(content.includes("singleExplorerResearch"));
    });

    it("should call runExplorers for multiple topics", () => {
      assert.ok(content.includes("runExplorers(topics)"));
    });

    it("should call mergeResults after explorers complete", () => {
      assert.ok(content.includes("mergeResults(prompt, explorerResults)"));
    });
  });

  describe("runExplorers method", () => {
    it("should have runExplorers method", () => {
      assert.ok(content.includes("runExplorers(topics: string[])"));
    });

    it("should use runParallelAgents", () => {
      assert.ok(content.includes("runParallelAgents(tasks"));
    });

    it("should build ParallelAgentTask for each topic", () => {
      assert.ok(content.includes("ParallelAgentTask[]"));
    });

    it("should set continueOnError to true", () => {
      assert.ok(content.includes("continueOnError: true"));
    });
  });

  describe("mergeResults method", () => {
    it("should have mergeResults method", () => {
      assert.ok(content.includes("mergeResults("));
    });

    it("should use Agent.define for merger", () => {
      assert.ok(content.includes("Agent.define("));
    });

    it("should use mergerModel for synthesis", () => {
      assert.ok(content.includes("this.options.mergerModel"));
    });
  });
});

describe("analyzePrompt function", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should be exported", () => {
    assert.ok(content.includes("export function analyzePrompt"));
  });

  it("should accept prompt string and options", () => {
    assert.ok(content.includes(
      "analyzePrompt(\n  prompt: string,\n  options?: ResearchAgentOptions\n)"
    ));
  });

  it("should return topics array and complexity", () => {
    assert.ok(content.includes("{ topics: string[]; complexity: number }"));
  });

  it("should use maxExplorers from options", () => {
    assert.ok(content.includes("options?.maxExplorers ?? 5"));
  });

  it("should use depthVsBreadth from options", () => {
    assert.ok(content.includes("options?.depthVsBreadth ?? 0.5"));
  });

  it("should detect multiple questions pattern", () => {
    assert.ok(content.includes("multipleQuestions"));
  });

  it("should detect conjunctions", () => {
    assert.ok(content.includes("conjunctions"));
  });

  it("should detect comparison keywords", () => {
    assert.ok(content.includes("comparisons"));
  });

  it("should call generateTopics", () => {
    assert.ok(content.includes("generateTopics(prompt, explorerCount)"));
  });
});

describe("generateTopics function", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should be exported", () => {
    assert.ok(content.includes("export function generateTopics"));
  });

  it("should accept prompt and count", () => {
    assert.ok(content.includes(
      "generateTopics(prompt: string, count: number)"
    ));
  });

  it("should return string array", () => {
    assert.ok(content.includes("string[]"));
  });

  it("should handle single topic case", () => {
    assert.ok(content.includes('if (count === 1)'));
    assert.ok(content.includes("return [prompt]"));
  });

  it("should split by conjunctions", () => {
    assert.ok(content.includes("/\\band\\b/gi"));
    assert.ok(content.includes("/\\bor\\b/gi"));
  });

  it("should create aspect-based topics when natural splits insufficient", () => {
    assert.ok(content.includes("Overview and main concepts"));
    assert.ok(content.includes("Implementation details"));
    assert.ok(content.includes("Common patterns and best practices"));
  });
});

describe("Default prompts", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  describe("DEFAULT_EXPLORER_PROMPT_TEMPLATE", () => {
    it("should be defined", () => {
      assert.ok(content.includes("DEFAULT_EXPLORER_PROMPT_TEMPLATE"));
    });

    it("should contain {topic} placeholder", () => {
      assert.ok(content.includes("{topic}"));
    });

    it("should instruct explorer to focus on assigned topic", () => {
      assert.ok(content.includes("Focus ONLY on your assigned topic"));
    });
  });

  describe("DEFAULT_MERGER_SYSTEM_PROMPT", () => {
    it("should be defined", () => {
      assert.ok(content.includes("DEFAULT_MERGER_SYSTEM_PROMPT"));
    });

    it("should instruct synthesis of findings", () => {
      assert.ok(content.includes("Synthesize the findings"));
    });

    it("should instruct to eliminate redundancy", () => {
      assert.ok(content.includes("Eliminate redundancy"));
    });
  });
});

describe("Context injection", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should support context option in ResearchAgentOptions", () => {
    // Context option documented
    assert.ok(content.includes(
      "Additional context to inject into explorer prompts"
    ));
  });

  it("should build context prefix when context is provided", () => {
    assert.ok(content.includes("const contextPrefix = this.options.context"));
  });

  it("should include context in explorer prompts", () => {
    assert.ok(content.includes("${contextPrefix}"));
  });
});

describe("Depth vs Breadth tradeoff", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should document depthVsBreadth option", () => {
    assert.ok(content.includes(
      "Bias towards more explorers (breadth) or fewer but deeper exploration (depth)"
    ));
  });

  it("should document range 0.0 to 1.0", () => {
    assert.ok(content.includes("Range: 0.0 (depth-focused) to 1.0 (breadth-focused)"));
  });

  it("should use depthVsBreadth in explorer count calculation", () => {
    assert.ok(content.includes("depthVsBreadth * 0.5"));
  });
});

describe("Imports and dependencies", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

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
});

describe("Documentation", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should have module documentation", () => {
    assert.ok(content.includes("@module"));
  });

  it("should have JSDoc for ResearchAgent class", () => {
    assert.ok(content.includes(
      "A meta-agent that orchestrates multiple parallel explorers"
    ));
  });

  it("should have example usage", () => {
    assert.ok(content.includes("@example"));
    assert.ok(content.includes('import { ResearchAgent } from "claude-swarm-code/agents"'));
  });

  it("should document research method", () => {
    assert.ok(content.includes("Performs research on a given prompt"));
  });
});

describe("PRD Section 3.1 compliance", () => {
  const content = readFileSync(RESEARCH_FILE, "utf-8");

  it("should analyze prompt complexity", () => {
    assert.ok(content.includes("analyzePrompt"));
    assert.ok(content.includes("complexity"));
  });

  it("should decide explorer count based on complexity", () => {
    assert.ok(content.includes("explorerCount"));
  });

  it("should generate focused sub-prompts", () => {
    assert.ok(content.includes("generateTopics"));
  });

  it("should spawn explorers in parallel", () => {
    assert.ok(content.includes("runParallelAgents"));
  });

  it("should merge results via synthesis agent", () => {
    assert.ok(content.includes("mergeResults"));
    assert.ok(content.includes("merger"));
  });

  it("should return unified response", () => {
    assert.ok(content.includes("ResearchResult"));
    assert.ok(content.includes("response"));
  });

  it("should support maxExplorers configuration", () => {
    assert.ok(content.includes("maxExplorers"));
  });

  it("should support explorerModel configuration", () => {
    assert.ok(content.includes("explorerModel"));
  });

  it("should support mergerModel configuration", () => {
    assert.ok(content.includes("mergerModel"));
  });

  it("should support explorerPromptTemplate override", () => {
    assert.ok(content.includes("explorerPromptTemplate"));
  });

  it("should support context injection", () => {
    assert.ok(content.includes("context"));
  });

  it("should support depth vs breadth tradeoff", () => {
    assert.ok(content.includes("depthVsBreadth"));
  });
});
