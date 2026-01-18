/**
 * Define Planner Example - Script 1 of 2
 *
 * This script demonstrates defining an agent and seeding its memory with context.
 * Run this first, then run 03-resume-planner.ts to verify state persistence.
 *
 * Usage:
 *   npx tsx examples/02-define-planner.ts
 *
 * The agent's state is persisted to:
 *   .architect/workspaces/default/session.json
 */

import { Agent } from "claude-swarm-code";

// Define a planner agent with a focused system prompt
const planner = await Agent.define(
  "planner",
  "You break down tasks into small, ordered steps. Keep your responses concise."
);

// Seed the agent's memory with project context
// This information will be recallable in subsequent sessions
const result = await planner.run(
  "Remember this important context: The project uses React with TypeScript and pnpm for package management. The main entry point is src/index.tsx."
);

console.log("Planner seeded with context:");
console.log(result);
console.log("\n---");
console.log("Now run: npx tsx examples/03-resume-planner.ts");
