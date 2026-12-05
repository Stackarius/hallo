export type PaymentMode = "sandbox" | "bachs" | "disabled";

export type PaymentErrorCode =
  "not_configured" | "unsupported" | "amount_mismatch" | "verification_failed";

export class PaymentError extends Error {
  readonly code: PaymentErrorCode;

  constructor(code: PaymentErrorCode, message: string) {
    super(message);
    this.name = "PaymentError";
    this.code = code;
  }
}

export type PaymentIntent = {
  reference: string;
  status: "pending" | "paid" | "failed";
  redirectUrl?: string;
};

export type PaymentVerification = {
  status: "pending" | "paid" | "failed";
  amountMinor?: number;
  currency?: string;
  raw?: Record<string, unknown>;
};

export type CreateIntentInput = {
  orderId: string;
  amountMinor: number;
  currency: string;
  customerEmail: string;
  idempotencyKey: string;
};

export interface PaymentProvider {
  readonly mode: PaymentMode;
  createIntent(input: CreateIntentInput): Promise<PaymentIntent>;
  verify(reference: string): Promise<PaymentVerification>;
}
