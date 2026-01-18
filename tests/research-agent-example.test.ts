/**
 * Tests for 06-research-agent.ts example
 */

import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const EXAMPLES_DIR = join(ROOT_DIR, "examples");
const EXAMPLE_PATH = join(EXAMPLES_DIR, "06-research-agent.ts");
const README_PATH = join(EXAMPLES_DIR, "README.md");

// Read file contents once for all tests
const exampleContent = existsSync(EXAMPLE_PATH)
  ? readFileSync(EXAMPLE_PATH, "utf-8")
  : "";

const readmeContent = existsSync(README_PATH)
  ? readFileSync(README_PATH, "utf-8")
  : "";

// =============================================================================
// Existence tests
// =============================================================================

test("06-research-agent.ts exists in examples directory", () => {
  assert.ok(existsSync(EXAMPLE_PATH), "06-research-agent.ts should exist");
});

test("06-research-agent.ts is not empty", () => {
  assert.ok(exampleContent.length > 0, "06-research-agent.ts should have content");
});

// =============================================================================
// Header and documentation tests
// =============================================================================

test("06-research-agent.ts has a JSDoc comment header", () => {
  assert.ok(
    exampleContent.startsWith("/**"),
    "06-research-agent.ts should have a JSDoc comment header"
  );
});

test("06-research-agent.ts mentions ResearchAgent in header", () => {
  assert.ok(
    exampleContent.includes("ResearchAgent Example"),
    "06-research-agent.ts should mention ResearchAgent in header"
  );
});

test("06-research-agent.ts has correct usage command", () => {
  assert.ok(
    exampleContent.includes("npx tsx examples/06-research-agent.ts"),
    "06-research-agent.ts should have correct usage command"
  );
});

test("06-research-agent.ts documents custom prompt usage", () => {
  const hasCustomPromptDoc =
    exampleContent.includes('"Your research question here"') ||
    exampleContent.includes("process.argv[2]");
  assert.ok(
    hasCustomPromptDoc,
    "06-research-agent.ts should document custom prompt usage"
  );
});

// =============================================================================
// Import tests
// =============================================================================

test("06-research-agent.ts imports ResearchAgent from claude-swarm-code", () => {
  assert.ok(
    exampleContent.includes('import { ResearchAgent } from "claude-swarm-code"'),
    "06-research-agent.ts should import ResearchAgent from claude-swarm-code"
  );
});

test("06-research-agent.ts does not import Agent directly (uses ResearchAgent)", () => {
  // The ResearchAgent handles Agent internally
  const importLine = exampleContent
    .split("\n")
    .find((line) => line.includes("import") && line.includes("claude-swarm-code"));
  assert.ok(
    importLine && !importLine.includes("Agent,"),
    "06-research-agent.ts should use ResearchAgent, not Agent directly"
  );
});

// =============================================================================
// ResearchAgent instantiation tests
// =============================================================================

test("06-research-agent.ts creates a ResearchAgent instance", () => {
  assert.ok(
    exampleContent.includes("new ResearchAgent("),
    "06-research-agent.ts should create a ResearchAgent instance"
  );
});

test("06-research-agent.ts configures maxExplorers option", () => {
  assert.ok(
    exampleContent.includes("maxExplorers"),
    "06-research-agent.ts should configure maxExplorers option"
  );
});

test("06-research-agent.ts configures explorerModel option", () => {
  assert.ok(
    exampleContent.includes("explorerModel"),
    "06-research-agent.ts should configure explorerModel option"
  );
});

test("06-research-agent.ts configures mergerModel option", () => {
  assert.ok(
    exampleContent.includes("mergerModel"),
    "06-research-agent.ts should configure mergerModel option"
  );
});

test("06-research-agent.ts configures depthVsBreadth option", () => {
  assert.ok(
    exampleContent.includes("depthVsBreadth"),
    "06-research-agent.ts should configure depthVsBreadth option"
  );
});

test("06-research-agent.ts uses onExplorerComplete callback", () => {
  assert.ok(
    exampleContent.includes("onExplorerComplete"),
    "06-research-agent.ts should use onExplorerComplete callback for progress tracking"
  );
});

// =============================================================================
// Research execution tests
// =============================================================================

test("06-research-agent.ts calls research() method", () => {
  assert.ok(
    exampleContent.includes(".research("),
    "06-research-agent.ts should call research() method"
  );
});

test("06-research-agent.ts supports command-line question input", () => {
  assert.ok(
    exampleContent.includes("process.argv[2]"),
    "06-research-agent.ts should support command-line question input"
  );
});

test("06-research-agent.ts has a default research question", () => {
  // Should have a fallback default question
  const hasDefault =
    exampleContent.includes("||") && exampleContent.includes("question");
  assert.ok(
    hasDefault,
    "06-research-agent.ts should have a default research question"
  );
});

