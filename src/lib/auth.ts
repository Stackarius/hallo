import "server-only";
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { dash } from "@better-auth/infra";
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
      plugins: [dash(), nextCookies()],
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

/**
 * TEMPORARY: local preview bypass so the account and admin areas can be explored
 * before auth is fully wired. It is disabled in production and only used when no
 * real session exists. Remove this block (and the DEV_AUTH_BYPASS_* env vars) once
 * auth is complete.
 */
export const isDevAuthBypassEnabled =
  env.NODE_ENV !== "production" && env.DEV_AUTH_BYPASS === true;

function getDevBypassSession(): Session {
  const now = new Date();
  const user = {
    id: "dev-user",
    name: env.DEV_AUTH_BYPASS_NAME,
    email: env.DEV_AUTH_BYPASS_EMAIL,
    emailVerified: true,
    image: null,
    role: env.DEV_AUTH_BYPASS_ROLE,
    createdAt: now,
    updatedAt: now,
  };
  const session = {
    id: "dev-session",
    token: "dev-session-token",
    userId: user.id,
    expiresAt: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7),
    createdAt: now,
    updatedAt: now,
    ipAddress: "127.0.0.1",
    userAgent: "dev-auth-bypass",
  };
  return { session, user } as unknown as Session;
}

export async function getServerSession() {
  if (hasDatabase && auth) {
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      if (session?.user) return session;
    } catch {
      // Fall through to the dev bypass (if enabled) or return null.
    }
  }
  if (isDevAuthBypassEnabled) return getDevBypassSession();
  return null;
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

