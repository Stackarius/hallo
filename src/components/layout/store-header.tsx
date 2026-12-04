import Link from "next/link";
import { User, Search } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function StoreHeader({ authed }: { authed: boolean }) {
  return (
    <header className="safe-top sticky top-0 z-40 border-b border-white/10 bg-[linear-gradient(180deg,rgba(17,24,22,0.88)_0%,rgba(10,15,14,0.80)_100%)] shadow-[0_1px_0_rgba(255,255,255,0.04),0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150">
      <div className="mx-auto flex h-[64px] w-full max-w-[1120px] items-center justify-between gap-3 px-4 md:h-[72px] md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-[12px] bg-accent text-[#04120D] shadow-[0_2px_10px_rgba(62,211,163,0.28),inset_0_1px_0_rgba(255,255,255,0.28)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 18V6l10 12V6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-[16px] font-semibold tracking-[-0.03em] text-foreground">{APP_NAME}</span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.08em] text-subtle uppercase sm:block">Connectivity marketplace</span>
          </div>
        </Link>
        <div className="flex items-center gap-1.5">
          <Link
            href="/search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
            aria-label="Search"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <Link href={authed ? "/account/orders" : "/login"} className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              {authed ? "My account" : "Sign in"}
            </Button>
          </Link>
          <Link href={authed ? "/account" : "/login"} className="sm:hidden">
            <span
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              aria-label={authed ? "Account" : "Sign in"}
            >
              <User className="h-[18px] w-[18px]" />
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
