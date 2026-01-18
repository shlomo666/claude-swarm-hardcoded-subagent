/**
 * Sequential Swarm Analysis
 *
 * Demonstrates a multi-agent pattern running SEQUENTIALLY:
 * - Multiple "explorer" agents analyze different parts of the system one at a time
 * - A "merger" agent combines their findings into a cohesive explanation
 *
 * Compare with 05-parallel-swarm.ts for a parallel version.
 *
 * Usage:
 *   npx tsx examples/04-sequential-swarm.ts
 */

import { Agent } from "claude-swarm-code";
import { readFile } from "fs/promises";

async function readSourceFile(path: string): Promise<string> {
  try {
    return await readFile(path, "utf-8");
  } catch {
    return `[File not found: ${path}]`;
  }
}

async function main() {
  console.log("🐝 Starting SEQUENTIAL Swarm Analysis...\n");

  // Gather source code
  const [agentCode, stateCode, example01, example02, example03] = await Promise.all([
    readSourceFile("sdk/src/agent.ts"),
    readSourceFile("sdk/src/state.ts"),
    readSourceFile("examples/01-hello.ts"),
    readSourceFile("examples/02-define-planner.ts"),
    readSourceFile("examples/03-resume-planner.ts"),
  ]);

  const startTime = Date.now();

  // Explorer 1: Core API
  console.log("🔍 Explorer 1: Analyzing Core API (agent.ts)...");
  const explorer1 = await Agent.define(
    "explorer-core-api",
    "You are a code analyst. Explain the core API surface concisely (max 100 words). Focus on: classes, methods, design decisions.",
    { model: "haiku" }
  );
  const coreApiAnalysis = await explorer1.run(`Analyze:\n\n${agentCode}`);
  console.log("   ✓ Done\n");

  // Explorer 2: State Management
  console.log("🔍 Explorer 2: Analyzing State Management (state.ts)...");
  const explorer2 = await Agent.define(
    "explorer-state",
    "You are a code analyst. Explain state management concisely (max 100 words). Focus on: persistence, file structure, atomic writes.",
    { model: "haiku" }
  );
  const stateAnalysis = await explorer2.run(`Analyze:\n\n${stateCode}`);
  console.log("   ✓ Done\n");

  // Explorer 3: Examples
  console.log("🔍 Explorer 3: Analyzing Example Patterns...");
  const explorer3 = await Agent.define(
    "explorer-examples",
    "You are a code analyst. Explain usage patterns concisely (max 100 words). Focus on: progression, notebook semantics, memory persistence.",
    { model: "haiku" }
  );
  const examplesAnalysis = await explorer3.run(`Analyze these examples:\n\n${example01}\n\n${example02}\n\n${example03}`);
  console.log("   ✓ Done\n");

  const explorerTime = Date.now() - startTime;

  // Print explorer results
  console.log("━".repeat(60));
  console.log("📊 EXPLORER 1 - Core API:");
  console.log("━".repeat(60));
  console.log(coreApiAnalysis);
  console.log();

  console.log("━".repeat(60));
  console.log("📊 EXPLORER 2 - State Management:");
  console.log("━".repeat(60));
  console.log(stateAnalysis);
  console.log();

  console.log("━".repeat(60));
  console.log("📊 EXPLORER 3 - Examples:");
  console.log("━".repeat(60));
  console.log(examplesAnalysis);
  console.log();

  // Merger agent
  console.log("🔀 Merger: Synthesizing findings...\n");
  const mergerStart = Date.now();

  const merger = await Agent.define(
    "merger",
    "You are a technical writer. Synthesize analysis reports into a clear, unified explanation. Use sections: What It Does, Core Concepts, How It Works, Key Patterns."
  );

  const finalAnalysis = await merger.run(`
Synthesize these reports about the Architect SDK:

## Core API
${coreApiAnalysis}

## State Management
${stateAnalysis}

## Usage Patterns
${examplesAnalysis}
`);

  const mergerTime = Date.now() - mergerStart;

  console.log("━".repeat(60));
  console.log("🎯 MERGED ANALYSIS:");
  console.log("━".repeat(60));
  console.log(finalAnalysis);
  console.log();

  console.log("━".repeat(60));
  console.log("📈 Timing (SEQUENTIAL):");
  console.log("━".repeat(60));
  console.log(`  Explorers (3x haiku): ${explorerTime}ms`);
  console.log(`  Merger (sonnet):      ${mergerTime}ms`);
  console.log(`  Total:                ${explorerTime + mergerTime}ms`);
}

main().catch(console.error);
