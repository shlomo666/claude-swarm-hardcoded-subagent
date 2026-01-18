/**
 * Agent Worker Script
 *
 * A standalone script that runs an agent query based on environment variables.
 * Designed to be spawned as a child process for parallel execution.
 *
 * Environment variables:
 *   AGENT_NAME - Name of the agent
 *   AGENT_SYSTEM_PROMPT - System prompt for the agent
 *   AGENT_USER_PROMPT - User prompt to run
 *   AGENT_MODEL - Model to use (default: "haiku")
 */

import { Agent } from "claude-swarm-code";

const name = process.env.AGENT_NAME;
const systemPrompt = process.env.AGENT_SYSTEM_PROMPT;
const userPrompt = process.env.AGENT_USER_PROMPT;
const model = process.env.AGENT_MODEL || "haiku";

if (!name || !systemPrompt || !userPrompt) {
  console.error("Missing required environment variables: AGENT_NAME, AGENT_SYSTEM_PROMPT, AGENT_USER_PROMPT");
  process.exit(1);
}

const agent = await Agent.define(name, systemPrompt, { model });
const result = await agent.run(userPrompt);

// Output result to stdout for parent process to capture
console.log(result);
