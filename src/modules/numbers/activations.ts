import "server-only";
import { and, asc, desc, eq, inArray, lt } from "drizzle-orm";
import {
  inboundMessages,
  numberActivations,
  numberRentals,
  orderItems,
} from "../../../drizzle/schema";
import { getNumberProvider } from "./provider/registry";
import { isActivationExpired, mapActivationStatus } from "./status";
import {
  ensureProviderAccount,
  recordAudit,
  recordFulfilmentEvent,
  requireDatabase,
} from "./persistence";

export type ActivationWithMessages = typeof numberActivations.$inferSelect & {
  messages: (typeof inboundMessages.$inferSelect)[];
};

export async function syncActivation(input: {
  activationId: string;
  userId?: string;
}): Promise<ActivationWithMessages | null> {
  const database = requireDatabase();
  const where = input.userId
    ? and(eq(numberActivations.id, input.activationId), eq(numberActivations.userId, input.userId))
    : eq(numberActivations.id, input.activationId);
  const [activation] = await database.select().from(numberActivations).where(where).limit(1);
  if (!activation) return null;

  let providerId = activation.providerId;
  if (!providerId) {
    const provider = getNumberProvider();
    providerId = await ensureProviderAccount(provider);
    if (providerId) {
      await database
        .update(numberActivations)
        .set({ providerId })
        .where(eq(numberActivations.id, activation.id));
    }
  }

  if (activation.providerActivationId) {
    const provider = getNumberProvider();
    let nextStatus = activation.status;
    let otpCode = activation.otpCode;
    let expiresAt = activation.expiresAt;

    try {
      const [status, messages] = await Promise.all([
        provider.getActivationStatus(activation.providerActivationId),
        provider.getMessages(activation.providerActivationId),
      ]);
      nextStatus = mapActivationStatus(status.status);
      expiresAt = status.expiresAt ? new Date(status.expiresAt) : expiresAt;

      for (const message of messages) {
        const otp = message.otpCode ?? null;
        if (otp) otpCode = otp;
        await database
          .insert(inboundMessages)
          .values({
            numberActivationId: activation.id,
            userId: activation.userId,
            providerId,
            providerMessageId: message.id,
            channel: "sms",
            sender: message.sender,
            recipient: activation.phoneNumber ?? "",
            body: message.body,
            otpCode: otp,
            status: "received",
            receivedAt: new Date(message.receivedAt),
            metadata: {},
          })
          .onConflictDoNothing({
            target: [inboundMessages.providerId, inboundMessages.providerMessageId],
          });
      }
    } catch {
      // Provider sync is best-effort; keep the last known state.
    }

    if (!otpCode) {
      const [latest] = await database
        .select({ otpCode: inboundMessages.otpCode })
        .from(inboundMessages)
        .where(eq(inboundMessages.numberActivationId, activation.id))
        .orderBy(desc(inboundMessages.receivedAt))
        .limit(1);
      otpCode = latest?.otpCode ?? null;
    }

    if (activation.status === "active" && isActivationExpired(expiresAt)) {
      nextStatus = "expired";
    }

    const completed =
      nextStatus === "completed" || nextStatus === "expired" || nextStatus === "cancelled";

    await database
      .update(numberActivations)
      .set({
        status: nextStatus,
        otpCode,
        expiresAt,
        providerId,
        lastCheckedAt: new Date(),
        completedAt: completed ? (activation.completedAt ?? new Date()) : null,
      })
      .where(eq(numberActivations.id, activation.id));

    activation.status = nextStatus;
    activation.otpCode = otpCode;
    activation.expiresAt = expiresAt;
    activation.providerId = providerId;
  }

  const messages = await database
    .select()
    .from(inboundMessages)
    .where(eq(inboundMessages.numberActivationId, activation.id))
    .orderBy(asc(inboundMessages.receivedAt));

  return { ...activation, messages };
}

