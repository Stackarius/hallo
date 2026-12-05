import { describe, expect, it } from "vitest";
import {
  canTransitionOrder,
  deriveOrderStatus,
  extractOtp,
  isActivationExpired,
  isTerminalOrderStatus,
  mapActivationStatus,
  numberTypeForCapabilities,
} from "@/modules/numbers/status";

describe("order status", () => {
  it("allows only defined transitions", () => {
    expect(canTransitionOrder("pending_payment", "paid")).toBe(true);
    expect(canTransitionOrder("pending_payment", "provisioning")).toBe(false);
    expect(canTransitionOrder("provisioning", "active")).toBe(true);
    expect(canTransitionOrder("completed", "provisioning")).toBe(false);
    expect(canTransitionOrder("paid", "paid")).toBe(true);
  });

  it("marks terminal statuses", () => {
    expect(isTerminalOrderStatus("completed")).toBe(true);
    expect(isTerminalOrderStatus("provisioning")).toBe(false);
  });

  it("does not mark an order complete before payment", () => {
    expect(
      deriveOrderStatus({
        paymentStatus: "pending",
        itemStatuses: ["delivered"],
        hasRental: false,
      }),
    ).toBe("pending_payment");
  });

  it("derives fulfilment, rental, and failure states", () => {
    expect(
      deriveOrderStatus({ paymentStatus: "paid", itemStatuses: ["delivered"], hasRental: false }),
    ).toBe("fulfilled");
    expect(
      deriveOrderStatus({ paymentStatus: "paid", itemStatuses: ["delivered"], hasRental: true }),
    ).toBe("active");
    expect(
      deriveOrderStatus({ paymentStatus: "paid", itemStatuses: ["failed"], hasRental: false }),
    ).toBe("failed");
    expect(
      deriveOrderStatus({
        paymentStatus: "paid",
        itemStatuses: ["provisioning"],
        hasRental: false,
      }),
    ).toBe("provisioning");
  });

  it("extracts OTP codes", () => {
    expect(extractOtp("Your code is 482913.")).toBe("482913");
    expect(extractOtp("Use 12345678 to verify")).toBe("12345678");
    expect(extractOtp("No code here")).toBeNull();
  });

  it("maps provider activation statuses", () => {
    expect(mapActivationStatus("success")).toBe("active");
    expect(mapActivationStatus("canceled")).toBe("cancelled");
    expect(mapActivationStatus("done")).toBe("completed");
    expect(mapActivationStatus("weird")).toBe("pending");
  });

  it("detects expired activations", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    expect(isActivationExpired("2025-12-31T23:59:00.000Z", now)).toBe(true);
    expect(isActivationExpired("2026-01-01T00:01:00.000Z", now)).toBe(false);
    expect(isActivationExpired(null, now)).toBe(false);
  });

  it("maps capabilities to number type", () => {
    expect(numberTypeForCapabilities(["incoming_sms", "incoming_voice"])).toBe("voice_sms");
    expect(numberTypeForCapabilities(["incoming_sms"])).toBe("sms");
  });
});
