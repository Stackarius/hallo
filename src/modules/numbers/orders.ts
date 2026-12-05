import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  numberActivations,
  numberRentals,
  orderItems,
  orders,
  payments,
  refunds,
} from "../../../drizzle/schema";
import { getNumberProvider } from "./provider/registry";
import type { ProviderOffer } from "./provider/types";
import { getPaymentProvider } from "../payments/registry";
import { PaymentError } from "../payments/provider";
import { mapActivationStatus, numberTypeForCapabilities } from "./status";
import {
  ensureProviderAccount,
  makeOrderNumber,
  recordAudit,
  recordFulfilmentEvent,
  recordProviderTransaction,
  requireDatabase,
} from "./persistence";

export type CreateNumberOrderInput = {
  userId: string;
  email: string;
  name?: string | null;
  offer: ProviderOffer;
  offerId?: string | null;
  idempotencyKey: string;
};

export type CreateNumberOrderResult = {
  orderId: string;
  orderNumber: string;
  status: string;
  itemId: string;
  activationId: string | null;
  rentalId: string | null;
  idempotent: boolean;
};

export type FulfilmentResult = {
  orderId: string;
  status: string;
  failures: { itemId: string; message: string }[];
};

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function itemName(offer: ProviderOffer) {
  if (offer.mode === "activation") {
    return `${offer.serviceName ?? "SMS"} activation · ${offer.countryName}`;
  }
  return `${offer.countryName} number rental · ${offer.rentalDays ?? 30} days`;
}

async function findOrderByIdempotencyKey(
  idempotencyKey: string,
): Promise<CreateNumberOrderResult | null> {
  if (!db) return null;
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.idempotencyKey, idempotencyKey))
    .limit(1);
  if (!order) return null;
  const [item] = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .limit(1);
  if (!item) return null;
  const [activation] = await db
    .select({ id: numberActivations.id })
    .from(numberActivations)
    .where(eq(numberActivations.orderItemId, item.id))
    .limit(1);
  const [rental] = await db
    .select({ id: numberRentals.id })
    .from(numberRentals)
    .where(eq(numberRentals.orderItemId, item.id))
    .limit(1);
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    itemId: item.id,
    activationId: activation?.id ?? null,
    rentalId: rental?.id ?? null,
    idempotent: true,
  };
}

export async function createNumberOrder(
  input: CreateNumberOrderInput,
): Promise<CreateNumberOrderResult> {
  const database = requireDatabase();
  const existing = await findOrderByIdempotencyKey(input.idempotencyKey);
  if (existing) return existing;

  const provider = getNumberProvider();
  const metadata = {
    offerSlug: input.offer.slug,
    externalOfferId: input.offer.externalId,
    mode: input.offer.mode,
    serviceKey: input.offer.serviceKey ?? null,
    serviceName: input.offer.serviceName ?? null,
    countryCode: input.offer.countryCode,
    countryName: input.offer.countryName,
    rentalDays: input.offer.rentalDays ?? null,
    capabilities: input.offer.capabilities,
    activationTtlMinutes: input.offer.activationTtlMinutes ?? null,
    providerMode: provider.mode,
  };

  let orderId: string | null = null;

  try {
    const [order] = await database
      .insert(orders)
      .values({
        orderNumber: makeOrderNumber(),
        userId: input.userId,
        customerEmail: input.email,
        customerName: input.name ?? null,
        status: "pending_payment",
        currency: "USD",
        subtotalMinor: input.offer.priceUsdMinor,
        feesMinor: 0,
        totalMinor: input.offer.priceUsdMinor,
        paymentStatus: "pending",
        fulfilmentStatus: "not_started",
        idempotencyKey: input.idempotencyKey,
        metadata,
      })
      .returning({ id: orders.id, orderNumber: orders.orderNumber });
    if (!order) throw new Error("Order could not be created.");
    orderId = order.id;

    const [item] = await database
      .insert(orderItems)
      .values({
        orderId: order.id,
        offerId: input.offerId ?? null,
        kind: "virtual_number",
        name: itemName(input.offer),
        quantity: 1,
        unitPriceMinor: input.offer.priceUsdMinor,
        totalMinor: input.offer.priceUsdMinor,
        currency: "USD",
        fulfilmentStatus: "not_started",
        metadata,
      })
      .returning({ id: orderItems.id });
    if (!item) throw new Error("Order item could not be created.");

    let activationId: string | null = null;
    let rentalId: string | null = null;

    if (input.offer.mode === "activation") {
      const [activation] = await database
        .insert(numberActivations)
        .values({
          orderItemId: item.id,
          userId: input.userId,
          serviceKey: input.offer.serviceKey ?? "unknown",
          serviceName: input.offer.serviceName ?? null,
          countryCode: input.offer.countryCode,
          status: "pending",
          idempotencyKey: `${input.idempotencyKey}:activation`,
          metadata: { externalOfferId: input.offer.externalId, offerSlug: input.offer.slug },
        })
        .returning({ id: numberActivations.id });
      activationId = activation?.id ?? null;
    } else {
      const [rental] = await database
        .insert(numberRentals)
        .values({
          orderItemId: item.id,
          userId: input.userId,
          countryCode: input.offer.countryCode,
          numberType: numberTypeForCapabilities(input.offer.capabilities),
          rentalMode: "dedicated",
          capabilities: input.offer.capabilities,
          status: "pending",
          idempotencyKey: `${input.idempotencyKey}:rental`,
          metadata: {
            externalOfferId: input.offer.externalId,
            offerSlug: input.offer.slug,
            durationDays: input.offer.rentalDays ?? 30,
          },
        })
        .returning({ id: numberRentals.id });
      rentalId = rental?.id ?? null;
    }

    await recordFulfilmentEvent({
      orderId: order.id,
      orderItemId: item.id,
      type: "order_created",
      status: "pending_payment",
      payload: { offerSlug: input.offer.slug, mode: input.offer.mode },
    });
    await recordAudit({
      actorUserId: input.userId,
      action: "order.created",
      entityType: "order",
      entityId: order.id,
      after: { status: "pending_payment", totalMinor: input.offer.priceUsdMinor, currency: "USD" },
    });

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: "pending_payment",
      itemId: item.id,
      activationId,
      rentalId,
      idempotent: false,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const raced = await findOrderByIdempotencyKey(input.idempotencyKey);
      if (raced) return raced;
    }
    if (orderId) {
      await database.delete(orders).where(eq(orders.id, orderId));
    }
    throw error;
  }
}

