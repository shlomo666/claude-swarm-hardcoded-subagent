/**
 * AgentPattern - Abstract base class for building custom agent patterns.
 *
 * This base class provides the foundation for creating reusable agent patterns
 * that orchestrate multiple agents for complex tasks. It abstracts common operations
 * like parallel execution, result merging, and timing metrics.
 *
 * @module
 */

import { Agent } from "../agent.js";
import {
  runParallelAgents,
  type ParallelAgentTask,
  type RunParallelAgentsOptions,
  type ParallelAgentResult,
} from "../parallel.js";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Base result interface for all agent patterns.
 * Concrete implementations extend this with pattern-specific fields.
 */
export interface AgentPatternResult {
  /**
   * The final synthesized response.
   */
  response: string;

  /**
   * Total duration in milliseconds.
   */
  totalDuration: number;

  /**
   * Time saved by parallel execution (sum of durations - total duration).
   */
  timeSaved: number;
}

/**
 * Base options interface for all agent patterns.
 * Concrete implementations extend this with pattern-specific options.
 */
export interface AgentPatternOptions {
  /**
   * Workspace key for state persistence.
   */
  workspaceKey?: string;

  /**
   * Timeout for parallel execution in milliseconds.
   * Defaults to 300000 (5 minutes).
   */
  timeout?: number;
}

/**
 * Result from a single worker agent in a parallel execution.
 */
export interface WorkerResult {
  /**
   * Worker name/identifier.
   */
  name: string;

  /**
   * The worker's output.
   */
  result: string;

  /**
   * Whether the worker succeeded.
   */
  success: boolean;

  /**
   * Duration in milliseconds.
   */
  duration: number;

  /**
   * Error message if the worker failed.
   */
  error?: string;
}

/**
 * Options for running parallel workers.
 */
export interface RunWorkersOptions {
  /**
   * Timeout for parallel execution in milliseconds.
   */
  timeout?: number;

  /**
   * Whether to continue if some workers fail.
   * Defaults to true.
   */
  continueOnError?: boolean;

  /**
   * Callback invoked when a worker completes.
   */
  onWorkerComplete?: (name: string, result: string) => void;
}

/**
 * Result from running parallel workers.
 */
export interface RunWorkersResult {
  /**
   * Individual worker results.
   */
  results: WorkerResult[];

  /**
   * Total duration in milliseconds.
   */
  totalDuration: number;

  /**
   * Time saved by parallel execution.
   */
  timeSaved: number;

  /**
   * Number of workers that succeeded.
   */
  successCount: number;

  /**
   * Number of workers that failed.
   */
  failureCount: number;
}

/**
 * Task definition for a worker agent.
 */
export interface WorkerTask {
  /**
   * Unique name for this worker.
   */
  name: string;

  /**
   * System prompt for the worker agent.
   */
  systemPrompt: string;

  /**
   * The prompt/task for the worker to execute.
   */
  prompt: string;

  /**
   * Model to use for this worker.
   */
  model?: string;
}

// -----------------------------------------------------------------------------
// AgentPattern Abstract Base Class
// -----------------------------------------------------------------------------

/**
 * Abstract base class for building custom agent patterns.
 *
 * Agent patterns are meta-agents that orchestrate multiple agents to accomplish
 * complex tasks. This base class provides common functionality:
 *
 * - Parallel worker execution via `runWorkers()`
 * - Result merging via `merge()`
 * - Single agent execution via `runSingleAgent()`
 * - Timing metrics calculation
 *
 * Subclasses must implement:
 * - `execute(input: string): Promise<T>` - The main entry point
 *
 * @example
 * ```typescript
 * import { AgentPattern } from "claude-swarm-code/agents";
 *
 * interface MyResult extends AgentPatternResult {
 *   findings: string[];
 * }
 *
 * interface MyOptions extends AgentPatternOptions {
 *   maxWorkers?: number;
 * }
 *
 * class MyAgent extends AgentPattern<MyResult, MyOptions> {
 *   constructor(options?: MyOptions) {
 *     super(options);
 *   }
 *
 *   async execute(input: string): Promise<MyResult> {
 *     // 1. Create worker tasks
 *     const tasks = this.createTasks(input);
 *
 *     // 2. Run workers in parallel
 *     const workersResult = await this.runWorkers(tasks);
 *
 *     // 3. Merge results
 *     const response = await this.merge(
 *       "Synthesize these findings:",
 *       workersResult.results
 *     );
 *
 *     return {
 *       response,
 *       findings: workersResult.results.map(r => r.result),
 *       totalDuration: workersResult.totalDuration,
 *       timeSaved: workersResult.timeSaved,
 *     };
 *   }
 * }
 * ```
 */
export abstract class AgentPattern<
  TResult extends AgentPatternResult = AgentPatternResult,
  TOptions extends AgentPatternOptions = AgentPatternOptions,
