# Architect Dynamic Swarm — Post-v0 Roadmap

> **Note:** Do not implement these features in v0. This document captures the planned direction for future iterations.

---

## Redis-backed "workspace" channels

- SDK installs/uses a local Redis if missing:
  - macOS: detect `redis-server`; if absent, `brew install redis`
- Start a dedicated Redis server on a **non-default, randomly-chosen free port**:
  - Choose from a "less-likely occupied" range (e.g. 20000–40000), check availability, then launch `redis-server --port <port>`
  - Persist the chosen port in a local state file (e.g. `./.architect/state.json`) and/or export `ARCHITECT_REDIS_URL`
- Use Redis Streams to persist channel history and allow late-joining agents to catch up
- Channel concept matches `artitect-dynamic-swarm.md`:
  - `stream:workflow:{id}`, `stream:agent:{id}`, `stream:thread:{id}`, etc.

---

## SDK tool expansion (beyond "just run scripts")

- Add a first-class tool registry with:
  - stable tool IDs, schemas, permission gating
  - "built-in tools" (filesystem, git, http, parsing, etc.)
  - optional MCP wiring for external tool servers
- Keep the "minimal surface area" promise: expose a small core, with advanced features behind optional imports/config.

---

## Current v0 Boundaries

For reference, v0 explicitly excludes:

- No Redis dependency or process management
- No `Agent/Channel/Workflow/Inspector` abstraction layer (scripts call `query()` directly via the minimal `Agent` wrapper)
- No custom tool framework beyond what the Claude Agent SDK already supports

See [PLAN.md](../PLAN.md) for the complete v0 specification.
