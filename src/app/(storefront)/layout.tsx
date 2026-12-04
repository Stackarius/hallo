import { StoreHeader } from "@/components/layout/store-header";
import { StoreFooter } from "@/components/layout/store-footer";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { getServerSession } from "@/lib/auth";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  return (
    <div className="min-h-dvh bg-background">
      <StoreHeader authed={Boolean(session?.user)} />
      <main className="pb-[112px] md:pb-0">{children}</main>
      <div className="hidden md:block"><StoreFooter /></div>
      <BottomNav />
    </div>
  );
}

