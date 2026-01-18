/**
 * Doctor command implementation for the Architect Skill CLI
 *
 * Validates runtime prerequisites and skill installation:
 * - Node.js version (>= 18.0.0)
 * - npx availability
 * - tsx availability
 * - @anthropic-ai/claude-agent-sdk resolvable
 * - Skill payload presence (SKILL.md, template, references)
 */

import { execSync } from "node:child_process";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import {
  getSkillPayloadPaths,
  resolveTargetPath,
  SDK_PACKAGE_NAME,
} from "./paths.js";

/**
 * Minimum required Node.js version
 */
export const MIN_NODE_VERSION = "18.0.0";

/**
 * Individual check result
 */
export interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
  details?: string;
}

/**
 * Overall doctor result
 */
export interface DoctorResult {
  success: boolean;
  checks: CheckResult[];
  summary: {
    passed: number;
    failed: number;
    total: number;
  };
}

/**
 * Doctor options
 */
export interface DoctorOptions {
  /** Current working directory for path resolution */
  cwd?: string;
  /** Callback for logging messages */
  log?: (message: string) => void;
  /** Whether to skip skill payload checks (useful when skill not installed) */
  skipPayloadChecks?: boolean;
}

/**
 * Check if a file exists
 */
async function fileExists(path: string): Promise<boolean> {
  try {
    const stats = await stat(path);
    return stats.isFile();
  } catch {
    return false;
  }
}

/**
 * Check if a directory exists
 */
