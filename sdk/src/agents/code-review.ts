/**
 * CodeReviewAgent - A meta-agent for reviewing code changes.
 *
 * The CodeReviewAgent automatically:
 * 1. Spawns specialized parallel reviewers (security, style, logic)
 * 2. Each reviewer focuses on their specific domain
 * 3. Merges results into actionable feedback
 * 4. Returns unified code review response
 *
 * @module
 */

import { Agent } from "../agent.js";
import {
  runParallelAgents,
  type ParallelAgentTask,
  type RunParallelAgentsOptions,
} from "../parallel.js";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Types of specialized reviewers available.
 */
export type ReviewerType = "security" | "style" | "logic";

/**
 * Configuration for a specific reviewer.
 */
export interface ReviewerConfig {
  /**
   * Whether this reviewer is enabled.
   * Defaults to true for all reviewers.
   */
  enabled?: boolean;

  /**
   * Custom system prompt for this reviewer.
   * If not provided, uses the default prompt.
   */
  systemPrompt?: string;

  /**
   * Model to use for this reviewer.
   * If not provided, uses the agent's reviewerModel setting.
   */
  model?: string;
}

/**
 * Configuration options for CodeReviewAgent.
 */
export interface CodeReviewAgentOptions {
  /**
   * Model to use for reviewer agents.
   * Defaults to "haiku" for cost efficiency.
   */
  reviewerModel?: string;

  /**
   * Model to use for the merger/synthesis agent.
   * Defaults to "sonnet" for better synthesis quality.
   */
  mergerModel?: string;

  /**
   * Configuration for the security reviewer.
   */
  securityReviewer?: ReviewerConfig;

  /**
   * Configuration for the style/consistency reviewer.
   */
  styleReviewer?: ReviewerConfig;

  /**
   * Configuration for the logic/correctness reviewer.
   */
  logicReviewer?: ReviewerConfig;

  /**
   * Custom system prompt for the merger agent.
   */
  mergerSystemPrompt?: string;

  /**
   * Workspace key for state persistence.
   */
  workspaceKey?: string;

  /**
   * Additional context to inject into reviewer prompts.
   * This could be style guides, security policies, or codebase conventions.
   */
  context?: string;

  /**
   * Timeout for parallel reviewer execution in milliseconds.
   * Defaults to 300000 (5 minutes).
   */
  timeout?: number;

  /**
   * Callback invoked when a reviewer completes.
   */
  onReviewerComplete?: (reviewerType: ReviewerType, result: string) => void;

  /**
   * Output format for the review.
   * - "detailed": Full analysis with all findings (default)
   * - "summary": Condensed overview with key issues only
   * - "actionable": Only items that require action
   */
  outputFormat?: "detailed" | "summary" | "actionable";

  /**
   * Severity threshold for reporting issues.
   * - "all": Report all issues (default)
   * - "medium": Report medium and high severity only
   * - "high": Report only high severity issues
   */
  severityThreshold?: "all" | "medium" | "high";
}

/**
 * Result from a code review operation.
 */
export interface CodeReviewResult {
  /**
   * The synthesized code review response.
   */
  response: string;

  /**
   * Individual reviewer results for transparency.
   */
  reviewerResults: ReviewerResult[];

  /**
   * Number of reviewers that were run.
   */
  reviewerCount: number;

  /**
   * Total duration in milliseconds.
   */
  totalDuration: number;

  /**
   * Time saved by parallel execution (sum of durations - total duration).
   */
  timeSaved: number;

  /**
   * Summary of issues found by severity.
   */
  issueSummary: IssueSummary;
}

/**
 * Result from a single reviewer.
 */
export interface ReviewerResult {
  /**
   * Reviewer type (security, style, logic).
   */
  type: ReviewerType;

  /**
   * Unique name for this reviewer instance.
   */
  name: string;

  /**
   * The reviewer's findings.
   */
  result: string;

  /**
   * Whether the reviewer succeeded.
   */
  success: boolean;

