/**
 * Hello World Example
 *
 * This is the simplest possible example demonstrating the Architect SDK.
 * It defines an agent with a simple system prompt and runs a single query.
 *
 * Usage:
 *   npx tsx examples/01-hello.ts "Your message here"
 *   npx tsx examples/01-hello.ts  # Uses default prompt
 */

import { Agent } from "@shlomo/architect";

// Get prompt from command line args or use default
const prompt = process.argv[2] || "Hello! Please introduce yourself briefly.";

// Define a simple assistant agent
const assistant = await Agent.define(
  "hello-assistant",
  "You are a friendly assistant. Keep your responses brief and helpful."
);

// Run the agent with the prompt and print the response
const response = await assistant.run(prompt);
console.log(response);
