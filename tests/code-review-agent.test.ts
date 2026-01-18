/**
 * Tests for CodeReviewAgent - Pre-built agent pattern for code review tasks.
 */

import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

// Test file paths
const SDK_SRC = join(process.cwd(), "sdk", "src");
const AGENTS_DIR = join(SDK_SRC, "agents");
const CODE_REVIEW_FILE = join(AGENTS_DIR, "code-review.ts");
const AGENTS_INDEX = join(AGENTS_DIR, "index.ts");
const SDK_INDEX = join(SDK_SRC, "index.ts");

describe("CodeReviewAgent Module Structure", () => {
  describe("sdk/src/agents/ directory", () => {
    it("should have agents directory", () => {
      expect(existsSync(AGENTS_DIR)).toBe(true);
    });

    it("should have code-review.ts file", () => {
      expect(existsSync(CODE_REVIEW_FILE)).toBe(true);
    });

    it("should have index.ts file", () => {
      expect(existsSync(AGENTS_INDEX)).toBe(true);
    });
  });

  describe("code-review.ts module exports", () => {
    const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

    it("should export CodeReviewAgent class", () => {
      expect(content).toContain("export class CodeReviewAgent");
    });

    it("should export CodeReviewAgentOptions interface", () => {
      expect(content).toContain("export interface CodeReviewAgentOptions");
    });

    it("should export CodeReviewResult interface", () => {
      expect(content).toContain("export interface CodeReviewResult");
    });

    it("should export ReviewerResult interface", () => {
      expect(content).toContain("export interface ReviewerResult");
    });

    it("should export ReviewerConfig interface", () => {
      expect(content).toContain("export interface ReviewerConfig");
    });

    it("should export ReviewerType type", () => {
      expect(content).toContain("export type ReviewerType");
    });

    it("should export IssueSummary interface", () => {
      expect(content).toContain("export interface IssueSummary");
    });
  });

  describe("agents/index.ts exports", () => {
    const content = readFileSync(AGENTS_INDEX, "utf-8");

    it("should re-export CodeReviewAgent", () => {
      expect(content).toContain("CodeReviewAgent");
    });

    it("should re-export CodeReviewAgentOptions", () => {
      expect(content).toContain("CodeReviewAgentOptions");
    });

    it("should re-export CodeReviewResult", () => {
      expect(content).toContain("CodeReviewResult");
    });

    it("should re-export ReviewerResult", () => {
      expect(content).toContain("ReviewerResult");
    });

    it("should re-export ReviewerConfig", () => {
      expect(content).toContain("ReviewerConfig");
    });

    it("should re-export ReviewerType", () => {
      expect(content).toContain("ReviewerType");
    });

    it("should re-export IssueSummary", () => {
      expect(content).toContain("IssueSummary");
    });

    it("should import from code-review.js", () => {
      expect(content).toContain('from "./code-review.js"');
    });
  });

  describe("sdk/src/index.ts exports", () => {
    const content = readFileSync(SDK_INDEX, "utf-8");

    it("should export from agents module", () => {
      expect(content).toContain('from "./agents/index.js"');
    });

    it("should export CodeReviewAgent", () => {
      expect(content).toContain("CodeReviewAgent");
    });

    it("should export CodeReviewAgentOptions type", () => {
      expect(content).toContain("type CodeReviewAgentOptions");
    });

    it("should export CodeReviewResult type", () => {
      expect(content).toContain("type CodeReviewResult");
    });

    it("should export ReviewerResult type", () => {
      expect(content).toContain("type ReviewerResult");
    });

    it("should export ReviewerConfig type", () => {
      expect(content).toContain("type ReviewerConfig");
    });

    it("should export ReviewerType type", () => {
      expect(content).toContain("type ReviewerType");
    });

    it("should export IssueSummary type", () => {
      expect(content).toContain("type IssueSummary");
    });

    it("should have PRD Section 3.2 comment", () => {
      expect(content).toContain("PRD Section 3.2");
    });
  });
});

describe("ReviewerType type", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should include security reviewer type", () => {
    expect(content).toContain('"security"');
  });

  it("should include style reviewer type", () => {
    expect(content).toContain('"style"');
  });

  it("should include logic reviewer type", () => {
    expect(content).toContain('"logic"');
  });
});

