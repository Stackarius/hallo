import { Badge } from "@/components/ui/badge";

export default function AdminPricingPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Pricing</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Pricing rules and margin management placeholder. Financial calculations will use integer minor units / numeric DB types.</p>
      </div>
      <div className="card-surface p-5">
        <h2 className="text-base font-semibold text-foreground">Pricing model (planned)</h2>
        <div className="mt-4 space-y-3 text-sm">
          {[
            ["Source cost", "Provider cost captured per offer/quote in minor units"],
            ["FX handling", "Stored as numeric rate with explicit source/timestamp"],
            ["Margin", "Rule-based markup (percent/fixed) stored as integer minor units"],
            ["Customer price", "Calculated server-side; displayed with consistent formatting"],
            ["Auditability", "Price quotes and ledger entries recorded for reconciliation"],
          ].map(([k,v]) => (
            <div key={k} className="flex flex-col gap-1 border-b border-border pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
              <span className="font-medium text-foreground">{k}</span>
              <span className="text-muted-foreground sm:text-right max-w-md">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card-surface p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">Live pricing engine</p>
          <p className="mt-1 text-sm text-muted-foreground">Not enabled. Current storefront uses labeled mock NGN prices.</p>
        </div>
        <Badge variant="warn">Placeholder</Badge>
      </div>
    </div>
  );
}

