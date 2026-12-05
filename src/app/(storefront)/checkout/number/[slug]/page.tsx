import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Info, Lock, ShieldCheck } from "lucide-react";
import { getNumberBySlug } from "@/lib/mock/catalogue";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const typeLabel: Record<string, string> = {
  sms: "SMS receiving",
  voice_sms: "Voice + SMS",
  otp_temp: "One-time OTP",
};

export default async function NumberCheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getNumberBySlug(slug);
  if (!product) notFound();

  const subtotalMinor = product.priceUsdMinor;
  const feesMinor = 0;
  const totalMinor = subtotalMinor + feesMinor;

  return (
    <div className="container-page py-8 md:py-10">
      <Link href={`/numbers/${product.slug}`} className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />Back to number
      </Link>

      <div className="mt-6 max-w-2xl">
        <p className="section-kicker">Order review</p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.5rem]">Check your order.</h1>
        <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
          Review the number and price before payment. Payments are not enabled in this foundation phase, so no order is created and no charge is made.
        </p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-4">
          <div className="card-surface p-5">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-muted text-2xl" aria-hidden="true">
                {product.flag}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-foreground">{product.name}</p>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {product.countryName} Â· {typeLabel[product.type] ?? product.type} Â· {product.periodLabel}
                    </p>
                  </div>
                  <p className="shrink-0 text-[15px] font-semibold text-foreground">{formatNgn(product.priceUsdMinor)}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant={product.type === "voice_sms" ? "accent" : "default"}>{typeLabel[product.type] ?? product.type}</Badge>
                  <Badge variant="default">{product.rentalMode === "dedicated" ? "Dedicated" : "Temporary"}</Badge>
                  <Badge variant="default">Quantity 1</Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Payment method</h2>
              <Badge variant="warn">Coming soon</Badge>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-[16px] border border-border bg-surface p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                <CreditCard className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-foreground">Bachs</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Card and bank transfer support planned</p>
              </div>
              <Lock className="h-4 w-4 shrink-0 text-subtle" />
            </div>
            <p className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-subtle">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Live checkout requires the Bachs integration and provider fulfilment. No payment will be taken from this screen.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "Secure by design", body: "Server-side pricing and auditable records." },
              { icon: Lock, title: "No stored card data", body: "Payment details stay with the provider." },
              { icon: Info, title: "Clear totals", body: "Prices shown in Naira (converted from USD)." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-[16px] border border-border bg-surface p-4">
                  <Icon className="h-5 w-5 text-accent" />
                  <p className="mt-3 text-[13px] font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="hero-panel rounded-[24px] p-6">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Order summary</h2>
            <div className="mt-4 space-y-0 divide-y divide-border border-y border-border">
              {[
                ["Subtotal", formatNgn(subtotalMinor)],
                ["Fees", formatNgn(feesMinor)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 py-3 text-[14px]">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-foreground">{value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[14px] font-semibold text-foreground">Total</span>
                <span className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">{formatNgn(totalMinor)}</span>
              </div>
            </div>
            <Button className="mt-5 w-full" size="lg" disabled>
              Pay {formatNgn(totalMinor)}
            </Button>
            <p className="mt-3 text-center text-[11px] leading-5 text-subtle">Payments are disabled in this phase.</p>
            <Link href="/numbers" className="mt-4 inline-flex w-full items-center justify-center gap-1 text-[13px] font-medium text-accent hover:text-accent-strong">
              Keep browsing numbers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
