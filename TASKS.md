# Architect Dynamic Swarm — v0 Task Breakdown

Use this alongside `PLAN.md`. This file is the executable, ordered task list for implementing **v0**. Avoid implementing post‑v0 roadmap items.

---

## 0) One-time decisions (blockers)

- [ ] Confirm v0 scope + explicitly decline non-goals while implementing (no Redis, no custom tool framework beyond SDK, no extra abstraction layers).
- [ ] Confirm canonical naming everywhere:
  - [ ] Project name string used in docs/CLI output (e.g., `architect`).
  - [ ] SDK package name (plan uses `@shlomo/architect`) and whether it stays scoped.
  - [ ] Skill package name (npm `name`) and the CLI bin name (e.g., `architect-skill` vs `architect`).
- [ ] Confirm module format choices:
  - [ ] ESM vs CJS for packages and bins.
  - [ ] TypeScript build strategy (`tsc` to `dist/` vs shipping TS + `tsx`).
- [ ] Confirm how `npx` will be invoked for install/uninstall/doctor:
  - [ ] `npx <github-repo-or-local-path> install ...` must work per `PLAN.md`.
  - [ ] Decide whether the **repo root** exposes the bin (recommended for GitHub `npx`), or whether users must target a subpackage path.
- [ ] Confirm the skill installation target conventions:
  - [ ] Default install target base dir (plan recommends project-local `./.claude`).
  - [ ] Final skill path shape (plan: `<target>/skills/architect/`).
  - [ ] Decide whether to support alternate hosts (e.g., `.codex/skills`) now or defer.
- [ ] Confirm SDK availability strategy after skill install (no npm publish):
  - [ ] Decide where the SDK code lives under the target (plan suggests copy approach).
  - [ ] Decide how workflow scripts resolve `import { Agent } from "@shlomo/architect"` after install:
    - [ ] Ensure Node module resolution works from the script location (e.g., via `<target>/node_modules/@shlomo/architect` or similar).
    - [ ] Alternatively, switch the template to a stable relative import and document it (only if you intentionally diverge from `PLAN.md`).
- [ ] Confirm state persistence conventions:
  - [ ] Default state dir: `./.architect/workspaces/<workspaceKey>/session.json`.
  - [ ] `workspaceKey` env var name and default (plan: `ARCHITECT_WORKSPACE_KEY ?? "default"`).
  - [ ] State file override env var (plan: `ARCHITECT_SESSION_FILE`).
- [ ] Decide what to do with existing `poc/`:
  - [ ] Keep as historical reference (and exclude from workspace), or
  - [ ] Migrate content into the new structure and delete `poc/` once parity is reached.

---

## 1) Milestone 0 — Repo scaffold (workspace + structure)

### 1.1 Workspace root

- [x] Add `pnpm-workspace.yaml` at repo root.
  - [x] Include workspace globs for `sdk`, `skills/*`, and any other packages you introduce.
- [x] Add root `package.json` (workspace root).
  - [x] Define workspace scripts:
    - [x] `pnpm -r typecheck`
    - [x] `pnpm -r build` (optional; align with chosen build strategy)
  - [x] Add dev tooling dependencies (at root or per package) consistent with the chosen build strategy.
- [x] Add root `tsconfig.json` (base config).
  - [x] Standardize `target`, `module`, `moduleResolution`, `strict`, and `types`.
  - [x] Decide whether packages extend the root tsconfig or each package is self-contained.
- [x] Add root `.gitignore`.
  - [x] Ignore `node_modules/`, `dist/`, `*.tsbuildinfo`.
  - [x] Ignore v0 state dirs: `/.architect/` (and any other state path you implement).
  - [x] Ignore local skill install dirs if you expect them to be created in-repo (e.g., `/.claude/`).
- [x] Consolidate lockfiles:
  - [x] Move/merge `poc/pnpm-lock.yaml` to repo root (or regenerate at root).
  - [x] Ensure a single lockfile drives the workspace install.

