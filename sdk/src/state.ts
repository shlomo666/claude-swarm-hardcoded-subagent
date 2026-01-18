/**
 * State file schema and file IO utilities for Architect Dynamic Swarm.
 *
 * Provides "Jupyter Notebook semantics" for agents: persist agent definitions
 * and session IDs so agents can be resumed across script runs.
 *
 * @module
 */

import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";

// -----------------------------------------------------------------------------
// State Schema Types
// -----------------------------------------------------------------------------

/**
 * Persisted agent definition and session state.
 */
export interface AgentState {
  /** Agent name (unique within workspace) */
  name: string;
  /** System prompt used when agent was defined */
  systemPrompt: string;
  /** Claude Agent SDK session ID for resuming conversations */
  sessionId?: string;
}

/**
 * Workspace state persisted to session.json.
 */
export interface WorkspaceState {
  /** Unique workspace identifier */
  workspaceId: string;
  /** Map of agent name to agent state */
  agents: Record<string, AgentState>;
}

// -----------------------------------------------------------------------------
// Path Resolution
// -----------------------------------------------------------------------------

/** Default base directory for workspace state */
const DEFAULT_BASE_DIR = ".architect";

/** Default workspace key when not specified */
const DEFAULT_WORKSPACE_KEY = "default";

/**
 * Sanitizes a workspace key to be safe for use in file paths.
 * Replaces unsafe characters with underscores.
 *
 * @param workspaceKey - Raw workspace key string
 * @returns Sanitized workspace key safe for file paths
 */
export function sanitizeWorkspaceKey(workspaceKey: string): string {
  if (!workspaceKey || workspaceKey.trim() === "") {
    return DEFAULT_WORKSPACE_KEY;
  }

  // Replace path separators, null bytes, and other unsafe characters
  // Allow alphanumeric, dash, underscore, and dot
  return workspaceKey
    .replace(/[^a-zA-Z0-9\-_.]/g, "_")
    .replace(/^\.+/, "_") // Don't start with dots (hidden files, parent traversal)
    .replace(/\.+$/, "_") // Don't end with dots
    .slice(0, 255); // Limit length for filesystem compatibility
}

/**
 * Gets the workspace directory path for a given workspace key.
 *
 * @param workspaceKey - Workspace key (defaults to ARCHITECT_WORKSPACE_KEY env var or "default")
 * @returns Absolute path to the workspace directory
 */
export function getWorkspaceDir(workspaceKey?: string): string {
  const key = workspaceKey ?? process.env["ARCHITECT_WORKSPACE_KEY"] ?? DEFAULT_WORKSPACE_KEY;
  const sanitizedKey = sanitizeWorkspaceKey(key);
  return resolve(process.cwd(), DEFAULT_BASE_DIR, "workspaces", sanitizedKey);
}

/**
 * Gets the state file path for a given workspace key.
 *
 * Resolution order:
 * 1. ARCHITECT_SESSION_FILE env var (absolute override)
 * 2. Computed from ARCHITECT_WORKSPACE_KEY + base dir
 *
 * @param workspaceKey - Workspace key (defaults to ARCHITECT_WORKSPACE_KEY env var or "default")
 * @returns Absolute path to the session.json file
 */
export function getStateFilePath(workspaceKey?: string): string {
  // Allow absolute path override via env var
  const override = process.env["ARCHITECT_SESSION_FILE"];
  if (override) {
    return resolve(override);
  }

  return join(getWorkspaceDir(workspaceKey), "session.json");
}

// -----------------------------------------------------------------------------
// State File IO
// -----------------------------------------------------------------------------

/**
 * Creates an empty workspace state with a new unique ID.
 *
 * @returns New empty workspace state
 */
export function createEmptyState(): WorkspaceState {
  return {
    workspaceId: randomUUID(),
    agents: {},
  };
}

/**
 * Validates that an object conforms to the WorkspaceState schema.
 *
 * @param data - Data to validate
 * @returns True if valid WorkspaceState, false otherwise
 */
export function isValidState(data: unknown): data is WorkspaceState {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const obj = data as Record<string, unknown>;

  // Check required fields
  if (typeof obj["workspaceId"] !== "string") {
    return false;
  }

  if (typeof obj["agents"] !== "object" || obj["agents"] === null || Array.isArray(obj["agents"])) {
    return false;
  }

  // Validate each agent
  const agents = obj["agents"] as Record<string, unknown>;
  for (const [name, agent] of Object.entries(agents)) {
    if (typeof agent !== "object" || agent === null) {
      return false;
    }

    const agentObj = agent as Record<string, unknown>;

    if (typeof agentObj["name"] !== "string" || agentObj["name"] !== name) {
      return false;
    }

    if (typeof agentObj["systemPrompt"] !== "string") {
      return false;
    }

    // sessionId is optional but must be string if present
    if (agentObj["sessionId"] !== undefined && typeof agentObj["sessionId"] !== "string") {
      return false;
    }
  }

  return true;
}

