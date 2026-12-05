import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchProducts } from "@/lib/mock/catalogue";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string }> }) {
  const q = ((await searchParams)?.q ?? "").trim();
  const results = searchProducts(q);
  const hasQuery = q.length > 0;
  const total = results.esims.length + results.numbers.length;
  return (
    <div className="container-page py-8 md:py-10">
      <div className="max-w-2xl">
        <p className="section-kicker">Search</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-foreground">Find eSIMs and numbers</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">Search across the mock catalogue by country, package type, or product name.</p>
      </div>
      <form action="/search" className="mt-6 relative max-w-2xl">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
        <Input name="q" defaultValue={q} placeholder="Try ?United States?, ?UK?, ?SMS?, ?data?..." className="pl-10" />
      </form>
      {!hasQuery ? (
        <div className="mt-8 card-surface p-8 text-center text-sm text-muted-foreground">Start typing to search products.</div>
      ) : (
        <div className="mt-8 space-y-8">
          <p className="text-sm text-muted-foreground">{total} result{total === 1 ? "" : "s"} for <span className="font-medium text-foreground">?{q}?</span></p>
          <div>
            <h2 className="text-base font-semibold text-foreground">eSIMs</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {results.esims.map((p) => (
                <Link key={p.id} href={`/esims/${p.slug}`} className="card-surface flex items-center justify-between gap-4 p-4 hover:border-border-strong">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl">{p.flag}</span>
                    <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{p.name}</p><p className="text-xs text-muted-foreground">{p.dataGb}GB ? {p.validityDays} days</p></div>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-foreground">{formatNgn(p.priceUsdMinor)}</p>
                </Link>
              ))}
              {results.esims.length === 0 ? <p className="text-sm text-muted-foreground">No eSIM matches.</p> : null}
            </div>
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">Virtual numbers</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {results.numbers.map((n) => (
                <Link key={n.id} href={`/numbers/${n.slug}`} className="card-surface flex items-center justify-between gap-4 p-4 hover:border-border-strong">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl">{n.flag}</span>
                    <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{n.name}</p><p className="text-xs text-muted-foreground">{n.type === "voice_sms" ? "Voice + SMS" : "SMS"}</p></div>
                  </div>
                  <Badge variant="default">Mock</Badge>
                </Link>
              ))}
              {results.numbers.length === 0 ? <p className="text-sm text-muted-foreground">No number matches.</p> : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

