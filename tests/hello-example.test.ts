import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const EXAMPLES_DIR = join(ROOT_DIR, "examples");
const HELLO_PATH = join(EXAMPLES_DIR, "01-hello.ts");
const README_PATH = join(EXAMPLES_DIR, "README.md");

// Read file contents once for all tests
const helloContent = existsSync(HELLO_PATH)
  ? readFileSync(HELLO_PATH, "utf-8")
  : "";

const readmeContent = existsSync(README_PATH)
  ? readFileSync(README_PATH, "utf-8")
  : "";

// =============================================================================
// 01-hello.ts Existence tests
// =============================================================================

test("01-hello.ts exists in examples directory", () => {
  assert.ok(existsSync(HELLO_PATH), "01-hello.ts should exist");
});

test("01-hello.ts is not empty", () => {
  assert.ok(helloContent.length > 0, "01-hello.ts should have content");
});

// =============================================================================
// SDK import tests
// =============================================================================

test("01-hello.ts imports Agent from @shlomo/architect", () => {
  assert.ok(
    helloContent.includes('import { Agent } from "@shlomo/architect"'),
    "01-hello.ts should import Agent from @shlomo/architect"
  );
});

test("01-hello.ts does not have ESM extension in import", () => {
  assert.ok(
    !helloContent.includes('from "@shlomo/architect.js"'),
    "01-hello.ts should import without extension"
  );
});

// =============================================================================
// Agent.define() tests
// =============================================================================

test("01-hello.ts demonstrates Agent.define()", () => {
  assert.ok(
    helloContent.includes("Agent.define"),
    "01-hello.ts should demonstrate Agent.define()"
  );
});

