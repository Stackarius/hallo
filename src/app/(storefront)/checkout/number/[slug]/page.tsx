import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info, Lock, ShieldCheck, Wallet } from "lucide-react";
import { getNumberCatalogue, getNumberOffer } from "@/modules/numbers/catalogue";
import { getPaymentMode } from "@/modules/payments";
import { getServerSession } from "@/lib/auth";
import { capabilityLabels } from "@/modules/numbers/catalogue-core";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { PurchasePanel } from "@/components/numbers/purchase-panel";

export const instant = false;

export default async function NumberCheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const offer = await getNumberOffer(slug);
  if (!offer) notFound();

  const [session, catalogue] = await Promise.all([getServerSession(), getNumberCatalogue()]);
  const paymentsMode = getPaymentMode();
  const totalMinor = offer.priceUsdMinor;

  return (
    <div className="container-page py-8 md:py-10">
      <Link
        href={`/numbers/${offer.slug}`}
        className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to number
      </Link>

      <div className="mt-6 max-w-2xl">
        <p className="section-kicker">Order review</p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.5rem]">
          Check your order.
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
          Review the number and price before continuing. An order is created first, and payment is
          verified before the provider is asked to provision anything.
        </p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-4">
          <div className="card-surface p-5">
            <div className="flex items-start gap-4">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-muted text-2xl"
                aria-hidden="true"
              >
                {offer.flag ?? "🌐"}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-foreground">
                      {offer.mode === "activation"
                        ? `${offer.serviceName ?? "SMS"} activation · ${offer.countryName}`
                        : `${offer.countryName} private number`}
                    </p>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {offer.countryName} ·{" "}
                      {offer.mode === "activation"
                        ? `${offer.activationTtlMinutes ?? 20} min window`
                        : `${offer.rentalDays ?? 30} days`}
                    </p>
                  </div>
                  <p className="shrink-0 text-[15px] font-semibold text-foreground">
                    {formatNgn(totalMinor)}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant={offer.mode === "activation" ? "accent" : "default"}>
                    {offer.mode === "activation" ? "Activation" : "Rental"}
                  </Badge>
                  <Badge variant="default">Quantity 1</Badge>
                  <Badge variant="default">
                    {capabilityLabels(offer.capabilities).slice(0, 2).join(" · ")}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                Payment method
              </h2>
              <Badge
                variant={
                  paymentsMode === "sandbox"
                    ? "warn"
                    : paymentsMode === "bachs"
                      ? "accent"
                      : "default"
                }
              >
                {paymentsMode === "sandbox"
                  ? "Sandbox"
                  : paymentsMode === "bachs"
                    ? "Bachs"
                    : "Not configured"}
              </Badge>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-[16px] border border-border bg-surface p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                <Wallet className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-foreground">
                  {paymentsMode === "sandbox"
                    ? "Sandbox payments"
                    : paymentsMode === "bachs"
                      ? "Bachs"
                      : "Payments disabled"}
                </p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  {paymentsMode === "sandbox"
                    ? "Simulated capture for development. No money moves."
                    : paymentsMode === "bachs"
                      ? "Server-side verification before fulfilment."
                      : "No payment provider is configured in this environment."}
                </p>
              </div>
              <Lock className="h-4 w-4 shrink-0 text-subtle" />
            </div>
            <p className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-subtle">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Provider costs and prices are resolved on the server. The browser never receives
              provider API keys, and the final total is recalculated before checkout.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Verified totals",
                body: "Prices are recalculated on the server before an order is created.",
              },
              {
                icon: Lock,
                title: "Order before charge",
                body: "Payment and provisioning are separate, auditable steps.",
              },
              {
                icon: Info,
                title: "Provider-driven",
                body: "Availability and capabilities follow the connected number provider.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[16px] border border-border bg-surface p-4"
                >
                  <Icon className="h-5 w-5 text-accent" />
                  <p className="mt-3 text-[13px] font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-[16px] border border-border bg-muted/40 p-4 text-[12px] leading-5 text-muted-foreground">
            Platform acceptance is not guaranteed, and a temporary activation expires at the end of
            its window. Failed provisioning is recorded and refunded rather than silently marked
            successful.
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="hero-panel rounded-[24px] p-6">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Order summary
            </h2>
            <div className="mt-4 space-y-0 divide-y divide-border border-y border-border">
              {[
                ["Subtotal", formatNgn(totalMinor)],
                ["Fees", formatNgn(0)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 py-3 text-[14px]"
                >
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-foreground">{value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[14px] font-semibold text-foreground">Total</span>
                <span className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">
                  {formatNgn(totalMinor)}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <PurchasePanel
                offerSlug={offer.slug}
                mode={offer.mode}
                priceLabel={formatNgn(totalMinor)}
                signedIn={Boolean(session?.user)}
                paymentsMode={paymentsMode}
                providerMode={catalogue.mode}
              />
            </div>

            <Link
              href="/numbers"
              className="mt-4 inline-flex w-full items-center justify-center gap-1 text-[13px] font-medium text-accent hover:text-accent-strong"
            >
              Keep browsing numbers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
