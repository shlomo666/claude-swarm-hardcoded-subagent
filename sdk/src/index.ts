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
