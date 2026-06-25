# GenUI Studio — Architecture

## Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend / Presentation | Next.js (React, App Router) | Renders the UI: prompt input, style/component-type/theme selectors, preview pane, history page. |
| Styling (app itself) | Tailwind CSS | Styles GenUI Studio's own interface — separate from the Tailwind classes the AI generates as output. |
| Application / API | Next.js Route Handlers | Server-side logic: auth verification, prompt construction, rate-limit enforcement, calling Gemini, reading/writing MongoDB. The only layer permitted to talk to the database or the AI provider. |
| AI Generation | Gemini 3.5 Flash (Google) | Generates React + Tailwind component code from the user's prompt, design style, component type, and theme. |
| Live Preview | Sandpack (`@codesandbox/sandpack-react`) | Compiles and renders the generated code client-side, in a sandboxed iframe, isolated from the host app. |
| Authentication | Clerk | Handles signup/login via Google OAuth and email/password; issues and verifies session tokens. |
| Database | MongoDB | Stores saved generation history and per-user daily usage counters. |

## System Boundaries

Each folder owns a single, non-overlapping responsibility. Nothing outside the listed owner is permitted to perform that responsibility directly.

| Folder / Module | Owns | Must Not Do |
|---|---|---|
| `/app/(pages)` — e.g. `/app/generate`, `/app/history` | Page-level layout and composition of UI components. | Must not call MongoDB or Gemini directly; must go through `/app/api/*`. |
| `/app/api/generate` | Validates the session, checks the daily quota, builds the prompt, calls Gemini, returns code, increments the usage counter on success. | Must not write to the `generations` (history) collection. |
| `/app/api/history` | Reads a user's saved generations (GET); creates a new saved generation on explicit Save (POST). | Must not call Gemini or touch the usage/quota collection. |
| `/app/api/usage` | Returns the current day's remaining quota for the authenticated user, for UI display. | Read-only — must not increment or modify usage records. |
| `/components/ui` | Shared presentational components (buttons, selectors, layout primitives). | Must not contain data-fetching, business logic, or direct API calls. |
| `/components/preview` | Wraps Sandpack and renders generated code. | Must not call Gemini or the database — receives code purely as a prop. |
| `/lib/ai` | All Gemini API interaction: client setup, prompt template construction, the few-shot accessible-pattern library, the accessibility checklist instructions. | Must not be imported by any client-side component (server-only). |
| `/lib/db` | MongoDB connection management and all schema/query definitions for `generations` and `usage`. | Must not be imported by any client-side component (server-only). |
| `/lib/rate-limit` | Daily quota check-and-increment logic, called only from `/app/api/generate`. | Must not be called from any route other than `/app/api/generate`. |
| `middleware.ts` | Enforces Clerk authentication on all protected routes and pages before they execute. | Must not contain business logic beyond auth/redirect decisions. |

## Storage Model

| Store | Used for | Examples | Notes |
|---|---|---|---|
| MongoDB — `generations` collection | Durable, user-saved component history. | `{ userId, prompt, style, componentType, theme, code, createdAt }` | A document is created only when a user explicitly clicks Save. Never written by the generate endpoint. |
| MongoDB — `usage` collection | Per-user, per-day generation counters for rate limiting. | `{ userId, date, count }` | Keyed on `(userId, date)`. Incremented only after a successful Gemini response. Resets implicitly each new UTC day via the date key. |
| File storage | Not used in v1. | — | Downloaded components are generated client-side on demand from code already returned to the browser; no files are persisted server-side. |
| Cache | Not used in v1 at the application level. | — | Gemini's own provider-side prompt caching may be used later to reduce input-token cost on the repeated system prompt and few-shot examples, but this requires no caching infrastructure of our own. |

## Auth and Access Model

- All authentication is handled by Clerk (Google OAuth and email/password). GenUI Studio never stores passwords or manages OAuth handshakes itself.
- `middleware.ts` protects every route that touches generation or history — `/generate`, `/history`, `/api/generate`, `/api/history`, `/api/usage` — rejecting unauthenticated requests before any application code runs (redirect for pages, `401` for API routes).
- **Ownership model:** every document in `generations` and `usage` is tagged with the Clerk-issued `userId`. All queries are scoped server-side to the `userId` derived from the verified session — never from a client-supplied value. A user can only ever read or write their own documents; there is no shared, public, or admin-visible data model in v1.
- The Gemini API key lives only in server-side environment variables, accessed exclusively inside `/lib/ai` and called only from `/app/api/generate`. It is never sent to or reachable from the browser.

## AI and Background Task Model

- Generation is fully synchronous: the user clicks Generate, the API route calls Gemini, waits for the response, and returns it directly. There is no job queue, no background worker, and no webhook in v1 — Gemini 3.5 Flash's latency is low enough for a standard request/response cycle.
- Prompt construction (`/lib/ai/promptBuilder`) assembles, per request: static system instructions, the few-shot accessible-pattern examples relevant to the selected component type, the structured accessibility checklist, and the user's prompt, style, component type, and theme.
- Quota enforcement is two-phase: the count is **checked** before calling Gemini (reject with a clear error if the day's count is already 10), and **incremented** only after Gemini returns a successful, usable response. A network error, timeout, or malformed response leaves the quota untouched.
- There is no automated post-generation validation step (e.g., accessibility or visual checking) and no auto-retry/self-correction loop in v1 — a failed or unsatisfactory generation is surfaced to the user as-is, and the user manually triggers a fresh generation if needed.

## Invariants

Rules the codebase must never violate, regardless of feature changes:

1. **The Gemini API key must never be exposed to or callable from client-side code.** It exists only in server environment variables and is used exclusively inside server route handlers.
2. **No generation may be processed without a verified server-side Clerk session.** Auth must be checked in the route handler itself, not assumed from the presence of a UI element or a client-side flag.
3. **The daily usage counter is incremented only after a successful Gemini response — never before the call, and never on a failed or errored call.** A user must never lose quota for a request that did not actually produce usable output.
4. **A document is written to the `generations` collection only as the direct result of an explicit user Save action.** The generate endpoint itself must never write to history, regardless of how the request was triggered.
5. **Every query against `generations` or `usage` must be scoped to the authenticated user's own `userId`, derived from the verified session — never from client-supplied input.** No code path may read or modify another user's documents.
6. **The code returned to the user via Copy or Download must be identical to the code rendered in the Sandpack preview.** There is no separate transformation step between what is previewed and what is exported.
