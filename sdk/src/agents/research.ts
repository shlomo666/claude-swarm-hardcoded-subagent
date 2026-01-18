/**
 * ResearchAgent - A meta-agent for researching complex questions.
 *
 * The ResearchAgent automatically:
 * 1. Analyzes the prompt complexity
 * 2. Decides how many parallel explorers to spawn
 * 3. Generates focused sub-prompts for each explorer
 * 4. Spawns explorers in parallel
 * 5. Merges results via a synthesis agent
 * 6. Returns unified response
 *
 * @module
 */

import { Agent } from "../agent.js";
import {
  runParallelAgents,
  type ParallelAgentTask,
  type RunParallelAgentsOptions,
} from "../parallel.js";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Configuration options for ResearchAgent.
 */
export interface ResearchAgentOptions {
  /**
   * Maximum number of parallel explorers to spawn.
   * The actual count is determined by prompt complexity analysis.
   * Defaults to 5.
   */
  maxExplorers?: number;

  /**
   * Model to use for explorer agents.
   * Defaults to "haiku" for cost efficiency.
   */
  explorerModel?: string;

  /**
   * Model to use for the merger/synthesis agent.
   * Defaults to "sonnet" for better synthesis quality.
   */
  mergerModel?: string;

  /**
   * Custom system prompt template for explorer agents.
   * Use {topic} as placeholder for the focused topic.
   */
  explorerPromptTemplate?: string;

  /**
   * Custom system prompt for the merger agent.
   */
  mergerSystemPrompt?: string;

  /**
   * Workspace key for state persistence.
   */
  workspaceKey?: string;

  /**
   * Additional context to inject into explorer prompts.
   * This could be file contents, code snippets, or other relevant data.
   */
  context?: string;

  /**
   * Bias towards more explorers (breadth) or fewer but deeper exploration (depth).
   * Range: 0.0 (depth-focused) to 1.0 (breadth-focused).
   * Defaults to 0.5 (balanced).
   */
  depthVsBreadth?: number;

  /**
   * Timeout for parallel explorer execution in milliseconds.
   * Defaults to 300000 (5 minutes).
   */
  timeout?: number;

  /**
   * Callback invoked when an explorer completes.
   */
  onExplorerComplete?: (name: string, result: string) => void;
}

/**
 * Result from a research operation.
 */
export interface ResearchResult {
  /**
   * The synthesized research response.
   */
  response: string;

  /**
   * Individual explorer results for transparency.
   */
  explorerResults: ExplorerResult[];

  /**
   * Number of explorers that were spawned.
   */
  explorerCount: number;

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
 * Result from a single explorer.
 */
export interface ExplorerResult {
  /**
   * Explorer name/identifier.
   */
  name: string;

  /**
   * The focused topic this explorer investigated.
   */
  topic: string;

  /**
   * The explorer's findings.
   */
  result: string;

  /**
   * Whether the explorer succeeded.
   */
  success: boolean;

