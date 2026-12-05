import {
  PaymentError,
  type CreateIntentInput,
  type PaymentIntent,
  type PaymentProvider,
  type PaymentVerification,
} from "./provider";

export class SandboxPaymentProvider implements PaymentProvider {
  readonly mode = "sandbox" as const;
  private readonly captured = new Set<string>();

  async createIntent(input: CreateIntentInput): Promise<PaymentIntent> {
    const reference = `sbx_${input.orderId}`;
    return { reference, status: this.captured.has(reference) ? "paid" : "pending" };
  }

  async verify(reference: string): Promise<PaymentVerification> {
    return this.captured.has(reference)
      ? { status: "paid", raw: { sandbox: true, reference } }
      : { status: "pending", raw: { sandbox: true, reference } };
  }

  capture(reference: string) {
    this.captured.add(reference);
  }

  reset() {
    this.captured.clear();
  }
}

export class BachsPaymentProvider implements PaymentProvider {
  readonly mode = "bachs" as const;

  async createIntent(): Promise<PaymentIntent> {
    throw new PaymentError(
      "not_configured",
      "Bachs checkout endpoints have not been verified in this repository. Add the verified Bachs client before enabling PAYMENTS_MODE=bachs.",
    );
  }

  async verify(): Promise<PaymentVerification> {
    throw new PaymentError(
      "not_configured",
      "Bachs payment verification has not been implemented. Use PAYMENTS_MODE=sandbox for local testing.",
    );
  }
}

export class DisabledPaymentProvider implements PaymentProvider {
  readonly mode = "disabled" as const;

  async createIntent(): Promise<PaymentIntent> {
    throw new PaymentError(
      "not_configured",
      "Payments are disabled. Set PAYMENTS_MODE to enable a payment provider.",
    );
  }

  async verify(): Promise<PaymentVerification> {
    throw new PaymentError("not_configured", "Payments are disabled.");
  }
}
