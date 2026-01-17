import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { join } from "path";
import assert from "node:assert";
import { test } from "node:test";

const ROOT_DIR = join(import.meta.dirname, "..");
const LOCKFILE_PATH = join(ROOT_DIR, "pnpm-lock.yaml");

test("pnpm-lock.yaml exists at repo root", () => {
  assert.ok(existsSync(LOCKFILE_PATH), "pnpm-lock.yaml should exist at repo root");
});

test("pnpm-lock.yaml is a valid YAML file", () => {
  const content = readFileSync(LOCKFILE_PATH, "utf-8");
  // pnpm lockfiles start with a version header
  assert.ok(
    content.startsWith("lockfileVersion:"),
    "pnpm-lock.yaml should start with lockfileVersion header"
  );
});

test("only one pnpm-lock.yaml exists in the repo (excluding node_modules)", () => {
  const lockfiles: string[] = [];

  function findLockfiles(dir: string) {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        // Skip node_modules and hidden directories (except .git which we also skip)
        if (entry.name === "node_modules" || entry.name === ".git") {
          continue;
        }
        findLockfiles(fullPath);
      } else if (entry.name === "pnpm-lock.yaml") {
        lockfiles.push(fullPath);
      }
    }
  }

  findLockfiles(ROOT_DIR);

  assert.strictEqual(
    lockfiles.length,
    1,
    `Expected exactly 1 pnpm-lock.yaml, found ${lockfiles.length}: ${lockfiles.join(", ")}`
  );
  assert.strictEqual(
    lockfiles[0],
    LOCKFILE_PATH,
    "The single lockfile should be at repo root"
  );
});

test("no package-lock.json exists (npm lockfile)", () => {
  const npmLockfile = join(ROOT_DIR, "package-lock.json");
  assert.ok(
    !existsSync(npmLockfile),
    "package-lock.json should not exist - project uses pnpm"
  );
});

test("no yarn.lock exists (yarn lockfile)", () => {
  const yarnLockfile = join(ROOT_DIR, "yarn.lock");
  assert.ok(
    !existsSync(yarnLockfile),
    "yarn.lock should not exist - project uses pnpm"
  );
});

test("poc/ directory does not exist (or has no lockfile)", () => {
  const pocDir = join(ROOT_DIR, "poc");
  if (existsSync(pocDir) && statSync(pocDir).isDirectory()) {
    const pocLockfile = join(pocDir, "pnpm-lock.yaml");
    assert.ok(
      !existsSync(pocLockfile),
      "poc/pnpm-lock.yaml should not exist - lockfile should be consolidated at root"
    );
  }
  // If poc/ doesn't exist, that's fine too - test passes
  assert.ok(true);
});
