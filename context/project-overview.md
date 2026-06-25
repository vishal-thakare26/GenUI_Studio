# GenUI Studio — Project Overview

## Overview

GenUI Studio is an AI-powered web application that enables developers and designers to generate production-ready UI components using natural language prompts. Users specify their requirements by selecting a design style — Neumorphism, Material Design, Flat Design, Brutalism, Glassmorphism, or Skeuomorphism — and a component type, such as navigation bars, buttons, input fields, cards, modals, or dropdowns. The system uses Gemini 3.5 Flash to generate responsive, accessibility-aware React + Tailwind CSS components, which are instantly rendered through Sandpack for a live, sandboxed preview. Users can copy the generated code or download it as a file at any time, and authenticated users (via Clerk Authentication, supporting Google OAuth and email/password) can optionally save individual generations to a persistent history. To keep AI infrastructure costs predictable while the product is offered for free, the platform enforces a limit of 10 generations per day per user. The result is a fast, focused way to produce modern, drop-in UI components without manually designing or coding them from scratch.

## Goals

1. Let developers and designers generate a complete, usable UI component from a natural-language prompt plus a chosen design style and component type, without writing markup or CSS by hand.
2. Produce React + Tailwind output that works as a true drop-in for any existing React + Tailwind project — no required changes to `tailwind.config.js`, no extra dependencies, no build-step setup.
3. Give users an accurate, interactive live preview of the generated component before they commit to using it, without risking breakage of the host application.
4. Bake accessibility best practices (semantic HTML, ARIA attributes, keyboard support) into every generation through curated reference patterns and structured prompting — understood as best-effort in v1, not automatically verified.
5. Let signed-in users build a personal, persistent library of only the components they deliberately choose to keep.
6. Control AI infrastructure cost with a predictable, server-enforced daily generation limit, so the product can be offered for free in v1 without unbounded spend risk.
7. Ship a tightly scoped v1 — one styling stack, one export target, no conversational iteration — to get a working, reliable product in front of users quickly, with complex features deliberately deferred rather than half-built.

## Core User Flow

1. User lands on GenUI Studio.
2. User must sign up or log in (via Clerk: Google OAuth or email/password) before any component can be generated.
3. User types a natural-language description of the component into the prompt text box.
4. User optionally selects a design style from a dropdown (Neumorphism, Material Design, Flat Design, Brutalism, Glassmorphism, Skeuomorphism).
5. User optionally selects a component type from a dropdown (navigation bar, button, input field, card, modal, dropdown).
6. User optionally selects a theme — light **or** dark, single choice, not both. If no theme is selected, the AI determines appropriate colors from the prompt and style.
7. User clicks **Generate**. The backend checks the user has not exceeded their 10-generations-per-day limit before calling the AI.
8. The backend calls Gemini 3.5 Flash with a system prompt containing curated accessible component patterns ("lego bricks") and a structured accessibility checklist, combined with the user's prompt, style, type, and theme.
9. Gemini returns React + Tailwind code. The user's daily quota is decremented **only** on a successful response — failed or errored calls do not count against the limit.
10. The generated code is rendered live inside a Sandpack sandboxed preview pane (isolated iframe, with the Tailwind Play CDN loaded for utility-class support).
11. User reviews the rendered preview. If the code fails to compile or throws a runtime error, Sandpack's built-in error overlay displays it directly in the preview pane.
12. User can **Copy to clipboard** or **Download** the component file at this point, independent of whether they save it.
13. User can optionally click **Save** to persist this generation (prompt, style, component type, theme, code, timestamp) to their account history. Save and Export are fully independent actions — neither requires the other.
14. If the user is not satisfied with the result, they adjust the prompt, style, component type, or theme and click Generate again. This is a fresh generation, not an edit of the existing one, and counts against the daily limit.
15. User can visit their History page at any time to view previously saved generations and re-copy or re-download the code for any saved entry.

## Features

### Input & Configuration
- Free-text prompt box for describing the desired component.
- Design style selector: Neumorphism, Material Design, Flat Design, Brutalism, Glassmorphism, Skeuomorphism.
- Component type selector: navigation bar, button, input field, card, modal, dropdown.
- Optional single theme selector: light or dark (not both, not toggleable post-generation).

