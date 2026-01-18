/**
 * Pre-built agent patterns for common use cases.
 *
 * @module
 */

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