export async function cancelActivation(input: { activationId: string; userId: string }) {
  const database = requireDatabase();
  const [activation] = await database
    .select()
    .from(numberActivations)
    .where(
      and(eq(numberActivations.id, input.activationId), eq(numberActivations.userId, input.userId)),
    )
    .limit(1);
  if (!activation) return null;

  if (activation.providerActivationId) {
    try {
      await getNumberProvider().cancelActivation(activation.providerActivationId);
    } catch {
      // Provider cancellation is best-effort; the local state is still revoked.
    }
  }

  await database
    .update(numberActivations)
    .set({ status: "cancelled", completedAt: new Date() })
    .where(eq(numberActivations.id, activation.id));

  if (activation.orderItemId) {
    const [row] = await database
      .select({ orderId: orderItems.orderId })
      .from(orderItems)
      .where(eq(orderItems.id, activation.orderItemId))
      .limit(1);
    if (row?.orderId) {
      await recordFulfilmentEvent({
        orderId: row.orderId,
        orderItemId: activation.orderItemId,
        type: "activation_cancelled",
        status: "cancelled",
      });
    }
  }

  await recordAudit({
    actorUserId: input.userId,
    action: "activation.cancelled",
    entityType: "number_activation",
    entityId: activation.id,
  });

  return { ...activation, status: "cancelled" };
}

export async function listUserNumbers(userId: string) {
  const database = requireDatabase();
  const activations = await database
    .select()
    .from(numberActivations)
    .where(eq(numberActivations.userId, userId))
    .orderBy(desc(numberActivations.createdAt));

  const rentals = await database
    .select()
    .from(numberRentals)
    .where(eq(numberRentals.userId, userId))
    .orderBy(desc(numberRentals.createdAt));

  const activationIds = activations.map((item) => item.id);
  const rentalIds = rentals.map((item) => item.id);
  const messages = activationIds.length
    ? await database
        .select()
        .from(inboundMessages)
        .where(inArray(inboundMessages.numberActivationId, activationIds))
        .orderBy(asc(inboundMessages.receivedAt))
    : [];
  const rentalMessages = rentalIds.length
    ? await database
        .select()
        .from(inboundMessages)
        .where(inArray(inboundMessages.numberRentalId, rentalIds))
        .orderBy(asc(inboundMessages.receivedAt))
    : [];

  return {
    activations: activations.map((activation) => ({
      ...activation,
      messages: messages.filter((message) => message.numberActivationId === activation.id),
    })),
    rentals: rentals.map((rental) => ({
      ...rental,
      messages: rentalMessages.filter((message) => message.numberRentalId === rental.id),
    })),
  };
}

export async function expireStaleNumbers(now: Date = new Date()) {
  const database = requireDatabase();
  const expiredActivations = await database
    .update(numberActivations)
    .set({ status: "expired", completedAt: now })
    .where(and(eq(numberActivations.status, "active"), lt(numberActivations.expiresAt, now)))
    .returning({ id: numberActivations.id });

  const expiredRentals = await database
    .update(numberRentals)
    .set({ status: "expired" })
    .where(and(eq(numberRentals.status, "active"), lt(numberRentals.endsAt, now)))
    .returning({ id: numberRentals.id });

  return { activations: expiredActivations.length, rentals: expiredRentals.length };
}

export async function releaseRental(input: { rentalId: string; userId: string }) {
  const database = requireDatabase();
  const [rental] = await database
    .select()
    .from(numberRentals)
    .where(and(eq(numberRentals.id, input.rentalId), eq(numberRentals.userId, input.userId)))
    .limit(1);
  if (!rental) return null;

  if (rental.providerRentalId) {
    try {
      await getNumberProvider().releaseNumber(rental.providerRentalId);
    } catch {
      // Best-effort provider release; local access is revoked regardless.
    }
  }

  await database
    .update(numberRentals)
    .set({ status: "cancelled" })
    .where(eq(numberRentals.id, rental.id));

  if (rental.orderItemId) {
    const [row] = await database
      .select({ orderId: orderItems.orderId })
      .from(orderItems)
      .where(eq(orderItems.id, rental.orderItemId))
      .limit(1);
    if (row?.orderId) {
      await recordFulfilmentEvent({
        orderId: row.orderId,
        orderItemId: rental.orderItemId,
        type: "rental_released",
        status: "cancelled",
      });
    }
  }

  await recordAudit({
    actorUserId: input.userId,
    action: "rental.released",
    entityType: "number_rental",
    entityId: rental.id,
  });

  return { ...rental, status: "cancelled" };
}

export async function syncUserNumbers(userId: string) {
  const database = requireDatabase();
  const rows = await database
    .select({ id: numberActivations.id })
    .from(numberActivations)
    .where(
      and(
        eq(numberActivations.userId, userId),
        inArray(numberActivations.status, ["active", "provisioning", "pending"]),
      ),
    )
    .limit(25);

  for (const row of rows) {
    await syncActivation({ activationId: row.id, userId });
  }

  return listUserNumbers(userId);
}