describe("ReviewerConfig interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have enabled option", () => {
    expect(content).toMatch(/enabled\?:\s*boolean/);
  });

  it("should have systemPrompt option", () => {
    expect(content).toMatch(/systemPrompt\?:\s*string/);
  });

  it("should have model option", () => {
    expect(content).toMatch(/model\?:\s*string/);
  });
});

describe("CodeReviewAgentOptions interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have reviewerModel option", () => {
    expect(content).toMatch(/reviewerModel\?:\s*string/);
  });

  it("should have mergerModel option", () => {
    expect(content).toMatch(/mergerModel\?:\s*string/);
  });

  it("should have securityReviewer option", () => {
    expect(content).toMatch(/securityReviewer\?:\s*ReviewerConfig/);
  });

  it("should have styleReviewer option", () => {
    expect(content).toMatch(/styleReviewer\?:\s*ReviewerConfig/);
  });

  it("should have logicReviewer option", () => {
    expect(content).toMatch(/logicReviewer\?:\s*ReviewerConfig/);
  });

  it("should have mergerSystemPrompt option", () => {
    expect(content).toMatch(/mergerSystemPrompt\?:\s*string/);
  });

  it("should have workspaceKey option", () => {
    expect(content).toMatch(/workspaceKey\?:\s*string/);
  });

  it("should have context option", () => {
    expect(content).toMatch(/context\?:\s*string/);
  });

  it("should have timeout option", () => {
    expect(content).toMatch(/timeout\?:\s*number/);
  });

  it("should have onReviewerComplete callback option", () => {
    expect(content).toContain("onReviewerComplete");
  });

  it("should have outputFormat option", () => {
    expect(content).toContain("outputFormat");
    expect(content).toContain('"detailed"');
    expect(content).toContain('"summary"');
    expect(content).toContain('"actionable"');
  });

  it("should have severityThreshold option", () => {
    expect(content).toContain("severityThreshold");
    expect(content).toContain('"all"');
    expect(content).toContain('"medium"');
    expect(content).toContain('"high"');
  });
});

describe("CodeReviewResult interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have response field", () => {
    expect(content).toMatch(/response:\s*string/);
  });

  it("should have reviewerResults field", () => {
    expect(content).toContain("reviewerResults: ReviewerResult[]");
  });

  it("should have reviewerCount field", () => {
    expect(content).toMatch(/reviewerCount:\s*number/);
  });

  it("should have totalDuration field", () => {
    expect(content).toMatch(/totalDuration:\s*number/);
  });

  it("should have timeSaved field", () => {
    expect(content).toMatch(/timeSaved:\s*number/);
  });

  it("should have issueSummary field", () => {
    expect(content).toContain("issueSummary: IssueSummary");
  });
});

describe("ReviewerResult interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have type field", () => {
    expect(content).toContain("type: ReviewerType");
  });

  it("should have name field", () => {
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
});

describe("IssueSummary interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have security count field", () => {
    expect(content).toMatch(/security:\s*number/);
  });

  it("should have style count field", () => {
    expect(content).toMatch(/style:\s*number/);
  });

  it("should have logic count field", () => {
    expect(content).toMatch(/logic:\s*number/);
  });

  it("should have total count field", () => {
    expect(content).toMatch(/total:\s*number/);
  });
});

