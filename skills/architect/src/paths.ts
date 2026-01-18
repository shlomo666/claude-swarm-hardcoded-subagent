/**
 * Path utilities for the Architect Skill CLI
 *
 * Defines the path conventions used by install/uninstall/doctor commands.
 *
 * Target Directory Structure:
 * --target <base>
 *   └── skills/
 *       └── architect/
 *           ├── SKILL.md           # Main skill definition
 *           ├── references/        # Reference documentation
 *           │   └── *.md
 *           ├── assets/            # Templates and examples
 *           │   └── workflow-template.ts
 *           └── node_modules/      # SDK and runtime dependencies
 *               └── @shlomo/
 *                   └── architect/
 */

import { resolve, join, isAbsolute } from "node:path";

/**
 * Default target directory for skill installation
 * This is the base directory that will contain `skills/architect/`
 */
export const DEFAULT_TARGET = "./.claude";

/**
 * Skill name/identifier used in paths
 */
export const SKILL_NAME = "architect";

/**
 * SDK package name used for imports
 */
export const SDK_PACKAGE_NAME = "@shlomo/architect";

/**
 * Skill directory name within target/skills/
 */
export const SKILL_DIR_NAME = "architect";

/**
 * Subdirectory within skills/ for all skill installations
 */
export const SKILLS_SUBDIR = "skills";

/**
 * Resolve a target path to an absolute path
 *
 * @param target - Target path (can be relative or absolute)
 * @param cwd - Current working directory (defaults to process.cwd())
 * @returns Absolute path to target directory
 */
export function resolveTargetPath(target: string, cwd?: string): string {
  const workingDir = cwd ?? process.cwd();

  if (isAbsolute(target)) {
    return target;
  }

  return resolve(workingDir, target);
}

/**
 * Get the skill installation directory path
 *
 * @param target - Base target directory (e.g., "./.claude")
 * @param cwd - Current working directory (defaults to process.cwd())
 * @returns Absolute path to skill directory (e.g., "/path/to/.claude/skills/architect")
 */
export function getSkillDirPath(target: string, cwd?: string): string {
  const absoluteTarget = resolveTargetPath(target, cwd);
  return join(absoluteTarget, SKILLS_SUBDIR, SKILL_DIR_NAME);
}

/**
 * Get the SDK/runtime installation directory path within the skill
 *
 * The SDK is installed under the skill directory so that workflow scripts
 * can import from "@shlomo/architect" using standard Node.js resolution.
 *
 * @param target - Base target directory (e.g., "./.claude")
 * @param cwd - Current working directory (defaults to process.cwd())
 * @returns Absolute path to SDK directory (e.g., "/path/to/.claude/skills/architect/node_modules/@shlomo/architect")
 */
export function getSdkDirPath(target: string, cwd?: string): string {
  const skillDir = getSkillDirPath(target, cwd);
  return join(skillDir, "node_modules", "@shlomo", "architect");
}

/**
 * Get paths to key skill payload files and directories
 *
 * @param target - Base target directory (e.g., "./.claude")
 * @param cwd - Current working directory (defaults to process.cwd())
 * @returns Object with paths to skill payload components
 */
export function getSkillPayloadPaths(target: string, cwd?: string): {
  skillDir: string;
  skillMd: string;
  referencesDir: string;
  assetsDir: string;
  templateFile: string;
  sdkDir: string;
} {
  const skillDir = getSkillDirPath(target, cwd);
  return {
    skillDir,
    skillMd: join(skillDir, "SKILL.md"),
    referencesDir: join(skillDir, "references"),
    assetsDir: join(skillDir, "assets"),
    templateFile: join(skillDir, "assets", "workflow-template.ts"),
    sdkDir: getSdkDirPath(target, cwd),
  };
}

/**
 * CLI usage strings - stable contract for commands
 */
export const CLI_USAGE = {
  install: "install [--target <path>]",
  uninstall: "uninstall [--target <path>]",
  doctor: "doctor [--target <path>]",
  targetDescription:
    "Target directory is the base dir that will contain skills/architect/. " +
    `Default: ${DEFAULT_TARGET}`,
} as const;
