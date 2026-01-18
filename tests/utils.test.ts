/**
 * Tests for SDK convenience utilities (Task 2.4)
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import type { SDKMessage, SDKAssistantMessage, SDKSystemMessage } from "@anthropic-ai/claude-agent-sdk";

// Import utilities to test
import {
  extractTextBlocks,
  printAssistantText,
  isSystemInitMessage,
  isAssistantMessage,
  captureSessionId,
  collectQueryResult,
  printAndCaptureSession,
  runParallel,
  type QueryStreamResult,
  type ParallelQueryResult,
} from "../sdk/src/utils.js";

// -----------------------------------------------------------------------------
// Test Helpers
// -----------------------------------------------------------------------------

/**
 * Creates a mock assistant message with text blocks.
 */
function createAssistantMessage(texts: string[]): SDKAssistantMessage {
  return {
    type: "assistant",
    message: {
      id: "msg_123",
      type: "message",
      role: "assistant",
      content: texts.map((text) => ({ type: "text" as const, text })),
      model: "claude-sonnet-4-5",
      stop_reason: "end_turn",
      stop_sequence: null,
      usage: {
        input_tokens: 10,
        output_tokens: 20,
      },
    },
    parent_tool_use_id: null,
    uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
    session_id: "session_123",
  };
}

/**
 * Creates a mock system/init message.
 */
function createSystemInitMessage(sessionId: string): SDKSystemMessage & { subtype: "init" } {
  return {
    type: "system",
    subtype: "init",
    session_id: sessionId,
    agents: [],
    apiKeySource: "user",
    claude_code_version: "1.0.0",
    cwd: "/test",
    tools: ["Read", "Write"],
    mcp_servers: [],
    model: "claude-sonnet-4-5",
    permissionMode: "default",
    slash_commands: [],
    output_style: "default",
    skills: [],
    plugins: [],
    uuid: "550e8400-e29b-41d4-a716-446655440001" as `${string}-${string}-${string}-${string}-${string}`,
  };
}

/**
 * Creates an async iterable from an array of messages.
 */
async function* createMessageStream(messages: SDKMessage[]): AsyncIterable<SDKMessage> {
  for (const message of messages) {
    yield message;
  }
}

// -----------------------------------------------------------------------------
// extractTextBlocks Tests
// -----------------------------------------------------------------------------

describe("extractTextBlocks", () => {
  it("should extract text from a single text block", () => {
    const message = createAssistantMessage(["Hello, world!"]);
    const texts = extractTextBlocks(message);
    assert.deepStrictEqual(texts, ["Hello, world!"]);
  });

  it("should extract text from multiple text blocks", () => {
    const message = createAssistantMessage(["First", "Second", "Third"]);
    const texts = extractTextBlocks(message);
    assert.deepStrictEqual(texts, ["First", "Second", "Third"]);
  });

  it("should return empty array for message with no text blocks", () => {
    const message: SDKAssistantMessage = {
      type: "assistant",
      message: {
        id: "msg_123",
        type: "message",
        role: "assistant",
        content: [], // Empty content
        model: "claude-sonnet-4-5",
        stop_reason: "end_turn",
        stop_sequence: null,
        usage: { input_tokens: 10, output_tokens: 0 },
      },
      parent_tool_use_id: null,
      uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
      session_id: "session_123",
    };
    const texts = extractTextBlocks(message);
    assert.deepStrictEqual(texts, []);
  });

  it("should handle message with mixed content types", () => {
    const message: SDKAssistantMessage = {
      type: "assistant",
      message: {
        id: "msg_123",
        type: "message",
        role: "assistant",
        content: [
          { type: "text" as const, text: "Before tool" },
          { type: "tool_use" as const, id: "tool_1", name: "Read", input: {} },
          { type: "text" as const, text: "After tool" },
        ],
        model: "claude-sonnet-4-5",
        stop_reason: "tool_use",
        stop_sequence: null,
        usage: { input_tokens: 10, output_tokens: 30 },
      },
      parent_tool_use_id: null,
      uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
      session_id: "session_123",
    };
    const texts = extractTextBlocks(message);
    assert.deepStrictEqual(texts, ["Before tool", "After tool"]);
  });
});

