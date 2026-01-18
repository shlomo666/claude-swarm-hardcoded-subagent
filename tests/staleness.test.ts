/**
 * Tests for session staleness utilities (PRD Section 4.4).
 *
 * Covers:
 * - DEFAULT_STALENESS_THRESHOLD_MS constant
 * - formatDuration utility
 * - checkSessionStaleness function
 * - checkAllSessionStaleness function
 * - touchAgentTimestamp functions
 * - AgentState timestamp fields
 * - SKILL.md documentation
 */

import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

describe("Session Staleness Utilities (PRD Section 4.4)", () => {
  // Use ARCHITECT_SESSION_FILE override to avoid directory changes
  const originalCwd = process.cwd();
  const testDir = join(originalCwd, ".architect-staleness-test");
  const testWorkspaceDir = join(testDir, "workspaces", "test-staleness");
  const testStateFile = join(testWorkspaceDir, "session.json");

  beforeEach(() => {
    // Clean up test directory
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
    mkdirSync(testWorkspaceDir, { recursive: true });
    // Use session file override instead of changing directory
    process.env["ARCHITECT_SESSION_FILE"] = testStateFile;
  });

  afterEach(() => {
    // Clean up
    delete process.env["ARCHITECT_SESSION_FILE"];
    delete process.env["ARCHITECT_WORKSPACE_KEY"];
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
  });

  describe("Module exports", () => {
    it("exports DEFAULT_STALENESS_THRESHOLD_MS constant", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.ok(sdk.DEFAULT_STALENESS_THRESHOLD_MS !== undefined);
      assert.strictEqual(typeof sdk.DEFAULT_STALENESS_THRESHOLD_MS, "number");
    });

    it("DEFAULT_STALENESS_THRESHOLD_MS is 24 hours in milliseconds", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.strictEqual(sdk.DEFAULT_STALENESS_THRESHOLD_MS, 24 * 60 * 60 * 1000);
    });

    it("exports formatDuration function", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.ok(sdk.formatDuration !== undefined);
      assert.strictEqual(typeof sdk.formatDuration, "function");
    });

    it("exports checkSessionStaleness function", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.ok(sdk.checkSessionStaleness !== undefined);
      assert.strictEqual(typeof sdk.checkSessionStaleness, "function");
    });

    it("exports checkAllSessionStaleness function", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.ok(sdk.checkAllSessionStaleness !== undefined);
      assert.strictEqual(typeof sdk.checkAllSessionStaleness, "function");
    });

    it("exports touchAgentTimestamp function", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.ok(sdk.touchAgentTimestamp !== undefined);
      assert.strictEqual(typeof sdk.touchAgentTimestamp, "function");
    });

    it("exports touchAgentTimestampSync function", async () => {
      const sdk = await import("../sdk/src/state.js");
      assert.ok(sdk.touchAgentTimestampSync !== undefined);
      assert.strictEqual(typeof sdk.touchAgentTimestampSync, "function");
    });

    it("exports StalenessCheckOptions type", async () => {
      // Type exports are compile-time only, verify by importing
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("type StalenessCheckOptions"));
    });

    it("exports StalenessCheckResult type", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("type StalenessCheckResult"));
    });
  });

  describe("formatDuration function", () => {
    it("returns 'just now' for durations under 1 minute", async () => {
      const { formatDuration } = await import("../sdk/src/state.js");
      assert.strictEqual(formatDuration(0), "just now");
      assert.strictEqual(formatDuration(30 * 1000), "just now");
      assert.strictEqual(formatDuration(59 * 1000), "just now");
    });

    it("formats minutes correctly", async () => {
      const { formatDuration } = await import("../sdk/src/state.js");
      assert.strictEqual(formatDuration(60 * 1000), "1 minute ago");
      assert.strictEqual(formatDuration(2 * 60 * 1000), "2 minutes ago");
      assert.strictEqual(formatDuration(59 * 60 * 1000), "59 minutes ago");
    });

    it("formats hours correctly", async () => {
      const { formatDuration } = await import("../sdk/src/state.js");
      assert.strictEqual(formatDuration(60 * 60 * 1000), "1 hour ago");
      assert.strictEqual(formatDuration(2 * 60 * 60 * 1000), "2 hours ago");
      assert.strictEqual(formatDuration(23 * 60 * 60 * 1000), "23 hours ago");
    });

    it("formats days correctly", async () => {
      const { formatDuration } = await import("../sdk/src/state.js");
      assert.strictEqual(formatDuration(24 * 60 * 60 * 1000), "1 day ago");
      assert.strictEqual(formatDuration(2 * 24 * 60 * 60 * 1000), "2 days ago");
      assert.strictEqual(formatDuration(7 * 24 * 60 * 60 * 1000), "7 days ago");
    });

    it("uses singular form for 1 unit", async () => {
      const { formatDuration } = await import("../sdk/src/state.js");
      assert.strictEqual(formatDuration(1 * 60 * 1000), "1 minute ago");
      assert.strictEqual(formatDuration(1 * 60 * 60 * 1000), "1 hour ago");
      assert.strictEqual(formatDuration(1 * 24 * 60 * 60 * 1000), "1 day ago");
    });
  });

  describe("AgentState timestamp fields", () => {
    it("AgentState interface includes lastUsedAt field", async () => {
      const stateContent = readFileSync(join(process.cwd(), "sdk/src/state.ts"), "utf-8");
      assert.ok(stateContent.includes("lastUsedAt?: string"));
    });

    it("AgentState interface includes createdAt field", async () => {
      const stateContent = readFileSync(join(process.cwd(), "sdk/src/state.ts"), "utf-8");
      assert.ok(stateContent.includes("createdAt?: string"));
    });

    it("isValidState accepts lastUsedAt as optional string", async () => {
      const { isValidState } = await import("../sdk/src/state.js");

      const stateWithTimestamp = {
        workspaceId: "test-id",
        agents: {
          "test-agent": {
            name: "test-agent",
            systemPrompt: "Test prompt",
            lastUsedAt: "2025-01-01T00:00:00.000Z",
          },
        },
      };
      assert.strictEqual(isValidState(stateWithTimestamp), true);
    });

    it("isValidState accepts createdAt as optional string", async () => {
      const { isValidState } = await import("../sdk/src/state.js");

      const stateWithTimestamp = {
        workspaceId: "test-id",
        agents: {
          "test-agent": {
            name: "test-agent",
            systemPrompt: "Test prompt",
            createdAt: "2025-01-01T00:00:00.000Z",
          },
        },
      };
      assert.strictEqual(isValidState(stateWithTimestamp), true);
    });

    it("isValidState rejects non-string lastUsedAt", async () => {
      const { isValidState } = await import("../sdk/src/state.js");

      const stateWithInvalidTimestamp = {
        workspaceId: "test-id",
        agents: {
          "test-agent": {
            name: "test-agent",
            systemPrompt: "Test prompt",
            lastUsedAt: 12345,
          },
        },
      };
      assert.strictEqual(isValidState(stateWithInvalidTimestamp), false);
    });

    it("isValidState rejects non-string createdAt", async () => {
      const { isValidState } = await import("../sdk/src/state.js");

      const stateWithInvalidTimestamp = {
        workspaceId: "test-id",
        agents: {
          "test-agent": {
            name: "test-agent",
            systemPrompt: "Test prompt",
            createdAt: 12345,
          },
        },
      };
      assert.strictEqual(isValidState(stateWithInvalidTimestamp), false);
    });
  });

  describe("checkSessionStaleness function", () => {
    it("returns result with name field", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      // Create test state (uses ARCHITECT_SESSION_FILE from beforeEach)
      const state = createEmptyState();
      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        sessionId: "test-session",
        lastUsedAt: new Date().toISOString(),
      };
      writeStateSync(state);

      const result = checkSessionStaleness("test-agent");
      assert.strictEqual(result.name, "test-agent");
    });

    it("returns isStale: false for non-existent agent", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      writeStateSync(state);

      const result = checkSessionStaleness("nonexistent");
      assert.strictEqual(result.isStale, false);
      assert.strictEqual(result.ageMs, null);
      assert.strictEqual(result.warning, null);
    });

    it("returns isStale: false for agent without lastUsedAt", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        sessionId: "test-session",
        // No lastUsedAt
      };
      writeStateSync(state);

      const result = checkSessionStaleness("test-agent");
      assert.strictEqual(result.isStale, false);
      assert.strictEqual(result.ageMs, null);
      assert.ok(result.warning !== null && result.warning.includes("no timestamp"));
    });

    it("returns isStale: false for recently used session", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        sessionId: "test-session",
        lastUsedAt: new Date().toISOString(), // Just now
      };
      writeStateSync(state);

      const result = checkSessionStaleness("test-agent");
      assert.strictEqual(result.isStale, false);
      assert.ok(result.ageMs !== null && result.ageMs < 1000); // Less than 1 second
      assert.strictEqual(result.warning, null);
    });

    it("returns isStale: true for old session (>24 hours)", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 2); // 2 days ago

      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        sessionId: "test-session",
        lastUsedAt: oldDate.toISOString(),
      };
      writeStateSync(state);

      const result = checkSessionStaleness("test-agent");
      assert.strictEqual(result.isStale, true);
      assert.ok(result.ageMs !== null && result.ageMs > 24 * 60 * 60 * 1000);
      assert.ok(result.warning !== null && result.warning.includes("reduced recall"));
    });

    it("respects custom threshold", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      const recentDate = new Date();
      recentDate.setHours(recentDate.getHours() - 2); // 2 hours ago

      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        sessionId: "test-session",
        lastUsedAt: recentDate.toISOString(),
      };
      writeStateSync(state);

      // With default threshold (24 hours), should not be stale
      const result1 = checkSessionStaleness("test-agent");
      assert.strictEqual(result1.isStale, false);

      // With 1 hour threshold, should be stale
      const result2 = checkSessionStaleness("test-agent", undefined, {
        thresholdMs: 1 * 60 * 60 * 1000, // 1 hour
      });
      assert.strictEqual(result2.isStale, true);
    });

    it("includes human-readable age", async () => {
      const { checkSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      const oldDate = new Date();
      oldDate.setHours(oldDate.getHours() - 5); // 5 hours ago

      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        sessionId: "test-session",
        lastUsedAt: oldDate.toISOString(),
      };
      writeStateSync(state);

      const result = checkSessionStaleness("test-agent");
      assert.strictEqual(result.ageHuman, "5 hours ago");
    });
  });

  describe("checkAllSessionStaleness function", () => {
    it("returns empty array for empty workspace", async () => {
      const { checkAllSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      writeStateSync(state);

      const results = checkAllSessionStaleness();
      assert.deepStrictEqual(results, []);
    });

    it("returns results for all agents", async () => {
      const { checkAllSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      state.agents["agent-1"] = {
        name: "agent-1",
        systemPrompt: "Test 1",
        lastUsedAt: new Date().toISOString(),
      };
      state.agents["agent-2"] = {
        name: "agent-2",
        systemPrompt: "Test 2",
        lastUsedAt: new Date().toISOString(),
      };
      writeStateSync(state);

      const results = checkAllSessionStaleness();
      assert.strictEqual(results.length, 2);
      assert.deepStrictEqual(results.map((r) => r.name).sort(), ["agent-1", "agent-2"]);
    });

    it("identifies stale agents correctly", async () => {
      const { checkAllSessionStaleness, writeStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 3);

      state.agents["fresh-agent"] = {
        name: "fresh-agent",
        systemPrompt: "Test",
        lastUsedAt: new Date().toISOString(),
      };
      state.agents["stale-agent"] = {
        name: "stale-agent",
        systemPrompt: "Test",
        lastUsedAt: oldDate.toISOString(),
      };
      writeStateSync(state);

      const results = checkAllSessionStaleness();
      const staleAgents = results.filter((r) => r.isStale);
      assert.strictEqual(staleAgents.length, 1);
      assert.strictEqual(staleAgents[0].name, "stale-agent");
    });
  });

  describe("touchAgentTimestamp functions", () => {
    it("touchAgentTimestampSync updates lastUsedAt", async () => {
      const { touchAgentTimestampSync, writeStateSync, readStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 1);

      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        lastUsedAt: oldDate.toISOString(),
      };
      writeStateSync(state);

      const beforeTouch = readStateSync().agents["test-agent"].lastUsedAt;
      touchAgentTimestampSync("test-agent");
      const afterTouch = readStateSync().agents["test-agent"].lastUsedAt;

      assert.notStrictEqual(afterTouch, beforeTouch);
      assert.ok(new Date(afterTouch!).getTime() > new Date(beforeTouch!).getTime());
    });

    it("touchAgentTimestamp updates lastUsedAt (async)", async () => {
      const { touchAgentTimestamp, writeStateSync, readState, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 1);

      state.agents["test-agent"] = {
        name: "test-agent",
        systemPrompt: "Test",
        lastUsedAt: oldDate.toISOString(),
      };
      writeStateSync(state);

      const beforeState = await readState();
      const beforeTouch = beforeState.agents["test-agent"].lastUsedAt;

      await touchAgentTimestamp("test-agent");

      const afterState = await readState();
      const afterTouch = afterState.agents["test-agent"].lastUsedAt;

      assert.notStrictEqual(afterTouch, beforeTouch);
      assert.ok(new Date(afterTouch!).getTime() > new Date(beforeTouch!).getTime());
    });

    it("touchAgentTimestampSync is no-op for non-existent agent", async () => {
      const { touchAgentTimestampSync, writeStateSync, readStateSync, createEmptyState } = await import("../sdk/src/state.js");

      const state = createEmptyState();
      writeStateSync(state);

      // Should not throw
      touchAgentTimestampSync("nonexistent");

      const afterState = readStateSync();
      assert.strictEqual(afterState.agents["nonexistent"], undefined);
    });
  });

  describe("Agent class timestamp integration", () => {
    it("Agent.define sets createdAt for new agents", async () => {
      const agentContent = readFileSync(join(process.cwd(), "sdk/src/agent.ts"), "utf-8");
      assert.ok(agentContent.includes("createdAt: existingAgent?.createdAt ?? now"));
    });

    it("Agent.define preserves createdAt for existing agents", async () => {
      const agentContent = readFileSync(join(process.cwd(), "sdk/src/agent.ts"), "utf-8");
      assert.ok(agentContent.includes("existingAgent?.createdAt"));
    });

    it("persistSessionId updates lastUsedAt timestamp", async () => {
      const agentContent = readFileSync(join(process.cwd(), "sdk/src/agent.ts"), "utf-8");
      assert.ok(agentContent.includes("agentState.lastUsedAt = new Date().toISOString()"));
    });
  });

  describe("SDK index exports staleness utilities", () => {
    it("exports DEFAULT_STALENESS_THRESHOLD_MS", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("DEFAULT_STALENESS_THRESHOLD_MS"));
    });

    it("exports formatDuration", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("formatDuration"));
    });

    it("exports checkSessionStaleness", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("checkSessionStaleness"));
    });

    it("exports checkAllSessionStaleness", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("checkAllSessionStaleness"));
    });

    it("exports touchAgentTimestamp", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("touchAgentTimestamp"));
    });

    it("exports touchAgentTimestampSync", async () => {
      const indexContent = readFileSync(join(process.cwd(), "sdk/src/index.ts"), "utf-8");
      assert.ok(indexContent.includes("touchAgentTimestampSync"));
    });
  });

  describe("SKILL.md documentation", () => {
    it("documents session staleness feature", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("Session Staleness"));
    });

    it("documents checkSessionStaleness function", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("checkSessionStaleness"));
    });

    it("documents checkAllSessionStaleness function", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("checkAllSessionStaleness"));
    });

    it("documents 24-hour default threshold", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("24 hour"));
    });

    it("documents StalenessCheckResult fields", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("isStale"));
      assert.ok(skillMd.includes("ageMs"));
      assert.ok(skillMd.includes("ageHuman"));
      assert.ok(skillMd.includes("lastUsedAt"));
    });

    it("documents custom threshold option", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("thresholdMs"));
    });

    it("documents troubleshooting for stale sessions", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("Session appears stale"));
    });

    it("documents touchAgentTimestampSync in troubleshooting", () => {
      const skillMd = readFileSync(join(process.cwd(), "skills/architect/skill/SKILL.md"), "utf-8");
      assert.ok(skillMd.includes("touchAgentTimestampSync"));
    });
  });
});
