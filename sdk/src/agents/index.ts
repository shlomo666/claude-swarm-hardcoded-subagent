/**
 * Pre-built agent patterns for common use cases.
 *
 * @module
 */

// Agent Pattern Base Class (PRD Section 3.4)
export {
  AgentPattern,
  type AgentPatternResult,
  type AgentPatternOptions,
  type WorkerResult,
  type WorkerTask,
  type RunWorkersOptions,
  type RunWorkersResult,
} from "./base.js";

export {
  ResearchAgent,
  analyzePrompt,
  generateTopics,
  type ResearchAgentOptions,
  type ResearchResult,
  type ExplorerResult,
} from "./research.js";

export {
  CodeReviewAgent,
  type CodeReviewAgentOptions,
  type CodeReviewResult,
  type ReviewerResult,
  type ReviewerConfig,
  type ReviewerType,
  type IssueSummary,
} from "./code-review.js";
