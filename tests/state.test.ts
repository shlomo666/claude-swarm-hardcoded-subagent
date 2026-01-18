/**
 * Tests for SDK state file schema and file IO utilities.
 *
 * Task 2.2: Define state file schema and file IO utilities
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

// Import the functions we're testing
import {
  sanitizeWorkspaceKey,
  getWorkspaceDir,
  getStateFilePath,
  createEmptyState,
  isValidState,
  readState,
  readStateSync,
  writeState,
  writeStateSync,
  workspaceExists,
  deleteWorkspace,
  type WorkspaceState,
  type AgentState,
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

// Store original env vars to restore after tests
let originalEnv: NodeJS.ProcessEnv;
let originalCwd: string;

// -----------------------------------------------------------------------------
// sanitizeWorkspaceKey Tests
// -----------------------------------------------------------------------------

describe("sanitizeWorkspaceKey", () => {
  it("should return default for empty string", () => {
    assert.strictEqual(sanitizeWorkspaceKey(""), "default");
  });

  it("should return default for whitespace-only string", () => {
    assert.strictEqual(sanitizeWorkspaceKey("   "), "default");
  });

  it("should pass through valid alphanumeric keys", () => {
    assert.strictEqual(sanitizeWorkspaceKey("myworkspace"), "myworkspace");
    assert.strictEqual(sanitizeWorkspaceKey("workspace123"), "workspace123");
    assert.strictEqual(sanitizeWorkspaceKey("my-workspace"), "my-workspace");
    assert.strictEqual(sanitizeWorkspaceKey("my_workspace"), "my_workspace");
    assert.strictEqual(sanitizeWorkspaceKey("my.workspace"), "my.workspace");
  });

  it("should replace path separators with underscores", () => {
    assert.strictEqual(sanitizeWorkspaceKey("foo/bar"), "foo_bar");
    assert.strictEqual(sanitizeWorkspaceKey("foo\\bar"), "foo_bar");
  });

  it("should replace special characters with underscores", () => {
    assert.strictEqual(sanitizeWorkspaceKey("foo:bar"), "foo_bar");
    assert.strictEqual(sanitizeWorkspaceKey("foo*bar"), "foo_bar");
    assert.strictEqual(sanitizeWorkspaceKey("foo?bar"), "foo_bar");
    assert.strictEqual(sanitizeWorkspaceKey("foo<bar>"), "foo_bar_");
  });

  it("should not start with dots", () => {
    assert.strictEqual(sanitizeWorkspaceKey(".hidden"), "_hidden");
    // Multiple leading dots are collapsed to single underscore
    assert.strictEqual(sanitizeWorkspaceKey("..parent"), "_parent");
    // All dots gets replaced by single underscore (leading dot rule)
    assert.strictEqual(sanitizeWorkspaceKey("..."), "_");
  });

  it("should not end with dots", () => {
    // Dots inside are kept, only trailing dots after sanitization are replaced
    assert.strictEqual(sanitizeWorkspaceKey("name."), "name_");
    assert.strictEqual(sanitizeWorkspaceKey("name.."), "name_");
  });

  it("should truncate very long keys", () => {
    const longKey = "a".repeat(300);
    const result = sanitizeWorkspaceKey(longKey);
    assert.strictEqual(result.length, 255);
  });
});

// -----------------------------------------------------------------------------
// Path Resolution Tests
// -----------------------------------------------------------------------------

describe("getWorkspaceDir", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
  });

  it("should return default workspace dir when no key specified", () => {
    delete process.env.ARCHITECT_WORKSPACE_KEY;
    const dir = getWorkspaceDir();
    assert.strictEqual(dir, resolve(process.cwd(), ".architect", "workspaces", "default"));
  });

  it("should use provided workspace key", () => {
    delete process.env.ARCHITECT_WORKSPACE_KEY;
    const dir = getWorkspaceDir("myproject");
    assert.strictEqual(dir, resolve(process.cwd(), ".architect", "workspaces", "myproject"));
  });

  it("should use ARCHITECT_WORKSPACE_KEY env var when no key provided", () => {
    process.env.ARCHITECT_WORKSPACE_KEY = "envworkspace";
    const dir = getWorkspaceDir();
    assert.strictEqual(dir, resolve(process.cwd(), ".architect", "workspaces", "envworkspace"));
  });

  it("should prefer explicit key over env var", () => {
    process.env.ARCHITECT_WORKSPACE_KEY = "envworkspace";
    const dir = getWorkspaceDir("explicitkey");
    assert.strictEqual(dir, resolve(process.cwd(), ".architect", "workspaces", "explicitkey"));
  });

  it("should sanitize workspace key in path", () => {
    delete process.env.ARCHITECT_WORKSPACE_KEY;
    const dir = getWorkspaceDir("my/bad:key");
    assert.strictEqual(dir, resolve(process.cwd(), ".architect", "workspaces", "my_bad_key"));
  });
});

describe("getStateFilePath", () => {
  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
  });

  it("should return default state file path", () => {
    delete process.env.ARCHITECT_SESSION_FILE;
    delete process.env.ARCHITECT_WORKSPACE_KEY;
    const path = getStateFilePath();
    assert.strictEqual(path, resolve(process.cwd(), ".architect", "workspaces", "default", "session.json"));
  });

  it("should use ARCHITECT_SESSION_FILE override", () => {
    process.env.ARCHITECT_SESSION_FILE = "/custom/path/state.json";
    const path = getStateFilePath();
    assert.strictEqual(path, "/custom/path/state.json");
  });

  it("should resolve relative ARCHITECT_SESSION_FILE to absolute", () => {
    process.env.ARCHITECT_SESSION_FILE = "relative/state.json";
    const path = getStateFilePath();
    assert.strictEqual(path, resolve("relative/state.json"));
  });

  it("should prioritize ARCHITECT_SESSION_FILE over workspace key", () => {
    process.env.ARCHITECT_SESSION_FILE = "/override/state.json";
    process.env.ARCHITECT_WORKSPACE_KEY = "ignored";
    const path = getStateFilePath();
    assert.strictEqual(path, "/override/state.json");
  });

  it("should use workspace key in path when no override", () => {
    delete process.env.ARCHITECT_SESSION_FILE;
    const path = getStateFilePath("customkey");
    assert.strictEqual(path, resolve(process.cwd(), ".architect", "workspaces", "customkey", "session.json"));
  });
});

// -----------------------------------------------------------------------------
// createEmptyState Tests
// -----------------------------------------------------------------------------

describe("createEmptyState", () => {
  it("should create state with unique workspaceId", () => {
    const state1 = createEmptyState();
    const state2 = createEmptyState();
    assert.notStrictEqual(state1.workspaceId, state2.workspaceId);
  });

  it("should create state with empty agents record", () => {
    const state = createEmptyState();
    assert.deepStrictEqual(state.agents, {});
  });

  it("should create valid state", () => {
    const state = createEmptyState();
    assert.strictEqual(isValidState(state), true);
  });
});

// -----------------------------------------------------------------------------
// isValidState Tests
// -----------------------------------------------------------------------------

describe("isValidState", () => {
  it("should return true for valid state", () => {
    const state: WorkspaceState = {
      workspaceId: "test-id",
      agents: {
        planner: {
          name: "planner",
          systemPrompt: "You are a planner",
          sessionId: "session-123",
        },
      },
    };
    assert.strictEqual(isValidState(state), true);
  });

  it("should return true for state with agent without sessionId", () => {
    const state: WorkspaceState = {
      workspaceId: "test-id",
      agents: {
        planner: {
          name: "planner",
          systemPrompt: "You are a planner",
        },
      },
    };
    assert.strictEqual(isValidState(state), true);
  });

  it("should return true for state with empty agents", () => {
    const state: WorkspaceState = {
      workspaceId: "test-id",
      agents: {},
    };
    assert.strictEqual(isValidState(state), true);
  });

  it("should return false for null", () => {
    assert.strictEqual(isValidState(null), false);
  });

  it("should return false for non-object", () => {
    assert.strictEqual(isValidState("string"), false);
    assert.strictEqual(isValidState(123), false);
    assert.strictEqual(isValidState(undefined), false);
  });

  it("should return false for missing workspaceId", () => {
    assert.strictEqual(isValidState({ agents: {} }), false);
  });

  it("should return false for non-string workspaceId", () => {
    assert.strictEqual(isValidState({ workspaceId: 123, agents: {} }), false);
  });

  it("should return false for missing agents", () => {
    assert.strictEqual(isValidState({ workspaceId: "test" }), false);
  });

  it("should return false for non-object agents", () => {
    assert.strictEqual(isValidState({ workspaceId: "test", agents: [] }), false);
    assert.strictEqual(isValidState({ workspaceId: "test", agents: "string" }), false);
  });

  it("should return false for agent with mismatched name", () => {
    const state = {
      workspaceId: "test",
      agents: {
        planner: {
          name: "different",
          systemPrompt: "test",
        },
      },
    };
    assert.strictEqual(isValidState(state), false);
  });

  it("should return false for agent with missing systemPrompt", () => {
    const state = {
      workspaceId: "test",
      agents: {
        planner: {
          name: "planner",
        },
      },
    };
    assert.strictEqual(isValidState(state), false);
  });

  it("should return false for agent with non-string sessionId", () => {
    const state = {
      workspaceId: "test",
      agents: {
        planner: {
          name: "planner",
          systemPrompt: "test",
          sessionId: 123,
        },
      },
    };
    assert.strictEqual(isValidState(state), false);
  });
});

// -----------------------------------------------------------------------------
// readState / writeState Tests
// -----------------------------------------------------------------------------

describe("readState and writeState", () => {
  let tempDir: string;

  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env.ARCHITECT_SESSION_FILE;
    delete process.env.ARCHITECT_WORKSPACE_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should return empty state for non-existent file", async () => {
    const state = await readState();
    assert.ok(state.workspaceId);
    assert.deepStrictEqual(state.agents, {});
  });

  it("should write and read state correctly", async () => {
    const state: WorkspaceState = {
      workspaceId: "test-workspace",
      agents: {
        planner: {
          name: "planner",
          systemPrompt: "You are a planner",
          sessionId: "session-123",
        },
      },
    };

    await writeState(state);
    const readBack = await readState();

    assert.deepStrictEqual(readBack, state);
  });

  it("should create parent directories when writing", async () => {
    const state = createEmptyState();
    await writeState(state, "nested/workspace");

    const filePath = getStateFilePath("nested_workspace"); // sanitized
    assert.ok(existsSync(filePath));
  });

  it("should pretty-print JSON with indentation", async () => {
    const state = createEmptyState();
    await writeState(state);

    const filePath = getStateFilePath();
    const content = readFileSync(filePath, "utf-8");

    assert.ok(content.includes("\n  ")); // Check for indentation
    assert.ok(content.endsWith("\n")); // Check for trailing newline
  });

  it("should handle invalid JSON gracefully", async () => {
    const filePath = getStateFilePath();
    mkdirSync(join(tempDir, ".architect", "workspaces", "default"), { recursive: true });
    writeFileSync(filePath, "not valid json {{{");

    const state = await readState();
    // Should return empty state, not throw
    assert.ok(state.workspaceId);
    assert.deepStrictEqual(state.agents, {});
  });

  it("should handle invalid schema gracefully", async () => {
    const filePath = getStateFilePath();
    mkdirSync(join(tempDir, ".architect", "workspaces", "default"), { recursive: true });
    writeFileSync(filePath, JSON.stringify({ invalid: "schema" }));

    const state = await readState();
    // Should return empty state, not throw
    assert.ok(state.workspaceId);
    assert.deepStrictEqual(state.agents, {});
  });

  it("should use ARCHITECT_SESSION_FILE override", async () => {
    const customPath = join(tempDir, "custom", "state.json");
    process.env.ARCHITECT_SESSION_FILE = customPath;

    const state: WorkspaceState = {
      workspaceId: "custom-workspace",
      agents: {},
    };

    await writeState(state);
    assert.ok(existsSync(customPath));

    const readBack = await readState();
    assert.strictEqual(readBack.workspaceId, "custom-workspace");
  });
});

// -----------------------------------------------------------------------------
// Sync versions
// -----------------------------------------------------------------------------

describe("readStateSync and writeStateSync", () => {
  let tempDir: string;

  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env.ARCHITECT_SESSION_FILE;
    delete process.env.ARCHITECT_WORKSPACE_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should return empty state for non-existent file", () => {
    const state = readStateSync();
    assert.ok(state.workspaceId);
    assert.deepStrictEqual(state.agents, {});
  });

  it("should write and read state correctly", () => {
    const state: WorkspaceState = {
      workspaceId: "sync-test",
      agents: {
        coder: {
          name: "coder",
          systemPrompt: "You write code",
        },
      },
    };

    writeStateSync(state);
    const readBack = readStateSync();

    assert.deepStrictEqual(readBack, state);
  });

  it("should handle invalid JSON gracefully", () => {
    const filePath = getStateFilePath();
    mkdirSync(join(tempDir, ".architect", "workspaces", "default"), { recursive: true });
    writeFileSync(filePath, "invalid json");

    const state = readStateSync();
    assert.ok(state.workspaceId);
    assert.deepStrictEqual(state.agents, {});
  });
});

// -----------------------------------------------------------------------------
// workspaceExists and deleteWorkspace Tests
// -----------------------------------------------------------------------------

describe("workspaceExists", () => {
  let tempDir: string;

  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env.ARCHITECT_SESSION_FILE;
    delete process.env.ARCHITECT_WORKSPACE_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should return false for non-existent workspace", () => {
    assert.strictEqual(workspaceExists(), false);
  });

  it("should return true after writing state", async () => {
    await writeState(createEmptyState());
    assert.strictEqual(workspaceExists(), true);
  });

  it("should check specific workspace key", async () => {
    await writeState(createEmptyState(), "workspace1");
    assert.strictEqual(workspaceExists("workspace1"), true);
    assert.strictEqual(workspaceExists("workspace2"), false);
  });
});

describe("deleteWorkspace", () => {
  let tempDir: string;

  beforeEach(() => {
    originalEnv = { ...process.env };
    originalCwd = process.cwd();
    tempDir = createTempDir();
    process.chdir(tempDir);
    delete process.env.ARCHITECT_SESSION_FILE;
    delete process.env.ARCHITECT_WORKSPACE_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    process.chdir(originalCwd);
    cleanupTempDir(tempDir);
  });

  it("should return false for non-existent workspace", () => {
    assert.strictEqual(deleteWorkspace(), false);
  });

  it("should delete existing workspace and return true", async () => {
    await writeState(createEmptyState());
    assert.strictEqual(workspaceExists(), true);

    assert.strictEqual(deleteWorkspace(), true);
    assert.strictEqual(workspaceExists(), false);
  });

  it("should delete specific workspace", async () => {
    await writeState(createEmptyState(), "workspace1");
    await writeState(createEmptyState(), "workspace2");

    assert.strictEqual(deleteWorkspace("workspace1"), true);
    assert.strictEqual(workspaceExists("workspace1"), false);
    assert.strictEqual(workspaceExists("workspace2"), true);
  });

  it("should delete entire workspace directory", async () => {
    await writeState(createEmptyState());
    const workspaceDir = getWorkspaceDir();

    // Add extra file in workspace dir
    writeFileSync(join(workspaceDir, "extra.txt"), "extra content");

    deleteWorkspace();
    assert.strictEqual(existsSync(workspaceDir), false);
  });
});
