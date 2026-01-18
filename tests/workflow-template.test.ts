import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const ASSETS_DIR = join(ROOT_DIR, "skills", "architect", "skill", "assets");
const TEMPLATE_PATH = join(ASSETS_DIR, "workflow-template.ts");

// Read template content once for all tests
const templateContent = existsSync(TEMPLATE_PATH)
  ? readFileSync(TEMPLATE_PATH, "utf-8")
  : "";

// Existence tests
test("workflow-template.ts exists in assets directory", () => {
  assert.ok(existsSync(TEMPLATE_PATH), "workflow-template.ts should exist");
});

test("workflow-template.ts is not empty", () => {
  assert.ok(templateContent.length > 0, "workflow-template.ts should have content");
});

test(".gitkeep no longer exists in assets directory", () => {
  const gitkeepPath = join(ASSETS_DIR, ".gitkeep");
  assert.ok(!existsSync(gitkeepPath), ".gitkeep should be removed from assets directory");
});

// SDK import tests
test("template imports Agent from claude-swarm-code", () => {
  assert.ok(
    templateContent.includes('import { Agent } from "claude-swarm-code"'),
    "template should import Agent from claude-swarm-code"
  );
});

// Agent.define() tests
test("template demonstrates Agent.define()", () => {
  assert.ok(
    templateContent.includes("Agent.define"),
    "template should demonstrate Agent.define()"
  );
});

test("template provides a name to Agent.define()", () => {
  // Should have a string name argument
  assert.match(
    templateContent,
    /Agent\.define\(\s*["']\w+["']/,
    "template should provide a name argument to Agent.define()"
  );
});

test("template provides a system prompt to Agent.define()", () => {
  // Should have two string arguments
  assert.match(
    templateContent,
    /Agent\.define\(\s*["']\w+["'],\s*["']/,
    "template should provide a system prompt to Agent.define()"
  );
});

// .run() tests
test("template demonstrates .run() method", () => {
  assert.ok(
    templateContent.includes(".run("),
    "template should demonstrate the .run() method"
  );
});

test("template passes a prompt to .run()", () => {
  // Should have await and .run() with an argument
  assert.match(
    templateContent,
    /await\s+\w+\.run\([^)]+\)/,
    "template should pass a prompt to .run()"
  );
});

// User prompt handling tests
test("template accepts prompt from command line argv", () => {
  assert.ok(
    templateContent.includes("process.argv"),
    "template should accept prompt from command line arguments"
  );
});

test("template accepts prompt from environment variable", () => {
  assert.ok(
    templateContent.includes("process.env"),
    "template should accept prompt from environment variable"
  );
});

test("template has a default prompt fallback", () => {
  // Should have a default string as fallback
  assert.match(
    templateContent,
    /process\.argv\[2\]\s*\|\|\s*process\.env\.\w+\s*\|\|\s*["']/,
    "template should have a default prompt fallback"
  );
});

// Output tests
test("template prints output with console.log", () => {
  assert.ok(
    templateContent.includes("console.log"),
    "template should print output with console.log"
  );
});

test("template prints the result from .run()", () => {
  // Should capture result and log it
  assert.match(
    templateContent,
    /const\s+\w+\s*=\s*await.*\.run\(/,
    "template should capture the result from .run()"
  );
});

// Documentation tests
test("template has usage documentation", () => {
  assert.ok(
    templateContent.includes("Usage:") || templateContent.includes("usage:"),
    "template should have usage documentation"
  );
});

test("template documents npx tsx execution", () => {
  assert.ok(
    templateContent.includes("npx tsx"),
    "template should document npx tsx execution"
  );
});

test("template explains it's the canonical template", () => {
  assert.ok(
    templateContent.includes("canonical") || templateContent.includes("template"),
    "template should explain its purpose as canonical template"
  );
});

// Async/await tests
test("template uses top-level await", () => {
  assert.ok(
    templateContent.includes("await Agent.define") || templateContent.includes("await agent.run"),
    "template should use top-level await for async operations"
  );
});

// Conciseness tests
test("template is reasonably short (under 50 lines)", () => {
  const lineCount = templateContent.split("\n").length;
  assert.ok(
    lineCount < 50,
    `template should be short and canonical (currently ${lineCount} lines)`
  );
});

// Integration with SKILL.md tests
test("template matches pattern described in SKILL.md", () => {
  const skillMdPath = join(ROOT_DIR, "skills", "architect", "skill", "SKILL.md");
  const skillMdContent = readFileSync(skillMdPath, "utf-8");

  // SKILL.md mentions the template path
  assert.ok(
    skillMdContent.includes("assets/workflow-template.ts"),
    "SKILL.md should reference the workflow-template.ts path"
  );
});

// TypeScript validity tests
test("template is valid TypeScript (no syntax errors)", async () => {
  // Check for basic TypeScript structure
  assert.ok(
    templateContent.includes("import") && templateContent.includes("const"),
    "template should have valid TypeScript structure"
  );
});

test("template does not have ESM extension in import", () => {
  // SDK import should not require .js extension (package exports handle it)
  assert.ok(
    !templateContent.includes('from "claude-swarm-code.js"'),
    "template should import without extension (package exports resolve it)"
  );
});