### 1.2 Target directory layout (create folders + placeholders)

- [ ] Create `sdk/` package folder.
  - [ ] Create `sdk/src/`.
- [ ] Create `skills/architect/` package folder.
  - [ ] Create `skills/architect/src/`.
  - [ ] Create `skills/architect/skill/`.
  - [ ] Create `skills/architect/skill/references/`.
  - [ ] Create `skills/architect/skill/assets/`.
- [ ] Create `examples/` folder.
- [ ] Create `docs/` folder.

### 1.3 Migrate existing POC assets (if keeping parity with current repo)

- [ ] Decide which existing files are kept verbatim vs migrated:
  - [ ] `poc/examples/*` → `examples/*` (update imports/usage).
  - [ ] `poc/artitect-dynamic-swarm.md` → keep under `poc/` or move to a canonical docs path.
  - [ ] `poc/index.ts` → either delete or convert into a workspace example/doctor script.
- [ ] If migrating examples:
  - [ ] Add `examples/README.md` (port from `poc/examples/README.md` and update paths).
  - [ ] Ensure each migrated example uses the new workspace layout and dependency resolution.

---

## 2) Milestone 1 — v0 SDK package (`sdk/`)

### 2.1 Package scaffolding

- [ ] Create `sdk/package.json`.
  - [ ] Set `name` to the intended import path (plan: `@shlomo/architect`).
  - [ ] Add dependency on `@anthropic-ai/claude-agent-sdk`.
  - [ ] Add `types` + `exports` fields consistent with ESM/CJS choice.
  - [ ] Add `scripts`:
    - [ ] `typecheck` (tsc noEmit)
    - [ ] `build` (if you build)
- [ ] Add `sdk/tsconfig.json` if using per-package configs.
- [ ] Add `sdk/README.md` (keep short; focus on v0 API + env vars + state file path + reset story).

### 2.2 Define state file schema + file IO utilities

- [ ] Create a minimal state model (TypeScript types) for persisted notebook semantics:
  - [ ] `workspaceId: string` (or decide to omit in v0 if unused).
  - [ ] `agents: Record<string, { name: string; systemPrompt: string; sessionId?: string }>`
- [ ] Implement state path resolution:
  - [ ] `ARCHITECT_SESSION_FILE` override takes precedence.
  - [ ] Otherwise, compute from:
    - [ ] `ARCHITECT_WORKSPACE_KEY` (default `"default"`).
    - [ ] Base dir `./.architect/workspaces/<workspaceKey>/session.json`.
  - [ ] Sanitize `workspaceKey` (avoid path traversal / invalid filename characters).
- [ ] Implement `readState()`:
  - [ ] If file missing: return an initialized empty state object.
  - [ ] If JSON invalid: throw an actionable error (include file path).
  - [ ] If schema mismatch: either migrate minimally or throw (pick one behavior and document it).
- [ ] Implement `writeState()`:
  - [ ] Ensure parent dirs exist.
  - [ ] Write atomically (temp file + rename) to avoid corruption on interruption.
  - [ ] Pretty-print JSON (stable formatting for diffs during debugging).
- [ ] Add a small helper to compute the workspace dir path (used for “reset story”).

### 2.3 Implement the minimal `Agent` wrapper API

- [ ] Decide the public surface area for v0 (keep minimal):
  - [ ] `Agent.define(name, systemPrompt, options?)`
  - [ ] `Agent.resume(name)`
  - [ ] Instance method: `.run(prompt, options?)`
  - [ ] Decide what “options” are supported in v0 (model, allowedTools, permissionMode, etc.) vs deferred.
- [ ] Implement `Agent.define(...)`:
  - [ ] Validate `name` (non-empty; reject path separators; normalize if needed).
  - [ ] Persist agent definition into state (at least `name` + `systemPrompt`).
  - [ ] Decide collision behavior:
    - [ ] Overwrite existing definition, or
    - [ ] Throw if agent exists, or
    - [ ] Overwrite prompt but keep prior sessionId (explicitly chosen behavior).
  - [ ] Return an Agent instance wired to the persisted definition.
