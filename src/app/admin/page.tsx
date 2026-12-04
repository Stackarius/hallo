import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, CreditCard, Users, AlertCircle } from "lucide-react";

export default function AdminDashboardPage() {
  const stats = [
    { label: "Orders (sample)", value: "3", icon: Package, note: "Mock data" },
    { label: "Revenue (sample)", value: "$42.00", icon: CreditCard, note: "Mock data" },
    { label: "Customers", value: "?", icon: Users, note: "Connect DB" },
    { label: "Needs attention", value: "0", icon: AlertCircle, note: "No live ops" },
  ];
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Dashboard</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Operational overview shell. Metrics will populate when the database and provider integrations are connected.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s)=>{const Icon=s.icon; return (
          <Card key={s.label}><CardContent className="p-5"><div className="flex items-center justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent"><Icon className="h-5 w-5" /></div><Badge variant="default">{s.note}</Badge></div><p className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-foreground">{s.value}</p><p className="mt-1 text-sm text-muted-foreground">{s.label}</p></CardContent></Card>
        );})}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-foreground">Recent orders (sample)</h2>
          <div className="mt-4 space-y-3 text-sm">
            {[["NC-10021","US 10GB eSIM","Paid"],["NC-10018","US SMS Number","Pending"],["NC-10012","UK 5GB Voice/SMS/Data","Fulfilled"]].map(([n,item,status])=>(
              <div key={n} className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div><p className="font-medium text-foreground">{n}</p><p className="text-muted-foreground">{item}</p></div>
                <Badge variant={status==="Pending"?"warn":"success"}>{status}</Badge>
              </div>
            ))}
          </div>
        </div>
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-foreground">Foundation status</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {[["Auth","Configured (Better Auth + Drizzle)","ok"],["Database schema","Defined (Drizzle)","ok"],["Payments (Bachs)","Not integrated","pending"],["Provider provisioning","Not integrated","pending"],["Admin operations","Placeholder UI only","pending"]].map(([k,v,state])=>(
              <li key={k} className="flex items-center justify-between gap-3"><span>{k}</span><span className={state==="ok"?"text-accent font-medium":"text-subtle"}>{v}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

