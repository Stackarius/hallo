import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Globe, Shield, Clock, Info, Wifi, Signal } from "lucide-react";
import { getEsimBySlug, esimProducts, getEsimsByCountry, getCountriesWithEsims } from "@/lib/mock/catalogue";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  const productSlugs = esimProducts.map((p) => ({ slug: p.slug }));
  const countrySlugs = getCountriesWithEsims().map((c) => ({ slug: c.code.toLowerCase() }));
  return [...countrySlugs, ...productSlugs];
}

export default async function EsimDetailOrCountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const countryList = getEsimsByCountry(slug);
  if (countryList.length > 0 && slug.length <= 3) {
    const c = countryList[0];
    return (
      <div className="container-page py-8 md:py-10">
        <Link href="/esims" className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All destinations</Link>
        <div className="mt-6 flex items-start gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-muted text-3xl">{c.flag}</span>
          <div>
            <p className="section-kicker">{c.region}</p>
            <h1 className="mt-2 text-[2rem] font-semibold tracking-[-0.035em] text-foreground sm:text-[2.5rem]">{c.countryName} eSIMs</h1>
            <p className="mt-2 text-[15px] leading-7 text-muted-foreground">Choose a package that matches your trip. Mock catalogue data.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {countryList.map((p) => (
            <Link key={p.id} href={`/esims/${p.slug}`} className="card-surface flex flex-col p-5 transition-all hover:border-accent-line">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[15px] font-semibold text-foreground">{p.name}</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{p.dataGb}GB ? {p.validityDays} days</p>
                </div>
                <Badge variant={p.kind === "voice_sms_data" ? "accent" : "default"}>{p.kind === "voice_sms_data" ? "Voice + SMS" : "Data only"}</Badge>
              </div>
              <p className="mt-4 text-[13px] leading-6 text-muted-foreground">{p.description}</p>
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
                <div>
                  <p className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">{formatMoney(p.priceUsdMinor)}</p>
                  <p className="text-[11px] text-subtle">Mock price</p>
                </div>
                <span className="text-[13px] font-semibold text-accent">View details</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const product = getEsimBySlug(slug);
  if (!product) notFound();

  return (
    <div className="container-page py-8 md:py-10">
      <Link href="/esims" className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to eSIMs</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-muted text-3xl">{product.flag}</span>
            <div>
              <p className="section-kicker">{product.region}</p>
              <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.75rem]">{product.name}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={product.kind === "voice_sms_data" ? "accent" : "default"}>{product.kind === "voice_sms_data" ? "Voice + SMS + Data" : "Data only"}</Badge>
                {product.popular ? <Badge variant="default">Popular</Badge> : null}
              </div>
            </div>
          </div>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted-foreground">{product.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Data", value: `${product.dataGb} GB` },
              { label: "Validity", value: `${product.validityDays} days` },
              { label: "Network", value: "4G/5G" },
              { label: "Delivery", value: "Instant" },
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
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[14px] text-muted-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Check className="h-3 w-3" /></span>
                  <span>{f}</span>
                </li>
              ))}
              {product.voiceMinutes ? <li className="flex items-start gap-3 text-[14px] text-muted-foreground"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Check className="h-3 w-3" /></span><span>{product.voiceMinutes} voice minutes (provider-dependent)</span></li> : null}
              {product.smsCount ? <li className="flex items-start gap-3 text-[14px] text-muted-foreground"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Check className="h-3 w-3" /></span><span>{product.smsCount} SMS (provider-dependent)</span></li> : null}
            </ul>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Shield, title: "Secure purchase", body: "Payment integration will be enabled in a later phase." },
              { icon: Clock, title: "Clear validity", body: "Validity follows provider activation rules." },
              { icon: Globe, title: "Easy setup", body: "QR and activation details appear in your account after fulfilment." },
            ].map((i) => { const Icon = i.icon; return (
              <div key={i.title} className="rounded-[16px] border border-border bg-surface p-4">
                <Icon className="h-5 w-5 text-accent" />
                <p className="mt-3 text-[14px] font-semibold text-foreground">{i.title}</p>
                <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{i.body}</p>
              </div>
            ); })}
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="hero-panel rounded-[24px] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] text-muted-foreground">Package price</p>
                <p className="mt-1 text-[2.25rem] font-semibold tracking-[-0.04em] text-foreground">{formatMoney(product.priceUsdMinor)}</p>
                <p className="mt-1 text-[12px] text-subtle">USD ? one-time purchase</p>
              </div>
              <Badge variant="accent">Mock listing</Badge>
            </div>
            <div className="mt-6 space-y-0 divide-y divide-border border-y border-border">
              {[
                ["Destination", `${product.flag} ${product.countryName}`],
                ["Data allowance", `${product.dataGb} GB`],
                ["Validity", `${product.validityDays} days`],
                ["Plan type", product.kind === "voice_sms_data" ? "Voice / SMS / Data" : "Data only"],
                ["Provider", product.providerLabel],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3 text-[14px]">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium text-foreground text-right">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-4 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Signal className="h-3.5 w-3.5 text-accent" />4G/5G</span>
              <span className="inline-flex items-center gap-1.5"><Wifi className="h-3.5 w-3.5 text-accent" />Hotspot</span>
            </div>
            <div className="mt-6 space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link href={`/checkout/${product.slug}`}>Review order</Link>
              </Button>
              <p className="flex items-start gap-2 text-[12px] leading-5 text-subtle"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />Live payment and provider provisioning are not enabled yet. The review screen does not create an order or charge you.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
