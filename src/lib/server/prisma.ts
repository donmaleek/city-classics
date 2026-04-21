import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pool?: Pool;
};

function getPoolConfig() {
  const raw = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/city_classics";
  try {
    const u = new URL(raw);
    return {
      host: u.hostname,
      port: u.port ? parseInt(u.port, 10) : 5432,
      user: u.username || undefined,
      password: u.password || undefined,
      database: u.pathname.replace(/^\//, "") || undefined,
    };
  } catch {
    return { connectionString: raw };
  }
}

const pool = globalForPrisma.pool ?? new Pool(getPoolConfig());
const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.pool = pool;
}
