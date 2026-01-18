/**
 * Minimal Agent wrapper API for Architect Dynamic Swarm.
 *
 * Provides a simple interface for defining and resuming agents with
 * "Jupyter Notebook semantics" - agents persist across script runs.
 *
 * @module
 */

import { query } from "@anthropic-ai/claude-agent-sdk";
import {
  type AgentState,
  type WorkspaceState,
  readState,
  writeState,
} from "./state.js";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Tool configuration preset using Claude Code's default tools.
 */
export interface ToolPreset {
  type: "preset";
  preset: "claude_code";
}

/**
 * Tool configuration for controlling which tools an agent can use.
 */
export interface ToolConfiguration {
  /**
   * Specify the base set of available built-in tools.
   * - `string[]` - Array of specific tool names (e.g., `['Bash', 'Read', 'Edit']`)
   * - `[]` (empty array) - Disable all built-in tools
   * - `{ type: 'preset'; preset: 'claude_code' }` - Use all default Claude Code tools (default)
   *
   * @example Whitelist specific tools
   * ```typescript
   * tools: ['Read', 'Grep', 'Glob']
   * ```
   *
   * @example Use all default tools
   * ```typescript
   * tools: { type: 'preset', preset: 'claude_code' }
   * ```
   */
  tools?: string[] | ToolPreset;

  /**
   * List of tool names that are disallowed. These tools will be removed
   * from the model's context and cannot be used, even if they would
   * otherwise be allowed.
   *
   * @example Blacklist specific tools
   * ```typescript
   * disallowedTools: ['Bash', 'Write']
   * ```
   */
  disallowedTools?: string[];

  /**
   * List of tool names that are auto-allowed without prompting for permission.
   * These tools will execute automatically without asking the user for approval.
   *
   * Note: This does not control which tools are available - use `tools` for that.
   *
   * @example Auto-approve read-only tools
   * ```typescript
   * allowedTools: ['Read', 'Grep', 'Glob']
   * ```
   */
  allowedTools?: string[];
}

/**
 * Options for defining an agent.
 */
export interface AgentDefineOptions extends ToolConfiguration {
  /**
   * Workspace key for state persistence.
   * Defaults to ARCHITECT_WORKSPACE_KEY env var or "default".
   */
  workspaceKey?: string;

  /**
   * Model to use for this agent.
   * Defaults to "claude-sonnet-4-5".
   */
  model?: string;
}

/**
 * Options for running an agent query.
 */
export interface AgentRunOptions extends ToolConfiguration {
  /**
   * Model to use for this query.
   * Overrides the agent's default model.
   */
  model?: string;
}

// -----------------------------------------------------------------------------
// Agent Class
// -----------------------------------------------------------------------------

/**
 * Agent wrapper providing "Jupyter Notebook semantics" for Claude Agent SDK.
 *
 * Agents are defined once and can be resumed across script runs.
 * Each agent's session is persisted to the workspace state file.
 *
 * @example
 * ```typescript
 * // Script 1: Define and run agent
 * const planner = await Agent.define("planner", "You are a planning assistant.");
 * const result = await planner.run("Create a plan for building a web app.");
 *
 * // Script 2: Resume agent with prior context
 * const planner = await Agent.resume("planner");
 * const result = await planner.run("What was the first step in the plan?");
 * ```
 */
export class Agent {
  /** Agent name (unique within workspace) */
  readonly name: string;

  /** System prompt for this agent */
  readonly systemPrompt: string;

  /** Model to use for queries */
  readonly model: string;

  /** Workspace key for state persistence */
  private readonly workspaceKey?: string;

  /** Session ID for resuming conversations (set after first run) */
  private sessionId?: string;

  /** Tool whitelist configuration */
  private readonly tools?: string[] | ToolPreset;

  /** Tool blacklist */
  private readonly disallowedTools?: string[];

  /** Auto-approved tools (no permission prompt) */
  private readonly allowedTools?: string[];

  /**
   * Private constructor - use Agent.define() or Agent.resume() instead.
   */
  private constructor(
    name: string,
    systemPrompt: string,
    model: string,
    workspaceKey?: string,
    sessionId?: string,
    toolConfig?: ToolConfiguration
  ) {
    this.name = name;
    this.systemPrompt = systemPrompt;
    this.model = model;
    this.workspaceKey = workspaceKey;
    this.sessionId = sessionId;
    this.tools = toolConfig?.tools;
    this.disallowedTools = toolConfig?.disallowedTools;
    this.allowedTools = toolConfig?.allowedTools;
  }

  /**
   * Defines a new agent with the given name and system prompt.
   *
   * If an agent with the same name already exists in the workspace,
   * the system prompt is updated and the session is preserved (allowing
   * prompt iteration while maintaining conversation history).
   *
   * @param name - Unique agent name within the workspace
   * @param systemPrompt - System prompt defining agent behavior
   * @param options - Optional configuration
   * @returns Agent instance ready to run queries
   * @throws Error if name is invalid (empty or contains invalid characters)
   */
  static async define(
    name: string,
    systemPrompt: string,
    options?: AgentDefineOptions
  ): Promise<Agent> {
    // Validate name
    validateAgentName(name);

    const workspaceKey = options?.workspaceKey;
    const model = options?.model ?? "claude-sonnet-4-5";

    // Read current state
    const state = await readState(workspaceKey);

    // Get existing session ID if agent exists
    const existingAgent = state.agents[name];
    const sessionId = existingAgent?.sessionId;

    // Update or create agent state
    const now = new Date().toISOString();
    const agentState: AgentState = {
      name,
      systemPrompt,
      sessionId,
      createdAt: existingAgent?.createdAt ?? now,
      lastUsedAt: existingAgent?.lastUsedAt,
    };
    state.agents[name] = agentState;

    // Persist state
    await writeState(state, workspaceKey);

    // Extract tool configuration
    const toolConfig: ToolConfiguration = {
      tools: options?.tools,
      disallowedTools: options?.disallowedTools,
      allowedTools: options?.allowedTools,
    };

    return new Agent(name, systemPrompt, model, workspaceKey, sessionId, toolConfig);
  }

