# Progress Tracker

Update this file after every meaningful implementation change.

---

## Current Phase

- Implementation in progress — Unit 3 complete

---

## Current Goal

- Implement Generate Page Form UI (Unit 3)

---

## Completed

- [PLANNING] Defined core user flow from landing to generate, preview, export, and save
- [PLANNING] Locked output format: React + Tailwind CSS, hybrid approach (Tailwind utilities for layout, inline `style` objects for design-style-specific visual effects)
- [PLANNING] Selected Gemini 3.5 Flash as the generation model
- [PLANNING] Selected Sandpack (`@codesandbox/sandpack-react`) for live component preview
- [PLANNING] Selected Clerk for authentication (Google OAuth + email/password)
- [PLANNING] Selected MongoDB for `generations` (history) and `usage` (rate limiting) collections
- [PLANNING] Defined rate limit: 10 generations per user per UTC day, server-enforced, decremented only on successful Gemini response
- [PLANNING] Defined save/export model: Save and Export are fully independent actions, neither gates the other
- [PLANNING] Defined theme model: user selects light or dark (single, hardcoded) — optional, not required
- [PLANNING] Defined history model: explicit Save only, no auto-persist, no session-only generations stored
- [PLANNING] Deferred: automated accessibility verification (axe-core), paid tiers, conversational iteration, multi-framework export
- [PLANNING] Produced `project-overview.md`
- [PLANNING] Produced `architecture.md`
- [PLANNING] Produced `ai-workflow-rules.md`
- [PLANNING] Produced `ui-context.md` with full color token system, typography scale, and border radius scale
- [Unit 1] Project Scaffold & Design System — Next.js 16 App Router with TypeScript `strict: true`, Tailwind CSS v4, `/styles/tokens.css` with all CSS custom properties, Space Grotesk + Geist + Geist Mono fonts, root layout with nav header shell, empty `/generate` and `/history` page shells, full folder structure matching architecture.md
- [Unit 2] Authentication — Set up Clerk, configured `.env.local`, added `<ClerkProvider>` to layout with dark theme, protected routes via `proxy.ts`, added `sign-in`/`sign-up` pages, updated header with Clerk UI.
- [Unit 3] Generate Page Form UI — Created `types/index.ts`, built UI primitives (TextArea, Select, Button) matching design tokens, implemented `<GenerateForm />` with local state, and integrated it into `/generate` page.

---

## In Progress

- Nothing — Unit 3 complete, ready for Unit 4

---

## Next Up

1. Set up MongoDB connection in `/lib/db` — define `usage` and `generations` collection schemas

1. Set up MongoDB connection in `/lib/db` — define `usage` and `generations` collection schemas
2. Implement `/lib/rate-limit` — quota check and increment logic, keyed on `(userId, date)` UTC
5. Implement `/lib/ai` — Gemini client, prompt template builder, few-shot accessible-pattern library
6. Implement `/app/api/generate` route — auth check → quota check → Gemini call → quota increment → return code
7. Implement `/app/api/history` — GET (list saved) and POST (save a generation)
8. Implement `/app/api/usage` — GET remaining quota for the current user
9. Build the Generate page UI — prompt input, style selector, component type selector, theme selector, Generate button
10. Wire Sandpack preview pane — render generated code in isolated iframe after successful generation
11. Add Export actions — copy to clipboard, download as `.jsx` file
12. Add Save action — POST to `/api/history`, independent of export
13. Build History page — list saved generations, re-copy and re-download per entry
14. Apply `ui-context.md` token system — wire CSS custom properties, Space Grotesk + Geist fonts, border radius scale

---

## Open Questions

- `project-overview.md` needs to be regenerated — the user intended to provide a product-focused overview paragraph but sent the architecture description instead. A corrected paragraph has not yet been received.
- Sandpack preview: should the preview pane show a loading state (spinner, skeleton) between clicking Generate and the component rendering, or does Sandpack's own internal loader handle this sufficiently?
- Error UX: when the daily quota is exhausted (10/10 generations used), what exactly does the user see — a disabled Generate button, an inline message, a toast, or a modal? Not yet decided.
- History page: are saved generations displayed in reverse-chronological order only, or does the user need any filtering or search in v1? Not yet decided.

---

## Architecture Decisions

| Decision | Chosen Approach | Rationale |
|---|---|---|
| Output stack | React + Tailwind CSS only | Single target keeps prompt engineering, validation, and accessibility patterns tractable in v1 |
| Tailwind in output | Utility classes for layout + inline `style` for design-specific effects | Guarantees zero-config drop-in; avoids arbitrary value classes that break without matching `tailwind.config.js` |
| Theme generation | Single hardcoded theme per generation (light or dark) | Dual-theme in one generation is deferred; independent regeneration for theme counterparts is the v1 path |
| Preview rendering | Sandpack with Tailwind Play CDN injected into sandbox HTML | Handles compile, sandbox isolation, and error overlay without custom infrastructure |
| Auth provider | Clerk (Google OAuth + email/password) | Avoids building auth from scratch; handles session tokens, password hashing, and OAuth handshake |
| Rate limit key | `{ userId, date }` on UTC day boundary | Simple, atomic, auto-expiring via date key — no TTL index management needed |
| Quota decrement timing | After successful Gemini response only | Protects users from losing quota on network errors or API outages outside their control |
| Save vs. Export | Fully independent actions | Neither gates the other; save = persist to history, export = get the code out |
| Generation history | Explicit Save only, not auto-persisted | Keeps the `generations` collection intentional; prevents history from filling with unwanted or draft generations |
| AI generation model | Gemini 3.5 Flash | Strong coding output, fast response time, lower cost than Pro tier — well-suited for code generation at scale |
| Accessibility approach | Few-shot lego bricks + CoT checklist in prompt only (v1) | Defers automated axe-core verification to v2; v1 relies on curated patterns and structured prompting |
| WCAG marketing language | "Built with accessibility best practices" — not "WCAG compliant" | Accurate claim given no automated verification exists in v1 |
| AI accent color | Indigo-violet (`#A78BFA`) separate from primary orange | Creates a legible visual grammar: orange = user action, violet = AI activity |

---

## Session Notes

- All planning decisions are documented across four files: `project-overview.md`, `architecture.md`, `ai-workflow-rules.md`, and `ui-context.md`. These are the source of truth — do not implement behavior that contradicts them without updating them first.
- The MERN stack was discussed initially but the final decision landed on **Next.js (App Router)** for both frontend and API routes, with MongoDB retained as the database. Express and a separate Node server are not part of the final architecture.
- Gemini 3.5 Flash API key must live in server-only environment variables — never exposed to or callable from client-side code under any circumstance.
- The six design styles are: Neumorphism, Material Design, Flat Design, Brutalism, Glassmorphism, Skeuomorphism. The six component types are: buttons, navigation bars, cards, modals, input fields, dropdowns. These are the exact values the style and component type selectors must cover — no more, no less in v1.
- `middleware.ts` is high-risk — any change to it must be deliberate and called out explicitly. It is the single enforcement point for the auth invariant.
- Sandpack preview renders the **complete generated response** after generation finishes — it does not stream or update token by token.
- The Sandpack preview iframe and the exported code must always render the same output. There is no transformation between what is previewed and what the user copies or downloads.
