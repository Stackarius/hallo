"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, CreditCard, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

type PurchasePanelProps = {
  offerSlug: string;
  mode: "activation" | "rental";
  priceLabel: string;
  signedIn: boolean;
  paymentsMode: "sandbox" | "bachs" | "disabled";
  providerMode: "sandbox" | "live" | "unconfigured";
};

type Status = "idle" | "creating" | "paying" | "awaiting_payment" | "done" | "error";

export function PurchasePanel({
  offerSlug,
  mode,
  priceLabel,
  signedIn,
  paymentsMode,
  providerMode,
}: PurchasePanelProps) {
  const router = useRouter();
  const idempotencyKey = useRef<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const busy = status === "creating" || status === "paying";
  const disabled = !signedIn || providerMode === "unconfigured" || paymentsMode === "disabled";

  async function purchase() {
    if (!signedIn) {
      router.push(`/login?redirect=/checkout/number/${offerSlug}`);
      return;
    }
    setStatus("creating");
    setMessage(null);

    const key =
      idempotencyKey.current ??
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `idem-${Date.now()}`);
    idempotencyKey.current = key;

    try {
      const endpoint = mode === "activation" ? "/api/numbers/activations" : "/api/numbers/rentals";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerSlug, idempotencyKey: key }),
      });
      const data = (await response.json()) as {
        error?: string;
        orderId?: string;
        orderNumber?: string;
        activationId?: string | null;
        rentalId?: string | null;
      };
      if (!response.ok || !data.orderId) {
        setStatus("error");
        setMessage(data.error ?? "The order could not be created.");
        return;
      }
      setOrderNumber(data.orderNumber ?? null);

      if (paymentsMode === "sandbox") {
        setStatus("paying");
        const payResponse = await fetch(`/api/orders/${data.orderId}/sandbox-pay`, {
          method: "POST",
        });
        const payData = (await payResponse.json()) as {
          error?: string;
          ok?: boolean;
          fulfilment?: { status?: string };
        };
        if (!payResponse.ok || payData.ok === false) {
          setStatus("error");
          setMessage(payData.error ?? "Sandbox payment did not complete.");
          return;
        }
        setStatus("done");
        router.push("/account/numbers");
        router.refresh();
        return;
      }

      setStatus("awaiting_payment");
      setMessage(
        `Order ${data.orderNumber ?? data.orderId} created. Payment is required before provisioning; complete it with the configured payment provider.`,
      );
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Payment</h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium ${
            paymentsMode === "sandbox"
              ? "border-[#4A3A22] bg-warning-soft text-warning"
              : "border-border bg-surface text-muted-foreground"
          }`}
        >
          <CreditCard className="h-3 w-3" />
          {paymentsMode === "sandbox" ? "Sandbox" : paymentsMode === "bachs" ? "Bachs" : "Disabled"}
        </span>
      </div>

      <div className="flex items-start gap-3 rounded-[14px] border border-border bg-surface p-4 text-[12px] leading-5 text-muted-foreground">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p>
          Payment is verified on the server and never exposes provider keys to the browser.
          Provisioning starts only after a verified payment, and failed provisioning triggers a
          refund record.
        </p>
      </div>

      {providerMode === "unconfigured" ? (
        <p className="flex items-start gap-2 rounded-[14px] border border-[#4A3A22] bg-warning-soft p-3 text-[12px] leading-5 text-muted-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          No number provider is configured, so this order cannot be provisioned yet.
        </p>
      ) : null}

      {message ? (
        <p
          className={`flex items-start gap-2 rounded-[14px] border p-3 text-[12px] leading-5 ${
            status === "error"
              ? "border-[#4A2A26] bg-danger-soft text-danger"
              : status === "done"
                ? "border-accent-line bg-accent-soft text-accent"
                : "border-border bg-surface text-muted-foreground"
          }`}
        >
          {status === "done" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {message}
        </p>
      ) : null}

      <Button onClick={purchase} disabled={disabled || busy} className="w-full" size="lg">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {!signedIn
          ? "Sign in to continue"
          : status === "creating"
            ? "Creating order…"
            : status === "paying"
              ? "Simulating payment…"
              : status === "awaiting_payment"
                ? "Order created — awaiting payment"
                : status === "done"
                  ? "View my numbers"
                  : paymentsMode === "sandbox"
                    ? `Create order & sandbox pay ${priceLabel}`
                    : `Create order · ${priceLabel}`}
      </Button>

      {paymentsMode === "sandbox" ? (
        <p className="text-center text-[11px] leading-5 text-subtle">
          Sandbox mode simulates payment so the fulfilment lifecycle can be exercised. No money
          moves.
        </p>
      ) : null}
      {orderNumber ? (
        <p className="text-center text-[11px] text-subtle">
          Order reference: <span className="font-medium text-foreground">{orderNumber}</span>
        </p>
      ) : null}
    </div>
  );
}
