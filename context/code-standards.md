# GenUI Studio — Code Standards

> This document is the implementation reference for all developers and AI coding agents working on GenUI Studio. Every rule here is specific to this codebase. Where this document conflicts with a framework default or general best practice, this document wins.

---

## General Development

- Every module, function, and component does exactly one thing. If you cannot describe what it does in one sentence without the word "and," split it.
- No business logic in UI components. No UI logic in API routes. No database queries outside `/lib/db`.
- Nothing is built speculatively. If a feature is listed in the Out of Scope section of `project-overview.md`, no code accommodates it — no config flags, no optional parameters, no "future-ready" abstractions.
- Before adding a dependency, verify it is not already achievable with an existing package in the project. Do not install two packages that solve the same problem.
- Every new file must be traceable to a specific row in the System Boundaries table in `architecture.md`. If it is not, it needs a defined home before the file is created.
- Delete code rather than comment it out. Version control is the history.

---

## TypeScript

- `strict: true` is enabled and must never be disabled. No suppressions without a comment explaining exactly why.
- Never use `any`. Use `unknown` with a type guard, or define the correct type.
- All function parameters and return types are explicitly annotated — do not rely on inference for public-facing functions.
- Interfaces over type aliases for object shapes. Types for unions, intersections, and primitives.
- All shared types live in `/types`. No inline type definitions that are used in more than one file.
- Enums are avoided — use `as const` objects with a derived union type instead.
- All async functions return `Promise<T>` with a named type — never `Promise<any>`.
- `null` and `undefined` are handled explicitly. No implicit coercion.

```typescript
// Correct
export type DesignStyle =
  | "neumorphism"
  | "material"
  | "flat"
  | "brutalism"
  | "glassmorphism"
  | "skeuomorphism";

export type ComponentType =
  | "button"
  | "navbar"
  | "card"
  | "modal"
  | "input"
  | "dropdown";

export type Theme = "light" | "dark";

// Correct
interface GenerationRequest {
  prompt: string;
  style: DesignStyle;
  componentType: ComponentType;
  theme?: Theme;
}
```

---

## Next.js

### Server vs. Client Components
- All components are Server Components by default. Add `"use client"` only when a component requires browser APIs, React state, or event handlers.
- Never mark a component `"use client"` just because it is convenient. Push client boundaries to the leaves of the component tree.
- Never import `/lib/db`, `/lib/ai`, or `/lib/rate-limit` from a Client Component. These are server-only modules.
- Add `import "server-only"` at the top of every file in `/lib/db`, `/lib/ai`, and `/lib/rate-limit` to enforce this at the module level.

### Route Handlers
- Every route handler in `/app/api/*` verifies the Clerk session as its absolute first operation — before any other logic runs.
- Route handlers return a consistent response envelope (see API Design section).
- Route handlers are thin: auth check → call a service or lib function → return response. No business logic written inline inside the handler.
- All route handlers are explicitly typed with `NextRequest` and return `NextResponse`.

### Data Fetching
- Fetch on the server whenever possible — pass data as props to Client Components rather than fetching inside them.
- Never call `/app/api/*` routes from Server Components. Import the underlying lib function directly instead.
- Use `loading.tsx` and `error.tsx` files at the route segment level rather than wrapping every page in manual suspense and error boundaries.

### Middleware
- `middleware.ts` contains only authentication and redirect logic. No business rules, no database calls, no logging beyond what Clerk provides.
- Protected routes: `/generate`, `/history`, `/app/api/generate`, `/app/api/history`, `/app/api/usage`. Any new route that touches user data is added to this list immediately.

---

## React

### Component Structure
```typescript
// Order within every component file:
// 1. Imports
// 2. Types / interfaces local to this file
// 3. Constants local to this file
// 4. Component function
// 5. Sub-components (only if tightly coupled and not reused elsewhere)
// 6. Default export
```

- One component per file. File name matches the component name in PascalCase.
- Props interfaces are named `[ComponentName]Props` and defined immediately above the component.
- Components receive only the props they actually use. Do not pass entire objects when a single field is needed.
- No direct DOM manipulation. No `document.*` or `window.*` outside of `useEffect` or utility functions.

### Hooks
- Custom hooks live in `/hooks`. Named `use[Noun]` — describing what they manage, not what they do (`useGenerationHistory`, not `useFetchHistory`).
- Hooks never fetch data and manage UI state in the same hook. Split the concerns.
- `useEffect` includes all its dependencies. No suppression of the exhaustive-deps lint rule.
- No business logic in event handlers inside components — extract to a function or hook.

