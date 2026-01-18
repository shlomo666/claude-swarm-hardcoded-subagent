/**
 * Tests for CodeReviewAgent - Pre-built agent pattern for code review tasks.
 */

import { describe, it } from "node:test";
import assert from "node:assert";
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
      assert.strictEqual(existsSync(AGENTS_DIR), true);
    });

    it("should have code-review.ts file", () => {
      assert.strictEqual(existsSync(CODE_REVIEW_FILE), true);
    });

    it("should have index.ts file", () => {
      assert.strictEqual(existsSync(AGENTS_INDEX), true);
    });
  });

  describe("code-review.ts module exports", () => {
    const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

    it("should export CodeReviewAgent class", () => {
      assert.ok(content.includes("export class CodeReviewAgent"));
    });

    it("should export CodeReviewAgentOptions interface", () => {
      assert.ok(content.includes("export interface CodeReviewAgentOptions"));
    });

    it("should export CodeReviewResult interface", () => {
      assert.ok(content.includes("export interface CodeReviewResult"));
    });

    it("should export ReviewerResult interface", () => {
      assert.ok(content.includes("export interface ReviewerResult"));
    });

    it("should export ReviewerConfig interface", () => {
      assert.ok(content.includes("export interface ReviewerConfig"));
    });

    it("should export ReviewerType type", () => {
      assert.ok(content.includes("export type ReviewerType"));
    });

    it("should export IssueSummary interface", () => {
      assert.ok(content.includes("export interface IssueSummary"));
    });
  });

  describe("agents/index.ts exports", () => {
    const content = readFileSync(AGENTS_INDEX, "utf-8");

    it("should re-export CodeReviewAgent", () => {
      assert.ok(content.includes("CodeReviewAgent"));
    });

    it("should re-export CodeReviewAgentOptions", () => {
      assert.ok(content.includes("CodeReviewAgentOptions"));
    });

    it("should re-export CodeReviewResult", () => {
      assert.ok(content.includes("CodeReviewResult"));
    });

    it("should re-export ReviewerResult", () => {
      assert.ok(content.includes("ReviewerResult"));
    });

    it("should re-export ReviewerConfig", () => {
      assert.ok(content.includes("ReviewerConfig"));
    });

    it("should re-export ReviewerType", () => {
      assert.ok(content.includes("ReviewerType"));
    });

    it("should re-export IssueSummary", () => {
      assert.ok(content.includes("IssueSummary"));
    });

    it("should import from code-review.js", () => {
      assert.ok(content.includes('from "./code-review.js"'));
    });
  });

  describe("sdk/src/index.ts exports", () => {
    const content = readFileSync(SDK_INDEX, "utf-8");

    it("should export from agents module", () => {
      assert.ok(content.includes('from "./agents/index.js"'));
    });

    it("should export CodeReviewAgent", () => {
      assert.ok(content.includes("CodeReviewAgent"));
    });

    it("should export CodeReviewAgentOptions type", () => {
      assert.ok(content.includes("type CodeReviewAgentOptions"));
    });

    it("should export CodeReviewResult type", () => {
      assert.ok(content.includes("type CodeReviewResult"));
    });

    it("should export ReviewerResult type", () => {
      assert.ok(content.includes("type ReviewerResult"));
    });

    it("should export ReviewerConfig type", () => {
      assert.ok(content.includes("type ReviewerConfig"));
    });

    it("should export ReviewerType type", () => {
      assert.ok(content.includes("type ReviewerType"));
    });

    it("should export IssueSummary type", () => {
      assert.ok(content.includes("type IssueSummary"));
    });

    it("should have PRD Section 3.2 comment", () => {
      assert.ok(content.includes("PRD Section 3.2"));
    });
  });
});

describe("ReviewerType type", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should include security reviewer type", () => {
    assert.ok(content.includes('"security"'));
  });

  it("should include style reviewer type", () => {
    assert.ok(content.includes('"style"'));
  });

  it("should include logic reviewer type", () => {
    assert.ok(content.includes('"logic"'));
  });
});

describe("ReviewerConfig interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have enabled option", () => {
    assert.ok(/enabled\?:\s*boolean/.test(content));
  });

  it("should have systemPrompt option", () => {
    assert.ok(/systemPrompt\?:\s*string/.test(content));
  });

  it("should have model option", () => {
    assert.ok(/model\?:\s*string/.test(content));
  });
});

