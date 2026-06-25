import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not set.");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "fallback_key");

export const aiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