// -----------------------------------------------------------------------------
// printAssistantText Tests
// -----------------------------------------------------------------------------

describe("printAssistantText", () => {
  let originalLog: typeof console.log;
  let logCalls: string[];

  beforeEach(() => {
    originalLog = console.log;
    logCalls = [];
    console.log = (...args: unknown[]) => {
      logCalls.push(args.map(String).join(" "));
    };
  });

  afterEach(() => {
    console.log = originalLog;
  });

  it("should print text blocks to console", () => {
    const message = createAssistantMessage(["Hello, world!"]);
    printAssistantText(message);
    assert.strictEqual(logCalls.length, 1);
    assert.strictEqual(logCalls[0], "Hello, world!");
  });

  it("should join multiple text blocks with default separator", () => {
    const message = createAssistantMessage(["First", "Second"]);
    printAssistantText(message);
    assert.strictEqual(logCalls.length, 1);
    assert.strictEqual(logCalls[0], "FirstSecond");
  });

  it("should join multiple text blocks with custom separator", () => {
    const message = createAssistantMessage(["First", "Second"]);
    printAssistantText(message, "\n");
    assert.strictEqual(logCalls.length, 1);
    assert.strictEqual(logCalls[0], "First\nSecond");
  });

  it("should not print if no text blocks", () => {
    const message: SDKAssistantMessage = {
      type: "assistant",
      message: {
        id: "msg_123",
        type: "message",
        role: "assistant",
        content: [],
        model: "claude-sonnet-4-5",
        stop_reason: "end_turn",
        stop_sequence: null,
        usage: { input_tokens: 10, output_tokens: 0 },
      },
      parent_tool_use_id: null,
      uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
      session_id: "session_123",
    };
    printAssistantText(message);
    assert.strictEqual(logCalls.length, 0);
  });
});

// -----------------------------------------------------------------------------
// isSystemInitMessage Tests
// -----------------------------------------------------------------------------

describe("isSystemInitMessage", () => {
  it("should return true for system/init message", () => {
    const message = createSystemInitMessage("session_123");
    assert.strictEqual(isSystemInitMessage(message), true);
  });

  it("should return false for assistant message", () => {
    const message = createAssistantMessage(["Hello"]);
    assert.strictEqual(isSystemInitMessage(message), false);
  });

  it("should return false for other system message subtypes", () => {
    const message = {
      type: "system" as const,
      subtype: "status" as const,
      status: null,
      uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
      session_id: "session_123",
    };
    assert.strictEqual(isSystemInitMessage(message), false);
  });
});

// -----------------------------------------------------------------------------
// isAssistantMessage Tests
// -----------------------------------------------------------------------------

describe("isAssistantMessage", () => {
  it("should return true for assistant message", () => {
    const message = createAssistantMessage(["Hello"]);
    assert.strictEqual(isAssistantMessage(message), true);
  });

  it("should return false for system message", () => {
    const message = createSystemInitMessage("session_123");
    assert.strictEqual(isAssistantMessage(message), false);
  });

  it("should return false for result message", () => {
    const message = {
      type: "result" as const,
      subtype: "success" as const,
      duration_ms: 100,
      duration_api_ms: 50,
      is_error: false,
      num_turns: 1,
      result: "Done",
      total_cost_usd: 0.01,
      usage: {
        input_tokens: 10,
        output_tokens: 20,
        cache_read_input_tokens: 0,
        cache_creation_input_tokens: 0,
      },
      modelUsage: {},
      permission_denials: [],
      uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
      session_id: "session_123",
    };
    assert.strictEqual(isAssistantMessage(message), false);
  });
});

