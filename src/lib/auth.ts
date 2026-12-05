import "server-only";
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { dash } from "@better-auth/infra";
import { db } from "@/lib/db";
import { env, hasDatabase } from "@/lib/env/server";
import * as schema from "../../drizzle/schema";

const adminEmails = new Set(
  (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
);

const trustedOrigins = Array.from(
  new Set(
    [env.NEXT_PUBLIC_APP_URL, ...(env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? [])]
      .map((origin) => origin?.trim())
      .filter((origin): origin is string => Boolean(origin)),
  ),
);

export const auth = hasDatabase
  ? betterAuth({
      baseURL: env.BETTER_AUTH_URL,
      secret: env.BETTER_AUTH_SECRET,
      trustedOrigins,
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
      databaseHooks: {
        user: {
          create: {
            before: async (user) => {
              if (adminEmails.has(user.email.toLowerCase())) {
                return { data: { ...user, role: "admin" } };
              }
              return { data: user };
            },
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