### State Management
- No global state manager (Redux, Zustand, etc.) unless a specific, documented need arises that React context demonstrably cannot handle.
- Server state (generated code, history, usage quota) is managed by the data-fetching layer, not manually replicated in `useState`.
- UI-only state (open/closed, selected tab, hover) lives in the component that owns it, not in a shared context.

---

## File Organization

```
/app
  /api
    /generate       → POST: auth → quota check → AI call → return code
    /history        → GET: list saved; POST: save a generation
    /usage          → GET: remaining quota for the current user
  /(auth)           → Clerk sign-in and sign-up pages
  /generate         → Main generation page
  /history          → Saved generations page
  layout.tsx        → Root layout with Clerk provider
  middleware.ts     → Auth protection — edit with explicit intent only

/components
  /ui               → Shared presentational primitives (Button, Input, Badge, etc.)
                      Read-only if populated by a component library installer.
  /preview          → Sandpack wrapper — receives generated code as a prop only
  /layout           → App-level layout components (Sidebar, Header, etc.)

/features
  /generate         → All UI components, hooks, and helpers specific to the generate flow
  /history          → All UI components and hooks specific to the history page

/lib
  /ai               → Gemini client, prompt builder, few-shot pattern library (server-only)
  /db               → MongoDB connection, collection accessors, query functions (server-only)
  /rate-limit       → Quota check and increment logic (server-only, called only from /api/generate)

/hooks              → Shared custom React hooks

/types              → All shared TypeScript interfaces and type aliases

/styles             → Global CSS, CSS custom property definitions (color tokens, radius scale)
```

- Nothing crosses these boundaries without a documented reason.
- `/features/*` modules are self-contained. A feature imports from `/components/ui`, `/hooks`, `/types`, and `/lib`, but never from another feature folder.
- `/components/ui` contains no data fetching, no business logic, and no direct API calls.

---

## Styling

### Token Usage
- All color values reference CSS custom properties from `ui-context.md` — no hardcoded hex values anywhere in the application's own UI.
- All border-radius values use the token scale (`--radius-sm` through `--radius-full`).
- The token file is `/styles/tokens.css`, imported once in the root layout. Tokens are applied via `var(--token-name)` in Tailwind's arbitrary value syntax or in `style` props.

### Tailwind Usage
- Tailwind utility classes for layout, spacing, typography, and flex/grid structure.
- Design-style-specific visual effects (box shadows for neumorphism, `backdrop-filter` for glassmorphism, gradients for skeuomorphism) use inline `style` objects — not arbitrary-value Tailwind classes that require build-time config.
- No `@apply` in CSS files except in `styles/globals.css` for base resets. Component styles live in the JSX className, not in separate CSS files.
- Class strings longer than ~5 utilities use `clsx` or `cn` for readability. Raw template string concatenation is not used for conditional classes.

### Responsive Design
- Mobile-first. Base styles target mobile. `sm:`, `md:`, `lg:` prefixes layer up.
- Test every layout at 375px (mobile), 768px (tablet), and 1280px (desktop) minimum.
- No fixed pixel widths on layout containers. Use `max-w-*` with `w-full`.

### Accessibility (App UI)
- All interactive elements have visible focus styles using `--color-interactive-focus-ring` (`#F5820A`). The Tailwind `focus-visible:ring-2` pattern is the standard implementation.
- Keyboard navigation works for every interactive element without a mouse.
- All icon-only buttons include `aria-label`.
- Color is never the sole conveyor of information (error states include an icon or text, not just a red color change).

---

## AI Workflows

### Prompt Construction
- All prompt logic lives exclusively in `/lib/ai/promptBuilder.ts`. No prompt strings are written inline in route handlers or components.
- The system prompt, few-shot accessible-pattern library, and accessibility checklist are constants defined in `/lib/ai/patterns/`. They are never constructed at runtime from user input.
- User input (prompt text, style, componentType, theme) is injected into a fixed template — it does not modify the structure or instructions of the system prompt.
- The prompt template must always specify: output format (React + Tailwind JSX), hybrid styling rule (Tailwind for layout, inline `style` for visual effects), the few-shot accessible pattern for the selected componentType, the structured accessibility checklist, and the theme instruction if selected.