// -----------------------------------------------------------------------------
// captureSessionId Tests
// -----------------------------------------------------------------------------

describe("captureSessionId", () => {
  it("should capture session ID from system/init message", async () => {
    const messages = createMessageStream([
      createSystemInitMessage("my-session-123"),
      createAssistantMessage(["Hello"]),
    ]);
    const sessionId = await captureSessionId(messages);
    assert.strictEqual(sessionId, "my-session-123");
  });

  it("should return undefined if no system/init message", async () => {
    const messages = createMessageStream([
      createAssistantMessage(["Hello"]),
    ]);
    const sessionId = await captureSessionId(messages);
    assert.strictEqual(sessionId, undefined);
  });

  it("should capture first session ID if multiple init messages", async () => {
    const messages = createMessageStream([
      createSystemInitMessage("first-session"),
      createAssistantMessage(["Hello"]),
      createSystemInitMessage("second-session"),
    ]);
    const sessionId = await captureSessionId(messages);
    assert.strictEqual(sessionId, "first-session");
  });
});

// -----------------------------------------------------------------------------
// collectQueryResult Tests
// -----------------------------------------------------------------------------

describe("collectQueryResult", () => {
  it("should collect text and session ID", async () => {
    const messages = createMessageStream([
      createSystemInitMessage("session-abc"),
      createAssistantMessage(["Hello, ", "world!"]),
    ]);
    const result = await collectQueryResult(messages);
    assert.strictEqual(result.text, "Hello, world!");
    assert.strictEqual(result.sessionId, "session-abc");
  });

  it("should collect text from multiple assistant messages", async () => {
    const messages = createMessageStream([
      createSystemInitMessage("session-abc"),
      createAssistantMessage(["First response."]),
      createAssistantMessage(["Second response."]),
    ]);
    const result = await collectQueryResult(messages);
    assert.strictEqual(result.text, "First response.Second response.");
    assert.strictEqual(result.sessionId, "session-abc");
  });

  it("should handle missing session ID", async () => {
    const messages = createMessageStream([
      createAssistantMessage(["Just text"]),
    ]);
    const result = await collectQueryResult(messages);
    assert.strictEqual(result.text, "Just text");
    assert.strictEqual(result.sessionId, undefined);
  });

  it("should handle empty stream", async () => {
    const messages = createMessageStream([]);
    const result = await collectQueryResult(messages);
    assert.strictEqual(result.text, "");
    assert.strictEqual(result.sessionId, undefined);
  });
});

// -----------------------------------------------------------------------------
// printAndCaptureSession Tests
// -----------------------------------------------------------------------------

describe("printAndCaptureSession", () => {
  let originalLog: typeof console.log;
  let logCalls: string[];

  beforeEach(() => {
    originalLog = console.log;
    logCalls = [];
    console.log = (...args: unknown[]) => {
      logCalls.push(args.map(String).join(" "));
    };
  });

  afterEach(() => {
    console.log = originalLog;
  });

  it("should print text and return session ID", async () => {
    const messages = createMessageStream([
      createSystemInitMessage("session-xyz"),
      createAssistantMessage(["Hello!"]),
    ]);
    const sessionId = await printAndCaptureSession(messages);
    assert.strictEqual(logCalls[0], "Hello!");
    assert.strictEqual(sessionId, "session-xyz");
  });

  it("should use custom separator", async () => {
    const messages = createMessageStream([
      createSystemInitMessage("session-xyz"),
      createAssistantMessage(["Line1", "Line2"]),
    ]);
    const sessionId = await printAndCaptureSession(messages, { separator: "\n" });
    assert.strictEqual(logCalls[0], "Line1\nLine2");
    assert.strictEqual(sessionId, "session-xyz");
  });

  it("should return undefined if no session ID", async () => {
    const messages = createMessageStream([
      createAssistantMessage(["Text only"]),
    ]);
    const sessionId = await printAndCaptureSession(messages);
    assert.strictEqual(logCalls[0], "Text only");
    assert.strictEqual(sessionId, undefined);
  });
});