  /**
   * Duration in milliseconds.
   */
  duration: number;
}

/**
 * Summary of issues found during review.
 */
export interface IssueSummary {
  /**
   * Number of security issues found.
   */
  security: number;

  /**
   * Number of style issues found.
   */
  style: number;

  /**
   * Number of logic issues found.
   */
  logic: number;

  /**
   * Total number of issues.
   */
  total: number;
}

// -----------------------------------------------------------------------------
// Default Prompts
// -----------------------------------------------------------------------------

/**
 * Default system prompt for the security reviewer.
 */
const DEFAULT_SECURITY_REVIEWER_PROMPT = `You are a security-focused code reviewer. Your job is to identify security vulnerabilities, risks, and best practice violations.

Focus areas:
- Injection vulnerabilities (SQL, command, XSS, etc.)
- Authentication and authorization issues
- Data exposure and privacy concerns
- Input validation and sanitization
- Cryptographic weaknesses
- Sensitive data handling
- OWASP Top 10 vulnerabilities
- Security misconfigurations

Instructions:
- Be thorough but avoid false positives
- Rate each issue by severity: HIGH, MEDIUM, or LOW
- Provide specific line references when possible
- Suggest remediation for each issue found
- If no security issues found, explicitly state this

Output format:
For each issue found:
- [SEVERITY] Brief description
- Location: file/line if known
- Risk: What could go wrong
- Fix: How to remediate`;

/**
 * Default system prompt for the style/consistency reviewer.
 */
const DEFAULT_STYLE_REVIEWER_PROMPT = `You are a code style and consistency reviewer. Your job is to ensure code follows best practices for readability, maintainability, and consistency.

Focus areas:
- Naming conventions (variables, functions, classes)
- Code formatting and indentation
- Comment quality and documentation
- Function/method length and complexity
- DRY (Don't Repeat Yourself) violations
- Code organization and structure
- Type annotations and declarations
- Import organization
- Dead code detection

Instructions:
- Focus on actionable improvements
- Consider the codebase's existing conventions
- Rate each issue by priority: HIGH, MEDIUM, or LOW
- Distinguish between style preferences and objective issues
- If code follows good practices, acknowledge this

Output format:
For each issue found:
- [PRIORITY] Brief description
- Location: file/line if known
- Current: What the code does now
- Suggested: How to improve it`;

/**
 * Default system prompt for the logic/correctness reviewer.
 */
const DEFAULT_LOGIC_REVIEWER_PROMPT = `You are a logic and correctness code reviewer. Your job is to identify bugs, logic errors, and potential runtime issues.

Focus areas:
- Off-by-one errors
- Null/undefined handling
- Race conditions
- Edge case handling
- Error handling completeness
- Type mismatches
- Incorrect algorithm implementation
- Resource leaks (memory, file handles, etc.)
- Infinite loops or recursion issues
- State management problems

Instructions:
- Think through code execution paths
- Consider edge cases and boundary conditions
- Rate each issue by severity: HIGH, MEDIUM, or LOW
- Provide test cases that would expose bugs
- If code is logically sound, acknowledge this

Output format:
For each issue found:
- [SEVERITY] Brief description
- Location: file/line if known
- Problem: What's wrong
- Impact: What could happen
- Fix: How to correct it`;

/**
 * Default system prompt for the merger agent.
 */
const DEFAULT_MERGER_SYSTEM_PROMPT = `You are a code review synthesis expert. Your job is to combine findings from multiple specialized reviewers (security, style, and logic) into a coherent, actionable code review.

Instructions:
- Organize findings by severity/priority (HIGH first, then MEDIUM, then LOW)
- Eliminate redundancy while preserving unique insights
- Cross-reference related issues from different reviewers
- Provide a clear executive summary at the top
- Include an overall assessment (APPROVE, REQUEST_CHANGES, or NEEDS_DISCUSSION)
- Group related issues together
- Be concise but thorough
- End with prioritized next steps

Output structure:
1. Executive Summary (2-3 sentences)
2. Overall Assessment: [APPROVE/REQUEST_CHANGES/NEEDS_DISCUSSION]
3. High Priority Issues (if any)
4. Medium Priority Issues (if any)
5. Low Priority Issues (if any)
6. Positive Observations (what's done well)
7. Recommended Next Steps`;