test("01-hello.ts provides a name to Agent.define()", () => {
  assert.match(
    helloContent,
    /Agent\.define\(\s*["']\w+(-\w+)*["']/,
    "01-hello.ts should provide a name argument to Agent.define()"
  );
});

test("01-hello.ts provides a system prompt to Agent.define()", () => {
  assert.match(
    helloContent,
    /Agent\.define\(\s*["']\w+(-\w+)*["'],\s*["']/,
    "01-hello.ts should provide a system prompt to Agent.define()"
  );
});

test("01-hello.ts has a simple system prompt", () => {
  // Should have a system prompt that mentions being helpful/friendly/assistant
  assert.ok(
    helloContent.includes("friendly") ||
      helloContent.includes("helpful") ||
      helloContent.includes("assistant"),
    "01-hello.ts should have a simple, friendly system prompt"
  );
});

// =============================================================================
// .run() tests
// =============================================================================

test("01-hello.ts demonstrates .run() method", () => {
  assert.ok(
    helloContent.includes(".run("),
    "01-hello.ts should demonstrate the .run() method"
  );
});

test("01-hello.ts passes a prompt to .run()", () => {
  assert.match(
    helloContent,
    /await\s+\w+\.run\([^)]+\)/,
    "01-hello.ts should pass a prompt to .run()"
  );
});

test("01-hello.ts captures the result from .run()", () => {
  assert.match(
    helloContent,
    /const\s+\w+\s*=\s*await.*\.run\(/,
    "01-hello.ts should capture the result from .run()"
  );
});

// =============================================================================
// User prompt handling tests
// =============================================================================

test("01-hello.ts accepts prompt from command line argv", () => {
  assert.ok(
    helloContent.includes("process.argv"),
    "01-hello.ts should accept prompt from command line arguments"
  );
});

test("01-hello.ts has a default prompt fallback", () => {
  assert.match(
    helloContent,
    /process\.argv\[2\]\s*\|\|\s*["']/,
    "01-hello.ts should have a default prompt fallback"
  );
});

// =============================================================================
// Output tests
// =============================================================================

test("01-hello.ts prints output with console.log", () => {
  assert.ok(
    helloContent.includes("console.log"),
    "01-hello.ts should print output with console.log"
  );
});

test("01-hello.ts prints the response from the agent", () => {
  // Should print the result/response variable
  assert.match(
    helloContent,
    /console\.log\(\s*\w+\s*\)/,
    "01-hello.ts should print the response variable"
  );
});

// =============================================================================
// Documentation tests
// =============================================================================

test("01-hello.ts has a documentation comment", () => {
  assert.ok(
    helloContent.includes("/**") || helloContent.includes("/*"),
    "01-hello.ts should have a documentation comment"
  );
});

test("01-hello.ts documents npx tsx execution", () => {
  assert.ok(
    helloContent.includes("npx tsx"),
    "01-hello.ts should document npx tsx execution in comments"
  );
});

test("01-hello.ts mentions usage in comments", () => {
  assert.ok(
    helloContent.includes("Usage") || helloContent.includes("usage"),
    "01-hello.ts should mention usage in comments"
  );
});

// =============================================================================
// Async/await tests
// =============================================================================

test("01-hello.ts uses top-level await for Agent.define()", () => {
  assert.ok(
    helloContent.includes("await Agent.define"),
    "01-hello.ts should use await with Agent.define()"
  );
});

test("01-hello.ts uses await for .run()", () => {
  assert.match(
    helloContent,
    /await\s+\w+\.run/,
    "01-hello.ts should use await with .run()"
  );
});

// =============================================================================
// Simplicity tests
// =============================================================================

test("01-hello.ts is a simple example (under 40 lines)", () => {
  const lineCount = helloContent.split("\n").length;
  assert.ok(
    lineCount < 40,
    `01-hello.ts should be simple (currently ${lineCount} lines)`
  );
});

test("01-hello.ts does not use advanced features", () => {
  // Should not use Agent.resume(), runParallel(), or workspaceKey
  assert.ok(
    !helloContent.includes("Agent.resume"),
    "01-hello.ts should not use Agent.resume() (that's for other examples)"
  );
  assert.ok(
    !helloContent.includes("runParallel"),
    "01-hello.ts should not use runParallel() (keep it simple)"
  );
  assert.ok(
    !helloContent.includes("workspaceKey"),
    "01-hello.ts should not specify workspaceKey (use default)"
  );
});

// =============================================================================
// README.md tests
// =============================================================================

test("README.md exists in examples directory", () => {
  assert.ok(existsSync(README_PATH), "README.md should exist");
});

test("README.md documents 01-hello.ts", () => {
  assert.ok(
    readmeContent.includes("01-hello.ts"),
    "README.md should document 01-hello.ts"
  );
});

test("README.md has canonical run command for 01-hello.ts", () => {
  assert.ok(
    readmeContent.includes("npx tsx examples/01-hello.ts"),
    "README.md should have canonical run command"
  );
});

test("README.md shows running with custom prompt", () => {
  assert.ok(
    readmeContent.includes('npx tsx examples/01-hello.ts "'),
    "README.md should show running with custom prompt"
  );
});

test("README.md shows running with default prompt", () => {
  // Should mention running without arguments
  assert.ok(
    readmeContent.includes("default prompt") ||
      readmeContent.includes("Run with default"),
    "README.md should mention running with default prompt"
  );
});

test("README.md mentions pnpm install prerequisite", () => {
  assert.ok(
    readmeContent.includes("pnpm install"),
    "README.md should mention pnpm install"
  );
});

test("README.md mentions API credentials prerequisite", () => {
  assert.ok(
    readmeContent.includes("ANTHROPIC_API_KEY") ||
      readmeContent.includes("API credentials") ||
      readmeContent.includes("Claude API"),
    "README.md should mention API credentials prerequisite"
  );
});

test("README.md mentions state persistence location", () => {
  assert.ok(
    readmeContent.includes(".architect"),
    "README.md should mention state persistence location"
  );
});

test("README.md mentions reset story", () => {
  assert.ok(
    readmeContent.includes("reset") || readmeContent.includes("delete"),
    "README.md should mention how to reset state"
  );
});
