# Architect Dynamic Swarm — v0 Task Breakdown

Use this alongside `PLAN.md`. This file is the executable, ordered task list for implementing **v0**. Avoid implementing post‑v0 roadmap items.

---

## 0) One-time decisions (blockers)

- [x] Confirm v0 scope and canonical naming: decline non-goals (no Redis, no custom tool framework beyond SDK, no extra abstraction layers). Confirm project name string for docs/CLI output (e.g., `architect`), SDK package name (`@shlomo/architect`), skill package name, and CLI bin name. Confirm ESM vs CJS for packages/bins and TypeScript build strategy (`tsc` to `dist/` vs shipping TS + `tsx`). **Decision (confirmed by implementation): No Redis, no custom tools. SDK package: `@shlomo/architect`, skill package: `@shlomo/architect-skill`, CLI bin: `architect-skill`. ESM (`type: module`) with `tsc` to `dist/`.**

- [x] Confirm npx invocation and skill installation conventions: ensure `npx <github-repo-or-local-path> install ...` works per `PLAN.md`. Decide if repo root exposes the bin or users target a subpackage. Confirm default install target base dir (`./.claude`), final skill path shape (`<target>/skills/architect/`), and whether to support alternate hosts now or defer. **Decision (confirmed by implementation): Skill subpackage (`skills/architect/`) exposes bin. Default target: `./.claude`. Path: `<target>/skills/architect/`. Alternate hosts deferred.**

- [x] Confirm SDK availability strategy after skill install (no npm publish): decide where SDK code lives under target, how workflow scripts resolve `import { Agent } from "@shlomo/architect"` (via `<target>/node_modules/@shlomo/architect` or stable relative import). **Decision (confirmed by implementation): SDK copied to `<target>/skills/architect/node_modules/@shlomo/architect`. Imports resolve via node_modules path.**

- [x] Confirm state persistence conventions: default state dir `./.architect/workspaces/<workspaceKey>/session.json`, `ARCHITECT_WORKSPACE_KEY` env var (default `"default"`), `ARCHITECT_SESSION_FILE` override. Decide what to do with existing `poc/` (keep as reference or migrate and delete). **Decision (confirmed by implementation): State at `.architect/workspaces/<key>/session.json`. Env vars supported. No `poc/` directory exists in repo (nothing to migrate).**

---

## 1) Milestone 0 — Repo scaffold (workspace + structure)

- [x] 1.1 Workspace root: Add `pnpm-workspace.yaml` with workspace globs for `sdk`, `skills/*`. Add root `package.json` with workspace scripts (`pnpm -r typecheck`, `pnpm -r build`) and dev tooling dependencies. Add root `tsconfig.json` (base config with standardized `target`, `module`, `moduleResolution`, `strict`, `types`). Add root `.gitignore` ignoring `node_modules/`, `dist/`, `*.tsbuildinfo`, `/.architect/`, `/.claude/`. Consolidate lockfiles to repo root.

- [x] 1.2 Target directory layout: Create `sdk/` and `sdk/src/`. Create `skills/architect/`, `skills/architect/src/`, `skills/architect/skill/`, `skills/architect/skill/references/`, `skills/architect/skill/assets/`. Create `examples/` and `docs/` folders.

- [x] 1.3 Migrate existing POC assets: Decide which files are kept verbatim vs migrated (`poc/examples/*` → `examples/*`, `poc/artitect-dynamic-swarm.md` location, `poc/index.ts` fate). If migrating examples, add `examples/README.md` and ensure each migrated example uses the new workspace layout and dependency resolution.

---

## 2) Milestone 1 — v0 SDK package (`sdk/`)

- [x] 2.1 SDK package scaffolding: Create `sdk/package.json` with `name` set to `@shlomo/architect`, dependency on `@anthropic-ai/claude-agent-sdk`, `types` + `exports` fields, and scripts (`typecheck`, `build`). Add `sdk/tsconfig.json` if using per-package configs. Add `sdk/README.md` focusing on v0 API, env vars, state file path, and reset story.

- [x] 2.2 Define state file schema and file IO utilities: Create minimal state model types for persisted notebook semantics (`workspaceId`, `agents` record with `name`, `systemPrompt`, `sessionId`). Implement state path resolution (`ARCHITECT_SESSION_FILE` override, then compute from `ARCHITECT_WORKSPACE_KEY` + base dir, sanitize `workspaceKey`). Implement `readState()` (handle missing file, invalid JSON, schema mismatch). Implement `writeState()` (ensure parent dirs, atomic write via temp file + rename, pretty-print JSON). Add workspace dir path helper for reset story.

- [x] 2.3 Implement minimal Agent wrapper API: Define public surface (`Agent.define(name, systemPrompt, options?)`, `Agent.resume(name)`, `.run(prompt, options?)`). Implement `Agent.define()` with name validation, state persistence, collision behavior decision, return Agent instance. Implement `Agent.resume()` loading state, asserting agent exists with usable systemPrompt, returning instance with resume if sessionId exists. Implement `Agent.run()` building `query()` invocation with systemPrompt, resume option, default model, stream handling (capture session_id, collect text blocks, handle result/errors), persist sessionId after success. Return collected assistant text.

- [x] 2.4 SDK convenience utilities: Add helper for "print assistant text blocks", helper for "capture session id" from query stream, helper for "run multiple queries in parallel" (`Promise.all` wrapper), re-export `query()` and needed types.

- [x] 2.5 Optional runner.ts: Decide if v0 includes `sdk/src/runner.ts`. If yes, implement `runScript()` helper that runs TS via `tsx`, normalizes errors/exit codes, is usable by skill `doctor` command. **Decision: Skipped for v0 — it's explicitly optional, and the doctor command can validate prerequisites without running actual scripts. Examples run directly via `npx tsx`.**

