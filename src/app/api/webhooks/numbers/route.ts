import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { env, hasDatabase } from "@/lib/env/server";
import { callEvents, inboundMessages, numberRentals, webhookEvents } from "../../../../../drizzle/schema";

const OTP_PATTERN = /\b(\d{4,8})\b/;

function asString(value: unknown) {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function verifySignature(raw: string, header: string | null) {
  if (!env.NUMBER_WEBHOOK_SECRET) return env.NODE_ENV !== "production";
  if (!header) return false;
  const provided = header.replace(/^sha256=/, "").trim();
  const expected = createHmac("sha256", env.NUMBER_WEBHOOK_SECRET).update(raw).digest("hex");
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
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
  const signatureValid = verifySignature(
    raw,
    request.headers.get("x-hallo-signature") ?? request.headers.get("x-webhook-signature"),
  );
  if (!signatureValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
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
      provider: "number_provider",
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
    const to = asString(payload.to) ?? asString(payload.recipient) ?? asString(payload.callee);
    const from = asString(payload.from) ?? asString(payload.sender) ?? asString(payload.caller);

    let rental: typeof numberRentals.$inferSelect | undefined;
    if (to) {
      [rental] = await db
        .select()
        .from(numberRentals)
        .where(eq(numberRentals.phoneNumber, to))
        .limit(1);
    }

    const rentalId = rental?.id ?? null;
    const userId = rental?.userId ?? null;

    const isSms = type.includes("sms") || type.includes("message");
    const isCall = type.includes("call") || type.includes("voice");

    if (isSms) {
      const body = asString(payload.body) ?? asString(payload.text) ?? asString(payload.message) ?? "";
      const otp = body.match(OTP_PATTERN)?.[1] ?? null;
      await db.insert(inboundMessages).values({
        numberRentalId: rentalId,
        userId,
        providerMessageId: externalId ?? null,
        channel: "sms",
        sender: from ?? "Unknown",
        recipient: to ?? "",
        body,
        otpCode: otp,
        status: "received",
        receivedAt: toDate(payload.receivedAt ?? payload.timestamp),
        metadata: payload,
      });
    } else if (isCall) {
      await db.insert(callEvents).values({
        numberRentalId: rentalId,
        userId,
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

    await db
      .update(webhookEvents)
      .set({ status: isSms || isCall ? "processed" : "ignored", processedAt: new Date() })
      .where(eq(webhookEvents.id, record.id));

    return NextResponse.json({ ok: true, processed: isSms || isCall });
  } catch (error) {
    await db
      .update(webhookEvents)
      .set({ status: "failed", processedAt: new Date(), errorMessage: (error as Error).message })
      .where(eq(webhookEvents.id, record.id));
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
