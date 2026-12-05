import { StoreHeader } from "@/components/layout/store-header";
import { StoreFooter } from "@/components/layout/store-footer";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { getServerSession } from "@/lib/auth";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  const authed = Boolean(session?.user);

  return (
    <div className="landing-light min-h-dvh bg-background">
      <StoreHeader authed={authed} />
      <main className={authed ? "pb-[112px] md:pb-0" : ""}>{children}</main>
      {authed ? (
        <div className="hidden md:block">
          <StoreFooter />
        </div>
      ) : (
        <StoreFooter />
      )}
      {authed ? <BottomNav authed /> : null}
    </div>
  );
}

