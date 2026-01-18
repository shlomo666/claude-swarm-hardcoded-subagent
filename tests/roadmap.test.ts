import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test, describe } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const DOCS_DIR = join(ROOT_DIR, "docs");
const ROADMAP_PATH = join(DOCS_DIR, "ROADMAP.md");

describe("ROADMAP.md existence", () => {
  test("ROADMAP.md exists", () => {
    assert.ok(existsSync(ROADMAP_PATH), "docs/ROADMAP.md should exist");
  });

  test(".gitkeep does not exist (replaced by ROADMAP.md)", () => {
    const gitkeepPath = join(DOCS_DIR, ".gitkeep");
    assert.ok(!existsSync(gitkeepPath), "docs/.gitkeep should not exist now that ROADMAP.md exists");
  });

  test("ROADMAP.md is not empty", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.trim().length > 0, "ROADMAP.md should not be empty");
  });
});

describe("ROADMAP.md do-not-implement warning", () => {
  test("has top note about not implementing in v0", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("Do not implement") && content.includes("v0"),
      "ROADMAP.md should include a note about not implementing in v0"
    );
  });

  test("warning appears near the top of the document", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    const lines = content.split("\n");
    const warningIndex = lines.findIndex(line => line.includes("Do not implement"));
    assert.ok(warningIndex < 10, "Warning should appear in the first 10 lines");
  });
});

describe("ROADMAP.md Redis roadmap content", () => {
  test("mentions Redis-backed channels", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("Redis"), "ROADMAP.md should mention Redis");
  });

  test("mentions Redis Streams for channel history", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("Redis Streams") || content.includes("channel history"),
      "ROADMAP.md should mention Redis Streams or channel history"
    );
  });

  test("mentions dedicated Redis server on non-default port", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("non-default") && content.includes("port"),
      "ROADMAP.md should mention non-default port"
    );
  });

  test("mentions state file for Redis URL", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("ARCHITECT_REDIS_URL") || content.includes("state file"),
      "ROADMAP.md should mention ARCHITECT_REDIS_URL or state file"
    );
  });

  test("mentions channel concept from original design", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("stream:workflow") || content.includes("stream:agent"),
      "ROADMAP.md should reference channel concepts"
    );
  });
});

describe("ROADMAP.md SDK tool expansion content", () => {
  test("mentions tool registry", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("tool registry"), "ROADMAP.md should mention tool registry");
  });

  test("mentions tool IDs and schemas", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("tool IDs") || content.includes("schemas"),
      "ROADMAP.md should mention tool IDs or schemas"
    );
  });

  test("mentions built-in tools", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("built-in tools"), "ROADMAP.md should mention built-in tools");
  });

  test("mentions MCP wiring for external tools", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("MCP"), "ROADMAP.md should mention MCP wiring");
  });

  test("mentions minimal surface area principle", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("minimal surface area") || content.includes("small core"),
      "ROADMAP.md should mention minimal surface area principle"
    );
  });
});

describe("ROADMAP.md v0 boundaries section", () => {
  test("mentions current v0 boundaries for context", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("v0") && (content.includes("boundaries") || content.includes("excludes")),
      "ROADMAP.md should mention v0 boundaries or exclusions"
    );
  });

  test("mentions no Redis dependency in v0", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("No Redis dependency"),
      "ROADMAP.md should note no Redis dependency in v0"
    );
  });

  test("mentions no abstraction layer in v0", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(
      content.includes("abstraction layer") || content.includes("Agent/Channel/Workflow"),
      "ROADMAP.md should note no abstraction layer in v0"
    );
  });

  test("references PLAN.md for v0 specification", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("PLAN.md"), "ROADMAP.md should reference PLAN.md");
  });
});

describe("ROADMAP.md structure", () => {
  test("has proper markdown headings", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("# "), "ROADMAP.md should have a main heading");
    assert.ok(content.includes("## "), "ROADMAP.md should have section headings");
  });

  test("has section separators for readability", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    assert.ok(content.includes("---"), "ROADMAP.md should have section separators");
  });

  test("content is derived from PLAN.md post-v0 roadmap", () => {
    const content = readFileSync(ROADMAP_PATH, "utf-8");
    // Check for key phrases from PLAN.md roadmap section
    assert.ok(
      content.includes("workspace") && content.includes("channels"),
      "ROADMAP.md should include workspace channels from PLAN.md"
    );
  });
});
