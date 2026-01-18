/**
 * Tests for Tool Configuration through Agent wrapper API.
 *
 * PRD Section 7: Expose tool configuration through Agent wrapper API.
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

// Import the Agent class and types
import {
  Agent,
  type AgentDefineOptions,
  type AgentRunOptions,
  type ToolPreset,
  type ToolConfiguration,
} from "../sdk/src/agent.js";
import {
  readStateSync,
  writeStateSync,
  createEmptyState,
} from "../sdk/src/state.js";

// Also test exports from index.ts
import * as SDK from "../sdk/src/index.js";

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
// Type Export Tests
// -----------------------------------------------------------------------------

describe("Tool configuration type exports", () => {
  it("should export ToolPreset type from index.ts", () => {
    // ToolPreset is a type, so we can't check it at runtime
    // Instead, verify the types are usable by creating valid instances
    const preset: SDK.ToolPreset = { type: "preset", preset: "claude_code" };
    assert.strictEqual(preset.type, "preset");
    assert.strictEqual(preset.preset, "claude_code");
  });

  it("should export ToolConfiguration type from index.ts", () => {
    // Create a valid ToolConfiguration
    const config: SDK.ToolConfiguration = {
      tools: ["Read", "Grep"],
      disallowedTools: ["Bash"],
      allowedTools: ["Read"],
    };
    assert.deepStrictEqual(config.tools, ["Read", "Grep"]);
    assert.deepStrictEqual(config.disallowedTools, ["Bash"]);
    assert.deepStrictEqual(config.allowedTools, ["Read"]);
  });

  it("should export ToolConfiguration with preset tools", () => {
    const config: SDK.ToolConfiguration = {
      tools: { type: "preset", preset: "claude_code" },
    };
    assert.ok(config.tools);
    assert.strictEqual((config.tools as SDK.ToolPreset).type, "preset");
  });

  it("should export AgentDefineOptions extending ToolConfiguration", () => {
    const options: SDK.AgentDefineOptions = {
      workspaceKey: "test",
      model: "claude-sonnet-4-5",
      tools: ["Read", "Edit"],
      disallowedTools: ["Bash"],
      allowedTools: ["Read"],
    };
    assert.strictEqual(options.workspaceKey, "test");
    assert.deepStrictEqual(options.tools, ["Read", "Edit"]);
  });

  it("should export AgentRunOptions extending ToolConfiguration", () => {
    const options: SDK.AgentRunOptions = {
      model: "claude-opus-4-5",
      tools: ["Bash"],
      disallowedTools: ["Write"],
      allowedTools: ["Bash"],
    };
    assert.strictEqual(options.model, "claude-opus-4-5");
    assert.deepStrictEqual(options.tools, ["Bash"]);
  });
});

// -----------------------------------------------------------------------------
// ToolPreset Interface Tests
// -----------------------------------------------------------------------------

describe("ToolPreset interface", () => {
  it("should have type property set to 'preset'", () => {
    const preset: ToolPreset = { type: "preset", preset: "claude_code" };
    assert.strictEqual(preset.type, "preset");
  });

  it("should have preset property set to 'claude_code'", () => {
    const preset: ToolPreset = { type: "preset", preset: "claude_code" };
    assert.strictEqual(preset.preset, "claude_code");
  });
});

// -----------------------------------------------------------------------------
// ToolConfiguration Interface Tests
// -----------------------------------------------------------------------------

describe("ToolConfiguration interface", () => {
  it("should allow tools as string array", () => {
    const config: ToolConfiguration = {
      tools: ["Read", "Edit", "Write", "Bash"],
    };
    assert.ok(Array.isArray(config.tools));
    assert.strictEqual((config.tools as string[]).length, 4);
  });

  it("should allow tools as empty array (disable all tools)", () => {
    const config: ToolConfiguration = {
      tools: [],
    };
    assert.ok(Array.isArray(config.tools));
    assert.strictEqual((config.tools as string[]).length, 0);
  });

  it("should allow tools as ToolPreset", () => {
    const config: ToolConfiguration = {
      tools: { type: "preset", preset: "claude_code" },
    };
    assert.strictEqual((config.tools as ToolPreset).type, "preset");
  });

  it("should allow disallowedTools as string array", () => {
    const config: ToolConfiguration = {
      disallowedTools: ["Bash", "Write"],
    };
    assert.deepStrictEqual(config.disallowedTools, ["Bash", "Write"]);
  });

  it("should allow allowedTools as string array", () => {
    const config: ToolConfiguration = {
      allowedTools: ["Read", "Grep", "Glob"],
    };
    assert.deepStrictEqual(config.allowedTools, ["Read", "Grep", "Glob"]);
  });

  it("should allow all tool configuration options together", () => {
    const config: ToolConfiguration = {
      tools: ["Read", "Edit", "Grep", "Bash"],
      disallowedTools: ["Write"],
      allowedTools: ["Read", "Edit", "Grep"],
    };
    assert.deepStrictEqual(config.tools, ["Read", "Edit", "Grep", "Bash"]);
    assert.deepStrictEqual(config.disallowedTools, ["Write"]);
    assert.deepStrictEqual(config.allowedTools, ["Read", "Edit", "Grep"]);
  });

  it("should allow empty configuration", () => {
    const config: ToolConfiguration = {};
    assert.strictEqual(config.tools, undefined);
    assert.strictEqual(config.disallowedTools, undefined);
    assert.strictEqual(config.allowedTools, undefined);
  });
});

// -----------------------------------------------------------------------------
// Agent.define with Tool Configuration Tests
// -----------------------------------------------------------------------------

describe("Agent.define with tool configuration", () => {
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

  it("should create agent with tools whitelist", async () => {
    const agent = await Agent.define("reader", "You read files.", {
      tools: ["Read", "Grep", "Glob"],
    });

    assert.strictEqual(agent.name, "reader");
    assert.strictEqual(agent.systemPrompt, "You read files.");
  });

  it("should create agent with empty tools (no built-in tools)", async () => {
    const agent = await Agent.define("minimal", "You are minimal.", {
      tools: [],
    });

    assert.strictEqual(agent.name, "minimal");
  });

  it("should create agent with preset tools", async () => {
    const agent = await Agent.define("full", "You have all tools.", {
      tools: { type: "preset", preset: "claude_code" },
    });

    assert.strictEqual(agent.name, "full");
  });

  it("should create agent with disallowedTools", async () => {
    const agent = await Agent.define("safe", "You are safe.", {
      disallowedTools: ["Bash", "Write"],
    });

    assert.strictEqual(agent.name, "safe");
  });

  it("should create agent with allowedTools", async () => {
    const agent = await Agent.define("auto", "You auto-approve.", {
      allowedTools: ["Read", "Grep"],
    });

    assert.strictEqual(agent.name, "auto");
  });

  it("should create agent with full tool configuration", async () => {
    const agent = await Agent.define("configured", "You are configured.", {
      tools: ["Read", "Edit", "Grep", "Glob"],
      disallowedTools: ["Bash"],
      allowedTools: ["Read", "Grep"],
    });

    assert.strictEqual(agent.name, "configured");
  });

  it("should combine tool configuration with other options", async () => {
    const agent = await Agent.define("combo", "You are combo.", {
      workspaceKey: "combo-workspace",
      model: "claude-opus-4-5",
      tools: ["Read", "Edit"],
      disallowedTools: ["Bash"],
      allowedTools: ["Read"],
    });

    assert.strictEqual(agent.name, "combo");
    assert.strictEqual(agent.model, "claude-opus-4-5");

    // Verify workspace was created
    const stateFile = join(tempDir, ".architect/workspaces/combo-workspace/session.json");
    assert.ok(existsSync(stateFile));
  });
});

// -----------------------------------------------------------------------------
// Agent.resume with Tool Configuration Tests
// -----------------------------------------------------------------------------

describe("Agent.resume with tool configuration", () => {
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

  it("should resume agent with tools whitelist", async () => {
    await Agent.define("reader", "You read files.");

    const agent = await Agent.resume("reader", {
      tools: ["Read", "Grep"],
    });

    assert.strictEqual(agent.name, "reader");
    assert.strictEqual(agent.systemPrompt, "You read files.");
  });

  it("should resume agent with disallowedTools", async () => {
    await Agent.define("safe", "You are safe.");

    const agent = await Agent.resume("safe", {
      disallowedTools: ["Bash", "Write"],
    });

    assert.strictEqual(agent.name, "safe");
  });

  it("should resume agent with allowedTools", async () => {
    await Agent.define("auto", "You auto-approve.");

    const agent = await Agent.resume("auto", {
      allowedTools: ["Read"],
    });

    assert.strictEqual(agent.name, "auto");
  });

  it("should resume agent with full tool configuration", async () => {
    await Agent.define("configured", "You are configured.");

    const agent = await Agent.resume("configured", {
      tools: ["Read", "Edit"],
      disallowedTools: ["Bash"],
      allowedTools: ["Read"],
    });

    assert.strictEqual(agent.name, "configured");
    assert.strictEqual(agent.systemPrompt, "You are configured.");
  });

  it("should combine tool configuration with model option when resuming", async () => {
    await Agent.define("combo", "You are combo.");

    const agent = await Agent.resume("combo", {
      model: "claude-opus-4-5",
      tools: ["Read"],
      disallowedTools: ["Bash"],
    });

    assert.strictEqual(agent.name, "combo");
    assert.strictEqual(agent.model, "claude-opus-4-5");
  });
});

// -----------------------------------------------------------------------------
// AgentDefineOptions extends ToolConfiguration Tests
// -----------------------------------------------------------------------------

describe("AgentDefineOptions extends ToolConfiguration", () => {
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

  it("should preserve workspaceKey option", async () => {
    const agent = await Agent.define("test", "Test", {
      workspaceKey: "my-workspace",
      tools: ["Read"],
    });

    const stateFile = join(tempDir, ".architect/workspaces/my-workspace/session.json");
    assert.ok(existsSync(stateFile));
  });

  it("should preserve model option", async () => {
    const agent = await Agent.define("test", "Test", {
      model: "claude-opus-4-5",
      tools: ["Read"],
    });

    assert.strictEqual(agent.model, "claude-opus-4-5");
  });

  it("should handle all options together", async () => {
    const agent = await Agent.define("full", "Full agent", {
      workspaceKey: "full-workspace",
      model: "claude-opus-4-5",
      tools: ["Read", "Edit", "Grep"],
      disallowedTools: ["Bash", "Write"],
      allowedTools: ["Read", "Grep"],
    });

    assert.strictEqual(agent.name, "full");
    assert.strictEqual(agent.model, "claude-opus-4-5");

    const stateFile = join(tempDir, ".architect/workspaces/full-workspace/session.json");
    assert.ok(existsSync(stateFile));
  });
});

// -----------------------------------------------------------------------------
// AgentRunOptions extends ToolConfiguration Tests
// -----------------------------------------------------------------------------

describe("AgentRunOptions extends ToolConfiguration", () => {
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

  it("should allow AgentRunOptions with all tool configuration options", () => {
    // Type check only - verifies the interface is correctly defined
    const options: AgentRunOptions = {
      model: "claude-opus-4-5",
      tools: ["Read", "Edit"],
      disallowedTools: ["Bash"],
      allowedTools: ["Read"],
    };

    assert.strictEqual(options.model, "claude-opus-4-5");
    assert.deepStrictEqual(options.tools, ["Read", "Edit"]);
    assert.deepStrictEqual(options.disallowedTools, ["Bash"]);
    assert.deepStrictEqual(options.allowedTools, ["Read"]);
  });

  it("should allow AgentRunOptions with preset tools", () => {
    const options: AgentRunOptions = {
      tools: { type: "preset", preset: "claude_code" },
    };

    assert.ok(options.tools);
    assert.strictEqual((options.tools as ToolPreset).type, "preset");
  });

  it("should allow AgentRunOptions with empty tools", () => {
    const options: AgentRunOptions = {
      tools: [],
    };

    assert.ok(Array.isArray(options.tools));
    assert.strictEqual((options.tools as string[]).length, 0);
  });
});

// -----------------------------------------------------------------------------
// Documentation Example Tests
// -----------------------------------------------------------------------------

describe("Tool configuration documentation examples", () => {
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

  it("Example: Read-only agent with specific tools", async () => {
    // Create an agent that can only read files, not modify them
    const readOnlyAgent = await Agent.define("reader", "You are a read-only assistant. You can only read and search files.", {
      tools: ["Read", "Grep", "Glob"],  // Only allow read operations
    });

    assert.strictEqual(readOnlyAgent.name, "reader");
  });

  it("Example: Safe agent that can't run shell commands", async () => {
    // Create an agent that uses all tools except Bash
    const safeAgent = await Agent.define("safe-assistant", "You help with code but cannot run shell commands.", {
      disallowedTools: ["Bash"],  // Blacklist Bash
    });

    assert.strictEqual(safeAgent.name, "safe-assistant");
  });

  it("Example: Auto-approve agent for faster execution", async () => {
    // Create an agent that auto-approves read operations
    const fastReader = await Agent.define("fast-reader", "You quickly read and analyze files.", {
      allowedTools: ["Read", "Grep", "Glob"],  // Auto-approve these
    });

    assert.strictEqual(fastReader.name, "fast-reader");
  });

  it("Example: Combined configuration for security and speed", async () => {
    // Create an agent with whitelist + auto-approve
    const secureAgent = await Agent.define("secure-helper", "You are a secure assistant.", {
      tools: ["Read", "Edit", "Grep", "Glob"],  // Only these tools
      disallowedTools: ["Bash"],                 // Extra safety
      allowedTools: ["Read", "Grep", "Glob"],    // Auto-approve reads
    });

    assert.strictEqual(secureAgent.name, "secure-helper");
  });

  it("Example: Default tools preset", async () => {
    // Explicitly use all default Claude Code tools
    const fullAgent = await Agent.define("full-agent", "You have access to all tools.", {
      tools: { type: "preset", preset: "claude_code" },
    });

    assert.strictEqual(fullAgent.name, "full-agent");
  });

  it("Example: MCP-only agent with no built-in tools", async () => {
    // Create an agent that only uses MCP tools (no built-in tools)
    const mcpAgent = await Agent.define("mcp-agent", "You only use MCP tools.", {
      tools: [],  // Disable all built-in tools
    });

    assert.strictEqual(mcpAgent.name, "mcp-agent");
  });
});
