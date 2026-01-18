/**
 * claude-swarm-code - Claude Swarm Code SDK
 *
 * Jupyter-style persistence for Claude Agent SDK workflows.
 *
 * @packageDocumentation
 */

// Agent wrapper API (Task 2.3)
export {
  Agent,
  type AgentDefineOptions,
  type AgentRunOptions,
  // Tool configuration types (PRD Section 7)
  type ToolPreset,
  type ToolConfiguration,
} from "./agent.js";

// State file schema and IO utilities (Task 2.2)
export {
  // Types
  type AgentState,
  type WorkspaceState,
  type StalenessCheckOptions,
  type StalenessCheckResult,
  // Path resolution
  sanitizeWorkspaceKey,
  getWorkspaceDir,
  getStateFilePath,
  // State file IO
  createEmptyState,
  isValidState,
  readState,
  readStateSync,
  writeState,
  writeStateSync,
  // Reset helpers
  workspaceExists,
  deleteWorkspace,
  // Session staleness utilities (PRD Section 4.4)
  DEFAULT_STALENESS_THRESHOLD_MS,
  formatDuration,
  checkSessionStaleness,
  checkAllSessionStaleness,
  touchAgentTimestamp,
  touchAgentTimestampSync,
} from "./state.js";

// Convenience utilities (Task 2.4)
export {
  // Types
  type QueryStreamResult,
  type ParallelQueryOptions,
  type ParallelQueryResult,
  // Text block extraction
  extractTextBlocks,
  printAssistantText,
  // Session ID capture
  isSystemInitMessage,
  isAssistantMessage,
  captureSessionId,
  // Stream processing
  collectQueryResult,
  printAndCaptureSession,
  // Parallel execution (Promise.all wrapper)
  runParallel,
} from "./utils.js";

// Parallel agent execution (PRD Section 2.1)
export {
  // Types
  type ParallelAgentTask,
  type ParallelAgentResult,
  type RunParallelAgentsOptions,
  type RunParallelAgentsResult,
  // Functions
  runParallelAgents,
  runAgentProcess,
  getWorkerScriptPath,
} from "./parallel.js";

// Pre-built agent patterns (PRD Section 3)
export {
  // Agent Pattern Base Class (PRD Section 3.4)
  AgentPattern,
  type AgentPatternResult,
  type AgentPatternOptions,
  type WorkerResult,
  type WorkerTask,
  type RunWorkersOptions,
  type RunWorkersResult,
  // Research Agent (PRD Section 3.1)
  ResearchAgent,
  analyzePrompt,
  generateTopics,
  type ResearchAgentOptions,
  type ResearchResult,
  type ExplorerResult,
  // Code Review Agent (PRD Section 3.2)
  CodeReviewAgent,
  type CodeReviewAgentOptions,
  type CodeReviewResult,
  type ReviewerResult,
  type ReviewerConfig,
  type ReviewerType,
  type IssueSummary,
} from "./agents/index.js";

// Agent session helpers (PRD Section 2.2)
export {
  // Types
  type AgentInfo,
  type ListAgentsOptions,
  type GetOrCreateAgentOptions,
  // Functions
  getOrCreateAgent,
  listAgents,
  listAgentsAsync,
  resetWorkspace,
  agentExists,
  agentExistsAsync,
  getAgentInfo,
  getAgentInfoAsync,
} from "./session-helpers.js";

// Re-export query() and core types from Claude Agent SDK (Task 2.4)
export { query } from "@anthropic-ai/claude-agent-sdk";
export type {
  // Core message types
  SDKMessage,
  SDKUserMessage,
  SDKAssistantMessage,
  SDKResultMessage,
  SDKSystemMessage,
  // Query types
  Query,
  Options,
  // Permission types
  PermissionResult,
  PermissionMode,
  // MCP types
  McpServerConfig,
  McpStdioServerConfig,
  McpSSEServerConfig,
  McpHttpServerConfig,
  // Agent definition
  AgentDefinition,
} from "@anthropic-ai/claude-agent-sdk";
