export type OrderStatus =
  | "draft"
  | "pending_payment"
  | "paid"
  | "processing"
  | "provisioning"
  | "active"
  | "completed"
  | "fulfilled"
  | "failed"
  | "cancelled"
  | "expired"
  | "refunded"
  | "partially_refunded";

export const TERMINAL_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "completed",
  "fulfilled",
  "cancelled",
  "expired",
  "refunded",
  "partially_refunded",
]);

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  draft: ["pending_payment", "cancelled"],
  pending_payment: ["paid", "cancelled", "expired"],
  paid: ["processing", "provisioning", "cancelled", "refunded"],
  processing: ["provisioning", "fulfilled", "failed"],
  provisioning: ["active", "fulfilled", "failed"],
  active: ["completed", "expired", "cancelled"],
  completed: [],
  fulfilled: [],
  failed: ["refunded", "partially_refunded", "cancelled"],
  cancelled: [],
  expired: [],
  refunded: [],
  partially_refunded: [],
};

export function canTransitionOrder(from: OrderStatus, to: OrderStatus) {
  if (from === to) return true;
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function isTerminalOrderStatus(status: string) {
  return TERMINAL_ORDER_STATUSES.has(status as OrderStatus);
}

export function deriveOrderStatus(input: {
  paymentStatus: string;
  itemStatuses: string[];
  hasRental: boolean;
}) {
  if (input.paymentStatus !== "paid") return "pending_payment" as const;
  if (input.itemStatuses.some((status) => status === "failed" || status === "cancelled")) {
    return "failed" as const;
  }
  if (input.itemStatuses.every((status) => status === "delivered")) {
    return (input.hasRental ? "active" : "fulfilled") as "active" | "fulfilled";
  }
  if (input.itemStatuses.every((status) => status === "delivered" || status === "cancelled")) {
    return "active" as const;
  }
  return "provisioning" as const;
}

export function isActivationExpired(
  expiresAt: Date | string | null | undefined,
  now: Date = new Date(),
) {
  if (!expiresAt) return false;
  const value = typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  if (Number.isNaN(value.getTime())) return false;
  return value.getTime() <= now.getTime();
}

export function extractOtp(body: string) {
  const match = body.match(/\b(\d{4,8})\b/);
  return match ? match[1] : null;
}

export function numberTypeForCapabilities(capabilities: string[]): "voice_sms" | "sms" {
  return capabilities.includes("incoming_voice") || capabilities.includes("outgoing_voice")
    ? "voice_sms"
    : "sms";
}

export function mapActivationStatus(status: string): string {
  const normalized = status.toLowerCase();
  if (
    ["active", "completed", "expired", "cancelled", "failed", "pending", "provisioning"].includes(
      normalized,
    )
  ) {
    return normalized;
  }
  if (normalized === "success" || normalized === "received") return "active";
  if (normalized === "canceled") return "cancelled";
  if (normalized === "done") return "completed";
  return "pending";
}
