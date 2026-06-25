import "server-only";
import { ComponentType } from "@/types";

export const ACCESSIBILITY_CHECKLIST = `
Follow these accessibility rules STRICTLY:
1. Ensure all interactive elements have sufficient focus rings using tailwind focus:ring-2 focus:ring-[var(--color-interactive-focus-ring)] or focus-visible.
2. Use aria-labels or sr-only text for icon-only buttons or links.
3. Use semantic HTML tags (<button>, <nav>, <dialog>, <article>, <main>).
4. For inputs, provide associated <label> elements using htmlFor.
5. Provide sufficient color contrast. Rely on the provided token variables which are already contrast-checked.
`;

export const PATTERNS: Record<ComponentType, string> = {
  button: `Example structure: <button className="... focus:outline-none focus:ring-2 focus:ring-[var(--color-interactive-focus-ring)]" aria-label="Action name">...</button>`,
  navbar: `Example structure: <nav aria-label="Main Navigation"><ul className="flex ..."><li><a href="..." className="...">Link</a></li></ul></nav>`,
  card: `Example structure: <article className="rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] p-6 shadow-sm border border-[var(--color-border-default)]">...</article>`,
  modal: `Example structure: <dialog open className="fixed inset-0 z-50 flex items-center justify-center p-4"><div className="fixed inset-0 bg-black/50" aria-hidden="true"></div><div className="relative bg-[var(--color-bg-surface)] rounded-[var(--radius-xl)] p-6 ...">...</div></dialog>`,
  input: `Example structure: <div className="flex flex-col gap-2"><label htmlFor="input-id" className="...">Label</label><input id="input-id" className="... focus:outline-none focus:ring-2 focus:ring-[var(--color-interactive-focus-ring)] bg-[var(--color-bg-input)]" /></div>`,
  dropdown: `Example structure: <div className="relative flex flex-col gap-2"><label htmlFor="select-id" className="...">Choose option</label><select id="select-id" className="... focus:outline-none focus:ring-2 focus:ring-[var(--color-interactive-focus-ring)]">...</select></div>`
};
