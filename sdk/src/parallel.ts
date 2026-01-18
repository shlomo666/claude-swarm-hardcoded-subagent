/**
 * Parallel execution utility for running multiple agents concurrently.
 *
 * This module provides a library function that abstracts the worker script pattern,
 * allowing users to run multiple agent queries in parallel without managing
 * child processes manually.
 *
 * @module
 */

import { spawn } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Configuration for a parallel agent task.
 */
export interface ParallelAgentTask {
  /**
   * Name of the agent. Used for identification and state persistence.
   */
  name: string;

  /**
   * System prompt that defines the agent's behavior.
   */
  systemPrompt: string;

  /**
   * User prompt to run against the agent.
   */
  prompt: string;

  /**
   * Model to use for this agent. Defaults to "haiku".
   */
  model?: string;
}

/**
 * Result from a single parallel agent execution.
 */
export interface ParallelAgentResult {
  /**
   * Name of the agent that produced this result.
   */
  name: string;

  /**
   * Whether the agent completed successfully.
   */
  success: boolean;

  /**
   * The agent's response text (if successful).
   */
  result?: string;

  /**
   * Error message (if failed).
   */
  error?: string;

  /**
   * Duration in milliseconds.
   */
  duration: number;
}

/**
 * Options for parallel execution.
 */
export interface RunParallelAgentsOptions {
  /**
   * Working directory for agent processes.
   * Defaults to current working directory.
   */
  cwd?: string;

  /**
   * Timeout in milliseconds for each agent.
   * Defaults to 300000 (5 minutes).
   */
  timeout?: number;

  /**
   * Whether to continue if one agent fails.
   * If false (default), throws on first failure.
   * If true, all agents run to completion and errors are captured in results.
   */
  continueOnError?: boolean;

  /**
   * If true, resume existing agents instead of defining new ones.
   * Agents must have been previously defined with matching names.
   */
  resume?: boolean;

  /**
   * Callback invoked when an agent completes.
   * Useful for progress tracking.
   */
  onAgentComplete?: (result: ParallelAgentResult) => void;
}

/**
 * Aggregated results from parallel execution.
 */
export interface RunParallelAgentsResult {
  /**
   * Whether all agents completed successfully.
   */
  success: boolean;

  /**
   * Results from all agents.
   */
  results: ParallelAgentResult[];

  /**
   * Total wall-clock time in milliseconds.
   */
  totalDuration: number;

  /**
   * Sum of individual agent durations (useful for calculating parallel savings).
   */
  sumOfDurations: number;
}

// -----------------------------------------------------------------------------
// Worker Script Resolution
// -----------------------------------------------------------------------------

/**
 * Gets the path to the bundled worker script.
 *
 * The worker script is bundled with the SDK package and resolved
 * relative to this module's location.
 */
export function getWorkerScriptPath(): string {
  // Get the directory of this module
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  // Worker script is in the same directory
  return join(__dirname, "worker.js");
}

// -----------------------------------------------------------------------------
// Single Agent Execution
// -----------------------------------------------------------------------------

/**
 * Runs a single agent in a child process.
 *
 * @param task - Agent task configuration
 * @param options - Execution options
 * @returns Promise resolving to agent result
 */
export function runAgentProcess(
  task: ParallelAgentTask,
  options?: RunParallelAgentsOptions
): Promise<ParallelAgentResult> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const workerPath = getWorkerScriptPath();
    const cwd = options?.cwd ?? process.cwd();
    const timeout = options?.timeout ?? 300000;
    const resume = options?.resume ?? false;

    const child = spawn("node", [workerPath], {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        AGENT_NAME: task.name,
        AGENT_SYSTEM_PROMPT: task.systemPrompt,
        AGENT_USER_PROMPT: task.prompt,
        AGENT_MODEL: task.model ?? "haiku",
        AGENT_RESUME: resume ? "true" : "false",
      },
    });

    let stdout = "";
    let stderr = "";
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    // Set up timeout
    if (timeout > 0) {
      timeoutId = setTimeout(() => {
        child.kill("SIGTERM");
      }, timeout);
    }

    child.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });

    child.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    child.on("close", (code) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      const duration = Date.now() - startTime;

      if (code === 0) {
        resolve({
          name: task.name,
          success: true,
          result: stdout.trim(),
          duration,
        });
      } else {
        resolve({
          name: task.name,
          success: false,
          error: stderr || stdout || `Process exited with code ${code}`,
          duration,
        });
      }
    });

    child.on("error", (err) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      resolve({
        name: task.name,
        success: false,
        error: err.message,
        duration: Date.now() - startTime,
      });
    });
  });
}

