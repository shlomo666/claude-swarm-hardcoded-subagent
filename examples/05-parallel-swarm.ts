/**
 * Parallel Swarm Analysis
 *
 * Demonstrates a multi-agent pattern running in PARALLEL:
 * - Multiple "explorer" agents analyze different parts of the system concurrently
 * - Uses the runParallelAgents library utility for true parallelism
 * - A "merger" agent combines their findings into a cohesive explanation
 *
 * Compare with 04-sequential-swarm.ts for a sequential version.
 *
 * Usage:
 *   npx tsx examples/05-parallel-swarm.ts
 */

import { Agent, runParallelAgents } from "claude-swarm-code";
import { readFile } from "fs/promises";

async function readSourceFile(path: string): Promise<string> {
  try {
    return await readFile(path, "utf-8");
  } catch {
    return `[File not found: ${path}]`;
  }
}

async function main() {
  console.log("🐝 Starting PARALLEL Swarm Analysis...\n");

  // Gather source code
  const [agentCode, stateCode, example01, example02, example03] = await Promise.all([
    readSourceFile("sdk/src/agent.ts"),
    readSourceFile("sdk/src/state.ts"),
    readSourceFile("examples/01-hello.ts"),
    readSourceFile("examples/02-define-planner.ts"),
    readSourceFile("examples/03-resume-planner.ts"),
  ]);

  console.log("🚀 Running 3 parallel explorer agents via runParallelAgents...\n");
  const startTime = Date.now();

  // Run all explorers in parallel using the library utility
  const results = await runParallelAgents(
    [
      {
        name: "clean-explorer-api",
        systemPrompt: "You are a code analyst. Explain the core API surface concisely (max 100 words). Focus on: classes, methods, design decisions.",
        prompt: `Analyze:\n\n${agentCode}`,
        model: "haiku",
      },
      {
        name: "clean-explorer-state",
        systemPrompt: "You are a code analyst. Explain state management concisely (max 100 words). Focus on: persistence, file structure, atomic writes.",
        prompt: `Analyze:\n\n${stateCode}`,
        model: "haiku",
      },
      {
        name: "clean-explorer-examples",
        systemPrompt: "You are a code analyst. Explain usage patterns concisely (max 100 words). Focus on: progression, notebook semantics, memory persistence.",
        prompt: `Analyze these examples:\n\n${example01}\n\n${example02}\n\n${example03}`,
        model: "haiku",
      },
    ],
    {
      onAgentComplete: (result) => {
        console.log(`   ✓ ${result.name} finished in ${result.duration}ms`);
      },
    }
  );

  const explorerTime = results.totalDuration;

  // Extract results by name
  const coreApiAnalysis = results.results.find(r => r.name === "clean-explorer-api")?.result || "";
  const stateAnalysis = results.results.find(r => r.name === "clean-explorer-state")?.result || "";
  const examplesAnalysis = results.results.find(r => r.name === "clean-explorer-examples")?.result || "";

  console.log();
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
    "clean-merger",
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
  console.log("📈 Timing (PARALLEL):");
  console.log("━".repeat(60));
  console.log("  Individual explorer durations:");
  for (const r of results.results) {
    console.log(`    ${r.name}: ${r.duration}ms`);
  }
  console.log();
  console.log(`  Sum of individual times:    ${results.sumOfDurations}ms`);
  console.log(`  Actual wall-clock time:     ${results.totalDuration}ms`);
  const parallelSavings = results.sumOfDurations - results.totalDuration;
  console.log(`  Parallel savings:           ${parallelSavings}ms (${Math.round(parallelSavings / results.sumOfDurations * 100)}% overlap)`);
  console.log();
  console.log(`  Merger (sonnet):            ${mergerTime}ms`);
  console.log(`  Total:                      ${explorerTime + mergerTime}ms`);
}

main().catch(console.error);
