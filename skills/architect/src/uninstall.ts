/**
 * Uninstall command implementation for the Architect Skill CLI
 *
 * Removes the skill installation from the target directory structure:
 *   <target>/skills/architect/
 *
 * Leaves behind:
 *   - .architect/ state directory (user data, preserved for future use)
 *   - <target>/skills/ directory (may contain other skills)
 */

import { rm, stat, readdir } from "node:fs/promises";
import { dirname } from "node:path";
import { getSkillPayloadPaths, resolveTargetPath, SKILLS_SUBDIR } from "./paths.js";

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
 * Check if a directory is empty
 */
async function isDirectoryEmpty(path: string): Promise<boolean> {
  try {
    const entries = await readdir(path);
    return entries.length === 0;
  } catch {
    return false;
  }
}

/**
 * Result of uninstall operation
 */
export interface UninstallResult {
  success: boolean;
  error?: string;
  removed?: {
    skillDir: boolean;
    skillsDirCleaned: boolean;
  };
  leftBehind?: string[];
}

/**
 * Uninstall options
 */
export interface UninstallOptions {
  /** Current working directory for path resolution */
  cwd?: string;
  /** Callback for logging messages */
  log?: (message: string) => void;
}

/**
 * Uninstall the architect skill from the target directory
 *
 * This function:
 * 1. Removes the skill directory (<target>/skills/architect/) if it exists
 * 2. Cleans up the skills/ directory if it becomes empty
 * 3. Reports what was removed and what was left behind
 *
 * @param target - Base target directory (e.g., "./.claude")
 * @param options - Uninstall options
 * @returns Result of the uninstall operation
 */
export async function uninstall(
  target: string,
  options: UninstallOptions = {}
): Promise<UninstallResult> {
  const { cwd, log = console.log } = options;

  // Resolve paths
  const targetBase = resolveTargetPath(target, cwd);
  const paths = getSkillPayloadPaths(target, cwd);
  const skillsDir = dirname(paths.skillDir); // <target>/skills/

  log(`Uninstalling architect skill...`);
  log(`  Target base: ${targetBase}`);

  const removed = {
    skillDir: false,
    skillsDirCleaned: false,
  };

  const leftBehind: string[] = [];

  try {
    // Check if skill directory exists
    const skillDirExists = await directoryExists(paths.skillDir);

    if (!skillDirExists) {
      log(`  Skill directory not found (nothing to remove): ${paths.skillDir}`);
      log("");
      log(`Uninstall complete (no changes made).`);
      return {
        success: true,
        removed,
        leftBehind,
      };
    }

    // Remove the skill directory recursively
    log(`  Removing skill directory...`);
    await rm(paths.skillDir, { recursive: true, force: true });
    removed.skillDir = true;
    log(`    Removed: ${paths.skillDir}`);

    // Check if the skills/ directory is now empty and clean it up
    const skillsDirExists = await directoryExists(skillsDir);
    if (skillsDirExists) {
      const isEmpty = await isDirectoryEmpty(skillsDir);
      if (isEmpty) {
        log(`  Removing empty ${SKILLS_SUBDIR}/ directory...`);
        await rm(skillsDir, { recursive: true, force: true });
        removed.skillsDirCleaned = true;
        log(`    Removed: ${skillsDir}`);
      } else {
        leftBehind.push(`${skillsDir} (contains other skills)`);
      }
    }

    // Note about state directory being left behind
    // The .architect directory is at a different location (project root typically)
    // and should be preserved since it contains user workflow state
    leftBehind.push(`.architect/ state directory (if it exists - preserved for future use)`);

    log("");
    log(`Uninstall complete.`);
    log("");

    if (removed.skillDir || removed.skillsDirCleaned) {
      log(`Removed:`);
      if (removed.skillDir) {
        log(`  - ${paths.skillDir}`);
      }
      if (removed.skillsDirCleaned) {
        log(`  - ${skillsDir} (was empty)`);
      }
      log("");
    }

    if (leftBehind.length > 0) {
      log(`Left behind:`);
      for (const item of leftBehind) {
        log(`  - ${item}`);
      }
      log("");
      log(`To remove state data, delete the .architect/ directory manually.`);
    }

    return {
      success: true,
      removed,
      leftBehind,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    return {
      success: false,
      error: `Uninstall failed: ${errorMessage}`,
    };
  }
}

// Export utilities for testing
export { directoryExists, isDirectoryEmpty };
