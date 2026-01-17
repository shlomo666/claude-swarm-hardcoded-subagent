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
 * Target Directory:
 *   The --target option specifies the base directory that will contain skills/architect/.
 *   Default: ./.claude
 *
 * Resulting Structure:
 *   <target>/
 *     └── skills/
 *         └── architect/
 *             ├── SKILL.md
 *             ├── references/
 *             ├── assets/
 *             └── node_modules/@shlomo/architect/
 */

import { parseArgs } from "node:util";
import {
  DEFAULT_TARGET,
  CLI_USAGE,
  getSkillDirPath,
  getSdkDirPath,
  getSkillPayloadPaths,
  resolveTargetPath,
} from "./paths.js";

// CLI version
const VERSION = "0.0.1";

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
  ${CLI_USAGE.install.padEnd(30)} Install skill to target directory
  ${CLI_USAGE.uninstall.padEnd(30)} Remove skill from target directory
  ${CLI_USAGE.doctor.padEnd(30)} Validate skill installation and prerequisites
  help                           Show this help message
  version                        Show version number

Options:
  --target <path>   Base directory for skill installation (default: ${DEFAULT_TARGET})
  -t <path>         Alias for --target
  --help, -h        Show help
  --version, -v     Show version

Target Directory:
  ${CLI_USAGE.targetDescription}

  After installation, the structure will be:
    <target>/skills/architect/
      ├── SKILL.md           # Main skill definition
      ├── references/        # Reference documentation
      ├── assets/            # Templates (workflow-template.ts)
      └── node_modules/      # SDK (@shlomo/architect)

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
  const paths = getSkillPayloadPaths(target);
  console.log(`Installing architect skill...`);
  console.log(`  Target base:    ${resolveTargetPath(target)}`);
  console.log(`  Skill dir:      ${paths.skillDir}`);
  console.log(`  SDK dir:        ${paths.sdkDir}`);
  console.log("(Implementation pending - Task 3.3)");
  return 0;
}

/**
 * Uninstall command - removes skill from target directory
 * Full implementation in Task 3.4
 */
async function uninstallCommand(target: string): Promise<number> {
  const skillDir = getSkillDirPath(target);
  console.log(`Uninstalling architect skill...`);
  console.log(`  Skill dir:      ${skillDir}`);
  console.log("(Implementation pending - Task 3.4)");
  return 0;
}

/**
 * Doctor command - validates prerequisites and installation
 * Full implementation in Task 3.5
 */
async function doctorCommand(target: string): Promise<number> {
  const paths = getSkillPayloadPaths(target);
  console.log(`Running doctor checks...`);
  console.log(`  Target base:    ${resolveTargetPath(target)}`);
  console.log(`  Skill dir:      ${paths.skillDir}`);
  console.log(`  SKILL.md:       ${paths.skillMd}`);
  console.log(`  SDK dir:        ${paths.sdkDir}`);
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
  VERSION,
  type ParsedArgs,
};

// Re-export path utilities for testing and external use
export {
  DEFAULT_TARGET,
  SKILL_NAME,
  SDK_PACKAGE_NAME,
  SKILL_DIR_NAME,
  SKILLS_SUBDIR,
  CLI_USAGE,
  resolveTargetPath,
  getSkillDirPath,
  getSdkDirPath,
  getSkillPayloadPaths,
} from "./paths.js";

// Run CLI only when executed directly (not when imported for testing)
// Check if this module is the main entry point
const isMainModule = import.meta.url === `file://${process.argv[1]}`;

if (isMainModule) {
  main().catch((error: unknown) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
}
