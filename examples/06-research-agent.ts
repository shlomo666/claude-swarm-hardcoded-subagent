/**
 * ResearchAgent Example
 *
 * Demonstrates the ResearchAgent pre-built agent pattern:
 * - Automatically analyzes prompt complexity to determine explorer count
 * - Spawns multiple parallel explorers for different aspects
 * - Synthesizes findings into a coherent response via merger agent
 * - Tracks time savings from parallelization
 *
 * The ResearchAgent handles all orchestration internally, providing
 * a simple high-level API for research tasks.
 *
 * Usage:
 *   npx tsx examples/06-research-agent.ts
 *   npx tsx examples/06-research-agent.ts "Your research question here"
 */

import { ResearchAgent } from "claude-swarm-code";

async function main() {
  console.log("🔬 ResearchAgent Example\n");

  // Get the research question from command line or use default
  const question =
    process.argv[2] ||
    "How does the Agent class work in this codebase, and what patterns does it support for state persistence and parallel execution?";

  console.log("📋 Research Question:");
  console.log(`   "${question}"\n`);

  // Create a ResearchAgent with configuration
  const researcher = new ResearchAgent({
    maxExplorers: 4,           // Up to 4 parallel explorers
    explorerModel: "haiku",    // Fast model for exploration
    mergerModel: "sonnet",     // Better model for synthesis
    depthVsBreadth: 0.7,       // Slightly favor breadth (more explorers)
    onExplorerComplete: (name, _result) => {
      console.log(`   ✓ ${name} completed`);
    },
  });

  console.log("🚀 Starting research...");
  console.log("   (Explorers will be spawned based on prompt complexity)\n");

  // Perform the research
  const result = await researcher.research(question);

  // Display results
  console.log("\n" + "━".repeat(60));
  console.log("📊 EXPLORER RESULTS:");
  console.log("━".repeat(60));

  for (const explorer of result.explorerResults) {
    console.log(`\n### ${explorer.name}`);
    console.log(`Topic: ${explorer.topic.slice(0, 80)}${explorer.topic.length > 80 ? "..." : ""}`);
    console.log(`Status: ${explorer.success ? "Success" : "Failed"}`);
    console.log(`Duration: ${explorer.duration}ms`);
    console.log(`\n${explorer.result.slice(0, 500)}${explorer.result.length > 500 ? "..." : ""}`);
  }

  console.log("\n" + "━".repeat(60));
  console.log("🎯 SYNTHESIZED RESPONSE:");
  console.log("━".repeat(60));
  console.log(result.response);

  console.log("\n" + "━".repeat(60));
  console.log("📈 TIMING METRICS:");
  console.log("━".repeat(60));
  console.log(`  Explorers spawned:    ${result.explorerCount}`);
  console.log(`  Total duration:       ${result.totalDuration}ms`);
  console.log(`  Time saved:           ${result.timeSaved}ms`);
  if (result.timeSaved > 0 && result.totalDuration > 0) {
    const efficiency = Math.round((result.timeSaved / (result.totalDuration + result.timeSaved)) * 100);
    console.log(`  Parallel efficiency:  ${efficiency}%`);
  }
}

main().catch(console.error);
