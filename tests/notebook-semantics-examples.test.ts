import { existsSync, readFileSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const EXAMPLES_DIR = join(ROOT_DIR, "examples");
const DEFINE_PLANNER_PATH = join(EXAMPLES_DIR, "02-define-planner.ts");
const RESUME_PLANNER_PATH = join(EXAMPLES_DIR, "03-resume-planner.ts");
const README_PATH = join(EXAMPLES_DIR, "README.md");

// Read file contents once for all tests
const definePlannerContent = existsSync(DEFINE_PLANNER_PATH)
  ? readFileSync(DEFINE_PLANNER_PATH, "utf-8")
  : "";

const resumePlannerContent = existsSync(RESUME_PLANNER_PATH)
  ? readFileSync(RESUME_PLANNER_PATH, "utf-8")
  : "";

const readmeContent = existsSync(README_PATH)
  ? readFileSync(README_PATH, "utf-8")
  : "";

// =============================================================================
// 02-define-planner.ts Existence tests
// =============================================================================

test("02-define-planner.ts exists in examples directory", () => {
  assert.ok(existsSync(DEFINE_PLANNER_PATH), "02-define-planner.ts should exist");
});

test("02-define-planner.ts is not empty", () => {
  assert.ok(
    definePlannerContent.length > 0,
    "02-define-planner.ts should have content"
  );
});

// =============================================================================
// 02-define-planner.ts SDK import tests
// =============================================================================

test("02-define-planner.ts imports Agent from claude-swarm-code", () => {
  assert.ok(
    definePlannerContent.includes('import { Agent } from "claude-swarm-code"'),
    "02-define-planner.ts should import Agent from claude-swarm-code"
  );
});

// =============================================================================
// 02-define-planner.ts Agent.define() tests
// =============================================================================

test("02-define-planner.ts uses Agent.define()", () => {
  assert.ok(
    definePlannerContent.includes("Agent.define"),
    "02-define-planner.ts should use Agent.define()"
  );
});

test("02-define-planner.ts defines agent named 'planner'", () => {
  assert.ok(
    definePlannerContent.includes('"planner"') ||
      definePlannerContent.includes("'planner'"),
    "02-define-planner.ts should define agent named 'planner'"
  );
});

test("02-define-planner.ts provides a system prompt", () => {
  assert.match(
    definePlannerContent,
    /Agent\.define\(\s*["']planner["'],\s*["']/,
    "02-define-planner.ts should provide a system prompt"
  );
});

// =============================================================================
// 02-define-planner.ts Memory seeding tests
// =============================================================================

test("02-define-planner.ts seeds memory with .run()", () => {
  assert.ok(
    definePlannerContent.includes(".run("),
    "02-define-planner.ts should seed memory using .run()"
  );
});

test("02-define-planner.ts seeds context about the project stack", () => {
  // Should mention React, TypeScript, or pnpm to seed memorable context
  assert.ok(
    definePlannerContent.includes("React") ||
      definePlannerContent.includes("TypeScript") ||
      definePlannerContent.includes("pnpm"),
    "02-define-planner.ts should seed project stack context"
  );
});

test("02-define-planner.ts instructs agent to remember", () => {
  // Should contain instruction to remember/recall the context
  assert.ok(
    definePlannerContent.toLowerCase().includes("remember"),
    "02-define-planner.ts should instruct agent to remember context"
  );
});

// =============================================================================
// 02-define-planner.ts Output tests
// =============================================================================

test("02-define-planner.ts prints output with console.log", () => {
  assert.ok(
    definePlannerContent.includes("console.log"),
    "02-define-planner.ts should print output with console.log"
  );
});

test("02-define-planner.ts hints to run the resume script next", () => {
  assert.ok(
    definePlannerContent.includes("03-resume-planner"),
    "02-define-planner.ts should hint to run resume script next"
  );
});

// =============================================================================
// 02-define-planner.ts Documentation tests
// =============================================================================

test("02-define-planner.ts has a documentation comment", () => {
  assert.ok(
    definePlannerContent.includes("/**"),
    "02-define-planner.ts should have a documentation comment"
  );
});

test("02-define-planner.ts documents usage with npx tsx", () => {
  assert.ok(
    definePlannerContent.includes("npx tsx"),
    "02-define-planner.ts should document npx tsx usage"
  );
});

test("02-define-planner.ts mentions state file location", () => {
  assert.ok(
    definePlannerContent.includes(".architect"),
    "02-define-planner.ts should mention state file location"
  );
});

// =============================================================================
// 03-resume-planner.ts Existence tests
// =============================================================================

test("03-resume-planner.ts exists in examples directory", () => {
  assert.ok(existsSync(RESUME_PLANNER_PATH), "03-resume-planner.ts should exist");
});

test("03-resume-planner.ts is not empty", () => {
  assert.ok(
    resumePlannerContent.length > 0,
    "03-resume-planner.ts should have content"
  );
});

// =============================================================================
// 03-resume-planner.ts SDK import tests
// =============================================================================

test("03-resume-planner.ts imports Agent from claude-swarm-code", () => {
  assert.ok(
    resumePlannerContent.includes('import { Agent } from "claude-swarm-code"'),
    "03-resume-planner.ts should import Agent from claude-swarm-code"
  );
});

// =============================================================================
// 03-resume-planner.ts Agent.resume() tests
// =============================================================================

test("03-resume-planner.ts uses Agent.resume()", () => {
  assert.ok(
    resumePlannerContent.includes("Agent.resume"),
    "03-resume-planner.ts should use Agent.resume()"
  );
});

test("03-resume-planner.ts resumes agent named 'planner'", () => {
  assert.ok(
    resumePlannerContent.includes('Agent.resume("planner")') ||
      resumePlannerContent.includes("Agent.resume('planner')"),
    "03-resume-planner.ts should resume agent named 'planner'"
  );
});

test("03-resume-planner.ts does NOT use Agent.define()", () => {
  assert.ok(
    !resumePlannerContent.includes("Agent.define"),
    "03-resume-planner.ts should NOT use Agent.define() (only resume)"
  );
});

// =============================================================================
// 03-resume-planner.ts Memory recall tests
// =============================================================================

test("03-resume-planner.ts uses .run() to query agent", () => {
  assert.ok(
    resumePlannerContent.includes(".run("),
    "03-resume-planner.ts should use .run() to query agent"
  );
});

test("03-resume-planner.ts asks about the seeded context", () => {
  // Should ask about tech stack or recall from previous conversation
  assert.ok(
    resumePlannerContent.toLowerCase().includes("recall") ||
      resumePlannerContent.toLowerCase().includes("tech stack") ||
      resumePlannerContent.toLowerCase().includes("previous"),
    "03-resume-planner.ts should ask agent to recall seeded context"
  );
});

// =============================================================================
// 03-resume-planner.ts Output tests
// =============================================================================

test("03-resume-planner.ts prints output with console.log", () => {
  assert.ok(
    resumePlannerContent.includes("console.log"),
    "03-resume-planner.ts should print output with console.log"
  );
});

test("03-resume-planner.ts prints recalled context", () => {
  assert.ok(
    resumePlannerContent.includes("recall") ||
      resumePlannerContent.includes("Planner recalled"),
    "03-resume-planner.ts should print recalled context"
  );
});

// =============================================================================
// 03-resume-planner.ts Documentation tests
// =============================================================================

test("03-resume-planner.ts has a documentation comment", () => {
  assert.ok(
    resumePlannerContent.includes("/**"),
    "03-resume-planner.ts should have a documentation comment"
  );
});

test("03-resume-planner.ts documents usage with npx tsx", () => {
  assert.ok(
    resumePlannerContent.includes("npx tsx"),
    "03-resume-planner.ts should document npx tsx usage"
  );
});

test("03-resume-planner.ts references the define script", () => {
  assert.ok(
    resumePlannerContent.includes("02-define-planner"),
    "03-resume-planner.ts should reference the define script"
  );
});

test("03-resume-planner.ts mentions state persistence", () => {
  assert.ok(
    resumePlannerContent.includes(".architect") ||
      resumePlannerContent.includes("session.json") ||
      resumePlannerContent.includes("state persist"),
    "03-resume-planner.ts should mention state persistence"
  );
});

// =============================================================================
// Cross-script consistency tests
// =============================================================================

test("Both scripts use the same agent name 'planner'", () => {
  const defineHasPlanner =
    definePlannerContent.includes('"planner"') ||
    definePlannerContent.includes("'planner'");
  const resumeHasPlanner =
    resumePlannerContent.includes('"planner"') ||
    resumePlannerContent.includes("'planner'");
  assert.ok(
    defineHasPlanner && resumeHasPlanner,
    "Both scripts should use the same agent name 'planner'"
  );
});

test("Define script uses Agent.define, resume script uses Agent.resume", () => {
  assert.ok(
    definePlannerContent.includes("Agent.define") &&
      !definePlannerContent.includes("Agent.resume"),
    "Define script should only use Agent.define"
  );
  assert.ok(
    resumePlannerContent.includes("Agent.resume") &&
      !resumePlannerContent.includes("Agent.define"),
    "Resume script should only use Agent.resume"
  );
});

test("Scripts form a logical sequence (define seeds, resume recalls)", () => {
  // Define should seed/remember, resume should recall
  const defineSeedsMemory =
    definePlannerContent.toLowerCase().includes("remember") ||
    definePlannerContent.toLowerCase().includes("seed");
  const resumeRecalls =
    resumePlannerContent.toLowerCase().includes("recall") ||
    resumePlannerContent.toLowerCase().includes("previous");
  assert.ok(
    defineSeedsMemory && resumeRecalls,
    "Scripts should form a logical seed-then-recall sequence"
  );
});

// =============================================================================
// README.md documentation tests
// =============================================================================

test("README.md documents 02-define-planner.ts", () => {
  assert.ok(
    readmeContent.includes("02-define-planner.ts"),
    "README.md should document 02-define-planner.ts"
  );
});

test("README.md documents 03-resume-planner.ts", () => {
  assert.ok(
    readmeContent.includes("03-resume-planner.ts"),
    "README.md should document 03-resume-planner.ts"
  );
});

test("README.md has run command for 02-define-planner.ts", () => {
  assert.ok(
    readmeContent.includes("npx tsx examples/02-define-planner.ts"),
    "README.md should have run command for 02-define-planner.ts"
  );
});

test("README.md has run command for 03-resume-planner.ts", () => {
  assert.ok(
    readmeContent.includes("npx tsx examples/03-resume-planner.ts"),
    "README.md should have run command for 03-resume-planner.ts"
  );
});

test("README.md explains notebook semantics demonstration", () => {
  assert.ok(
    readmeContent.includes("notebook semantics") ||
      readmeContent.includes("state persistence"),
    "README.md should explain notebook semantics demonstration"
  );
});

test("README.md shows the sequence: define first, then resume", () => {
  // Should indicate the order of execution
  assert.ok(
    readmeContent.includes("Run after") ||
      readmeContent.includes("first") ||
      (readmeContent.includes("1.") && readmeContent.includes("2.")),
    "README.md should show the sequence: define first, then resume"
  );
});

test("README.md mentions reset story in context of these examples", () => {
  assert.ok(
    readmeContent.includes("rm -rf") || readmeContent.includes("reset"),
    "README.md should mention reset story"
  );
});

test("README.md no longer says coming soon for these examples", () => {
  // Check the sections for 02 and 03 don't have "coming soon"
  const lines = readmeContent.split("\n");
  let inExample02Section = false;
  let inExample03Section = false;
  let example02HasComingSoon = false;
  let example03HasComingSoon = false;

  for (const line of lines) {
    if (line.includes("02-define-planner.ts")) {
      inExample02Section = true;
      inExample03Section = false;
    } else if (line.includes("03-resume-planner.ts")) {
      inExample02Section = false;
      inExample03Section = true;
    } else if (line.startsWith("###")) {
      inExample02Section = false;
      inExample03Section = false;
    }

    if (inExample02Section && line.toLowerCase().includes("coming soon")) {
      example02HasComingSoon = true;
    }
    if (inExample03Section && line.toLowerCase().includes("coming soon")) {
      example03HasComingSoon = true;
    }
  }

  assert.ok(
    !example02HasComingSoon,
    "README.md 02-define-planner section should not say 'coming soon'"
  );
  assert.ok(
    !example03HasComingSoon,
    "README.md 03-resume-planner section should not say 'coming soon'"
  );
});
