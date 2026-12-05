import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { env, hasDatabase } from "@/lib/env/server";
import { verifyWebhookSignature } from "@/lib/security/webhook";
import {
  callEvents,
  inboundMessages,
  numberActivations,
  numberRentals,
  webhookEvents,
} from "../../../../../drizzle/schema";
import { extractOtp, mapActivationStatus } from "@/modules/numbers/status";

function asString(value: unknown) {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function toDate(value: unknown) {
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return new Date();
}

export async function POST(request: Request) {
  if (!hasDatabase || !db) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const raw = await request.text();
  const header =
    request.headers.get("x-hallo-signature") ?? request.headers.get("x-webhook-signature");
  const signatureValid = verifyWebhookSignature({ raw, header, secret: env.NUMBER_WEBHOOK_SECRET });

  if (env.NUMBER_WEBHOOK_SECRET && !signatureValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  if (!env.NUMBER_WEBHOOK_SECRET && env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Webhook secret is not configured" }, { status: 503 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const type = (asString(payload.type) ?? asString(payload.eventType) ?? "").toLowerCase();
  const externalId =
    asString(payload.id) ?? asString(payload.eventId) ?? asString(payload.messageId) ?? asString(payload.callId);

  const [record] = await db
    .insert(webhookEvents)
    .values({
      provider: asString(payload.provider) ?? "number_provider",
      eventType: type || "unknown",
      externalId: externalId ?? null,
      signatureValid,
      status: "received",
      payload,
    })
    .onConflictDoNothing({ target: [webhookEvents.provider, webhookEvents.externalId] })
    .returning({ id: webhookEvents.id });

  if (!record) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  try {
    const providerActivationId =
      asString(payload.activationId) ?? asString(payload.providerActivationId) ?? asString(payload.reference);
    const to = asString(payload.to) ?? asString(payload.recipient) ?? asString(payload.callee) ?? asString(payload.phoneNumber);
    const from = asString(payload.from) ?? asString(payload.sender) ?? asString(payload.caller);

    const [activation] = providerActivationId
      ? await db
          .select()
          .from(numberActivations)
          .where(eq(numberActivations.providerActivationId, providerActivationId))
          .limit(1)
      : to
        ? await db
            .select()
            .from(numberActivations)
            .where(eq(numberActivations.phoneNumber, to))
            .limit(1)
        : [];

    const [rental] = to
      ? await db
          .select()
          .from(numberRentals)
          .where(or(eq(numberRentals.phoneNumber, to), eq(numberRentals.providerRentalId, providerActivationId ?? "")))
          .limit(1)
      : [];

    const isSms = type.includes("sms") || type.includes("message");
    const isCall = type.includes("call") || type.includes("voice");
    const isActivationStatus = type.includes("activation");
    const otp = isSms
      ? extractOtp(asString(payload.body) ?? asString(payload.text) ?? asString(payload.message) ?? "")
      : null;

    if (isSms) {
      const body = asString(payload.body) ?? asString(payload.text) ?? asString(payload.message) ?? "";
      await db
        .insert(inboundMessages)
        .values({
          numberActivationId: activation?.id ?? null,
          numberRentalId: rental?.id ?? null,
          userId: activation?.userId ?? rental?.userId ?? null,
          providerId: activation?.providerId ?? rental?.providerId ?? null,
          providerMessageId: externalId ?? null,
          channel: "sms",
          sender: from ?? "Unknown",
          recipient: to ?? activation?.phoneNumber ?? rental?.phoneNumber ?? "",
          body,
          otpCode: otp,
          status: "received",
          receivedAt: toDate(payload.receivedAt ?? payload.timestamp),
          metadata: payload,
        })
        .onConflictDoNothing({ target: [inboundMessages.providerId, inboundMessages.providerMessageId] });

      if (activation) {
        await db
          .update(numberActivations)
          .set({
            otpCode: otp ?? activation.otpCode,
            status: activation.status === "pending" ? "active" : activation.status,
            lastCheckedAt: new Date(),
          })
          .where(eq(numberActivations.id, activation.id));
      }
    } else if (isCall) {
      await db.insert(callEvents).values({
        numberRentalId: rental?.id ?? null,
        userId: rental?.userId ?? activation?.userId ?? null,
        providerId: rental?.providerId ?? activation?.providerId ?? null,
        providerCallId: externalId ?? null,
        direction: asString(payload.direction) ?? "inbound",
        caller: from ?? null,
        callee: to ?? null,
        status: asString(payload.status) ?? "received",
        durationSeconds: Number(payload.duration ?? payload.durationSeconds ?? 0) || 0,
        recordingUrl: asString(payload.recordingUrl) ?? null,
        occurredAt: toDate(payload.occurredAt ?? payload.timestamp),
        metadata: payload,
      });
    }

    if (activation && (isActivationStatus || !isSms)) {
      await db
        .update(numberActivations)
        .set({
          status: mapActivationStatus(asString(payload.status) ?? activation.status),
          expiresAt: payload.expiresAt ? toDate(payload.expiresAt) : activation.expiresAt,
          lastCheckedAt: new Date(),
        })
        .where(eq(numberActivations.id, activation.id));
    }

    const processed = Boolean(isSms || isCall || isActivationStatus);
    await db
      .update(webhookEvents)
      .set({ status: processed ? "processed" : "ignored", processedAt: new Date() })
      .where(eq(webhookEvents.id, record.id));

    return NextResponse.json({ ok: true, processed });
  } catch (error) {
    await db
      .update(webhookEvents)
      .set({ status: "failed", processedAt: new Date(), errorMessage: (error as Error).message })
      .where(eq(webhookEvents.id, record.id));
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
