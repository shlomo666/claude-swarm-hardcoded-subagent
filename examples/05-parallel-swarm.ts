/**
 * Parallel Swarm Analysis
 *
 * Demonstrates a multi-agent pattern running in PARALLEL:
 * - Multiple "explorer" agents analyze different parts of the system concurrently
 * - Uses a worker script spawned via child_process for true parallelism
 * - A "merger" agent combines their findings into a cohesive explanation
 *
 * Compare with 04-sequential-swarm.ts for a sequential version.
 *
 * Usage:
 *   npx tsx examples/05-parallel-swarm.ts
 */

import { spawn } from "child_process";
import { Agent } from "claude-swarm-code";
import { readFile } from "fs/promises";
import { join } from "path";

// Spawn an agent in a separate process using the worker script
function runAgentInProcess(
  agentName: string,
  systemPrompt: string,
  userPrompt: string,
  model: string = "haiku"
): Promise<string> {
  return new Promise((resolve, reject) => {
    const workerPath = join(import.meta.dirname, "lib", "agent-worker.ts");

    const child = spawn("npx", ["tsx", workerPath], {
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        AGENT_NAME: agentName,
        AGENT_SYSTEM_PROMPT: systemPrompt,
        AGENT_USER_PROMPT: userPrompt,
        AGENT_MODEL: model,
      },
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout.trim());
      } else {
        reject(new Error(`Agent ${agentName} failed (code ${code}): ${stderr || stdout}`));
      }
    });

    child.on("error", reject);
  });
}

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

  console.log("🚀 Spawning 3 parallel explorer processes via worker script...\n");
  const startTime = Date.now();

  // Track individual timings
  const timings: { name: string; start: number; end: number; duration: number }[] = [];

  // Run all explorers in parallel
  const explorerPromises = [
    (async () => {
      const start = Date.now() - startTime;
      const result = await runAgentInProcess(
        "clean-explorer-api",
        "You are a code analyst. Explain the core API surface concisely (max 100 words). Focus on: classes, methods, design decisions.",
        `Analyze:\n\n${agentCode}`,
        "haiku"
      );
      const end = Date.now() - startTime;
      timings.push({ name: "Explorer 1 (Core API)", start, end, duration: end - start });
      console.log(`   ✓ Explorer 1 (Core API) finished at ${end}ms (took ${end - start}ms)`);
      return result;
    })(),

    (async () => {
      const start = Date.now() - startTime;
      const result = await runAgentInProcess(
        "clean-explorer-state",
        "You are a code analyst. Explain state management concisely (max 100 words). Focus on: persistence, file structure, atomic writes.",
        `Analyze:\n\n${stateCode}`,
        "haiku"
      );
      const end = Date.now() - startTime;
      timings.push({ name: "Explorer 2 (State)", start, end, duration: end - start });
      console.log(`   ✓ Explorer 2 (State) finished at ${end}ms (took ${end - start}ms)`);
      return result;
    })(),

    (async () => {
      const start = Date.now() - startTime;
      const result = await runAgentInProcess(
        "clean-explorer-examples",
        "You are a code analyst. Explain usage patterns concisely (max 100 words). Focus on: progression, notebook semantics, memory persistence.",
        `Analyze these examples:\n\n${example01}\n\n${example02}\n\n${example03}`,
        "haiku"
      );
      const end = Date.now() - startTime;
      timings.push({ name: "Explorer 3 (Examples)", start, end, duration: end - start });
      console.log(`   ✓ Explorer 3 (Examples) finished at ${end}ms (took ${end - start}ms)`);
      return result;
    })(),
  ];

  const [coreApiAnalysis, stateAnalysis, examplesAnalysis] = await Promise.all(explorerPromises);
  const explorerTime = Date.now() - startTime;

  // Calculate parallel savings
  const totalIndividualTime = timings.reduce((sum, t) => sum + t.duration, 0);
  const parallelSavings = totalIndividualTime - explorerTime;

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
  for (const t of timings) {
    console.log(`    ${t.name}: ${t.duration}ms (${t.start}ms → ${t.end}ms)`);
  }
  console.log();
  console.log(`  Sum of individual times:    ${totalIndividualTime}ms`);
  console.log(`  Actual wall-clock time:     ${explorerTime}ms`);
  console.log(`  Parallel savings:           ${parallelSavings}ms (${Math.round(parallelSavings / totalIndividualTime * 100)}% overlap)`);
  console.log();
  console.log(`  Merger (sonnet):            ${mergerTime}ms`);
  console.log(`  Total:                      ${explorerTime + mergerTime}ms`);
}

main().catch(console.error);