describe("CodeReviewAgent class", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  describe("constructor", () => {
    it("should accept optional CodeReviewAgentOptions", () => {
      expect(content).toContain("constructor(options?: CodeReviewAgentOptions)");
    });

    it("should set default reviewerModel to haiku", () => {
      expect(content).toContain('reviewerModel: "haiku"');
    });

    it("should set default mergerModel to sonnet", () => {
      expect(content).toContain('mergerModel: "sonnet"');
    });

    it("should set default timeout to 300000", () => {
      expect(content).toContain("timeout: 300000");
    });

    it("should set default outputFormat to detailed", () => {
      expect(content).toContain('outputFormat: "detailed"');
    });

    it("should set default severityThreshold to all", () => {
      expect(content).toContain('severityThreshold: "all"');
    });

    it("should enable all reviewers by default", () => {
      expect(content).toContain("securityReviewer: { enabled: true }");
      expect(content).toContain("styleReviewer: { enabled: true }");
      expect(content).toContain("logicReviewer: { enabled: true }");
    });
  });

  describe("review method", () => {
    it("should have review method", () => {
      expect(content).toContain("async review(");
    });

    it("should accept codeOrDiff parameter", () => {
      expect(content).toContain("codeOrDiff: string");
    });

    it("should accept optional description parameter", () => {
      expect(content).toContain("description?: string");
    });

    it("should return Promise<CodeReviewResult>", () => {
      expect(content).toContain("Promise<CodeReviewResult>");
    });

    it("should get enabled reviewers", () => {
      expect(content).toContain("getEnabledReviewers()");
    });

    it("should handle single reviewer case", () => {
      expect(content).toContain("singleReviewerReview");
    });

    it("should call runReviewers for multiple reviewers", () => {
      expect(content).toContain("runReviewers(");
    });

    it("should call mergeResults after reviewers complete", () => {
      expect(content).toContain("mergeResults(");
    });

    it("should count issues", () => {
      expect(content).toContain("countIssues(reviewerResults)");
    });
  });

  describe("runReviewers method", () => {
    it("should have runReviewers method", () => {
      expect(content).toContain("runReviewers(");
    });

    it("should use runParallelAgents", () => {
      expect(content).toContain("runParallelAgents(tasks");
    });

    it("should build ParallelAgentTask for each reviewer", () => {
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

    it("should include format instruction", () => {
      expect(content).toContain("getFormatInstruction()");
    });

    it("should include severity instruction", () => {
      expect(content).toContain("getSeverityInstruction()");
    });
  });

  describe("getEnabledReviewers method", () => {
    it("should have getEnabledReviewers method", () => {
      expect(content).toContain("getEnabledReviewers(): ReviewerType[]");
    });

    it("should check securityReviewer enabled", () => {
      expect(content).toContain("this.options.securityReviewer?.enabled !== false");
    });

    it("should check styleReviewer enabled", () => {
      expect(content).toContain("this.options.styleReviewer?.enabled !== false");
    });

    it("should check logicReviewer enabled", () => {
      expect(content).toContain("this.options.logicReviewer?.enabled !== false");
    });
  });
});

describe("Default prompts", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  describe("DEFAULT_SECURITY_REVIEWER_PROMPT", () => {
    it("should be defined", () => {
      expect(content).toContain("DEFAULT_SECURITY_REVIEWER_PROMPT");
    });

    it("should focus on security vulnerabilities", () => {
      expect(content).toContain("security vulnerabilities");
    });

    it("should mention injection vulnerabilities", () => {
      expect(content).toContain("Injection vulnerabilities");
    });

    it("should mention OWASP", () => {
      expect(content).toContain("OWASP");
    });

    it("should require severity ratings", () => {
      expect(content).toContain("severity: HIGH, MEDIUM, or LOW");
    });
  });

  describe("DEFAULT_STYLE_REVIEWER_PROMPT", () => {
    it("should be defined", () => {
      expect(content).toContain("DEFAULT_STYLE_REVIEWER_PROMPT");
    });

    it("should focus on style and consistency", () => {
      expect(content).toContain("code style and consistency");
    });

    it("should mention naming conventions", () => {
      expect(content).toContain("Naming conventions");
    });

    it("should mention DRY principle", () => {
      expect(content).toContain("DRY");
    });
  });

  describe("DEFAULT_LOGIC_REVIEWER_PROMPT", () => {
    it("should be defined", () => {
      expect(content).toContain("DEFAULT_LOGIC_REVIEWER_PROMPT");
    });

    it("should focus on logic and correctness", () => {
      expect(content).toContain("logic and correctness");
    });

    it("should mention off-by-one errors", () => {
      expect(content).toContain("Off-by-one errors");
    });

    it("should mention edge cases", () => {
      expect(content).toContain("Edge case handling");
    });

    it("should mention race conditions", () => {
      expect(content).toContain("Race conditions");
    });
  });

  describe("DEFAULT_MERGER_SYSTEM_PROMPT", () => {
    it("should be defined", () => {
      expect(content).toContain("DEFAULT_MERGER_SYSTEM_PROMPT");
    });

    it("should mention code review synthesis", () => {
      expect(content).toContain("code review synthesis");
    });

    it("should mention overall assessment", () => {
      expect(content).toContain("APPROVE, REQUEST_CHANGES, or NEEDS_DISCUSSION");
    });

    it("should organize by severity", () => {
      expect(content).toContain("Organize findings by severity");
    });
  });
});