async function directoryExists(path: string): Promise<boolean> {
  try {
    const stats = await stat(path);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Parse semver version string to comparable numbers
 */
function parseVersion(version: string): number[] {
  return version
    .replace(/^v/, "")
    .split(".")
    .map((part) => parseInt(part, 10) || 0);
}

/**
 * Compare two semver versions
 * Returns: -1 if a < b, 0 if a == b, 1 if a > b
 */
function compareVersions(a: string, b: string): number {
  const partsA = parseVersion(a);
  const partsB = parseVersion(b);
  const maxLen = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < maxLen; i++) {
    const numA = partsA[i] || 0;
    const numB = partsB[i] || 0;
    if (numA < numB) return -1;
    if (numA > numB) return 1;
  }

  return 0;
}

/**
 * Check if command is available in PATH
 */
function commandExists(command: string): boolean {
  try {
    // Use 'which' on Unix-like systems, 'where' on Windows
    const whichCommand =
      process.platform === "win32" ? `where ${command}` : `which ${command}`;
    execSync(whichCommand, { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get the version of a command
 */
function getCommandVersion(command: string): string | null {
  try {
    const output = execSync(`${command} --version`, {
      stdio: "pipe",
      encoding: "utf-8",
    });
    // Extract version from output - handle various formats
    const match = output.match(/v?(\d+\.\d+\.\d+)/);
    return match?.[1] ?? output.trim();
  } catch {
    return null;
  }
}

/**
 * Check Node.js version
 */
function checkNodeVersion(): CheckResult {
  const currentVersion = process.version.replace(/^v/, "");
  const meetsRequirement =
    compareVersions(currentVersion, MIN_NODE_VERSION) >= 0;

  return {
    name: "Node.js version",
    passed: meetsRequirement,
    message: meetsRequirement
      ? `Node.js ${currentVersion} (>= ${MIN_NODE_VERSION} required)`
      : `Node.js ${currentVersion} is below minimum ${MIN_NODE_VERSION}`,
    details: meetsRequirement
      ? undefined
      : `Please upgrade Node.js to version ${MIN_NODE_VERSION} or higher.`,
  };
}

/**
 * Check npx availability
 */
function checkNpx(): CheckResult {
  const exists = commandExists("npx");
  const version = exists ? getCommandVersion("npx") : null;

  return {
    name: "npx",
    passed: exists,
    message: exists
      ? `npx available${version ? ` (${version})` : ""}`
      : "npx not found in PATH",
    details: exists
      ? undefined
      : "npx is required to run workflow scripts. It should be installed with Node.js.",
  };
}

/**
 * Check tsx availability via npx
 * Returns version if available, null otherwise
 */
function checkTsxViaNpx(): string | null {
  try {
    const output = execSync("npx tsx --version", {
      stdio: "pipe",
      encoding: "utf-8",
      timeout: 10000, // 10s timeout for npx resolution
    });
    // Extract version from output
    const match = output.match(/v?(\d+\.\d+\.\d+)/);
    return match?.[1] ?? output.trim();
  } catch {
    return null;
  }
}

/**
 * Check tsx availability
 * First checks global PATH, then falls back to checking via npx
 */
function checkTsx(): CheckResult {
  // First check if tsx is available globally
  const existsGlobally = commandExists("tsx");
  if (existsGlobally) {
    const version = getCommandVersion("tsx");
    return {
      name: "tsx",
      passed: true,
      message: `tsx available${version ? ` (${version})` : ""}`,
    };
  }

  // Fall back to checking via npx (handles local installs via node_modules)
  const npxVersion = checkTsxViaNpx();
  if (npxVersion) {
    return {
      name: "tsx",
      passed: true,
      message: `tsx available via npx (${npxVersion})`,
    };
  }

  return {
    name: "tsx",
    passed: false,
    message: "tsx not found in PATH or via npx",
    details:
      "tsx is required to run TypeScript workflow scripts. Install with: npm install -g tsx",
  };
}

/**
 * Check if @anthropic-ai/claude-agent-sdk is resolvable
 */
function checkClaudeAgentSdk(): CheckResult {
  // Try checking if the package is listed via npm
  try {
    execSync("npm list @anthropic-ai/claude-agent-sdk --depth=0 2>/dev/null", {
      stdio: "pipe",
      timeout: 5000,
    });
    return {
      name: "@anthropic-ai/claude-agent-sdk",
      passed: true,
      message: "@anthropic-ai/claude-agent-sdk is installed",
    };
  } catch {
    // Try pnpm as fallback (used in this workspace)
    try {
      execSync(
        "pnpm list @anthropic-ai/claude-agent-sdk --depth=0 2>/dev/null",
        {
          stdio: "pipe",
          timeout: 5000,
        }
      );
      return {
        name: "@anthropic-ai/claude-agent-sdk",
        passed: true,
        message: "@anthropic-ai/claude-agent-sdk is installed",
      };
    } catch {
      return {
        name: "@anthropic-ai/claude-agent-sdk",
        passed: false,
        message: "@anthropic-ai/claude-agent-sdk not found",
        details:
          "The Claude Agent SDK is required. It may be installed locally via the skill SDK or globally.",
      };
    }
  }
}

/**
 * Check skill payload files exist at target
 */
async function checkSkillPayload(
  target: string,
  cwd?: string
): Promise<CheckResult[]> {
  const paths = getSkillPayloadPaths(target, cwd);
  const results: CheckResult[] = [];

  // Check skill directory exists
  const skillDirExists = await directoryExists(paths.skillDir);
  results.push({
    name: "Skill directory",
    passed: skillDirExists,
    message: skillDirExists
      ? `Skill directory exists: ${paths.skillDir}`
      : `Skill directory not found: ${paths.skillDir}`,
    details: skillDirExists
      ? undefined
      : "Run 'architect-skill install' to install the skill.",
  });

  if (!skillDirExists) {
    // Skip remaining payload checks if skill dir doesn't exist
    return results;
  }

  // Check SKILL.md exists
  const skillMdExists = await fileExists(paths.skillMd);
  results.push({
    name: "SKILL.md",
    passed: skillMdExists,
    message: skillMdExists
      ? "SKILL.md found"
      : `SKILL.md not found: ${paths.skillMd}`,
    details: skillMdExists
      ? undefined
      : "SKILL.md is the main skill definition file. Reinstall the skill to restore it.",
  });

  // Check references directory exists
  const referencesDirExists = await directoryExists(paths.referencesDir);
  results.push({
    name: "References directory",
    passed: referencesDirExists,
    message: referencesDirExists
      ? "References directory exists"
      : `References directory not found: ${paths.referencesDir}`,
    details: referencesDirExists
      ? undefined
      : "Reinstall the skill to restore the references directory.",
  });

  // Check assets directory exists
  const assetsDirExists = await directoryExists(paths.assetsDir);
  results.push({
    name: "Assets directory",
    passed: assetsDirExists,
    message: assetsDirExists
      ? "Assets directory exists"
      : `Assets directory not found: ${paths.assetsDir}`,
    details: assetsDirExists
      ? undefined
      : "Reinstall the skill to restore the assets directory.",
  });

  // Check workflow template exists
  const templateExists = await fileExists(paths.templateFile);
  results.push({
    name: "Workflow template",
    passed: templateExists,
    message: templateExists
      ? "Workflow template (workflow-template.ts) found"
      : `Workflow template not found: ${paths.templateFile}`,
    details: templateExists
      ? undefined
      : "The workflow template is used as a starting point for creating workflows. Reinstall the skill to restore it.",
  });

  // Check SDK is installed
  const sdkPackageJson = join(paths.sdkDir, "package.json");
  const sdkExists = await fileExists(sdkPackageJson);
  results.push({
    name: "SDK installation",
    passed: sdkExists,
    message: sdkExists
      ? `SDK (${SDK_PACKAGE_NAME}) installed`
      : `SDK not found: ${paths.sdkDir}`,
    details: sdkExists
      ? undefined
      : "The SDK is required for workflow scripts. Reinstall the skill to restore it.",
  });

  return results;
}

/**
 * Run doctor checks to validate prerequisites and skill installation
 *
 * @param target - Base target directory (e.g., "./.claude")
 * @param options - Doctor options
 * @returns Result of the doctor checks
 */
export async function doctor(
  target: string,
  options: DoctorOptions = {}
): Promise<DoctorResult> {
  const { cwd, log = console.log, skipPayloadChecks = false } = options;
  const checks: CheckResult[] = [];

  log(`Running doctor checks...`);
  log(`  Target: ${resolveTargetPath(target, cwd)}`);
  log("");

  // Runtime prerequisite checks
  log("Checking runtime prerequisites...");

  const nodeCheck = checkNodeVersion();
  checks.push(nodeCheck);
  log(`  ${nodeCheck.passed ? "✓" : "✗"} ${nodeCheck.message}`);

  const npxCheck = checkNpx();
  checks.push(npxCheck);
  log(`  ${npxCheck.passed ? "✓" : "✗"} ${npxCheck.message}`);

  const tsxCheck = checkTsx();
  checks.push(tsxCheck);
  log(`  ${tsxCheck.passed ? "✓" : "✗"} ${tsxCheck.message}`);

  const sdkCheck = checkClaudeAgentSdk();
  checks.push(sdkCheck);
  log(`  ${sdkCheck.passed ? "✓" : "✗"} ${sdkCheck.message}`);

  log("");

  // Skill payload checks
  if (!skipPayloadChecks) {
    log("Checking skill installation...");

    const payloadChecks = await checkSkillPayload(target, cwd);
    for (const check of payloadChecks) {
      checks.push(check);
      log(`  ${check.passed ? "✓" : "✗"} ${check.message}`);
    }

    log("");
  }

  // Summary
  const passed = checks.filter((c) => c.passed).length;
  const failed = checks.filter((c) => !c.passed).length;
  const total = checks.length;

  const success = failed === 0;

  if (success) {
    log(`✓ All ${total} checks passed!`);
  } else {
    log(`✗ ${failed} of ${total} checks failed.`);
    log("");
    log("Issues found:");
    for (const check of checks.filter((c) => !c.passed)) {
      log(`  • ${check.name}: ${check.message}`);
      if (check.details) {
        log(`    ${check.details}`);
      }
    }
  }

  return {
    success,
    checks,
    summary: { passed, failed, total },
  };
}

// Export individual check functions for testing
export {
  checkNodeVersion,
  checkNpx,
  checkTsx,
  checkTsxViaNpx,
  checkClaudeAgentSdk,
  checkSkillPayload,
  parseVersion,
  compareVersions,
  commandExists,
  getCommandVersion,
  fileExists,
  directoryExists,
};
