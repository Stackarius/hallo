import Link from "next/link";
import {
  Wallet,
  Plus,
  Ticket,
  Globe,
  Phone,
  MessageSquare,
  Receipt,
  Gift,
  LifeBuoy,
  Signal,
  ArrowUpRight,
  Sparkles,
  ScanLine,
  type LucideIcon,
} from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { formatNgn } from "@/lib/currency";

type Asset = { label: string; value: string; icon: LucideIcon; href: string; tint: string };

const wallet = { balanceMinor: 0 };

const assets: Asset[] = [
  { label: "eSIMs", value: "0", icon: Globe, href: "/account/esims", tint: "bg-accent-soft text-accent" },
  { label: "Inbox", value: "0", icon: MessageSquare, href: "/account/numbers", tint: "bg-accent-soft text-accent" },
  { label: "Orders", value: "0", icon: Receipt, href: "/account/orders", tint: "bg-warning-soft text-warning" },
  { label: "Gift cards", value: "0", icon: Gift, href: "/esims", tint: "bg-danger-soft text-danger" },
];

const quickActions: Asset[] = [
  { label: "Buy eSIM", value: "", icon: Globe, href: "/esims", tint: "bg-accent text-white" },
  { label: "Get number", value: "", icon: Phone, href: "/numbers", tint: "bg-muted text-foreground" },
  { label: "Redeem", value: "", icon: ScanLine, href: "/account/support", tint: "bg-muted text-foreground" },
  { label: "Support", value: "", icon: LifeBuoy, href: "/account/support", tint: "bg-muted text-foreground" },
];

export default async function AccountOverviewPage() {
  const session = await getServerSession();
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Account</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-foreground">Wallet</h1>
          <p className="mt-1 text-[12.5px] text-muted-foreground">Hi, {firstName}. Balance and activity.</p>
        </div>
        <Link
          href="/account/settings"
          aria-label="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
        >
          <Sparkles className="h-[18px] w-[18px]" />
        </Link>
      </div>

      <section className="relative overflow-hidden rounded-[26px] border border-[#C7D6F8] bg-[linear-gradient(135deg,#3B82F6_0%,#1D4ED8_56%,#172554_100%)] p-5 text-white shadow-[0_16px_40px_rgba(37,99,235,0.28)]">
        <div
          className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,107,74,0.45),transparent)] blur-xl"
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[12px] font-medium text-white/75">
            <Wallet className="h-4 w-4 text-white/80" />
            Available balance
          </span>
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
            NGN
          </span>
        </div>

        <p className="relative mt-3 text-[2.5rem] font-semibold leading-none tracking-[-0.045em] text-white">
          {formatNgn(wallet.balanceMinor)}
        </p>

        <div className="relative mt-5 flex items-center gap-2">
          <button
            type="button"
            aria-disabled="true"
            title="Top-up is coming soon"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-[14px] bg-white px-4 py-3 text-[13px] font-semibold text-[#1D4ED8] opacity-90 transition-opacity hover:opacity-100"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            Add funds
          </button>
          <button
            type="button"
            aria-disabled="true"
            title="Redeem is coming soon"
            aria-label="Redeem code"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Ticket className="h-[18px] w-[18px]" />
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {assets.map((asset) => {
          const Icon = asset.icon;
          return (
            <Link
              key={asset.label}
              href={asset.href}
              className="group flex items-center gap-3 rounded-[20px] border border-border bg-surface p-4 transition-all hover:border-accent-line"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${asset.tint}`}>
                <Icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[19px] font-semibold leading-none tracking-[-0.02em] text-foreground">{asset.value}</p>
                <p className="mt-1 truncate text-[11px] font-medium text-muted-foreground">{asset.label}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-subtle transition-colors group-hover:text-accent" />
            </Link>
          );
        })}
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Quick actions</h2>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className="flex flex-col items-center gap-2 rounded-[18px] border border-border bg-surface px-2 py-3.5 text-center transition-colors hover:border-accent-line"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-[13px] ${action.tint}`}>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                </span>
                <span className="text-[10.5px] font-medium leading-tight text-muted-foreground">{action.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-[20px] border border-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Active now</h2>
          <Link href="/esims" className="inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:text-accent-strong">
            Browse <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-dashed border-border-strong text-subtle">
            <Signal className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-medium text-foreground">Nothing active yet</p>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Your live eSIMs and numbers will show here.</p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Recent activity</h2>
          <Link href="/account/orders" className="text-[12px] font-medium text-accent hover:text-accent-strong">All</Link>
        </div>
        <div className="mt-3 rounded-[20px] border border-border bg-surface">
          <div className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-muted text-muted-foreground">
              <Receipt className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-medium text-foreground">No transactions yet</p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Purchases appear here after checkout.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
