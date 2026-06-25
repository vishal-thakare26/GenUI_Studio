# GenUI Studio — Build Units

Units are ordered by dependency. Each unit has exactly one visible result and stays within one system boundary. Server-side modules with no standalone visible result are merged into the first unit that makes them observable.

---

## Unit 1 — Project Scaffold & Design System

**Builds:**
- Next.js App Router project with TypeScript and `strict: true`
- Tailwind CSS configured
- `/styles/tokens.css` with all CSS custom properties from `ui-context.md` (color tokens, border-radius scale)
- Space Grotesk and Geist fonts loaded and applied via root layout
- Root layout (`app/layout.tsx`) with nav header shell
- Empty page shells for `/generate` and `/history`
- Folder structure matching `architecture.md` System Boundaries table created (empty directories with `.gitkeep`)

**Visible result:** The app loads at `localhost:3000`. The correct background color, fonts, and spacing are applied. Nav header renders. Two empty pages are reachable.

**Dependencies:** None.

---

## Unit 2 — Authentication

**Builds:**
- Clerk SDK installed and provider configured in root layout
- `middleware.ts` protecting `/generate`, `/history`, `/api/generate`, `/api/history`, `/api/usage`
- `/app/(auth)/sign-in` and `/app/(auth)/sign-up` pages using Clerk components
- Signed-in user's avatar and sign-out button visible in the nav header
- Unauthenticated users redirected to sign-in from any protected route

**Visible result:** A user can sign up, sign in via Google OAuth or email/password, and sign out. Visiting `/generate` while logged out redirects to sign-in. Signing in redirects back to `/generate`.

**Dependencies:** Unit 1.

---

## Unit 3 — Generate Page Form UI

**Builds:**
- `/types/index.ts` with `DesignStyle`, `ComponentType`, `Theme`, `GenerationRequest` type definitions
- `/features/generate` form UI:
  - Prompt textarea
  - Design style selector (6 options: Neumorphism, Material Design, Flat Design, Brutalism, Glassmorphism, Skeuomorphism)
  - Component type selector (6 options: button, navbar, card, modal, input, dropdown)
  - Optional theme selector (light / dark)
  - Generate button (rendered but not yet wired to any API)
- All controls are interactive and visually correct per `ui-context.md` tokens

**Visible result:** The complete generate form renders on `/generate`. All selectors and the textarea are interactive. The Generate button exists but does not trigger any action yet.

**Dependencies:** Unit 2 (auth required before the page renders).

---

## Unit 4 — Generation Backend

Merges `/lib/db`, `/lib/rate-limit`, `/lib/ai`, and `/app/api/generate` into one unit because none of the three library modules produces a visible result independently — the route handler is the first observable output, and it requires all three.

**Builds:**
- `/lib/db/client.ts` — cached MongoDB connection
- `/lib/db/usage.ts` — `UsageRecord` schema, `checkQuota(userId, date)` and `incrementQuota(userId, date)` queries; index on `{ userId, date }` unique
- `/lib/rate-limit/index.ts` — daily quota logic: check before calling AI, increment only on success
- `/lib/ai/client.ts` — Gemini SDK client, initialized once
- `/lib/ai/patterns/` — curated few-shot accessible markup patterns for all 6 component types and the chain-of-thought accessibility checklist, as module-level constants
- `/lib/ai/promptBuilder.ts` — assembles system prompt + few-shot pattern for selected componentType + accessibility checklist + user inputs into the final prompt
- `/lib/ai/index.ts` — public `generateComponent(request: GenerationRequest): Promise<GenerationResult>` function; validates Gemini response (strips markdown fences, confirms JSX is present, catches empty or error responses)
- `/types/index.ts` extended with `GenerationResult`, `UsageRecord`
- `import "server-only"` at the top of every file in `/lib/db`, `/lib/rate-limit`, `/lib/ai`
- `/app/api/generate/route.ts` — POST handler: auth check → quota check → `generateComponent()` → `incrementQuota()` → return `{ success: true, data: { code } }`; typed error responses for 401, 429, 400, 502, 500

**Visible result:** `POST /api/generate` with a valid Clerk session token and a valid request body returns a JSON object containing generated React + Tailwind code. The MongoDB `usage` collection increments on each successful call. Requests without a session return 401. A user at their daily limit returns 429.

