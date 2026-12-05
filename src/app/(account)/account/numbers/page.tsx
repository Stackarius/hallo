import Link from "next/link";
import { Clock, MessageSquare, Phone, PhoneCall, Plus, ShieldCheck, Signal } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { getUserInbox } from "@/lib/inbox";
import { demoInbox } from "@/lib/mock/inbox";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InboxFeed } from "@/components/inbox/inbox-feed";

const typeLabel: Record<string, string> = {
  sms: "SMS receiving",
  voice_sms: "Voice + SMS",
  voice: "Voice",
  otp_temp: "One-time OTP",
};

function flagFromCode(code: string) {
  if (!/^[A-Za-z]{2}$/.test(code)) return "🌐";
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

export default async function MyNumbersPage() {
  const session = await getServerSession();
  const inbox = session?.user ? await getUserInbox(session.user.id) : demoInbox;
  const active = inbox.activeNumber;

  return (
    <div className="space-y-5">
      <div>
        <p className="section-kicker">Number & inbox</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-foreground">Communications</h1>
      </div>

      {active ? (
        <section className="relative overflow-hidden rounded-[26px] border border-accent-line bg-[linear-gradient(135deg,#0F2A23_0%,#0C1A16_52%,#123128_100%)] p-5 shadow-[0_12px_34px_rgba(0,0,0,0.4)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/10 text-2xl" aria-hidden="true">
                {flagFromCode(active.countryCode)}
              </span>
              <div>
                {active.status === "active" ? (
                  <Badge variant="accent">Active</Badge>
                ) : (
                  <Badge variant="warn">{active.status}</Badge>
                )}
                <p className="mt-1.5 text-[11px] text-[#7FA096]">
                  {active.countryCode || "International"} · {active.rentalMode === "dedicated" ? "Dedicated number" : "Temporary number"}
                </p>
              </div>
            </div>
            <Signal className="h-4 w-4 text-accent" />
          </div>

          <p className="mt-3 text-[1.7rem] font-semibold leading-none tracking-[-0.03em] text-foreground">
            {active.phoneNumber}
          </p>
          <p className="mt-2 text-[12px] text-[#8FA89F]">{typeLabel[active.numberType] ?? active.numberType}</p>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-3 rounded-[16px] border border-white/10 bg-white/5 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-accent-soft text-accent">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[18px] font-semibold leading-none text-foreground">{active.smsCount}</p>
                <p className="mt-1 text-[10.5px] text-[#7FA096]">SMS received</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-[16px] border border-white/10 bg-white/5 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-accent-soft text-accent">
                <PhoneCall className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[18px] font-semibold leading-none text-foreground">{active.callCount}</p>
                <p className="mt-1 text-[10.5px] text-[#7FA096]">Calls received</p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 text-[11px] text-[#8FA89F]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {active.endsAt ? `Renews / expires ${formatDate(active.endsAt)}` : "Active window pending"}
            </span>
          </div>
        </section>
      ) : (
        <section className="rounded-[22px] border border-dashed border-border-strong bg-surface p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Phone className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[14px] font-semibold text-foreground">No active number</p>
          <p className="mx-auto mt-1 max-w-xs text-[12px] leading-5 text-muted-foreground">
            Buy a temporary or dedicated number to receive verification codes and calls here.
          </p>
          <div className="mt-4">
            <Button asChild size="sm">
              <Link href="/numbers">
                <Plus className="h-4 w-4" /> Get a number
              </Link>
            </Button>
          </div>
        </section>
      )}

      <InboxFeed initialData={inbox} />

      <div className="flex items-start gap-3 rounded-[16px] border border-border bg-muted/40 p-4 text-[12px] leading-5 text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p>
          Codes are visible only to you. Temporary numbers lose access when the rental window ends;
          dedicated numbers keep their history while active.
        </p>
      </div>
    </div>
  );
}