describe("Context injection", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should support context option in CodeReviewAgentOptions", () => {
    expect(content).toContain(
      "Additional context to inject into reviewer prompts"
    );
  });

  it("should build context prefix when context is provided", () => {
    expect(content).toContain("const contextPrefix = this.options.context");
  });
});

describe("Output format options", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have getFormatInstruction method", () => {
    expect(content).toContain("getFormatInstruction()");
  });

  it("should handle detailed format", () => {
    expect(content).toContain("detailed analysis with all findings");
  });

  it("should handle summary format", () => {
    expect(content).toContain("condensed summary");
  });

  it("should handle actionable format", () => {
    expect(content).toContain("items that require immediate action");
  });
});

describe("Severity threshold options", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have getSeverityInstruction method", () => {
    expect(content).toContain("getSeverityInstruction()");
  });

  it("should handle high severity threshold", () => {
    expect(content).toContain("Only report HIGH severity");
  });

  it("should handle medium severity threshold", () => {
    expect(content).toContain("Only report MEDIUM and HIGH severity");
  });
});

describe("Issue counting", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have countIssues method", () => {
    expect(content).toContain("countIssues(results: ReviewerResult[])");
  });

  it("should count HIGH severity markers", () => {
    expect(content).toContain("\\[HIGH\\]");
  });

  it("should count MEDIUM severity markers", () => {
    expect(content).toContain("\\[MEDIUM\\]");
  });

  it("should count LOW severity markers", () => {
    expect(content).toContain("\\[LOW\\]");
  });

  it("should calculate total issues", () => {
    expect(content).toContain("summary.total = summary.security + summary.style + summary.logic");
  });
});

describe("Imports and dependencies", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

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
});

describe("Documentation", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have module documentation", () => {
    expect(content).toContain("@module");
  });

  it("should have JSDoc for CodeReviewAgent class", () => {
    expect(content).toContain(
      "A meta-agent that orchestrates multiple parallel reviewers"
    );
  });

  it("should have example usage", () => {
    expect(content).toContain("@example");
    expect(content).toContain('import { CodeReviewAgent } from "claude-swarm-code"');
  });

  it("should document review method", () => {
    expect(content).toContain("Performs a code review on the given code or diff");
  });
});

describe("PRD Section 3.2 compliance", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have security reviewer", () => {
    expect(content).toContain("security");
    expect(content).toContain("security-focused code reviewer");
  });

  it("should have style/consistency reviewer", () => {
    expect(content).toContain("style");
    expect(content).toContain("code style and consistency reviewer");
  });

  it("should have logic/correctness reviewer", () => {
    expect(content).toContain("logic");
    expect(content).toContain("logic and correctness code reviewer");
  });

  it("should merge results into actionable feedback", () => {
    expect(content).toContain("mergeResults");
    expect(content).toContain("actionable");
  });

  it("should support configuration structure", () => {
    expect(content).toContain("CodeReviewAgentOptions");
    expect(content).toContain("ReviewerConfig");
  });

  it("should have default prompts for each reviewer", () => {
    expect(content).toContain("DEFAULT_SECURITY_REVIEWER_PROMPT");
    expect(content).toContain("DEFAULT_STYLE_REVIEWER_PROMPT");
    expect(content).toContain("DEFAULT_LOGIC_REVIEWER_PROMPT");
    expect(content).toContain("DEFAULT_MERGER_SYSTEM_PROMPT");
  });

  it("should define output format", () => {
    expect(content).toContain("CodeReviewResult");
    expect(content).toContain("ReviewerResult");
    expect(content).toContain("IssueSummary");
  });

  it("should spawn reviewers in parallel", () => {
    expect(content).toContain("runParallelAgents");
  });

  it("should synthesize results via merger", () => {
    expect(content).toContain("merger");
    expect(content).toContain("synthesize");
  });
});
