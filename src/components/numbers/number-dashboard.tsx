"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  Inbox,
  Loader2,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/numbers/service-icon";
import type {
  DashboardActivation,
  DashboardData,
  DashboardMessage,
  DashboardRental,
} from "@/components/numbers/dashboard-types";

const SERVICE_ICON: Record<string, string> = {
  whatsapp: "message-circle",
  telegram: "send",
  instagram: "instagram",
  facebook: "facebook",
  tiktok: "music",
  google: "search",
};

function flagFromCode(code: string) {
  if (!/^[A-Za-z]{2}$/.test(code)) return "🌐";
  return code.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

function formatWhen(value: string | null) {
  if (!value) return "Pending";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Pending";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusVariant(status: string): "accent" | "warn" | "danger" | "default" {
  if (status === "active" || status === "completed") return "accent";
  if (status === "pending" || status === "provisioning") return "warn";
  if (status === "failed" || status === "cancelled" || status === "expired") return "danger";
  return "default";
}

const SUCCESS = new Set(["active", "provisioning", "pending"]);

function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      {copied ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : label}
    </button>
  );
}

function MessageList({ messages }: { messages: DashboardMessage[] }) {
  if (messages.length === 0) {
    return (
      <p className="rounded-[12px] border border-dashed border-border-strong bg-surface px-3 py-3 text-[11.5px] text-subtle">
        No messages yet. This updates automatically.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {messages.slice(-4).map((message) => (
        <li key={message.id} className="rounded-[12px] border border-border bg-surface p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 flex-1 text-[11.5px] leading-5 text-foreground">{message.body}</p>
            {message.otpCode ? (
              <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-accent">
                {message.otpCode}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 text-[10px] text-subtle">
            {message.sender} · {formatWhen(message.receivedAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}

function ActivationCard({
  activation,
  busy,
  onCancel,
}: {
  activation: DashboardActivation;
  busy: boolean;
  onCancel: (id: string) => void;
}) {
  const [showMessages, setShowMessages] = useState(false);
  const canCancel = SUCCESS.has(activation.status);

  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-muted text-foreground">
            <ServiceIcon name={SERVICE_ICON[activation.serviceKey]} className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-foreground">
              {activation.serviceName ?? activation.serviceKey}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {flagFromCode(activation.countryCode)} {activation.countryCode} · SMS activation
            </p>
          </div>
        </div>
        <Badge variant={statusVariant(activation.status)}>{activation.status}</Badge>
      </div>

      <div className="mt-4 rounded-[14px] border border-border bg-surface p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-subtle">Number</p>
            <p className="mt-0.5 font-mono text-[15px] font-semibold text-foreground">
              {activation.phoneNumber ?? "Allocating…"}
            </p>
          </div>
          {activation.otpCode ? <CopyButton value={activation.otpCode} label="Copy code" /> : null}
        </div>
        {activation.otpCode ? (
          <p className="mt-2 font-mono text-[22px] font-semibold tracking-[0.12em] text-accent">
            {activation.otpCode}
          </p>
        ) : (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            {activation.status === "active" ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Clock className="h-3 w-3" />
            )}
            {activation.status === "active"
              ? "Waiting for the verification code"
              : "OTP appears here when the provider delivers it"}
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" /> Expires {formatWhen(activation.expiresAt)}
        </span>
        <button
          type="button"
          onClick={() => setShowMessages((value) => !value)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-strong"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {activation.messages.length} messages
        </button>
      </div>

      {showMessages ? (
        <div className="mt-3">
          <MessageList messages={activation.messages} />
        </div>
      ) : null}

      {canCancel ? (
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full"
          disabled={busy}
          onClick={() => onCancel(activation.id)}
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <XCircle className="h-3.5 w-3.5" />
          )}
          Cancel activation
        </Button>
      ) : null}
    </div>
  );
}

function RentalCard({
  rental,
  busy,
  onRenew,
  onRelease,
}: {
  rental: DashboardRental;
  busy: boolean;
  onRenew: (rental: DashboardRental) => void;
  onRelease: (id: string) => void;
}) {
  const [showMessages, setShowMessages] = useState(false);
  const canManage = rental.status === "active";

  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-muted text-lg">
            {flagFromCode(rental.countryCode)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-foreground">
              {rental.countryCode} private number
            </p>
            <p className="text-[11px] text-muted-foreground">
              {rental.numberType === "voice_sms"
                ? "Voice + SMS"
                : rental.numberType === "voice"
                  ? "Voice"
                  : "SMS receiving"}
              {rental.renewalCount > 0 ? ` · renewed ${rental.renewalCount}×` : ""}
            </p>
          </div>
        </div>
        <Badge variant={statusVariant(rental.status)}>{rental.status}</Badge>
      </div>

      <div className="mt-4 rounded-[14px] border border-border bg-surface p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-subtle">Number</p>
            <p className="mt-0.5 font-mono text-[15px] font-semibold text-foreground">
              {rental.phoneNumber ?? "Assigning…"}
            </p>
          </div>
          {rental.phoneNumber ? (
            <CopyButton value={rental.phoneNumber} label="Copy number" />
          ) : null}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {rental.capabilities.map((capability) => (
            <span
              key={capability}
              className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
            >
              {capability === "voice" ? "Voice" : capability === "sms" ? "SMS" : capability}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" /> Ends {formatWhen(rental.endsAt)}
        </span>
        <button
          type="button"
          onClick={() => setShowMessages((value) => !value)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-strong"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {rental.messages.length} messages
        </button>
      </div>

      {showMessages ? (
        <div className="mt-3">
          <MessageList messages={rental.messages} />
        </div>
      ) : null}

      {canManage ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={busy || !rental.offerSlug}
            onClick={() => onRenew(rental)}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Renew
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onRelease(rental.id)}>
            <XCircle className="h-3.5 w-3.5" /> Release
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function NumberDashboard({
  initialData,
  sandbox,
  paymentsMode,
}: {
  initialData: DashboardData;
  sandbox: boolean;
  paymentsMode: "sandbox" | "bachs" | "disabled";
}) {
  const [data, setData] = useState(initialData);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/account/numbers", { cache: "no-store" });
      if (!response.ok) return;
      const next = (await response.json()) as DashboardData;
      if (mounted.current) setData(next);
    } catch {
      // Keep the last known snapshot.
    } finally {
      if (mounted.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(refresh, 20_000);
    const onFocus = () => {
      void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  async function run(id: string, action: () => Promise<Response>, successMessage: string) {
    setBusyId(id);
    setError(null);
    try {
      const response = await action();
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? successMessage);
        return;
      }
      await refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      if (mounted.current) setBusyId(null);
    }
  }

  function cancelActivation(id: string) {
    void run(
      id,
      () => fetch(`/api/numbers/activations/${id}/cancel`, { method: "POST" }),
      "Could not cancel the activation.",
    );
  }

  function releaseRental(id: string) {
    void run(
      id,
      () => fetch(`/api/numbers/rentals/${id}/release`, { method: "POST" }),
      "Could not release the number.",
    );
  }

  function renewRental(rental: DashboardRental) {
    if (!rental.offerSlug) return;
    const key =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `renew-${Date.now()}`;
    void (async () => {
      setBusyId(rental.id);
      setError(null);
      try {
        const response = await fetch(`/api/numbers/rentals/${rental.id}/renew`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offerSlug: rental.offerSlug, idempotencyKey: key }),
        });
        const body = (await response.json().catch(() => null)) as {
          error?: string;
          orderId?: string;
        } | null;
        if (!response.ok || !body?.orderId) {
          setError(body?.error ?? "Could not create the renewal order.");
          return;
        }
        if (paymentsMode === "sandbox") {
          const pay = await fetch(`/api/orders/${body.orderId}/sandbox-pay`, { method: "POST" });
          if (!pay.ok) {
            const payBody = (await pay.json().catch(() => null)) as { error?: string } | null;
            setError(payBody?.error ?? "Sandbox renewal payment failed.");
            return;
          }
        }
        await refresh();
      } catch {
        setError("Network error. Please try again.");
      } finally {
        if (mounted.current) setBusyId(null);
      }
    })();
  }

  const activeActivations = data.activations.filter((item) => SUCCESS.has(item.status));
  const activeRentals = data.rentals.filter((item) => item.status === "active");
  const totalMessages =
    data.activations.reduce((sum, item) => sum + item.messages.length, 0) +
    data.rentals.reduce((sum, item) => sum + item.messages.length, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <p className="section-kicker">Numbers & inbox</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Your numbers
          </h1>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Verifications and private rentals, with codes scoped to your account.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button asChild size="sm">
            <Link href="/numbers">
              <Plus className="h-4 w-4" /> Get a number
            </Link>
          </Button>
        </div>
      </div>

      {sandbox ? (
        <p className="flex items-start gap-2 rounded-[14px] border border-accent-line bg-accent-soft p-3 text-[11.5px] leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          Sandbox numbers and OTPs are simulated for development.
        </p>
      ) : null}

      {error ? (
        <p className="rounded-[14px] border border-[#4A2A26] bg-danger-soft p-3 text-[12px] text-danger">
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-3 gap-2.5">
        {[
          ["Active activations", activeActivations.length],
          ["Active rentals", activeRentals.length],
          ["Messages", totalMessages],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[14px] border border-border bg-surface p-3.5">
            <p className="text-[20px] font-semibold leading-none text-foreground">{value}</p>
            <p className="mt-1.5 text-[10.5px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {data.activations.length === 0 && data.rentals.length === 0 ? (
        <section className="rounded-[22px] border border-dashed border-border-strong bg-surface p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Inbox className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[14px] font-semibold text-foreground">No numbers yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[12px] leading-5 text-muted-foreground">
            Start with a service-specific SMS activation, or rent a private number that stays yours
            for the rental term.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button asChild size="sm">
              <Link href="/numbers?tab=activation">
                <MessageSquare className="h-4 w-4" /> SMS activation
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/numbers?tab=rental">
                <Phone className="h-4 w-4" /> Private rental
              </Link>
            </Button>
          </div>
        </section>
      ) : null}

      {data.activations.length > 0 ? (
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              SMS activations
            </h2>
            <span className="text-[11.5px] text-muted-foreground">
              {data.activations.length} total
            </span>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {data.activations.map((activation) => (
              <ActivationCard
                key={activation.id}
                activation={activation}
                busy={busyId === activation.id}
                onCancel={cancelActivation}
              />
            ))}
          </div>
        </section>
      ) : null}

      {data.rentals.length > 0 ? (
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Private rentals
            </h2>
            <span className="text-[11.5px] text-muted-foreground">{data.rentals.length} total</span>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {data.rentals.map((rental) => (
              <RentalCard
                key={rental.id}
                rental={rental}
                busy={busyId === rental.id}
                onRenew={renewRental}
                onRelease={releaseRental}
              />
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex items-start gap-3 rounded-[16px] border border-border bg-muted/40 p-4 text-[12px] leading-5 text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p>
          Codes are visible only to you. Temporary activations end automatically, and released
          rentals stop receiving messages immediately.
        </p>
      </div>
    </div>
  );
}