// =============================================================================
// Output and metrics tests
// =============================================================================

test("06-research-agent.ts displays result.response", () => {
  assert.ok(
    exampleContent.includes("result.response"),
    "06-research-agent.ts should display result.response"
  );
});

test("06-research-agent.ts displays result.explorerResults", () => {
  assert.ok(
    exampleContent.includes("result.explorerResults") ||
      exampleContent.includes("explorerResults"),
    "06-research-agent.ts should display result.explorerResults"
  );
});

test("06-research-agent.ts displays result.explorerCount", () => {
  assert.ok(
    exampleContent.includes("result.explorerCount") ||
      exampleContent.includes("explorerCount"),
    "06-research-agent.ts should display result.explorerCount"
  );
});

test("06-research-agent.ts displays result.totalDuration", () => {
  assert.ok(
    exampleContent.includes("result.totalDuration") ||
      exampleContent.includes("totalDuration"),
    "06-research-agent.ts should display result.totalDuration"
  );
});

test("06-research-agent.ts displays result.timeSaved", () => {
  assert.ok(
    exampleContent.includes("result.timeSaved") ||
      exampleContent.includes("timeSaved"),
    "06-research-agent.ts should display result.timeSaved"
  );
});

test("06-research-agent.ts uses console.log for output", () => {
  assert.ok(
    exampleContent.includes("console.log"),
    "06-research-agent.ts should use console.log for output"
  );
});

// =============================================================================
// Structure tests
// =============================================================================

test("06-research-agent.ts has async main function", () => {
  assert.ok(
    exampleContent.includes("async function main()"),
    "06-research-agent.ts should have async main function"
  );
});

test("06-research-agent.ts calls main() with catch handler", () => {
  assert.ok(
    exampleContent.includes("main().catch"),
    "06-research-agent.ts should call main() with catch handler"
  );
});

test("06-research-agent.ts uses await for async operations", () => {
  assert.ok(
    exampleContent.includes("await researcher.research"),
    "06-research-agent.ts should use await for research operation"
  );
});

// =============================================================================
// README.md documentation tests
// =============================================================================

test("README.md documents 06-research-agent.ts", () => {
  assert.ok(
    readmeContent.includes("06-research-agent.ts"),
    "README.md should document 06-research-agent.ts"
  );
});

test("README.md mentions ResearchAgent", () => {
  assert.ok(
    readmeContent.includes("ResearchAgent"),
    "README.md should mention ResearchAgent"
  );
});

test("README.md has usage command for research agent example", () => {
  assert.ok(
    readmeContent.includes("npx tsx examples/06-research-agent.ts"),
    "README.md should have usage command for 06-research-agent.ts"
  );
});

test("README.md shows ResearchAgent import example", () => {
  assert.ok(
    readmeContent.includes('import { ResearchAgent } from "claude-swarm-code"'),
    "README.md should show ResearchAgent import example"
  );
});

test("README.md shows ResearchAgent instantiation example", () => {
  assert.ok(
    readmeContent.includes("new ResearchAgent("),
    "README.md should show ResearchAgent instantiation example"
  );
});

test("README.md explains maxExplorers option", () => {
  assert.ok(
    readmeContent.includes("maxExplorers"),
    "README.md should explain maxExplorers option"
  );
});

test("README.md explains explorerModel option", () => {
  assert.ok(
    readmeContent.includes("explorerModel"),
    "README.md should explain explorerModel option"
  );
});

test("README.md explains mergerModel option", () => {
  assert.ok(
    readmeContent.includes("mergerModel"),
    "README.md should explain mergerModel option"
  );
});

test("README.md explains depthVsBreadth option", () => {
  assert.ok(
    readmeContent.includes("depthVsBreadth"),
    "README.md should explain depthVsBreadth option"
  );
});

test("README.md shows .research() method usage", () => {
  assert.ok(
    readmeContent.includes(".research("),
    "README.md should show .research() method usage"
  );
});

test("README.md shows result properties", () => {
  const hasResultProps =
    readmeContent.includes("result.response") &&
    readmeContent.includes("result.explorerCount") &&
    readmeContent.includes("result.timeSaved");
  assert.ok(
    hasResultProps,
    "README.md should show result properties (response, explorerCount, timeSaved)"
  );
});

test("README.md explains automatic complexity analysis", () => {
  const explainsComplexity =
    readmeContent.includes("complexity") ||
    readmeContent.includes("how many explorers to spawn");
  assert.ok(
    explainsComplexity,
    "README.md should explain automatic complexity analysis"
  );
});

test("README.md explains explorer/merger pattern", () => {
  const explainsMerger =
    readmeContent.includes("merger") || readmeContent.includes("synthesize");
  assert.ok(
    explainsMerger,
    "README.md should explain the explorer/merger pattern"
  );
});
