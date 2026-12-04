import "server-only";
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import { env, hasDatabase } from "@/lib/env/server";
import * as schema from "../../drizzle/schema";

export const auth = hasDatabase
  ? betterAuth({
      baseURL: env.BETTER_AUTH_URL,
      secret: env.BETTER_AUTH_SECRET,
      database: drizzleAdapter(db, {
        provider: "pg",
        schema: {
          user: schema.users,
          session: schema.sessions,
          account: schema.accounts,
          verification: schema.verifications,
        },
      }),
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        autoSignIn: true,
      },
      user: {
        additionalFields: {
          role: {
            type: "string",
            required: false,
            defaultValue: "customer",
            input: false,
          },
        },
      },
      session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
        cookieCache: { enabled: true, maxAge: 60 * 5 },
      },
      plugins: [nextCookies()],
      advanced: {
        defaultCookieAttributes: {
          httpOnly: true,
          sameSite: "lax",
          secure: env.NODE_ENV === "production",
        },
      },
    })
  : (null as unknown as ReturnType<typeof betterAuth>);

export type Session = typeof auth.$Infer.Session;

export async function getServerSession() {
  if (!hasDatabase || !auth) return null;
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getServerSession();
  if (!session?.user) return null;
  return session;
}

export async function requireAdmin() {
  const session = await getServerSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") return null;
  return session;
}

