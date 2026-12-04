import Link from "next/link";
import { mockOrders } from "@/lib/mock/orders";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";

function statusVariant(status:string){ if(status.includes("Paid")||status.includes("Fulfilled")) return "success" as const; if(status.includes("Pending")) return "warn" as const; return "default" as const; }

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Orders</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Your purchase history. These are sample orders to show the foundation layout (no real transactions).</p>
      </div>
      {mockOrders.length === 0 ? (
        <EmptyState title="No orders yet" description="When you buy an eSIM or number, your orders will appear here." />
      ) : (
        <div className="space-y-3">
          {mockOrders.map((o) => (
            <Link key={o.id} href={`/account/orders/${o.id}`} className="card-surface block p-4 hover:border-border-strong">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">{o.number}</p>
                    <Badge variant={statusVariant(o.status)}>{o.status}</Badge>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{o.item}</p>
                  <p className="mt-2 text-xs text-subtle">{o.date} ? {o.kind}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-foreground">{formatMoney(o.total, o.currency)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}


