import { Mail, MessageCircle } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/constants";

export default function SupportPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Support</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Help resources and contact options. A full support ticket system can be added later.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 max-w-3xl">
        <div className="card-surface p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent"><Mail className="h-5 w-5" /></div>
          <h2 className="mt-4 text-base font-semibold text-foreground">Email support</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">For order or account questions, contact us by email.</p>
          <p className="mt-4 text-sm font-medium text-foreground">{SUPPORT_EMAIL}</p>
        </div>
        <div className="card-surface p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-muted text-muted-foreground"><MessageCircle className="h-5 w-5" /></div>
          <h2 className="mt-4 text-base font-semibold text-foreground">Live chat (placeholder)</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">In-app chat and ticket tracking will be added when operations go live.</p>
          <p className="mt-4 text-sm text-subtle">Not available yet</p>
        </div>
      </div>
      <div className="card-surface p-5 max-w-3xl">
        <h2 className="text-base font-semibold text-foreground">Common questions</h2>
        <div className="mt-4 space-y-4 text-sm">
          {[["When will I receive my eSIM?","Once live provisioning is enabled, most eSIMs will be delivered digitally after payment confirmation."],["Can I get a refund?","Refund eligibility will depend on product type and provider fulfilment status. Policy will be published before launch."],["Do virtual numbers work for every app?","No. Some platforms restrict virtual numbers. We?ll show known limitations before purchase."]].map(([q,a])=>(
            <div key={q} className="border-b border-border pb-4 last:border-0 last:pb-0"><p className="font-medium text-foreground">{q}</p><p className="mt-1.5 leading-6 text-muted-foreground">{a}</p></div>
          ))}
        </div>
      </div>
    </div>
  );
}

