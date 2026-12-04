import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { getMockOrder } from "@/lib/mock/orders";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getMockOrder(id);
  if (!order) notFound();
  return (
    <div className="space-y-6">
      <Link href="/account/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Orders</Link>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-kicker">Order detail</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">{order.number}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Placed on {order.date} ? Sample order</p>
        </div>
        <Badge variant={order.status.includes("Paid") || order.status.includes("Fulfilled") ? "success" : "warn"}>{order.status}</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-foreground">Items</h2>
          <div className="mt-4 border-t border-border pt-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{order.item}</p>
                <p className="mt-1 text-xs text-muted-foreground">{order.kind} ? Qty 1</p>
                <p className="mt-2 text-xs text-muted-foreground">Fulfilment: {order.fulfilment}</p>
              </div>
              <p className="text-sm font-semibold text-foreground">{formatMoney(order.total, order.currency)}</p>
            </div>
          </div>
        </div>
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-foreground">Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Subtotal</span><span className="text-foreground">{formatMoney(order.total, order.currency)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Fees</span><span className="text-foreground">{formatMoney(0, order.currency)}</span></div>
            <div className="flex justify-between gap-4 border-t border-border pt-3 font-medium"><span className="text-foreground">Total</span><span className="text-foreground">{formatMoney(order.total, order.currency)}</span></div>
          </div>
          <div className="mt-5 rounded-[10px] bg-muted px-3 py-3 text-xs leading-5 text-muted-foreground flex gap-2"><Info className="h-4 w-4 shrink-0 mt-0.5" /><span>This is a sample order record for the foundation phase. No real payment or provider transaction is attached.</span></div>
        </div>
      </div>
    </div>
  );
}
