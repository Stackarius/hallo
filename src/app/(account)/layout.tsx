import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { APP_NAME } from "@/lib/constants";
import { Wallet, Package, Smartphone, MessageSquare, Settings, LifeBuoy } from "lucide-react";

export const instant = false;

const nav = [
  { href: "/account", label: "Wallet", icon: Wallet },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/esims", label: "My eSIMs", icon: Smartphone },
  { href: "/account/numbers", label: "Inbox", icon: MessageSquare },
  { href: "/account/settings", label: "Settings", icon: Settings },
  { href: "/account/support", label: "Support", icon: LifeBuoy },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session?.user) redirect("/login");

  return (
    <div className="landing-light min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/92 backdrop-blur-md safe-top">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent text-sm font-semibold text-white">H</span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">{APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">{session.user.email}</span>
            <Link href="/account/settings" className="text-sm font-medium text-accent hover:text-accent-strong">Account</Link>
            <SignOutButton size="sm" variant="ghost" className="text-muted-foreground">Sign out</SignOutButton>
          </div>
        </div>
      </header>
      <div className="container-page grid gap-6 py-6 md:grid-cols-[220px_minmax(0,1fr)] md:py-8">
        <aside className="hidden md:block">
          <nav className="card-surface p-2">
            {nav.map((item) => { const Icon = item.icon; return (
              <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                <Icon className="h-4 w-4" />{item.label}
              </Link>
            ); })}
          </nav>
          <p className="mt-4 px-2 text-xs leading-5 text-subtle">Signed in as <span className="text-muted-foreground">{session.user.name}</span></p>
        </aside>
        <main className="min-w-0 pb-24 md:pb-0">{children}</main>
      </div>
      <BottomNav authed />
    </div>
  );
}