export async function startOrderPayment(input: { orderId: string; userId: string }) {
  const database = requireDatabase();
  const [order] = await database
    .select()
    .from(orders)
    .where(and(eq(orders.id, input.orderId), eq(orders.userId, input.userId)))
    .limit(1);
  if (!order) return null;

  const provider = getPaymentProvider();
  const intent = await provider.createIntent({
    orderId: order.id,
    amountMinor: order.totalMinor,
    currency: order.currency,
    customerEmail: order.customerEmail,
    idempotencyKey: `payment:${order.id}`,
  });

  const [existing] = await database
    .select({ id: payments.id })
    .from(payments)
    .where(eq(payments.idempotencyKey, `payment:${order.id}`))
    .limit(1);
  if (!existing) {
    await database.insert(payments).values({
      orderId: order.id,
      provider: provider.mode,
      providerReference: intent.reference,
      status: "pending",
      amountMinor: order.totalMinor,
      currency: order.currency,
      idempotencyKey: `payment:${order.id}`,
      rawPayload: intent.redirectUrl ? { redirectUrl: intent.redirectUrl } : {},
    });
  }

  return { order, intent };
}

export async function markOrderPaid(input: {
  orderId: string;
  reference: string;
  amountMinor: number;
  currency?: string;
  method?: string;
  raw?: Record<string, unknown>;
}) {
  const database = requireDatabase();
  const [order] = await database.select().from(orders).where(eq(orders.id, input.orderId)).limit(1);
  if (!order) throw new PaymentError("verification_failed", "Order not found.");
  if (order.paymentStatus === "paid") return order;

  if (input.amountMinor !== order.totalMinor) {
    throw new PaymentError(
      "amount_mismatch",
      `Payment amount ${input.amountMinor} does not match order total ${order.totalMinor}.`,
    );
  }

  const provider = getPaymentProvider();
  await database
    .insert(payments)
    .values({
      orderId: order.id,
      provider: provider.mode,
      providerReference: input.reference,
      status: "paid",
      amountMinor: input.amountMinor,
      currency: input.currency ?? order.currency,
      method: input.method ?? null,
      idempotencyKey: `payment:${order.id}`,
      rawPayload: input.raw ?? {},
    })
    .onConflictDoNothing({ target: payments.idempotencyKey });

  await database
    .update(payments)
    .set({
      status: "paid",
      providerReference: input.reference,
      amountMinor: input.amountMinor,
      currency: input.currency ?? order.currency,
      method: input.method ?? null,
      rawPayload: input.raw ?? {},
    })
    .where(eq(payments.idempotencyKey, `payment:${order.id}`));

  await database
    .update(orders)
    .set({ paymentStatus: "paid", status: "paid", fulfilmentStatus: "queued" })
    .where(eq(orders.id, order.id));

  await recordFulfilmentEvent({
    orderId: order.id,
    type: "payment_confirmed",
    status: "paid",
    payload: {
      reference: input.reference,
      amountMinor: input.amountMinor,
      currency: input.currency ?? order.currency,
    },
  });
  await recordAudit({
    actorUserId: order.userId,
    action: "payment.confirmed",
    entityType: "order",
    entityId: order.id,
    after: { paymentStatus: "paid", reference: input.reference },
  });

  return {
    ...order,
    paymentStatus: "paid" as const,
    status: "paid" as const,
    fulfilmentStatus: "queued" as const,
  };
}

