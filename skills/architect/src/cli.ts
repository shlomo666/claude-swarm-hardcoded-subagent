#!/usr/bin/env node

/**
 * Architect Skill CLI
 *
 * Provides install/uninstall/doctor commands for the Architect Dynamic Swarm skill.
 *
 * Usage:
 *   architect-skill install [--target <path>]   Install skill to target directory
 *   architect-skill uninstall [--target <path>] Remove skill from target directory
 *   architect-skill doctor [--target <path>]    Validate skill installation and prerequisites
 *
 * Default target: ./.claude
 */

import { parseArgs } from "node:util";

// CLI version
const VERSION = "0.0.1";

// Default target directory for skill installation
const DEFAULT_TARGET = "./.claude";

/**
 * Parsed CLI arguments
 */
interface ParsedArgs {
  command: "install" | "uninstall" | "doctor" | "help" | "version";
  target: string;
}

/**
 * Display help message
 */
function showHelp(): void {
  console.log(`
Architect Skill CLI v${VERSION}

Usage:
  architect-skill <command> [options]

Commands:
  install     Install skill to target directory
  uninstall   Remove skill from target directory
  doctor      Validate skill installation and prerequisites
  help        Show this help message
  version     Show version number

Options:
  --target <path>   Target directory (default: ${DEFAULT_TARGET})
  -t <path>         Alias for --target
  --help, -h        Show help
  --version, -v     Show version

Examples:
  architect-skill install
  architect-skill install --target ./.claude
  architect-skill uninstall --target ./my-project/.claude
  architect-skill doctor
`);
}

/**
 * Display version
 */
function showVersion(): void {
  console.log(`architect-skill v${VERSION}`);
}

/**
 * Parse command line arguments
 */
function parseCliArgs(args: string[]): ParsedArgs {
  // Parse all args together using parseArgs
  const { values, positionals } = parseArgs({
    args,
    options: {
      target: { type: "string", short: "t" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
    strict: false,
    allowPositionals: true,
  });

  // Handle help/version flags
  if (values.help) {
    return { command: "help", target: DEFAULT_TARGET };
  }
  if (values.version) {
    return { command: "version", target: DEFAULT_TARGET };
  }

  // Get command from positional args
  const commandArg = positionals[0]?.toLowerCase();

  let command: ParsedArgs["command"];
  switch (commandArg) {
    case "install":
      command = "install";
      break;
    case "uninstall":
      command = "uninstall";
      break;
    case "doctor":
      command = "doctor";
      break;
    case "help":
    case undefined:
      command = "help";
      break;
    case "version":
      command = "version";
      break;
    default:
      console.error(`Unknown command: ${commandArg}`);
      command = "help";
  }

  return {
    command,
    target: typeof values.target === "string" ? values.target : DEFAULT_TARGET,
  };
}

/**
 * Install command - copies skill payload to target directory
 * Full implementation in Task 3.3
 */
async function installCommand(target: string): Promise<number> {
  console.log(`Installing architect skill to: ${target}`);
  console.log("(Implementation pending - Task 3.3)");
  return 0;
}

/**
 * Uninstall command - removes skill from target directory
 * Full implementation in Task 3.4
 */
async function uninstallCommand(target: string): Promise<number> {
  console.log(`Uninstalling architect skill from: ${target}`);
  console.log("(Implementation pending - Task 3.4)");
  return 0;
}

/**
 * Doctor command - validates prerequisites and installation
 * Full implementation in Task 3.5
 */
async function doctorCommand(target: string): Promise<number> {
  console.log(`Running doctor checks for: ${target}`);
  console.log("(Implementation pending - Task 3.5)");
  return 0;
}

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const parsed = parseCliArgs(args);

  let exitCode = 0;

  switch (parsed.command) {
    case "help":
      showHelp();
      break;
    case "version":
      showVersion();
      break;
    case "install":
      exitCode = await installCommand(parsed.target);
      break;
    case "uninstall":
      exitCode = await uninstallCommand(parsed.target);
      break;
    case "doctor":
      exitCode = await doctorCommand(parsed.target);
      break;
  }

  process.exit(exitCode);
}

// Export for testing
export {
  parseCliArgs,
  DEFAULT_TARGET,
  VERSION,
  type ParsedArgs,
};

// Run CLI only when executed directly (not when imported for testing)
// Check if this module is the main entry point
const isMainModule = import.meta.url === `file://${process.argv[1]}`;

if (isMainModule) {
  main().catch((error: unknown) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
}
