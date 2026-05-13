import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export async function withDb<T>(operation: () => Promise<T>, fallback: unknown): Promise<T | any> {
  try {
    return await operation();
  } catch {
    return fallback;
  }
}
