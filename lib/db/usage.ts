import "server-only";
import clientPromise from "./client";
import { UsageRecord } from "@/types";

const DB_NAME = process.env.MONGODB_DB || "genui-studio";

export async function checkQuota(userId: string, date: string): Promise<number> {
  const client = await clientPromise;
  const collection = client.db(DB_NAME).collection<UsageRecord>("usage");
  
  const record = await collection.findOne({ userId, date });
  return record?.count || 0;
}

export async function incrementQuota(userId: string, date: string): Promise<void> {
  const client = await clientPromise;
  const collection = client.db(DB_NAME).collection<UsageRecord>("usage");
  
  // Ensure the index exists for atomic upserts without duplicates
  await collection.createIndex({ userId: 1, date: 1 }, { unique: true });
  
  await collection.findOneAndUpdate(
    { userId, date },
    { $inc: { count: 1 } },
    { upsert: true }
  );
}