describe("CodeReviewAgentOptions interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have reviewerModel option", () => {
    assert.ok(/reviewerModel\?:\s*string/.test(content));
  });

  it("should have mergerModel option", () => {
    assert.ok(/mergerModel\?:\s*string/.test(content));
  });

  it("should have securityReviewer option", () => {
    assert.ok(/securityReviewer\?:\s*ReviewerConfig/.test(content));
  });

  it("should have styleReviewer option", () => {
    assert.ok(/styleReviewer\?:\s*ReviewerConfig/.test(content));
  });

  it("should have logicReviewer option", () => {
    assert.ok(/logicReviewer\?:\s*ReviewerConfig/.test(content));
  });

  it("should have mergerSystemPrompt option", () => {
    assert.ok(/mergerSystemPrompt\?:\s*string/.test(content));
  });

  it("should have workspaceKey option", () => {
    assert.ok(/workspaceKey\?:\s*string/.test(content));
  });

  it("should have context option", () => {
    assert.ok(/context\?:\s*string/.test(content));
  });

  it("should have timeout option", () => {
    assert.ok(/timeout\?:\s*number/.test(content));
  });

  it("should have onReviewerComplete callback option", () => {
    assert.ok(content.includes("onReviewerComplete"));
  });

  it("should have outputFormat option", () => {
    assert.ok(content.includes("outputFormat"));
    assert.ok(content.includes('"detailed"'));
    assert.ok(content.includes('"summary"'));
    assert.ok(content.includes('"actionable"'));
  });

  it("should have severityThreshold option", () => {
    assert.ok(content.includes("severityThreshold"));
    assert.ok(content.includes('"all"'));
    assert.ok(content.includes('"medium"'));
    assert.ok(content.includes('"high"'));
  });
});

describe("CodeReviewResult interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have response field", () => {
    assert.ok(/response:\s*string/.test(content));
  });

  it("should have reviewerResults field", () => {
    assert.ok(content.includes("reviewerResults: ReviewerResult[]"));
  });

  it("should have reviewerCount field", () => {
    assert.ok(/reviewerCount:\s*number/.test(content));
  });

  it("should have totalDuration field", () => {
    assert.ok(/totalDuration:\s*number/.test(content));
  });

  it("should have timeSaved field", () => {
    assert.ok(/timeSaved:\s*number/.test(content));
  });

  it("should have issueSummary field", () => {
    assert.ok(content.includes("issueSummary: IssueSummary"));
  });
});

describe("ReviewerResult interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have type field", () => {
    assert.ok(content.includes("type: ReviewerType"));
  });

  it("should have name field", () => {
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
});

describe("IssueSummary interface", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have security count field", () => {
    assert.ok(/security:\s*number/.test(content));
  });

  it("should have style count field", () => {
    assert.ok(/style:\s*number/.test(content));
  });

  it("should have logic count field", () => {
    assert.ok(/logic:\s*number/.test(content));
  });

  it("should have total count field", () => {
    assert.ok(/total:\s*number/.test(content));
  });
});