**Dependencies:** Unit 2 (Clerk auth pattern), Unit 3 (shared types).

---

## Unit 5 — Live Preview & Wired Generate Flow

**Builds:**
- `/components/preview/SandpackPreview.tsx` — wraps `SandpackProvider` and `SandpackPreview` from `@codesandbox/sandpack-react`; receives generated code as a prop; injects Tailwind Play CDN into the sandbox HTML; lazy-loaded via `next/dynamic` with `ssr: false`
- Wires the generate form → `POST /api/generate` → renders response code in `SandpackPreview`
- Loading state shown during the API call (Generate button disabled, spinner or skeleton)
- Error state shown if the API returns an error (message displayed inline, Generate button re-enabled)
- Generated code also displayed in a read-only code panel alongside the preview
- `aria-live="polite"` region announces generation completion or error to screen readers

**Visible result:** A logged-in user fills out the form, clicks Generate, and sees a live rendered component in the Sandpack preview pane alongside the raw code. Sandpack's built-in error overlay appears if the generated code fails to compile.

**Dependencies:** Unit 4 (`/api/generate` must exist), Unit 3 (form UI must exist).

---

## Unit 6 — Export Actions

**Builds:**
- Copy to clipboard button: writes the current-session generated code string to the clipboard via the Clipboard API
- Download button: triggers a `.jsx` file download of the current-session generated code
- Both buttons are visible immediately after any generation; neither requires a save action first
- Disabled state for both buttons when no generation exists in the current session

**Visible result:** After generating a component, the user can click Copy to copy the code to their clipboard or click Download to save it as a `.jsx` file. Both actions work independently of saving.

**Dependencies:** Unit 5 (generated code must exist in client state).

---

## Unit 7 — Save to History

**Builds:**
- `/lib/db/generations.ts` — `GenerationRecord` schema, `saveGeneration(record)` and `getGenerationsByUser(userId)` queries; index on `{ userId: 1, createdAt: -1 }`
- `/types/index.ts` extended with `GenerationRecord`
- `/app/api/history/route.ts` POST handler — auth check → validate body → `saveGeneration()` → return `{ success: true, data: { id } }`; never calls Gemini, never touches `usage` collection
- Save button in the generate page UI, independent of the export buttons
- Save confirmation state (e.g., "Saved" with a checkmark) shown after a successful POST

**Visible result:** After generating a component, the user clicks Save and receives a confirmation. The generation is persisted to MongoDB. Clicking Save a second time on the same result creates a second entry (no deduplication in v1).

**Dependencies:** Unit 5 (generated code in client state), Unit 4 (MongoDB connection established in `/lib/db/client.ts`).

---

## Unit 8 — History Page

**Builds:**
- `/app/api/history/route.ts` GET handler — auth check → `getGenerationsByUser(userId)` sorted by `createdAt` descending → return `{ success: true, data: GenerationRecord[] }`
- `/app/history/page.tsx` — server component fetching the authenticated user's saved generations and passing them as props
- History list UI: each entry shows prompt text, design style, component type, theme (if set), and creation timestamp
- Per-entry Copy and Download actions (same clipboard and file-download logic as Unit 6, operating on the stored code string)
- Empty state shown when no generations have been saved yet

**Visible result:** A logged-in user visits `/history` and sees a list of all their saved generations. Each entry can have its code copied or downloaded.

**Dependencies:** Unit 7 (generations collection and `getGenerationsByUser` query must exist).

---

## Unit 9 — Usage Quota Display

**Builds:**
- `/app/api/usage/route.ts` GET handler — auth check → `checkQuota(userId, date)` → return `{ success: true, data: { used, limit: 10, remaining } }`; read-only, never writes
- Quota indicator in the generate page UI showing remaining daily generations (e.g., "3 of 10 generations remaining today")
- Generate button disabled with a clear message when `remaining === 0`
- Quota indicator updates after each successful generation without a full page reload

**Visible result:** The user sees their remaining daily quota on the generate page at all times. When the quota is exhausted, the Generate button is disabled and explains why. The count updates live after each generation.

**Dependencies:** Unit 4 (`usage` collection and quota logic exist), Unit 5 (generate page UI and post-generation state exist).
ENDOFFILE