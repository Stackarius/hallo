import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, Globe, Info, Phone, Shield, Signal } from "lucide-react";
import { getNumberBySlug, numberProducts } from "@/lib/mock/catalogue";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const typeLabel: Record<string, string> = {
  sms: "SMS receiving",
  voice_sms: "Voice + SMS",
  otp_temp: "One-time OTP",
};

export function generateStaticParams() {
  return numberProducts.map((p) => ({ slug: p.slug }));
}

export default async function NumberDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getNumberBySlug(slug);
  if (!product) notFound();

  return (
    <div className="container-page py-8 md:py-10">
      <Link href="/numbers" className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />Back to numbers
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-muted text-3xl">{product.flag}</span>
            <div>
              <p className="section-kicker">{product.countryName}</p>
              <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.75rem]">{product.name}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={product.type === "voice_sms" ? "accent" : "default"}>{typeLabel[product.type] ?? product.type}</Badge>
                <Badge variant="default">{product.rentalMode === "dedicated" ? "Dedicated rental" : "Temporary"}</Badge>
              </div>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted-foreground">{product.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Country", value: product.countryCode },
              { label: "Type", value: typeLabel[product.type] ?? product.type },
              { label: "Rental", value: product.rentalMode === "dedicated" ? "Dedicated" : "Temporary" },
              { label: "Period", value: product.periodLabel },
            ].map((s) => (
              <div key={s.label} className="rounded-[16px] border border-border bg-surface p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-subtle">{s.label}</p>
                <p className="mt-2 text-[15px] font-semibold text-foreground">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 card-surface p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-foreground">What&apos;s included</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {product.capabilities.map((c) => (
                <li key={c} className="flex items-start gap-3 text-[14px] text-muted-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Check className="h-3 w-3" /></span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Shield, title: "Provider-dependent", body: "Availability and capabilities follow provider rules." },
              { icon: Clock, title: "Clear rental window", body: "The active period is shown before you order." },
              { icon: Globe, title: "Instant details", body: "Number details appear in your account after fulfilment." },
            ].map((i) => {
              const Icon = i.icon;
              return (
                <div key={i.title} className="rounded-[16px] border border-border bg-surface p-4">
                  <Icon className="h-5 w-5 text-accent" />
                  <p className="mt-3 text-[14px] font-semibold text-foreground">{i.title}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{i.body}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="hero-panel rounded-[24px] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] text-muted-foreground">Price</p>
                <p className="mt-1 text-[2.25rem] font-semibold tracking-[-0.04em] text-foreground">{formatNgn(product.priceUsdMinor)}</p>
                <p className="mt-1 text-[12px] text-subtle">NGN Â· {product.periodLabel}</p>
              </div>
              <Badge variant="accent">Mock listing</Badge>
            </div>
            <div className="mt-6 space-y-0 divide-y divide-border border-y border-border">
              {[
                ["Destination", `${product.flag} ${product.countryName}`],
                ["Number type", typeLabel[product.type] ?? product.type],
                ["Rental mode", product.rentalMode === "dedicated" ? "Dedicated" : "Temporary"],
                ["Active period", product.periodLabel],
                ["Provider", product.providerLabel],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3 text-[14px]">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium text-foreground text-right">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-4 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-accent" />{product.type === "voice_sms" ? "Calls + SMS" : "SMS"}</span>
              <span className="inline-flex items-center gap-1.5"><Signal className="h-3.5 w-3.5 text-accent" />Instant issue</span>
            </div>
            <div className="mt-6 space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link href={`/checkout/number/${product.slug}`}>Review order</Link>
              </Button>
              <p className="flex items-start gap-2 text-[12px] leading-5 text-subtle"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />Live payment and provider provisioning are not enabled yet. The review screen does not create an order or charge you.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