// -----------------------------------------------------------------------------
// runParallel Tests
// -----------------------------------------------------------------------------

describe("runParallel", () => {
  it("should run operations in parallel and return results", async () => {
    const operations = [
      Promise.resolve("result1"),
      Promise.resolve("result2"),
      Promise.resolve("result3"),
    ];
    const result = await runParallel(operations);
    assert.strictEqual(result.success, true);
    assert.deepStrictEqual(result.results, ["result1", "result2", "result3"]);
    assert.deepStrictEqual(result.errors, []);
  });

  it("should fail fast by default", async () => {
    const operations = [
      Promise.resolve("result1"),
      Promise.reject(new Error("Operation 2 failed")),
      Promise.resolve("result3"),
    ];
    const result = await runParallel(operations);
    assert.strictEqual(result.success, false);
    assert.deepStrictEqual(result.results, []);
    assert.strictEqual(result.errors.length, 1);
    assert.strictEqual(result.errors[0].message, "Operation 2 failed");
  });

  it("should continue on error when configured", async () => {
    const operations = [
      Promise.resolve("result1"),
      Promise.reject(new Error("Operation 2 failed")),
      Promise.resolve("result3"),
    ];
    const result = await runParallel(operations, { continueOnError: true });
    assert.strictEqual(result.success, false);
    assert.deepStrictEqual(result.results, ["result1", "result3"]);
    assert.strictEqual(result.errors.length, 1);
    assert.strictEqual(result.errors[0].message, "Operation 2 failed");
  });

  it("should handle all operations failing", async () => {
    const operations = [
      Promise.reject(new Error("Error 1")),
      Promise.reject(new Error("Error 2")),
    ];
    const result = await runParallel(operations, { continueOnError: true });
    assert.strictEqual(result.success, false);
    assert.deepStrictEqual(result.results, []);
    assert.strictEqual(result.errors.length, 2);
  });

  it("should handle empty operations array", async () => {
    const result = await runParallel([]);
    assert.strictEqual(result.success, true);
    assert.deepStrictEqual(result.results, []);
    assert.deepStrictEqual(result.errors, []);
  });

  it("should convert non-Error rejections to Error objects", async () => {
    const operations = [
      Promise.reject("string error"),
      Promise.reject(42),
    ];
    const result = await runParallel(operations, { continueOnError: true });
    assert.strictEqual(result.success, false);
    assert.strictEqual(result.errors.length, 2);
    assert.ok(result.errors[0] instanceof Error);
    assert.ok(result.errors[1] instanceof Error);
  });

  it("should handle typed results", async () => {
    interface QueryResult {
      text: string;
      tokens: number;
    }
    const operations: Promise<QueryResult>[] = [
      Promise.resolve({ text: "Hello", tokens: 5 }),
      Promise.resolve({ text: "World", tokens: 3 }),
    ];
    const result = await runParallel(operations);
    assert.strictEqual(result.success, true);
    assert.deepStrictEqual(result.results, [
      { text: "Hello", tokens: 5 },
      { text: "World", tokens: 3 },
    ]);
  });
});

// -----------------------------------------------------------------------------
// Type Export Tests
// -----------------------------------------------------------------------------

describe("type exports", () => {
  it("should export QueryStreamResult type", () => {
    const result: QueryStreamResult = {
      text: "test",
      sessionId: "session-123",
    };
    assert.strictEqual(result.text, "test");
    assert.strictEqual(result.sessionId, "session-123");
  });

  it("should export ParallelQueryResult type", () => {
    const result: ParallelQueryResult<string> = {
      success: true,
      results: ["a", "b"],
      errors: [],
    };
    assert.strictEqual(result.success, true);
    assert.deepStrictEqual(result.results, ["a", "b"]);
  });
});
