import "server-only";
import { checkQuota } from "@/lib/db/usage";

export class RateLimitError extends Error {
  constructor(message: string = "Rate limit exceeded. Try again tomorrow.") {
    super(message);
    this.name = "RateLimitError";
  }
}

export async function enforceRateLimit(userId: string): Promise<void> {
  // Use UTC date YYYY-MM-DD
  const date = new Date().toISOString().split("T")[0];
  const count = await checkQuota(userId, date);
  
  if (count >= 10) {
    throw new RateLimitError();
  }
}