export async function fulfilNumberOrder(orderId: string): Promise<FulfilmentResult> {
  const database = requireDatabase();
  const [order] = await database.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) throw new Error("Order not found.");
  if (order.paymentStatus !== "paid") {
    throw new PaymentError(
      "verification_failed",
      "Fulfilment cannot start before payment is confirmed.",
    );
  }
  if (
    ["active", "fulfilled", "completed", "refunded", "partially_refunded"].includes(order.status)
  ) {
    return { orderId, status: order.status, failures: [] };
  }

  await database
    .update(orders)
    .set({ status: "provisioning", fulfilmentStatus: "provisioning" })
    .where(eq(orders.id, orderId));
  await recordFulfilmentEvent({ orderId, type: "provisioning_started", status: "provisioning" });

  const provider = getNumberProvider();
  const providerAccountId = await ensureProviderAccount(provider);
  const items = await database.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  const failures: { itemId: string; message: string }[] = [];

  for (const item of items) {
    if (item.fulfilmentStatus === "delivered") continue;
    const metadata = asRecord(item.metadata);
    const mode = asString(metadata.mode);
    const externalOfferId = asString(metadata.externalOfferId);

    try {
      if (mode === "activation") {
        const [activation] = await database
          .select()
          .from(numberActivations)
          .where(eq(numberActivations.orderItemId, item.id))
          .limit(1);
        if (!activation) throw new Error("Activation record missing.");

        if (activation.providerActivationId) {
          const status = await provider.getActivationStatus(activation.providerActivationId);
          await database
            .update(numberActivations)
            .set({
              status: mapActivationStatus(status.status),
              phoneNumber: status.phoneNumber ?? activation.phoneNumber,
              expiresAt: status.expiresAt ? new Date(status.expiresAt) : activation.expiresAt,
              lastCheckedAt: new Date(),
            })
            .where(eq(numberActivations.id, activation.id));
        } else {
          if (provider.mode === "unconfigured") {
            throw new Error("No number provider configured.");
          }
          const result = await provider.createActivation({
            serviceKey: asString(metadata.serviceKey, activation.serviceKey),
            countryCode: asString(metadata.countryCode, activation.countryCode),
            externalOfferId,
            idempotencyKey: activation.idempotencyKey ?? `${item.id}:activation`,
          });
          await recordProviderTransaction({
            orderItemId: item.id,
            providerId: providerAccountId,
            providerReference: result.id,
            action: "create_activation",
            status: "succeeded",
            request: {
              serviceKey: metadata.serviceKey,
              countryCode: metadata.countryCode,
              offerSlug: metadata.offerSlug,
            },
            response: {
              id: result.id,
              phoneNumber: result.phoneNumber,
              status: result.status,
              expiresAt: result.expiresAt,
            },
          });
          await database
            .update(numberActivations)
            .set({
              providerId: providerAccountId,
              providerActivationId: result.id,
              phoneNumber: result.phoneNumber ?? null,
              status: mapActivationStatus(result.status),
              expiresAt: result.expiresAt ? new Date(result.expiresAt) : null,
              activatedAt: new Date(),
              lastCheckedAt: new Date(),
            })
            .where(eq(numberActivations.id, activation.id));
        }
      } else if (mode === "rental") {
        const [rental] = await database
          .select()
          .from(numberRentals)
          .where(eq(numberRentals.orderItemId, item.id))
          .limit(1);
        if (!rental) throw new Error("Rental record missing.");

        if (rental.providerRentalId) {
          const status = await provider.getRentalStatus(rental.providerRentalId);
          await database
            .update(numberRentals)
            .set({ status: status.status, endsAt: new Date(status.endsAt) })
            .where(eq(numberRentals.id, rental.id));
        } else {
          if (provider.mode === "unconfigured") {
            throw new Error("No number provider configured.");
          }
          const durationDays = asNumber(
            metadata.rentalDays ?? asRecord(rental.metadata).durationDays,
            30,
          );
          const result = await provider.rentNumber({
            countryCode: asString(metadata.countryCode, rental.countryCode ?? ""),
            externalOfferId,
            durationDays,
            idempotencyKey: rental.idempotencyKey ?? `${item.id}:rental`,
          });
          await recordProviderTransaction({
            orderItemId: item.id,
            providerId: providerAccountId,
            providerReference: result.id,
            action: "rent_number",
            status: "succeeded",
            request: {
              countryCode: metadata.countryCode,
              durationDays,
              offerSlug: metadata.offerSlug,
            },
            response: {
              id: result.id,
              phoneNumber: result.phoneNumber,
              status: result.status,
              endsAt: result.endsAt,
            },
          });
          await database
            .update(numberRentals)
            .set({
              providerId: providerAccountId,
              providerRentalId: result.id,
              phoneNumber: result.phoneNumber,
              status: result.status,
              capabilities: result.capabilities,
              startsAt: new Date(result.startsAt),
              endsAt: new Date(result.endsAt),
            })
            .where(eq(numberRentals.id, rental.id));
        }
      } else if (mode === "renewal") {
        const rentalId = asString(metadata.renewalOfRentalId);
        const [rental] = await database
          .select()
          .from(numberRentals)
          .where(and(eq(numberRentals.id, rentalId), eq(numberRentals.userId, order.userId ?? "")))
          .limit(1);
        if (!rental?.providerRentalId) throw new Error("Rental is not active at the provider.");
        const durationDays = asNumber(metadata.rentalDays, 30);
        const result = await provider.renewRental(rental.providerRentalId, durationDays);
        await database
          .update(numberRentals)
          .set({
            status: result.status,
            endsAt: new Date(result.endsAt),
            renewalCount: rental.renewalCount + 1,
          })
          .where(eq(numberRentals.id, rental.id));
        await recordProviderTransaction({
          orderItemId: item.id,
          providerId: providerAccountId,
          providerReference: result.id,
          action: "renew_rental",
          status: "succeeded",
          request: { rentalId: rental.id, durationDays },
          response: { id: result.id, status: result.status, endsAt: result.endsAt },
        });
      } else {
        throw new Error(`Unsupported fulfilment mode: ${mode || "unknown"}`);
      }

      await database
        .update(orderItems)
        .set({ fulfilmentStatus: "delivered" })
        .where(eq(orderItems.id, item.id));
      await recordFulfilmentEvent({
        orderId,
        orderItemId: item.id,
        type: "provider_succeeded",
        status: "delivered",
        payload: { mode },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Provider request failed.";
      failures.push({ itemId: item.id, message });

      if (mode === "activation") {
        await database
          .update(numberActivations)
          .set({ status: "failed" })
          .where(eq(numberActivations.orderItemId, item.id));
      } else if (mode === "rental") {
        await database
          .update(numberRentals)
          .set({ status: "failed" })
          .where(eq(numberRentals.orderItemId, item.id));
      }

      await database
        .update(orderItems)
        .set({ fulfilmentStatus: "failed" })
        .where(eq(orderItems.id, item.id));
      await recordProviderTransaction({
        orderItemId: item.id,
        providerId: providerAccountId,
        action: mode === "rental" ? "rent_number" : "create_activation",
        status: "failed",
        request: { offerSlug: metadata.offerSlug },
        errorMessage: message,
      });
      await recordFulfilmentEvent({
        orderId,
        orderItemId: item.id,
        type: "provider_failed",
        status: "failed",
        message,
      });
    }
  }

  const updatedItems = await database
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const hasRental = updatedItems.some(
    (item) => asString(asRecord(item.metadata).mode) === "rental",
  );
  const itemStatuses = updatedItems.map((item) => item.fulfilmentStatus);
  const allDelivered = itemStatuses.every((status) => status === "delivered");

  if (failures.length === 0 && allDelivered) {
    const nextStatus = hasRental ? "active" : "fulfilled";
    await database
      .update(orders)
      .set({ status: nextStatus, fulfilmentStatus: "delivered" })
      .where(eq(orders.id, orderId));
    await recordFulfilmentEvent({ orderId, type: "order_fulfilled", status: nextStatus });
    await recordAudit({
      actorUserId: order.userId,
      action: "order.fulfilled",
      entityType: "order",
      entityId: orderId,
      after: { status: nextStatus },
    });
    return { orderId, status: nextStatus, failures };
  }

  const failedTotal = updatedItems
    .filter((item) => item.fulfilmentStatus === "failed")
    .reduce((sum, item) => sum + item.totalMinor, 0);

  await database
    .update(orders)
    .set({ status: "failed", fulfilmentStatus: "failed" })
    .where(eq(orders.id, orderId));

  if (failedTotal > 0) {
    await database.insert(refunds).values({
      orderId,
      amountMinor: failedTotal,
      currency: order.currency,
      reason: "Automatic refund: provider fulfilment failed.",
      status: "pending",
    });
    await recordFulfilmentEvent({
      orderId,
      type: "refund_requested",
      status: "pending",
      payload: { amountMinor: failedTotal, currency: order.currency },
    });
  }

  await recordAudit({
    actorUserId: order.userId,
    action: "order.fulfilment_failed",
    entityType: "order",
    entityId: orderId,
    after: { status: "failed", failedTotal, failures },
  });

  return { orderId, status: "failed", failures };
}

export async function createRentalRenewalOrder(input: {
  rentalId: string;
  userId: string;
  email: string;
  name?: string | null;
  durationDays: number;
  offer: ProviderOffer;
  idempotencyKey: string;
}) {
  const database = requireDatabase();
  const existing = await findOrderByIdempotencyKey(input.idempotencyKey);
  if (existing) return existing;

  const [rental] = await database
    .select()
    .from(numberRentals)
    .where(and(eq(numberRentals.id, input.rentalId), eq(numberRentals.userId, input.userId)))
    .limit(1);
  if (!rental) return null;
  if (!rental.providerRentalId) throw new Error("Rental has not been provisioned yet.");
  if (rental.status === "cancelled" || rental.status === "failed") {
    throw new Error("This rental can no longer be renewed.");
  }

  const provider = getNumberProvider();
  const metadata = {
    mode: "renewal",
    renewalOfRentalId: rental.id,
    offerSlug: input.offer.slug,
    externalOfferId: input.offer.externalId,
    countryCode: rental.countryCode,
    rentalDays: input.durationDays,
    providerMode: provider.mode,
  };

  const [order] = await database
    .insert(orders)
    .values({
      orderNumber: makeOrderNumber(),
      userId: input.userId,
      customerEmail: input.email,
      customerName: input.name ?? null,
      status: "pending_payment",
      currency: "USD",
      subtotalMinor: input.offer.priceUsdMinor,
      feesMinor: 0,
      totalMinor: input.offer.priceUsdMinor,
      paymentStatus: "pending",
      fulfilmentStatus: "not_started",
      idempotencyKey: input.idempotencyKey,
      metadata,
    })
    .returning({ id: orders.id, orderNumber: orders.orderNumber });
  if (!order) throw new Error("Renewal order could not be created.");

  const [item] = await database
    .insert(orderItems)
    .values({
      orderId: order.id,
      kind: "virtual_number",
      name: `${rental.countryCode ?? ""} number renewal · ${input.durationDays} days`,
      quantity: 1,
      unitPriceMinor: input.offer.priceUsdMinor,
      totalMinor: input.offer.priceUsdMinor,
      currency: "USD",
      fulfilmentStatus: "not_started",
      metadata,
    })
    .returning({ id: orderItems.id });
  if (!item) throw new Error("Renewal item could not be created.");

  await recordFulfilmentEvent({
    orderId: order.id,
    orderItemId: item.id,
    type: "renewal_created",
    status: "pending_payment",
    payload: { rentalId: rental.id, durationDays: input.durationDays },
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    status: "pending_payment",
    itemId: item.id,
    activationId: null,
    rentalId: rental.id,
    idempotent: false,
  } satisfies CreateNumberOrderResult;
}

export async function getOrderWithItems(orderId: string, userId: string) {
  const database = requireDatabase();
  const [order] = await database
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
    .limit(1);
  if (!order) return null;
  const items = await database.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const [payment] = await database
    .select()
    .from(payments)
    .where(eq(payments.orderId, order.id))
    .limit(1);
  return { order, items, payment: payment ?? null };
}
