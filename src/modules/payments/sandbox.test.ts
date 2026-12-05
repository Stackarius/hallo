import { describe, expect, it } from "vitest";
import { PaymentError } from "@/modules/payments/provider";
import {
  BachsPaymentProvider,
  DisabledPaymentProvider,
  SandboxPaymentProvider,
} from "@/modules/payments/sandbox";

describe("payment providers", () => {
  it("captures sandbox payments before verification", async () => {
    const provider = new SandboxPaymentProvider();
    const intent = await provider.createIntent({
      orderId: "order-1",
      amountMinor: 1500,
      currency: "NGN",
      customerEmail: "test@example.com",
      idempotencyKey: "pay-1",
    });
    expect(intent).toEqual({ reference: "sbx_order-1", status: "pending" });
    expect((await provider.verify(intent.reference)).status).toBe("pending");

    provider.capture(intent.reference);
    expect((await provider.verify(intent.reference)).status).toBe("paid");
  });

  it("does not fake Bachs or disabled payments", async () => {
    await expect(new BachsPaymentProvider().createIntent()).rejects.toBeInstanceOf(PaymentError);
    await expect(new DisabledPaymentProvider().verify()).rejects.toBeInstanceOf(PaymentError);
  });
});
