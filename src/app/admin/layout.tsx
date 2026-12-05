import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";
import { LayoutDashboard, Package, Boxes, Plug, DollarSign, ArrowLeft } from "lucide-react";

export const instant = false;

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/catalogue", label: "Catalogue", icon: Boxes },
  { href: "/admin/providers", label: "Providers", icon: Plug },
  { href: "/admin/pricing", label: "Pricing", icon: DollarSign },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user) redirect("/login");
  if (role !== "admin") redirect("/account");

  return (
    <div className="landing-light min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent text-sm font-semibold text-white">H</span>
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">{APP_NAME}</span>
            </Link>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="hidden items-center gap-2 text-sm text-muted-foreground hover:text-foreground sm:inline-flex"><ArrowLeft className="h-4 w-4" />Storefront</Link>
            <span className="text-sm text-muted-foreground hidden md:inline">{session.user.email}</span>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <aside>
          <nav className="card-surface p-2 flex md:flex-col gap-1 overflow-x-auto">
            {nav.map((item) => { const Icon=item.icon; return (
              <Link key={item.href} href={item.href} className="flex items-center gap-3 whitespace-nowrap rounded-[10px] px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                <Icon className="h-4 w-4" />{item.label}
              </Link>
            ); })}
          </nav>
          <p className="mt-4 px-2 text-xs leading-5 text-subtle hidden md:block">Admin access is role-restricted. No public admin registration.</p>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