### AI Service Abstraction
- The Gemini client is initialized once in `/lib/ai/client.ts` and imported only within `/lib/ai`. No other file references the Gemini SDK directly.
- The public interface of `/lib/ai` is a single async function: `generateComponent(request: GenerationRequest): Promise<GenerationResult>`. Route handlers call this function — they do not assemble prompts or call the Gemini SDK themselves.

```typescript
// /lib/ai/index.ts — public interface only
export async function generateComponent(
  request: GenerationRequest
): Promise<GenerationResult>
```

### Validation and Error Handling
- The raw string returned by Gemini is validated before being returned to the client: confirm it is parseable JSX (contains a React return statement), contains no markdown fences (` ```jsx ``` `), and is not an error or refusal message.
- If validation fails, return a structured error — do not pass a broken or empty string to Sandpack.
- Gemini API errors (network timeout, rate limit from provider, malformed response) are caught in `/lib/ai` and re-thrown as typed application errors. Route handlers catch these and return the appropriate HTTP status.
- Never log the full prompt contents in production — it may contain sensitive user input.

---

## Authentication

- Clerk's `auth()` (Server Components and route handlers) and `useAuth()` (Client Components) are the only permitted auth mechanisms.
- Every route handler begins with:
```typescript
const { userId } = await auth();
if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
```
- `userId` used in all database queries is always sourced from the verified Clerk session — never from request body, query params, or headers supplied by the client.
- `middleware.ts` is the first line of defense. Route handlers verify auth independently as a second line of defense — never relying solely on middleware.

---

## Database

### General Rules
- All MongoDB interaction lives in `/lib/db`. No collection is accessed anywhere else.
- Every query is scoped to the authenticated `userId`. A query that could return another user's data is a bug.
- MongoDB connection is initialized once via a cached client. Never open a new connection per request.

### Collections

**`usage` collection**
```typescript
interface UsageRecord {
  userId: string;       // Clerk userId
  date: string;         // UTC date string: "YYYY-MM-DD"
  count: number;        // Incremented after each successful generation
}
// Index: { userId: 1, date: 1 }, unique: true
```
- Quota is checked with `findOne({ userId, date })` before calling Gemini.
- Quota is incremented with `findOneAndUpdate({ userId, date }, { $inc: { count: 1 } }, { upsert: true })` only after a successful Gemini response.
- The `usage` collection is never written to by the history route or the save action.

**`generations` collection**
```typescript
interface GenerationRecord {
  _id: ObjectId;
  userId: string;          // Clerk userId
  prompt: string;
  style: DesignStyle;
  componentType: ComponentType;
  theme?: Theme;
  code: string;            // The raw generated JSX string
  createdAt: Date;
}
// Index: { userId: 1, createdAt: -1 }
```
- A document is written here only as a direct result of a user clicking Save.
- The generate route never writes to this collection.
- History is returned sorted by `createdAt` descending.

---

## API Design

### Request Validation
- Every route handler validates its request body against an explicit schema before executing any logic. Use `zod` for schema validation.
- Invalid requests return `400` with a specific error message identifying the invalid field — never a generic "Bad Request."

### Response Envelope
All API routes return the same structure:
```typescript
// Success
{ success: true; data: T }

// Error
{ success: false; error: string; code?: string }
```

### HTTP Status Codes
| Situation | Status |
|---|---|
| Success | 200 |
| Resource created (save) | 201 |
| Validation error | 400 |
| Unauthenticated | 401 |
| Quota exceeded | 429 |
| Gemini provider error | 502 |
| Unexpected server error | 500 |

### Route Contracts

**`POST /api/generate`**
- Auth required. Quota checked. Gemini called. Quota incremented on success.
- Body: `{ prompt: string; style: DesignStyle; componentType: ComponentType; theme?: Theme }`
- Returns: `{ success: true; data: { code: string } }`
- Never writes to `generations`.

**`POST /api/history`**
- Auth required. No AI call. No quota interaction.
- Body: `{ prompt, style, componentType, theme?, code }`
- Returns: `{ success: true; data: { id: string } }`

**`GET /api/history`**
- Auth required. Returns the authenticated user's saved generations only.
- Returns: `{ success: true; data: GenerationRecord[] }`

**`GET /api/usage`**
- Auth required. Read-only. Returns remaining quota for today.
- Returns: `{ success: true; data: { used: number; limit: number; remaining: number } }`

