import Link from "next/link";
import { getServerSession } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Smartphone, Phone, ArrowRight } from "lucide-react";

export default async function AccountOverviewPage() {
  const session = await getServerSession();
  const name = session?.user?.name?.split(" ")[0] || "there";
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Hello, {name}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Manage your orders and digital products. Live purchases will appear here once payments and fulfilment are enabled.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[{label:"Orders",value:"0",icon:Package,note:"No orders yet"},{label:"Active eSIMs",value:"0",icon:Smartphone,note:"Placeholder"},{label:"Active numbers",value:"0",icon:Phone,note:"Placeholder"}].map((s)=>{const Icon=s.icon; return (
          <Card key={s.label}><CardContent className="p-5"><div className="flex items-center justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent"><Icon className="h-5 w-5" /></div><Badge variant="default">{s.note}</Badge></div><p className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-foreground">{s.value}</p><p className="mt-1 text-sm text-muted-foreground">{s.label}</p></CardContent></Card>
        );})}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-foreground">Get started</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Browse the mock catalogue to see the product experience. Checkout will be connected in the next phase.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link href="/esims"><Button>Browse eSIMs <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/numbers"><Button variant="outline">Browse numbers</Button></Link>
          </div>
        </div>
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-foreground">Account status</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Email</span><span className="font-medium text-foreground">{session?.user?.email}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Role</span><span className="font-medium text-foreground capitalize">{(session?.user as { role?: string } | undefined)?.role || "customer"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Payments</span><span className="font-medium text-foreground">Not connected yet</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