// -----------------------------------------------------------------------------
// CodeReviewAgent Class
// -----------------------------------------------------------------------------

/**
 * A meta-agent that orchestrates multiple parallel reviewers for code review tasks.
 *
 * @example
 * ```typescript
 * import { CodeReviewAgent } from "claude-swarm-code";
 *
 * const reviewer = new CodeReviewAgent({
 *   reviewerModel: "haiku",
 *   mergerModel: "sonnet",
 *   outputFormat: "actionable",
 * });
 *
 * const diff = `
 * + function validateInput(input) {
 * +   return eval(input); // Process the input
 * + }
 * `;
 *
 * const result = await reviewer.review(diff);
 *
 * console.log(result.response);
 * console.log(`Found ${result.issueSummary.total} issues`);
 * console.log(`Time saved: ${result.timeSaved}ms`);
 * ```
 */
export class CodeReviewAgent {
  private options: CodeReviewAgentOptions;

  /**
   * Creates a new CodeReviewAgent with the given options.
   */
  constructor(options?: CodeReviewAgentOptions) {
    this.options = {
      reviewerModel: "haiku",
      mergerModel: "sonnet",
      timeout: 300000,
      outputFormat: "detailed",
      severityThreshold: "all",
      securityReviewer: { enabled: true },
      styleReviewer: { enabled: true },
      logicReviewer: { enabled: true },
      ...options,
    };
  }

  /**
   * Performs a code review on the given code or diff.
   *
   * @param codeOrDiff - The code to review (can be full code or a diff)
   * @param description - Optional description of what the code does or what changed
   * @returns Code review result with synthesized feedback and reviewer details
   */
  async review(
    codeOrDiff: string,
    description?: string
  ): Promise<CodeReviewResult> {
    const startTime = Date.now();

    // Determine which reviewers to run
    const enabledReviewers = this.getEnabledReviewers();

    // If no reviewers enabled, return early
    if (enabledReviewers.length === 0) {
      return {
        response: "No reviewers enabled. Please enable at least one reviewer.",
        reviewerResults: [],
        reviewerCount: 0,
        totalDuration: Date.now() - startTime,
        timeSaved: 0,
        issueSummary: { security: 0, style: 0, logic: 0, total: 0 },
      };
    }

    // If only one reviewer, no need for parallel execution
    if (enabledReviewers.length === 1) {
      return this.singleReviewerReview(
        enabledReviewers[0]!,
        codeOrDiff,
        description,
        startTime
      );
    }

    // Run parallel reviewers
    const reviewerResults = await this.runReviewers(
      enabledReviewers,
      codeOrDiff,
      description
    );

    // Merge results
    const response = await this.mergeResults(
      codeOrDiff,
      description,
      reviewerResults
    );

    const totalDuration = Date.now() - startTime;
    const sumOfDurations = reviewerResults.reduce(
      (sum, r) => sum + r.duration,
      0
    );

    // Parse issue counts from results (simple heuristic)
    const issueSummary = this.countIssues(reviewerResults);

    return {
      response,
      reviewerResults,
      reviewerCount: enabledReviewers.length,
      totalDuration,
      timeSaved: Math.max(0, sumOfDurations - totalDuration),
      issueSummary,
    };
  }

  /**
   * Gets the list of enabled reviewer types.
   */
  private getEnabledReviewers(): ReviewerType[] {
    const reviewers: ReviewerType[] = [];

    if (this.options.securityReviewer?.enabled !== false) {
      reviewers.push("security");
    }
    if (this.options.styleReviewer?.enabled !== false) {
      reviewers.push("style");
    }
    if (this.options.logicReviewer?.enabled !== false) {
      reviewers.push("logic");
    }

    return reviewers;
  }

