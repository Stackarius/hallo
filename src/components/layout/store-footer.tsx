import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function StoreFooter() {
  return (
    <footer className="border-t border-border bg-[#0C1311]">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.2fr_0.6fr_0.6fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-accent text-[#04120D]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 18V6l10 12V6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-foreground">{APP_NAME}</span>
          </div>
          <p className="mt-4 max-w-sm text-[14px] leading-7 text-muted-foreground">Digital connectivity for Nigerians at home and abroad. Buy eSIMs and virtual numbers with clarity and confidence.</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent-line bg-white/5 px-3 py-1.5 text-[12px] font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent"></span>
            Payments by Bachs (coming soon)
          </div>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-foreground">Products</p>
          <div className="mt-4 flex flex-col gap-3 text-[14px] text-muted-foreground">
            <Link href="/esims" className="hover:text-foreground transition-colors">International eSIMs</Link>
            <Link href="/numbers" className="hover:text-foreground transition-colors">Virtual numbers</Link>
            <Link href="/search" className="hover:text-foreground transition-colors">Search</Link>
          </div>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-foreground">Company</p>
          <div className="mt-4 flex flex-col gap-3 text-[14px] text-muted-foreground">
            <Link href="/account/support" className="hover:text-foreground transition-colors">Support</Link>
            <Link href="/account" className="hover:text-foreground transition-colors">My account</Link>
            <span className="text-subtle">Built for Nigeria-first customers.</span>
          </div>
        </div>
      </div>
      <div className="border-t border-border px-4 py-5 text-center text-[12px] text-subtle">? 2026 {APP_NAME}. Digital services marketplace.</div>
    </footer>
  );
}