### AI Generation
- Powered by Gemini 3.5 Flash.
- Output format: React + Tailwind CSS.
- Hybrid styling approach: Tailwind utility classes for layout, spacing, and typography; inline `style` objects for design-specific visual effects (box-shadow recipes, `backdrop-filter`, gradients) that don't map cleanly to default Tailwind utilities. This guarantees the output renders correctly with zero Tailwind config changes.
- Accessibility approach: a curated few-shot library of pre-vetted accessible markup patterns per component type, combined with a chain-of-thought accessibility checklist embedded in the generation prompt.

### Live Preview
- Rendered via Sandpack in a sandboxed iframe, isolated from the host application.
- Renders the complete generated component after generation finishes (not a token-by-token live-streaming render).
- Built-in error overlay surfaces compile or runtime errors directly in the preview if a generation is broken.

### Export
- Copy generated code to clipboard.
- Download generated code as a component file.
- Available immediately from any current-session generation, whether or not it has been saved.

### Accounts & History
- Authentication via Clerk, supporting Google OAuth and email/password.
- Login required before any generation can be triggered.
- History entries are created only when a user explicitly clicks Save — generations are not saved automatically.
- Each saved history entry stores: prompt text, design style, component type, theme, generated code, and creation timestamp.

### Usage & Fair-Use Limits
- 10 generations per day per authenticated user.
- Enforced server-side, independent of the client.
- Resets on a fixed UTC day boundary.
- Quota is decremented only on a successful generation response; failed or errored AI calls do not consume quota.
- The "Save" action never calls the AI and never affects the daily quota.

## In Scope (v1)

- Prompt input plus style and component type selection as described above.
- Single, hardcoded theme per generation (light or dark, user's choice).
- Gemini 3.5 Flash as the sole generation model.
- React + Tailwind CSS as the sole output format and export target.
- Live preview via Sandpack.
- Copy-to-clipboard and file download export.
- Account-gated, opt-in (save-triggered) generation history.
- Authentication via Clerk (Google OAuth and email/password).
- Server-enforced limit of 10 generations per day per user.
- Accessibility support via curated few-shot patterns and structured prompting, with no automated verification.

## Out of Scope (v1)

- Conversational or in-place iteration on an existing generation (users regenerate fresh instead of editing).
- Theme-aware components that include both light and dark variants in a single generation.
- Automated accessibility verification or contrast checking (e.g., axe-core), and any in-app warnings based on such checks.
- Any export target or framework other than React + Tailwind (no Vue, no plain HTML/CSS, no Angular).
- Paid tiers, billing, or any usage allowance beyond the free 10/day limit.
- Automatic retry or AI self-correction loops on failed or low-quality generations.
- Authentication providers other than Google OAuth and email/password (e.g., GitHub OAuth).
- Sharing, collaboration, or team features.
- Comparing or diffing between two separately regenerated attempts of "the same" component.

## Success Criteria

Done, for v1, means all of the following are true:

1. A logged-in user can complete the full core flow — prompt, style, component type, optional theme, generate, preview, copy/download and/or save — for every combination of the 6 design styles and 6 component types, without errors.
2. Every exported component renders correctly when pasted into a fresh, existing React + Tailwind project, with no additional configuration, package installs, or Tailwind config edits required.
3. The Sandpack live preview accurately reflects the exported code — what the user sees in preview matches exactly what they copy or download.
4. Unauthenticated users cannot trigger a generation under any circumstance; the login wall is enforced on every generation request server-side, not only in the UI.
5. A user is blocked from performing an 11th generation within the same UTC day, and the block lifts automatically at the next UTC day boundary.
6. A failed or errored Gemini API call does not decrement the user's daily quota.
7. A user's history contains only generations they explicitly saved — nothing appears there that wasn't deliberately persisted.
8. Save and Export function fully independently: a user can export without saving, save without exporting, or do both, for any single generation.
9. Generated components consistently include the accessibility patterns defined in the few-shot library (semantic HTML elements, relevant ARIA attributes, keyboard operability for interactive components), even though this is not automatically verified in v1.