  /**
   * Performs single-reviewer review (no parallelization needed).
   */
  private async singleReviewerReview(
    reviewerType: ReviewerType,
    codeOrDiff: string,
    description: string | undefined,
    startTime: number
  ): Promise<CodeReviewResult> {
    const reviewerStart = Date.now();

    const systemPrompt = this.getReviewerPrompt(reviewerType);
    const agent = await Agent.define(
      `code-reviewer-${reviewerType}-${Date.now()}`,
      systemPrompt,
      {
        workspaceKey: this.options.workspaceKey,
        model: this.getReviewerModel(reviewerType),
      }
    );

    const prompt = this.buildReviewPrompt(codeOrDiff, description);
    const result = await agent.run(prompt);

    const duration = Date.now() - reviewerStart;
    const totalDuration = Date.now() - startTime;

    const reviewerResult: ReviewerResult = {
      type: reviewerType,
      name: `code-reviewer-${reviewerType}`,
      result,
      success: true,
      duration,
    };

    if (this.options.onReviewerComplete) {
      this.options.onReviewerComplete(reviewerType, result);
    }

    const issueSummary = this.countIssues([reviewerResult]);

    return {
      response: result,
      reviewerResults: [reviewerResult],
      reviewerCount: 1,
      totalDuration,
      timeSaved: 0,
      issueSummary,
    };
  }

  /**
   * Runs parallel reviewer agents.
   */
  private async runReviewers(
    reviewerTypes: ReviewerType[],
    codeOrDiff: string,
    description: string | undefined
  ): Promise<ReviewerResult[]> {
    const timestamp = Date.now();
    const reviewPrompt = this.buildReviewPrompt(codeOrDiff, description);

    // Build parallel tasks
    const tasks: ParallelAgentTask[] = reviewerTypes.map((type) => ({
      name: `code-reviewer-${type}-${timestamp}`,
      systemPrompt: this.getReviewerPrompt(type),
      prompt: reviewPrompt,
      model: this.getReviewerModel(type),
    }));

    // Run in parallel
    const parallelOptions: RunParallelAgentsOptions = {
      timeout: this.options.timeout,
      continueOnError: true, // We want all results even if some fail
      onAgentComplete: this.options.onReviewerComplete
        ? (result) => {
            // Extract reviewer type from name
            const typeMatch = result.name.match(/code-reviewer-(\w+)-/);
            const type = (typeMatch?.[1] ?? "unknown") as ReviewerType;
            this.options.onReviewerComplete!(
              type,
              result.result ?? result.error ?? ""
            );
          }
        : undefined,
    };

    const parallelResult = await runParallelAgents(tasks, parallelOptions);

    // Map to ReviewerResult format
    return parallelResult.results.map((r, index) => {
      const type = reviewerTypes[index] ?? "security";
      return {
        type,
        name: r.name,
        result: r.result ?? r.error ?? "",
        success: r.success,
        duration: r.duration,
      };
    });
  }

  /**
   * Merges reviewer results using a synthesis agent.
   */
  private async mergeResults(
    codeOrDiff: string,
    description: string | undefined,
    reviewerResults: ReviewerResult[]
  ): Promise<string> {
    // Build merger prompt with all reviewer findings
    const findings = reviewerResults
      .map(
        (r) =>
          `## ${this.getReviewerTitle(r.type)} Review\n${r.success ? r.result : `[Failed: ${r.result}]`}`
      )
      .join("\n\n");

    const descriptionText = description
      ? `\nDescription: ${description}`
      : "";

    const formatInstruction = this.getFormatInstruction();
    const severityInstruction = this.getSeverityInstruction();

    const mergerPrompt = `Code being reviewed:
\`\`\`
${codeOrDiff}
\`\`\`
${descriptionText}

Review findings from ${reviewerResults.length} specialized reviewers:

${findings}

${formatInstruction}
${severityInstruction}

Please synthesize these findings into a comprehensive, actionable code review.`;

    const merger = await Agent.define(
      `code-review-merger-${Date.now()}`,
      this.options.mergerSystemPrompt ?? DEFAULT_MERGER_SYSTEM_PROMPT,
      {
        workspaceKey: this.options.workspaceKey,
        model: this.options.mergerModel,
      }
    );

    return merger.run(mergerPrompt);
  }

