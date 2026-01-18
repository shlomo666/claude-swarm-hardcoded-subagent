/**
 * Install command implementation for the Architect Skill CLI
 *
 * Copies skill payload and SDK to the target directory structure:
 *   <target>/skills/architect/
 *     ├── SKILL.md
 *     ├── references/
 *     ├── assets/
 *     └── node_modules/claude-swarm-code/
 */

import { mkdir, cp, readdir, stat, writeFile, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import {
  getSkillPayloadPaths,
  resolveTargetPath,
  SDK_PACKAGE_NAME,
} from "./paths.js";

/**
 * Get the directory containing the skill source files (skill/ payload)
 * This is the directory that ships with the CLI package
 */
function getSourceSkillDir(): string {
  // __dirname equivalent for ESM
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  // Navigate from dist/install.js or src/install.ts to skill/
  // When built: dist/install.js -> skill/
  // When running from source: src/install.ts -> skill/
  const skillDir = resolve(__dirname, "..", "skill");

  return skillDir;
}

/**
 * Get the directory containing the SDK source files
 * This is the compiled SDK that ships with the parent workspace
 */
function getSourceSdkDir(): string {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  // Navigate from skills/architect/dist to sdk/dist or sdk/src
  // When built: skills/architect/dist/install.js -> ../../../sdk/
  // When running from source: skills/architect/src/install.ts -> ../../../sdk/
  const sdkDir = resolve(__dirname, "..", "..", "..", "sdk");

  return sdkDir;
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
 * Recursively copy a directory
 * Falls back to manual implementation if cp with recursive is not available
 */
async function copyDirectory(src: string, dest: string): Promise<void> {
  // Create destination directory
  await mkdir(dest, { recursive: true });

  // Read source directory contents
  const entries = await readdir(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);

    // Skip .gitkeep files - they're only for tracking empty dirs in git
    if (entry.name === ".gitkeep") {
      continue;
    }

    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath);
    } else if (entry.isFile()) {
      const content = await readFile(srcPath);
      await writeFile(destPath, content);
    }
  }
}

/**
 * Result of install operation
 */
export interface InstallResult {
  success: boolean;
  error?: string;
  paths?: {
    targetBase: string;
    skillDir: string;
    sdkDir: string;
  };
}

/**
 * Install options
 */
export interface InstallOptions {
  /** Current working directory for path resolution */
  cwd?: string;
  /** Callback for logging messages */
  log?: (message: string) => void;
}

/**
 * Install the architect skill to the target directory
 *
 * @param target - Base target directory (e.g., "./.claude")
 * @param options - Install options
 * @returns Result of the install operation
 */
export async function install(
  target: string,
  options: InstallOptions = {}
): Promise<InstallResult> {
  const { cwd, log = console.log } = options;

  // Resolve paths
  const targetBase = resolveTargetPath(target, cwd);
  const paths = getSkillPayloadPaths(target, cwd);
  const sourceSkillDir = getSourceSkillDir();
  const sourceSdkDir = getSourceSdkDir();

  log(`Installing architect skill...`);
  log(`  Target base: ${targetBase}`);

  // Verify source skill directory exists
  if (!(await directoryExists(sourceSkillDir))) {
    return {
      success: false,
      error: `Source skill directory not found: ${sourceSkillDir}`,
    };
  }

  // Verify source SDK directory exists
  if (!(await directoryExists(sourceSdkDir))) {
    return {
      success: false,
      error: `Source SDK directory not found: ${sourceSdkDir}`,
    };
  }

  // Check if SDK has been built (dist/ exists with index.js)
  const sdkDistDir = join(sourceSdkDir, "dist");
  const sdkIndexJs = join(sdkDistDir, "index.js");
  if (!(await fileExists(sdkIndexJs))) {
    return {
      success: false,
      error: `SDK has not been built. Run 'pnpm -r build' first. Expected: ${sdkIndexJs}`,
    };
  }

  try {
    // Create target directory structure
    log(`  Creating directories...`);
    await mkdir(paths.skillDir, { recursive: true });
    await mkdir(paths.referencesDir, { recursive: true });
    await mkdir(paths.assetsDir, { recursive: true });

    // Copy skill payload (excluding .gitkeep files)
    log(`  Copying skill payload...`);

    // Copy references/ contents
    const sourceReferencesDir = join(sourceSkillDir, "references");
    if (await directoryExists(sourceReferencesDir)) {
      await copyDirectory(sourceReferencesDir, paths.referencesDir);
    }

    // Copy assets/ contents
    const sourceAssetsDir = join(sourceSkillDir, "assets");
    if (await directoryExists(sourceAssetsDir)) {
      await copyDirectory(sourceAssetsDir, paths.assetsDir);
    }

    // Copy top-level files from skill/ (e.g., SKILL.md when it exists)
    const skillEntries = await readdir(sourceSkillDir, { withFileTypes: true });
    for (const entry of skillEntries) {
      if (entry.isFile() && entry.name !== ".gitkeep") {
        const srcPath = join(sourceSkillDir, entry.name);
        const destPath = join(paths.skillDir, entry.name);
        const content = await readFile(srcPath);
        await writeFile(destPath, content);
      }
    }

    // Copy SDK to node_modules/claude-swarm-code
    log(`  Installing SDK...`);
    const sdkDestDir = paths.sdkDir;
    await mkdir(dirname(sdkDestDir), { recursive: true });

    // Copy SDK dist/ (compiled JS and type definitions)
    const sdkDestDist = join(sdkDestDir, "dist");
    await copyDirectory(sdkDistDir, sdkDestDist);

    // Copy SDK src/ (source files for reference)
    const sdkSrcDir = join(sourceSdkDir, "src");
    if (await directoryExists(sdkSrcDir)) {
      const sdkDestSrc = join(sdkDestDir, "src");
      await copyDirectory(sdkSrcDir, sdkDestSrc);
    }

    // Copy SDK package.json
    const sdkPackageJson = join(sourceSdkDir, "package.json");
    if (await fileExists(sdkPackageJson)) {
      const content = await readFile(sdkPackageJson);
      await writeFile(join(sdkDestDir, "package.json"), content);
    }

    // Copy SDK README.md if it exists
    const sdkReadme = join(sourceSdkDir, "README.md");
    if (await fileExists(sdkReadme)) {
      const content = await readFile(sdkReadme);
      await writeFile(join(sdkDestDir, "README.md"), content);
    }

    log("");
    log(`✓ Architect skill installed successfully!`);
    log("");
    log(`Installation location:`);
    log(`  ${paths.skillDir}`);
    log("");
    log(`SDK available at:`);
    log(`  ${paths.sdkDir}`);
    log("");
    log(`Next steps:`);
    log(`  1. Create a workflow script using the template:`);
    log(`     ${paths.templateFile}`);
    log("");
    log(`  2. Run your script with:`);
    log(`     npx tsx your-workflow.ts`);
    log("");
    log(`State is persisted to:`);
    log(`  .architect/workspaces/default/session.json`);
    log("");
    log(`To reset state, delete the .architect directory.`);

    return {
      success: true,
      paths: {
        targetBase,
        skillDir: paths.skillDir,
        sdkDir: paths.sdkDir,
      },
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    return {
      success: false,
      error: `Installation failed: ${errorMessage}`,
    };
  }
}

// Export source directory getters for testing
export { getSourceSkillDir, getSourceSdkDir, directoryExists, fileExists };
