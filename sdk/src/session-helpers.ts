/**
 * Agent session helper utilities for convenient workspace management.
 *
 * Provides utility functions that abstract common patterns:
 * - getOrCreateAgent: Resume if exists, define if not
 * - listAgents: See what agents are defined in a workspace
 * - resetWorkspace: Delete workspace and all its agents (alias for deleteWorkspace)
 *
 * @module
 */

import { Agent, type AgentDefineOptions } from "./agent.js";
import {
  type AgentState,
  readState,
  readStateSync,
  deleteWorkspace,
} from "./state.js";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Summary information about an agent in a workspace.
 */
export interface AgentInfo {
  /** Agent name */
  name: string;
  /** System prompt (truncated to 100 chars for display) */
  systemPromptPreview: string;
  /** Full system prompt */
  systemPrompt: string;
  /** Whether the agent has an active session */
  hasSession: boolean;
  /** Session ID if present */
  sessionId?: string;
  /** When the agent was created (ISO timestamp) */
  createdAt?: string;
  /** When the agent was last used (ISO timestamp) */
  lastUsedAt?: string;
}

/**
 * Options for listing agents.
 */
export interface ListAgentsOptions {
  /**
   * Workspace key for state persistence.
   * Defaults to ARCHITECT_WORKSPACE_KEY env var or "default".
   */
  workspaceKey?: string;
}

/**
 * Options for getOrCreateAgent.
 */
export interface GetOrCreateAgentOptions extends AgentDefineOptions {
  /**
   * If true, always update the system prompt even if agent exists.
   * If false (default), preserve the existing system prompt.
   */
  updatePrompt?: boolean;
}

// -----------------------------------------------------------------------------
// Session Helpers
// -----------------------------------------------------------------------------

/**
 * Gets an existing agent or creates a new one if it doesn't exist.
 *
 * This is the "safe resume with fallback" pattern - it tries to resume
 * an existing agent, but falls back to defining a new one if the agent
 * doesn't exist.
 *
 * @param name - Agent name (unique within workspace)
 * @param systemPrompt - System prompt to use if creating new agent
 * @param options - Optional configuration
 * @returns Agent instance ready to run queries
 *
 * @example
 * ```typescript
 * // Safe pattern: works whether agent exists or not
 * const planner = await getOrCreateAgent("planner", "You are a planning assistant.");
 * const result = await planner.run("What should I work on next?");
 * ```
 */
export async function getOrCreateAgent(
  name: string,
  systemPrompt: string,
  options?: GetOrCreateAgentOptions
): Promise<Agent> {
  const workspaceKey = options?.workspaceKey;
  const updatePrompt = options?.updatePrompt ?? false;

  // Read current state to check if agent exists
  const state = await readState(workspaceKey);
  const existingAgent = state.agents[name];

  if (existingAgent && !updatePrompt) {
    // Agent exists, resume it with existing system prompt
    return Agent.resume(name, options);
  } else {
    // Agent doesn't exist OR we want to update the prompt
    // Use define which handles both cases (creates new or updates existing)
    return Agent.define(name, systemPrompt, options);
  }
}

/**
 * Lists all agents defined in a workspace.
 *
 * Returns summary information about each agent including:
 * - Name
 * - System prompt preview (truncated)
 * - Whether it has an active session
 * - Creation and last use timestamps
 *
 * @param options - Optional configuration
 * @returns Array of agent info objects
 *
 * @example
 * ```typescript
 * const agents = listAgents();
 * console.log(`${agents.length} agents defined:`);
 * for (const agent of agents) {
 *   console.log(`  - ${agent.name}: ${agent.systemPromptPreview}`);
 *   if (agent.hasSession) {
 *     console.log(`    Last used: ${agent.lastUsedAt}`);
 *   }
 * }
 * ```
 */
export function listAgents(options?: ListAgentsOptions): AgentInfo[] {
  const workspaceKey = options?.workspaceKey;
  const state = readStateSync(workspaceKey);

  const agents: AgentInfo[] = [];

  for (const [name, agentState] of Object.entries(state.agents)) {
    agents.push(agentStateToInfo(name, agentState));
  }

  // Sort by name for consistent ordering
  agents.sort((a, b) => a.name.localeCompare(b.name));

  return agents;
}

