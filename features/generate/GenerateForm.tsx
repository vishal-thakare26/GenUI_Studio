"use client";

import React, { useState } from "react";
import { TextArea } from "@/components/ui/TextArea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { GenerationRequest, DesignStyle, ComponentType, Theme } from "@/types";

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Generation Request Payload:", request);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full max-w-3xl">
      <TextArea
        label="Prompt"
        placeholder="Describe the component you want to generate (e.g. 'A user profile card with a gradient background')..."
        rows={4}
        value={request.prompt}
        onChange={(e) => setRequest({ ...request, prompt: e.target.value })}
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select
          label="Style"
          options={STYLE_OPTIONS}
          value={request.style}
          onChange={(e) => setRequest({ ...request, style: e.target.value as DesignStyle })}
        />
        
        <Select
          label="Type"
          options={COMPONENT_OPTIONS}
          value={request.componentType}
          onChange={(e) => setRequest({ ...request, componentType: e.target.value as ComponentType })}
        />

        <Select
          label="Theme"
          options={THEME_OPTIONS}
          value={request.theme || ""}
          onChange={(e) => setRequest({ ...request, theme: (e.target.value || undefined) as Theme | undefined })}
        />
      </div>

      <div className="pt-2">
        <Button type="submit">
          Generate Component
        </Button>
      </div>
    </form>
  );
}
