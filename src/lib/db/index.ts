import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../../../drizzle/schema";
import { env, hasDatabase } from "@/lib/env/server";

function createDb() {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured. Set it in .env.local to use database features.");
  }
  const sql = neon(env.DATABASE_URL);
  return drizzle({ client: sql, schema });
}

export const db = hasDatabase ? createDb() : (null as unknown as ReturnType<typeof createDb>);

export function requireDb() {
  if (!hasDatabase || !db) {
    throw new Error("Database is not configured. Add DATABASE_URL to .env.local.");
  }
  return db;
}
