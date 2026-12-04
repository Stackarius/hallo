import { esimProducts, numberProducts } from "@/lib/mock/catalogue";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function AdminCataloguePage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Product catalogue</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Catalogue management placeholder. Create/edit/sync actions will be connected to provider products and offers.</p>
      </div>
      <div className="card-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">eSIM packages (mock)</h2>
          <Badge variant="default">{esimProducts.length} items</Badge>
        </div>
        <div className="mt-4 space-y-3">
          {esimProducts.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0 text-sm">
              <div className="min-w-0"><p className="font-medium text-foreground truncate">{p.flag} {p.name}</p><p className="text-xs text-muted-foreground">{p.dataGb}GB ? {p.validityDays} days ? {p.providerLabel}</p></div>
              <div className="flex items-center gap-3 shrink-0"><span className="text-muted-foreground">{formatMoney(p.priceUsdMinor)}</span><Badge variant="accent">Mock</Badge></div>
            </div>
          ))}
        </div>
      </div>
      <div className="card-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">Virtual numbers (mock)</h2>
          <Badge variant="default">{numberProducts.length} items</Badge>
        </div>
        <div className="mt-4 space-y-3">
          {numberProducts.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0 text-sm">
              <div className="min-w-0"><p className="font-medium text-foreground truncate">{p.flag} {p.name}</p><p className="text-xs text-muted-foreground">{p.rentalMode} ? {p.periodLabel}</p></div>
              <div className="flex items-center gap-3 shrink-0"><span className="text-muted-foreground">{formatMoney(p.priceUsdMinor)}</span><Badge variant="accent">Mock</Badge></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

