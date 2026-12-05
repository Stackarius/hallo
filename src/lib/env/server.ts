import "server-only";
import { z } from "zod";

const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const serverSchema = z.object({
  DATABASE_URL: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  DATABASE_URL_UNPOOLED: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  BETTER_AUTH_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  BETTER_AUTH_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  BETTER_AUTH_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  BETTER_AUTH_TRUSTED_ORIGINS: z.preprocess(emptyToUndefined, z.string().optional()),
  BACHS_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  BACHS_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  RESEND_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  SENTRY_DSN: z.preprocess(emptyToUndefined, z.string().url().optional()),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  ADMIN_EMAILS: z.preprocess(emptyToUndefined, z.string().optional()),
  NUMBER_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  NUMBER_PROVIDER: z.enum(["sandbox", "not_configured", "live"]).optional(),
  NUMBER_PROVIDER_BASE_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  NUMBER_PROVIDER_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  PAYMENTS_MODE: z.enum(["sandbox", "bachs", "disabled"]).optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  NEXT_PUBLIC_APP_NAME: z.preprocess(emptyToUndefined, z.string().default("Hallo")),
});

function formatIssues(issues: z.ZodIssue[]) {
  return issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
}

const parsedServer = serverSchema.safeParse(process.env);
if (!parsedServer.success) {
  throw new Error(`Invalid server environment variables:\n${formatIssues(parsedServer.error.issues)}`);
}

const parsedClient = clientSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});
if (!parsedClient.success) {
  throw new Error(`Invalid client environment variables:\n${formatIssues(parsedClient.error.issues)}`);
}

export const env = { ...parsedServer.data, ...parsedClient.data };
export const hasDatabase = Boolean(env.DATABASE_URL);
