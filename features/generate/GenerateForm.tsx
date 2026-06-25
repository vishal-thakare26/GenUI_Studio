"use client";

import React, { useState } from "react";
import { TextArea } from "@/components/ui/TextArea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { GenerationRequest, DesignStyle, ComponentType, Theme } from "@/types";
import { SandpackPreview } from "@/components/preview";
import { ExportActions } from "./ExportActions";

const STYLE_OPTIONS = [
  { value: "flat", label: "Flat Design" },
  { value: "material", label: "Material Design" },
  { value: "neumorphism", label: "Neumorphism" },
  { value: "brutalism", label: "Brutalism" },
  { value: "glassmorphism", label: "Glassmorphism" },
  { value: "skeuomorphism", label: "Skeuomorphism" }
];

const COMPONENT_OPTIONS = [
  { value: "button", label: "Button" },
  { value: "navbar", label: "Navigation Bar" },
  { value: "card", label: "Card" },
  { value: "modal", label: "Modal" },
  { value: "input", label: "Input Field" },
  { value: "dropdown", label: "Dropdown" }
];

const THEME_OPTIONS = [
  { value: "", label: "None (Default)" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" }
];

export function GenerateForm() {
  const [request, setRequest] = useState<GenerationRequest>({
    prompt: "",
    style: "flat",
    componentType: "button",
    theme: undefined
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("Ready to generate.");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setGeneratedCode(null);
    setStatusMessage("Starting generation...");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to generate component.");
      }

      setGeneratedCode(data.data.code);
      setStatusMessage("Component generated successfully.");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      setStatusMessage(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-12 w-full">
      {/* A11y Live Region */}
      <div aria-live="polite" className="sr-only">
        {statusMessage}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full max-w-3xl">
        <TextArea
          label="Prompt"
          placeholder="Describe the component you want to generate (e.g. 'A user profile card with a gradient background')..."
          rows={4}
          value={request.prompt}
          onChange={(e) => setRequest({ ...request, prompt: e.target.value })}
          required
          disabled={isLoading}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Style"
            options={STYLE_OPTIONS}
            value={request.style}
            onChange={(e) => setRequest({ ...request, style: e.target.value as DesignStyle })}
            disabled={isLoading}
          />
          
          <Select
            label="Type"
            options={COMPONENT_OPTIONS}
            value={request.componentType}
            onChange={(e) => setRequest({ ...request, componentType: e.target.value as ComponentType })}
            disabled={isLoading}
          />

          <Select
            label="Theme"
            options={THEME_OPTIONS}
            value={request.theme || ""}
            onChange={(e) => setRequest({ ...request, theme: (e.target.value || undefined) as Theme | undefined })}
            disabled={isLoading}
          />
        </div>

        {error && (
          <div className="p-4 rounded-[var(--radius-md)] bg-[var(--color-error-muted)] text-[var(--color-error-default)] border border-[var(--color-error-default)]">
            {error}
          </div>
        )}

        <div className="pt-2">
          <Button type="submit" disabled={isLoading} className={isLoading ? "opacity-70 cursor-not-allowed" : ""}>
            {isLoading ? "Generating..." : "Generate Component"}
          </Button>
        </div>
      </form>

      {generatedCode && (
        <div className="flex flex-col gap-8 w-full max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col gap-2">
            <h2 className="text-[var(--text-heading-md-size)] font-semibold text-[var(--color-text-primary)]">
              Live Preview
            </h2>
            <SandpackPreview code={generatedCode} />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-row items-center justify-between">
              <h2 className="text-[var(--text-heading-md-size)] font-semibold text-[var(--color-text-primary)]">
                Raw Code
              </h2>
              <ExportActions code={generatedCode} />
            </div>
            <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface-overlay)] border border-[var(--color-border-default)] overflow-x-auto">
              <pre>
                <code className="text-[var(--text-code-size)] text-[var(--color-text-secondary)] whitespace-pre">
                  {generatedCode}
                </code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
