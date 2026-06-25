import "server-only";
import { GenerationRequest, GenerationResult } from "@/types";
import { aiModel } from "./client";
import { buildPrompt } from "./promptBuilder";

export class GenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GenerationError";
  }
}

export async function generateComponent(request: GenerationRequest): Promise<GenerationResult> {
  try {
    const prompt = buildPrompt(request);
    const result = await aiModel.generateContent(prompt);
    let code = result.response.text();
    
    // Strip markdown formatting if present
    code = code.replace(/^```(jsx|tsx|javascript|typescript|js|ts)?\n?/gm, "");
    code = code.replace(/```$/gm, "");
    code = code.trim();
    
    // Validate that it looks like React code
    if (!code.includes("return") && !code.includes("=>") && !code.includes("createElement")) {
      throw new GenerationError("Generated output does not appear to be a valid React component.");
    }
    
    return { code };
  } catch (err: unknown) {
    console.error("AI Generation Error:", err);
    if (err instanceof Error) {
      throw new GenerationError(err.message);
    }
    throw new GenerationError("Failed to generate component from AI provider.");
  }
}