  /**
   * Duration in milliseconds.
   */
  duration: number;
}

// -----------------------------------------------------------------------------
// Default Prompts
// -----------------------------------------------------------------------------

/**
 * Default system prompt template for explorers.
 */
const DEFAULT_EXPLORER_PROMPT_TEMPLATE = `You are a focused research assistant investigating a specific aspect of a larger question.

Your assigned topic: {topic}

Instructions:
- Focus ONLY on your assigned topic
- Be thorough but concise
- Provide specific findings, examples, or evidence
- If you find relevant code, include key snippets
- Structure your response with clear sections if needed
- Do not speculate beyond your findings`;

/**
 * Default system prompt for the merger agent.
 */
const DEFAULT_MERGER_SYSTEM_PROMPT = `You are a research synthesis expert. Your job is to combine findings from multiple research explorers into a coherent, comprehensive response.

Instructions:
- Synthesize the findings into a unified narrative
- Eliminate redundancy while preserving unique insights
- Organize information logically
- Highlight key findings and patterns
- Note any contradictions or gaps
- Provide actionable conclusions when appropriate
- Be concise but thorough`;

// -----------------------------------------------------------------------------
// Prompt Analysis
// -----------------------------------------------------------------------------

/**
 * Analyzes a research prompt to determine complexity and generate sub-topics.
 *
 * This uses a simple heuristic approach:
 * - Longer prompts suggest more complexity
 * - Questions with conjunctions (and, or) suggest multiple topics
 * - Specific keywords suggest additional investigation areas
 */
export function analyzePrompt(
  prompt: string,
  options?: ResearchAgentOptions
): { topics: string[]; complexity: number } {
  const maxExplorers = options?.maxExplorers ?? 5;
  const depthVsBreadth = options?.depthVsBreadth ?? 0.5;

  // Normalize the prompt
  const normalizedPrompt = prompt.toLowerCase().trim();
  const words = normalizedPrompt.split(/\s+/);
  const wordCount = words.length;

  // Base complexity from word count
  let complexity = Math.min(1, wordCount / 100);

  // Increase complexity for certain patterns
  const patterns = {
    multipleQuestions: /\?.*\?/,
    conjunctions: /\b(and|or|also|additionally|furthermore|moreover)\b/gi,
    comparisons: /\b(compare|versus|vs|difference|similarities)\b/gi,
    comprehensiveness: /\b(all|every|comprehensive|complete|full|entire)\b/gi,
    specifics: /\b(specifically|exactly|precisely|particular)\b/gi,
  };

  if (patterns.multipleQuestions.test(prompt)) complexity += 0.2;
  const conjunctionMatches = prompt.match(patterns.conjunctions);
  if (conjunctionMatches) complexity += conjunctionMatches.length * 0.1;
  if (patterns.comparisons.test(prompt)) complexity += 0.15;
  if (patterns.comprehensiveness.test(prompt)) complexity += 0.2;
  if (patterns.specifics.test(prompt)) complexity += 0.1;

  // Cap complexity at 1
  complexity = Math.min(1, complexity);

  // Calculate number of explorers based on complexity and depth/breadth bias
  // Higher depthVsBreadth = more explorers (breadth)
  // Lower depthVsBreadth = fewer explorers (depth)
  const explorerCountFloat =
    1 + complexity * (maxExplorers - 1) * (0.5 + depthVsBreadth * 0.5);
  const explorerCount = Math.max(
    1,
    Math.min(maxExplorers, Math.round(explorerCountFloat))
  );

  // Generate topics from the prompt
  const topics = generateTopics(prompt, explorerCount);

  return { topics, complexity };
}

/**
 * Generates focused sub-topics from a research prompt.
 */
export function generateTopics(prompt: string, count: number): string[] {
  if (count === 1) {
    return [prompt];
  }

  // Split by common delimiters
  const delimiters = [
    /\band\b/gi,
    /\bor\b/gi,
    /\?/g,
    /[,;]/g,
    /\balso\b/gi,
    /\badditionally\b/gi,
  ];

  let segments: string[] = [prompt];

  for (const delimiter of delimiters) {
    const newSegments: string[] = [];
    for (const segment of segments) {
      const parts = segment.split(delimiter).map((s) => s.trim());
      newSegments.push(...parts.filter((s) => s.length > 10));
    }
    if (newSegments.length > 1) {
      segments = newSegments;
    }
    if (segments.length >= count) break;
  }

  // If we didn't find natural splits, create aspect-based topics
  if (segments.length < count) {
    const aspects = [
      `Overview and main concepts: ${prompt}`,
      `Implementation details: ${prompt}`,
      `Common patterns and best practices: ${prompt}`,
      `Potential issues and edge cases: ${prompt}`,
      `Examples and use cases: ${prompt}`,
    ];

    // Fill remaining slots with aspects
    while (segments.length < count && aspects.length > 0) {
      const aspect = aspects.shift();
      if (aspect && !segments.includes(aspect)) {
        segments.push(aspect);
      }
    }
  }

  // Return requested number of topics
  return segments.slice(0, count);
}

// -----------------------------------------------------------------------------
// ResearchAgent Class
// -----------------------------------------------------------------------------

/**
 * A meta-agent that orchestrates multiple parallel explorers for research tasks.
 *
 * @example
 * ```typescript
 * import { ResearchAgent } from "claude-swarm-code/agents";
 *
 * const researcher = new ResearchAgent({
 *   maxExplorers: 5,
 *   explorerModel: "haiku",
 *   mergerModel: "sonnet",
 * });
 *
 * const result = await researcher.research(
 *   "How does authentication work in this codebase?"
 * );
 *
 * console.log(result.response);
 * console.log(`Explored ${result.explorerCount} aspects`);
 * console.log(`Time saved: ${result.timeSaved}ms`);
 * ```
 */
export class ResearchAgent {
  private options: ResearchAgentOptions;

  /**
   * Creates a new ResearchAgent with the given options.
   */
  constructor(options?: ResearchAgentOptions) {
    this.options = {
      maxExplorers: 5,
      explorerModel: "haiku",
      mergerModel: "sonnet",
      explorerPromptTemplate: DEFAULT_EXPLORER_PROMPT_TEMPLATE,
      mergerSystemPrompt: DEFAULT_MERGER_SYSTEM_PROMPT,
      depthVsBreadth: 0.5,
      timeout: 300000,
      ...options,
    };
  }

