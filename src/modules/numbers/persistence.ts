import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  auditLogs,
  numberActivations,
  orderFulfilmentEvents,
  providerAccounts,
  providerTransactions,
} from "../../../drizzle/schema";
import type { NumberProvider } from "./provider/types";

export function requireDatabase() {
  if (!db) throw new Error("Database is not configured.");
  return db;
}

export function makeOrderNumber() {
  return `NC-${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function ensureProviderAccount(provider: NumberProvider): Promise<string | null> {
  if (!db) return null;
  const [existing] = await db
    .select({ id: providerAccounts.id })
    .from(providerAccounts)
    .where(eq(providerAccounts.slug, provider.id))
    .limit(1);
  if (existing) {
    await db
      .update(providerAccounts)
      .set({
        name: provider.name,
        status: provider.mode === "unconfigured" ? "inactive" : "active",
        metadata: { mode: provider.mode },
      })
      .where(eq(providerAccounts.id, existing.id));
    return existing.id;
  }

  const [created] = await db
    .insert(providerAccounts)
    .values({
      name: provider.name,
      slug: provider.id,
      kind: "numbers",
      status: provider.mode === "unconfigured" ? "inactive" : "active",
      metadata: { mode: provider.mode },
    })
    .onConflictDoNothing({ target: providerAccounts.slug })
    .returning({ id: providerAccounts.id });
  if (created) return created.id;

  const [row] = await db
    .select({ id: providerAccounts.id })
    .from(providerAccounts)
    .where(eq(providerAccounts.slug, provider.id))
    .limit(1);
  return row?.id ?? null;
}

export async function recordFulfilmentEvent(input: {
  orderId: string;
  orderItemId?: string | null;
  type: string;
  status?: string | null;
  message?: string | null;
  payload?: Record<string, unknown>;
}) {
  if (!db) return;
  await db.insert(orderFulfilmentEvents).values({
    orderId: input.orderId,
    orderItemId: input.orderItemId ?? null,
    type: input.type,
    status: input.status ?? null,
    message: input.message ?? null,
    payload: input.payload ?? {},
  });
}

export async function recordProviderTransaction(input: {
  orderItemId?: string | null;
  providerId?: string | null;
  providerReference?: string | null;
  action: string;
  status: string;
  request?: Record<string, unknown>;
  response?: Record<string, unknown>;
  errorMessage?: string | null;
}) {
  if (!db) return;
  await db.insert(providerTransactions).values({
    orderItemId: input.orderItemId ?? null,
    providerId: input.providerId ?? null,
    providerReference: input.providerReference ?? null,
    action: input.action,
    status: input.status,
    requestPayload: input.request ?? {},
    responsePayload: input.response ?? {},
    errorMessage: input.errorMessage ?? null,
  });
}

export async function recordAudit(input: {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}) {
  if (!db) return;
  await db.insert(auditLogs).values({
    actorUserId: input.actorUserId ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    before: input.before ?? null,
    after: input.after ?? null,
  });
}

export async function findOwnedActivation(activationId: string, userId: string) {
  if (!db) return null;
  const [row] = await db
    .select()
    .from(numberActivations)
    .where(and(eq(numberActivations.id, activationId), eq(numberActivations.userId, userId)))
    .limit(1);
  return row ?? null;
}
