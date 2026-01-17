/**
 * Tests for SDK Agent wrapper API.
 *
 * Task 2.3: Implement minimal Agent wrapper API
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

// Import the Agent class and state utilities
import {
  Agent,
  type AgentDefineOptions,
  type AgentRunOptions,
} from "../sdk/src/agent.js";
import {
  readStateSync,
  writeStateSync,
  createEmptyState,
  type WorkspaceState,
} from "../sdk/src/state.js";

// -----------------------------------------------------------------------------
// Test Utilities
// -----------------------------------------------------------------------------

/** Create a temporary directory for testing */
function createTempDir(): string {
  const tempDir = join(tmpdir(), `architect-test-${randomUUID()}`);
  mkdirSync(tempDir, { recursive: true });
  return tempDir;
}

/** Clean up a temporary directory */
function cleanupTempDir(dir: string): void {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Store original env vars and cwd to restore after tests
let originalEnv: NodeJS.ProcessEnv;
let originalCwd: string;
let tempDir: string;

// -----------------------------------------------------------------------------
// Agent.define Tests
// -----------------------------------------------------------------------------

describe("Agent.define", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    // Clear env vars
    delete process.env["ARCHITECT_SESSION_FILE"];
    delete process.env["ARCHITECT_WORKSPACE_KEY"];
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should create a new agent with valid name and system prompt", async () => {
    const agent = await Agent.define("planner", "You are a planning assistant.");

    assert.strictEqual(agent.name, "planner");
    assert.strictEqual(agent.systemPrompt, "You are a planning assistant.");
    assert.strictEqual(agent.model, "claude-sonnet-4-5");
    assert.strictEqual(agent.getSessionId(), undefined);
  });

  it("should persist agent definition to state file", async () => {
    await Agent.define("planner", "You are a planning assistant.");

    const state = readStateSync();
    assert.ok(state.agents["planner"], "Agent should be in state");
    assert.strictEqual(state.agents["planner"].name, "planner");
    assert.strictEqual(state.agents["planner"].systemPrompt, "You are a planning assistant.");
    assert.strictEqual(state.agents["planner"].sessionId, undefined);
  });

  it("should allow custom model option", async () => {
    const agent = await Agent.define("coder", "You are a coding assistant.", {
      model: "claude-opus-4-5",
    });

    assert.strictEqual(agent.model, "claude-opus-4-5");
  });

  it("should preserve existing session when redefining agent", async () => {
    // Create initial state with a session ID
    const state = createEmptyState();
    state.agents["planner"] = {
      name: "planner",
      systemPrompt: "Old prompt",
      sessionId: "existing-session-123",
    };
    writeStateSync(state);

    // Redefine agent with new system prompt
    const agent = await Agent.define("planner", "New prompt");

    // Should preserve the session ID
    assert.strictEqual(agent.getSessionId(), "existing-session-123");

    // State should have updated system prompt but same session ID
    const newState = readStateSync();
    assert.strictEqual(newState.agents["planner"].systemPrompt, "New prompt");
    assert.strictEqual(newState.agents["planner"].sessionId, "existing-session-123");
  });

  it("should throw error for empty name", async () => {
    await assert.rejects(
      () => Agent.define("", "System prompt"),
      { message: "Agent name cannot be empty" }
    );
  });

  it("should throw error for whitespace-only name", async () => {
    await assert.rejects(
      () => Agent.define("   ", "System prompt"),
      { message: "Agent name cannot be empty" }
    );
  });

  it("should throw error for name starting with number", async () => {
    await assert.rejects(
      () => Agent.define("123agent", "System prompt"),
      /Agent name .* is invalid/
    );
  });

  it("should throw error for name with special characters", async () => {
    await assert.rejects(
      () => Agent.define("my@agent", "System prompt"),
      /Agent name .* is invalid/
    );
  });

  it("should throw error for name exceeding max length", async () => {
    const longName = "a".repeat(65);
    await assert.rejects(
      () => Agent.define(longName, "System prompt"),
      /cannot exceed 64 characters/
    );
  });

  it("should allow valid name with dashes and underscores", async () => {
    const agent = await Agent.define("my-agent_v2", "System prompt");
    assert.strictEqual(agent.name, "my-agent_v2");
  });

  it("should support custom workspace key", async () => {
    const agent = await Agent.define("planner", "System prompt", {
      workspaceKey: "custom-workspace",
    });

    // Check state file is in custom workspace directory
    const stateFile = join(tempDir, ".architect/workspaces/custom-workspace/session.json");
    assert.ok(existsSync(stateFile), "State file should exist in custom workspace");

    const content = JSON.parse(readFileSync(stateFile, "utf-8"));
    assert.ok(content.agents["planner"], "Agent should be in state");
  });
});

// -----------------------------------------------------------------------------
// Agent.resume Tests
// -----------------------------------------------------------------------------

