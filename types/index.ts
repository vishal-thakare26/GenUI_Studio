export type DesignStyle = "neumorphism" | "material" | "flat" | "brutalism" | "glassmorphism" | "skeuomorphism";
export type ComponentType = "button" | "navbar" | "card" | "modal" | "input" | "dropdown";
export type Theme = "light" | "dark";

export interface GenerationRequest {
  prompt: string;
  style: DesignStyle;
  componentType: ComponentType;
  theme?: Theme;
}

export interface UsageRecord {
  userId: string;
  date: string;
  count: number;
}

export interface GenerationResult {
  code: string;
}
