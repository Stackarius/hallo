import "server-only";
import { env } from "@/lib/env/server";
import { BachsPaymentProvider, DisabledPaymentProvider, SandboxPaymentProvider } from "./sandbox";
import type { PaymentMode, PaymentProvider } from "./provider";

let cached: PaymentProvider | null = null;
let override: PaymentProvider | null = null;

export function resolvePaymentMode(): PaymentMode {
  if (env.PAYMENTS_MODE) return env.PAYMENTS_MODE;
  return env.NODE_ENV === "production" ? "disabled" : "sandbox";
}

export function getPaymentProvider(): PaymentProvider {
  if (override) return override;
  if (cached) return cached;
  const mode = resolvePaymentMode();
  cached =
    mode === "sandbox"
      ? new SandboxPaymentProvider()
      : mode === "bachs"
        ? new BachsPaymentProvider()
        : new DisabledPaymentProvider();
  return cached;
}

export function setPaymentProviderForTests(provider: PaymentProvider | null) {
  override = provider;
}

export function getPaymentMode(): PaymentMode {
  return getPaymentProvider().mode;
}

export function resetPaymentProviderCache() {
  cached = null;
  override = null;
}