/**
 * Reads the workspace state from the state file.
 *
 * Handles:
 * - Missing file: returns new empty state
 * - Invalid JSON: returns new empty state (logs warning)
 * - Schema mismatch: returns new empty state (logs warning)
 *
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns Workspace state (existing or new empty state)
 */
export async function readState(workspaceKey?: string): Promise<WorkspaceState> {
  const filePath = getStateFilePath(workspaceKey);

  try {
    const content = await readFile(filePath, "utf-8");
    const data = JSON.parse(content);

    if (!isValidState(data)) {
      console.warn(`[architect] Invalid state file schema at ${filePath}, creating new state`);
      return createEmptyState();
    }

    return data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      // File doesn't exist, return empty state
      return createEmptyState();
    }

    if (error instanceof SyntaxError) {
      console.warn(`[architect] Invalid JSON in state file at ${filePath}, creating new state`);
      return createEmptyState();
    }

    // Re-throw unexpected errors
    throw error;
  }
}

/**
 * Synchronous version of readState for use in constructors or sync contexts.
 *
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns Workspace state (existing or new empty state)
 */
export function readStateSync(workspaceKey?: string): WorkspaceState {
  const filePath = getStateFilePath(workspaceKey);

  try {
    const content = readFileSync(filePath, "utf-8");
    const data = JSON.parse(content);

    if (!isValidState(data)) {
      console.warn(`[architect] Invalid state file schema at ${filePath}, creating new state`);
      return createEmptyState();
    }

    return data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return createEmptyState();
    }

    if (error instanceof SyntaxError) {
      console.warn(`[architect] Invalid JSON in state file at ${filePath}, creating new state`);
      return createEmptyState();
    }

    throw error;
  }
}

/**
 * Writes the workspace state to the state file.
 *
 * Uses atomic write (temp file + rename) to prevent corruption.
 * Creates parent directories if they don't exist.
 * Pretty-prints JSON for human readability.
 *
 * @param state - Workspace state to persist
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 */
export async function writeState(state: WorkspaceState, workspaceKey?: string): Promise<void> {
  const filePath = getStateFilePath(workspaceKey);
  const dir = dirname(filePath);

  // Ensure parent directories exist
  await mkdir(dir, { recursive: true });

  // Pretty-print JSON for human readability
  const content = JSON.stringify(state, null, 2) + "\n";

  // Atomic write: write to temp file, then rename
  const tempPath = `${filePath}.${randomUUID()}.tmp`;

  try {
    await writeFile(tempPath, content, "utf-8");
    await rename(tempPath, filePath);
  } catch (error) {
    // Clean up temp file on failure
    try {
      const { unlink } = await import("node:fs/promises");
      await unlink(tempPath);
    } catch {
      // Ignore cleanup errors
    }
    throw error;
  }
}

/**
 * Synchronous version of writeState for use in sync contexts.
 *
 * @param state - Workspace state to persist
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 */
export function writeStateSync(state: WorkspaceState, workspaceKey?: string): void {
  const filePath = getStateFilePath(workspaceKey);
  const dir = dirname(filePath);

  // Ensure parent directories exist
  mkdirSync(dir, { recursive: true });

  // Pretty-print JSON for human readability
  const content = JSON.stringify(state, null, 2) + "\n";

  // Atomic write: write to temp file, then rename
  const tempPath = `${filePath}.${randomUUID()}.tmp`;

  try {
    writeFileSync(tempPath, content, "utf-8");
    renameSync(tempPath, filePath);
  } catch (error) {
    // Clean up temp file on failure
    try {
      rmSync(tempPath, { force: true });
    } catch {
      // Ignore cleanup errors
    }
    throw error;
  }
}

// -----------------------------------------------------------------------------
// Reset Helpers
// -----------------------------------------------------------------------------

/**
 * Checks if a workspace exists (has a state file).
 *
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns True if workspace state file exists
 */
export function workspaceExists(workspaceKey?: string): boolean {
  const filePath = getStateFilePath(workspaceKey);
  return existsSync(filePath);
}

/**
 * Deletes the workspace directory and all its contents.
 * Used for the "reset" story to start fresh.
 *
 * @param workspaceKey - Workspace key (optional, uses env var or default)
 * @returns True if workspace was deleted, false if it didn't exist
 */
export function deleteWorkspace(workspaceKey?: string): boolean {
  const workspaceDir = getWorkspaceDir(workspaceKey);

  if (!existsSync(workspaceDir)) {
    return false;
  }

  rmSync(workspaceDir, { recursive: true, force: true });
  return true;
}