> {
  /**
   * The options for this agent pattern.
   */
  protected options: TOptions;

  /**
   * Default timeout in milliseconds (5 minutes).
   */
  protected static readonly DEFAULT_TIMEOUT = 300000;

  /**
   * Creates a new AgentPattern instance.
   *
   * @param options - Configuration options for the pattern
   */
  constructor(options?: TOptions) {
    this.options = {
      timeout: AgentPattern.DEFAULT_TIMEOUT,
      ...options,
    } as TOptions;
  }

  /**
   * Executes the agent pattern with the given input.
   *
   * This is the main entry point that subclasses must implement.
   * It should orchestrate the pattern's workflow and return the result.
   *
   * @param input - The input to process
   * @returns The pattern-specific result
   */
  abstract execute(input: string): Promise<TResult>;

  /**
   * Runs multiple worker agents in parallel.
   *
   * This method handles:
   * - Spawning worker processes
   * - Collecting results
   * - Calculating timing metrics
   * - Error handling
   *
   * @param tasks - Array of worker task definitions
   * @param options - Options for parallel execution
   * @returns Aggregated worker results with timing metrics
   *
   * @example
   * ```typescript
   * const tasks: WorkerTask[] = [
   *   { name: "worker-1", systemPrompt: "You are...", prompt: "Analyze..." },
   *   { name: "worker-2", systemPrompt: "You are...", prompt: "Review..." },
   * ];
   *
   * const result = await this.runWorkers(tasks, {
   *   timeout: 60000,
   *   onWorkerComplete: (name, result) => console.log(`${name} done`),
   * });
   * ```
   */
  protected async runWorkers(
    tasks: WorkerTask[],
    options?: RunWorkersOptions
  ): Promise<RunWorkersResult> {
    const startTime = Date.now();

    // Convert to ParallelAgentTask format
    const parallelTasks: ParallelAgentTask[] = tasks.map((task) => ({
      name: task.name,
      systemPrompt: task.systemPrompt,
      prompt: task.prompt,
      model: task.model,
    }));

    // Build parallel options
    const parallelOptions: RunParallelAgentsOptions = {
      timeout: options?.timeout ?? this.options.timeout,
      continueOnError: options?.continueOnError ?? true,
      onAgentComplete: options?.onWorkerComplete
        ? (result) => {
            options.onWorkerComplete!(
              result.name,
              result.result ?? result.error ?? ""
            );
          }
        : undefined,
    };

    // Run in parallel
    const parallelResult = await runParallelAgents(parallelTasks, parallelOptions);

    // Map to WorkerResult format
    const results: WorkerResult[] = parallelResult.results.map(
      (r: ParallelAgentResult) => ({
        name: r.name,
        result: r.result ?? "",
        success: r.success,
        duration: r.duration,
        error: r.error,
      })
    );

    const totalDuration = Date.now() - startTime;
    const sumOfDurations = results.reduce((sum, r) => sum + r.duration, 0);
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.length - successCount;

    return {
      results,
      totalDuration,
      timeSaved: Math.max(0, sumOfDurations - totalDuration),
      successCount,
      failureCount,
    };
  }

  /**
   * Merges worker results using a synthesis agent.
   *
   * This method:
   * - Formats worker results into a synthesis prompt
   * - Runs a merger agent with the provided system prompt
   * - Returns the synthesized response
   *
   * @param context - Context or instructions for the merger (e.g., original question)
   * @param workerResults - Array of worker results to merge
   * @param mergerSystemPrompt - System prompt for the merger agent
   * @param mergerModel - Model to use for the merger (defaults to "sonnet")
   * @returns The synthesized response
   *
   * @example
   * ```typescript
   * const mergedResponse = await this.merge(
   *   "Original question: How does auth work?",
   *   workerResults,
   *   "You are a synthesis expert...",
   *   "sonnet"
   * );
   * ```
   */
  protected async merge(
    context: string,
    workerResults: WorkerResult[],
    mergerSystemPrompt: string,
    mergerModel: string = "sonnet"
  ): Promise<string> {
    // Format worker findings
    const findings = workerResults
      .map(
        (r, i) =>
          `## Worker ${i + 1}: ${r.name}\n${r.success ? r.result : `[Failed: ${r.error ?? r.result}]`}`
      )
      .join("\n\n");

    const mergerPrompt = `${context}

Findings from ${workerResults.length} workers:

${findings}

Please synthesize these findings into a comprehensive response.`;

    // Create and run merger agent
    const merger = await Agent.define(
      `merger-${Date.now()}`,
      mergerSystemPrompt,
      {
        workspaceKey: this.options.workspaceKey,
        model: mergerModel,
      }
    );

    return merger.run(mergerPrompt);
  }

  /**
   * Runs a single agent with the given configuration.
   *
   * This is a convenience method for running a single agent when
   * parallel execution isn't needed (e.g., simple tasks).
   *
   * @param name - Name for the agent
   * @param systemPrompt - System prompt for the agent
   * @param prompt - The prompt to execute
   * @param model - Model to use (optional)
   * @returns The agent's response
   *
   * @example
   * ```typescript
   * const response = await this.runSingleAgent(
   *   "analyzer",
   *   "You are a code analyzer...",
   *   "Analyze this code: ...",
   *   "haiku"
   * );
   * ```
   */
  protected async runSingleAgent(
    name: string,
    systemPrompt: string,
    prompt: string,
    model?: string
  ): Promise<string> {
    const agent = await Agent.define(`${name}-${Date.now()}`, systemPrompt, {
      workspaceKey: this.options.workspaceKey,
      model,
    });

    return agent.run(prompt);
  }

  /**
   * Calculates timing metrics for a completed operation.
   *
   * @param startTime - Start time in milliseconds (from Date.now())
   * @param workerDurations - Array of individual worker durations
   * @returns Object with totalDuration and timeSaved
   */
  protected calculateTimingMetrics(
    startTime: number,
    workerDurations: number[]
  ): { totalDuration: number; timeSaved: number } {
    const totalDuration = Date.now() - startTime;
    const sumOfDurations = workerDurations.reduce((sum, d) => sum + d, 0);
    const timeSaved = Math.max(0, sumOfDurations - totalDuration);

    return { totalDuration, timeSaved };
  }

  /**
   * Gets the configured timeout value.
   */
  protected get timeout(): number {
    return this.options.timeout ?? AgentPattern.DEFAULT_TIMEOUT;
  }

  /**
   * Gets the configured workspace key.
   */
  protected get workspaceKey(): string | undefined {
    return this.options.workspaceKey;
  }
}