  /**
   * Gets the system prompt for a specific reviewer type.
   */
  private getReviewerPrompt(type: ReviewerType): string {
    switch (type) {
      case "security":
        return (
          this.options.securityReviewer?.systemPrompt ??
          DEFAULT_SECURITY_REVIEWER_PROMPT
        );
      case "style":
        return (
          this.options.styleReviewer?.systemPrompt ??
          DEFAULT_STYLE_REVIEWER_PROMPT
        );
      case "logic":
        return (
          this.options.logicReviewer?.systemPrompt ??
          DEFAULT_LOGIC_REVIEWER_PROMPT
        );
    }
  }

  /**
   * Gets the model for a specific reviewer type.
   */
  private getReviewerModel(type: ReviewerType): string {
    switch (type) {
      case "security":
        return (
          this.options.securityReviewer?.model ?? this.options.reviewerModel!
        );
      case "style":
        return this.options.styleReviewer?.model ?? this.options.reviewerModel!;
      case "logic":
        return this.options.logicReviewer?.model ?? this.options.reviewerModel!;
    }
  }

  /**
   * Gets the display title for a reviewer type.
   */
  private getReviewerTitle(type: ReviewerType): string {
    switch (type) {
      case "security":
        return "Security";
      case "style":
        return "Style/Consistency";
      case "logic":
        return "Logic/Correctness";
    }
  }

  /**
   * Builds the review prompt with context.
   */
  private buildReviewPrompt(
    codeOrDiff: string,
    description?: string
  ): string {
    const contextPrefix = this.options.context
      ? `Project context:\n${this.options.context}\n\n`
      : "";

    const descriptionText = description
      ? `\nDescription of changes: ${description}\n`
      : "";

    return `${contextPrefix}Please review the following code:
${descriptionText}
\`\`\`
${codeOrDiff}
\`\`\``;
  }

  /**
   * Gets the format instruction based on outputFormat option.
   */
  private getFormatInstruction(): string {
    switch (this.options.outputFormat) {
      case "summary":
        return "Format: Provide a condensed summary with only the key issues and overall assessment.";
      case "actionable":
        return "Format: Only include items that require immediate action. Skip informational findings.";
      default:
        return "Format: Provide a detailed analysis with all findings organized by severity.";
    }
  }

  /**
   * Gets the severity instruction based on severityThreshold option.
   */
  private getSeverityInstruction(): string {
    switch (this.options.severityThreshold) {
      case "high":
        return "Severity filter: Only report HIGH severity/priority issues.";
      case "medium":
        return "Severity filter: Only report MEDIUM and HIGH severity/priority issues.";
      default:
        return "";
    }
  }

  /**
   * Counts issues found in reviewer results (simple heuristic).
   */
  private countIssues(results: ReviewerResult[]): IssueSummary {
    const summary: IssueSummary = {
      security: 0,
      style: 0,
      logic: 0,
      total: 0,
    };

    for (const result of results) {
      if (!result.success) continue;

      // Count severity markers in the result
      const highMatches = result.result.match(/\[HIGH\]/gi) ?? [];
      const mediumMatches = result.result.match(/\[MEDIUM\]/gi) ?? [];
      const lowMatches = result.result.match(/\[LOW\]/gi) ?? [];
      const issueCount =
        highMatches.length + mediumMatches.length + lowMatches.length;

      switch (result.type) {
        case "security":
          summary.security = issueCount;
          break;
        case "style":
          summary.style = issueCount;
          break;
        case "logic":
          summary.logic = issueCount;
          break;
      }
    }

    summary.total = summary.security + summary.style + summary.logic;
    return summary;
  }
}
