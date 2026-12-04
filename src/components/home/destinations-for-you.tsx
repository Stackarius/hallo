"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, X } from "lucide-react";
import { formatMoney } from "@/lib/utils";
import type { EsimProduct } from "@/lib/mock/catalogue";

type Country = {
  code: string;
  name: string;
  flag: string;
  region: string;
  count: number;
  fromMinor: number;
};

export function DestinationsForYou({ countries, products }: { countries: Country[]; products: EsimProduct[] }) {
  const [selected, setSelected] = useState<Country | null>(null);
  const plans = selected ? products.filter((p) => p.countryCode === selected.code) : [];

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  return (
    <>
      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">Destinations for you</h2>

      <div className="-mx-5 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {countries.slice(0, 6).map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => setSelected(c)}
            aria-haspopup="dialog"
            className="group flex w-[132px] shrink-0 snap-start flex-col rounded-[20px] border border-border bg-surface p-3.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-all hover:border-accent-line hover:shadow-[0_6px_18px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-[26px]" aria-hidden="true">
              {c.flag}
            </span>
            <div className="mt-3 flex items-center justify-between gap-1.5">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-foreground">{c.name}</p>
                <p className="mt-0.5 whitespace-nowrap text-[11px] text-muted-foreground">From {formatMoney(c.fromMinor)}</p>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-[#04120D]">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={`${selected.name} plans`}>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setSelected(null)}
            className="absolute inset-0 h-full w-full animate-[sheet-fade_.2s_ease-out] bg-[#0B1512]/45 backdrop-blur-[2px]"
          />
          <div className="relative flex max-h-[82dvh] w-full max-w-[560px] animate-[sheet-up_.32s_cubic-bezier(0.32,0.72,0,1)] flex-col overflow-hidden rounded-t-[28px] border-t border-white/70 bg-background shadow-[0_-20px_60px_rgba(10,21,18,0.28)] md:max-h-[80dvh] md:rounded-[24px] md:border md:border-border">
            <div className="flex shrink-0 justify-center pt-2.5 md:hidden">
              <span className="h-1 w-10 rounded-full bg-border-strong/70" />
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-[24px]" aria-hidden="true">
                  {selected.flag}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-foreground">{selected.name}</h3>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {plans.length} {plans.length === 1 ? "plan" : "plans"} · from {formatMoney(selected.fromMinor)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]">
              <div className="space-y-2.5">
                {plans.map((p) => (
                  <Link
                    key={p.id}
                    href={`/esims/${p.slug}`}
                    className="group flex items-center gap-3.5 rounded-[18px] border border-border bg-surface p-3.5 transition-all hover:border-accent-line"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                      <span className="text-[13px] font-bold">{p.dataGb}G</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-foreground">{p.name}</p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {p.dataGb}GB · {p.validityDays} days · {p.kind === "voice_sms_data" ? "Voice + SMS" : "Data only"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-right">
                      <p className="text-[14px] font-semibold text-foreground">{formatMoney(p.priceUsdMinor)}</p>
                      <ChevronRight className="h-4 w-4 text-subtle transition-colors group-hover:text-accent" />
                    </div>
                  </Link>
                ))}
              </div>
              <p className="mt-4 px-1 text-[11px] leading-5 text-subtle">
                Mock catalogue · live checkout and provider fulfillment are not enabled yet.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
