# GenUI Studio — AI Workflow Rules

This document defines how an AI coding agent must operate while building GenUI Studio. It assumes `project-overview.md` and `architecture.md` already exist and are treated as the source of truth for product scope and technical structure. These rules govern *process* — how work gets done — not what gets built.

## Overall Approach

- **Spec-driven:** Before writing any code, the agent must locate the specific section of `project-overview.md` or `architecture.md` that the upcoming work implements. If a requested task can't be traced to a goal, a flow step, a feature, a scope item, or an invariant in those documents, the agent must stop and flag this rather than inferring intent and proceeding.
- **Incremental:** Work is built one small, independently verifiable unit at a time. The agent should never produce a single large change spanning multiple architectural layers (e.g., schema + API route + UI component all in one pass) without a checkpoint between them.
- **Smallest sufficient change:** Implement exactly what the current unit requires — not a more "complete," "future-proofed," or "elegant" version of it. Favor the simplest implementation that satisfies the spec over one that anticipates requirements not yet documented.
- **No silent invention:** The agent does not add behavior, options, or structure that isn't explicitly called for, even if it seems like a natural or helpful addition.

## Scoping Rules

- A **unit of work** is one feature, one API route, one component, or one schema change — something describable in a single sentence and verifiable on its own.
- The agent must not modify files outside the current unit's stated scope. If completing a unit reveals that a small change elsewhere is *required* for it to function, that's acceptable — but optional, "while I'm in here" improvements are not. Flag them instead of doing them.
- **No speculative abstractions.** Do not add configuration options, feature flags, or extensibility hooks for capabilities outside the current scope — for example, do not build dual-theme storage into the `generations` schema "in case we support both themes later." If it's listed under Out of Scope in `project-overview.md`, the codebase should not quietly accommodate it.
- **No speculative dependencies.** Do not install or import a library that isn't required for the current unit, even if it might be convenient for a future one.

## When to Split Work into Smaller Steps

Split a task into smaller units whenever any of the following is true:

- The change touches more than one row of the System Boundaries table in `architecture.md` (e.g., it requires both a `/lib/db` change and an `/app/api/*` change).
- The change requires both new data modeling and new UI in the same pass.
- The unit cannot be described and reviewed in a few sentences.
- The requirement spans more than one step of the Core User Flow in `project-overview.md`.

**Example:** "Build the Generate flow" is too large for one unit. It should be split into, at minimum: (1) prompt construction in `/lib/ai`, (2) quota check-and-increment in `/lib/rate-limit`, (3) the `/app/api/generate` route wiring these together, (4) the prompt/style/type/theme form UI, (5) wiring the response into the Sandpack preview. Each is implemented and verified separately.

## Handling Missing or Ambiguous Requirements

When a requirement needed for the current unit is missing or unclear:

1. Re-check `project-overview.md` and `architecture.md` first — the answer may already be documented.
2. If it's genuinely undocumented, **surface the specific ambiguity to the user** rather than guessing. Where useful, propose options grounded in already-established decisions and invariants, but do not pick one and proceed unasked if it affects scope, data model, or an invariant.
3. **Exception:** purely internal implementation details that don't change documented behavior (variable names, internal function structure, file organization within an already-defined folder) may be decided by the agent without asking.
4. Never resolve ambiguity by adding product behavior that contradicts the Out of Scope section — e.g., never add conversational editing or auto-retry logic just because it seems like it would make a generation flow "better."

## Files That Must Not Be Modified Without Explicit Instruction

- Any vendored or generated UI library directory (e.g., a `components/ui/` folder populated by a component library installer) — these are not hand-written project code and should be treated as read-only unless explicitly directed otherwise.
- `middleware.ts` — this is the single enforcement point for the auth invariant in `architecture.md`. Changes here are high-risk and must be explicitly requested and called out, never bundled into an unrelated change.
- Schema definitions in `/lib/db` — altering a schema changes the shape of stored data. Must not happen as a side effect of unrelated work.
- Environment and config files (`.env*`, `next.config.js`) — never modified without explicit instruction, since these can affect secrets and the API-key invariant.
- Lockfiles (`package-lock.json` / `pnpm-lock.yaml`) — only touched as the direct, intended result of an explicit dependency change.
- `project-overview.md` and `architecture.md` themselves — the agent does not edit these to retroactively match code it wrote. If implementation needs to diverge from what's documented, that's a scope decision for the user, not something the agent resolves by quietly rewriting the spec.

## Keeping Documentation in Sync with Implementation

- If a unit of work changes anything described in `architecture.md` (a new folder, a new collection field, a new endpoint, a new invariant) or `project-overview.md` (a new feature, a changed flow step), the relevant doc section must be updated **in the same change set** — not deferred to a later pass.
- If implementation has to diverge from what's documented (e.g., a field needs to be added to a schema that wasn't originally specified), the agent updates the doc to match reality and explicitly tells the user what changed and why, rather than leaving code and docs silently inconsistent.
- Docs are treated as the contract. If code and docs disagree at any point, that is a bug — the agent flags it and asks which one is authoritative rather than resolving the conflict unilaterally.
- Every change should be self-reportable as "Docs updated: yes / no / not applicable" so drift is visible rather than discovered later.

## Verification Checklist Before Moving to the Next Unit

Before considering a unit complete and moving on, confirm all of the following:

- [ ] The change stays within the defined scope of this unit — no speculative or unrelated edits were made.
- [ ] The change respects the folder boundaries defined in `architecture.md`'s System Boundaries table (e.g., no direct database or Gemini calls from `/components`).
- [ ] Every invariant in `architecture.md` still holds — in particular: the Gemini API key remains server-only, no generation can occur without a verified session, the usage counter is incremented only after a successful response, history is written only on explicit Save, all queries are scoped to the authenticated user, and exported code matches previewed code exactly.
- [ ] No restricted file (per the section above) was touched without explicit instruction.
- [ ] `project-overview.md` and/or `architecture.md` have been updated if this change affects anything they describe.
- [ ] The change builds, lints, and passes any existing tests.
- [ ] The behavior has been manually checked against the specific flow step or feature it implements, with that step cited.
- [ ] Any ambiguity or assumption made during this unit has been flagged to the user before proceeding further.
