import Link from "next/link";
import { Search, User } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

const navLinks = [
  { href: "/esims", label: "eSIMs" },
  { href: "/numbers", label: "Numbers" },
  { href: "/#features", label: "Why Hallo" },
  { href: "/#coverage", label: "Coverage" },
  { href: "/#how-it-works", label: "How it works" },
];

export function StoreHeader({ authed }: { authed: boolean }) {
  return (
    <header className="safe-top sticky top-0 z-40 border-b border-[#E5EAF2] bg-white">
      <div className="mx-auto flex h-[64px] w-full max-w-[1120px] items-center justify-between gap-3 px-4 md:h-[72px] md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-[12px] bg-accent text-white shadow-[0_2px_10px_rgba(77,141,255,0.28),inset_0_1px_0_rgba(255,255,255,0.22)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M7 18V6l10 12V6"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-[16px] font-semibold tracking-[-0.03em] text-[#0B1220]">{APP_NAME}</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#5B687B] transition-colors hover:bg-[#F1F5FB] hover:text-[#0B1220]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            href="/search"
            aria-label="Search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#5B687B] transition-colors hover:bg-[#F1F5FB] hover:text-[#0B1220]"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>

          {authed ? (
            <>
              <Link
                href="/account"
                className="hidden rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#5B687B] transition-colors hover:bg-[#F1F5FB] hover:text-[#0B1220] sm:inline-flex"
              >
                Wallet
              </Link>
              <Link
                href="/numbers"
                className="hidden h-9 items-center rounded-lg bg-warm px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-warm-strong active:scale-[0.98] sm:inline-flex"
              >
                Get a number
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#5B687B] transition-colors hover:bg-[#F1F5FB] hover:text-[#0B1220] sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="hidden h-9 items-center rounded-lg bg-warm px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-warm-strong active:scale-[0.98] sm:inline-flex"
              >
                Get started
              </Link>
            </>
          )}

          <Link
            href={authed ? "/account" : "/login"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#5B687B] transition-colors hover:bg-[#F1F5FB] hover:text-[#0B1220] sm:hidden"
            aria-label={authed ? "Account" : "Sign in"}
          >
            <User className="h-[18px] w-[18px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
