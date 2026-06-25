import "server-only";
import { GenerationRequest } from "@/types";
import { ACCESSIBILITY_CHECKLIST, PATTERNS } from "./patterns";

export function buildPrompt(request: GenerationRequest): string {
  const { prompt, style, componentType, theme } = request;

  const pattern = PATTERNS[componentType];

  return `
You are an expert Frontend Developer tasked with building a production-ready React component.
Output ONLY valid React/JSX code that uses Tailwind CSS. Do not include markdown formatting or explanations.

REQUIREMENTS:
- Component Type: ${componentType}
- Design Style: ${style}
- Theme: ${theme || "default"}
- Description: ${prompt}

ACCESSIBILITY CHECKLIST:
${ACCESSIBILITY_CHECKLIST}

DESIGN PATTERN:
${pattern}

CSS VARIABLES:
Assume the following CSS variables are available globally. Use them strictly (e.g., bg-[var(--color-bg-surface)]):
--color-bg-base
--color-bg-surface
--color-bg-surface-raised
--color-bg-input
--color-border-default
--color-border-muted
--color-text-primary
--color-text-secondary
--color-text-muted
--color-accent-default
--color-interactive-focus-ring
--radius-md
--radius-lg
--radius-xl

Respond with the complete, exportable React component (e.g. \`export default function GeneratedComponent() { ... }\`).
Ensure you import React. DO NOT return markdown fences (like \`\`\`jsx ... \`\`\`).
`;
}