describe("Agent.resume", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env["ARCHITECT_SESSION_FILE"];
    delete process.env["ARCHITECT_WORKSPACE_KEY"];
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should resume an existing agent", async () => {
    // First define the agent
    await Agent.define("planner", "You are a planning assistant.");

    // Then resume it
    const agent = await Agent.resume("planner");

    assert.strictEqual(agent.name, "planner");
    assert.strictEqual(agent.systemPrompt, "You are a planning assistant.");
  });

  it("should resume agent with session ID", async () => {
    // Create state with session ID
    const state = createEmptyState();
    state.agents["planner"] = {
      name: "planner",
      systemPrompt: "System prompt",
      sessionId: "session-456",
    };
    writeStateSync(state);

    const agent = await Agent.resume("planner");

    assert.strictEqual(agent.getSessionId(), "session-456");
  });

  it("should throw error for non-existent agent", async () => {
    await assert.rejects(
      () => Agent.resume("nonexistent"),
      /Agent "nonexistent" not found in workspace/
    );
  });

  it("should allow custom model when resuming", async () => {
    await Agent.define("planner", "System prompt");

    const agent = await Agent.resume("planner", { model: "claude-opus-4-5" });

    assert.strictEqual(agent.model, "claude-opus-4-5");
  });

  it("should support custom workspace key when resuming", async () => {
    // Define agent in custom workspace
    await Agent.define("planner", "System prompt", {
      workspaceKey: "custom-workspace",
    });

    // Resume from same workspace
    const agent = await Agent.resume("planner", {
      workspaceKey: "custom-workspace",
    });

    assert.strictEqual(agent.name, "planner");
    assert.strictEqual(agent.systemPrompt, "System prompt");
  });

  it("should fail to resume from wrong workspace", async () => {
    // Define agent in default workspace
    await Agent.define("planner", "System prompt");

    // Try to resume from different workspace
    await assert.rejects(
      () => Agent.resume("planner", { workspaceKey: "other-workspace" }),
      /Agent "planner" not found in workspace/
    );
  });
});

// -----------------------------------------------------------------------------
// Agent.getSessionId Tests
// -----------------------------------------------------------------------------

describe("Agent.getSessionId", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env["ARCHITECT_SESSION_FILE"];
    delete process.env["ARCHITECT_WORKSPACE_KEY"];
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should return undefined for new agent", async () => {
    const agent = await Agent.define("planner", "System prompt");
    assert.strictEqual(agent.getSessionId(), undefined);
  });

  it("should return session ID for resumed agent", async () => {
    const state = createEmptyState();
    state.agents["planner"] = {
      name: "planner",
      systemPrompt: "System prompt",
      sessionId: "my-session-id",
    };
    writeStateSync(state);

    const agent = await Agent.resume("planner");
    assert.strictEqual(agent.getSessionId(), "my-session-id");
  });
});

// -----------------------------------------------------------------------------
// Agent Name Validation Tests
// -----------------------------------------------------------------------------

describe("Agent name validation", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env["ARCHITECT_SESSION_FILE"];
    delete process.env["ARCHITECT_WORKSPACE_KEY"];
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  const validNames = [
    "a",
    "agent",
    "Agent",
    "myAgent",
    "my-agent",
    "my_agent",
    "Agent123",
    "a1",
    "A",
    "planner-v2",
    "code_reviewer_1",
  ];

  const invalidNames = [
    ["", "empty string"],
    ["   ", "whitespace only"],
    ["123", "starts with number"],
    ["1agent", "starts with number"],
    ["-agent", "starts with dash"],
    ["_agent", "starts with underscore"],
    ["agent!", "contains exclamation mark"],
    ["my@agent", "contains at sign"],
    ["my.agent", "contains dot"],
    ["my agent", "contains space"],
    ["agent/name", "contains slash"],
  ];

  for (const name of validNames) {
    it(`should accept valid name: "${name}"`, async () => {
      const agent = await Agent.define(name, "System prompt");
      assert.strictEqual(agent.name, name);
    });
  }

  for (const [name, description] of invalidNames) {
    it(`should reject invalid name (${description}): "${name}"`, async () => {
      await assert.rejects(
        () => Agent.define(name, "System prompt"),
        /Agent name.*invalid|cannot be empty|cannot exceed/
      );
    });
  }
});

// -----------------------------------------------------------------------------
// Multiple Agents Tests
// -----------------------------------------------------------------------------

describe("Multiple agents in workspace", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env["ARCHITECT_SESSION_FILE"];
    delete process.env["ARCHITECT_WORKSPACE_KEY"];
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should support multiple agents in same workspace", async () => {
    const planner = await Agent.define("planner", "You plan tasks.");
    const coder = await Agent.define("coder", "You write code.");
    const reviewer = await Agent.define("reviewer", "You review code.");

    const state = readStateSync();

    assert.ok(state.agents["planner"]);
    assert.ok(state.agents["coder"]);
    assert.ok(state.agents["reviewer"]);

    assert.strictEqual(state.agents["planner"].systemPrompt, "You plan tasks.");
    assert.strictEqual(state.agents["coder"].systemPrompt, "You write code.");
    assert.strictEqual(state.agents["reviewer"].systemPrompt, "You review code.");
  });

  it("should not overwrite other agents when defining new one", async () => {
    await Agent.define("planner", "Plan prompt");

    // Add session ID manually to simulate a run
    const state = readStateSync();
    state.agents["planner"].sessionId = "planner-session";
    writeStateSync(state);

    // Define another agent
    await Agent.define("coder", "Code prompt");

    // Planner should still have its session ID
    const newState = readStateSync();
    assert.strictEqual(newState.agents["planner"].sessionId, "planner-session");
  });
});
