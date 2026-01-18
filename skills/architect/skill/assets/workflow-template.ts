/**
 * Architect Dynamic Swarm - Workflow Template
 *
 * This is the canonical template for creating workflow scripts.
 * Copy this file and customize for your specific use case.
 *
 * Usage:
 *   npx tsx workflow-template.ts "Your prompt here"
 *   npx tsx workflow-template.ts  # Uses default prompt
 *   PROMPT="Your prompt" npx tsx workflow-template.ts
 */

import { Agent } from "claude-swarm-code";

// Get prompt from command line args or environment variable
const prompt = process.argv[2] || process.env.PROMPT || "Hello! What can you help me with today?";

// Define an agent with a system prompt
const assistant = await Agent.define(
  "assistant",
  "You are a helpful assistant. Be concise and clear in your responses."
);

// Run the agent with the user's prompt
const result = await assistant.run(prompt);

// Print the response
console.log(result);
