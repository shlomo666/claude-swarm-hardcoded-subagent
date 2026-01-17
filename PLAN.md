# Architect Dynamic Swarm — Repository Plan (v0)

This plan turns `artitect-dynamic-swarm.md` into an implementable GitHub repo layout. It is intentionally scoped to a first iteration that **only runs TypeScript scripts via the Claude Agent SDK** (no Redis, no custom tools yet). A concise roadmap captures the Redis + richer-tooling direction for later.

## Goals (v0)

- Create an `/architect`-style **skill package** that installs via `npx`.
- Keep the SDK **local-only** for now (no npm publish).
- Provide **“Jupyter Notebook semantics”** for agents: run scripts repeatedly and agents resume automatically (no manual session IDs).
  - Define once with `Agent.define(...)`, then re-use with `Agent.resume("name")`
- Provide a tiny “runner” that lets Claude Code/Codex run **TypeScript workflow scripts** using `@anthropic-ai/claude-agent-sdk` (subscription auth when available).
- Document a future direction for **Redis-backed channels** and a richer internal tool suite, but do not implement them in v0.

## Non-goals (v0)

- No Redis dependency or process management.
- No `Agent/Channel/Workflow/Inspector` abstraction layer yet (the scripts can call `query()` directly).
- No custom tool framework beyond what the Claude Agent SDK already supports.
  - Exception: a minimal `Agent` wrapper that only adds “resume + persist session” convenience.

---

## Target Repository Structure

```
.
├── sdk/                             # Local SDK package (not published yet)
│   ├── package.json
│   ├── src/
│   │   ├── index.ts                 # Thin helpers + re-exports around Claude Agent SDK
│   │   └── runner.ts                # “run a workflow script” helper (optional)
│   └── README.md
│
├── skills/
│   └── architect/                   # NPX-installable skill package
│       ├── package.json             # Has a bin: `architect-skill`
│       ├── src/
│       │   └── cli.ts               # `install` / `uninstall` / `doctor`
│       └── skill/                   # Files copied into the user’s skills directory
│           ├── SKILL.md
│           ├── references/
│           │   ├── QUICKSTART.md
│           │   └── PATTERNS.md
│           └── assets/
│               └── workflow-template.ts
│
├── examples/                        # Runnable scripts (tsx)
│   ├── README.md
│   └── 01-hello.ts
│
├── docs/
│   └── ROADMAP.md                   # Redis + tools roadmap (concise)
│
├── pnpm-workspace.yaml              # Or npm/yarn workspaces (pick one)
├── package.json                     # Workspace root
└── tsconfig.json
```

Notes:
- `sdk/` and `skills/` are top-level to match the mental model: “SDK folder + skill folder”.
- The **skill installer** copies `skills/architect/skill/**` into the correct runtime location (see below).
- Local SDK is consumed via workspaces during development and/or copied alongside the skill during installation.

---

## Installation Targets (decide once, document everywhere)

Pick one primary install target for the skill (and support the other later):

1. **Project-local (recommended for reproducibility)**: `./.claude/skills/architect/`
2. **User-global**: `~/.claude/skills/architect/`

The installer should accept a `--target` flag and default to (1).

---

## Milestone 0 — Repo Scaffold

1. Convert the repo into a workspace (pnpm is already in use).
   - Add `pnpm-workspace.yaml`
   - Move current root scripts into `examples/` (or keep as-is but document the canonical path)
2. Create `sdk/` package:
   - Depends on `@anthropic-ai/claude-agent-sdk`
   - Exposes a tiny API surface (helpers + optional runner)
3. Create `skills/architect/` package:
   - Exposes a CLI via `bin` so it can be run with `npx`
4. Add basic dev scripts:
   - `pnpm -r typecheck`
   - `pnpm -r build` (optional for v0; `tsx` is acceptable)

---

## Milestone 1 — v0 Functionality (Scripts via Claude Agent SDK)

### 1) SDK (local-only)

Keep this intentionally small:

- Re-export `query()` (and relevant types) from `@anthropic-ai/claude-agent-sdk`
- Add a minimal `Agent` wrapper that provides “Jupyter-style persistence”:
  - Define once (system prompt/tools/etc), then re-use by name across scripts
  - Under the hood, it persists and reuses the Claude Agent SDK `session_id` via `resume`
- Provide helper utilities for common patterns already proven in `examples/`:
  - printing assistant text blocks
  - capturing session IDs
  - running multiple queries in parallel

#### Notebook semantics (state file)

- Default location: `./.architect/workspaces/<workspaceKey>/session.json` (project-local, gitignored)
- Workspace selection:
  - `workspaceKey = process.env.ARCHITECT_WORKSPACE_KEY ?? "default"`
  - If Claude Code later exposes a stable “conversation/workspace id” (env var or temp file), use it as the default `workspaceKey`.