- [ ] Implement `Agent.resume(name)`:
  - [ ] Load state and assert agent exists.
  - [ ] Assert a usable `systemPrompt` exists.
  - [ ] Return an Agent instance with `resume` set if `sessionId` exists.
  - [ ] Provide an actionable error if the agent is not defined yet (tell the user to run `Agent.define(...)` first).
- [ ] Implement `Agent.run(prompt, ...)`:
  - [ ] Build a `query()` invocation that:
    - [ ] Sets `options.systemPrompt` consistently (from persisted definition).
    - [ ] Uses `options.resume` when a `sessionId` is present.
    - [ ] Uses a default model (pick and document; plan examples use `"haiku"`).
  - [ ] Stream-handle SDK messages:
    - [ ] Capture `session_id` from the initial system message (`type: "system", subtype: "init"`).
    - [ ] Collect assistant text blocks into a single string result (or expose a streaming callback; pick one for v0).
    - [ ] Handle `result` messages and surface errors meaningfully.
  - [ ] Persist updated `sessionId` back into state after a successful run.
  - [ ] Ensure partial failures don’t clobber a good prior sessionId unless explicitly intended.
- [ ] Decide how to expose output:
  - [ ] Return the collected assistant text.
  - [ ] Optionally provide a helper to print blocks to stdout (especially useful in examples).

### 2.4 SDK convenience utilities (only proven patterns)

- [ ] Add a helper for “print assistant text blocks” that matches the SDK message structure.
- [ ] Add a helper for “capture session id” from a query stream (reuse inside Agent.run).
- [ ] Add a helper for “run multiple queries in parallel” (thin wrapper around `Promise.all` + ergonomics).
- [ ] Re-export `query()` and any types needed for advanced usage (without adding extra abstractions).

### 2.5 Optional: `runner.ts` (only if you keep it minimal)

- [ ] Decide whether v0 includes `sdk/src/runner.ts`.
- [ ] If yes:
  - [ ] Implement a small `runScript()` helper that:
    - [ ] Runs a TS script via `tsx` (or in-process).
    - [ ] Normalizes error messages and exit codes.
    - [ ] Is usable by the skill `doctor` command.

---

## 3) Milestone 1 — Skill installer package (`skills/architect/`)

### 3.1 Package scaffolding

- [ ] Create `skills/architect/package.json`.
  - [ ] Add a `bin` entry (plan: `architect-skill`) pointing to the compiled JS (or runtime TS entry) for the CLI.
  - [ ] Ensure published/packed files include `skill/**` payload and any runtime code needed.
  - [ ] Ensure dependencies include what the CLI needs (avoid pulling in large frameworks).
- [ ] Add `skills/architect/tsconfig.json` if needed.
- [ ] Implement CLI entrypoint `skills/architect/src/cli.ts`.
  - [ ] Add subcommands: `install`, `uninstall`, `doctor`.
  - [ ] Decide whether to add `reset` now (optional) or leave reset as “delete workspace dir” guidance only.

### 3.2 CLI argument contract (keep stable)

- [ ] Define CLI usage strings and make them consistent across docs:
  - [ ] `install --target <path>`
  - [ ] `uninstall --target <path>`
  - [ ] `doctor --target <path>`
- [ ] Decide what `--target` means:
  - [ ] Base directory that contains `skills/` (plan suggests `./.claude`).
  - [ ] Ensure commands derive:
    - [ ] Skill dir path: `<target>/skills/architect/`
    - [ ] Any SDK/runtime dir path: `<target>/...` (based on your SDK availability strategy)
- [ ] Decide default `--target` value for v0 and implement it (plan recommends project-local).

### 3.3 Implement `install`

- [ ] Implement target path resolution:
  - [ ] Accept relative paths and resolve to absolute.
  - [ ] Create `<target>` if missing (or require it; choose behavior and document it).
