import "server-only";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { hasDatabase } from "@/lib/env/server";
import { callEvents, inboundMessages, numberRentals } from "../../drizzle/schema";
import { demoInbox, type InboxData } from "@/lib/mock/inbox";

const OTP_PATTERN = /\b(\d{4,8})\b/;

function detectOtp(body: string, stored: string | null) {
  if (stored) return stored;
  const match = body.match(OTP_PATTERN);
  return match ? match[1] : null;
}

function emptyInbox(): InboxData {
  return { demo: false, activeNumber: null, messages: [], calls: [] };
}

export async function getUserInbox(userId: string): Promise<InboxData> {
  if (!hasDatabase || !db) return demoInbox;

  try {
    const [rental] = await db
      .select()
      .from(numberRentals)
      .where(eq(numberRentals.userId, userId))
      .orderBy(desc(numberRentals.createdAt))
      .limit(1);

    if (!rental) return demoInbox;

    const [messages, calls] = await Promise.all([
      db
        .select()
        .from(inboundMessages)
        .where(or(eq(inboundMessages.userId, userId), eq(inboundMessages.numberRentalId, rental.id)))
        .orderBy(desc(inboundMessages.receivedAt))
        .limit(100),
      db
        .select()
        .from(callEvents)
        .where(or(eq(callEvents.userId, userId), eq(callEvents.numberRentalId, rental.id)))
        .orderBy(desc(callEvents.occurredAt))
        .limit(100),
    ]);

    return {
      demo: false,
      activeNumber: {
        id: rental.id,
        phoneNumber: rental.phoneNumber ?? "Pending assignment",
        countryCode: rental.countryCode ?? "",
        numberType: rental.numberType,
        rentalMode: rental.rentalMode,
        status: rental.status,
        startsAt: rental.startsAt ? rental.startsAt.toISOString() : null,
        endsAt: rental.endsAt ? rental.endsAt.toISOString() : null,
        smsCount: messages.length,
        callCount: calls.length,
      },
      messages: messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        body: m.body,
        otpCode: detectOtp(m.body, m.otpCode),
        status: m.status,
        receivedAt: m.receivedAt.toISOString(),
      })),
      calls: calls.map((c) => ({
        id: c.id,
        caller: c.caller ?? "Unknown caller",
        status: c.status,
        durationSeconds: c.durationSeconds,
        occurredAt: c.occurredAt.toISOString(),
      })),
    };
  } catch {
    return emptyInbox();
  }
}
