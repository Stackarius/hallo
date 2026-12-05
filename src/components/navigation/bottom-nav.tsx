"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, MessageSquare, Phone, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const mainItems = [
  { href: "/esims", label: "eSIMs", icon: Globe, match: (p: string) => p.startsWith("/esims") },
  { href: "/numbers", label: "Numbers", icon: Phone, match: (p: string) => p.startsWith("/numbers") },
  {
    href: "/account/numbers",
    label: "Inbox",
    icon: MessageSquare,
    match: (p: string) => p.startsWith("/account/numbers"),
  },
];

const walletItem = {
  href: "/account",
  label: "Wallet",
  icon: Wallet,
  match: (p: string) => p.startsWith("/account") && !p.startsWith("/account/numbers"),
};

export function BottomNav({ authed }: { authed: boolean }) {
  const pathname = usePathname();
  if (!authed) return null;

  const walletActive = walletItem.match(pathname);
  const WalletIcon = walletItem.icon;

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 md:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-[440px] items-center gap-3">
        <div className="pointer-events-auto flex min-w-0 flex-1 items-center justify-between rounded-[30px] border border-[#E1E7F0] bg-white/90 px-2 py-1.5 shadow-[0_10px_30px_rgba(11,18,32,0.12),0_1px_2px_rgba(11,18,32,0.06),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-2xl backdrop-saturate-150">
          {mainItems.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[22px] px-1 py-2 text-[10px] font-semibold transition-all duration-200",
                  active ? "text-accent" : "text-[#7A8699] hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-10 items-center justify-center rounded-full transition-all duration-200",
                    active
                      ? "bg-accent-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
                      : "group-hover:bg-muted",
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.1 : 1.75} />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <Link
          href={walletItem.href}
          aria-label={walletItem.label}
          className={cn(
            "pointer-events-auto relative flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border shadow-[0_12px_28px_rgba(37,99,235,0.35),0_2px_6px_rgba(11,18,32,0.18),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl transition-all duration-200 active:scale-[0.98]",
            walletActive
              ? "border-accent-strong bg-accent-strong text-white"
              : "border-accent/60 bg-accent text-white hover:bg-accent-strong",
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full">
            <WalletIcon className="h-[21px] w-[21px]" strokeWidth={walletActive ? 2.1 : 1.9} />
          </span>
          <span className="sr-only">{walletItem.label}</span>
        </Link>
      </div>
    </nav>
  );
}