/**
 * Async version of listAgents.
 *
 * @param options - Optional configuration
 * @returns Promise resolving to array of agent info objects
 */
export async function listAgentsAsync(options?: ListAgentsOptions): Promise<AgentInfo[]> {
  const workspaceKey = options?.workspaceKey;
  const state = await readState(workspaceKey);

  const agents: AgentInfo[] = [];

  for (const [name, agentState] of Object.entries(state.agents)) {
    agents.push(agentStateToInfo(name, agentState));
  }

  // Sort by name for consistent ordering
  agents.sort((a, b) => a.name.localeCompare(b.name));

  return agents;
}

/**
 * Resets a workspace by deleting it and all its agents.
 *
 * This is an alias for deleteWorkspace() provided for semantic clarity.
 * After calling this, all agents in the workspace will need to be
 * redefined.
 *
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns True if workspace was deleted, false if it didn't exist
 *
 * @example
 * ```typescript
 * // Start fresh with a clean workspace
 * resetWorkspace();
 *
 * // Or reset a specific workspace
 * resetWorkspace("my-feature");
 * ```
 */
export function resetWorkspace(workspaceKey?: string): boolean {
  return deleteWorkspace(workspaceKey);
}

/**
 * Checks if an agent exists in a workspace.
 *
 * @param name - Agent name to check
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns True if agent exists, false otherwise
 *
 * @example
 * ```typescript
 * if (agentExists("planner")) {
 *   const planner = await Agent.resume("planner");
 * } else {
 *   const planner = await Agent.define("planner", "...");
 * }
 * ```
 */
export function agentExists(name: string, workspaceKey?: string): boolean {
  const state = readStateSync(workspaceKey);
  return name in state.agents;
}

/**
 * Async version of agentExists.
 *
 * @param name - Agent name to check
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns Promise resolving to true if agent exists, false otherwise
 */
export async function agentExistsAsync(name: string, workspaceKey?: string): Promise<boolean> {
  const state = await readState(workspaceKey);
  return name in state.agents;
}

/**
 * Gets information about a specific agent without loading it.
 *
 * @param name - Agent name
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns Agent info or null if agent doesn't exist
 *
 * @example
 * ```typescript
 * const info = getAgentInfo("planner");
 * if (info) {
 *   console.log(`Planner created: ${info.createdAt}`);
 *   console.log(`Last used: ${info.lastUsedAt}`);
 * }
 * ```
 */
export function getAgentInfo(name: string, workspaceKey?: string): AgentInfo | null {
  const state = readStateSync(workspaceKey);
  const agentState = state.agents[name];

  if (!agentState) {
    return null;
  }

  return agentStateToInfo(name, agentState);
}

/**
 * Async version of getAgentInfo.
 *
 * @param name - Agent name
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns Promise resolving to agent info or null if agent doesn't exist
 */
export async function getAgentInfoAsync(name: string, workspaceKey?: string): Promise<AgentInfo | null> {
  const state = await readState(workspaceKey);
  const agentState = state.agents[name];

  if (!agentState) {
    return null;
  }

  return agentStateToInfo(name, agentState);
}

// -----------------------------------------------------------------------------
// Internal Helpers
// -----------------------------------------------------------------------------

/**
 * Converts an AgentState to AgentInfo.
 */
function agentStateToInfo(name: string, agentState: AgentState): AgentInfo {
  const systemPromptPreview = agentState.systemPrompt.length > 100
    ? agentState.systemPrompt.slice(0, 97) + "..."
    : agentState.systemPrompt;

  return {
    name,
    systemPromptPreview,
    systemPrompt: agentState.systemPrompt,
    hasSession: !!agentState.sessionId,
    sessionId: agentState.sessionId,
    createdAt: agentState.createdAt,
    lastUsedAt: agentState.lastUsedAt,
  };
}
