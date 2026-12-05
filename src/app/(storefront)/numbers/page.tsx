import Link from "next/link";
import { Phone, MessageSquare, Shield, Clock } from "lucide-react";
import { numberProducts } from "@/lib/mock/catalogue";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function NumbersPage() {
  return (
    <div className="container-page py-8 md:py-10">
      <div className="max-w-2xl">
        <p className="section-kicker">Virtual numbers</p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.75rem]">A number for verification and real calls.</h1>
        <p className="mt-3 text-[15px] leading-7 text-muted-foreground max-w-xl">Temporary SMS numbers and dedicated international lines. Mock catalogue now ? live availability and provisioning come after provider integration.</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { icon: MessageSquare, title: "SMS receiving", body: "Use temporary numbers for OTP and verification flows where supported." },
          { icon: Phone, title: "Voice & SMS", body: "Dedicated numbers can support incoming calls and SMS by country/provider." },
          { icon: Shield, title: "Clear before you buy", body: "Capabilities, availability, and restrictions shown upfront." },
        ].map((x) => { const Icon = x.icon; return (
          <div key={x.title} className="card-surface p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-accent-soft text-accent"><Icon className="h-[19px] w-[19px]" /></div>
            <p className="mt-4 text-[14px] font-semibold text-foreground">{x.title}</p>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{x.body}</p>
          </div>
        ); })}
      </div>

      <div className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Available options</p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-foreground">Choose a number type</h2>
          </div>
          <Badge variant="accent">Mock catalogue</Badge>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {numberProducts.map((n) => (
            <div key={n.id} className="card-surface p-5 transition-all hover:border-accent-line">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-muted text-xl">{n.flag}</span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-foreground truncate">{n.name}</p>
                    <p className="text-[12px] text-muted-foreground">{n.countryName} ? {n.periodLabel}</p>
                  </div>
                </div>
                <Badge variant="default">{n.rentalMode === "dedicated" ? "Dedicated" : "Temporary"}</Badge>
              </div>
              <p className="mt-4 text-[13px] leading-6 text-muted-foreground">{n.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {n.capabilities.map((c) => <span key={c} className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{c}</span>)}
              </div>
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
                <div>
                  <p className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">{formatNgn(n.priceUsdMinor)}</p>
                  <p className="text-[11px] text-subtle">Mock price ? {n.providerLabel}</p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/numbers/${n.slug}`}>View details</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-start gap-3 rounded-[16px] border border-border bg-muted/40 p-4 text-[13px] leading-6 text-muted-foreground">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p>Number availability is provider- and country-dependent. Some platforms block virtual numbers; we?ll surface restrictions clearly before live checkout.</p>
        </div>
      </div>
    </div>
  );
}

