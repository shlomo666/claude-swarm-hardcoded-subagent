/**
 * SDK convenience utilities for working with Claude Agent SDK queries.
 *
 * @module
 */

import type { SDKMessage, SDKAssistantMessage, SDKSystemMessage } from "@anthropic-ai/claude-agent-sdk";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/**
 * Result of processing a query stream, containing both the assistant text
 * and the session ID.
 */
export interface QueryStreamResult {
  /**
   * Collected text from assistant message text blocks.
   */
  text: string;

  /**
   * Session ID captured from the system/init message.
   * Available for resuming conversations.
   */
  sessionId: string | undefined;
}

/**
 * Options for running queries in parallel.
 */
export interface ParallelQueryOptions {
  /**
   * Whether to continue if one query fails.
   * If false (default), all queries will be aborted on first failure.
   * If true, failed queries will have their errors captured in the results.
   */
  continueOnError?: boolean;
}

/**
 * Result of a parallel query execution.
 */
export interface ParallelQueryResult<T> {
  /**
   * Whether all queries completed successfully.
   */
  success: boolean;

  /**
   * Results from successful queries.
   */
  results: T[];

  /**
   * Errors from failed queries (if continueOnError is true).
   */
  errors: Error[];
}

// -----------------------------------------------------------------------------
// Text Block Extraction
// -----------------------------------------------------------------------------

/**
 * Extracts text content from an assistant message.
 *
 * @param message - SDK assistant message
 * @returns Array of text strings from text blocks
 */
export function extractTextBlocks(message: SDKAssistantMessage): string[] {
  const textBlocks: string[] = [];
  const content = message.message.content;

  if (Array.isArray(content)) {
    for (const block of content) {
      if (block.type === "text") {
        textBlocks.push(block.text);
      }
    }
  }

  return textBlocks;
}

/**
 * Prints text blocks from an assistant message to stdout.
 *
 * @param message - SDK assistant message
 * @param separator - Separator between text blocks (default: empty string)
 */
export function printAssistantText(
  message: SDKAssistantMessage,
  separator = ""
): void {
  const texts = extractTextBlocks(message);
  if (texts.length > 0) {
    console.log(texts.join(separator));
  }
}

// -----------------------------------------------------------------------------
// Session ID Capture
// -----------------------------------------------------------------------------

/**
 * Type guard to check if a message is a system/init message.
 *
 * @param message - SDK message to check
 * @returns True if the message is a system/init message
 */
export function isSystemInitMessage(
  message: SDKMessage
): message is SDKSystemMessage & { subtype: "init" } {
  return message.type === "system" && message.subtype === "init";
}

/**
 * Type guard to check if a message is an assistant message.
 *
 * @param message - SDK message to check
 * @returns True if the message is an assistant message
 */
export function isAssistantMessage(
  message: SDKMessage
): message is SDKAssistantMessage {
  return message.type === "assistant";
}

/**
 * Captures the session ID from a query stream's system/init message.
 *
 * @param messages - Async iterable of SDK messages
 * @returns Session ID or undefined if not found
 *
 * @example
 * ```typescript
 * const response = query({ prompt: "Hello", options: { model: "claude-sonnet-4-5" } });
 * const sessionId = await captureSessionId(response);
 * ```
 */
export async function captureSessionId(
  messages: AsyncIterable<SDKMessage>
): Promise<string | undefined> {
  for await (const message of messages) {
    if (isSystemInitMessage(message)) {
      return message.session_id;
    }
  }
  return undefined;
}

// -----------------------------------------------------------------------------
// Stream Processing
// -----------------------------------------------------------------------------

/**
 * Processes a query stream and collects both text and session ID.
 *
 * This is a convenience function that combines text extraction and session ID
 * capture into a single pass through the message stream.
 *
 * @param messages - Async iterable of SDK messages
 * @returns Object containing collected text and session ID
 *
 * @example
 * ```typescript
 * const response = query({ prompt: "Hello", options: { model: "claude-sonnet-4-5" } });
 * const { text, sessionId } = await collectQueryResult(response);
 * console.log(text);
 * // Later: resume with sessionId
 * ```
 */
export async function collectQueryResult(
  messages: AsyncIterable<SDKMessage>
): Promise<QueryStreamResult> {
  const textBlocks: string[] = [];
  let sessionId: string | undefined;

  for await (const message of messages) {
    if (isSystemInitMessage(message)) {
      sessionId = message.session_id;
    } else if (isAssistantMessage(message)) {
      const texts = extractTextBlocks(message);
      textBlocks.push(...texts);
    }
  }

  return {
    text: textBlocks.join(""),
    sessionId,
  };
}

/**
 * Iterates through a query stream, printing assistant text and returning the session ID.
 *
 * Useful for interactive scripts where you want to see output as it arrives
 * while also capturing the session ID for later use.
 *
 * @param messages - Async iterable of SDK messages
 * @param options - Optional configuration
 * @param options.separator - Separator between text blocks (default: empty string)
 * @returns Session ID or undefined if not found
 *
 * @example
 * ```typescript
 * const response = query({ prompt: "Hello", options: { model: "claude-sonnet-4-5" } });
 * const sessionId = await printAndCaptureSession(response);
 * // Output printed to console, sessionId available for resuming
 * ```
 */
export async function printAndCaptureSession(
  messages: AsyncIterable<SDKMessage>,
  options?: { separator?: string }
): Promise<string | undefined> {
  const separator = options?.separator ?? "";
  let sessionId: string | undefined;

  for await (const message of messages) {
    if (isSystemInitMessage(message)) {
      sessionId = message.session_id;
    } else if (isAssistantMessage(message)) {
      printAssistantText(message, separator);
    }
  }

  return sessionId;
}

// -----------------------------------------------------------------------------
// Parallel Query Execution
// -----------------------------------------------------------------------------

/**
 * Runs multiple async operations in parallel.
 *
 * This is a typed Promise.all wrapper that provides better error handling
 * and result aggregation for running multiple queries or other async operations.
 *
 * @param operations - Array of async operations to run
 * @param options - Configuration options
 * @returns Aggregated results
 *
 * @example
 * ```typescript
 * // Run multiple queries in parallel
 * const agents = [agent1, agent2, agent3];
 * const prompts = ["Task 1", "Task 2", "Task 3"];
 *
 * const { success, results, errors } = await runParallel(
 *   agents.map((agent, i) => agent.run(prompts[i])),
 *   { continueOnError: true }
 * );
 *
 * if (success) {
 *   console.log("All queries completed:", results);
 * } else {
 *   console.log("Some queries failed:", errors);
 * }
 * ```
 */
export async function runParallel<T>(
  operations: Promise<T>[],
  options?: ParallelQueryOptions
): Promise<ParallelQueryResult<T>> {
  const continueOnError = options?.continueOnError ?? false;

  if (!continueOnError) {
    // Fail fast - use Promise.all
    try {
      const results = await Promise.all(operations);
      return {
        success: true,
        results,
        errors: [],
      };
    } catch (error) {
      return {
        success: false,
        results: [],
        errors: [error instanceof Error ? error : new Error(String(error))],
      };
    }
  }

  // Continue on error - use Promise.allSettled
  const settled = await Promise.allSettled(operations);
  const results: T[] = [];
  const errors: Error[] = [];

  for (const result of settled) {
    if (result.status === "fulfilled") {
      results.push(result.value);
    } else {
      errors.push(
        result.reason instanceof Error
          ? result.reason
          : new Error(String(result.reason))
      );
    }
  }

  return {
    success: errors.length === 0,
    results,
    errors,
  };
}
