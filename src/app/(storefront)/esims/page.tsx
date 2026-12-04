import Link from "next/link";
import { Search, ChevronRight, Globe } from "lucide-react";
import { esimProducts, getCountriesWithEsims } from "@/lib/mock/catalogue";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function EsimsPage({ searchParams }: { searchParams?: Promise<{ q?: string; kind?: string }> }) {
  return <EsimsPageContent searchParams={searchParams} />;
}

async function EsimsPageContent({ searchParams }: { searchParams?: Promise<{ q?: string; kind?: string }> }) {
  const sp = (await searchParams) ?? {};
  const q = (sp.q ?? "").toLowerCase().trim();
  const kind = sp.kind;
  const countries = getCountriesWithEsims();
  const filtered = esimProducts.filter((p) => {
    const matchQ = !q || [p.name, p.countryName, p.countryCode, p.region].join(" ").toLowerCase().includes(q);
    const matchKind = !kind || p.kind === kind;
    return matchQ && matchKind;
  });

  return (
    <div className="container-page py-8 md:py-10">
      <div className="max-w-2xl">
        <p className="section-kicker">International eSIMs</p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.75rem]">Find the right eSIM for your trip.</h1>
        <p className="mt-3 text-[15px] leading-7 text-muted-foreground max-w-xl">Browse country packages with clear pricing, data, and validity. Mock catalogue for the foundation phase.</p>
      </div>

      <div className="mt-6 card-surface p-2.5 sm:p-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <form className="relative flex-1" action="/esims">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <Input name="q" defaultValue={sp.q ?? ""} placeholder="Search destination or package..." className="pl-10 h-12 bg-muted/40 border-transparent focus:bg-surface" />
            {kind ? <input type="hidden" name="kind" value={kind} /> : null}
          </form>
          <div className="flex gap-2 overflow-x-auto pb-0.5 md:pb-0">
            {[
              { label: "All plans", href: "/esims" },
              { label: "Data only", href: "/esims?kind=data" },
              { label: "Voice + SMS", href: "/esims?kind=voice_sms_data" },
            ].map((f) => {
              const active = (f.href === "/esims" && !kind) || (kind && f.href.includes(kind));
              return <Link key={f.label} href={f.href} className={`inline-flex h-11 shrink-0 items-center rounded-[12px] border px-4 text-[13px] font-semibold transition-colors ${active ? "border-accent-line bg-accent-soft text-accent" : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{f.label}</Link>;
            })}
          </div>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Destinations</p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-foreground">Browse by country</h2>
          </div>
          <span className="text-[12px] text-subtle">{countries.length} destinations</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {countries.map((c) => (
            <Link key={c.code} href={`/esims/${c.code.toLowerCase()}`} className="group card-surface flex items-center gap-3 p-4 transition-all hover:border-accent-line">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-2xl">{c.flag}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-foreground">{c.name}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">From {formatMoney(c.fromMinor)}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-subtle group-hover:text-accent transition-colors hidden sm:block" />
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Packages</p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-foreground">Available eSIM plans</h2>
          </div>
          <span className="text-[12px] text-subtle">{filtered.length} package{filtered.length === 1 ? "" : "s"}</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link key={p.id} href={`/esims/${p.slug}`} className="group card-surface flex flex-col p-5 transition-all hover:border-accent-line hover:shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-muted text-xl">{p.flag}</span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-foreground">{p.name}</p>
                    <p className="text-[12px] text-muted-foreground">{p.region}</p>
                  </div>
                </div>
                {p.popular ? <Badge variant="accent">Popular</Badge> : null}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <div className="rounded-[10px] bg-muted/70 px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle">Data</p>
                  <p className="mt-1 text-[13px] font-semibold text-foreground">{p.dataGb} GB</p>
                </div>
                <div className="rounded-[10px] bg-muted/70 px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle">Validity</p>
                  <p className="mt-1 text-[13px] font-semibold text-foreground">{p.validityDays} days</p>
                </div>
                <div className="rounded-[10px] bg-muted/70 px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle">Type</p>
                  <p className="mt-1 text-[13px] font-semibold text-foreground">{p.kind === "voice_sms_data" ? "Voice" : "Data"}</p>
                </div>
              </div>
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
                <div>
                  <p className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">{formatMoney(p.priceUsdMinor)}</p>
                  <p className="text-[11px] text-subtle">Mock price ? USD</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent group-hover:text-accent-strong">View details <ChevronRight className="h-4 w-4" /></span>
              </div>
            </Link>
          ))}
        </div>
        {filtered.length === 0 ? (
          <div className="mt-6 card-surface p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><Globe className="h-5 w-5" /></div>
            <p className="mt-4 text-sm font-medium text-foreground">No packages match your search</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different country or clear the filter.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