  /**
   * Performs research on a given prompt.
   *
   * @param prompt - The research question or topic
   * @returns Research result with synthesized response and explorer details
   */
  async research(prompt: string): Promise<ResearchResult> {
    const startTime = Date.now();

    // Analyze prompt to determine topics and complexity
    const { topics, complexity } = analyzePrompt(prompt, this.options);

    // If only one topic, no need for parallel exploration
    if (topics.length === 1) {
      return this.singleExplorerResearch(prompt, startTime);
    }

    // Run parallel explorers
    const explorerResults = await this.runExplorers(topics);

    // Merge results
    const response = await this.mergeResults(prompt, explorerResults);

    const totalDuration = Date.now() - startTime;
    const sumOfDurations = explorerResults.reduce(
      (sum, r) => sum + r.duration,
      0
    );

    return {
      response,
      explorerResults,
      explorerCount: topics.length,
      totalDuration,
      timeSaved: Math.max(0, sumOfDurations - totalDuration),
    };
  }

  /**
   * Performs single-explorer research (no parallelization needed).
   */
  private async singleExplorerResearch(
    prompt: string,
    startTime: number
  ): Promise<ResearchResult> {
    const explorerStart = Date.now();

    const systemPrompt = this.buildExplorerPrompt(prompt);
    const agent = await Agent.define(
      `researcher-single-${Date.now()}`,
      systemPrompt,
      {
        workspaceKey: this.options.workspaceKey,
        model: this.options.explorerModel,
      }
    );

    const contextPrefix = this.options.context
      ? `Context:\n${this.options.context}\n\n`
      : "";
    const result = await agent.run(`${contextPrefix}${prompt}`);

    const duration = Date.now() - explorerStart;
    const totalDuration = Date.now() - startTime;

    const explorerResult: ExplorerResult = {
      name: "researcher-single",
      topic: prompt,
      result,
      success: true,
      duration,
    };

    if (this.options.onExplorerComplete) {
      this.options.onExplorerComplete(explorerResult.name, result);
    }

    return {
      response: result,
      explorerResults: [explorerResult],
      explorerCount: 1,
      totalDuration,
      timeSaved: 0,
    };
  }

  /**
   * Runs parallel explorer agents for each topic.
   */
  private async runExplorers(topics: string[]): Promise<ExplorerResult[]> {
    const timestamp = Date.now();
    const contextPrefix = this.options.context
      ? `Context:\n${this.options.context}\n\n`
      : "";

    // Build parallel tasks
    const tasks: ParallelAgentTask[] = topics.map((topic, index) => ({
      name: `researcher-explorer-${timestamp}-${index}`,
      systemPrompt: this.buildExplorerPrompt(topic),
      prompt: `${contextPrefix}Investigate: ${topic}`,
      model: this.options.explorerModel,
    }));

    // Run in parallel
    const parallelOptions: RunParallelAgentsOptions = {
      timeout: this.options.timeout,
      continueOnError: true, // We want all results even if some fail
      onAgentComplete: this.options.onExplorerComplete
        ? (result) => {
            this.options.onExplorerComplete!(
              result.name,
              result.result ?? result.error ?? ""
            );
          }
        : undefined,
    };

    const parallelResult = await runParallelAgents(tasks, parallelOptions);

    // Map to ExplorerResult format
    return parallelResult.results.map((r, index) => ({
      name: r.name,
      topic: topics[index] ?? "unknown",
      result: r.result ?? r.error ?? "",
      success: r.success,
      duration: r.duration,
    }));
  }

  /**
   * Merges explorer results using a synthesis agent.
   */
  private async mergeResults(
    originalPrompt: string,
    explorerResults: ExplorerResult[]
  ): Promise<string> {
    // Build merger prompt with all explorer findings
    const findings = explorerResults
      .map(
        (r, i) =>
          `## Explorer ${i + 1}: ${r.topic}\n${r.success ? r.result : `[Failed: ${r.result}]`}`
      )
      .join("\n\n");

    const mergerPrompt = `Original question: ${originalPrompt}

Research findings from ${explorerResults.length} explorers:

${findings}

Please synthesize these findings into a comprehensive, coherent response to the original question.`;

    const merger = await Agent.define(
      `researcher-merger-${Date.now()}`,
      this.options.mergerSystemPrompt!,
      {
        workspaceKey: this.options.workspaceKey,
        model: this.options.mergerModel,
      }
    );

    return merger.run(mergerPrompt);
  }

  /**
   * Builds the explorer system prompt for a given topic.
   */
  private buildExplorerPrompt(topic: string): string {
    return this.options.explorerPromptTemplate!.replace("{topic}", topic);
  }
}
