/**
 * Agent Worker Script
 *
 * A standalone script that runs an agent query based on environment variables.
 * This script is bundled with the SDK and spawned as a child process
 * for parallel execution.
 *
 * Environment variables:
 *   AGENT_NAME - Name of the agent (required)
 *   AGENT_SYSTEM_PROMPT - System prompt for the agent (required for define, optional for resume)
 *   AGENT_USER_PROMPT - User prompt to run (required)
 *   AGENT_MODEL - Model to use (default: "haiku")
 *   AGENT_RESUME - If "true", resume existing agent instead of defining new
 */

import { Agent } from "./agent.js";

async function main(): Promise<void> {
  const name = process.env["AGENT_NAME"];
  const systemPrompt = process.env["AGENT_SYSTEM_PROMPT"];
  const userPrompt = process.env["AGENT_USER_PROMPT"];
  const model = process.env["AGENT_MODEL"] || "haiku";
  const shouldResume = process.env["AGENT_RESUME"] === "true";

  if (!name) {
    console.error("Missing required environment variable: AGENT_NAME");
    process.exit(1);
  }

  if (!userPrompt) {
    console.error("Missing required environment variable: AGENT_USER_PROMPT");
    process.exit(1);
  }

  if (!shouldResume && !systemPrompt) {
    console.error("Missing required environment variable: AGENT_SYSTEM_PROMPT (required when not resuming)");
    process.exit(1);
  }

  let agent: Agent;

  if (shouldResume) {
    // Resume existing agent
    agent = await Agent.resume(name);
  } else {
    // Define new agent
    agent = await Agent.define(name, systemPrompt!, { model });
  }

  const result = await agent.run(userPrompt);

  // Output result to stdout for parent process to capture
  console.log(result);
}

main().catch((err) => {
  console.error(err.message || String(err));
  process.exit(1);
});
