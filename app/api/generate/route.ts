import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { enforceRateLimit } from "@/lib/rate-limit";
import { incrementQuota } from "@/lib/db/usage";
import { generateComponent, GenerationError } from "@/lib/ai";
import { GenerationRequest } from "@/types";

// Schema for request validation
const generationRequestSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  style: z.enum(["neumorphism", "material", "flat", "brutalism", "glassmorphism", "skeuomorphism"]),
  componentType: z.enum(["button", "navbar", "card", "modal", "input", "dropdown"]),
  theme: z.enum(["light", "dark"]).optional(),
});

export async function POST(req: Request) {
  try {
    // Step 1: Auth check
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Step 2: Parse and validate request
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const validation = generationRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: validation.error.format() },
        { status: 400 }
      );
    }

    const requestPayload: GenerationRequest = validation.data;

    // Step 3: Rate limit check (using UTC Date)
    const date = new Date().toISOString().split("T")[0];
    try {
      await enforceRateLimit(userId);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "RateLimitError") {
        return NextResponse.json({ error: err.message }, { status: 429 });
      }
      throw err; // Re-throw unknown errors
    }

    // Step 4: AI Provider Call
    let result;
    try {
      result = await generateComponent(requestPayload);
    } catch (err: unknown) {
      if (err instanceof GenerationError) {
         return NextResponse.json({ error: err.message }, { status: 502 });
      }
      console.error("Unknown generation error:", err);
      return NextResponse.json({ error: "Bad Gateway" }, { status: 502 });
    }

    // Step 5: Quota Increment (Only reached if AI call succeeds)
    await incrementQuota(userId, date);

    // Step 6: Return Response
    return NextResponse.json({ success: true, data: { code: result.code } });

  } catch (error) {
    console.error("Internal API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