describe("CodeReviewAgent class", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  describe("constructor", () => {
    it("should accept optional CodeReviewAgentOptions", () => {
      assert.ok(content.includes("constructor(options?: CodeReviewAgentOptions)"));
    });

    it("should set default reviewerModel to haiku", () => {
      assert.ok(content.includes('reviewerModel: "haiku"'));
    });

    it("should set default mergerModel to sonnet", () => {
      assert.ok(content.includes('mergerModel: "sonnet"'));
    });

    it("should set default timeout to 300000", () => {
      assert.ok(content.includes("timeout: 300000"));
    });

    it("should set default outputFormat to detailed", () => {
      assert.ok(content.includes('outputFormat: "detailed"'));
    });

    it("should set default severityThreshold to all", () => {
      assert.ok(content.includes('severityThreshold: "all"'));
    });

    it("should enable all reviewers by default", () => {
      assert.ok(content.includes("securityReviewer: { enabled: true }"));
      assert.ok(content.includes("styleReviewer: { enabled: true }"));
      assert.ok(content.includes("logicReviewer: { enabled: true }"));
    });
  });

  describe("review method", () => {
    it("should have review method", () => {
      assert.ok(content.includes("async review("));
    });

    it("should accept codeOrDiff parameter", () => {
      assert.ok(content.includes("codeOrDiff: string"));
    });

    it("should accept optional description parameter", () => {
      assert.ok(content.includes("description?: string"));
    });

    it("should return Promise<CodeReviewResult>", () => {
      assert.ok(content.includes("Promise<CodeReviewResult>"));
    });

    it("should get enabled reviewers", () => {
      assert.ok(content.includes("getEnabledReviewers()"));
    });

    it("should handle single reviewer case", () => {
      assert.ok(content.includes("singleReviewerReview"));
    });

    it("should call runReviewers for multiple reviewers", () => {
      assert.ok(content.includes("runReviewers("));
    });

    it("should call mergeResults after reviewers complete", () => {
      assert.ok(content.includes("mergeResults("));
    });

    it("should count issues", () => {
      assert.ok(content.includes("countIssues(reviewerResults)"));
    });
  });

  describe("runReviewers method", () => {
    it("should have runReviewers method", () => {
      assert.ok(content.includes("runReviewers("));
    });

    it("should use runParallelAgents", () => {
      assert.ok(content.includes("runParallelAgents(tasks"));
    });

    it("should build ParallelAgentTask for each reviewer", () => {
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

    it("should include format instruction", () => {
      assert.ok(content.includes("getFormatInstruction()"));
    });

    it("should include severity instruction", () => {
      assert.ok(content.includes("getSeverityInstruction()"));
    });
  });

  describe("getEnabledReviewers method", () => {
    it("should have getEnabledReviewers method", () => {
      assert.ok(content.includes("getEnabledReviewers(): ReviewerType[]"));
    });

    it("should check securityReviewer enabled", () => {
      assert.ok(content.includes("this.options.securityReviewer?.enabled !== false"));
    });

    it("should check styleReviewer enabled", () => {
      assert.ok(content.includes("this.options.styleReviewer?.enabled !== false"));
    });

    it("should check logicReviewer enabled", () => {
      assert.ok(content.includes("this.options.logicReviewer?.enabled !== false"));
    });
  });
});

describe("Default prompts", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  describe("DEFAULT_SECURITY_REVIEWER_PROMPT", () => {
    it("should be defined", () => {
      assert.ok(content.includes("DEFAULT_SECURITY_REVIEWER_PROMPT"));
    });

    it("should focus on security vulnerabilities", () => {
      assert.ok(content.includes("security vulnerabilities"));
    });

    it("should mention injection vulnerabilities", () => {
      assert.ok(content.includes("Injection vulnerabilities"));
    });

    it("should mention OWASP", () => {
      assert.ok(content.includes("OWASP"));
    });

    it("should require severity ratings", () => {
      assert.ok(content.includes("severity: HIGH, MEDIUM, or LOW"));
    });
  });

  describe("DEFAULT_STYLE_REVIEWER_PROMPT", () => {
    it("should be defined", () => {
      assert.ok(content.includes("DEFAULT_STYLE_REVIEWER_PROMPT"));
    });

    it("should focus on style and consistency", () => {
      assert.ok(content.includes("code style and consistency"));
    });

    it("should mention naming conventions", () => {
      assert.ok(content.includes("Naming conventions"));
    });

    it("should mention DRY principle", () => {
      assert.ok(content.includes("DRY"));
    });
  });

  describe("DEFAULT_LOGIC_REVIEWER_PROMPT", () => {
    it("should be defined", () => {
      assert.ok(content.includes("DEFAULT_LOGIC_REVIEWER_PROMPT"));
    });

    it("should focus on logic and correctness", () => {
      assert.ok(content.includes("logic and correctness"));
    });

    it("should mention off-by-one errors", () => {
      assert.ok(content.includes("Off-by-one errors"));
    });

    it("should mention edge cases", () => {
      assert.ok(content.includes("Edge case handling"));
    });

    it("should mention race conditions", () => {
      assert.ok(content.includes("Race conditions"));
    });
  });

  describe("DEFAULT_MERGER_SYSTEM_PROMPT", () => {
    it("should be defined", () => {
      assert.ok(content.includes("DEFAULT_MERGER_SYSTEM_PROMPT"));
    });

    it("should mention code review synthesis", () => {
      assert.ok(content.includes("code review synthesis"));
    });

    it("should mention overall assessment", () => {
      assert.ok(content.includes("APPROVE, REQUEST_CHANGES, or NEEDS_DISCUSSION"));
    });

    it("should organize by severity", () => {
      assert.ok(content.includes("Organize findings by severity"));
    });
  });
});