- [ ] Copy skill payload:
  - [ ] Copy `skills/architect/skill/**` → `<target>/skills/architect/**`.
  - [ ] Preserve directory structure and file permissions where relevant.
- [ ] Make SDK available post-install (per chosen approach):
  - [ ] Copy built SDK output (or source) to the target location.
  - [ ] Ensure `import { Agent } from "@shlomo/architect"` works from workflow scripts run under the target.
  - [ ] Ensure required runtime dependencies are available (Agent SDK, tsx, typescript) without requiring npm publish.
    - [ ] If you install deps into `<target>`: define how (npm/pnpm) and where (`<target>/package.json` + `<target>/node_modules`).
    - [ ] If you avoid installing deps: define the expectation (project already has deps) and encode it in `doctor`.
- [ ] Print post-install next steps:
  - [ ] Where the skill was installed.
  - [ ] How to run the workflow template script via `npx tsx ...`.
  - [ ] Where session state will be stored (`./.architect/...`).

### 3.4 Implement `uninstall`

- [ ] Remove `<target>/skills/architect/` safely.
  - [ ] If dir missing: treat as no-op and print a clear message.
  - [ ] If dir exists: delete recursively.
- [ ] Remove SDK/runtime payload if installed by `install`.
  - [ ] Avoid deleting user data you didn’t create (be conservative).
- [ ] Print what was removed and what was intentionally left behind (e.g., `.architect` state).

### 3.5 Implement `doctor`

- [ ] Validate runtime prerequisites:
  - [ ] Node present and version acceptable.
  - [ ] `npx` works (or at least `node` can run the bin).
  - [ ] `tsx` availability in the expected location.
  - [ ] `@anthropic-ai/claude-agent-sdk` resolvable where the workflow script will run.
- [ ] Validate skill payload presence:
  - [ ] `<target>/skills/architect/SKILL.md` exists.
  - [ ] Template and references exist.
- [ ] Optional (but matches plan acceptance intent): run a smoke test script.
  - [ ] Decide the smoke test location (repo `examples/01-hello.ts` vs a tiny script installed into `<target>`).
  - [ ] Execute it in a way that matches real usage (`npx tsx <script> "Hello"`).
  - [ ] Surface actionable errors if auth isn’t available (subscription vs API key).

---

## 4) Milestone 1 — Skill payload content (`skills/architect/skill/**`)

### 4.1 `SKILL.md` (v0)

- [ ] Write `skills/architect/skill/SKILL.md` with v0 scope:
  - [ ] Focus on: generating a workflow script + running via `npx tsx`.
  - [ ] Provide the canonical script template path (`assets/workflow-template.ts`).
  - [ ] List the minimal allowed tools (e.g., `Bash(npx:*)`, `Read`, `Write`, `Edit`).
  - [ ] Explicitly state: Redis channels + advanced orchestration are roadmap items (not in v0).
  - [ ] Explain notebook semantics succinctly:
    - [ ] State file location and env overrides.
    - [ ] “Re-using the same agent name resumes prior context automatically.”
    - [ ] Reset story (delete workspace dir or run reset if you add it).
  - [ ] Include the “Script 1 / Script 2” example using `Agent.define(...)` then `Agent.resume("planner")`.

### 4.2 References

- [ ] Add `skills/architect/skill/references/QUICKSTART.md`.
  - [ ] How to install (`npx ... install --target ...`).
  - [ ] How to run the template via `npx tsx`.
  - [ ] Where state is stored and how to reset.
  - [ ] Troubleshooting for missing auth / missing deps.
- [ ] Add `skills/architect/skill/references/PATTERNS.md`.
  - [ ] “Define once / resume later” pattern.
  - [ ] Parallel queries pattern (if provided by SDK helpers).
  - [ ] Minimal guidance for iterating on scripts (edit → run → observe).

### 4.3 Assets