// -----------------------------------------------------------------------------
// Parallel Execution
// -----------------------------------------------------------------------------

/**
 * Runs multiple agents in parallel using child processes.
 *
 * This is the main entry point for parallel agent execution. It spawns
 * each agent in a separate process, allowing true parallel execution.
 *
 * @param tasks - Array of agent tasks to run
 * @param options - Execution options
 * @returns Promise resolving to aggregated results
 *
 * @example
 * ```typescript
 * import { runParallelAgents } from "claude-swarm-code";
 *
 * const results = await runParallelAgents([
 *   { name: "explorer-1", systemPrompt: "Analyze code", prompt: "..." },
 *   { name: "explorer-2", systemPrompt: "Find patterns", prompt: "..." },
 * ]);
 *
 * if (results.success) {
 *   console.log("All agents completed successfully");
 *   for (const r of results.results) {
 *     console.log(`${r.name}: ${r.result}`);
 *   }
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Resume existing agents
 * const results = await runParallelAgents(
 *   [
 *     { name: "analyst-1", systemPrompt: "...", prompt: "Continue analysis" },
 *     { name: "analyst-2", systemPrompt: "...", prompt: "Continue analysis" },
 *   ],
 *   { resume: true }
 * );
 * ```
 */
export async function runParallelAgents(
  tasks: ParallelAgentTask[],
  options?: RunParallelAgentsOptions
): Promise<RunParallelAgentsResult> {
  if (tasks.length === 0) {
    return {
      success: true,
      results: [],
      totalDuration: 0,
      sumOfDurations: 0,
    };
  }

  const startTime = Date.now();
  const continueOnError = options?.continueOnError ?? false;

  // Start all agents
  const promises = tasks.map((task) => runAgentProcess(task, options));

  // Wait for completion
  let results: ParallelAgentResult[];

  if (continueOnError) {
    // All agents run to completion
    results = await Promise.all(promises);
  } else {
    // Fail fast on first error
    results = [];
    const pending = promises.map((p, i) =>
      p.then((result) => {
        if (options?.onAgentComplete) {
          options.onAgentComplete(result);
        }
        return { result, index: i };
      })
    );

    // Process results as they complete
    const settled = await Promise.allSettled(pending);

    for (const s of settled) {
      if (s.status === "fulfilled") {
        results[s.value.index] = s.value.result;

        // Check for failure if not continuing on error
        if (!s.value.result.success && !continueOnError) {
          // Return early with partial results
          const totalDuration = Date.now() - startTime;
          const sumOfDurations = results
            .filter(Boolean)
            .reduce((sum, r) => sum + r.duration, 0);

          return {
            success: false,
            results: results.filter(Boolean),
            totalDuration,
            sumOfDurations,
          };
        }
      }
    }
  }

  // Notify completion if callback provided
  if (options?.onAgentComplete && continueOnError) {
    for (const result of results) {
      options.onAgentComplete(result);
    }
  }

  const totalDuration = Date.now() - startTime;
  const sumOfDurations = results.reduce((sum, r) => sum + r.duration, 0);
  const allSuccess = results.every((r) => r.success);

  return {
    success: allSuccess,
    results,
    totalDuration,
    sumOfDurations,
  };
}