---

## 3) Milestone 1 — Skill installer package (`skills/architect/`)

- [x] 3.1 Skill package scaffolding: Create `skills/architect/package.json` with `bin` entry (`architect-skill`), ensure packed files include `skill/**` payload, add minimal dependencies. Add `skills/architect/tsconfig.json` if needed. Implement CLI entrypoint `skills/architect/src/cli.ts` with subcommands: `install`, `uninstall`, `doctor` (optionally `reset`).

- [x] 3.2 CLI argument contract: Define stable CLI usage strings (`install --target <path>`, `uninstall --target <path>`, `doctor --target <path>`). Define what `--target` means (base dir containing `skills/`), derive skill dir path and SDK/runtime dir path. Set default `--target` value for v0.

- [x] 3.3 Implement install command: Implement target path resolution (accept relative, resolve to absolute, create if missing). Copy skill payload (`skills/architect/skill/**` → `<target>/skills/architect/**`). Make SDK available post-install (copy SDK output, ensure imports work, handle runtime dependencies). Print post-install next steps (install location, how to run template via `npx tsx`, where state is stored).

- [x] 3.4 Implement uninstall command: Remove `<target>/skills/architect/` safely (no-op if missing, recursive delete if exists). Remove SDK/runtime payload if installed. Print what was removed and what was left behind (e.g., `.architect` state).

- [x] 3.5 Implement doctor command: Validate runtime prerequisites (Node version, `npx`, `tsx`, `@anthropic-ai/claude-agent-sdk` resolvable). Validate skill payload presence (`SKILL.md`, template, references exist). Optionally run smoke test script and surface actionable auth errors.

---

## 4) Milestone 1 — Skill payload content (`skills/architect/skill/**`)

- [x] 4.1 Write SKILL.md for v0: Focus on generating workflow script + running via `npx tsx`. Provide canonical template path (`assets/workflow-template.ts`). List minimal allowed tools (`Bash(npx:*)`, `Read`, `Write`, `Edit`). State Redis/advanced orchestration are roadmap items. Explain notebook semantics (state file location, env overrides, agent name reuse resumes context, reset story). Include Script 1/Script 2 example using `Agent.define()` then `Agent.resume("planner")`.

- [x] 4.2 Add reference docs: Create `skills/architect/skill/references/QUICKSTART.md` (install, run template, state location, reset, troubleshooting). Create `skills/architect/skill/references/PATTERNS.md` (define once/resume later, parallel queries, iterating on scripts).

- [x] 4.3 Add workflow template asset: Create `skills/architect/skill/assets/workflow-template.ts` with SDK import, demonstrating `Agent.define()` and `.run()`, passing user prompt via argv/env, printing output. Keep short and canonical.

---

## 5) Examples (repo-level runnable scripts)

- [x] 5.1 Create v0 hello example: Create `examples/01-hello.ts` accepting argv prompt with default, using `Agent.define()` with simple system prompt, printing assistant output. Add `examples/README.md` with canonical commands (`pnpm install`, `npx tsx examples/01-hello.ts "Hello"`).

- [x] 5.2 Create notebook semantics smoke scripts: Add `examples/02-define-planner.ts` (defines `planner`, runs prompt seeding memory). Add `examples/03-resume-planner.ts` (resumes `planner`, asks to recall seeded memory). Ensure scripts work across separate process runs using persisted `session.json`.

- [x] 5.3 Optional: migrate/curate POC examples: Decide which `poc/examples/*` remain valuable. Move selected examples to `examples/`, update imports to use `@shlomo/architect`, update paths in README. **Decision: No migration needed - poc/ directory does not exist in this repository. All v0 examples (01-hello.ts, 02-define-planner.ts, 03-resume-planner.ts) have been created fresh.**

---

## 6) Docs (v0 + roadmap documentation only)

- [x] 6.1 Add docs/ROADMAP.md: Copy post-v0 roadmap bullets from `PLAN.md`, add top note "Do not implement in v0".

- [x] 6.2 Decide poc/artitect-dynamic-swarm.md location: Keep under `poc/` as source document, or move/rename into `docs/` and update references. **Decision: The file does not exist in this repository. PLAN.md references it as the source concept document, but it was never included in the repo. The concepts have been fully incorporated into PLAN.md, TASKS.md, docs/ROADMAP.md, and skills/architect/skill/SKILL.md. No action needed.**

---

## 7) Acceptance criteria verification (must pass before stopping)

- [x] 7.1 Fresh clone dev workflow verification: Verify `pnpm install` at repo root succeeds, `pnpm -r typecheck` succeeds, `npx tsx examples/01-hello.ts "Hello"` succeeds and prints assistant output.

- [x] 7.2 Skill install via npx verification: Verify `npx <github-repo-or-local-path> install --target ./.claude` works. Confirm files exist: `./.claude/skills/architect/SKILL.md`, `./.claude/skills/architect/references/QUICKSTART.md`, `./.claude/skills/architect/assets/workflow-template.ts`. Run `doctor` and ensure it passes.

- [x] 7.3 Notebook semantics verification: Run Script 1 (define), confirm `./.architect/workspaces/default/session.json` created with agent definition and sessionId. Run Script 2 (resume), confirm it resumes prior context. Verify reset story works (delete workspace dir or `architect reset`).

---

## 8) "Stop here" checklist (explicit v0 boundary)

- [x] Verify v0 boundary: No Redis dependency introduced. No new tool registry/MCP wiring beyond SDK. No additional orchestration abstraction layer beyond minimal `Agent` wrapper. Roadmap captured only in `docs/ROADMAP.md`.
