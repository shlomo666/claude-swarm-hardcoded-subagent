/**
 * Acceptance test 7.3: Notebook semantics verification
 *
 * Verifies:
 * 1. Running Script 1 (define) creates session.json with agent definition and sessionId
 * 2. Running Script 2 (resume) resumes prior context
 * 3. Reset story works (delete workspace dir or `architect reset`)
 */

import { existsSync, readFileSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import assert from "node:assert";
import { test, describe, beforeEach, afterEach } from "node:test";

// Import SDK state utilities for testing
import {
  getStateFilePath,
  getWorkspaceDir,
  readStateSync,
  writeStateSync,
  workspaceExists,
  deleteWorkspace,
  isValidState,
  createEmptyState,
  type WorkspaceState,
} from "../sdk/src/state.js";

// Test workspace key for isolation
let TEST_WORKSPACE_KEY: string;
let originalEnv: Record<string, string | undefined>;

describe("Task 7.3: Notebook semantics verification", () => {
  beforeEach(() => {
    // Create unique workspace key for each test
    TEST_WORKSPACE_KEY = `test-${randomUUID()}`;

    // Save original env
    originalEnv = {
      ARCHITECT_WORKSPACE_KEY: process.env["ARCHITECT_WORKSPACE_KEY"],
      ARCHITECT_SESSION_FILE: process.env["ARCHITECT_SESSION_FILE"],
    };

    // Set test workspace key to isolate tests
    process.env["ARCHITECT_WORKSPACE_KEY"] = TEST_WORKSPACE_KEY;
    delete process.env["ARCHITECT_SESSION_FILE"];
  });

  afterEach(() => {
    // Clean up test workspace
    try {
      deleteWorkspace(TEST_WORKSPACE_KEY);
    } catch {
      // Ignore cleanup errors
    }

    // Restore original env
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    });
  });

  describe("Script 1 (define) creates session.json", () => {
    test("state file path resolves to correct location", () => {
      const statePath = getStateFilePath(TEST_WORKSPACE_KEY);
      assert.ok(statePath.includes(".architect"), "path should contain .architect");
      assert.ok(statePath.includes("workspaces"), "path should contain workspaces");
      assert.ok(statePath.includes(TEST_WORKSPACE_KEY), "path should contain workspace key");
      assert.match(statePath, /session\.json$/, "path should end with session.json");
    });

    test("default workspace creates file at .architect/workspaces/default/session.json", () => {
      // Temporarily use default workspace
      delete process.env["ARCHITECT_WORKSPACE_KEY"];
      const statePath = getStateFilePath();
      assert.ok(
        statePath.includes(".architect/workspaces/default/session.json"),
        "default workspace should use .architect/workspaces/default/session.json"
      );
    });

    test("writeStateSync creates state file with agent definition", () => {
      const state: WorkspaceState = {
        workspaceId: randomUUID(),
        agents: {
          planner: {
            name: "planner",
            systemPrompt: "You break down tasks into small, ordered steps.",
            sessionId: undefined,
          },
        },
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const statePath = getStateFilePath(TEST_WORKSPACE_KEY);
      assert.ok(existsSync(statePath), "state file should exist after writeStateSync");
    });

    test("state file contains valid JSON", () => {
      const state: WorkspaceState = createEmptyState();
      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test prompt",
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const statePath = getStateFilePath(TEST_WORKSPACE_KEY);
      const content = readFileSync(statePath, "utf-8");
      const parsed = JSON.parse(content);
      assert.ok(isValidState(parsed), "written state should be valid");
    });

    test("state file has workspaceId field", () => {
      const state: WorkspaceState = createEmptyState();
      writeStateSync(state, TEST_WORKSPACE_KEY);

      const statePath = getStateFilePath(TEST_WORKSPACE_KEY);
      const content = readFileSync(statePath, "utf-8");
      const parsed = JSON.parse(content);

      assert.ok("workspaceId" in parsed, "state should have workspaceId");
      assert.strictEqual(typeof parsed.workspaceId, "string", "workspaceId should be a string");
    });

    test("state file has agents record", () => {
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "Planning agent",
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const statePath = getStateFilePath(TEST_WORKSPACE_KEY);
      const content = readFileSync(statePath, "utf-8");
      const parsed = JSON.parse(content);

      assert.ok("agents" in parsed, "state should have agents");
      assert.ok("planner" in parsed.agents, "agents should have planner");
    });

    test("agent state has name and systemPrompt", () => {
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "You break down tasks into small, ordered steps.",
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const readState = readStateSync(TEST_WORKSPACE_KEY);
      const agent = readState.agents["planner"];

      assert.ok(agent, "agent should exist");
      assert.strictEqual(agent.name, "planner", "agent name should be planner");
      assert.strictEqual(
        agent.systemPrompt,
        "You break down tasks into small, ordered steps.",
        "systemPrompt should match"
      );
    });

    test("agent state can have sessionId after first query", () => {
      const sessionId = `session-${randomUUID()}`;
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "Planning agent",
        sessionId,
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const readState = readStateSync(TEST_WORKSPACE_KEY);
      const agent = readState.agents["planner"];

      assert.strictEqual(agent!.sessionId, sessionId, "sessionId should be persisted");
    });
  });

  describe("Script 2 (resume) resumes prior context", () => {
    test("readStateSync retrieves agent with sessionId", () => {
      // Simulate Script 1 having defined an agent with session
      const sessionId = `session-${randomUUID()}`;
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "You break down tasks into small, ordered steps.",
        sessionId,
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      // Simulate Script 2 reading the state (like Agent.resume does)
      const readState = readStateSync(TEST_WORKSPACE_KEY);
      const agent = readState.agents["planner"];

      assert.ok(agent, "agent should be found");
      assert.strictEqual(agent.sessionId, sessionId, "sessionId should be preserved");
    });

    test("resumed agent has same systemPrompt as original", () => {
      const systemPrompt = "You break down tasks into small, ordered steps. Keep your responses concise.";
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt,
        sessionId: randomUUID(),
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const readState = readStateSync(TEST_WORKSPACE_KEY);
      assert.strictEqual(readState.agents["planner"]!.systemPrompt, systemPrompt, "systemPrompt should match");
    });

    test("multiple agents can coexist in same workspace", () => {
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "Planning agent",
        sessionId: randomUUID(),
      };
      state.agents["coder"] = {
        name: "coder",
        systemPrompt: "Coding agent",
        sessionId: randomUUID(),
      };

      writeStateSync(state, TEST_WORKSPACE_KEY);

      const readState = readStateSync(TEST_WORKSPACE_KEY);
      assert.strictEqual(Object.keys(readState.agents).length, 2, "should have 2 agents");
      assert.ok(readState.agents["planner"], "planner should exist");
      assert.ok(readState.agents["coder"], "coder should exist");
    });

    test("workspaceExists returns true for existing workspace", () => {
      const state: WorkspaceState = createEmptyState();
      writeStateSync(state, TEST_WORKSPACE_KEY);

      assert.ok(workspaceExists(TEST_WORKSPACE_KEY), "workspace should exist");
    });

    test("workspaceExists returns false for non-existent workspace", () => {
      assert.ok(
        !workspaceExists("non-existent-workspace-" + randomUUID()),
        "non-existent workspace should return false"
      );
    });
  });

  describe("Reset story (delete workspace dir)", () => {
    test("deleteWorkspace removes workspace directory", () => {
      const state: WorkspaceState = createEmptyState();
      writeStateSync(state, TEST_WORKSPACE_KEY);

      assert.ok(workspaceExists(TEST_WORKSPACE_KEY), "workspace should exist before delete");

      const deleted = deleteWorkspace(TEST_WORKSPACE_KEY);
      assert.ok(deleted, "deleteWorkspace should return true");
      assert.ok(!workspaceExists(TEST_WORKSPACE_KEY), "workspace should not exist after delete");
    });

    test("deleteWorkspace returns false for non-existent workspace", () => {
      const deleted = deleteWorkspace("non-existent-workspace-" + randomUUID());
      assert.ok(!deleted, "deleteWorkspace should return false for non-existent workspace");
    });

    test("after reset, readStateSync returns new empty state", () => {
      // Create state with agent
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "Planning agent",
        sessionId: randomUUID(),
      };
      writeStateSync(state, TEST_WORKSPACE_KEY);

      // Reset workspace
      deleteWorkspace(TEST_WORKSPACE_KEY);

      // Read should return fresh state
      const freshState = readStateSync(TEST_WORKSPACE_KEY);
      assert.strictEqual(Object.keys(freshState.agents).length, 0, "fresh state should have no agents");
    });

    test("reset preserves other workspaces", () => {
      const workspace1 = `test-workspace-1-${randomUUID()}`;
      const workspace2 = `test-workspace-2-${randomUUID()}`;

      try {
        // Create two workspaces
        const state1: WorkspaceState = createEmptyState();
        state1.agents["agent1"] = { name: "agent1", systemPrompt: "Agent 1" };
        writeStateSync(state1, workspace1);

        const state2: WorkspaceState = createEmptyState();
        state2.agents["agent2"] = { name: "agent2", systemPrompt: "Agent 2" };
        writeStateSync(state2, workspace2);

        // Reset workspace1
        deleteWorkspace(workspace1);

        // workspace2 should still exist
        assert.ok(!workspaceExists(workspace1), "workspace1 should be deleted");
        assert.ok(workspaceExists(workspace2), "workspace2 should still exist");

        const readState2 = readStateSync(workspace2);
        assert.ok(readState2.agents["agent2"], "workspace2 agent should still exist");
      } finally {
        // Cleanup
        deleteWorkspace(workspace1);
        deleteWorkspace(workspace2);
      }
    });

    test("getWorkspaceDir returns correct path for reset command", () => {
      const workspaceDir = getWorkspaceDir(TEST_WORKSPACE_KEY);
      assert.ok(workspaceDir.includes(".architect"), "path should contain .architect");
      assert.ok(workspaceDir.includes("workspaces"), "path should contain workspaces");
      assert.ok(workspaceDir.includes(TEST_WORKSPACE_KEY), "path should contain workspace key");
    });

    test("rm -rf on workspace dir effectively resets state", () => {
      // This simulates: rm -rf .architect/workspaces/default
      const state: WorkspaceState = createEmptyState();
      state.agents["planner"] = {
        name: "planner",
        systemPrompt: "Planning agent",
        sessionId: randomUUID(),
      };
      writeStateSync(state, TEST_WORKSPACE_KEY);

      // Manual rm -rf simulation
      const workspaceDir = getWorkspaceDir(TEST_WORKSPACE_KEY);
      if (existsSync(workspaceDir)) {
        rmSync(workspaceDir, { recursive: true, force: true });
      }

      // Verify reset
      assert.ok(!workspaceExists(TEST_WORKSPACE_KEY), "workspace should not exist after rm -rf");
      const freshState = readStateSync(TEST_WORKSPACE_KEY);
      assert.strictEqual(Object.keys(freshState.agents).length, 0, "fresh state should have no agents");
    });
  });

  describe("Example scripts structure verification", () => {
    const ROOT_DIR = resolve(import.meta.dirname, "..");

    test("02-define-planner.ts exists", () => {
      const examplePath = join(ROOT_DIR, "examples/02-define-planner.ts");
      assert.ok(existsSync(examplePath), "02-define-planner.ts should exist");
    });

    test("03-resume-planner.ts exists", () => {
      const examplePath = join(ROOT_DIR, "examples/03-resume-planner.ts");
      assert.ok(existsSync(examplePath), "03-resume-planner.ts should exist");
    });

    test("02-define-planner.ts uses Agent.define", () => {
      const examplePath = join(ROOT_DIR, "examples/02-define-planner.ts");
      const content = readFileSync(examplePath, "utf-8");
      assert.ok(content.includes("Agent.define"), "script should use Agent.define");
    });

    test("02-define-planner.ts defines planner agent", () => {
      const examplePath = join(ROOT_DIR, "examples/02-define-planner.ts");
      const content = readFileSync(examplePath, "utf-8");
      assert.match(content, /Agent\.define\s*\(\s*["']planner["']/, "script should define planner agent");
    });

    test("03-resume-planner.ts uses Agent.resume", () => {
      const examplePath = join(ROOT_DIR, "examples/03-resume-planner.ts");
      const content = readFileSync(examplePath, "utf-8");
      assert.ok(content.includes("Agent.resume"), "script should use Agent.resume");
    });

    test("03-resume-planner.ts resumes planner agent", () => {
      const examplePath = join(ROOT_DIR, "examples/03-resume-planner.ts");
      const content = readFileSync(examplePath, "utf-8");
      assert.match(content, /Agent\.resume\s*\(\s*["']planner["']/, "script should resume planner agent");
    });

    test("both scripts reference same state file location", () => {
      const script1 = readFileSync(join(ROOT_DIR, "examples/02-define-planner.ts"), "utf-8");
      const script2 = readFileSync(join(ROOT_DIR, "examples/03-resume-planner.ts"), "utf-8");

      // Both should reference the default state file location in comments
      assert.ok(
        script1.includes(".architect/workspaces/default/session.json"),
        "script1 should reference state file location"
      );
      assert.ok(
        script2.includes(".architect/workspaces/default/session.json"),
        "script2 should reference state file location"
      );
    });

    test("scripts use same agent name for continuity", () => {
      const script1 = readFileSync(join(ROOT_DIR, "examples/02-define-planner.ts"), "utf-8");
      const script2 = readFileSync(join(ROOT_DIR, "examples/03-resume-planner.ts"), "utf-8");

      // Extract agent names from both scripts
      const name1Match = script1.match(/Agent\.define\s*\(\s*["'](\w+)["']/);
      const name2Match = script2.match(/Agent\.resume\s*\(\s*["'](\w+)["']/);

      assert.ok(name1Match, "should find agent name in define script");
      assert.ok(name2Match, "should find agent name in resume script");
      assert.strictEqual(name1Match![1], name2Match![1], "both scripts should use same agent name");
    });
  });

  describe("Environment variable overrides", () => {
    test("ARCHITECT_WORKSPACE_KEY changes workspace location", () => {
      const customKey = `custom-workspace-${randomUUID()}`;
      process.env["ARCHITECT_WORKSPACE_KEY"] = customKey;

      try {
        const statePath = getStateFilePath();
        assert.ok(statePath.includes(customKey), "path should contain custom key");

        const state: WorkspaceState = createEmptyState();
        writeStateSync(state);
        assert.ok(workspaceExists(), "workspace should exist");
      } finally {
        deleteWorkspace(customKey);
      }
    });

    test("ARCHITECT_SESSION_FILE overrides state file path", () => {
      const tempDir = join(tmpdir(), `architect-test-${randomUUID()}`);
      mkdirSync(tempDir, { recursive: true });
      const customPath = join(tempDir, "custom-session.json");
      process.env["ARCHITECT_SESSION_FILE"] = customPath;

      try {
        const statePath = getStateFilePath();
        assert.strictEqual(statePath, customPath, "path should be custom path");

        const state: WorkspaceState = createEmptyState();
        state.agents["test"] = { name: "test", systemPrompt: "Test" };
        writeStateSync(state);

        assert.ok(existsSync(customPath), "custom file should exist");
        const content = readFileSync(customPath, "utf-8");
        const parsed = JSON.parse(content);
        assert.ok("test" in parsed.agents, "agent should be in custom file");
      } finally {
        rmSync(tempDir, { recursive: true, force: true });
      }
    });
  });

  describe("State file schema validation", () => {
    test("isValidState accepts valid state", () => {
      const state: WorkspaceState = {
        workspaceId: randomUUID(),
        agents: {
          planner: {
            name: "planner",
            systemPrompt: "Planning agent",
            sessionId: randomUUID(),
          },
        },
      };

      assert.ok(isValidState(state), "valid state should pass validation");
    });

    test("isValidState accepts state with agent without sessionId", () => {
      const state: WorkspaceState = {
        workspaceId: randomUUID(),
        agents: {
          planner: {
            name: "planner",
            systemPrompt: "Planning agent",
          },
        },
      };

      assert.ok(isValidState(state), "state without sessionId should pass validation");
    });

    test("isValidState rejects state missing workspaceId", () => {
      const state = {
        agents: {},
      };

      assert.ok(!isValidState(state), "state without workspaceId should fail validation");
    });

    test("isValidState rejects state with invalid agent", () => {
      const state = {
        workspaceId: randomUUID(),
        agents: {
          planner: {
            name: "wrong-name", // Doesn't match key
            systemPrompt: "Planning agent",
          },
        },
      };

      assert.ok(!isValidState(state), "state with invalid agent should fail validation");
    });

    test("createEmptyState creates valid state", () => {
      const state = createEmptyState();
      assert.ok(isValidState(state), "empty state should be valid");
      assert.strictEqual(Object.keys(state.agents).length, 0, "empty state should have no agents");
    });
  });
});
