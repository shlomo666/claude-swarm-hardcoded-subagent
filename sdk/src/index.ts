/**
 * @shlomo/architect - Architect Dynamic Swarm SDK
 *
 * Jupyter-style persistence for Claude Agent SDK workflows.
 *
 * @packageDocumentation
 */

// Agent wrapper API (Task 2.3)
export { Agent, type AgentDefineOptions, type AgentRunOptions } from "./agent.js";

// State file schema and IO utilities (Task 2.2)
export {
  // Types
  type AgentState,
  type WorkspaceState,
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
  // Parallel execution
  runParallel,
} from "./utils.js";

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