---

## Security

- The Gemini API key exists only in server environment variables (`GEMINI_API_KEY`). It is never referenced in any file that is or could be imported by a Client Component.
- All environment variables that are not intentionally public are prefixed without `NEXT_PUBLIC_`. No secret is ever prefixed with `NEXT_PUBLIC_`.
- All user-supplied input (prompt text) is treated as untrusted. It is injected into the prompt template as a string value only — never used to modify prompt structure or instructions.
- Generated code from Gemini is rendered only inside the Sandpack sandboxed iframe. It is never executed, `eval`'d, or injected into the application's own DOM.
- The generated code string stored in MongoDB is the raw AI output. It is returned as a string to the client and never executed server-side.
- No user-supplied data is logged in production without explicit review of its contents.
- All API routes enforce auth server-side, independent of what the middleware has already checked.

---

## Performance

- Default to Server Components. Minimize JavaScript shipped to the browser.
- The Sandpack preview pane is lazy-loaded — it is not included in the initial page bundle. Use `dynamic(() => import("../components/preview/SandpackPreview"), { ssr: false })`.
- MongoDB queries use the indexes defined in the Database section. No collection scans.
- The Gemini system prompt, few-shot examples, and accessibility checklist are defined as module-level constants — they are not reconstructed on every request.
- Images and static assets are served via Next.js `<Image>` with explicit `width`, `height`, and appropriate `priority` flags.
- No synchronous operations in route handlers that could be deferred.

---

## Accessibility (Application UI)

- Semantic HTML is the default. `<button>` for actions, `<a>` for navigation, `<nav>`, `<main>`, `<section>`, `<header>` for structure. `<div>` and `<span>` have no implicit roles and are not used for interactive elements.
- Every form input has an associated `<label>` — either via `htmlFor`/`id` pairing or `aria-label`.
- Dynamic content updates (generation result appearing, error messages) are announced to screen readers via `aria-live="polite"` regions.
- Focus management: when a modal opens, focus moves to the first interactive element inside it. When it closes, focus returns to the trigger element.
- Keyboard navigation: Tab for focus order, Enter/Space for actions, Escape for closing overlays and modals.
- The Sandpack preview pane is presentational and intentionally excluded from the application's own tab order via `tabIndex={-1}` on its container. Users interact with the generated code's output visually, not via keyboard navigation within the iframe.

---

## Testing

### Unit Tests
- Every function in `/lib/ai`, `/lib/db`, and `/lib/rate-limit` has unit tests.
- Unit tests mock external dependencies (Gemini SDK, MongoDB client) — they do not make real network calls.
- Test file location: alongside the file under test as `[filename].test.ts`.

### Integration Tests
- Every route handler in `/app/api/*` has at least one integration test covering: unauthenticated request (expects 401), valid authenticated request (expects success), and the most likely invalid input (expects 400).
- Integration tests use a test MongoDB database, not the production database.

### AI Workflow Tests
- `generateComponent()` in `/lib/ai` is tested with mocked Gemini responses covering: valid JSX output, output containing markdown fences (should be stripped/rejected), empty string response (should be caught), and a provider error (should throw a typed application error).
- Prompt construction is tested by asserting that key structural elements (system instructions, the correct few-shot pattern for the componentType, the accessibility checklist, and user inputs) are present in the assembled prompt string.

### API Tests
- The rate-limit behavior is integration-tested: a user at 10/10 quota receives a 429; a user at 9/10 quota who generates successfully ends up at 10/10; a user at 9/10 quota whose generation fails ends up at 9/10 (not 10/10).
- The Save/Generate independence is tested: a POST to `/api/history` does not increment the usage counter; a POST to `/api/generate` does not write to the `generations` collection.

---

## Maintainability Expectations

- Every pull request or implementation unit touches exactly one area of the System Boundaries table in `architecture.md`. Cross-cutting changes are split into separate units.
- `progress-tracker.md` is updated as the final step of every implementation unit — not deferred.
- If any implementation decision deviates from `architecture.md` or `project-overview.md`, the doc is updated to match reality in the same commit, and the change is noted in `progress-tracker.md` under Architecture Decisions.
- No `TODO` or `FIXME` comments are committed without a corresponding open question in `progress-tracker.md`.
- Dead code is removed before a unit is marked complete. The codebase does not accumulate commented-out logic, unused imports, or unreachable branches.