  /**
   * Resumes an existing agent by name.
   *
   * Loads the agent's system prompt and session ID from the workspace state.
   * If the agent has a session ID, queries will resume the prior conversation.
   *
   * @param name - Name of the agent to resume
   * @param options - Optional configuration
   * @returns Agent instance ready to run queries
   * @throws Error if agent doesn't exist in the workspace
   */
  static async resume(
    name: string,
    options?: AgentDefineOptions
  ): Promise<Agent> {
    const workspaceKey = options?.workspaceKey;
    const model = options?.model ?? "claude-sonnet-4-5";

    // Read current state
    const state = await readState(workspaceKey);

    // Get existing agent
    const agentState = state.agents[name];
    if (!agentState) {
      throw new Error(
        `Agent "${name}" not found in workspace. Use Agent.define() to create it first.`
      );
    }

    // Extract tool configuration
    const toolConfig: ToolConfiguration = {
      tools: options?.tools,
      disallowedTools: options?.disallowedTools,
      allowedTools: options?.allowedTools,
    };

    return new Agent(
      name,
      agentState.systemPrompt,
      model,
      workspaceKey,
      agentState.sessionId,
      toolConfig
    );
  }

  /**
   * Runs a query with this agent.
   *
   * If this is the first query for this agent, a new session is created.
   * Subsequent queries resume the existing session, preserving conversation history.
   *
   * @param prompt - User prompt to send to the agent
   * @param options - Optional query configuration
   * @returns Collected assistant text response
   */
  async run(prompt: string, options?: AgentRunOptions): Promise<string> {
    const model = options?.model ?? this.model;

    // Resolve tool configuration (run options override agent defaults)
    const tools = options?.tools ?? this.tools;
    const disallowedTools = options?.disallowedTools ?? this.disallowedTools;
    const allowedTools = options?.allowedTools ?? this.allowedTools;

    // Build query options with proper type
    const queryOptions: {
      model: string;
      systemPrompt: string;
      resume?: string;
      tools?: string[] | ToolPreset;
      disallowedTools?: string[];
      allowedTools?: string[];
    } = {
      model,
      systemPrompt: this.systemPrompt,
    };

    // Resume session if we have one
    if (this.sessionId) {
      queryOptions.resume = this.sessionId;
    }

    // Add tool configuration if specified
    if (tools !== undefined) {
      queryOptions.tools = tools;
    }
    if (disallowedTools !== undefined) {
      queryOptions.disallowedTools = disallowedTools;
    }
    if (allowedTools !== undefined) {
      queryOptions.allowedTools = allowedTools;
    }

    // Run query and collect response
    const response = query({
      prompt,
      options: queryOptions,
    });

    const textBlocks: string[] = [];
    let newSessionId: string | undefined;

    for await (const message of response) {
      if (message.type === "system" && message.subtype === "init") {
        newSessionId = message.session_id;
      } else if (message.type === "assistant") {
        // Collect text content from assistant message
        // SDKAssistantMessage has message.content which is the API message content
        const content = message.message.content;
        if (Array.isArray(content)) {
          for (const block of content) {
            if (block.type === "text") {
              textBlocks.push(block.text);
            }
          }
        }
      }
    }

    // Persist session ID if we got a new one
    if (newSessionId && newSessionId !== this.sessionId) {
      this.sessionId = newSessionId;
      await this.persistSessionId(newSessionId);
    }

    return textBlocks.join("");
  }

  /**
   * Gets the current session ID for this agent.
   *
   * @returns Session ID or undefined if no session exists
   */
  getSessionId(): string | undefined {
    return this.sessionId;
  }

  /**
   * Persists the session ID and updates lastUsedAt timestamp.
   */
  private async persistSessionId(sessionId: string): Promise<void> {
    const state = await readState(this.workspaceKey);

    // Update agent state with new session ID and timestamp
    const agentState = state.agents[this.name];
    if (agentState) {
      agentState.sessionId = sessionId;
      agentState.lastUsedAt = new Date().toISOString();
      await writeState(state, this.workspaceKey);
    }
  }
}

// -----------------------------------------------------------------------------
// Validation Helpers
// -----------------------------------------------------------------------------

/**
 * Valid characters for agent names.
 * Allows alphanumeric, dash, underscore.
 */
const VALID_NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_-]*$/;

/**
 * Maximum length for agent names.
 */
const MAX_NAME_LENGTH = 64;

/**
 * Validates an agent name.
 *
 * @param name - Agent name to validate
 * @throws Error if name is invalid
 */
function validateAgentName(name: string): void {
  if (!name || name.trim() === "") {
    throw new Error("Agent name cannot be empty");
  }

  if (name.length > MAX_NAME_LENGTH) {
    throw new Error(
      `Agent name cannot exceed ${MAX_NAME_LENGTH} characters (got ${name.length})`
    );
  }

  if (!VALID_NAME_PATTERN.test(name)) {
    throw new Error(
      `Agent name "${name}" is invalid. Names must start with a letter and contain only alphanumeric characters, dashes, and underscores.`
    );
  }
}
