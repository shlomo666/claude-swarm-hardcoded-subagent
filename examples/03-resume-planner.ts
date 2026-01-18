/**
 * Resume Planner Example - Script 2 of 2
 *
 * This script demonstrates resuming an agent and recalling seeded memory.
 * Run 02-define-planner.ts first to define the agent and seed its context.
 *
 * Usage:
 *   npx tsx examples/03-resume-planner.ts
 *
 * This verifies that state persists across separate process runs via:
 *   .architect/workspaces/default/session.json
 */

import { Agent } from "claude-swarm-code";

// Resume the planner agent defined in 02-define-planner.ts
// This uses the persisted session ID for context continuity
const planner = await Agent.resume("planner");

// Ask the agent to recall the context we seeded in Script 1
// This demonstrates that notebook semantics work across process runs
const result = await planner.run(
  "What tech stack does this project use? Recall the details from our previous conversation."
);

console.log("Planner recalled context:");
console.log(result);