- [ ] Add `skills/architect/skill/assets/workflow-template.ts`.
  - [ ] Import from the SDK the way v0 intends (package import or relative import).
  - [ ] Demonstrate:
    - [ ] `Agent.define(...)` and `.run(...)`.
    - [ ] How to pass user-provided prompt (argv/env).
    - [ ] How to print output.
  - [ ] Keep it short and canonical; avoid multiple competing templates.

---

## 5) Examples (repo-level runnable scripts)

### 5.1 v0 “hello” example (required by acceptance criteria)

- [ ] Create `examples/01-hello.ts`.
  - [ ] Accept an argv prompt (e.g., `process.argv[2]`) with a default.
  - [ ] Use `Agent.define(...)` with a simple system prompt and run the user prompt.
  - [ ] Print assistant output deterministically (using SDK helper if present).
- [ ] Add `examples/README.md` with the canonical commands:
  - [ ] `pnpm install`
  - [ ] `npx tsx examples/01-hello.ts "Hello"`

### 5.2 Notebook semantics smoke scripts (recommended)

- [ ] Add `examples/02-define-planner.ts`:
  - [ ] Defines `planner` and runs a prompt that seeds memory (e.g., “remember X”).
- [ ] Add `examples/03-resume-planner.ts`:
  - [ ] Resumes `planner` and asks it to recall the seeded memory.
- [ ] Ensure these scripts operate correctly across separate process runs using the persisted `session.json`.

### 5.3 Optional: migrate/curate existing POC examples

- [ ] Decide which `poc/examples/*` remain valuable in v0.
- [ ] Move selected examples to `examples/` and update:
  - [ ] Imports (use `@shlomo/architect` re-exports where appropriate).
  - [ ] Paths in README.
  - [ ] Model IDs and tooling options only as needed for demo quality.

---

## 6) Docs (v0 + roadmap documentation only)

- [ ] Add `docs/ROADMAP.md`.
  - [ ] Copy the post‑v0 roadmap bullets from `PLAN.md` and keep them concise.
  - [ ] Add a top note: “Do not implement in v0.”
- [ ] Decide where `poc/artitect-dynamic-swarm.md` lives long-term:
  - [ ] Keep under `poc/` as a source document, or
  - [ ] Move/rename into `docs/` and update references.

---

## 7) Acceptance criteria verification (must pass before stopping)

### 7.1 Fresh clone / dev workflow

- [ ] `pnpm install` at repo root succeeds.
- [ ] `pnpm -r typecheck` succeeds.
- [ ] `npx tsx examples/01-hello.ts "Hello"` succeeds and prints assistant output.

### 7.2 Skill install via `npx` (no npm publish required)

- [ ] Verify the intended invocation works:
  - [ ] `npx <github-repo-or-local-path> install --target ./.claude`
- [ ] Confirm expected files exist after install:
  - [ ] `./.claude/skills/architect/SKILL.md`
  - [ ] `./.claude/skills/architect/references/QUICKSTART.md`
  - [ ] `./.claude/skills/architect/assets/workflow-template.ts`
- [ ] Run `doctor` against the same target and ensure it passes.

### 7.3 Notebook semantics across runs

- [ ] Run Script 1 (define) and confirm state file creation:
  - [ ] `./.architect/workspaces/default/session.json` exists (or overridden path is used).
  - [ ] `session.json` includes the agent definition and a `sessionId` after first run.
- [ ] Run Script 2 (resume) and confirm it resumes prior context without manual session IDs.
  - [ ] Confirm the same agent name is used and the stored `sessionId` is applied.
- [ ] Reset story works:
  - [ ] Manual: deleting the workspace directory makes the next run start fresh, or
  - [ ] CLI: `architect reset` works (only if you implement it).

---

## 8) “Stop here” checklist (explicit v0 boundary)

- [ ] No Redis dependency introduced.
- [ ] No new tool registry / MCP wiring introduced beyond what the SDK already supports.
- [ ] No additional orchestration abstraction layer (`Channel/Workflow/Inspector`) beyond the minimal `Agent` wrapper.
- [ ] Roadmap captured only in `docs/ROADMAP.md`.