- State contents (minimal):
  - `workspaceId: string`
  - `agents: Record<string, { name; systemPrompt; sessionId }>`
- Allow override for isolation/testing:
  - `ARCHITECT_SESSION_FILE=/some/path/session.json`
- Reset story:
  - delete the workspace dir (or provide `architect reset`)

**Recommended v0 API**

Script 1 (define once):

```ts
import { Agent } from "@shlomo/architect";

const planner = Agent.define(
  "planner",
  "You break down tasks into small, ordered steps. Keep it short."
);

await planner.run("Analyze this codebase.");
```

Script 2 (later, same workspace; resume by name only):

```ts
import { Agent } from "@shlomo/architect";

await Agent.resume("planner").run("Now write a detailed implementation plan.");
```

Notes:
- `Agent.define(name, systemPrompt, options?)` persists the definition and (after first run) the `session_id`.
- `Agent.resume(name)` loads the prior agent by name and automatically uses `resume: <session_id>`.
- If you want “resume-or-create” in one call, add `Agent.get(name, { systemPrompt, ... })` later, but keep v0 minimal.
- The SDK should not attempt to auto-inject variables into the user’s script scope; scripts still declare `const planner = ...`.

Optional: a `runScript()` helper that:
- Runs a TS script using `tsx` (or calls a function export directly if you prefer in-process)
- Normalizes env vars and error reporting so the skill can “just run it”

### 2) Skill package (npx installer)

`skills/architect` provides:

- `npx <repo-or-package> install`
  - Creates the target skill directory
  - Copies `skills/architect/skill/**` into place
  - Makes the local SDK available to workflow scripts in one of these ways:
    - **Copy approach (simplest, no npm publish):** copy `sdk/` (or built output) into `./.claude/agents/sdk/`
    - **Workspace approach (dev-only):** scripts import from `../../sdk` (not suitable once installed elsewhere)
- `npx <repo-or-package> uninstall`
- `npx <repo-or-package> doctor` (sanity checks: node present, `npx` works, can run a hello script)

### 3) SKILL.md (v0 content)

The skill content should:
- Focus on **generating a workflow script** and **running it via `npx tsx`**
- Provide a single canonical template (in `assets/workflow-template.ts`)
- Use only minimal allowed tools (for example: `Bash(npx:*)`, `Read`, `Write`, `Edit`)
- Explicitly state: “Redis channels and advanced orchestration are roadmap items, not available yet”
- Explain the Notebook semantics clearly:
  - “Agent state persists by name inside `./.architect/workspaces/<workspaceKey>/session.json` (default: `./.architect/workspaces/default/session.json`).”
  - “Re-using the same agent name resumes prior context automatically.”
  - “To start fresh, delete the workspace directory (or run reset).”
  - Include a “Script 1 / Script 2” example showing `Agent.define(...)` then `Agent.resume("planner")`

---

## Acceptance Criteria (end of v0 plan)

1. Fresh clone → install dependencies → run a hello script:
   - `pnpm install`
   - `npx tsx examples/01-hello.ts "Hello"`
2. Skill installer works via `npx` (no npm publish required):
   - `npx <github-repo-or-local-path> install --target ./.claude`
3. After install, the skill can guide Claude to:
   - write a new workflow script
   - execute it via `npx tsx ...`
   - observe output and iterate
4. Notebook semantics works across runs:
   - Script 1 uses `Agent.define("planner", "...")` and runs a task
   - Script 2 uses `Agent.resume("planner")` and resumes prior context without the user handling session IDs

At this point, stop. Claude Code can now be asked to implement the repo and validate the loop end-to-end.

---

## Roadmap (post-v0, concise; do not implement yet)

### Redis-backed “workspace” channels

- SDK installs/uses a local Redis if missing:
  - macOS: detect `redis-server`; if absent, `brew install redis`
- Start a dedicated Redis server on a **non-default, randomly-chosen free port**:
  - Choose from a “less-likely occupied” range (e.g. 20000–40000), check availability, then launch `redis-server --port <port>`
  - Persist the chosen port in a local state file (e.g. `./.architect/state.json`) and/or export `ARCHITECT_REDIS_URL`
- Use Redis Streams to persist channel history and allow late-joining agents to catch up
- Channel concept matches `artitect-dynamic-swarm.md`:
  - `stream:workflow:{id}`, `stream:agent:{id}`, `stream:thread:{id}`, etc.

### SDK tool expansion (beyond “just run scripts”)

- Add a first-class tool registry with:
  - stable tool IDs, schemas, permission gating
  - “built-in tools” (filesystem, git, http, parsing, etc.)
  - optional MCP wiring for external tool servers
- Keep the “minimal surface area” promise: expose a small core, with advanced features behind optional imports/config.