describe("Context injection", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should support context option in CodeReviewAgentOptions", () => {
    assert.ok(content.includes(
      "Additional context to inject into reviewer prompts"
    ));
  });

  it("should build context prefix when context is provided", () => {
    assert.ok(content.includes("const contextPrefix = this.options.context"));
  });
});

describe("Output format options", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have getFormatInstruction method", () => {
    assert.ok(content.includes("getFormatInstruction()"));
  });

  it("should handle detailed format", () => {
    assert.ok(content.includes("detailed analysis with all findings"));
  });

  it("should handle summary format", () => {
    assert.ok(content.includes("condensed summary"));
  });

  it("should handle actionable format", () => {
    assert.ok(content.includes("items that require immediate action"));
  });
});

describe("Severity threshold options", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have getSeverityInstruction method", () => {
    assert.ok(content.includes("getSeverityInstruction()"));
  });

  it("should handle high severity threshold", () => {
    assert.ok(content.includes("Only report HIGH severity"));
  });

  it("should handle medium severity threshold", () => {
    assert.ok(content.includes("Only report MEDIUM and HIGH severity"));
  });
});

describe("Issue counting", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have countIssues method", () => {
    assert.ok(content.includes("countIssues(results: ReviewerResult[])"));
  });

  it("should count HIGH severity markers", () => {
    assert.ok(content.includes("\\[HIGH\\]"));
  });

  it("should count MEDIUM severity markers", () => {
    assert.ok(content.includes("\\[MEDIUM\\]"));
  });

  it("should count LOW severity markers", () => {
    assert.ok(content.includes("\\[LOW\\]"));
  });

  it("should calculate total issues", () => {
    assert.ok(content.includes("summary.total = summary.security + summary.style + summary.logic"));
  });
});

describe("Imports and dependencies", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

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
});

describe("Documentation", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have module documentation", () => {
    assert.ok(content.includes("@module"));
  });

  it("should have JSDoc for CodeReviewAgent class", () => {
    assert.ok(content.includes(
      "A meta-agent that orchestrates multiple parallel reviewers"
    ));
  });

  it("should have example usage", () => {
    assert.ok(content.includes("@example"));
    assert.ok(content.includes('import { CodeReviewAgent } from "claude-swarm-code"'));
  });

  it("should document review method", () => {
    assert.ok(content.includes("Performs a code review on the given code or diff"));
  });
});

describe("PRD Section 3.2 compliance", () => {
  const content = readFileSync(CODE_REVIEW_FILE, "utf-8");

  it("should have security reviewer", () => {
    assert.ok(content.includes("security"));
    assert.ok(content.includes("security-focused code reviewer"));
  });

  it("should have style/consistency reviewer", () => {
    assert.ok(content.includes("style"));
    assert.ok(content.includes("code style and consistency reviewer"));
  });

  it("should have logic/correctness reviewer", () => {
    assert.ok(content.includes("logic"));
    assert.ok(content.includes("logic and correctness code reviewer"));
  });

  it("should merge results into actionable feedback", () => {
    assert.ok(content.includes("mergeResults"));
    assert.ok(content.includes("actionable"));
  });

  it("should support configuration structure", () => {
    assert.ok(content.includes("CodeReviewAgentOptions"));
    assert.ok(content.includes("ReviewerConfig"));
  });

  it("should have default prompts for each reviewer", () => {
    assert.ok(content.includes("DEFAULT_SECURITY_REVIEWER_PROMPT"));
    assert.ok(content.includes("DEFAULT_STYLE_REVIEWER_PROMPT"));
    assert.ok(content.includes("DEFAULT_LOGIC_REVIEWER_PROMPT"));
    assert.ok(content.includes("DEFAULT_MERGER_SYSTEM_PROMPT"));
  });

  it("should define output format", () => {
    assert.ok(content.includes("CodeReviewResult"));
    assert.ok(content.includes("ReviewerResult"));
    assert.ok(content.includes("IssueSummary"));
  });

  it("should spawn reviewers in parallel", () => {
    assert.ok(content.includes("runParallelAgents"));
  });

  it("should synthesize results via merger", () => {
    assert.ok(content.includes("merger"));
    assert.ok(content.includes("synthesize"));
  });
});
