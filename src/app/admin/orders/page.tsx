import { mockOrders } from "@/lib/mock/orders";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Orders</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Order management placeholder. Real orders, filters, and fulfilment actions will be added with database + provider integrations.</p>
      </div>
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-muted/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Fulfilment</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {mockOrders.map((o) => (
                <tr key={o.id} className="border-t border-border">
                  <td className="px-4 py-3"><p className="font-medium text-foreground">{o.number}</p><p className="text-xs text-subtle">{o.date}</p></td>
                  <td className="px-4 py-3 text-muted-foreground">{o.item}</td>
                  <td className="px-4 py-3"><Badge variant={o.status.includes("Pending")?"warn":"success"}>{o.status}</Badge></td>
                  <td className="px-4 py-3 text-muted-foreground">{o.fulfilment}</td>
                  <td className="px-4 py-3 text-right font-medium text-foreground">{formatMoney(o.total, o.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-subtle">Sample data only. No operational actions are wired.</p>
    </div>
  );
}


