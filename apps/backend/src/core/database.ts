/**
 * Astra AI - Database Client
 * Prisma client singleton for database operations
 */

import { PrismaClient } from "@prisma/client";

// Global singleton to prevent multiple instances in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
