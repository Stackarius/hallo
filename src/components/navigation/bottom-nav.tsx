"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Globe, Phone, Receipt, User } from "lucide-react";
import { cn } from "@/lib/utils";

const mainItems = [
  { href: "/", label: "Home", icon: House, match: (p: string) => p === "/" },
  { href: "/esims", label: "eSIMs", icon: Globe, match: (p: string) => p.startsWith("/esims") },
  { href: "/numbers", label: "Numbers", icon: Phone, match: (p: string) => p.startsWith("/numbers") },
  { href: "/account/orders", label: "Orders", icon: Receipt, match: (p: string) => p.startsWith("/account/orders") },
];

const accountItem = {
  href: "/account",
  label: "Account",
  icon: User,
  match: (p: string) => p === "/account" || (p.startsWith("/account") && !p.startsWith("/account/orders")),
};

export function BottomNav() {
  const pathname = usePathname();
  const accountActive = accountItem.match(pathname);
  const AccountIcon = accountItem.icon;

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 md:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-[440px] items-center gap-3">
        <div className="pointer-events-auto flex min-w-0 flex-1 items-center justify-between rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(23,31,28,0.80)_0%,rgba(13,19,17,0.64)_100%)] px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.5),0_1px_2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl backdrop-saturate-150">
          {mainItems.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[22px] px-1 py-2 text-[10px] font-semibold transition-all duration-200",
                  active ? "text-accent" : "text-[#8A9A94] hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-10 items-center justify-center rounded-full transition-all duration-200",
                    active
                      ? "bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_1px_2px_rgba(0,0,0,0.35)]"
                      : "group-hover:bg-white/5",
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
          href={accountItem.href}
          aria-label={accountItem.label}
          className={cn(
            "pointer-events-auto relative flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border shadow-[0_12px_28px_rgba(62,211,163,0.28),0_2px_6px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl transition-all duration-200 active:scale-[0.98]",
            accountActive
              ? "border-accent-strong bg-accent-strong text-[#04120D]"
              : "border-accent/60 bg-accent text-[#04120D] hover:bg-accent-strong",
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full">
            <AccountIcon className="h-[21px] w-[21px]" strokeWidth={accountActive ? 2.1 : 1.9} />
          </span>
          <span className="sr-only">{accountItem.label}</span>
        </Link>
      </div>
    </nav>
  );
}
